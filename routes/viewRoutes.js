/**
 * routes/viewRoutes.js
 * -----------------------------------------------------------------------
 * Server-rendered page routes for the Shopify-inspired admin dashboard.
 * These are distinct from the JSON REST API (routes/authRoutes.js,
 * routes/productRoutes.js) which lives under /api/*. View routes call
 * the SAME services directly so there is exactly one source of business
 * logic, but they respond with rendered EJS pages / redirects instead
 * of JSON.
 * -----------------------------------------------------------------------
 */

const express = require('express');
const router = express.Router();

const { authService } = require('../services/authService');
const productService = require('../services/productService');
const { authenticate, authorize } = require('../middleware/auth');
const { ROLES, PRODUCT_STATUS } = require('../config/constants');
const jwtConfig = require('../config/jwt');

/** Set the JWT as an httpOnly cookie after login/signup. */
function setTokenCookie(res, token) {
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: jwtConfig.cookieExpiresInDays * 24 * 60 * 60 * 1000,
  });
}

/** Redirect already-authenticated visitors away from guest-only pages. */
function redirectIfAuthenticated(req, res, next) {
  if (req.cookies && req.cookies.token) {
    return res.redirect('/dashboard');
  }
  return next();
}

// ---------------------------------------------------------------------
// Public / guest pages
// ---------------------------------------------------------------------

// @route   GET /
router.get('/', (req, res) => res.redirect('/dashboard'));

// @route   GET /login
router.get('/login', redirectIfAuthenticated, (req, res) => {
  res.render('auth/login', { title: 'Login' });
});

// @route   POST /login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const { token } = await authService.login({ email, password });
    setTokenCookie(res, token);
    return res.redirect('/dashboard');
  } catch (err) {
    return res.status(err.statusCode || 500).render('auth/login', {
      title: 'Login',
      error: err.message,
      formData: req.body,
    });
  }
});

// @route   GET /signup
router.get('/signup', redirectIfAuthenticated, (req, res) => {
  res.render('auth/signup', { title: 'Sign Up' });
});

// @route   POST /signup
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const { token } = await authService.signup({ name, email, password, role });
    setTokenCookie(res, token);
    return res.redirect('/dashboard');
  } catch (err) {
    return res.status(err.statusCode || 500).render('auth/signup', {
      title: 'Sign Up',
      error: err.message,
      formData: req.body,
    });
  }
});

// @route   GET /reset-password
router.get('/reset-password', (req, res) => {
  res.render('auth/reset-password', { title: 'Reset Password' });
});

// @route   POST /reset-password (request a token via email)
router.post('/reset-password', async (req, res) => {
  try {
    const { email } = req.body;
    const resetToken = await authService.requestPasswordReset(email);
    return res.render('auth/reset-password', {
      title: 'Reset Password',
      info: 'If that email exists, a reset token has been generated below (in production this would be emailed to you).',
      resetToken,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).render('auth/reset-password', {
      title: 'Reset Password',
      error: err.message,
    });
  }
});

// @route   POST /reset-password/confirm (complete the reset with a token)
router.post('/reset-password/confirm', async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    await authService.resetPassword({ token, newPassword });
    return res.render('auth/login', {
      title: 'Login',
      info: 'Your password has been reset successfully. Please log in.',
    });
  } catch (err) {
    return res.status(err.statusCode || 500).render('auth/reset-password', {
      title: 'Reset Password',
      error: err.message,
    });
  }
});

// @route   POST /logout
router.post('/logout', (req, res) => {
  res.clearCookie('token');
  return res.redirect('/login');
});

// ---------------------------------------------------------------------
// Protected pages (require a valid JWT cookie)
// ---------------------------------------------------------------------
router.use(authenticate);

// @route   GET /dashboard
router.get('/dashboard', async (req, res, next) => {
  try {
    const { products: allProducts } = await productService.listProducts({ limit: 1000 });
    const stats = {
      total: allProducts.length,
      active: allProducts.filter((p) => p.status === PRODUCT_STATUS.ACTIVE).length,
      draft: allProducts.filter((p) => p.status === PRODUCT_STATUS.DRAFT).length,
      archived: allProducts.filter((p) => p.status === PRODUCT_STATUS.ARCHIVED).length,
    };
    const recentProducts = allProducts.slice(0, 5);

    res.render('dashboard/index', {
      title: 'Dashboard',
      user: req.user,
      stats,
      recentProducts,
    });
  } catch (err) {
    next(err);
  }
});

// @route   GET /products
router.get('/products', async (req, res, next) => {
  try {
    const { products, pagination } = req.query.search
      ? await productService.searchProducts(req.query)
      : await productService.listProducts(req.query);

    res.render('products/list', {
      title: 'Products',
      user: req.user,
      products,
      pagination,
      query: req.query,
      statuses: Object.values(PRODUCT_STATUS),
    });
  } catch (err) {
    next(err);
  }
});

// @route   GET /products/new
router.get('/products/new', authorize(ROLES.ADMIN), (req, res) => {
  res.render('products/create', {
    title: 'Add Product',
    user: req.user,
    statuses: Object.values(PRODUCT_STATUS),
  });
});

// @route   POST /products/new
router.post('/products/new', authorize(ROLES.ADMIN), async (req, res) => {
  try {
    await productService.createProduct(req.body, req.user.id);
    return res.redirect('/products');
  } catch (err) {
    return res.status(err.statusCode || 500).render('products/create', {
      title: 'Add Product',
      user: req.user,
      error: err.message,
      formData: req.body,
      statuses: Object.values(PRODUCT_STATUS),
    });
  }
});

// @route   GET /products/:id
router.get('/products/:id', async (req, res, next) => {
  try {
    const product = await productService.getProductById(req.params.id);
    res.render('products/details', { title: product.title, user: req.user, product });
  } catch (err) {
    next(err);
  }
});

// @route   GET /products/:id/edit
router.get('/products/:id/edit', authorize(ROLES.ADMIN), async (req, res, next) => {
  try {
    const product = await productService.getProductById(req.params.id);
    res.render('products/edit', {
      title: 'Edit Product',
      user: req.user,
      product,
      statuses: Object.values(PRODUCT_STATUS),
    });
  } catch (err) {
    next(err);
  }
});

// @route   POST /products/:id/edit
router.post('/products/:id/edit', authorize(ROLES.ADMIN), async (req, res) => {
  try {
    await productService.updateProduct(req.params.id, req.body);
    return res.redirect(`/products/${req.params.id}`);
  } catch (err) {
    return res.status(err.statusCode || 500).render('products/edit', {
      title: 'Edit Product',
      user: req.user,
      error: err.message,
      product: { id: req.params.id, ...req.body },
      statuses: Object.values(PRODUCT_STATUS),
    });
  }
});

// @route   POST /products/:id/delete
router.post('/products/:id/delete', authorize(ROLES.ADMIN), async (req, res, next) => {
  try {
    await productService.deleteProduct(req.params.id);
    return res.redirect('/products');
  } catch (err) {
    next(err);
  }
});

module.exports = router;

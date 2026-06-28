/**
 * routes/productRoutes.js
 * -----------------------------------------------------------------------
 * Defines /api/products/* endpoints. All routes require authentication;
 * mutating routes (create/update/delete) additionally require the
 * "admin" role via the authorize middleware.
 *
 * IMPORTANT: /search must be declared BEFORE /:id, otherwise Express
 * would treat "search" as a product id.
 * -----------------------------------------------------------------------
 */

const express = require('express');
const router = express.Router();

const productController = require('../controllers/productController');
const { authenticate, authorize } = require('../middleware/auth');
const {
  createProductRules,
  updateProductRules,
  listProductsRules,
  handleValidationErrors,
} = require('../middleware/validator');
const { ROLES } = require('../config/constants');

// All product routes require a logged-in user.
router.use(authenticate);

// @route   GET /api/products/search
// @desc    Search products by free-text term
// @access  Private
router.get('/search', listProductsRules, handleValidationErrors, productController.search);

// @route   GET /api/products
// @desc    List products (supports filter, sort, pagination)
// @access  Private
router.get('/', listProductsRules, handleValidationErrors, productController.list);

// @route   POST /api/products
// @desc    Create a new product
// @access  Private (admin only)
router.post('/', authorize(ROLES.ADMIN), createProductRules, handleValidationErrors, productController.create);

// @route   GET /api/products/:id
// @desc    Get a single product by id
// @access  Private
router.get('/:id', productController.details);

// @route   PUT /api/products/:id
// @desc    Update a product by id
// @access  Private (admin only)
router.put('/:id', authorize(ROLES.ADMIN), updateProductRules, handleValidationErrors, productController.update);

// @route   DELETE /api/products/:id
// @desc    Delete a product by id
// @access  Private (admin only)
router.delete('/:id', authorize(ROLES.ADMIN), productController.delete);

module.exports = router;

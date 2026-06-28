/**
 * controllers/productController.js
 * -----------------------------------------------------------------------
 * Pure REST API controller for product CRUD. Always responds with the
 * project's standard JSON shape: { success, message, data | errors }.
 * The server-rendered EJS dashboard talks to these endpoints from
 * public/js/main.js using fetch(); see routes/viewRoutes.js for the
 * page-rendering routes themselves.
 * -----------------------------------------------------------------------
 */

const productService = require('../services/productService');
const { sendSuccess } = require('../utils/response');
const { HTTP_STATUS } = require('../config/constants');

const productController = {
  /**
   * POST /api/products
   * Creates a new product owned by the authenticated user.
   */
  async create(req, res, next) {
    try {
      const product = await productService.createProduct(req.body, req.user.id);
      return sendSuccess(res, HTTP_STATUS.CREATED, 'Product created successfully.', { product });
    } catch (err) {
      return next(err);
    }
  },

  /**
   * GET /api/products
   * Lists products with search/filter/sort/pagination applied.
   */
  async list(req, res, next) {
    try {
      const { products, pagination } = await productService.listProducts(req.query);
      return sendSuccess(res, HTTP_STATUS.OK, 'Products fetched successfully.', { products, pagination });
    } catch (err) {
      return next(err);
    }
  },

  /**
   * GET /api/products/search
   * Free-text search across title/description (supports the same
   * filter/sort/pagination options as list).
   */
  async search(req, res, next) {
    try {
      const { products, pagination } = await productService.searchProducts(req.query);
      return sendSuccess(res, HTTP_STATUS.OK, 'Search results fetched successfully.', { products, pagination });
    } catch (err) {
      return next(err);
    }
  },

  /**
   * GET /api/products/:id
   * Fetches a single product by id.
   */
  async details(req, res, next) {
    try {
      const product = await productService.getProductById(req.params.id);
      return sendSuccess(res, HTTP_STATUS.OK, 'Product fetched successfully.', { product });
    } catch (err) {
      return next(err);
    }
  },

  /**
   * PUT /api/products/:id
   * Updates an existing product.
   */
  async update(req, res, next) {
    try {
      const product = await productService.updateProduct(req.params.id, req.body);
      return sendSuccess(res, HTTP_STATUS.OK, 'Product updated successfully.', { product });
    } catch (err) {
      return next(err);
    }
  },

  /**
   * DELETE /api/products/:id
   * Deletes a product by id.
   */
  async delete(req, res, next) {
    try {
      await productService.deleteProduct(req.params.id);
      return sendSuccess(res, HTTP_STATUS.OK, 'Product deleted successfully.');
    } catch (err) {
      return next(err);
    }
  },
};

module.exports = productController;

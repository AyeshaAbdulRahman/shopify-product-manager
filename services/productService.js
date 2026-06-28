/**
 * services/productService.js
 * -----------------------------------------------------------------------
 * All product-related business logic. Controllers stay thin and call
 * into these functions, which talk to the Product model.
 * -----------------------------------------------------------------------
 */

const Product = require('../models/Product');
const { AppError } = require('./authService');
const { HTTP_STATUS, PRODUCT_STATUS } = require('../config/constants');
const { getPagination, buildPaginationMeta } = require('../utils/helpers');

const productService = {
  /**
   * Create a new product for the given user.
   * @param {object} data - Validated product fields.
   * @param {string} userId - Id of the authenticated user creating it.
   * @returns {Promise<object>}
   */
  async createProduct(data, userId) {
    const productData = {
      ...data,
      status: data.status || PRODUCT_STATUS.DRAFT,
    };
    return Product.create(productData, userId);
  },

  /**
   * Fetch a single product by id, throwing a 404 AppError if missing.
   * @param {string} id
   * @returns {Promise<object>}
   */
  async getProductById(id) {
    const product = await Product.findById(id);
    if (!product) {
      throw new AppError('Product not found.', HTTP_STATUS.NOT_FOUND);
    }
    return product;
  },

  /**
   * List products with search/filter/sort/pagination applied.
   * @param {object} queryParams - Raw req.query values.
   * @returns {Promise<{products: object[], pagination: object}>}
   */
  async listProducts(queryParams) {
    const { search, status, category, vendor, sortBy, order } = queryParams;
    const { page, limit, offset } = getPagination(queryParams.page, queryParams.limit);

    const { rows, total } = await Product.findAll({
      search,
      status,
      category,
      vendor,
      sortBy,
      order,
      limit,
      offset,
    });

    return {
      products: rows,
      pagination: buildPaginationMeta(total, page, limit),
    };
  },

  /**
   * Search products by a free-text term (title/description), reusing
   * the same listProducts pipeline for consistent pagination/filters.
   * @param {object} queryParams
   * @returns {Promise<{products: object[], pagination: object}>}
   */
  async searchProducts(queryParams) {
    if (!queryParams.search) {
      throw new AppError('A "search" query parameter is required.', HTTP_STATUS.BAD_REQUEST);
    }
    return productService.listProducts(queryParams);
  },

  /**
   * Update an existing product. Verifies it exists first.
   * @param {string} id
   * @param {object} data - Fields to update.
   * @returns {Promise<object>} The updated product.
   */
  async updateProduct(id, data) {
    await productService.getProductById(id); // throws 404 if missing
    await Product.update(id, data);
    return productService.getProductById(id);
  },

  /**
   * Delete a product by id. Throws 404 if it doesn't exist.
   * @param {string} id
   * @returns {Promise<void>}
   */
  async deleteProduct(id) {
    const deletedCount = await Product.remove(id);
    if (deletedCount === 0) {
      throw new AppError('Product not found.', HTTP_STATUS.NOT_FOUND);
    }
  },
};

module.exports = productService;

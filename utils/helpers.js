/**
 * utils/helpers.js
 * -----------------------------------------------------------------------
 * Small, reusable, pure helper functions that don't belong to any single
 * model/service. Keeping them here avoids duplicating logic.
 * -----------------------------------------------------------------------
 */

const { v4: uuidv4 } = require('uuid');
const { PAGINATION } = require('../config/constants');

/**
 * Generate a new UUID v4 string.
 * Used for primary keys and password reset tokens.
 * @returns {string} A UUID v4 string.
 */
function generateId() {
  return uuidv4();
}

/**
 * Normalise and validate pagination query parameters.
 * @param {string|number} page - Requested page number.
 * @param {string|number} limit - Requested page size.
 * @returns {{page: number, limit: number, offset: number}}
 */
function getPagination(page, limit) {
  let parsedPage = parseInt(page, 10);
  let parsedLimit = parseInt(limit, 10);

  if (!Number.isInteger(parsedPage) || parsedPage < 1) {
    parsedPage = PAGINATION.DEFAULT_PAGE;
  }

  if (!Number.isInteger(parsedLimit) || parsedLimit < 1) {
    parsedLimit = PAGINATION.DEFAULT_LIMIT;
  }

  if (parsedLimit > PAGINATION.MAX_LIMIT) {
    parsedLimit = PAGINATION.MAX_LIMIT;
  }

  const offset = (parsedPage - 1) * parsedLimit;

  return { page: parsedPage, limit: parsedLimit, offset };
}

/**
 * Build a consistent pagination metadata object for API responses.
 * @param {number} totalItems - Total number of matching records.
 * @param {number} page - Current page number.
 * @param {number} limit - Page size.
 * @returns {object} Pagination metadata.
 */
function buildPaginationMeta(totalItems, page, limit) {
  const totalPages = Math.max(Math.ceil(totalItems / limit), 1);
  return {
    totalItems,
    totalPages,
    currentPage: page,
    pageSize: limit,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
}

module.exports = { generateId, getPagination, buildPaginationMeta };

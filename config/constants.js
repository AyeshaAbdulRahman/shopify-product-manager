/**
 * config/constants.js
 * -----------------------------------------------------------------------
 * Centralised place for "magic values" used throughout the application.
 * Keeping these in one file avoids hard-coded strings/numbers scattered
 * across controllers, services and middleware.
 * -----------------------------------------------------------------------
 */

module.exports = {
  // ---------------------------------------------------------------------
  // User roles
  // ---------------------------------------------------------------------
  ROLES: {
    ADMIN: 'admin',
    USER: 'user',
  },

  // ---------------------------------------------------------------------
  // Product status values
  // ---------------------------------------------------------------------
  PRODUCT_STATUS: {
    ACTIVE: 'active',
    DRAFT: 'draft',
    ARCHIVED: 'archived',
  },

  // ---------------------------------------------------------------------
  // Pagination defaults
  // ---------------------------------------------------------------------
  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 10,
    MAX_LIMIT: 100,
  },

  // ---------------------------------------------------------------------
  // HTTP status codes (named, so controllers never hard-code numbers)
  // ---------------------------------------------------------------------
  HTTP_STATUS: {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    INTERNAL_SERVER_ERROR: 500,
  },
};

/**
 * middleware/validator.js
 * -----------------------------------------------------------------------
 * Validation rule-sets built with express-validator, plus a generic
 * `handleValidationErrors` middleware that converts validation failures
 * into the project's standard error response shape (400 Bad Request).
 * -----------------------------------------------------------------------
 */

const { body, query, validationResult } = require('express-validator');
const { sendError } = require('../utils/response');
const { HTTP_STATUS, PRODUCT_STATUS } = require('../config/constants');

/**
 * Generic middleware that inspects the result of any express-validator
 * rules declared earlier in the chain. If validation failed, it short
 * circuits the request with a 400 response containing every error.
 */
function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map((e) => ({
      field: e.path,
      message: e.msg,
    }));
    return sendError(res, HTTP_STATUS.BAD_REQUEST, 'Validation failed.', formattedErrors);
  }
  return next();
}

// ---------------------------------------------------------------------
// Auth validation rule-sets
// ---------------------------------------------------------------------

const signupRules = [
  body('name').trim().notEmpty().withMessage('Name is required.'),
  body('email').trim().notEmpty().withMessage('Email is required.').isEmail().withMessage('Email must be a valid email address.').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long.'),
  body('role').optional().isIn(['admin', 'user']).withMessage('Role must be either "admin" or "user".'),
];

const loginRules = [
  body('email').trim().notEmpty().withMessage('Email is required.').isEmail().withMessage('Email must be a valid email address.').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required.'),
];

const resetPasswordRequestRules = [
  body('email').trim().notEmpty().withMessage('Email is required.').isEmail().withMessage('Email must be a valid email address.').normalizeEmail(),
];

const resetPasswordRules = [
  body('token').notEmpty().withMessage('Reset token is required.'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters long.'),
];

// ---------------------------------------------------------------------
// Product validation rule-sets
// ---------------------------------------------------------------------

const createProductRules = [
  body('title').trim().notEmpty().withMessage('Title is required.'),
  body('price').notEmpty().withMessage('Price is required.').isFloat({ gt: 0 }).withMessage('Price must be a positive number.'),
  body('quantity').notEmpty().withMessage('Quantity is required.').isInt({ min: 0 }).withMessage('Quantity must be a positive integer.'),
  body('description').optional({ checkFalsy: true }).isString(),
  body('vendor').optional({ checkFalsy: true }).isString(),
  body('category').optional({ checkFalsy: true }).isString(),
  body('image').optional({ checkFalsy: true }).isURL().withMessage('Image must be a valid URL.'),
  body('status')
    .optional({ checkFalsy: true })
    .isIn(Object.values(PRODUCT_STATUS))
    .withMessage(`Status must be one of: ${Object.values(PRODUCT_STATUS).join(', ')}.`),
];

const updateProductRules = [
  body('title').optional({ checkFalsy: true }).trim().notEmpty().withMessage('Title cannot be empty.'),
  body('price').optional({ checkFalsy: false }).isFloat({ gt: 0 }).withMessage('Price must be a positive number.'),
  body('quantity').optional({ checkFalsy: false }).isInt({ min: 0 }).withMessage('Quantity must be a positive integer.'),
  body('description').optional({ checkFalsy: true }).isString(),
  body('vendor').optional({ checkFalsy: true }).isString(),
  body('category').optional({ checkFalsy: true }).isString(),
  body('image').optional({ checkFalsy: true }).isURL().withMessage('Image must be a valid URL.'),
  body('status')
    .optional({ checkFalsy: true })
    .isIn(Object.values(PRODUCT_STATUS))
    .withMessage(`Status must be one of: ${Object.values(PRODUCT_STATUS).join(', ')}.`),
];

const listProductsRules = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer.'),
  query('limit').optional().isInt({ min: 1 }).withMessage('Limit must be a positive integer.'),
  query('status').optional().isIn(Object.values(PRODUCT_STATUS)).withMessage('Invalid status filter.'),
  query('sortBy').optional().isIn(['title', 'price', 'quantity', 'createdAt', 'updatedAt']).withMessage('Invalid sortBy column.'),
  query('order').optional().isIn(['asc', 'desc', 'ASC', 'DESC']).withMessage('Order must be asc or desc.'),
];

module.exports = {
  handleValidationErrors,
  signupRules,
  loginRules,
  resetPasswordRequestRules,
  resetPasswordRules,
  createProductRules,
  updateProductRules,
  listProductsRules,
};

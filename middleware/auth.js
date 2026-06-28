/**
 * middleware/auth.js
 * -----------------------------------------------------------------------
 * Two middlewares:
 *   1. `authenticate`  - verifies the JWT (from cookie or Authorization
 *      header) and attaches the decoded user to req.user.
 *   2. `authorize`     - restricts a route to specific roles.
 * -----------------------------------------------------------------------
 */

const { verifyToken } = require('../utils/jwt');
const { sendError } = require('../utils/response');
const { HTTP_STATUS } = require('../config/constants');

/**
 * Extract a JWT from either the `Authorization: Bearer <token>` header
 * or the `token` cookie (used by the server-rendered EJS views).
 * @param {import('express').Request} req
 * @returns {string|null}
 */
function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.split(' ')[1];
  }
  if (req.cookies && req.cookies.token) {
    return req.cookies.token;
  }
  return null;
}

/**
 * Middleware: verifies the JWT and attaches `req.user`.
 * Responds with 401 Unauthorized if the token is missing/invalid/expired.
 */
function authenticate(req, res, next) {
  const token = extractToken(req);

  if (!token) {
    if (req.originalUrl.startsWith('/api')) {
      return sendError(res, HTTP_STATUS.UNAUTHORIZED, 'Authentication token is missing.');
    }
    return res.redirect('/login');
  }

  try {
    const decoded = verifyToken(token);
    req.user = decoded; // { id, role, email, name }
    return next();
  } catch (err) {
    if (req.originalUrl.startsWith('/api')) {
      return sendError(res, HTTP_STATUS.UNAUTHORIZED, 'Invalid or expired authentication token.');
    }
    return res.redirect('/login');
  }
}

/**
 * Middleware factory: restricts access to the supplied list of roles.
 * Must be used AFTER `authenticate`.
 * @param  {...string} allowedRoles - e.g. authorize('admin')
 */
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, HTTP_STATUS.UNAUTHORIZED, 'You must be logged in to perform this action.');
    }
    if (!allowedRoles.includes(req.user.role)) {
      return sendError(res, HTTP_STATUS.FORBIDDEN, 'You do not have permission to perform this action.');
    }
    return next();
  };
}

module.exports = { authenticate, authorize };

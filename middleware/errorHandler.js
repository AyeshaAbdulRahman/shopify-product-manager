/**
 * middleware/errorHandler.js
 * -----------------------------------------------------------------------
 * Express's global error-handling middleware. Any error passed to
 * `next(err)` anywhere in the app ends up here. Ensures we NEVER leak
 * stack traces in production and ALWAYS respond with the standard
 * { success, message, errors } shape for API routes.
 * -----------------------------------------------------------------------
 */

const { sendError } = require('../utils/response');
const { HTTP_STATUS } = require('../config/constants');

// eslint-disable-next-line no-unused-vars
function globalErrorHandler(err, req, res, next) {
  console.error('Unhandled error:', err);

  const statusCode = err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
  const message = err.message || 'Internal Server Error';
  const isProduction = process.env.NODE_ENV === 'production';

  // Only attach a stack trace for genuinely unexpected errors (no
  // statusCode means it wasn't a deliberate AppError thrown by a
  // service), and never in production.
  const isUnexpectedError = !err.statusCode;
  const debugErrors = !isProduction && isUnexpectedError ? [err.stack] : [];

  if (req.originalUrl.startsWith('/api')) {
    return sendError(res, statusCode, message, debugErrors);
  }

  return res.status(statusCode).render('errors/500', {
    title: 'Server Error',
    message,
  });
}

module.exports = globalErrorHandler;

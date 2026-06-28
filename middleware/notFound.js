/**
 * middleware/notFound.js
 * -----------------------------------------------------------------------
 * Catches any request that didn't match a defined route. Must be
 * registered AFTER all other routes but BEFORE the global error handler.
 * -----------------------------------------------------------------------
 */

const { sendError } = require('../utils/response');
const { HTTP_STATUS } = require('../config/constants');

function notFoundHandler(req, res, next) {
  // API requests get a JSON 404; browser requests get a rendered page.
  if (req.originalUrl.startsWith('/api')) {
    return sendError(res, HTTP_STATUS.NOT_FOUND, `Route ${req.method} ${req.originalUrl} not found.`);
  }
  return res.status(HTTP_STATUS.NOT_FOUND).render('errors/404', {
    title: 'Page Not Found',
  });
}

module.exports = notFoundHandler;

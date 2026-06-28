/**
 * utils/response.js
 * -----------------------------------------------------------------------
 * Guarantees every API response follows the exact same shape, as
 * required by the assignment:
 *
 *   Success: { success: true,  message, data }
 *   Failure: { success: false, message, errors }
 * -----------------------------------------------------------------------
 */

/**
 * Send a successful JSON response.
 * @param {import('express').Response} res - Express response object.
 * @param {number} statusCode - HTTP status code (default 200).
 * @param {string} message - Human readable success message.
 * @param {object|Array} data - Payload to return to the client.
 */
function sendSuccess(res, statusCode = 200, message = 'Success', data = {}) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

/**
 * Send a failure JSON response.
 * @param {import('express').Response} res - Express response object.
 * @param {number} statusCode - HTTP status code (default 400).
 * @param {string} message - Human readable error message.
 * @param {Array} errors - Optional array of detailed error objects/strings.
 */
function sendError(res, statusCode = 400, message = 'Something went wrong', errors = []) {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
}

module.exports = { sendSuccess, sendError };

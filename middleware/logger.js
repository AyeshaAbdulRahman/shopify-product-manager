/**
 * middleware/logger.js
 * -----------------------------------------------------------------------
 * Custom request logger (in addition to Morgan) that writes every
 * request's Method, URL, Timestamp, Status Code and Response Time to
 * both the console and a rotating log file (logs/requests.log).
 * -----------------------------------------------------------------------
 */

const fs = require('fs');
const path = require('path');

const LOG_DIR = path.join(__dirname, '..', 'logs');
const LOG_FILE = path.join(LOG_DIR, 'requests.log');

// Make sure the logs directory exists (it is created by default, but this
// keeps the app robust if `logs/` is ever removed).
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

/**
 * Express middleware that logs every incoming request and its outcome.
 */
function requestLogger(req, res, next) {
  const startTime = process.hrtime.bigint();
  const timestamp = new Date().toISOString();

  res.on('finish', () => {
    const endTime = process.hrtime.bigint();
    const durationMs = Number(endTime - startTime) / 1e6;

    const logLine = `[${timestamp}] ${req.method} ${req.originalUrl} - ${res.statusCode} - ${durationMs.toFixed(2)}ms\n`;

    // Print to console for live visibility during development.
    console.log(logLine.trim());

    // Persist to file for later inspection (fire-and-forget, non-blocking).
    fs.appendFile(LOG_FILE, logLine, (err) => {
      if (err) console.error('Failed to write to request log file:', err.message);
    });
  });

  next();
}

module.exports = requestLogger;

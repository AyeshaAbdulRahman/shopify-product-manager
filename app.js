/**
 * app.js
 * -----------------------------------------------------------------------
 * Application entry point. Responsible for:
 *   1. Loading environment variables.
 *   2. Initialising the SQLite database (auto-creates tables).
 *   3. Configuring global middleware (security, parsing, logging).
 *   4. Mounting the EJS view engine and the full route tree.
 *   5. Wiring up the 404 and global error handlers (must be LAST).
 *   6. Starting the HTTP server.
 * -----------------------------------------------------------------------
 */

require('dotenv').config();

const express = require('express');
const path = require('path');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');

const { initDatabase } = require('./database/init');
const requestLogger = require('./middleware/logger');
const notFoundHandler = require('./middleware/notFound');
const globalErrorHandler = require('./middleware/errorHandler');
const routes = require('./routes');

const app = express();
const PORT = process.env.PORT || 3000;

// ---------------------------------------------------------------------
// Security middleware
// ---------------------------------------------------------------------
// Helmet sets a range of protective HTTP headers (XSS, sniffing, etc.).
// CSP is relaxed slightly so Bootstrap (CDN) + inline EJS scripts work.
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://cdn.jsdelivr.net'],
        scriptSrc: ["'self'", "'unsafe-inline'", 'https://cdn.jsdelivr.net'],
        imgSrc: ["'self'", 'data:', 'https:'],
        fontSrc: ["'self'", 'https://cdn.jsdelivr.net'],
      },
    },
  })
);
app.use(cors());

// Basic rate limiting (bonus security requirement) - protects against
// brute-force / abuse on the whole API surface.
const limiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: Number(process.env.RATE_LIMIT_MAX_REQUESTS) || 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.', errors: [] },
});
app.use('/api', limiter);

// ---------------------------------------------------------------------
// Body / cookie parsing middleware
// ---------------------------------------------------------------------
app.use(express.json()); // JSON parsing middleware (requirement)
app.use(express.urlencoded({ extended: true })); // HTML form submissions
app.use(cookieParser());

// ---------------------------------------------------------------------
// Logging middleware
// ---------------------------------------------------------------------
app.use(morgan('dev')); // Human-friendly console logging
app.use(requestLogger); // Custom file-based request logger (requirement)

// ---------------------------------------------------------------------
// Static assets
// ---------------------------------------------------------------------
app.use(express.static(path.join(__dirname, 'public')));

// ---------------------------------------------------------------------
// View engine (EJS)
// ---------------------------------------------------------------------
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ---------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------
app.use('/', routes);

// ---------------------------------------------------------------------
// 404 + global error handlers (ORDER MATTERS - must be registered last)
// ---------------------------------------------------------------------
app.use(notFoundHandler);
app.use(globalErrorHandler);

// ---------------------------------------------------------------------
// Database readiness
// ---------------------------------------------------------------------
// Run migrations as soon as this module is loaded (whether started
// directly with `node app.js` or required by the test suite via
// supertest). Exporting the promise lets tests `await app.dbReady`
// before firing requests, guaranteeing tables exist first.
const dbReady = initDatabase();

async function startServer() {
  await dbReady;
  app.listen(PORT, () => {
    console.log(`🚀 Shopify Product Manager running at http://localhost:${PORT}`);
    console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
  });
}

// Only auto-start the HTTP server when this file is executed directly
// (`node app.js` / `npm start` / `npm run dev`). When required by Jest +
// Supertest, the test suite controls the server lifecycle itself.
if (require.main === module) {
  startServer();
}

module.exports = app;
module.exports.dbReady = dbReady;

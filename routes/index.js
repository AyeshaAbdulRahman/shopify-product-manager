/**
 * routes/index.js
 * -----------------------------------------------------------------------
 * Aggregates every router in the application. app.js only needs to
 * import this single file to mount the entire route tree.
 * -----------------------------------------------------------------------
 */

const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const productRoutes = require('./productRoutes');
const viewRoutes = require('./viewRoutes');
const { sendError } = require('../utils/response');
const { HTTP_STATUS } = require('../config/constants');

// ---------------------------------------------------------------------
// JSON REST API - everything under /api
// ---------------------------------------------------------------------
router.use('/api/auth', authRoutes);
router.use('/api/products', productRoutes);

// Catch any /api/* path that didn't match a route above and respond
// with a JSON 404 immediately - otherwise it would fall through to the
// view routes below and incorrectly hit their authenticate middleware.
router.use('/api', (req, res) => {
  return sendError(res, HTTP_STATUS.NOT_FOUND, `Route ${req.method} ${req.originalUrl} not found.`);
});

// ---------------------------------------------------------------------
// Server-rendered EJS dashboard - everything else
// ---------------------------------------------------------------------
router.use('/', viewRoutes);

module.exports = router;

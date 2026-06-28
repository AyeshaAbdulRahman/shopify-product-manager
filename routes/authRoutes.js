/**
 * routes/authRoutes.js
 * -----------------------------------------------------------------------
 * Defines /api/auth/* endpoints and wires up validation middleware
 * before delegating to authController.
 * -----------------------------------------------------------------------
 */

const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const {
  signupRules,
  loginRules,
  handleValidationErrors,
} = require('../middleware/validator');

// @route   POST /api/auth/signup
// @desc    Register a new user
// @access  Public
router.post('/signup', signupRules, handleValidationErrors, authController.signup);

// @route   POST /api/auth/login
// @desc    Authenticate a user and issue a JWT
// @access  Public
router.post('/login', loginRules, handleValidationErrors, authController.login);

// @route   POST /api/auth/logout
// @desc    Log the current user out (clears auth cookie)
// @access  Public
router.post('/logout', authController.logout);

// @route   POST /api/auth/reset-password
// @desc    Request a password reset token, or complete a reset
// @access  Public
router.post('/reset-password', authController.resetPassword);

module.exports = router;

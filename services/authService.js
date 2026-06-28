/**
 * services/authService.js
 * -----------------------------------------------------------------------
 * All authentication-related business logic. Controllers stay thin and
 * simply call into these functions, which talk to the User model.
 * -----------------------------------------------------------------------
 */

const crypto = require('crypto');
const User = require('../models/User');
const { hashPassword, comparePassword } = require('../utils/hash');
const { signToken } = require('../utils/jwt');
const { HTTP_STATUS, ROLES } = require('../config/constants');

/**
 * Custom error class that carries an HTTP status code, so the global
 * error handler / controllers can respond with the right status.
 */
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

const authService = {
  /**
   * Register a new user.
   * @param {{name: string, email: string, password: string, role?: string}} payload
   * @returns {Promise<{user: object, token: string}>}
   */
  async signup({ name, email, password, role }) {
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      throw new AppError('An account with this email already exists.', HTTP_STATUS.BAD_REQUEST);
    }

    const hashedPassword = await hashPassword(password);
    const safeRole = role === ROLES.ADMIN ? ROLES.ADMIN : ROLES.USER;

    const user = await User.create({ name, email, password: hashedPassword, role: safeRole });
    const token = signToken({ id: user.id, name: user.name, email: user.email, role: user.role });

    return { user, token };
  },

  /**
   * Authenticate a user with email + password.
   * @param {{email: string, password: string}} payload
   * @returns {Promise<{user: object, token: string}>}
   */
  async login({ email, password }) {
    const user = await User.findByEmail(email);
    if (!user) {
      throw new AppError('Invalid email or password.', HTTP_STATUS.UNAUTHORIZED);
    }

    const isMatch = await comparePassword(password, user.password);
    if (!isMatch) {
      throw new AppError('Invalid email or password.', HTTP_STATUS.UNAUTHORIZED);
    }

    const token = signToken({ id: user.id, name: user.name, email: user.email, role: user.role });

    return {
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      token,
    };
  },

  /**
   * Generate and store a password-reset token for the given email.
   * Always resolves (even if the email doesn't exist) to avoid leaking
   * which emails are registered.
   * @param {string} email
   * @returns {Promise<string|null>} The raw reset token (null if user not found).
   */
  async requestPasswordReset(email) {
    const user = await User.findByEmail(email);
    if (!user) {
      return null;
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour from now

    await User.setResetToken(user.id, token, expiry.toISOString());
    return token;
  },

  /**
   * Complete a password reset using a valid token.
   * @param {{token: string, newPassword: string}} payload
   * @returns {Promise<void>}
   */
  async resetPassword({ token, newPassword }) {
    const user = await User.findByResetToken(token);
    if (!user) {
      throw new AppError('Reset token is invalid or has expired.', HTTP_STATUS.BAD_REQUEST);
    }

    const hashedPassword = await hashPassword(newPassword);
    await User.updatePassword(user.id, hashedPassword);
  },
};

module.exports = { authService, AppError };

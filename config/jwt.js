/**
 * config/jwt.js
 * -----------------------------------------------------------------------
 * Centralises JWT-related configuration so secrets/expiry are read from
 * environment variables in exactly one place.
 * -----------------------------------------------------------------------
 */

require('dotenv').config();

module.exports = {
  secret: process.env.JWT_SECRET,
  expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  cookieExpiresInDays: Number(process.env.JWT_COOKIE_EXPIRES_IN_DAYS) || 1,
};

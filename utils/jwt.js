/**
 * utils/jwt.js
 * -----------------------------------------------------------------------
 * Helper functions for signing and verifying JSON Web Tokens. All JWT
 * configuration is pulled from config/jwt.js so secrets stay centralised.
 * -----------------------------------------------------------------------
 */

const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/jwt');

/**
 * Sign a new JWT for an authenticated user.
 * @param {object} payload - Data to embed in the token (e.g. { id, role }).
 * @returns {string} A signed JWT.
 */
function signToken(payload) {
  return jwt.sign(payload, jwtConfig.secret, {
    expiresIn: jwtConfig.expiresIn,
  });
}

/**
 * Verify a JWT and return its decoded payload.
 * Throws if the token is invalid or expired - callers should catch this.
 * @param {string} token - The JWT to verify.
 * @returns {object} The decoded payload.
 */
function verifyToken(token) {
  return jwt.verify(token, jwtConfig.secret);
}

module.exports = { signToken, verifyToken };

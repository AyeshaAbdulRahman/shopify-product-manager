/**
 * utils/hash.js
 * -----------------------------------------------------------------------
 * Thin wrapper around bcrypt so the rest of the codebase never imports
 * bcrypt directly. This keeps the hashing algorithm swappable in future.
 * -----------------------------------------------------------------------
 */

const bcrypt = require('bcryptjs');

const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;

/**
 * Hash a plain-text password.
 * @param {string} plainPassword - The raw password supplied by the user.
 * @returns {Promise<string>} The bcrypt hash.
 */
async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, SALT_ROUNDS);
}

/**
 * Compare a plain-text password against a stored bcrypt hash.
 * @param {string} plainPassword - The raw password supplied at login.
 * @param {string} hashedPassword - The hash stored in the database.
 * @returns {Promise<boolean>} True if the password matches.
 */
async function comparePassword(plainPassword, hashedPassword) {
  return bcrypt.compare(plainPassword, hashedPassword);
}

module.exports = { hashPassword, comparePassword };

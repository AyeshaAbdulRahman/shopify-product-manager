/**
 * models/User.js
 * -----------------------------------------------------------------------
 * Data-access layer for the `users` table. Built on node:sqlite's
 * synchronous DatabaseSync API under the hood, but every function still
 * returns a Promise so services/controllers can `await` it exactly like
 * they would with any other async driver. No business logic lives here -
 * only raw persistence concerns.
 * -----------------------------------------------------------------------
 */

const db = require('../config/database');
const { generateId } = require('../utils/helpers');
const { ROLES } = require('../config/constants');

const User = {
  /**
   * Create a new user record.
   * @param {{name: string, email: string, password: string, role?: string}} userData
   * @returns {Promise<object>} The newly created user (without password).
   */
  create({ name, email, password, role = ROLES.USER }) {
    return new Promise((resolve, reject) => {
      try {
        const id = generateId();
        const stmt = db.prepare(`
          INSERT INTO users (id, name, email, password, role)
          VALUES (?, ?, ?, ?, ?)
        `);
        stmt.run(id, name, email, password, role);
        resolve({ id, name, email, role });
      } catch (err) {
        reject(err);
      }
    });
  },

  /**
   * Find a single user by email address.
   * @param {string} email
   * @returns {Promise<object|undefined>}
   */
  findByEmail(email) {
    return new Promise((resolve, reject) => {
      try {
        const stmt = db.prepare(`SELECT * FROM users WHERE email = ?`);
        resolve(stmt.get(email));
      } catch (err) {
        reject(err);
      }
    });
  },

  /**
   * Find a single user by primary key.
   * @param {string} id
   * @returns {Promise<object|undefined>}
   */
  findById(id) {
    return new Promise((resolve, reject) => {
      try {
        const stmt = db.prepare(`SELECT * FROM users WHERE id = ?`);
        resolve(stmt.get(id));
      } catch (err) {
        reject(err);
      }
    });
  },

  /**
   * Find a user by their active (non-expired) password reset token.
   * @param {string} token
   * @returns {Promise<object|undefined>}
   */
  findByResetToken(token) {
    return new Promise((resolve, reject) => {
      try {
        const stmt = db.prepare(`
          SELECT * FROM users
          WHERE resetToken = ? AND resetTokenExpiry > datetime('now')
        `);
        resolve(stmt.get(token));
      } catch (err) {
        reject(err);
      }
    });
  },

  /**
   * Store a password-reset token and its expiry on a user record.
   * @param {string} userId
   * @param {string} token
   * @param {string} expiryIso - ISO8601 datetime string.
   * @returns {Promise<void>}
   */
  setResetToken(userId, token, expiryIso) {
    return new Promise((resolve, reject) => {
      try {
        const stmt = db.prepare(`
          UPDATE users SET resetToken = ?, resetTokenExpiry = ? WHERE id = ?
        `);
        stmt.run(token, expiryIso, userId);
        resolve();
      } catch (err) {
        reject(err);
      }
    });
  },

  /**
   * Update a user's password and clear any reset token.
   * @param {string} userId
   * @param {string} hashedPassword
   * @returns {Promise<void>}
   */
  updatePassword(userId, hashedPassword) {
    return new Promise((resolve, reject) => {
      try {
        const stmt = db.prepare(`
          UPDATE users
          SET password = ?, resetToken = NULL, resetTokenExpiry = NULL
          WHERE id = ?
        `);
        stmt.run(hashedPassword, userId);
        resolve();
      } catch (err) {
        reject(err);
      }
    });
  },
};

module.exports = User;

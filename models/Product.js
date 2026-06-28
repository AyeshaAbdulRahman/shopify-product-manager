/**
 * models/Product.js
 * -----------------------------------------------------------------------
 * Data-access layer for the `products` table. Supports full CRUD plus
 * search, filtering, sorting and pagination, all built with parameterised
 * queries to prevent SQL injection. Built on node:sqlite's synchronous
 * DatabaseSync API, wrapped in Promises so the rest of the codebase can
 * `await` it like any other async driver.
 * -----------------------------------------------------------------------
 */

const db = require('../config/database');
const { generateId } = require('../utils/helpers');

// Columns that are safe to sort by - used to whitelist the `sortBy` input
// and prevent SQL injection via the ORDER BY clause.
const SORTABLE_COLUMNS = ['title', 'price', 'quantity', 'createdAt', 'updatedAt'];

const Product = {
  /**
   * Create a new product owned by a specific user.
   * @param {object} data - Product fields.
   * @param {string} userId - Owner's user id.
   * @returns {Promise<object>} The created product.
   */
  create(data, userId) {
    return new Promise((resolve, reject) => {
      try {
        const id = generateId();
        const { title, description, price, quantity, vendor, category, status, image } = data;
        const stmt = db.prepare(`
          INSERT INTO products
            (id, title, description, price, quantity, vendor, category, status, image, userId)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        stmt.run(
          id,
          title,
          description || null,
          price,
          quantity,
          vendor || null,
          category || null,
          status,
          image || null,
          userId
        );
        resolve({ id, ...data, userId });
      } catch (err) {
        reject(err);
      }
    });
  },

  /**
   * Find a single product by its id.
   * @param {string} id
   * @returns {Promise<object|undefined>}
   */
  findById(id) {
    return new Promise((resolve, reject) => {
      try {
        const stmt = db.prepare(`SELECT * FROM products WHERE id = ?`);
        resolve(stmt.get(id));
      } catch (err) {
        reject(err);
      }
    });
  },

  /**
   * List products with optional search, filtering, sorting and pagination.
   * @param {object} options
   * @param {string} [options.search] - Free-text search against title/description.
   * @param {string} [options.status] - Filter by exact status.
   * @param {string} [options.category] - Filter by exact category.
   * @param {string} [options.vendor] - Filter by exact vendor.
   * @param {string} [options.sortBy] - Column to sort by (whitelisted).
   * @param {string} [options.order] - 'ASC' or 'DESC'.
   * @param {number} options.limit - Page size.
   * @param {number} options.offset - Row offset.
   * @returns {Promise<{rows: object[], total: number}>}
   */
  findAll({ search, status, category, vendor, sortBy, order, limit, offset }) {
    return new Promise((resolve, reject) => {
      try {
        const conditions = [];
        const params = [];

        if (search) {
          conditions.push('(title LIKE ? OR description LIKE ?)');
          params.push(`%${search}%`, `%${search}%`);
        }
        if (status) {
          conditions.push('status = ?');
          params.push(status);
        }
        if (category) {
          conditions.push('category = ?');
          params.push(category);
        }
        if (vendor) {
          conditions.push('vendor = ?');
          params.push(vendor);
        }

        const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

        // Whitelist sort column/direction to avoid SQL injection.
        const safeSortBy = SORTABLE_COLUMNS.includes(sortBy) ? sortBy : 'createdAt';
        const safeOrder = String(order).toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

        const countStmt = db.prepare(`SELECT COUNT(*) AS total FROM products ${whereClause}`);
        const countRow = countStmt.get(...params);

        const dataStmt = db.prepare(`
          SELECT * FROM products
          ${whereClause}
          ORDER BY ${safeSortBy} ${safeOrder}
          LIMIT ? OFFSET ?
        `);
        const rows = dataStmt.all(...params, limit, offset);

        resolve({ rows, total: countRow.total });
      } catch (err) {
        reject(err);
      }
    });
  },

  /**
   * Update an existing product. Only the supplied fields are updated.
   * @param {string} id
   * @param {object} data - Fields to update.
   * @returns {Promise<void>}
   */
  update(id, data) {
    return new Promise((resolve, reject) => {
      try {
        const allowedFields = ['title', 'description', 'price', 'quantity', 'vendor', 'category', 'status', 'image'];
        const fieldsToUpdate = Object.keys(data).filter((key) => allowedFields.includes(key));

        if (fieldsToUpdate.length === 0) {
          return resolve();
        }

        const setClause = fieldsToUpdate.map((field) => `${field} = ?`).join(', ');
        const params = fieldsToUpdate.map((field) => data[field]);

        const stmt = db.prepare(`
          UPDATE products
          SET ${setClause}, updatedAt = CURRENT_TIMESTAMP
          WHERE id = ?
        `);
        stmt.run(...params, id);
        resolve();
      } catch (err) {
        reject(err);
      }
    });
  },

  /**
   * Delete a product by id.
   * @param {string} id
   * @returns {Promise<number>} Number of rows deleted.
   */
  remove(id) {
    return new Promise((resolve, reject) => {
      try {
        const stmt = db.prepare(`DELETE FROM products WHERE id = ?`);
        const result = stmt.run(id);
        resolve(result.changes);
      } catch (err) {
        reject(err);
      }
    });
  },
};

module.exports = Product;

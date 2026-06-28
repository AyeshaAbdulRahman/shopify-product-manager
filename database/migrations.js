/**
 * database/migrations.js
 * -----------------------------------------------------------------------
 * Defines and runs the SQL statements that create the application's
 * tables. Uses `CREATE TABLE IF NOT EXISTS` so it is safe to run on
 * every server start without wiping existing data.
 *
 * Built on node:sqlite's synchronous DatabaseSync API - db.exec() runs
 * DDL statements immediately, with no callbacks needed.
 * -----------------------------------------------------------------------
 */

const db = require('../config/database');

const CREATE_USERS_TABLE = `
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user',
    resetToken TEXT,
    resetTokenExpiry DATETIME,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`;

const CREATE_PRODUCTS_TABLE = `
  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL CHECK (price >= 0),
    quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
    vendor TEXT,
    category TEXT,
    status TEXT NOT NULL DEFAULT 'draft',
    image TEXT,
    userId TEXT NOT NULL,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE
  );
`;

// Helpful indexes for search / filter / sort performance.
const CREATE_PRODUCT_TITLE_INDEX = `CREATE INDEX IF NOT EXISTS idx_products_title ON products (title);`;
const CREATE_PRODUCT_STATUS_INDEX = `CREATE INDEX IF NOT EXISTS idx_products_status ON products (status);`;
const CREATE_PRODUCT_CATEGORY_INDEX = `CREATE INDEX IF NOT EXISTS idx_products_category ON products (category);`;

/**
 * Run all migrations sequentially. Returns a resolved Promise once every
 * statement has executed, or a rejected Promise on the first error -
 * kept as a Promise-returning function so callers don't need to care
 * that the underlying driver is synchronous.
 * @returns {Promise<void>}
 */
function runMigrations() {
  const statements = [
    CREATE_USERS_TABLE,
    CREATE_PRODUCTS_TABLE,
    CREATE_PRODUCT_TITLE_INDEX,
    CREATE_PRODUCT_STATUS_INDEX,
    CREATE_PRODUCT_CATEGORY_INDEX,
  ];

  return new Promise((resolve, reject) => {
    try {
      statements.forEach((sql) => db.exec(sql));
      console.log('All database migrations completed successfully.');
      resolve();
    } catch (err) {
      console.error('Migration failed:', err.message);
      reject(err);
    }
  });
}

module.exports = { runMigrations };

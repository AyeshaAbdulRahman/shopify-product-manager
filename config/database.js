/**
 * config/database.js
 * -----------------------------------------------------------------------
 * Creates and exports a single, shared SQLite database connection.
 *
 * IMPLEMENTATION NOTE: this project uses Node's built-in `node:sqlite`
 * module (DatabaseSync) rather than the third-party `sqlite3` npm
 * package. Functionally both give you a real, on-disk SQLite database -
 * `node:sqlite` just ships inside Node.js itself (v22.5+), so there is
 * zero native compilation step and zero extra dependency to install.
 * See README.md -> "A note on the SQLite driver" for the full rationale
 * and instructions for swapping back to the `sqlite3` package if you
 * prefer it in your own environment.
 * -----------------------------------------------------------------------
 */

const { DatabaseSync } = require('node:sqlite');
const path = require('path');
require('dotenv').config();

const DB_PATH = process.env.DB_PATH
  ? path.resolve(process.cwd(), process.env.DB_PATH)
  : path.resolve(process.cwd(), 'database.sqlite');

let db;
try {
  // `open: true` creates the file automatically if it doesn't exist yet.
  db = new DatabaseSync(DB_PATH, { open: true });
  console.log(`Connected to SQLite database at ${DB_PATH}`);
} catch (err) {
  console.error('Failed to connect to SQLite database:', err.message);
  process.exit(1);
}

// Enable foreign key constraint enforcement (off by default in SQLite).
db.exec('PRAGMA foreign_keys = ON;');

module.exports = db;

/**
 * database/init.js
 * -----------------------------------------------------------------------
 * Single entry point used by app.js to make sure the SQLite file and
 * all required tables exist before the HTTP server starts accepting
 * requests ("Create database automatically" requirement).
 * -----------------------------------------------------------------------
 */

const { runMigrations } = require('./migrations');

/**
 * Initialise the database: run migrations and log the outcome.
 * @returns {Promise<void>}
 */
async function initDatabase() {
  try {
    await runMigrations();
  } catch (err) {
    console.error('Database initialisation failed:', err.message);
    process.exit(1);
  }
}

module.exports = { initDatabase };

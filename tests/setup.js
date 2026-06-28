/**
 * tests/setup.js
 * -----------------------------------------------------------------------
 * Shared test bootstrap: points the app at a dedicated test SQLite file
 * (so tests never touch your real database.sqlite) and re-exports the
 * Express `app` for use with supertest.
 * -----------------------------------------------------------------------
 */

const path = require('path');
const fs = require('fs');

const TEST_DB_PATH = path.join(__dirname, 'test.sqlite');

// Remove any leftover test database from a previous run before each suite.
if (fs.existsSync(TEST_DB_PATH)) {
  fs.unlinkSync(TEST_DB_PATH);
}

process.env.DB_PATH = TEST_DB_PATH;
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_secret_key_for_jest_runs';

module.exports = { TEST_DB_PATH };

const { Pool } = require('pg');
require('dotenv').config();

const connectionString = process.env.NODE_ENV === 'test'
  ? (process.env.TEST_DATABASE_URL || process.env.DATABASE_URL)
  : process.env.DATABASE_URL;

if (!connectionString) throw new Error('DATABASE_URL (or TEST_DATABASE_URL in tests) is required');

const pool = new Pool({
  connectionString,
  ssl: process.env.PGSSL === 'true' ? { rejectUnauthorized: true } : undefined
});
module.exports = { pool };

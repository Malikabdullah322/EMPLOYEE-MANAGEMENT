const { Pool } = require('pg');
require('dotenv').config();

const isProduction = process.env.NODE_ENV === 'production' || process.env.DATABASE_URL;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: isProduction ? { rejectUnauthorized: false } : false,
  // Fallback if DATABASE_URL is not set (optional, or can be removed if strictly using URL)
  ...(!process.env.DATABASE_URL && {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
  })
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
};

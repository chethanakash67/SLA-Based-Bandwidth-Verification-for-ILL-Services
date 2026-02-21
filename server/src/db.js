/**
 * PostgreSQL Database Connection
 * 
 * Creates a connection pool to the PostgreSQL database.
 * Uses the `pg` library with a connection string from .env.
 * 
 * CONNECTION POOL:
 * - Maintains up to 10 reusable connections
 * - Automatically handles connection lifecycle
 * - Prevents connection exhaustion under load
 */

const { Pool } = require('pg');
require('dotenv').config();

// Create a connection pool using the DATABASE_URL from .env
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

// Log successful connection on first query
pool.on('connect', () => {
    console.log('📦 Connected to PostgreSQL database');
});

// Log any connection errors
pool.on('error', (err) => {
    console.error('❌ PostgreSQL connection error:', err.message);
});

/**
 * Execute a SQL query against the database.
 * 
 * @param {string} text - SQL query string
 * @param {Array} params - Query parameters (for parameterized queries)
 * @returns {Promise} - Query result
 * 
 * EXAMPLE:
 *   const result = await query('SELECT * FROM bandwidth_readings WHERE status = $1', ['Violation']);
 */
async function query(text, params) {
    const result = await pool.query(text, params);
    return result;
}

module.exports = { pool, query };

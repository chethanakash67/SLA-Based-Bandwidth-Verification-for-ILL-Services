/**
 * Database Initialization Script
 * 
 * Creates the PostgreSQL database and the bandwidth_readings table.
 * Run this once before starting the server:
 *   node scripts/init-db.js
 * 
 * TABLE SCHEMA:
 *   - id: Auto-incrementing primary key
 *   - timestamp: When the reading was taken (with timezone)
 *   - bandwidth: Measured bandwidth in Mbps (e.g., 97.53)
 *   - threshold: SLA minimum threshold at time of reading
 *   - status: 'Compliant' or 'Violation'
 */

const { Pool } = require('pg');
require('dotenv').config();

async function initDatabase() {
    // First, connect to the default 'postgres' database to create our database
    const adminPool = new Pool({
        connectionString: process.env.DATABASE_URL.replace('/sla_bandwidth', '/postgres'),
    });

    try {
        // Check if the database exists, create if it doesn't
        const dbCheck = await adminPool.query(
            "SELECT 1 FROM pg_database WHERE datname = 'sla_bandwidth'"
        );

        if (dbCheck.rows.length === 0) {
            await adminPool.query('CREATE DATABASE sla_bandwidth');
            console.log('✅ Database "sla_bandwidth" created successfully');
        } else {
            console.log('ℹ️  Database "sla_bandwidth" already exists');
        }
    } catch (err) {
        // Database might already exist, that's fine
        console.log('ℹ️  Database check:', err.message);
    } finally {
        await adminPool.end();
    }

    // Now connect to our database and create the table
    const appPool = new Pool({
        connectionString: process.env.DATABASE_URL,
    });

    try {
        // Create the bandwidth_readings table
        await appPool.query(`
      CREATE TABLE IF NOT EXISTS bandwidth_readings (
        id          SERIAL PRIMARY KEY,
        timestamp   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        bandwidth   DECIMAL(8,2) NOT NULL,
        threshold   DECIMAL(8,2) NOT NULL,
        status      VARCHAR(20) NOT NULL CHECK (status IN ('Compliant', 'Violation'))
      );
    `);
        console.log('✅ Table "bandwidth_readings" created successfully');

        // Create an index on timestamp for faster queries
        await appPool.query(`
      CREATE INDEX IF NOT EXISTS idx_readings_timestamp 
      ON bandwidth_readings (timestamp DESC);
    `);
        console.log('✅ Index on timestamp created');

        // Create an index on status for faster violation queries
        await appPool.query(`
      CREATE INDEX IF NOT EXISTS idx_readings_status 
      ON bandwidth_readings (status);
    `);
        console.log('✅ Index on status created');

        console.log('\n🎉 Database initialization complete!');
        console.log('   You can now start the server with: npm start\n');
    } catch (err) {
        console.error('❌ Error creating table:', err.message);
    } finally {
        await appPool.end();
    }
}

initDatabase();

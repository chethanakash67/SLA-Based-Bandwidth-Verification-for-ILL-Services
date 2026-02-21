/**
 * Bandwidth API Routes
 * 
 * Handles bandwidth simulation and data retrieval.
 * All readings are stored in PostgreSQL — no in-memory storage.
 * 
 * ENDPOINTS:
 *   POST /api/bandwidth/simulate?count=N  →  Generate N readings
 *   GET  /api/bandwidth/readings          →  Fetch all readings
 */

const express = require('express');
const router = express.Router();
const { query } = require('../db');
const { generateBandwidthReadings, generateLiveReading } = require('../lib/bandwidth-simulator');

/**
 * POST /api/bandwidth/simulate
 * 
 * Generates simulated bandwidth readings and inserts them into PostgreSQL.
 * The dashboard calls this every 3 seconds to add new readings.
 * 
 * Query params:
 *   - count: number of readings to generate (default: 1)
 */
router.post('/simulate', async (req, res) => {
    try {
        const count = parseInt(req.query.count || '1', 10);

        // Generate readings
        let newReadings;
        if (count === 1) {
            newReadings = [generateLiveReading()];
        } else {
            newReadings = generateBandwidthReadings(count);
        }

        // Insert each reading into PostgreSQL
        const insertQuery = `
      INSERT INTO bandwidth_readings (timestamp, bandwidth, threshold, status)
      VALUES ($1, $2, $3, $4)
      RETURNING id, timestamp, bandwidth, threshold, status
    `;

        const insertedReadings = [];
        for (const reading of newReadings) {
            const result = await query(insertQuery, [
                reading.timestamp,
                reading.bandwidth,
                reading.threshold,
                reading.status,
            ]);
            insertedReadings.push(result.rows[0]);
        }

        res.json({
            success: true,
            message: `Generated ${insertedReadings.length} reading(s)`,
            readings: insertedReadings,
        });
    } catch (err) {
        console.error('Simulation error:', err.message);
        res.status(500).json({
            success: false,
            error: 'Failed to generate readings',
        });
    }
});

/**
 * GET /api/bandwidth/readings
 * 
 * Returns all bandwidth readings from PostgreSQL,
 * ordered by timestamp (oldest first).
 * Limited to the last 500 readings for performance.
 */
router.get('/readings', async (req, res) => {
    try {
        const result = await query(
            'SELECT id, timestamp, bandwidth, threshold, status FROM bandwidth_readings ORDER BY timestamp ASC LIMIT 500'
        );

        // Format readings for the frontend
        const readings = result.rows.map(row => ({
            id: `reading-${row.id}`,
            timestamp: row.timestamp,
            bandwidthMbps: parseFloat(row.bandwidth),
            minThresholdMbps: parseFloat(row.threshold),
            status: row.status,
        }));

        res.json({
            success: true,
            count: readings.length,
            readings,
        });
    } catch (err) {
        console.error('Error fetching readings:', err.message);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch readings',
        });
    }
});

module.exports = router;

/**
 * SLA API Routes
 * 
 * Handles SLA verification and configuration retrieval.
 * The verify endpoint queries all readings from PostgreSQL
 * and runs the SLA verification engine.
 * 
 * ENDPOINTS:
 *   GET /api/sla/verify  →  Run SLA verification and return report
 *   GET /api/sla/config  →  Return SLA parameters
 */

const express = require('express');
const router = express.Router();
const { query } = require('../db');
const { verifySLA } = require('../lib/sla-verifier');
const { SLA_CONFIG } = require('../lib/sla-config');

/**
 * GET /api/sla/verify
 * 
 * Queries all bandwidth readings from PostgreSQL and runs the
 * SLA verification engine to produce a compliance report.
 * 
 * This is the KEY endpoint — it answers the question:
 * "Is the ISP meeting their SLA obligations?"
 */
router.get('/verify', async (req, res) => {
    try {
        // Fetch all readings from PostgreSQL
        const result = await query(
            'SELECT id, timestamp, bandwidth, threshold, status FROM bandwidth_readings ORDER BY timestamp ASC'
        );

        // Run the SLA verification engine
        const report = verifySLA(result.rows);

        res.json({
            success: true,
            report,
        });
    } catch (err) {
        console.error('SLA verification error:', err.message);
        res.status(500).json({
            success: false,
            error: 'Failed to verify SLA',
        });
    }
});

/**
 * GET /api/sla/config
 * 
 * Returns the current SLA configuration parameters.
 * Useful for displaying thresholds on the dashboard.
 */
router.get('/config', (req, res) => {
    res.json({
        success: true,
        config: SLA_CONFIG,
    });
});

module.exports = router;

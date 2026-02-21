/**
 * Bandwidth Simulator for ILL Services
 * 
 * Generates realistic-looking bandwidth readings that simulate
 * what a real network monitoring probe would measure.
 * 
 * HOW IT WORKS:
 * 1. Base bandwidth hovers around the promised value (100 Mbps)
 * 2. Normal variation of ±3 Mbps simulates real network fluctuation
 * 3. ~15% of readings simulate congestion events (dips of 5-15 Mbps)
 * 4. ~5% of readings simulate severe degradation (dips of 15-25 Mbps)
 * 5. Results are clamped to realistic bounds (min 60, max ~105 Mbps)
 */

const { SLA_CONFIG } = require('./sla-config');

/**
 * Generates a single simulated bandwidth reading.
 * Uses weighted random values to create realistic network behavior.
 */
function generateSingleReading(timestamp) {
    const { promisedBandwidthMbps, minThresholdMbps } = SLA_CONFIG;

    // Start with the promised bandwidth as base
    let bandwidth = promisedBandwidthMbps;

    // Add normal network variation (±3 Mbps Gaussian-like noise)
    const normalNoise = (Math.random() - 0.5) * 6;
    bandwidth += normalNoise;

    // Simulate congestion events (~15% chance, drops 5-15 Mbps)
    const congestionRoll = Math.random();
    if (congestionRoll < 0.05) {
        // Severe degradation (~5% chance): large drop of 15-25 Mbps
        bandwidth -= 15 + Math.random() * 10;
    } else if (congestionRoll < 0.20) {
        // Moderate congestion (~15% chance): drop of 5-15 Mbps
        bandwidth -= 5 + Math.random() * 10;
    }

    // Clamp to realistic bounds: minimum 60 Mbps, maximum 105 Mbps
    bandwidth = Math.max(60, Math.min(105, bandwidth));

    // Round to 2 decimal places for clean display
    bandwidth = Math.round(bandwidth * 100) / 100;

    // Determine compliance status
    const status = bandwidth >= minThresholdMbps ? 'Compliant' : 'Violation';

    return {
        timestamp: timestamp.toISOString(),
        bandwidth,
        threshold: minThresholdMbps,
        status,
    };
}

/**
 * Generates a batch of bandwidth readings over a time range.
 * 
 * @param {number} count - Number of readings to generate
 * @param {number} intervalSeconds - Seconds between each reading (default: 30s)
 * @returns {Array} Array of bandwidth readings sorted by time
 */
function generateBandwidthReadings(count = 10, intervalSeconds = 30) {
    const readings = [];
    const now = new Date();

    for (let i = 0; i < count; i++) {
        const readingTime = new Date(
            now.getTime() - (count - 1 - i) * intervalSeconds * 1000
        );
        readings.push(generateSingleReading(readingTime));
    }

    return readings;
}

/**
 * Generates a single new reading at the current time.
 * Used for real-time dashboard updates.
 */
function generateLiveReading() {
    return generateSingleReading(new Date());
}

module.exports = { generateBandwidthReadings, generateLiveReading };

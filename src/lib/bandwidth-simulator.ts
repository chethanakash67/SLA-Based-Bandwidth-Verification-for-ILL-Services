/**
 * Bandwidth Simulator for ILL Services
 * 
 * Generates realistic-looking bandwidth readings that simulate
 * what a real network monitoring probe would measure on an
 * Internet Leased Line circuit.
 * 
 * HOW IT WORKS:
 * 1. Base bandwidth hovers around the promised value (e.g., 100 Mbps)
 * 2. Normal variation of ±3 Mbps simulates real network fluctuation
 * 3. ~15% of readings simulate congestion events (dips of 5-15 Mbps)
 * 4. ~5% of readings simulate severe degradation (dips of 15-25 Mbps)
 * 5. Results are clamped to realistic bounds (never negative, max ~105 Mbps)
 */

import { SLA_CONFIG } from './sla-config';

/** A single bandwidth measurement from the simulated probe */
export interface BandwidthReading {
    /** Unique identifier for this reading */
    id: string;

    /** ISO timestamp of when the reading was taken */
    timestamp: string;

    /** Measured bandwidth in Mbps */
    bandwidthMbps: number;

    /** The SLA minimum threshold at time of reading */
    minThresholdMbps: number;

    /** Whether this reading meets SLA requirements */
    status: 'Compliant' | 'Violation';
}

/**
 * Generates a single simulated bandwidth reading.
 * Uses weighted random values to create realistic network behavior.
 */
function generateSingleReading(timestamp: Date): BandwidthReading {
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

    // Determine compliance status by comparing against SLA threshold
    const status: 'Compliant' | 'Violation' =
        bandwidth >= minThresholdMbps ? 'Compliant' : 'Violation';

    return {
        id: `reading-${timestamp.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
        timestamp: timestamp.toISOString(),
        bandwidthMbps: bandwidth,
        minThresholdMbps,
        status,
    };
}

/**
 * Generates a batch of bandwidth readings over a time range.
 * 
 * @param count - Number of readings to generate
 * @param intervalSeconds - Seconds between each reading (default: 30s)
 * @returns Array of bandwidth readings sorted by time
 */
export function generateBandwidthReadings(
    count: number = 10,
    intervalSeconds: number = 30
): BandwidthReading[] {
    const readings: BandwidthReading[] = [];
    const now = new Date();

    for (let i = 0; i < count; i++) {
        // Each reading is `intervalSeconds` apart, going backwards from now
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
export function generateLiveReading(): BandwidthReading {
    return generateSingleReading(new Date());
}

/**
 * SLA Verification Engine
 * 
 * This module processes bandwidth readings and produces an SLA
 * compliance report. It's the core business logic of the system.
 * 
 * VERIFICATION PROCESS:
 * 1. Count total readings and violations
 * 2. Calculate compliance % = (compliant / total) × 100
 * 3. Compare compliance % against required SLA threshold
 * 4. Return overall status: "Met" if compliance ≥ required, else "Breached"
 */

import { BandwidthReading } from './bandwidth-simulator';
import { SLA_CONFIG } from './sla-config';

/** Complete SLA verification report */
export interface SLAVerificationReport {
    /** Total number of bandwidth readings analyzed */
    totalReadings: number;

    /** Number of readings that met the SLA threshold */
    compliantReadings: number;

    /** Number of readings below the SLA threshold */
    violationCount: number;

    /** Percentage of readings that were compliant (0–100) */
    compliancePercentage: number;

    /** Required compliance percentage from the SLA contract */
    requiredCompliancePercent: number;

    /** Overall SLA status based on compliance vs. requirement */
    slaStatus: 'Met' | 'Breached';

    /** Average bandwidth across all readings */
    averageBandwidthMbps: number;

    /** Lowest bandwidth recorded */
    minBandwidthMbps: number;

    /** Highest bandwidth recorded */
    maxBandwidthMbps: number;

    /** Timestamp of when this report was generated */
    reportGeneratedAt: string;
}

/**
 * Verifies SLA compliance for a set of bandwidth readings.
 * 
 * @param readings - Array of bandwidth readings to analyze
 * @returns Complete SLA verification report
 * 
 * EXAMPLE:
 *   If we have 100 readings, 92 are compliant, and SLA requires 95%:
 *   → compliance = 92%, required = 95%
 *   → slaStatus = "Breached" (92% < 95%)
 */
export function verifySLA(readings: BandwidthReading[]): SLAVerificationReport {
    // Handle edge case: no readings yet
    if (readings.length === 0) {
        return {
            totalReadings: 0,
            compliantReadings: 0,
            violationCount: 0,
            compliancePercentage: 100,
            requiredCompliancePercent: SLA_CONFIG.requiredCompliancePercent,
            slaStatus: 'Met',
            averageBandwidthMbps: 0,
            minBandwidthMbps: 0,
            maxBandwidthMbps: 0,
            reportGeneratedAt: new Date().toISOString(),
        };
    }

    // Step 1: Count compliant and violation readings
    const totalReadings = readings.length;
    const violationCount = readings.filter(r => r.status === 'Violation').length;
    const compliantReadings = totalReadings - violationCount;

    // Step 2: Calculate compliance percentage
    const compliancePercentage =
        Math.round((compliantReadings / totalReadings) * 10000) / 100;

    // Step 3: Determine overall SLA status
    const slaStatus: 'Met' | 'Breached' =
        compliancePercentage >= SLA_CONFIG.requiredCompliancePercent
            ? 'Met'
            : 'Breached';

    // Step 4: Compute bandwidth statistics
    const bandwidths = readings.map(r => r.bandwidthMbps);
    const averageBandwidthMbps =
        Math.round((bandwidths.reduce((sum, b) => sum + b, 0) / totalReadings) * 100) / 100;
    const minBandwidthMbps = Math.min(...bandwidths);
    const maxBandwidthMbps = Math.max(...bandwidths);

    return {
        totalReadings,
        compliantReadings,
        violationCount,
        compliancePercentage,
        requiredCompliancePercent: SLA_CONFIG.requiredCompliancePercent,
        slaStatus,
        averageBandwidthMbps,
        minBandwidthMbps,
        maxBandwidthMbps,
        reportGeneratedAt: new Date().toISOString(),
    };
}

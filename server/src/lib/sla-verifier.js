/**
 * SLA Verification Engine
 * 
 * Processes bandwidth readings and produces an SLA compliance report.
 * This is the core business logic of the system.
 * 
 * VERIFICATION PROCESS:
 * 1. Count total readings and violations
 * 2. Calculate compliance % = (compliant / total) × 100
 * 3. Compare compliance % against required SLA threshold
 * 4. Return overall status: "Met" if compliance ≥ required, else "Breached"
 */

const { SLA_CONFIG } = require('./sla-config');

/**
 * Verifies SLA compliance for a set of bandwidth readings.
 * 
 * @param {Array} readings - Array of bandwidth readings from the database
 * @returns {Object} Complete SLA verification report
 * 
 * EXAMPLE:
 *   If we have 100 readings, 92 are compliant, and SLA requires 95%:
 *   → compliance = 92%, required = 95%
 *   → slaStatus = "Breached" (92% < 95%)
 */
function verifySLA(readings) {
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
    const slaStatus =
        compliancePercentage >= SLA_CONFIG.requiredCompliancePercent
            ? 'Met'
            : 'Breached';

    // Step 4: Compute bandwidth statistics
    const bandwidths = readings.map(r => parseFloat(r.bandwidth));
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

module.exports = { verifySLA };

/**
 * SLA Configuration for Internet Leased Line (ILL) Services
 * 
 * Defines the Service Level Agreement parameters that determine
 * what constitutes acceptable bandwidth performance.
 * 
 * KEY CONCEPTS:
 * - Promised Bandwidth: The bandwidth guaranteed in the SLA contract
 * - Allowed Drop: Maximum acceptable bandwidth reduction (as %)
 * - Min Threshold: Computed minimum bandwidth = Promised × (1 - Drop%)
 * - Required Compliance: Minimum % of readings that must be compliant
 */

// ─── Default SLA Parameters ──────────────────────────────────────────────
// These values are typical for a 100 Mbps Internet Leased Line contract.

const PROMISED_BANDWIDTH_MBPS = 100;
const ALLOWED_DROP_PERCENT = 5;
const REQUIRED_COMPLIANCE_PERCENT = 95;

// Calculate the minimum acceptable bandwidth from the SLA parameters
const MIN_THRESHOLD_MBPS =
    PROMISED_BANDWIDTH_MBPS * (1 - ALLOWED_DROP_PERCENT / 100);

const SLA_CONFIG = {
    promisedBandwidthMbps: PROMISED_BANDWIDTH_MBPS,
    allowedDropPercent: ALLOWED_DROP_PERCENT,
    minThresholdMbps: MIN_THRESHOLD_MBPS,
    requiredCompliancePercent: REQUIRED_COMPLIANCE_PERCENT,
};

module.exports = { SLA_CONFIG };

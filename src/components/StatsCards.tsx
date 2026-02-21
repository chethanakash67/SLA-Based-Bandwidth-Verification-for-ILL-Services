'use client';

/**
 * Stats Cards Component
 * 
 * Displays four key metrics in prominent cards:
 * 1. Total Readings — how many measurements have been taken
 * 2. Compliance % — percentage of readings meeting SLA
 * 3. Violations — count of readings below threshold
 * 4. SLA Status — overall Met/Breached determination
 * 
 * Uses green/red color coding for immediate visual feedback.
 */

import { SLAVerificationReport } from '@/lib/sla-verifier';

interface StatsCardsProps {
    report: SLAVerificationReport | null;
}

export default function StatsCards({ report }: StatsCardsProps) {
    // Default values when no data is available yet
    const totalReadings = report?.totalReadings ?? 0;
    const compliance = report?.compliancePercentage ?? 100;
    const violations = report?.violationCount ?? 0;
    const slaStatus = report?.slaStatus ?? 'Met';
    const avgBandwidth = report?.averageBandwidthMbps ?? 0;

    // Determine colors based on compliance and status
    const complianceColor = compliance >= (report?.requiredCompliancePercent ?? 95)
        ? 'stat-card-green' : 'stat-card-red';
    const statusColor = slaStatus === 'Met' ? 'stat-card-green' : 'stat-card-red';

    return (
        <div className="stats-grid">
            {/* Card 1: Total Readings */}
            <div className="stat-card stat-card-blue">
                <div className="stat-icon">📊</div>
                <div className="stat-content">
                    <span className="stat-label">Total Readings</span>
                    <span className="stat-value">{totalReadings}</span>
                </div>
            </div>

            {/* Card 2: SLA Compliance */}
            <div className={`stat-card ${complianceColor}`}>
                <div className="stat-icon">✅</div>
                <div className="stat-content">
                    <span className="stat-label">SLA Compliance</span>
                    <span className="stat-value">{compliance}%</span>
                </div>
            </div>

            {/* Card 3: Violations */}
            <div className={`stat-card ${violations > 0 ? 'stat-card-red' : 'stat-card-green'}`}>
                <div className="stat-icon">⚠️</div>
                <div className="stat-content">
                    <span className="stat-label">Violations</span>
                    <span className="stat-value">{violations}</span>
                </div>
            </div>

            {/* Card 4: SLA Status */}
            <div className={`stat-card ${statusColor}`}>
                <div className="stat-icon">{slaStatus === 'Met' ? '🛡️' : '🚨'}</div>
                <div className="stat-content">
                    <span className="stat-label">SLA Status</span>
                    <span className="stat-value stat-status">{slaStatus}</span>
                </div>
                <span className={`status-badge ${slaStatus === 'Met' ? 'badge-met' : 'badge-breached'}`}>
                    {slaStatus === 'Met' ? 'COMPLIANT' : 'ACTION REQUIRED'}
                </span>
            </div>

            {/* Card 5: Average Bandwidth */}
            <div className="stat-card stat-card-purple">
                <div className="stat-icon">📡</div>
                <div className="stat-content">
                    <span className="stat-label">Avg Bandwidth</span>
                    <span className="stat-value">{avgBandwidth} Mbps</span>
                </div>
            </div>
        </div>
    );
}

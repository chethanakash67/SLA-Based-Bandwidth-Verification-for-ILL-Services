'use client';

/**
 * Dashboard Header Component
 * 
 * Displays the system title, a live pulse indicator,
 * and the SLA configuration parameters for judges to see at a glance.
 */

import { SLAConfig } from '@/lib/sla-config';

interface DashboardHeaderProps {
    config: SLAConfig | null;
    isLive: boolean;
}

export default function DashboardHeader({ config, isLive }: DashboardHeaderProps) {
    return (
        <header className="dashboard-header">
            <div className="header-left">
                {/* Live pulse indicator */}
                <div className="live-indicator">
                    <span className={`pulse-dot ${isLive ? 'live' : 'offline'}`} />
                    <span className="live-text">{isLive ? 'LIVE' : 'OFFLINE'}</span>
                </div>
                <div>
                    <h1 className="header-title">SLA Bandwidth Monitor</h1>
                    <p className="header-subtitle">Internet Leased Line — Real-Time Verification</p>
                </div>
            </div>

            {/* SLA Configuration Badges */}
            {config && (
                <div className="config-badges">
                    <div className="config-badge">
                        <span className="badge-label">Promised</span>
                        <span className="badge-value">{config.promisedBandwidthMbps} Mbps</span>
                    </div>
                    <div className="config-badge">
                        <span className="badge-label">Min Threshold</span>
                        <span className="badge-value">{config.minThresholdMbps} Mbps</span>
                    </div>
                    <div className="config-badge">
                        <span className="badge-label">Required SLA</span>
                        <span className="badge-value">{config.requiredCompliancePercent}%</span>
                    </div>
                </div>
            )}
        </header>
    );
}

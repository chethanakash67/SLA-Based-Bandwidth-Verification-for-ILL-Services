'use client';

/**
 * SLA Gauge Component
 * 
 * A radial progress gauge that visually represents the SLA
 * compliance percentage. Uses SVG for smooth rendering and
 * CSS transitions for animated updates.
 * 
 * Visual behavior:
 *   - Green arc when compliance ≥ required threshold
 *   - Red arc when compliance < required threshold
 *   - Animated transition when percentage changes
 */

interface SlaGaugeProps {
    compliancePercent: number;
    requiredPercent: number;
}

export default function SlaGauge({ compliancePercent, requiredPercent }: SlaGaugeProps) {
    // SVG arc calculations
    const size = 200;
    const strokeWidth = 16;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;

    // Calculate the filled portion of the arc
    const progress = Math.min(compliancePercent, 100) / 100;
    const strokeDashoffset = circumference * (1 - progress);

    // Determine color based on compliance vs required
    const isMet = compliancePercent >= requiredPercent;
    const progressColor = isMet ? '#22c55e' : '#ef4444';
    const glowColor = isMet ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)';

    return (
        <div className="gauge-container">
            <h2 className="section-title">🎯 SLA Compliance Gauge</h2>
            <div className="gauge-wrapper">
                <svg
                    width={size}
                    height={size}
                    viewBox={`0 0 ${size} ${size}`}
                    className="gauge-svg"
                >
                    {/* Background track */}
                    <circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        fill="none"
                        stroke="rgba(255, 255, 255, 0.08)"
                        strokeWidth={strokeWidth}
                    />

                    {/* Required threshold marker */}
                    <circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        fill="none"
                        stroke="rgba(255, 255, 255, 0.15)"
                        strokeWidth={strokeWidth}
                        strokeDasharray={circumference}
                        strokeDashoffset={circumference * (1 - requiredPercent / 100)}
                        strokeLinecap="round"
                        transform={`rotate(-90 ${size / 2} ${size / 2})`}
                        opacity={0.3}
                    />

                    {/* Glow effect */}
                    <circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        fill="none"
                        stroke={glowColor}
                        strokeWidth={strokeWidth + 8}
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                        transform={`rotate(-90 ${size / 2} ${size / 2})`}
                        className="gauge-glow"
                        filter="blur(6px)"
                    />

                    {/* Progress arc */}
                    <circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        fill="none"
                        stroke={progressColor}
                        strokeWidth={strokeWidth}
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                        transform={`rotate(-90 ${size / 2} ${size / 2})`}
                        className="gauge-progress"
                    />
                </svg>

                {/* Center text */}
                <div className="gauge-center">
                    <span className="gauge-percentage" style={{ color: progressColor }}>
                        {compliancePercent}%
                    </span>
                    <span className="gauge-label">Compliance</span>
                </div>
            </div>

            {/* Legend */}
            <div className="gauge-legend">
                <span className="legend-item">
                    <span className="legend-dot" style={{ backgroundColor: progressColor }} />
                    Current: {compliancePercent}%
                </span>
                <span className="legend-item">
                    <span className="legend-dot legend-dot-outline" />
                    Required: {requiredPercent}%
                </span>
            </div>
        </div>
    );
}

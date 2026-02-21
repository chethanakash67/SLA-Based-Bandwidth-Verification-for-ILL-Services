'use client';

/**
 * Bandwidth Trend Chart Component
 * 
 * Renders a Recharts line chart showing bandwidth over time.
 * Features:
 * - Actual bandwidth line with area fill
 * - SLA minimum threshold reference line (dashed red)
 * - Color-coded data points (green = compliant, red = violation)
 * - Responsive sizing
 * - Tooltip with detailed reading info
 */

import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ReferenceLine,
} from 'recharts';
import { BandwidthReading } from '@/lib/bandwidth-simulator';

interface BandwidthChartProps {
    readings: BandwidthReading[];
    minThreshold: number;
}

/** Format ISO timestamp to a short time string for the X-axis */
function formatTime(timestamp: string): string {
    return new Date(timestamp).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
    });
}

/** Custom tooltip for the chart */
function CustomTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: BandwidthReading }> }) {
    if (!active || !payload || payload.length === 0) return null;

    const data = payload[0].payload;
    const isViolation = data.status === 'Violation';

    return (
        <div className="chart-tooltip">
            <p className="tooltip-time">{formatTime(data.timestamp)}</p>
            <p className={`tooltip-bandwidth ${isViolation ? 'text-red' : 'text-green'}`}>
                {data.bandwidthMbps} Mbps
            </p>
            <p className={`tooltip-status ${isViolation ? 'text-red' : 'text-green'}`}>
                {data.status}
            </p>
        </div>
    );
}

/** Custom dot renderer — red for violations, green for compliant */
function CustomDot(props: { cx?: number; cy?: number; payload?: BandwidthReading }) {
    const { cx, cy, payload } = props;
    if (!cx || !cy || !payload) return null;

    const color = payload.status === 'Violation' ? '#ef4444' : '#22c55e';

    return (
        <circle
            cx={cx}
            cy={cy}
            r={4}
            fill={color}
            stroke={color}
            strokeWidth={2}
            opacity={0.9}
        />
    );
}

export default function BandwidthChart({ readings, minThreshold }: BandwidthChartProps) {
    // Take last 50 readings for a manageable chart
    const chartData = readings.slice(-50);

    if (chartData.length === 0) {
        return (
            <div className="chart-container">
                <h2 className="section-title">📈 Bandwidth Trend Over Time</h2>
                <div className="chart-empty">
                    <p>Waiting for bandwidth readings...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="chart-container">
            <h2 className="section-title">📈 Bandwidth Trend Over Time</h2>
            <div className="chart-wrapper">
                <ResponsiveContainer width="100%" height={350}>
                    <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
                        {/* Grid lines for readability */}
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />

                        {/* X-axis: timestamps */}
                        <XAxis
                            dataKey="timestamp"
                            tickFormatter={formatTime}
                            stroke="rgba(255,255,255,0.4)"
                            tick={{ fontSize: 11 }}
                            interval="preserveStartEnd"
                        />

                        {/* Y-axis: bandwidth in Mbps */}
                        <YAxis
                            domain={[60, 110]}
                            stroke="rgba(255,255,255,0.4)"
                            tick={{ fontSize: 11 }}
                            tickFormatter={(v: number) => `${v}`}
                            label={{
                                value: 'Mbps',
                                angle: -90,
                                position: 'insideLeft',
                                style: { fill: 'rgba(255,255,255,0.5)', fontSize: 12 },
                            }}
                        />

                        {/* Interactive tooltip */}
                        <Tooltip content={<CustomTooltip />} />

                        {/* SLA minimum threshold reference line */}
                        <ReferenceLine
                            y={minThreshold}
                            stroke="#ef4444"
                            strokeDasharray="8 4"
                            strokeWidth={2}
                            label={{
                                value: `Min SLA: ${minThreshold} Mbps`,
                                position: 'insideTopRight',
                                style: { fill: '#ef4444', fontSize: 12, fontWeight: 600 },
                            }}
                        />

                        {/* Bandwidth area chart with gradient fill */}
                        <defs>
                            <linearGradient id="bandwidthGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.02} />
                            </linearGradient>
                        </defs>

                        <Area
                            type="monotone"
                            dataKey="bandwidthMbps"
                            stroke="#3b82f6"
                            strokeWidth={2.5}
                            fill="url(#bandwidthGradient)"
                            dot={<CustomDot />}
                            activeDot={{ r: 6, strokeWidth: 2, stroke: '#fff' }}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}

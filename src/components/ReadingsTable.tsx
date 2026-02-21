'use client';

/**
 * Readings Table Component
 * 
 * Displays recent bandwidth readings in a scrollable table.
 * Each row is color-coded:
 *   - Green background → Compliant (bandwidth ≥ threshold)
 *   - Red background → Violation (bandwidth < threshold)
 * 
 * Shows the most recent readings first for easier monitoring.
 */

import { BandwidthReading } from '@/lib/bandwidth-simulator';

interface ReadingsTableProps {
    readings: BandwidthReading[];
}

/** Format timestamp for table display */
function formatTimestamp(iso: string): string {
    const d = new Date(iso);
    return d.toLocaleString('en-US', {
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
    });
}

export default function ReadingsTable({ readings }: ReadingsTableProps) {
    // Show most recent readings first, limit to last 30
    const tableData = [...readings].reverse().slice(0, 30);

    return (
        <div className="table-container">
            <h2 className="section-title">📋 Recent Bandwidth Readings</h2>

            {tableData.length === 0 ? (
                <div className="table-empty">
                    <p>No readings yet. Waiting for data...</p>
                </div>
            ) : (
                <div className="table-wrapper">
                    <table className="readings-table">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Timestamp</th>
                                <th>Bandwidth (Mbps)</th>
                                <th>Min Threshold (Mbps)</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tableData.map((reading, index) => {
                                const isViolation = reading.status === 'Violation';
                                return (
                                    <tr
                                        key={reading.id}
                                        className={`table-row ${isViolation ? 'row-violation' : 'row-compliant'}`}
                                    >
                                        <td className="cell-index">{readings.length - index}</td>
                                        <td className="cell-timestamp">{formatTimestamp(reading.timestamp)}</td>
                                        <td className={`cell-bandwidth ${isViolation ? 'text-red' : 'text-green'}`}>
                                            {reading.bandwidthMbps}
                                        </td>
                                        <td className="cell-threshold">{reading.minThresholdMbps}</td>
                                        <td>
                                            <span className={`status-pill ${isViolation ? 'pill-violation' : 'pill-compliant'}`}>
                                                {reading.status}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

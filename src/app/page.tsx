'use client';

/**
 * Main Dashboard Page
 * 
 * This is the entry point of the SLA Bandwidth Verification System.
 * It orchestrates all dashboard components and manages data fetching
 * from the Express backend server (port 5000).
 * 
 * AUTO-REFRESH MECHANISM:
 * 1. On first load: Seeds 20 initial readings via POST /api/bandwidth/simulate?count=20
 * 2. Every 3 seconds: Generates 1 new reading and refreshes all data
 * 3. Fetches readings and SLA report in parallel for efficiency
 */

import { useState, useEffect, useCallback } from 'react';
import DashboardHeader from '@/components/DashboardHeader';
import StatsCards from '@/components/StatsCards';
import BandwidthChart from '@/components/BandwidthChart';
import ReadingsTable from '@/components/ReadingsTable';
import SlaGauge from '@/components/SlaGauge';
import { SLAConfig } from '@/lib/sla-config';
import { BandwidthReading } from '@/lib/bandwidth-simulator';
import { SLAVerificationReport } from '@/lib/sla-verifier';

// ─── Express Backend URL ───────────────────────────────────────────────
const API_BASE = 'http://localhost:5001';

export default function Dashboard() {
  // ─── State ───────────────────────────────────────────────────────────────
  const [config, setConfig] = useState<SLAConfig | null>(null);
  const [readings, setReadings] = useState<BandwidthReading[]>([]);
  const [report, setReport] = useState<SLAVerificationReport | null>(null);
  const [isLive, setIsLive] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  // ─── Data Fetching ───────────────────────────────────────────────────────

  /** Fetch SLA configuration from Express backend (runs once) */
  const fetchConfig = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/sla/config`);
      const data = await res.json();
      if (data.success) setConfig(data.config);
    } catch (err) {
      console.error('Failed to fetch config:', err);
    }
  }, []);

  /** Fetch all readings and the SLA verification report from Express */
  const fetchData = useCallback(async () => {
    try {
      // Fetch readings and SLA report in parallel from Express backend
      const [readingsRes, reportRes] = await Promise.all([
        fetch(`${API_BASE}/api/bandwidth/readings`),
        fetch(`${API_BASE}/api/sla/verify`),
      ]);

      const readingsData = await readingsRes.json();
      const reportData = await reportRes.json();

      if (readingsData.success) setReadings(readingsData.readings);
      if (reportData.success) setReport(reportData.report);

      setIsLive(true);
    } catch (err) {
      console.error('Failed to fetch data:', err);
      setIsLive(false);
    }
  }, []);

  /** Simulate a new bandwidth reading via Express backend */
  const simulateReading = useCallback(async (count: number = 1) => {
    try {
      await fetch(`${API_BASE}/api/bandwidth/simulate?count=${count}`, {
        method: 'POST',
      });
    } catch (err) {
      console.error('Failed to simulate reading:', err);
    }
  }, []);

  // ─── Initialization & Auto-refresh ──────────────────────────────────────

  useEffect(() => {
    // Step 1: Fetch config
    fetchConfig();

    // Step 2: Seed initial data, then start polling
    async function initialize() {
      // Generate 20 initial readings for a populated dashboard
      await simulateReading(20);
      await fetchData();
      setIsInitialized(true);
    }

    initialize();
  }, [fetchConfig, fetchData, simulateReading]);

  useEffect(() => {
    if (!isInitialized) return;

    // Auto-refresh: generate 1 new reading every 3 seconds
    const interval = setInterval(async () => {
      await simulateReading(1);
      await fetchData();
    }, 3000);

    return () => clearInterval(interval);
  }, [isInitialized, simulateReading, fetchData]);

  // ─── Render ─────────────────────────────────────────────────────────────

  return (
    <div className="dashboard">
      {/* Header with live indicator and SLA config */}
      <DashboardHeader config={config} isLive={isLive} />

      {/* Key metric cards */}
      <StatsCards report={report} />

      {/* Main content: Chart + Gauge side by side */}
      <div className="dashboard-main">
        <BandwidthChart
          readings={readings}
          minThreshold={config?.minThresholdMbps ?? 95}
        />
        <SlaGauge
          compliancePercent={report?.compliancePercentage ?? 100}
          requiredPercent={report?.requiredCompliancePercent ?? 95}
        />
      </div>

      {/* Readings table */}
      <ReadingsTable readings={readings} />

      {/* Footer */}
      <footer className="dashboard-footer">
        <p>SLA Bandwidth Verification System • Internet Leased Line Monitoring</p>
        <p className="footer-sub">
          Readings auto-refresh every 3 seconds • Backend: Express.js + PostgreSQL
        </p>
      </footer>
    </div>
  );
}

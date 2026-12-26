import React, { useCallback, useEffect, useState } from 'react';
import { api } from './api';
import type { DashboardMetrics, GateInfo, NavTab, ParkZone, ParkZoneId } from './types';
import { Navbar } from './components/Navbar';
import { OverviewPage } from './components/OverviewPage';
import { BookPassPage } from './components/BookPassPage';
import { GateScannerPage } from './components/GateScannerPage';
import { OperationsPage } from './components/OperationsPage';
import { PipelinePage } from './components/PipelinePage';
import { ContributePage } from './components/ContributePage';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [zones, setZones] = useState<ParkZone[]>([]);
  const [gates, setGates] = useState<GateInfo[]>([]);
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [bookingZone, setBookingZone] = useState<ParkZoneId>('safari');
  const [error, setError] = useState<string | null>(null);

  const refreshMetrics = useCallback(async () => {
    try {
      const m = await api.getMetrics();
      setMetrics(m);
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    }
  }, []);

  useEffect(() => {
    api
      .getParks()
      .then((res) => {
        setZones(res.zones);
        setGates(res.gates);
      })
      .catch((err) => setError((err as Error).message));
    refreshMetrics();

    const timer = setInterval(refreshMetrics, 15000);
    return () => clearInterval(timer);
  }, [refreshMetrics]);

  const handleBookZone = (zone: ParkZoneId) => {
    setBookingZone(zone);
    setActiveTab('book');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTab = (tab: NavTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const unsyncedCount =
    (metrics?.kpis.unsyncedEvents ?? 0) + (metrics?.kpis.unsyncedS3Files ?? 0);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        activeTab={activeTab}
        onSelect={handleSelectTab}
        unsyncedCount={unsyncedCount}
        avgWaitMin={metrics?.kpis.avgWaitMin ?? 5.5}
      />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {error && (
          <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
            API connection notice: {error}. Make sure the backend server is running (<code className="font-mono">npm run dev</code>).
          </div>
        )}

        {activeTab === 'overview' && (
          <OverviewPage
            metrics={metrics}
            onNavigate={handleSelectTab}
            onBookZone={handleBookZone}
          />
        )}

        {activeTab === 'book' && (
          <BookPassPage
            zones={zones}
            gates={gates}
            initialZone={bookingZone}
            onBookingCreated={refreshMetrics}
            onNavigate={handleSelectTab}
          />
        )}

        {activeTab === 'scanner' && (
          <GateScannerPage gates={gates} onScanned={refreshMetrics} />
        )}

        {activeTab === 'operations' && (
          <OperationsPage metrics={metrics} onRefresh={refreshMetrics} />
        )}

        {activeTab === 'pipeline' && <PipelinePage onSynced={refreshMetrics} />}

        {activeTab === 'contribute' && <ContributePage />}
      </main>

      <footer className="border-t border-[#DCE4DC] bg-white/60 py-6 text-center text-xs text-[#5A6E62] no-print">
        <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            <strong className="text-[#111E17]">GateFlow</strong> — Queue-less Zoo &amp; Park Entry built for Social Winter of Code (SWoC)
          </span>
          <span className="font-mono text-[11px]">
            OLake · Apache Kafka · S3/MinIO · Apache Iceberg &amp; Parquet
          </span>
        </div>
      </footer>
    </div>
  );
}

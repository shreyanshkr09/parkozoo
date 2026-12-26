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
  const [bookingZone, setBookingZone] = useState<ParkZoneId>('jn-zoo');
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
    <div className="min-h-screen flex flex-col bg-[#0E0E0E] text-[#F4F4F2]">
      <Navbar
        activeTab={activeTab}
        onSelect={handleSelectTab}
        unsyncedCount={unsyncedCount}
        avgWaitMin={metrics?.kpis.avgWaitMin ?? 5.5}
      />

      <main className="flex-1 mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-12">
        {error && (
          <div className="mt-6 border border-rose-500/40 bg-rose-500/10 px-4 py-3 font-mono text-xs text-rose-300">
            API connection error: {error}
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

      <footer className="border-t border-[#242424] bg-[#0B0B0B] py-6 no-print">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12 flex flex-col sm:flex-row items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider text-[#777]">
          <span>
            <strong className="text-white">GATEFLOW</strong> · BOKARO STEEL CITY, JHARKHAND · SWOC
          </span>
          <span>
            OLAKE · KAFKA · S3/MINIO · <span className="text-[#C6F61E]">ICEBERG &amp; PARQUET</span>
          </span>
        </div>
      </footer>
    </div>
  );
}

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

  const isHome = activeTab === 'overview';

  return (
    <div className="min-h-screen flex flex-col bg-[#F6FAF2] text-[#102618]">
      <Navbar
        activeTab={activeTab}
        onSelect={handleSelectTab}
        unsyncedCount={unsyncedCount}
        avgWaitMin={metrics?.kpis.avgWaitMin ?? 4.8}
      />

      <main className={isHome ? 'flex-1 w-full' : 'flex-1 mx-auto w-full max-w-7xl px-4 sm:px-8 pt-6'}>
        {error && (
          <div className="mx-auto max-w-7xl mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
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

      <footer className="bg-[#0A2013] py-8 text-emerald-100/75 no-print">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <span>
            <strong className="text-white">GateFlow Bokaro</strong> — Queue-less Parks &amp; Zoo · Built for Social Winter of Code (SWoC)
          </span>
          <span className="font-mono text-[11px]">
            OLake · Apache Kafka · S3/MinIO · <span className="text-[#86DC1A]">Iceberg &amp; Parquet</span>
          </span>
        </div>
      </footer>
    </div>
  );
}

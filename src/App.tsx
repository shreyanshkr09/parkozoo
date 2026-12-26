import React, { useCallback, useEffect, useState } from 'react';
import { api } from './api';
import type { DashboardMetrics, GateInfo, NavTab, ParkZone } from './types';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { OverviewPage, type BookingPrefill } from './components/OverviewPage';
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
  const [loading, setLoading] = useState(true);
  const [prefill, setPrefill] = useState<BookingPrefill>({ zone: 'jn-zoo' });
  const [error, setError] = useState<string | null>(null);

  const refreshMetrics = useCallback(async () => {
    try {
      const m = await api.getMetrics();
      setMetrics(m);
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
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

  const handleBookWithPrefill = (next: BookingPrefill) => {
    setPrefill(next);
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
    <div className="min-h-screen flex flex-col bg-[#F6FAF7] text-[#0E2618]">
      <Navbar
        activeTab={activeTab}
        onSelect={handleSelectTab}
        unsyncedCount={unsyncedCount}
        avgWaitMin={metrics?.kpis.avgWaitMin ?? 4.8}
      />

      <main className={isHome ? 'flex-1 w-full' : 'flex-1 mx-auto w-full max-w-7xl px-4 sm:px-8 pt-24'}>
        {error && (
          <div className="mx-auto max-w-7xl mb-5 rounded-2xl border border-[#F5D5B2] bg-[#FFF4E8] px-4 py-3 text-xs font-medium text-[#8C4507]">
            Notice: {error}
          </div>
        )}

        {activeTab === 'overview' && (
          <OverviewPage
            metrics={metrics}
            loading={loading}
            onNavigate={handleSelectTab}
            onBookWithPrefill={handleBookWithPrefill}
          />
        )}

        {activeTab === 'book' && (
          <BookPassPage
            zones={zones}
            gates={gates}
            prefill={prefill}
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

      <Footer onNavigate={handleSelectTab} />
    </div>
  );
}

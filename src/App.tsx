import React, { useCallback, useEffect, useState } from 'react';
import { api } from './api';
import type { DashboardMetrics, GateInfo, NavTab, ParkZone, ParkZoneId } from './types';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { OverviewPage } from './components/OverviewPage';
import { BookPassPage } from './components/BookPassPage';
import { GateScannerPage } from './components/GateScannerPage';
import { OperationsPage } from './components/OperationsPage';
import { AboutPage } from './components/AboutPage';
import { ContactPage } from './components/ContactPage';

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

  const isHome = activeTab === 'overview';

  return (
    <div className="min-h-screen flex flex-col bg-[#F6FAF2] text-[#102618]">
      <Navbar
        activeTab={activeTab}
        onSelect={handleSelectTab}
      />

      <main className={isHome ? 'flex-1 w-full' : 'flex-1 mx-auto w-full max-w-7xl px-4 sm:px-8 pt-6'}>
        {error && (
          <div className="mx-auto max-w-7xl mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
            Could not load live updates right now: {error}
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
          <OperationsPage
            metrics={metrics}
            onRefresh={refreshMetrics}
            onNavigate={handleSelectTab}
          />
        )}

        {activeTab === 'about' && (
          <AboutPage zones={zones} onNavigate={handleSelectTab} />
        )}

        {activeTab === 'contact' && <ContactPage />}
      </main>

      <Footer onNavigate={handleSelectTab} />
    </div>
  );
}

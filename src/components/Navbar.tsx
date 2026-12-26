import React, { useEffect, useState } from 'react';
import { Menu, Trees, X } from 'lucide-react';
import type { NavTab } from '../types';

interface NavbarProps {
  activeTab: NavTab;
  onSelect: (tab: NavTab) => void;
  unsyncedCount: number;
  avgWaitMin: number;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string }> = [
  { id: 'overview', label: 'Home' },
  { id: 'book', label: 'Tickets' },
  { id: 'scanner', label: 'Gate Scanner' },
  { id: 'operations', label: 'Operations' },
  { id: 'pipeline', label: 'OLake' },
  { id: 'contribute', label: 'SWoC' },
];

export const Navbar: React.FC<NavbarProps> = ({ activeTab, onSelect, unsyncedCount, avgWaitMin }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isOverlay = activeTab === 'overview' && !scrolled;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 no-print ${
        isOverlay
          ? 'bg-transparent py-4'
          : 'bg-[#0E331F]/95 py-2.5 shadow-lg shadow-[#0B2918]/20 backdrop-blur-md border-b border-white/10'
      }`}
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-5 sm:px-8">
        {/* Brand Mark */}
        <button
          onClick={() => onSelect('overview')}
          className="flex items-center gap-2.5 text-left cursor-pointer group"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EB8A2E] text-white shadow-md shadow-black/20 transition-transform duration-200 group-hover:scale-105">
            <Trees className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="font-hero text-lg font-bold tracking-wide text-white">PARKOZOO</span>
            <p className="hidden sm:block text-[10px] font-medium text-emerald-100/80 -mt-0.5">
              Parks, Zoo &amp; Rides
            </p>
          </div>
        </button>

        {/* Centered Nav Links */}
        <nav className="hidden lg:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelect(item.id)}
                className={`relative py-1 text-sm font-semibold transition-colors cursor-pointer ${
                  active ? 'text-[#F8DF8B]' : 'text-white/85 hover:text-white'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute -bottom-1 left-0 right-0 h-0.5 rounded-full bg-[#EB8A2E]" />
                )}
                {item.id === 'pipeline' && unsyncedCount > 0 && (
                  <span className="ml-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#EB8A2E] px-1 font-mono text-[10px] font-bold text-white">
                    {unsyncedCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Status + Orange CTA */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => onSelect('operations')}
            className="hidden sm:inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-1.5 text-xs font-semibold text-white border border-white/15 hover:bg-white/20 transition-colors cursor-pointer backdrop-blur-sm"
            title="Live average QR wait time"
          >
            <span className="h-2 w-2 rounded-full bg-[#EB8A2E] animate-pulse-soft" />
            <span>{avgWaitMin}m wait</span>
          </button>

          <button
            onClick={() => onSelect('book')}
            className="btn-orange hidden sm:inline-flex items-center px-5 py-2 text-sm cursor-pointer"
          >
            Book Tickets
          </button>

          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/12 text-white border border-white/15 lg:hidden cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="mx-4 mt-3 rounded-2xl bg-[#0B2918]/98 p-4 text-white shadow-2xl border border-white/10 backdrop-blur-lg lg:hidden space-y-1.5 animate-fade-up">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelect(item.id);
                  setMobileOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-sm font-semibold cursor-pointer ${
                  active ? 'bg-white/12 text-[#F8DF8B]' : 'text-white/90 hover:bg-white/8'
                }`}
              >
                <span>{item.label}</span>
                {item.id === 'pipeline' && unsyncedCount > 0 && (
                  <span className="rounded-full bg-[#EB8A2E] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                    +{unsyncedCount}
                  </span>
                )}
              </button>
            );
          })}
          <button
            onClick={() => {
              onSelect('book');
              setMobileOpen(false);
            }}
            className="btn-orange mt-3 w-full py-3 text-sm cursor-pointer"
          >
            Book Tickets
          </button>
        </div>
      )}
    </header>
  );
};

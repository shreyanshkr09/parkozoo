import React, { useState } from 'react';
import {
  Activity,
  Database,
  GitBranch,
  Home,
  Menu,
  QrCode,
  Ticket,
  Trees,
  X,
} from 'lucide-react';
import type { NavTab } from '../types';

interface NavbarProps {
  activeTab: NavTab;
  onSelect: (tab: NavTab) => void;
  unsyncedCount: number;
  avgWaitMin: number;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Overview', icon: Home },
  { id: 'book', label: 'Book Pass', icon: Ticket },
  { id: 'scanner', label: 'Gate Scanner', icon: QrCode },
  { id: 'operations', label: 'Operations', icon: Activity },
  { id: 'pipeline', label: 'OLake Pipeline', icon: Database },
  { id: 'contribute', label: 'SWoC Hub', icon: GitBranch },
];

export const Navbar: React.FC<NavbarProps> = ({ activeTab, onSelect, unsyncedCount, avgWaitMin }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#DCE4DC]/80 bg-[#F6F8F5]/85 backdrop-blur-xl no-print">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          onClick={() => onSelect('overview')}
          className="flex items-center gap-2.5 text-left group cursor-pointer"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0E7C4F] text-white shadow-sm shadow-emerald-900/20 transition-transform group-hover:scale-105">
            <Trees className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="text-[15px] font-bold tracking-tight text-[#111E17]">GateFlow</span>
              <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-800">
                OLake
              </span>
            </div>
            <p className="hidden text-[11px] text-[#52655A] sm:block">Queue-less Park &amp; Zoo Entry</p>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1 rounded-full border border-[#DCE4DC] bg-white/90 p-1 shadow-xs">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelect(item.id)}
                className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-[#111E17] text-white shadow-sm'
                    : 'text-[#42544A] hover:bg-[#EDF2EE] hover:text-[#111E17]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
                {item.id === 'pipeline' && unsyncedCount > 0 && (
                  <span
                    className={`ml-0.5 rounded-full px-1.5 py-0.2 font-mono text-[10px] font-semibold ${
                      active ? 'bg-emerald-400 text-[#0C1812]' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    +{unsyncedCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Status */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onSelect('operations')}
            className="hidden sm:flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-900 hover:bg-emerald-100 transition-colors cursor-pointer"
            title="Live average QR gate wait time"
          >
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse-soft" />
            <span>Avg Wait:</span>
            <span className="font-mono font-semibold">{avgWaitMin}m</span>
          </button>

          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCE4DC] bg-white text-[#111E17] lg:hidden cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#DCE4DC] bg-white px-4 py-3 lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelect(item.id);
                    setMobileOpen(false);
                  }}
                  className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                    active ? 'bg-[#111E17] text-white' : 'bg-[#F3F6F3] text-[#2E3F35]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                  {item.id === 'pipeline' && unsyncedCount > 0 && (
                    <span className="ml-auto rounded-full bg-amber-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-amber-800">
                      +{unsyncedCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
};

import React, { useState } from 'react';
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
  { id: 'scanner', label: 'Gate Scanner' },
  { id: 'operations', label: 'Operations' },
  { id: 'pipeline', label: 'OLake' },
  { id: 'contribute', label: 'GitHub' },
];

export const Navbar: React.FC<NavbarProps> = ({ activeTab, onSelect, unsyncedCount, avgWaitMin }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6 no-print">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between rounded-2xl bg-[#14532D]/95 px-5 sm:px-7 text-white shadow-lg shadow-[#0B2B17]/20 backdrop-blur-md">
        {/* Brand */}
        <button
          onClick={() => onSelect('overview')}
          className="flex items-center gap-2.5 text-left cursor-pointer group"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#86DC1A] text-[#0D2615] transition-transform group-hover:scale-105">
            <Trees className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="font-display text-base font-extrabold tracking-tight text-white">Parkozoo</span>
            <p className="hidden sm:block text-[10px] font-medium tracking-wider text-emerald-200 uppercase">
              Queue-Less · OLake
            </p>
          </div>
        </button>

        {/* Centered Nav Links matching screenshot 1 */}
        <nav className="hidden lg:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelect(item.id)}
                className={`relative text-sm font-semibold transition-colors cursor-pointer ${
                  active ? 'text-[#A8F542]' : 'text-white/90 hover:text-[#A8F542]'
                }`}
              >
                {item.label}
                {item.id === 'pipeline' && unsyncedCount > 0 && (
                  <span className="ml-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#86DC1A] px-1 font-mono text-[10px] font-bold text-[#0D2615]">
                    {unsyncedCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Live Indicator + Lime Pill CTA matching screenshot 1 */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => onSelect('operations')}
            className="hidden sm:inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-emerald-50 hover:bg-white/20 transition-colors cursor-pointer"
          >
            <span className="h-2 w-2 rounded-full bg-[#86DC1A] animate-pulse-soft" />
            <span>{avgWaitMin}m wait</span>
          </button>

          <button
            onClick={() => onSelect('book')}
            className="btn-lime-pill hidden sm:inline-flex items-center px-5 py-2 text-sm cursor-pointer"
          >
            Book Now
          </button>

          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white lg:hidden cursor-pointer"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="mx-auto mt-2 max-w-7xl rounded-2xl bg-[#103E22] p-4 text-white shadow-xl lg:hidden space-y-2">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                onSelect(item.id);
                setMobileOpen(false);
              }}
              className={`block w-full rounded-xl px-4 py-2.5 text-left text-sm font-semibold cursor-pointer ${
                activeTab === item.id ? 'bg-white/15 text-[#A8F542]' : 'hover:bg-white/10'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            onClick={() => {
              onSelect('book');
              setMobileOpen(false);
            }}
            className="btn-lime-pill mt-2 w-full py-2.5 text-sm cursor-pointer"
          >
            Book Now
          </button>
        </div>
      )}
    </header>
  );
};

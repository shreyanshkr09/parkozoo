import React, { useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import type { NavTab } from '../types';

interface NavbarProps {
  activeTab: NavTab;
  onSelect: (tab: NavTab) => void;
  unsyncedCount: number;
  avgWaitMin: number;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string }> = [
  { id: 'overview', label: 'PARKS & ZOO' },
  { id: 'scanner', label: 'GATE SCANNER' },
  { id: 'operations', label: 'OPERATIONS' },
  { id: 'pipeline', label: 'OLAKE' },
  { id: 'contribute', label: 'SWOC' },
];

export const Navbar: React.FC<NavbarProps> = ({ activeTab, onSelect, unsyncedCount, avgWaitMin }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#242424] bg-[#0E0E0E]/95 backdrop-blur-md no-print">
      <div className="mx-auto flex h-[72px] max-w-[1320px] items-center justify-between px-5 sm:px-8 lg:px-12">
        {/* Geometric Logo matching reference */}
        <button
          onClick={() => onSelect('overview')}
          className="flex items-center gap-3 text-left group cursor-pointer"
        >
          <svg
            width="28"
            height="18"
            viewBox="0 0 28 18"
            fill="none"
            className="text-white transition-transform group-hover:scale-105"
            aria-hidden="true"
          >
            <path d="M0 18L7 0H12L5 18H0Z" fill="currentColor" />
            <path d="M10 18L17 0H22L15 18H10Z" fill="#C6F61E" />
            <path d="M20 18L24.5 6.5H28L23.5 18H20Z" fill="currentColor" />
          </svg>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-lg font-bold tracking-tight text-white">GateFlow</span>
            <span className="hidden sm:inline font-mono text-[10px] font-medium uppercase tracking-widest text-[#777]">
              BOKARO
            </span>
          </div>
        </button>

        {/* Center Nav — uppercase monospace like screenshot */}
        <nav className="hidden lg:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelect(item.id)}
                className={`relative font-mono text-[11px] font-medium uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                  active ? 'text-[#C6F61E]' : 'text-[#9A9A9A] hover:text-white'
                }`}
              >
                {item.label}
                {item.id === 'pipeline' && unsyncedCount > 0 && (
                  <span className="ml-1.5 inline-flex h-4 min-w-4 items-center justify-center bg-[#C6F61E] px-1 font-mono text-[9px] font-bold text-[#0E0E0E]">
                    {unsyncedCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Telemetry + Electric Lime CTA */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => onSelect('operations')}
            className="hidden sm:flex items-center gap-2 font-mono text-[11px] tracking-wider text-[#B3B3B3] hover:text-white transition-colors cursor-pointer"
            title="Live average QR gate wait time"
          >
            <span className="h-1.5 w-1.5 bg-[#C6F61E] animate-pulse-soft" />
            <span>AVG WAIT {avgWaitMin}M</span>
          </button>

          <button
            onClick={() => onSelect('book')}
            className="btn-lime hidden sm:inline-flex items-center gap-2 px-4 py-2.5 text-[11px] cursor-pointer"
          >
            <span>BOOK A PASS</span>
            <ArrowUpRight className="h-3.5 w-3.5 stroke-[2.5]" />
          </button>

          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center border border-[#2C2C2C] text-white lg:hidden cursor-pointer"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#242424] bg-[#0E0E0E] px-5 py-4 lg:hidden space-y-2">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelect(item.id);
                  setMobileOpen(false);
                }}
                className={`flex w-full items-center justify-between border-b border-[#1E1E1E] py-3 font-mono text-xs uppercase tracking-widest cursor-pointer ${
                  active ? 'text-[#C6F61E]' : 'text-[#D4D4D4]'
                }`}
              >
                <span>{item.label}</span>
                <ArrowUpRight className="h-4 w-4 opacity-70" />
              </button>
            );
          })}
          <button
            onClick={() => {
              onSelect('book');
              setMobileOpen(false);
            }}
            className="btn-lime mt-3 flex w-full items-center justify-center gap-2 py-3 text-xs cursor-pointer"
          >
            <span>BOOK A PASS</span>
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </header>
  );
};

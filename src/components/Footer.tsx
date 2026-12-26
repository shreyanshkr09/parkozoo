import React from 'react';
import { ArrowUpRight, Clock, MapPin, ShieldCheck, Trees } from 'lucide-react';
import type { NavTab } from '../types';

interface FooterProps {
  onNavigate: (tab: NavTab) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-[#0B2918] text-emerald-50/80 no-print">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 pt-14 pb-10">
        <div className="grid gap-10 md:grid-cols-12 pb-12 border-b border-white/10">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <button
              onClick={() => onNavigate('overview')}
              className="flex items-center gap-3 text-left cursor-pointer group"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EB8A2E] text-white shadow-md transition-transform group-hover:scale-105">
                <Trees className="h-5 w-5" />
              </div>
              <div>
                <span className="font-hero text-xl font-bold tracking-wide text-white">PARKOZOO</span>
                <p className="text-[11px] font-medium text-emerald-200/75 -mt-0.5">
                  Parks, Zoo &amp; Amusement Rides
                </p>
              </div>
            </button>
            <p className="max-w-sm text-sm leading-relaxed text-emerald-100/70">
              Skip crowded ticket counters with timed-entry QR passes, bundled amusement rides, and real-time gate balancing powered by OLake, Kafka, S3, and Apache Iceberg.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/8 px-3 py-1 text-[11px] font-medium text-emerald-100">
                <ShieldCheck className="h-3.5 w-3.5 text-[#EB8A2E]" /> Instant QR Verification
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/8 px-3 py-1 text-[11px] font-medium text-emerald-100">
                <MapPin className="h-3.5 w-3.5 text-[#EB8A2E]" /> Bokaro Steel City, India
              </span>
            </div>
          </div>

          {/* Explore Links */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#F8DF8B]">Explore</h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: 'Home', tab: 'overview' as NavTab },
                { label: 'Book Pass & Rides', tab: 'book' as NavTab },
                { label: 'Gate Scanner', tab: 'scanner' as NavTab },
              ].map((item) => (
                <li key={item.label}>
                  <button
                    onClick={() => onNavigate(item.tab)}
                    className="hover:text-[#F8DF8B] transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform Links */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#F8DF8B]">Platform</h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: 'Live Operations', tab: 'operations' as NavTab },
                { label: 'OLake Studio', tab: 'pipeline' as NavTab },
                { label: 'Contribute (SWoC)', tab: 'contribute' as NavTab },
              ].map((item) => (
                <li key={item.label}>
                  <button
                    onClick={() => onNavigate(item.tab)}
                    className="inline-flex items-center gap-1 hover:text-[#F8DF8B] transition-colors cursor-pointer"
                  >
                    {item.label}
                    <ArrowUpRight className="h-3 w-3 opacity-60" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Park Hours */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#F8DF8B]">Visit Info</h4>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-2.5 text-xs">
              <div className="flex items-center gap-2 text-white font-semibold">
                <Clock className="h-4 w-4 text-[#EB8A2E]" />
                <span>Open Daily · 9:00 AM – 5:30 PM</span>
              </div>
              <p className="text-emerald-100/70 leading-relaxed">
                Entry starts at <strong className="text-white">₹20</strong> for Parks &amp; <strong className="text-white">₹30</strong> for Biological Park Zoo. Optional ride passes available online.
              </p>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-emerald-100/60">
          <span>© 2026 <strong className="text-white">Parkozoo</strong> · Built for Social Winter of Code &amp; Portfolio</span>
          <span className="font-mono text-[11px]">
            OLake · Kafka · S3 · <span className="text-[#F8DF8B]">Apache Iceberg &amp; Parquet</span>
          </span>
        </div>
      </div>
    </footer>
  );
};

import React from 'react';
import { ArrowUpRight, Cloud, Database, Layers, QrCode, ShieldCheck, Zap } from 'lucide-react';
import type { DashboardMetrics, NavTab, ParkZoneId } from '../types';

interface OverviewPageProps {
  metrics: DashboardMetrics | null;
  onNavigate: (tab: NavTab) => void;
  onBookZone: (zone: ParkZoneId) => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({ metrics, onNavigate, onBookZone }) => {
  const kpis = metrics?.kpis;
  const gates = metrics?.gates ?? [];
  const zones = metrics?.zones ?? [];
  const bestGate = [...gates].sort((a, b) => a.est_wait_minutes - b.est_wait_minutes)[0];

  return (
    <div className="pb-20 space-y-20">
      {/* SIGNATURE HERO — modeled directly on the uploaded dark brutalist layout */}
      <section className="pt-8 sm:pt-14">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#A3A3A3]">
            <span className="inline-block h-1.5 w-1.5 bg-[#C6F61E]" />
            <span>BOKARO STEEL CITY · QUEUE-LESS ENTRY</span>
          </div>
          <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7A7A7A]">
            OLAKE: <span className="text-[#C6F61E]">KAFKA + S3 → ICEBERG</span>
          </div>
        </div>

        <h1 className="font-display text-4xl font-bold uppercase leading-[1.0] tracking-[-0.03em] text-white sm:text-6xl lg:text-[74px]">
          PARKS &amp; ZOO PASSES
        </h1>

        <p className="mt-5 max-w-2xl font-mono text-xs sm:text-[13px] leading-relaxed text-[#9A9A9A]">
          Skip crowded ticket counters across Bokaro Steel City. Book timed ₹20 park and ₹30 zoo
          QR passes, add Bull Ride, Boat Riding, or Rope Ascending, and watch live congestion
          balance through OLake.
        </p>

        {/* ICONIC HORIZONTAL ROW LIST (matching screenshot) */}
        <div className="mt-12 border-t border-[#272727]">
          {zones.map((zone) => {
            const bestGateObj = gates.find(
              (g) => g.gate_id === (zone.bestGate ?? zone.recommendedGate)
            );
            const rideNames = zone.rides.map((r) => r.name).join(' · ');
            return (
              <button
                key={zone.id}
                onClick={() => onBookZone(zone.id)}
                className="group w-full border-b border-[#272727] py-7 sm:py-8 px-1 text-left transition-colors hover:bg-[#141414] cursor-pointer"
              >
                <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center">
                  {/* Left Bold Name */}
                  <div className="md:col-span-5 flex flex-col gap-1">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-[10px] uppercase tracking-widest px-1.5 py-0.5 border border-[#333] text-[#C6F61E]">
                        {zone.category}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-widest text-[#777]">
                        {zone.sector}
                      </span>
                    </div>
                    <h2 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-white transition-colors group-hover:text-[#C6F61E]">
                      {zone.name}
                    </h2>
                  </div>

                  {/* Center Monospace Tagline + Price + Rides */}
                  <div className="md:col-span-6 space-y-1.5">
                    <p className="font-mono text-xs sm:text-[13px] text-[#B8B8B8]">
                      {zone.tagline}
                    </p>
                    <p className="font-mono text-[11px] text-[#6F6F6F] tracking-wide">
                      <span className="text-white font-semibold">₹{zone.basePriceAdult}</span> adult ·{' '}
                      <span className="text-white font-semibold">₹{zone.basePriceChild}</span> child ·{' '}
                      <span>Rides: {rideNames}</span>
                    </p>
                  </div>

                  {/* Right Arrow */}
                  <div className="md:col-span-1 flex items-center md:justify-end justify-between">
                    <span className="md:hidden font-mono text-[10px] uppercase tracking-widest text-[#888]">
                      {bestGateObj?.shortName ?? 'QR Gate'} · {bestGateObj?.est_wait_minutes ?? 3}m wait
                    </span>
                    <ArrowUpRight className="h-5 w-5 text-[#9A9A9A] transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#C6F61E]" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Action Strip */}
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <button
            onClick={() => onNavigate('book')}
            className="btn-lime inline-flex items-center gap-2 px-6 py-3.5 text-xs cursor-pointer"
          >
            <span>BOOK PASS &amp; RIDES</span>
            <ArrowUpRight className="h-4 w-4 stroke-[2.5]" />
          </button>
          <button
            onClick={() => onNavigate('scanner')}
            className="inline-flex items-center gap-2 border border-[#303030] bg-transparent px-5 py-3.5 font-mono text-xs uppercase tracking-widest text-white hover:border-[#C6F61E] hover:text-[#C6F61E] transition-colors cursor-pointer"
          >
            <QrCode className="h-4 w-4" />
            <span>TEST QR GATE</span>
          </button>
          <button
            onClick={() => onNavigate('pipeline')}
            className="inline-flex items-center gap-2 px-3 py-3.5 font-mono text-xs uppercase tracking-widest text-[#9A9A9A] hover:text-white transition-colors cursor-pointer"
          >
            <Database className="h-4 w-4 text-[#C6F61E]" />
            <span>OLAKE PIPELINE STUDIO</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      {/* KPI Strip — stark brutalist grid */}
      <section className="grid grid-cols-2 lg:grid-cols-4 border-t border-l border-[#262626]">
        {[
          {
            label: 'AVG QR WAIT',
            value: `${kpis?.avgWaitMin ?? 5.5}m`,
            sub: `vs ${kpis?.avgWalkinWaitMin ?? 22}m ticket counter`,
          },
          {
            label: 'CONGESTION RELIEF',
            value: `-${kpis?.congestionReliefPct ?? 75}%`,
            sub: 'Across 4 Bokaro gates',
          },
          {
            label: 'TODAY BOOKED',
            value: String(kpis?.totalVisitorsBooked ?? 0),
            sub: `${kpis?.totalCheckedIn ?? 0} already scanned in`,
          },
          {
            label: 'REVENUE (INR)',
            value: `₹${(kpis?.totalRevenue ?? 0).toLocaleString('en-IN')}`,
            sub: `Includes ₹${(kpis?.ridesRevenue ?? 0).toLocaleString('en-IN')} rides`,
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="border-r border-b border-[#262626] bg-[#111111] p-6 sm:p-8"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7D7D7D]">
              {stat.label}
            </p>
            <p className="mt-3 font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
              {stat.value}
            </p>
            <p className="mt-1.5 font-mono text-[11px] text-[#787878]">{stat.sub}</p>
          </div>
        ))}
      </section>

      {/* Live Gate Load */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#262626] pb-4">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#9A9A9A]">
              <span className="h-1.5 w-1.5 bg-[#C6F61E] animate-pulse-soft" />
              <span>LIVE GATE TELEMETRY</span>
            </div>
            <h2 className="mt-2 font-display text-3xl font-bold uppercase tracking-tight text-white">
              Real-Time Queue Balance
            </h2>
          </div>
          <button
            onClick={() => onNavigate('operations')}
            className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-widest text-[#C6F61E] hover:underline cursor-pointer"
          >
            OPEN OPERATIONS <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid gap-px bg-[#262626] md:grid-cols-2 lg:grid-cols-4">
          {gates.map((gate) => {
            const isBest = bestGate?.gate_id === gate.gate_id;
            const barClass =
              gate.status === 'CONGESTED'
                ? 'bg-rose-500'
                : gate.status === 'BUSY'
                  ? 'bg-amber-400'
                  : 'bg-[#C6F61E]';
            return (
              <div key={gate.gate_id} className="bg-[#111111] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold uppercase text-white">
                    {gate.shortName}
                  </span>
                  {isBest ? (
                    <span className="bg-[#C6F61E] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#0E0E0E]">
                      FASTEST
                    </span>
                  ) : (
                    <span className="font-mono text-[10px] uppercase text-[#777]">{gate.status}</span>
                  )}
                </div>

                <div className="flex items-baseline justify-between font-mono">
                  <span className="text-3xl font-bold text-white">{gate.est_wait_minutes}m</span>
                  <span className="text-xs text-[#888]">{gate.queue_length} queued · {gate.load_pct}%</span>
                </div>

                <div className="h-1 w-full bg-[#242424]">
                  <div className={`h-full transition-all duration-500 ${barClass}`} style={{ width: `${gate.load_pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* OLake Architecture Strip */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#262626] pb-4">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#9A9A9A]">
              <span className="h-1.5 w-1.5 bg-[#C6F61E]" />
              <span>ARCHITECTURE</span>
            </div>
            <h2 className="mt-2 font-display text-3xl font-bold uppercase tracking-tight text-white">
              Powered by OLake Lakehouse
            </h2>
          </div>
          <button
            onClick={() => onNavigate('pipeline')}
            className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-widest text-[#C6F61E] hover:underline cursor-pointer"
          >
            RUN LIVE SYNC <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid gap-px bg-[#262626] sm:grid-cols-2 lg:grid-cols-5">
          {[
            { num: '01', title: 'Bookings & Rides', desc: '₹20/₹30 QR passes + bull, boat & rope add-ons.', icon: QrCode },
            { num: '02', title: 'Apache Kafka', desc: 'Live strict_cdc topics for bookings, scans & waits.', icon: Zap },
            { num: '03', title: 'S3 / MinIO', desc: 'Bokaro historical footfall & holiday Parquet archives.', icon: Cloud },
            { num: '04', title: 'OLake Go Engine', desc: 'Deduplicates with booking_id & partitions by day.', icon: Layers },
            { num: '05', title: 'Iceberg / Parquet', desc: 'ACID snapshots & columnar exports for DuckDB SQL.', icon: ShieldCheck },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.num} className="bg-[#111111] p-5 flex flex-col justify-between gap-5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] text-[#C6F61E]">{item.num}</span>
                  <Icon className="h-4 w-4 text-[#7D7D7D]" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold uppercase text-white">{item.title}</h3>
                  <p className="mt-1.5 font-mono text-[11px] leading-relaxed text-[#888]">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

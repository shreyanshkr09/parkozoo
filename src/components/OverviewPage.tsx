import React from 'react';
import {
  ArrowRight,
  Clock,
  Cloud,
  Database,
  Layers,
  QrCode,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
  Zap,
} from 'lucide-react';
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
    <div className="space-y-12 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl surface-dark text-white px-6 py-10 sm:px-10 sm:py-14 lg:px-14">
        <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-emerald-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-teal-400/10 blur-3xl" />

        <div className="relative grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3.5 py-1 text-xs font-medium text-emerald-200">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Social Winter of Code · Powered by OLake (Kafka + S3 → Iceberg/Parquet)</span>
            </div>

            <h1 className="font-display text-4xl leading-[1.06] tracking-tight sm:text-5xl lg:text-[62px]">
              Skip the zoo line. <br />
              <span className="italic text-emerald-300">Walk straight in.</span>
            </h1>

            <p className="max-w-xl text-[15px] leading-relaxed text-emerald-50/75 sm:text-base">
              GateFlow replaces crowded paper-ticket queues with smart timed entry slots, dynamic gate
              routing, and instant QR passes. Every booking, gate scan, and S3 footfall archive streams
              through <strong className="font-semibold text-white">OLake</strong> into{' '}
              <strong className="font-semibold text-white">Apache Iceberg</strong> &amp;{' '}
              <strong className="font-semibold text-white">Parquet</strong> to predict and balance
              congestion in real time.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={() => onNavigate('book')}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-semibold text-[#0C1812] shadow-lg shadow-emerald-950/40 transition-all hover:bg-emerald-300 hover:-translate-y-0.5 cursor-pointer"
              >
                <Ticket className="h-4 w-4" />
                <span>Book Express Pass</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                onClick={() => onNavigate('pipeline')}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-300/25 bg-white/5 px-5 py-3 text-sm font-medium text-white backdrop-blur transition-colors hover:bg-white/10 cursor-pointer"
              >
                <Database className="h-4 w-4 text-emerald-300" />
                <span>Open OLake Pipeline Studio</span>
              </button>

              <button
                onClick={() => onNavigate('scanner')}
                className="inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-emerald-200 hover:text-white transition-colors cursor-pointer"
              >
                <QrCode className="h-4 w-4" />
                <span>Test Gate Scanner</span>
              </button>
            </div>
          </div>

          {/* Right Live Gate Status Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-white/12 bg-[#08120D]/80 p-5 backdrop-blur-md space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-emerald-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse-soft" />
                    LIVE GATE TELEMETRY
                  </div>
                  <p className="mt-0.5 text-sm font-semibold text-white">Real-time Queue Balance</p>
                </div>
                <span className="rounded-lg bg-emerald-500/15 px-2.5 py-1 font-mono text-xs font-semibold text-emerald-300">
                  -{kpis?.congestionReliefPct ?? 72}% wait
                </span>
              </div>

              <div className="space-y-3">
                {gates.map((gate) => {
                  const barColor =
                    gate.status === 'CONGESTED'
                      ? 'bg-rose-400'
                      : gate.status === 'BUSY'
                        ? 'bg-amber-400'
                        : 'bg-emerald-400';
                  return (
                    <div key={gate.gate_id} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-emerald-50 flex items-center gap-1.5">
                          {gate.shortName}
                          {bestGate?.gate_id === gate.gate_id && (
                            <span className="rounded bg-emerald-400/20 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                              FASTEST
                            </span>
                          )}
                        </span>
                        <span className="font-mono text-emerald-100/80">
                          {gate.est_wait_minutes} min · {gate.load_pct}%
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ${barColor}`}
                          style={{ width: `${gate.load_pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between rounded-xl bg-white/5 px-3.5 py-2.5 text-xs text-emerald-100/80">
                <span>Walk-in ticket line average:</span>
                <span className="font-mono">
                  <span className="line-through text-rose-300 mr-2">{kpis?.avgWalkinWaitMin ?? 24}m</span>
                  <span className="font-semibold text-emerald-300">{kpis?.avgWaitMin ?? 5.8}m QR</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* KPI Strip */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'Average QR Gate Wait',
            value: `${kpis?.avgWaitMin ?? 5.5} min`,
            sub: `vs ${kpis?.avgWalkinWaitMin ?? 24} min walk-in desk`,
            icon: Clock,
            accent: 'text-emerald-700 bg-emerald-50',
          },
          {
            label: 'Congestion Reduction',
            value: `${kpis?.congestionReliefPct ?? 72}%`,
            sub: 'Balanced across 4 smart gates',
            icon: Zap,
            accent: 'text-teal-700 bg-teal-50',
          },
          {
            label: 'Visitors Scheduled Today',
            value: String(kpis?.totalVisitorsBooked ?? 0),
            sub: `${kpis?.totalCheckedIn ?? 0} already scanned inside`,
            icon: Users,
            accent: 'text-sky-700 bg-sky-50',
          },
          {
            label: 'Pending OLake Delta',
            value: `${(kpis?.unsyncedEvents ?? 0) + (kpis?.unsyncedS3Files ?? 0)}`,
            sub: 'Kafka events & S3 batches queued',
            icon: Database,
            accent: 'text-amber-700 bg-amber-50',
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="surface-card rounded-2xl p-5 flex items-start justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#5A6E62]">{stat.label}</p>
                <p className="mt-2 text-3xl font-bold tracking-tight text-[#111E17] font-mono">{stat.value}</p>
                <p className="mt-1 text-xs text-[#5A6E62]">{stat.sub}</p>
              </div>
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${stat.accent}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </section>

      {/* Architecture Showcase */}
      <section className="surface-card rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-700">
              End-to-End Lakehouse Architecture
            </p>
            <h2 className="font-display text-3xl text-[#111E17] sm:text-4xl">
              How OLake keeps park lines moving
            </h2>
          </div>
          <button
            onClick={() => onNavigate('pipeline')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 hover:text-emerald-600 cursor-pointer"
          >
            Inspect live pipeline <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-5 items-stretch">
          {[
            {
              step: '01',
              title: 'Visitor & Gate App',
              desc: 'Timed bookings, smart gate assignment & sub-second QR turnstile scans.',
              badge: 'React + Express',
              icon: QrCode,
            },
            {
              step: '02',
              title: 'Kafka Streams',
              desc: 'ticket_bookings, gate_entry_scans & queue_telemetry topics in strict_cdc mode.',
              badge: 'Apache Kafka',
              icon: Zap,
            },
            {
              step: '03',
              title: 'S3 / MinIO Batch',
              desc: 'Historical footfall Parquet files & holiday/weather archives.',
              badge: 'S3 Source',
              icon: Cloud,
            },
            {
              step: '04',
              title: 'OLake Go Engine',
              desc: 'Deduplicates with booking_id upsert keys, normalizes JSON, partitions by day & gate.',
              badge: 'OLake Sync',
              icon: Layers,
            },
            {
              step: '05',
              title: 'Iceberg & Parquet',
              desc: 'ACID snapshots & columnar Parquet powering congestion predictions & SQL analytics.',
              badge: 'Open Lakehouse',
              icon: ShieldCheck,
            },
          ].map((node, i) => {
            const Icon = node.icon;
            return (
              <div
                key={node.step}
                className="relative flex flex-col justify-between rounded-2xl border border-[#DCE4DC] bg-[#F9FBF9] p-4 transition-all hover:border-emerald-300 hover:bg-white"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-[#6A7F72]">{node.step}</span>
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <h3 className="text-sm font-semibold text-[#111E17]">{node.title}</h3>
                  <p className="text-xs leading-relaxed text-[#52655A]">{node.desc}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#E6EDE6] flex items-center justify-between">
                  <span className="font-mono text-[11px] font-medium text-emerald-800">{node.badge}</span>
                  {i < 4 && <ArrowRight className="hidden md:block h-3.5 w-3.5 text-emerald-600/70" />}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Park Zones Grid */}
      <section className="space-y-5">
        <div className="flex items-end justify-between">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Timed Entry Destinations
            </p>
            <h2 className="font-display text-3xl text-[#111E17] sm:text-4xl">
              Explore park zones &amp; live availability
            </h2>
          </div>
          <button
            onClick={() => onNavigate('book')}
            className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 hover:text-emerald-600 cursor-pointer"
          >
            View all time slots <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {zones.map((zone) => {
            const bestGateObj = gates.find((g) => g.gate_id === (zone.bestGate ?? zone.recommendedGate));
            return (
              <div
                key={zone.id}
                className="surface-card rounded-3xl p-6 flex flex-col justify-between transition-all hover:border-emerald-300 hover:-translate-y-0.5"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF3EE] px-2.5 py-0.5 text-[11px] font-medium text-[#2E4638]">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: zone.accentColor }}
                        />
                        Best Gate: {bestGateObj?.shortName ?? 'East Express'}
                      </div>
                      <h3 className="mt-2 font-display text-2xl text-[#111E17]">{zone.name}</h3>
                      <p className="text-sm font-medium text-[#4D6155]">{zone.tagline}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-mono text-xl font-bold text-[#111E17]">${zone.basePriceAdult}</span>
                      <p className="text-[11px] text-[#64786C]">per adult</p>
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-[#52655A]">{zone.description}</p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {zone.highlights.map((h) => (
                      <span
                        key={h}
                        className="rounded-lg border border-[#E2E8E2] bg-[#F8FAF8] px-2.5 py-1 text-[11px] font-medium text-[#364B3F]"
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-[#E6EDE6] flex items-center justify-between">
                  <span className="text-xs text-[#5A6E62]">
                    <strong className="font-mono text-[#111E17]">{zone.bookedToday ?? 0}</strong> booked today ·{' '}
                    <strong className="text-emerald-700">{bestGateObj?.est_wait_minutes ?? 3} min</strong> est. entry
                  </span>
                  <button
                    onClick={() => onBookZone(zone.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#111E17] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0E7C4F] cursor-pointer"
                  >
                    Reserve Slot <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

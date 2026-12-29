import React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  Clock,
  Lightbulb,
  RefreshCw,
  Ticket,
  TrendingDown,
  Users,
  Zap,
} from 'lucide-react';
import type { DashboardMetrics, NavTab } from '../types';
import { usePreferences } from '../context/PreferencesContext';

interface OperationsPageProps {
  metrics: DashboardMetrics | null;
  onRefresh: () => Promise<void>;
  onNavigate: (tab: NavTab) => void;
}

export const OperationsPage: React.FC<OperationsPageProps> = ({
  metrics,
  onRefresh,
  onNavigate,
}) => {
  const { theme, t, gateLabel } = usePreferences();
  const isDark = theme === 'dark';

  const kpis = metrics?.kpis;
  const gates = metrics?.gates ?? [];
  const trend = metrics?.hourlyTrend ?? [];
  const recs = metrics?.recommendations ?? [];
  const fastestGate = [...gates].sort((a, b) => a.est_wait_minutes - b.est_wait_minutes)[0];

  const getStatusMeta = (status: string) => {
    if (status === 'CONGESTED') {
      return {
        label: t('statusBusy'),
        pill: 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-200',
        bar: 'bg-rose-500',
      };
    }
    if (status === 'BUSY') {
      return {
        label: t('statusModerate'),
        pill: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200',
        bar: 'bg-amber-500',
      };
    }
    return {
      label: t('statusOpen'),
      pill: 'bg-[#DCF7A8] text-[#143D1D]',
      bar: 'bg-[#14532D] dark:bg-[#86DC1A]',
    };
  };

  const chartGates = gates.map((g) => ({
    ...g,
    displayName: gateLabel(g.gate_id, g.shortName),
  }));

  const gridStroke = isDark ? '#1E3E2B' : '#E4EFE5';
  const tickFill = isDark ? '#A5C4B0' : '#52695B';
  const tooltipStyle = {
    borderRadius: '14px',
    border: isDark ? '1px solid #264F37' : '1px solid #DCE6DD',
    backgroundColor: isDark ? '#0B1E13' : '#FFFFFF',
    color: isDark ? '#EDF7F0' : '#0D2114',
    fontSize: '12px',
  };

  return (
    <div className="pb-20 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#5E9E12]">
            {t('crowdEyebrow')}
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-[#0D2114]">
            {t('crowdTitle')}
          </h1>
          <p className="mt-1 text-sm text-[#52695B]">{t('crowdSubtitle')}</p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onRefresh()}
            className="inline-flex items-center gap-2 rounded-full border border-[#DCE6DD] bg-white px-4 py-2.5 text-xs font-semibold text-[#14532D] hover:bg-[#F2F9EB] cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" /> {t('refresh')}
          </button>
          <button
            onClick={() => onNavigate('book')}
            className="btn-lime-pill inline-flex items-center gap-1.5 px-5 py-2.5 text-xs cursor-pointer"
          >
            <Ticket className="h-3.5 w-3.5" /> {t('bookFastBtn')}
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: t('kpiAvgWait'),
            value: `${kpis?.avgWaitMin ?? 4.8} min`,
            sub: `${t('kpiVsCounter')} ${kpis?.avgWalkinWaitMin ?? 22} ${t('kpiCounterSuffix')}`,
            icon: Clock,
          },
          {
            label: t('kpiTimeSaved'),
            value: `${kpis?.congestionReliefPct ?? 78}% ${t('kpiLess')}`,
            sub: t('kpiShorterWait'),
            icon: TrendingDown,
          },
          {
            label: t('kpiFastest'),
            value: fastestGate ? gateLabel(fastestGate.gate_id, fastestGate.shortName) : '—',
            sub: `${t('kpiOnlyWait')}${fastestGate?.est_wait_minutes ?? 3} min`,
            icon: Zap,
          },
          {
            label: t('kpiVisitors'),
            value: String(kpis?.totalVisitorsBooked ?? 0),
            sub: `${kpis?.totalCheckedIn ?? 0} ${t('kpiInsideSuffix')}`,
            icon: Users,
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="card-elevated rounded-3xl p-5 flex items-start justify-between"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5A7061]">
                  {item.label}
                </p>
                <p className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-[#0D2114]">
                  {item.value}
                </p>
                <p className="mt-1 text-xs text-[#5A7061]">{item.sub}</p>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#EFFBE0] text-[#14532D]">
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Entrance Status Cards */}
      <div className="space-y-4">
        <h2 className="font-display text-xl font-extrabold text-[#0D2114]">
          {t('entranceStatusTitle')}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {gates.map((gate) => {
            const meta = getStatusMeta(gate.status);
            const isFastest = fastestGate?.gate_id === gate.gate_id;
            return (
              <div
                key={gate.gate_id}
                className={`card-elevated rounded-3xl p-5 space-y-4 ${
                  isFastest ? 'ring-2 ring-[#86DC1A]' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-extrabold text-[#0D2114]">
                      {gateLabel(gate.gate_id, gate.shortName)}
                    </h3>
                    <p className="text-[11px] text-[#5A7061] mt-0.5">
                      {gate.qr_lanes} {t('expressLanes')}
                    </p>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${meta.pill}`}>
                    {isFastest ? t('statusFastest') : meta.label}
                  </span>
                </div>

                <div className="flex items-baseline justify-between">
                  <span className="font-display text-3xl font-extrabold text-[#0D2114]">
                    {gate.est_wait_minutes} min
                  </span>
                  <span className="text-xs font-medium text-[#5A7061]">
                    ~{gate.queue_length} {t('peopleWaiting')}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="h-2 w-full rounded-full bg-[#EAF2EB] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${meta.bar}`}
                      style={{ width: `${gate.load_pct}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-[#647B6B]">
                    <span>{t('crowdLevel')}</span>
                    <span className="font-semibold text-[#0D2114]">
                      {gate.load_pct}% {t('full')}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tips */}
      {recs.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {recs.map((rec) => {
            const cleanTitle = rec.title.replace('Route arrivals from', 'Faster tip: skip');
            const cleanDesc = rec.description
              .replace(/OLake telemetry shows/gi, 'Right now')
              .replace(/Diverting QR passes to/gi, 'Heading to');
            return (
              <div
                key={rec.id}
                className="rounded-2xl border border-[#BBE583] bg-[#F2F9EB] p-5 flex items-start gap-3.5"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#14532D] text-[#A8F542]">
                  <Lightbulb className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-bold text-[#0D2114]">{cleanTitle}</p>
                    {rec.estimatedSavingsMin > 0 && (
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#14532D]">
                        {t('saveMin')}
                        {rec.estimatedSavingsMin} min
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#355440]">{cleanDesc}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 card-elevated rounded-3xl p-6 space-y-4">
          <div>
            <h2 className="text-base font-extrabold text-[#0D2114]">{t('chartWaitTitle')}</h2>
            <p className="text-xs text-[#5A7061]">{t('chartWaitSub')}</p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="walkinGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E11D48" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#E11D48" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="qrGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={isDark ? '#86DC1A' : '#14532D'} stopOpacity={0.32} />
                    <stop offset="95%" stopColor={isDark ? '#86DC1A' : '#14532D'} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey="slot" tick={{ fontSize: 11, fill: tickFill }} />
                <YAxis tick={{ fontSize: 11, fill: tickFill }} unit="m" />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="walkinWait"
                  name={t('chartCounterLegend')}
                  stroke="#E11D48"
                  strokeWidth={2}
                  fill="url(#walkinGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="qrWait"
                  name={t('chartQrLegend')}
                  stroke={isDark ? '#86DC1A' : '#14532D'}
                  strokeWidth={2.5}
                  fill="url(#qrGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 card-elevated rounded-3xl p-6 space-y-4">
          <div>
            <h2 className="text-base font-extrabold text-[#0D2114]">{t('chartGateTitle')}</h2>
            <p className="text-xs text-[#5A7061]">{t('chartGateSub')}</p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartGates} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey="displayName" tick={{ fontSize: 11, fill: tickFill }} />
                <YAxis tick={{ fontSize: 11, fill: tickFill }} domain={[0, 100]} unit="%" />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="load_pct" name={t('crowdLevel')} radius={[10, 10, 0, 0]}>
                  {chartGates.map((entry) => (
                    <Cell
                      key={entry.gate_id}
                      fill={
                        entry.status === 'CONGESTED'
                          ? '#E11D48'
                          : entry.status === 'BUSY'
                            ? '#D97706'
                            : isDark
                              ? '#86DC1A'
                              : '#14532D'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* CTA Banner */}
      <div className="panel-forest rounded-3xl p-7 sm:p-9 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <h3 className="font-display text-2xl font-extrabold text-white">{t('ctaSkipTitle')}</h3>
          <p className="text-sm text-emerald-100/80">{t('ctaSkipDesc')}</p>
        </div>
        <button
          onClick={() => onNavigate('book')}
          className="btn-lime-pill shrink-0 inline-flex items-center gap-2 px-6 py-3 text-sm cursor-pointer"
        >
          <span>{t('ctaReserve')}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

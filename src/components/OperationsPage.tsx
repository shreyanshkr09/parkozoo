import React, { useEffect, useState } from 'react';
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
  AlertTriangle,
  ArrowRight,
  Clock,
  DollarSign,
  Play,
  RefreshCw,
  Scale,
  Terminal,
  TrendingDown,
  Users,
  Zap,
} from 'lucide-react';
import { api } from '../api';
import type { DashboardMetrics, PresetQuery, QueryResult } from '../types';

interface OperationsPageProps {
  metrics: DashboardMetrics | null;
  onRefresh: () => Promise<void>;
}

export const OperationsPage: React.FC<OperationsPageProps> = ({ metrics, onRefresh }) => {
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [presets, setPresets] = useState<PresetQuery[]>([]);
  const [sql, setSql] = useState('');
  const [queryResult, setQueryResult] = useState<QueryResult | null>(null);
  const [runningQuery, setRunningQuery] = useState(false);

  useEffect(() => {
    api.getPipelineStatus().then((st) => {
      setPresets(st.presetQueries);
      if (st.presetQueries[0] && !sql) {
        setSql(st.presetQueries[0].sql);
        api.runQuery(st.presetQueries[0].sql, st.presetQueries[0].id).then(setQueryResult);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const triggerBurst = async (intensity: 'rush' | 'rebalance') => {
    setBusyAction(intensity);
    try {
      await api.simulateBurst(intensity);
      await onRefresh();
      if (sql) {
        const res = await api.runQuery(sql);
        setQueryResult(res);
      }
    } finally {
      setBusyAction(null);
    }
  };

  const executeQuery = async (overrideSql?: string, presetId?: string) => {
    const target = overrideSql ?? sql;
    if (!target.trim()) return;
    setRunningQuery(true);
    try {
      if (overrideSql) setSql(overrideSql);
      const res = await api.runQuery(target, presetId);
      setQueryResult(res);
    } finally {
      setRunningQuery(false);
    }
  };

  const kpis = metrics?.kpis;
  const gates = metrics?.gates ?? [];
  const trend = metrics?.hourlyTrend ?? [];
  const recs = metrics?.recommendations ?? [];

  return (
    <div className="pb-16 space-y-6">
      {/* Header & Simulator Controls */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-700">
            Command Center · Iceberg Analytics
          </p>
          <h1 className="font-display text-4xl text-[#111E17]">Live Congestion &amp; Operations</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => triggerBurst('rush')}
            disabled={busyAction !== null}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-amber-500 disabled:opacity-60 transition-colors cursor-pointer"
          >
            <Zap className="h-3.5 w-3.5" />
            {busyAction === 'rush' ? 'Simulating Rush…' : 'Simulate Rush-Hour Wave'}
          </button>
          <button
            onClick={() => triggerBurst('rebalance')}
            disabled={busyAction !== null}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E7C4F] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0B6640] disabled:opacity-60 transition-colors cursor-pointer"
          >
            <Scale className="h-3.5 w-3.5" />
            {busyAction === 'rebalance' ? 'Rebalancing…' : 'Apply Smart Rebalance'}
          </button>
          <button
            onClick={() => onRefresh()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE4DC] bg-white px-3.5 py-2.5 text-xs font-medium text-[#2E3F35] hover:bg-[#F1F5F1] cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Avg QR Wait', value: `${kpis?.avgWaitMin ?? 0}m`, sub: `Walk-in: ${kpis?.avgWalkinWaitMin ?? 0}m`, icon: Clock, tone: 'text-emerald-700 bg-emerald-50' },
          { label: 'Congestion Relief', value: `${kpis?.congestionReliefPct ?? 0}%`, sub: 'Time saved vs. paper tickets', icon: TrendingDown, tone: 'text-teal-700 bg-teal-50' },
          { label: 'Checked-In / Booked', value: `${kpis?.totalCheckedIn ?? 0} / ${kpis?.totalVisitorsBooked ?? 0}`, sub: `${kpis?.totalBookings ?? 0} total orders`, icon: Users, tone: 'text-sky-700 bg-sky-50' },
          { label: 'Ticketing Revenue', value: `$${(kpis?.totalRevenue ?? 0).toLocaleString()}`, sub: 'Live from ticket_bookings', icon: DollarSign, tone: 'text-indigo-700 bg-indigo-50' },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="surface-card rounded-2xl p-5 flex items-start justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#5A6E62]">{item.label}</p>
                <p className="mt-2 font-mono text-2xl font-bold text-[#111E17]">{item.value}</p>
                <p className="mt-1 text-xs text-[#5A6E62]">{item.sub}</p>
              </div>
              <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${item.tone}`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Rebalance Recommendations */}
      <div className="grid gap-4 md:grid-cols-2">
        {recs.map((rec) => {
          const style =
            rec.severity === 'CRITICAL'
              ? 'border-rose-200 bg-rose-50/70 text-rose-950'
              : rec.severity === 'WARNING'
                ? 'border-amber-200 bg-amber-50/70 text-amber-950'
                : 'border-emerald-200 bg-emerald-50/70 text-emerald-950';
          return (
            <div key={rec.id} className={`rounded-2xl border p-4 flex items-start gap-3 ${style}`}>
              <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5 opacity-80" />
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold">{rec.title}</p>
                  {rec.estimatedSavingsMin > 0 && (
                    <span className="rounded-full bg-white/80 px-2 py-0.5 font-mono text-[11px] font-semibold">
                      -{rec.estimatedSavingsMin}m wait
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs opacity-85 leading-relaxed">{rec.description}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 surface-card rounded-3xl p-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-[#111E17]">Wait Time: Walk-In Line vs. GateFlow QR</h2>
            <p className="text-xs text-[#5A6E62]">Minutes waiting per hourly entry slot (from S3 baseline + live Kafka)</p>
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
                    <stop offset="5%" stopColor="#0E7C4F" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#0E7C4F" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6EDE6" />
                <XAxis dataKey="slot" tick={{ fontSize: 11, fill: '#5A6E62' }} />
                <YAxis tick={{ fontSize: 11, fill: '#5A6E62' }} unit="m" />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #DCE4DC',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="walkinWait"
                  name="Walk-in Desk (min)"
                  stroke="#E11D48"
                  strokeWidth={2}
                  fill="url(#walkinGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="qrWait"
                  name="GateFlow QR (min)"
                  stroke="#0E7C4F"
                  strokeWidth={2.5}
                  fill="url(#qrGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 surface-card rounded-3xl p-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-[#111E17]">Live Gate Load (%)</h2>
            <p className="text-xs text-[#5A6E62]">Current utilization across all 4 park entrances</p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={gates} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6EDE6" />
                <XAxis dataKey="shortName" tick={{ fontSize: 11, fill: '#5A6E62' }} />
                <YAxis tick={{ fontSize: 11, fill: '#5A6E62' }} domain={[0, 100]} unit="%" />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #DCE4DC',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="load_pct" name="Gate Load %" radius={[8, 8, 0, 0]}>
                  {gates.map((entry) => (
                    <Cell
                      key={entry.gate_id}
                      fill={
                        entry.status === 'CONGESTED'
                          ? '#E11D48'
                          : entry.status === 'BUSY'
                            ? '#D97706'
                            : '#0E7C4F'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Lakehouse SQL Explorer */}
      <div className="surface-dark rounded-3xl p-6 sm:p-8 text-white space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300">
              <Terminal className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">Lakehouse SQL Explorer</h2>
              <p className="text-xs text-emerald-100/65">
                Query synced Apache Iceberg / Parquet tables directly
              </p>
            </div>
          </div>

          {queryResult && (
            <div className="flex items-center gap-2 font-mono text-[11px] text-emerald-200/80">
              <span className="rounded-lg bg-white/8 px-2.5 py-1">{queryResult.rowCount} rows</span>
              <span className="rounded-lg bg-white/8 px-2.5 py-1">{queryResult.executionMs} ms</span>
              <span className="hidden sm:inline rounded-lg bg-emerald-500/15 px-2.5 py-1 text-emerald-300">
                {queryResult.snapshotId.slice(0, 18)}
              </span>
            </div>
          )}
        </div>

        {/* Preset Query Pills */}
        <div className="flex flex-wrap gap-2">
          {presets.map((p) => (
            <button
              key={p.id}
              onClick={() => executeQuery(p.sql, p.id)}
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                queryResult?.queryId === p.id
                  ? 'border-emerald-400 bg-emerald-400/20 text-emerald-200'
                  : 'border-white/15 bg-white/5 text-emerald-100/75 hover:bg-white/10'
              }`}
            >
              {p.label}
              <ArrowRight className="h-3 w-3 opacity-70" />
            </button>
          ))}
        </div>

        <div className="grid gap-4 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-3">
            <textarea
              value={sql}
              onChange={(e) => setSql(e.target.value)}
              rows={7}
              spellCheck={false}
              className="w-full rounded-2xl border border-emerald-400/20 bg-[#07110C] p-4 font-mono text-xs leading-relaxed text-emerald-100 outline-none focus:border-emerald-400 slim-scroll"
            />
            <button
              onClick={() => executeQuery()}
              disabled={runningQuery}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-4 py-2.5 text-xs font-semibold text-[#0C1812] hover:bg-emerald-300 disabled:opacity-60 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              {runningQuery ? 'Executing…' : 'Run Query on Snapshot'}
            </button>
          </div>

          <div className="lg:col-span-7 overflow-hidden rounded-2xl border border-white/10 bg-[#07110C]">
            <div className="overflow-x-auto max-h-64 slim-scroll">
              {queryResult && queryResult.rows.length > 0 ? (
                <table className="w-full text-left font-mono text-xs">
                  <thead className="sticky top-0 bg-[#0D1E15] text-emerald-300">
                    <tr>
                      {queryResult.columns.map((col) => (
                        <th key={col} className="px-3.5 py-2.5 font-medium whitespace-nowrap border-b border-white/10">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-emerald-50/85">
                    {queryResult.rows.map((row, idx) => (
                      <tr key={idx} className="hover:bg-white/5">
                        {queryResult.columns.map((col) => (
                          <td key={col} className="px-3.5 py-2 whitespace-nowrap">
                            {String(row[col] ?? '')}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="p-8 text-center text-xs text-emerald-100/50">
                  Select a preset query or click Run Query to inspect lakehouse tables.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

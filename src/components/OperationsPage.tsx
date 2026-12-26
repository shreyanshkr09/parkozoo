import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  IndianRupee,
  Play,
  RefreshCw,
  Scale,
  Terminal,
  TrendingDown,
  Users,
  Zap,
} from 'lucide-react';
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
    <div className="pb-20 space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#5E9E12]">Bokaro Command Center</p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-[#0D2114]">
            Live Congestion &amp; Operations
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => triggerBurst('rush')}
            disabled={busyAction !== null}
            className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-4 py-2.5 text-xs font-bold text-[#0D2114] hover:bg-amber-400 disabled:opacity-60 cursor-pointer"
          >
            <Zap className="h-3.5 w-3.5" />
            {busyAction === 'rush' ? 'Simulating…' : 'Simulate Rush Wave'}
          </button>
          <button
            onClick={() => triggerBurst('rebalance')}
            disabled={busyAction !== null}
            className="btn-lime-pill inline-flex items-center gap-1.5 px-4 py-2.5 text-xs disabled:opacity-60 cursor-pointer"
          >
            <Scale className="h-3.5 w-3.5" />
            {busyAction === 'rebalance' ? 'Balancing…' : 'Smart Rebalance'}
          </button>
          <button
            onClick={() => onRefresh()}
            className="inline-flex items-center justify-center rounded-full border border-[#DCE6DD] bg-white px-3.5 py-2.5 text-[#14532D] hover:bg-[#F2F9EB] cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Avg QR Wait', value: `${kpis?.avgWaitMin ?? 0}m`, sub: `Counter: ${kpis?.avgWalkinWaitMin ?? 0}m`, icon: Clock },
          { label: 'Congestion Relief', value: `-${kpis?.congestionReliefPct ?? 0}%`, sub: 'vs. paper ticket line', icon: TrendingDown },
          { label: 'Scanned / Booked', value: `${kpis?.totalCheckedIn ?? 0}/${kpis?.totalVisitorsBooked ?? 0}`, sub: `${kpis?.totalBookings ?? 0} total orders`, icon: Users },
          { label: 'Revenue (INR)', value: `₹${(kpis?.totalRevenue ?? 0).toLocaleString('en-IN')}`, sub: `Rides: ₹${(kpis?.ridesRevenue ?? 0).toLocaleString('en-IN')}`, icon: IndianRupee },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="card-elevated rounded-3xl p-5 flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5A7061]">{item.label}</p>
                <p className="mt-2 font-display text-3xl font-extrabold text-[#0D2114]">{item.value}</p>
                <p className="mt-1 text-xs text-[#5A7061]">{item.sub}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EFFBE0] text-[#14532D]">
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Alerts */}
      <div className="grid gap-4 md:grid-cols-2">
        {recs.map((rec) => {
          const style =
            rec.severity === 'CRITICAL'
              ? 'border-rose-200 bg-rose-50 text-rose-950'
              : rec.severity === 'WARNING'
                ? 'border-amber-200 bg-amber-50 text-amber-950'
                : 'border-[#BBE583] bg-[#F2F9EB] text-[#143D1D]';
          return (
            <div key={rec.id} className={`rounded-2xl border p-4 flex items-start gap-3 ${style}`}>
              <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5 opacity-80" />
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold">{rec.title}</p>
                  {rec.estimatedSavingsMin > 0 && (
                    <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[11px] font-bold">
                      -{rec.estimatedSavingsMin}m
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs opacity-85 leading-relaxed">{rec.description}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 card-elevated rounded-3xl p-6 space-y-4">
          <div>
            <h2 className="text-base font-extrabold text-[#0D2114]">Wait Time: Counter Line vs. GateFlow QR</h2>
            <p className="text-xs text-[#5A7061]">Minutes waiting per hourly entry slot</p>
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
                    <stop offset="5%" stopColor="#14532D" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#14532D" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4EFE5" />
                <XAxis dataKey="slot" tick={{ fontSize: 11, fill: '#52695B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#52695B' }} unit="m" />
                <Tooltip contentStyle={{ borderRadius: '14px', border: '1px solid #DCE6DD', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area type="monotone" dataKey="walkinWait" name="Counter Line (min)" stroke="#E11D48" strokeWidth={2} fill="url(#walkinGrad)" />
                <Area type="monotone" dataKey="qrWait" name="GateFlow QR (min)" stroke="#14532D" strokeWidth={2.5} fill="url(#qrGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 card-elevated rounded-3xl p-6 space-y-4">
          <div>
            <h2 className="text-base font-extrabold text-[#0D2114]">Live Gate Load (%)</h2>
            <p className="text-xs text-[#5A7061]">Bokaro entrance utilization</p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={gates} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4EFE5" />
                <XAxis dataKey="shortName" tick={{ fontSize: 11, fill: '#52695B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#52695B' }} domain={[0, 100]} unit="%" />
                <Tooltip contentStyle={{ borderRadius: '14px', border: '1px solid #DCE6DD', fontSize: '12px' }} />
                <Bar dataKey="load_pct" name="Gate Load %" radius={[10, 10, 0, 0]}>
                  {gates.map((entry) => (
                    <Cell
                      key={entry.gate_id}
                      fill={
                        entry.status === 'CONGESTED'
                          ? '#E11D48'
                          : entry.status === 'BUSY'
                            ? '#D97706'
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

      {/* Lakehouse SQL Explorer */}
      <div className="panel-forest rounded-3xl p-6 sm:p-8 space-y-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#86DC1A] text-[#0D2615]">
              <Terminal className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-extrabold">Lakehouse SQL Explorer</h2>
              <p className="text-xs text-emerald-100/75">Query synced Iceberg / Parquet tables directly</p>
            </div>
          </div>
          {queryResult && (
            <div className="flex items-center gap-2 font-mono text-[11px]">
              <span className="rounded-full bg-white/10 px-3 py-1">{queryResult.rowCount} rows</span>
              <span className="rounded-full bg-[#86DC1A]/20 px-3 py-1 text-[#A8F542]">{queryResult.executionMs} ms</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {presets.map((p) => (
            <button
              key={p.id}
              onClick={() => executeQuery(p.sql, p.id)}
              className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                queryResult?.queryId === p.id
                  ? 'bg-[#86DC1A] text-[#0D2615]'
                  : 'bg-white/10 text-emerald-50 hover:bg-white/20'
              }`}
            >
              {p.label}
              <ArrowRight className="h-3 w-3" />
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
              className="w-full rounded-2xl border border-white/15 bg-[#08190E] p-4 font-mono text-xs leading-relaxed text-emerald-50 outline-none focus:border-[#86DC1A] slim-scroll"
            />
            <button
              onClick={() => executeQuery()}
              disabled={runningQuery}
              className="btn-lime-pill inline-flex items-center gap-2 px-5 py-2.5 text-xs disabled:opacity-60 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              {runningQuery ? 'Executing…' : 'Run Query'}
            </button>
          </div>

          <div className="lg:col-span-7 overflow-hidden rounded-2xl border border-white/15 bg-[#08190E]">
            <div className="overflow-x-auto max-h-64 slim-scroll">
              {queryResult && queryResult.rows.length > 0 && (
                <table className="w-full text-left font-mono text-xs">
                  <thead className="sticky top-0 bg-[#12331F] text-[#A8F542]">
                    <tr>
                      {queryResult.columns.map((col) => (
                        <th key={col} className="px-3.5 py-2.5 whitespace-nowrap border-b border-white/10">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-emerald-50/90">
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
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

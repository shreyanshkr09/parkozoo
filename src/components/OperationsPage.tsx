import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Play,
  RefreshCw,
  Scale,
  Terminal,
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
    <div className="py-8 pb-20 space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between border-b border-[#262626] pb-6">
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#9A9A9A]">
            <span className="h-1.5 w-1.5 bg-[#C6F61E]" />
            <span>BOKARO COMMAND CENTER · ICEBERG ANALYTICS</span>
          </div>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-white">
            LIVE OPERATIONS
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => triggerBurst('rush')}
            disabled={busyAction !== null}
            className="inline-flex items-center gap-1.5 border border-amber-400/50 bg-amber-400/10 px-4 py-2.5 font-mono text-[11px] font-bold uppercase text-amber-300 hover:bg-amber-400/20 disabled:opacity-50 cursor-pointer"
          >
            <Zap className="h-3.5 w-3.5" />
            {busyAction === 'rush' ? 'SIMULATING…' : 'RUSH-HOUR WAVE'}
          </button>
          <button
            onClick={() => triggerBurst('rebalance')}
            disabled={busyAction !== null}
            className="btn-lime inline-flex items-center gap-1.5 px-4 py-2.5 text-[11px] disabled:opacity-50 cursor-pointer"
          >
            <Scale className="h-3.5 w-3.5" />
            {busyAction === 'rebalance' ? 'BALANCING…' : 'SMART REBALANCE'}
          </button>
          <button
            onClick={() => onRefresh()}
            className="inline-flex items-center justify-center border border-[#303030] px-3 py-2.5 text-white hover:border-[#C6F61E] cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-l border-[#262626]">
        {[
          { label: 'AVG QR WAIT', value: `${kpis?.avgWaitMin ?? 0}m`, sub: `Counter: ${kpis?.avgWalkinWaitMin ?? 0}m` },
          { label: 'CONGESTION RELIEF', value: `-${kpis?.congestionReliefPct ?? 0}%`, sub: 'vs. paper ticket line' },
          { label: 'SCANNED / BOOKED', value: `${kpis?.totalCheckedIn ?? 0}/${kpis?.totalVisitorsBooked ?? 0}`, sub: `${kpis?.totalBookings ?? 0} orders` },
          { label: 'REVENUE (INR)', value: `₹${(kpis?.totalRevenue ?? 0).toLocaleString('en-IN')}`, sub: `Rides: ₹${(kpis?.ridesRevenue ?? 0).toLocaleString('en-IN')}` },
        ].map((item) => (
          <div key={item.label} className="border-r border-b border-[#262626] bg-[#111111] p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7D7D7D]">{item.label}</p>
            <p className="mt-2 font-display text-3xl font-bold text-white">{item.value}</p>
            <p className="mt-1 font-mono text-[11px] text-[#787878]">{item.sub}</p>
          </div>
        ))}
      </div>

      {/* Recommendations */}
      <div className="grid gap-4 md:grid-cols-2">
        {recs.map((rec) => {
          const style =
            rec.severity === 'CRITICAL'
              ? 'border-rose-500/50 bg-rose-500/10 text-rose-100'
              : rec.severity === 'WARNING'
                ? 'border-amber-400/50 bg-amber-400/10 text-amber-100'
                : 'border-[#C6F61E]/40 bg-[#C6F61E]/8 text-[#EBFFB0]';
          return (
            <div key={rec.id} className={`border p-4 flex items-start gap-3 ${style}`}>
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <div className="flex-1 font-mono">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold uppercase">{rec.title}</p>
                  {rec.estimatedSavingsMin > 0 && (
                    <span className="bg-[#0E0E0E] px-2 py-0.5 text-[10px] font-bold">
                      -{rec.estimatedSavingsMin}M
                    </span>
                  )}
                </div>
                <p className="mt-1 text-[11px] opacity-85 leading-relaxed">{rec.description}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 surface-card p-6 space-y-4">
          <div>
            <h2 className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-white">
              WAIT TIME: COUNTER VS. GATEFLOW QR
            </h2>
            <p className="font-mono text-[11px] text-[#777]">Minutes waiting per hourly entry slot</p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="walkinGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F43F5E" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#F43F5E" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="qrGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C6F61E" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#C6F61E" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#232323" />
                <XAxis dataKey="slot" tick={{ fontSize: 11, fill: '#888' }} />
                <YAxis tick={{ fontSize: 11, fill: '#888' }} unit="m" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111111',
                    border: '1px solid #333',
                    color: '#fff',
                    fontSize: '12px',
                    fontFamily: 'JetBrains Mono',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'JetBrains Mono' }} />
                <Area type="monotone" dataKey="walkinWait" name="Counter Line (m)" stroke="#F43F5E" strokeWidth={2} fill="url(#walkinGrad)" />
                <Area type="monotone" dataKey="qrWait" name="GateFlow QR (m)" stroke="#C6F61E" strokeWidth={2.5} fill="url(#qrGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 surface-card p-6 space-y-4">
          <div>
            <h2 className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-white">
              LIVE GATE LOAD (%)
            </h2>
            <p className="font-mono text-[11px] text-[#777]">Bokaro entrance utilization</p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={gates} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#232323" />
                <XAxis dataKey="shortName" tick={{ fontSize: 11, fill: '#888' }} />
                <YAxis tick={{ fontSize: 11, fill: '#888' }} domain={[0, 100]} unit="%" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111111',
                    border: '1px solid #333',
                    color: '#fff',
                    fontSize: '12px',
                    fontFamily: 'JetBrains Mono',
                  }}
                />
                <Bar dataKey="load_pct" name="Load %">
                  {gates.map((entry) => (
                    <Cell
                      key={entry.gate_id}
                      fill={
                        entry.status === 'CONGESTED'
                          ? '#F43F5E'
                          : entry.status === 'BUSY'
                            ? '#FBBF24'
                            : '#C6F61E'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* SQL Explorer */}
      <div className="surface-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center bg-[#C6F61E] text-[#0E0E0E]">
              <Terminal className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold uppercase text-white">LAKEHOUSE SQL EXPLORER</h2>
              <p className="font-mono text-[11px] text-[#777]">Query synced Iceberg / Parquet tables directly</p>
            </div>
          </div>

          {queryResult && (
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase">
              <span className="border border-[#333] px-2 py-1 text-white">{queryResult.rowCount} ROWS</span>
              <span className="border border-[#333] px-2 py-1 text-[#C6F61E]">{queryResult.executionMs} MS</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {presets.map((p) => (
            <button
              key={p.id}
              onClick={() => executeQuery(p.sql, p.id)}
              className={`inline-flex items-center gap-1 border px-3 py-1.5 font-mono text-[11px] uppercase cursor-pointer ${
                queryResult?.queryId === p.id
                  ? 'border-[#C6F61E] bg-[#C6F61E] text-[#0E0E0E] font-bold'
                  : 'border-[#303030] text-[#B8B8B8] hover:border-[#C6F61E]'
              }`}
            >
              {p.label}
              <ArrowUpRight className="h-3 w-3" />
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
              className="w-full border border-[#303030] bg-[#0B0B0B] p-4 font-mono text-xs leading-relaxed text-[#E5E5E5] outline-none focus:border-[#C6F61E] slim-scroll"
            />
            <button
              onClick={() => executeQuery()}
              disabled={runningQuery}
              className="btn-lime inline-flex items-center gap-2 px-4 py-2.5 text-[11px] disabled:opacity-50 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              {runningQuery ? 'EXECUTING…' : 'RUN QUERY'}
            </button>
          </div>

          <div className="lg:col-span-7 overflow-hidden border border-[#2A2A2A] bg-[#0B0B0B]">
            <div className="overflow-x-auto max-h-64 slim-scroll">
              {queryResult && queryResult.rows.length > 0 ? (
                <table className="w-full text-left font-mono text-xs">
                  <thead className="sticky top-0 bg-[#151515] text-[#C6F61E]">
                    <tr>
                      {queryResult.columns.map((col) => (
                        <th key={col} className="px-3.5 py-2.5 text-[10px] uppercase whitespace-nowrap border-b border-[#262626]">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1D1D1D] text-[#E5E5E5]">
                    {queryResult.rows.map((row, idx) => (
                      <tr key={idx} className="hover:bg-[#171717]">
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
                <div className="p-8 text-center font-mono text-xs text-[#666]">
                  Click a preset query to inspect Bokaro lakehouse tables.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

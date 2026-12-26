import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  Cloud,
  Copy,
  Database,
  Download,
  FileCode2,
  GitCommitHorizontal,
  History,
  Layers,
  Play,
  RefreshCw,
  Table2,
  Upload,
  Zap,
} from 'lucide-react';
import { api } from '../api';
import type { ConfigFileEntry, IcebergSnapshot, PipelineStatus, WriterMode } from '../types';

interface PipelinePageProps {
  onSynced: () => Promise<void>;
}

type StudioTab = 'logs' | 's3' | 'snapshots' | 'tables' | 'configs';
const TABLES = ['ticket_bookings', 'gate_entry_scans', 'queue_telemetry', 'historical_footfall'];

export const PipelinePage: React.FC<PipelinePageProps> = ({ onSynced }) => {
  const [status, setStatus] = useState<PipelineStatus | null>(null);
  const [configs, setConfigs] = useState<ConfigFileEntry[]>([]);
  const [activeTab, setActiveTab] = useState<StudioTab>('logs');
  const [syncing, setSyncing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [batchName, setBatchName] = useState('');
  const [batchFormat, setBatchFormat] = useState<'PARQUET' | 'JSON' | 'CSV'>('PARQUET');
  const [batchRows, setBatchRows] = useState(16);
  const [selectedSnap, setSelectedSnap] = useState<IcebergSnapshot | null>(null);
  const [selectedTable, setSelectedTable] = useState('ticket_bookings');
  const [tableRows, setTableRows] = useState<Record<string, unknown>[]>([]);
  const [activeConfigId, setActiveConfigId] = useState('kafka-source');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadAll = async () => {
    const [st, cfg] = await Promise.all([api.getPipelineStatus(), api.getConfigs()]);
    setStatus(st);
    setConfigs(cfg.files);
    if (st.snapshots.length > 0) {
      setSelectedSnap((prev) =>
        prev && st.snapshots.some((s) => s.snapshot_id === prev.snapshot_id)
          ? st.snapshots.find((s) => s.snapshot_id === prev.snapshot_id)!
          : st.snapshots[0]
      );
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    api.getTablePreview(selectedTable).then((res) => setTableRows(res.rows));
  }, [selectedTable, status?.lastSyncAt]);

  const handleSync = async () => {
    setSyncing(true);
    try {
      await api.triggerSync(status?.writerMode);
      await loadAll();
      await onSynced();
    } finally {
      setSyncing(false);
    }
  };

  const handleSwitchWriter = async (mode: WriterMode) => {
    await api.setWriterMode(mode);
    await loadAll();
  };

  const handleUploadS3 = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);
    try {
      await api.uploadS3Batch({
        name: batchName.trim() || undefined,
        rows: batchRows,
        format: batchFormat,
      });
      setBatchName('');
      await loadAll();
      await onSynced();
    } finally {
      setUploading(false);
    }
  };

  const copyConfig = (entry: ConfigFileEntry) => {
    navigator.clipboard.writeText(entry.content);
    setCopiedId(entry.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const activeConfig = configs.find((c) => c.id === activeConfigId) ?? configs[0];
  const unsyncedS3 = status?.s3Files.filter((f) => !f.synced).length ?? 0;

  return (
    <div className="pb-20 space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#5E9E12]">Kafka + S3 → Apache Iceberg &amp; Parquet</p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-[#0D2114]">
            OLake Pipeline Studio
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-full border border-[#DCE6DD] bg-white p-1">
            {(['ICEBERG', 'PARQUET'] as WriterMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => handleSwitchWriter(mode)}
                className={`rounded-full px-3.5 py-1.5 font-mono text-xs font-bold cursor-pointer ${
                  status?.writerMode === mode ? 'bg-[#14532D] text-white' : 'text-[#52695B]'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <button
            onClick={handleSync}
            disabled={syncing}
            className="btn-lime-pill inline-flex items-center gap-2 px-5 py-2.5 text-xs disabled:opacity-60 cursor-pointer"
          >
            <Play className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'Syncing…' : 'Run OLake Sync'}
          </button>

          <button
            onClick={loadAll}
            className="inline-flex items-center justify-center rounded-full border border-[#DCE6DD] bg-white p-2.5 text-[#14532D] hover:bg-[#F2F9EB] cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* DAG Panel */}
      <div className="panel-forest rounded-3xl p-6 grid gap-4 lg:grid-cols-12 items-center shadow-xl">
        <div className="lg:col-span-4 space-y-3">
          <div className="rounded-2xl bg-white/10 border border-white/15 p-4">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="flex items-center gap-2 text-[#A8F542]">
                <Zap className="h-4 w-4" /> Apache Kafka (strict_cdc)
              </span>
              <span className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${(status?.totalLag ?? 0) > 0 ? 'bg-amber-400 text-[#0D2114]' : 'bg-[#86DC1A]/20 text-[#A8F542]'}`}>
                lag: {status?.totalLag ?? 0}
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-3 gap-2 font-mono text-[10px]">
              {['ticket_bookings', 'gate_entry_scans', 'queue_telemetry'].map((t) => (
                <div key={t} className="rounded-xl bg-black/25 px-2.5 py-1.5">
                  <div className="truncate opacity-70">{t.split('_')[0]}</div>
                  <div className="font-bold text-white">#{status?.kafkaOffsets[t] ?? 0}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-white/10 border border-white/15 p-4">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="flex items-center gap-2">
                <Cloud className="h-4 w-4 text-[#A8F542]" /> S3 / MinIO Source
              </span>
              <span className="font-mono text-[10px] text-emerald-200">
                {unsyncedS3 > 0 ? `${unsyncedS3} pending` : 'synced'}
              </span>
            </div>
            <p className="mt-1 font-mono text-[11px] text-emerald-100/75">
              s3://gateflow-raw · {status?.s3Files.length ?? 0} batch file(s)
            </p>
          </div>
        </div>

        <div className="hidden lg:flex lg:col-span-1 justify-center">
          <ArrowRight className="h-6 w-6 text-[#A8F542]" />
        </div>

        <div className="lg:col-span-3 rounded-2xl border border-[#86DC1A]/50 bg-[#86DC1A]/15 p-5 text-center space-y-2">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-[#86DC1A] text-[#0D2615]">
            <Layers className="h-6 w-6" />
          </div>
          <p className="font-display text-base font-extrabold">OLake Go Engine</p>
          <p className="text-[11px] text-emerald-50/85">
            Dedup key <code className="font-mono text-[#A8F542]">booking_id</code> · Partitioned by day
          </p>
        </div>

        <div className="hidden lg:flex lg:col-span-1 justify-center">
          <ArrowRight className="h-6 w-6 text-[#A8F542]" />
        </div>

        <div className="lg:col-span-3 rounded-2xl bg-white/10 border border-white/15 p-5 space-y-2 font-mono text-xs">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 font-bold">
              <Database className="h-4 w-4 text-[#A8F542]" /> {status?.writerMode ?? 'ICEBERG'}
            </span>
            <span className="rounded-full bg-[#86DC1A] px-2 py-0.5 text-[10px] font-bold text-[#0D2615]">
              v{status?.snapshots[0]?.version ?? 0}
            </span>
          </div>
          <div className="flex justify-between text-emerald-100/80">
            <span>Snapshots</span>
            <span className="text-white font-bold">{status?.snapshots.length ?? 0}</span>
          </div>
          <div className="flex justify-between text-emerald-100/80">
            <span>Total Rows</span>
            <span className="text-white font-bold">{status?.snapshots[0]?.total_records ?? 0}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'logs' as StudioTab, label: 'Logs & Kafka', icon: Zap },
          { id: 's3' as StudioTab, label: 'S3 Bucket', icon: Cloud },
          { id: 'snapshots' as StudioTab, label: 'Iceberg Time-Travel', icon: History },
          { id: 'tables' as StudioTab, label: 'Tables & Parquet', icon: Table2 },
          { id: 'configs' as StudioTab, label: 'Production Configs', icon: FileCode2 },
        ].map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold cursor-pointer ${
                active ? 'bg-[#14532D] text-white shadow' : 'border border-[#DCE6DD] bg-white text-[#23432F] hover:bg-[#F2F9EB]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'logs' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6 panel-forest rounded-3xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#A8F542]">OLake Sync Logs</h3>
            <div className="max-h-96 overflow-y-auto slim-scroll space-y-2 font-mono text-[11px]">
              {status?.syncLogs.map((log, i) => (
                <div key={i} className="rounded-xl bg-black/25 px-3 py-2 flex items-start gap-2.5">
                  <span className="shrink-0 text-emerald-200/50">{log.timestamp.slice(11, 19)}</span>
                  <span className={`shrink-0 rounded px-1.5 font-bold text-[10px] ${log.level === 'SUCCESS' ? 'bg-[#86DC1A] text-[#0D2615]' : 'bg-white/15 text-white'}`}>
                    {log.stage}
                  </span>
                  <span className="text-emerald-50/90 leading-relaxed">{log.message}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 card-elevated rounded-3xl p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-[#0D2114]">Kafka Event Stream</h3>
            <div className="max-h-96 overflow-y-auto slim-scroll space-y-2">
              {status?.kafkaEvents.slice(0, 18).map((ev, i) => (
                <div key={i} className="rounded-2xl border border-[#E0EBE1] bg-[#F8FBF6] p-3 font-mono text-[10px] space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#14532D]">{ev.topic}</span>
                    <span className="text-[#647B6B]">p{ev.partition} · #{ev.offset}</span>
                  </div>
                  <pre className="overflow-x-auto text-[#1F3728]">{JSON.stringify(ev.payload)}</pre>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 's3' && (
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          <form onSubmit={handleUploadS3} className="lg:col-span-4 card-elevated rounded-3xl p-6 space-y-4">
            <h3 className="text-sm font-extrabold text-[#0D2114] flex items-center gap-2">
              <Upload className="h-4 w-4 text-[#14532D]" /> Stage S3 Batch File
            </h3>
            <input
              type="text"
              value={batchName}
              onChange={(e) => setBatchName(e.target.value)}
              placeholder="bokaro_sunday_footfall"
              className="w-full rounded-xl border border-[#DCE6DD] bg-[#F8FBF6] px-3 py-2.5 font-mono text-xs outline-none focus:border-[#14532D]"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={batchFormat}
                onChange={(e) => setBatchFormat(e.target.value as 'PARQUET' | 'JSON' | 'CSV')}
                className="rounded-xl border border-[#DCE6DD] bg-[#F8FBF6] px-3 py-2 font-mono text-xs outline-none"
              >
                <option value="PARQUET">PARQUET</option>
                <option value="JSON">JSON</option>
                <option value="CSV">CSV</option>
              </select>
              <input
                type="number"
                min={4}
                max={100}
                value={batchRows}
                onChange={(e) => setBatchRows(Number(e.target.value))}
                className="rounded-xl border border-[#DCE6DD] bg-[#F8FBF6] px-3 py-2 font-mono text-xs outline-none"
              />
            </div>
            <button type="submit" disabled={uploading} className="btn-lime-pill w-full py-2.5 text-xs cursor-pointer">
              {uploading ? 'Uploading…' : 'Upload to S3'}
            </button>
          </form>

          <div className="lg:col-span-8 card-elevated rounded-3xl p-6 space-y-4">
            <h3 className="text-sm font-extrabold text-[#0D2114]">Objects in s3://gateflow-raw</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E6EEE7] text-[#647B6B]">
                    <th className="py-2 pr-3 font-semibold">Key</th>
                    <th className="py-2 pr-3 font-semibold">Format</th>
                    <th className="py-2 pr-3 font-semibold">Rows</th>
                    <th className="py-2 text-right font-semibold">State</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF4EE]">
                  {status?.s3Files.map((f) => (
                    <tr key={f.key}>
                      <td className="py-2.5 pr-3 font-mono text-[11px]">{f.key}</td>
                      <td className="py-2.5 pr-3 font-mono">{f.format}</td>
                      <td className="py-2.5 pr-3 font-mono">{f.rows}</td>
                      <td className="py-2.5 text-right">
                        <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${f.synced ? 'bg-[#DCF7A8] text-[#143D1D]' : 'bg-amber-100 text-amber-800'}`}>
                          {f.synced ? 'SYNCED' : 'PENDING'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'snapshots' && (
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5 card-elevated rounded-3xl p-5 space-y-2.5 max-h-96 overflow-y-auto slim-scroll">
            {status?.snapshots.map((snap) => {
              const active = selectedSnap?.snapshot_id === snap.snapshot_id;
              return (
                <button
                  key={snap.snapshot_id}
                  onClick={() => setSelectedSnap(snap)}
                  className={`w-full rounded-2xl border p-3.5 text-left font-mono cursor-pointer ${
                    active ? 'border-[#14532D] bg-[#F2F9EB]' : 'border-[#DCE6DD] bg-white hover:border-[#86DC1A]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-bold text-[#0D2114]">
                      <GitCommitHorizontal className="h-3.5 w-3.5 text-[#14532D]" /> v{snap.version}
                    </span>
                    <span className="rounded-full bg-[#14532D] px-2 py-0.5 text-[10px] text-white">{snap.writer_mode}</span>
                  </div>
                  <p className="mt-1 text-[10px] text-[#5A7061] truncate">{snap.snapshot_id}</p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 card-elevated rounded-3xl p-6 space-y-4 font-mono">
            {selectedSnap && (
              <>
                <div className="border-b border-[#E6EEE7] pb-3">
                  <p className="text-xs font-bold text-[#5E9E12]">Snapshot v{selectedSnap.version}</p>
                  <h3 className="text-sm font-bold text-[#0D2114] mt-0.5">{selectedSnap.snapshot_id}</h3>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {Object.entries(selectedSnap.summary).map(([tbl, count]) => (
                    <div key={tbl} className="rounded-xl bg-[#F2F9EB] p-3">
                      <p className="text-[10px] text-[#52695B] truncate">{tbl}</p>
                      <p className="mt-1 text-lg font-bold text-[#0D2114]">{count}</p>
                    </div>
                  ))}
                </div>
                <code className="block rounded-xl bg-[#0F2B1A] px-3.5 py-2 text-[11px] text-[#A8F542] break-all">
                  {selectedSnap.metadata_path}
                </code>
                <div className="space-y-1.5">
                  {selectedSnap.parquet_files.map((pf) => (
                    <code key={pf} className="block rounded-xl border border-[#DCE6DD] bg-[#F8FBF6] px-3 py-1.5 text-[10px] text-[#1F3728] break-all">
                      {pf}
                    </code>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {activeTab === 'tables' && (
        <div className="card-elevated rounded-3xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {TABLES.map((tbl) => (
                <button
                  key={tbl}
                  onClick={() => setSelectedTable(tbl)}
                  className={`rounded-full px-3.5 py-1.5 font-mono text-xs font-bold cursor-pointer ${
                    selectedTable === tbl ? 'bg-[#14532D] text-white' : 'bg-[#EFF5EF] text-[#23432F]'
                  }`}
                >
                  {tbl} ({status?.tableCounts[tbl] ?? 0})
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              {(['parquet', 'csv', 'json'] as const).map((fmt) => (
                <a
                  key={fmt}
                  href={`/api/pipeline/export/${encodeURIComponent(selectedTable)}?format=${fmt}`}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold ${
                    fmt === 'parquet' ? 'btn-lime-pill' : 'rounded-full border border-[#DCE6DD] bg-white text-[#14532D] hover:bg-[#F2F9EB]'
                  }`}
                >
                  <Download className="h-3.5 w-3.5" /> .{fmt}
                </a>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#E0EBE1]">
            {tableRows.length > 0 && (
              <table className="w-full text-left font-mono text-[11px]">
                <thead className="bg-[#F2F9EB] text-[#14532D]">
                  <tr>
                    {Object.keys(tableRows[0]).slice(0, 9).map((col) => (
                      <th key={col} className="px-3 py-2.5 whitespace-nowrap border-b border-[#DCE6DD]">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF4EE]">
                  {tableRows.slice(0, 15).map((r, i) => (
                    <tr key={i} className="hover:bg-[#F8FBF6]">
                      {Object.keys(tableRows[0]).slice(0, 9).map((col) => (
                        <td key={col} className="px-3 py-2 whitespace-nowrap text-[#1F3728]">
                          {Array.isArray(r[col]) ? (r[col] as unknown[]).join(', ') : String(r[col] ?? '')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {activeTab === 'configs' && (
        <div className="grid gap-5 lg:grid-cols-12 items-start">
          <div className="lg:col-span-4 space-y-2">
            {configs.map((c) => {
              const active = c.id === activeConfigId;
              return (
                <button
                  key={c.id}
                  onClick={() => setActiveConfigId(c.id)}
                  className={`w-full rounded-2xl border p-3.5 text-left font-mono cursor-pointer ${
                    active ? 'border-[#14532D] bg-[#F2F9EB]' : 'border-[#DCE6DD] bg-white hover:border-[#86DC1A]'
                  }`}
                >
                  <p className="text-xs font-bold text-[#0D2114] truncate">{c.label}</p>
                  <p className="text-[10px] text-[#5A7061] mt-1">{c.description}</p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 panel-forest rounded-3xl p-5 space-y-3">
            {activeConfig && (
              <>
                <div className="flex items-center justify-between border-b border-white/15 pb-3">
                  <code className="font-mono text-xs font-bold text-[#A8F542]">{activeConfig.label}</code>
                  <button
                    onClick={() => copyConfig(activeConfig)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/25 cursor-pointer"
                  >
                    {copiedId === activeConfig.id ? <Check className="h-3.5 w-3.5 text-[#A8F542]" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedId === activeConfig.id ? 'Copied!' : 'Copy'}
                  </button>
                </div>
                <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-emerald-50 slim-scroll max-h-96">
                  {activeConfig.content}
                </pre>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

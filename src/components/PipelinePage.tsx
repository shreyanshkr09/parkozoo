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
    <div className="pb-16 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-700">
            Data Engineering Workbench
          </p>
          <h1 className="font-display text-4xl text-[#111E17]">OLake Pipeline Studio</h1>
          <p className="text-xs text-[#5A6E62] mt-1">
            Ingest live Kafka topics &amp; S3 Parquet batches into real columnar Parquet files and Apache Iceberg v2 metadata on disk.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Writer Mode Toggle */}
          <div className="inline-flex rounded-xl border border-[#DCE4DC] bg-white p-1">
            {(['ICEBERG', 'PARQUET'] as WriterMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => handleSwitchWriter(mode)}
                className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition-colors cursor-pointer ${
                  status?.writerMode === mode
                    ? 'bg-[#111E17] text-white'
                    : 'text-[#52655A] hover:text-[#111E17]'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <button
            onClick={handleSync}
            disabled={syncing}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0E7C4F] px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-emerald-900/20 hover:bg-[#0B6640] disabled:opacity-60 cursor-pointer"
          >
            <Play className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'Syncing via OLake…' : 'Run OLake Sync'}
          </button>
          <button
            onClick={loadAll}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE4DC] bg-white px-3 py-2.5 text-xs font-medium text-[#2E3F35] hover:bg-[#F1F5F1] cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Visual DAG Flow */}
      <div className="surface-dark rounded-3xl p-6 text-white">
        <div className="grid gap-4 lg:grid-cols-12 items-center">
          {/* Sources */}
          <div className="lg:col-span-4 space-y-3">
            <div className="rounded-2xl border border-emerald-400/25 bg-[#08120D] p-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                  <Zap className="h-4 w-4" /> Apache Kafka (strict_cdc)
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                    (status?.totalLag ?? 0) > 0
                      ? 'bg-amber-400/20 text-amber-300'
                      : 'bg-emerald-400/15 text-emerald-300'
                  }`}
                >
                  lag: {status?.totalLag ?? 0}
                </span>
              </div>
              <div className="mt-2.5 grid grid-cols-3 gap-1.5 font-mono text-[10px] text-emerald-100/75">
                {['ticket_bookings', 'gate_entry_scans', 'queue_telemetry'].map((t) => (
                  <div key={t} className="rounded-lg bg-white/5 px-2 py-1.5">
                    <div className="truncate opacity-70">{t.split('_')[0]}</div>
                    <div className="font-semibold text-white">#{status?.kafkaOffsets[t] ?? 0}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-sky-400/25 bg-[#08120D] p-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-semibold text-sky-300">
                  <Cloud className="h-4 w-4" /> S3 / MinIO Source
                </span>
                <span className="rounded-full bg-sky-400/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-sky-200">
                  {unsyncedS3 > 0 ? `${unsyncedS3} pending` : 'synced'}
                </span>
              </div>
              <p className="mt-1.5 font-mono text-[11px] text-emerald-100/70">
                s3://gateflow-raw/incoming/ · {status?.s3Files.length ?? 0} batch file(s)
              </p>
            </div>
          </div>

          {/* Arrow */}
          <div className="hidden lg:flex lg:col-span-1 justify-center">
            <ArrowRight className="h-6 w-6 text-emerald-400/80" />
          </div>

          {/* OLake Engine */}
          <div className="lg:col-span-3 rounded-2xl border border-emerald-400/40 bg-emerald-500/10 p-5 text-center space-y-2">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-400 text-[#0C1812]">
              <Layers className="h-6 w-6" />
            </div>
            <p className="text-sm font-bold text-white">OLake Go Engine</p>
            <p className="text-[11px] text-emerald-100/75 leading-relaxed">
              Parallel partition sync · JSON normalization · Upsert dedup (<code className="font-mono text-emerald-300">booking_id</code>)
            </p>
            <p className="pt-1 font-mono text-[10px] text-emerald-300">
              Last sync: {status?.lastSyncAt ? status.lastSyncAt.slice(11, 19) + ' UTC' : 'pending'}
            </p>
          </div>

          {/* Arrow */}
          <div className="hidden lg:flex lg:col-span-1 justify-center">
            <ArrowRight className="h-6 w-6 text-emerald-400/80" />
          </div>

          {/* Destination */}
          <div className="lg:col-span-3 rounded-2xl border border-teal-400/30 bg-[#08120D] p-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-semibold text-teal-300">
                <Database className="h-4 w-4" />
                {status?.writerMode === 'ICEBERG' ? 'Apache Iceberg' : 'Parquet Writer'}
              </span>
              <span className="rounded bg-teal-400/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-teal-200">
                v{status?.snapshots[0]?.version ?? 0}
              </span>
            </div>
            <div className="space-y-1 font-mono text-[11px] text-emerald-100/80">
              <div className="flex justify-between">
                <span>Snapshots</span>
                <span className="text-white font-semibold">{status?.snapshots.length ?? 0}</span>
              </div>
              <div className="flex justify-between">
                <span>Total Rows</span>
                <span className="text-white font-semibold">{status?.snapshots[0]?.total_records ?? 0}</span>
              </div>
              <div className="flex justify-between">
                <span>Format</span>
                <span className="text-emerald-300">Columnar Parquet</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Workbench Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#DCE4DC] pb-3">
        {[
          { id: 'logs' as StudioTab, label: 'Sync Logs & Kafka', icon: Zap },
          { id: 's3' as StudioTab, label: 'S3 Batch Bucket', icon: Cloud },
          { id: 'snapshots' as StudioTab, label: 'Iceberg Time-Travel', icon: History },
          { id: 'tables' as StudioTab, label: 'Tables & Parquet Export', icon: Table2 },
          { id: 'configs' as StudioTab, label: 'Production Configs', icon: FileCode2 },
        ].map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#111E17] text-white'
                  : 'border border-[#DCE4DC] bg-white text-[#42544A] hover:bg-[#EDF2EE]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'logs' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6 surface-dark rounded-3xl p-5 text-white space-y-3">
            <h3 className="text-sm font-semibold text-emerald-300">OLake Sync Execution Logs</h3>
            <div className="max-h-96 overflow-y-auto slim-scroll space-y-2 font-mono text-[11px]">
              {status?.syncLogs.map((log, i) => (
                <div key={i} className="rounded-xl bg-white/5 px-3 py-2 flex items-start gap-2.5">
                  <span className="shrink-0 text-emerald-100/45">{log.timestamp.slice(11, 19)}</span>
                  <span
                    className={`shrink-0 rounded px-1.5 py-0.2 font-semibold ${
                      log.level === 'SUCCESS'
                        ? 'bg-emerald-400/20 text-emerald-300'
                        : log.level === 'WARN'
                          ? 'bg-amber-400/20 text-amber-300'
                          : 'bg-sky-400/20 text-sky-300'
                    }`}
                  >
                    {log.stage}
                  </span>
                  <span className="text-emerald-50/90 leading-relaxed">{log.message}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 surface-card rounded-3xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#111E17]">Recent Kafka Event Stream</h3>
            <div className="max-h-96 overflow-y-auto slim-scroll space-y-2">
              {status?.kafkaEvents.slice(0, 18).map((ev, i) => (
                <div key={i} className="rounded-xl border border-[#E4EBE4] bg-[#F9FBF9] p-3 text-xs space-y-1">
                  <div className="flex items-center justify-between font-mono">
                    <span className="font-semibold text-emerald-800">{ev.topic}</span>
                    <span className="text-[11px] text-[#64786C]">
                      p{ev.partition} · offset #{ev.offset}
                    </span>
                  </div>
                  <pre className="overflow-x-auto font-mono text-[10px] text-[#2E3F35]">
                    {JSON.stringify(ev.payload)}
                  </pre>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 's3' && (
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          <form onSubmit={handleUploadS3} className="lg:col-span-4 surface-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Upload className="h-4 w-4 text-emerald-700" />
              <h3 className="text-sm font-semibold text-[#111E17]">Stage New S3 Batch File</h3>
            </div>
            <p className="text-xs text-[#5A6E62]">
              Adds a historical footfall batch into <code className="font-mono">s3://gateflow-raw/incoming/</code> ready for the next OLake sync.
            </p>
            <div>
              <label className="block text-xs font-medium text-[#4A5E52] mb-1">Batch File Prefix</label>
              <input
                type="text"
                value={batchName}
                onChange={(e) => setBatchName(e.target.value)}
                placeholder="holiday_footfall_dec"
                className="w-full rounded-xl border border-[#DCE4DC] bg-[#F9FBF9] px-3 py-2 text-xs font-mono outline-none focus:border-emerald-600"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#4A5E52] mb-1">Format</label>
                <select
                  value={batchFormat}
                  onChange={(e) => setBatchFormat(e.target.value as 'PARQUET' | 'JSON' | 'CSV')}
                  className="w-full rounded-xl border border-[#DCE4DC] bg-[#F9FBF9] px-3 py-2 text-xs font-mono outline-none"
                >
                  <option value="PARQUET">PARQUET</option>
                  <option value="JSON">JSON</option>
                  <option value="CSV">CSV</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A5E52] mb-1">Rows</label>
                <input
                  type="number"
                  min={4}
                  max={100}
                  value={batchRows}
                  onChange={(e) => setBatchRows(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#DCE4DC] bg-[#F9FBF9] px-3 py-2 text-xs font-mono outline-none"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={uploading}
              className="w-full rounded-xl bg-[#111E17] py-2.5 text-xs font-semibold text-white hover:bg-[#0E7C4F] cursor-pointer"
            >
              {uploading ? 'Uploading…' : 'Stage Batch in S3 Bucket'}
            </button>
          </form>

          <div className="lg:col-span-8 surface-card rounded-3xl p-6 space-y-4">
            <h3 className="text-sm font-semibold text-[#111E17]">Objects in s3://gateflow-raw</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E6EDE6] text-[#64786C]">
                    <th className="py-2 pr-3 font-medium">Object Key</th>
                    <th className="py-2 pr-3 font-medium">Format</th>
                    <th className="py-2 pr-3 font-medium">Rows</th>
                    <th className="py-2 pr-3 font-medium">Size</th>
                    <th className="py-2 font-medium text-right">Sync State</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2EE]">
                  {status?.s3Files.map((f) => (
                    <tr key={f.key} className="hover:bg-[#F9FBF9]">
                      <td className="py-2.5 pr-3 font-mono text-[11px] text-[#111E17]">{f.key}</td>
                      <td className="py-2.5 pr-3 font-mono">{f.format}</td>
                      <td className="py-2.5 pr-3 font-mono">{f.rows}</td>
                      <td className="py-2.5 pr-3 font-mono text-[#64786C]">{(f.sizeBytes / 1024).toFixed(1)} KB</td>
                      <td className="py-2.5 text-right">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            f.synced ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}
                        >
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
          <div className="lg:col-span-5 surface-card rounded-3xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#111E17]">Snapshot History (Time-Travel)</h3>
            <div className="space-y-2 max-h-96 overflow-y-auto slim-scroll">
              {status?.snapshots.map((snap) => {
                const active = selectedSnap?.snapshot_id === snap.snapshot_id;
                return (
                  <button
                    key={snap.snapshot_id}
                    onClick={() => setSelectedSnap(snap)}
                    className={`w-full rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                      active ? 'border-emerald-600 bg-emerald-50/70' : 'border-[#E2E8E2] bg-white hover:border-emerald-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#111E17]">
                        <GitCommitHorizontal className="h-3.5 w-3.5 text-emerald-700" />
                        v{snap.version}
                      </span>
                      <span className="rounded bg-[#111E17] px-1.5 py-0.5 font-mono text-[10px] text-white">
                        {snap.writer_mode}
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-[10px] text-[#64786C] truncate">{snap.snapshot_id}</p>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#4A5E52]">
                      <span>+{snap.records_added} added · {snap.total_records} total</span>
                      <span className="font-mono">{snap.sync_duration_ms}ms</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7 surface-card rounded-3xl p-6 space-y-4">
            {selectedSnap ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6EDE6] pb-3">
                  <div>
                    <p className="font-mono text-xs text-emerald-700 font-semibold">Snapshot v{selectedSnap.version}</p>
                    <h3 className="font-mono text-sm font-bold text-[#111E17]">{selectedSnap.snapshot_id}</h3>
                  </div>
                  <span className="font-mono text-xs text-[#64786C]">{selectedSnap.committed_at}</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {Object.entries(selectedSnap.summary).map(([tbl, count]) => (
                    <div key={tbl} className="rounded-xl bg-[#F4F7F4] p-3">
                      <p className="text-[10px] font-mono text-[#5A6E62] truncate">{tbl}</p>
                      <p className="mt-1 font-mono text-lg font-bold text-[#111E17]">{count}</p>
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#111E17]">Metadata File</p>
                  <code className="block rounded-xl bg-[#0C1812] px-3.5 py-2 font-mono text-[11px] text-emerald-300 break-all">
                    {selectedSnap.metadata_path}
                  </code>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#111E17]">Materialized Parquet Partition Files</p>
                  <div className="space-y-1.5">
                    {selectedSnap.parquet_files.map((pf) => (
                      <code key={pf} className="block rounded-lg border border-[#E2E8E2] bg-[#F9FBF9] px-3 py-1.5 font-mono text-[11px] text-[#2E3F35] break-all">
                        {pf}
                      </code>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <p className="text-sm text-[#5A6E62]">Run an OLake sync to create your first Iceberg snapshot.</p>
            )}
          </div>
        </div>
      )}

      {activeTab === 'tables' && (
        <div className="surface-card rounded-3xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {TABLES.map((tbl) => (
                <button
                  key={tbl}
                  onClick={() => setSelectedTable(tbl)}
                  className={`rounded-xl px-3 py-1.5 font-mono text-xs font-semibold transition-colors cursor-pointer ${
                    selectedTable === tbl
                      ? 'bg-emerald-700 text-white'
                      : 'bg-[#F1F5F1] text-[#35493E] hover:bg-emerald-100'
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
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                    fmt === 'parquet'
                      ? 'bg-[#111E17] text-white hover:bg-[#0E7C4F]'
                      : 'border border-[#DCE4DC] bg-white text-[#2E3F35] hover:bg-[#F1F5F1]'
                  }`}
                >
                  <Download className="h-3.5 w-3.5" /> .{fmt}
                </a>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#E4EBE4]">
            {tableRows.length > 0 ? (
              <table className="w-full text-left font-mono text-[11px]">
                <thead className="bg-[#F2F6F2] text-[#3B5144]">
                  <tr>
                    {Object.keys(tableRows[0]).slice(0, 9).map((col) => (
                      <th key={col} className="px-3 py-2.5 font-semibold whitespace-nowrap border-b border-[#E2E8E2]">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2EE]">
                  {tableRows.slice(0, 15).map((r, i) => (
                    <tr key={i} className="hover:bg-[#F9FBF9]">
                      {Object.keys(tableRows[0]).slice(0, 9).map((col) => (
                        <td key={col} className="px-3 py-2 whitespace-nowrap text-[#1F3127]">
                          {String(r[col] ?? '')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="p-8 text-center text-xs text-[#64786C]">No rows in table.</div>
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
                  className={`w-full rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                    active ? 'border-emerald-600 bg-emerald-50/70' : 'border-[#DCE4DC] bg-white hover:border-emerald-300'
                  }`}
                >
                  <p className="font-mono text-xs font-bold text-[#111E17] truncate">{c.label}</p>
                  <p className="text-[11px] text-[#5A6E62] mt-0.5">{c.description}</p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 surface-dark rounded-3xl p-5 text-white space-y-3">
            {activeConfig && (
              <>
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <code className="font-mono text-xs font-semibold text-emerald-300">{activeConfig.label}</code>
                  <button
                    onClick={() => copyConfig(activeConfig)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20 cursor-pointer"
                  >
                    {copiedId === activeConfig.id ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedId === activeConfig.id ? 'Copied!' : 'Copy'}
                  </button>
                </div>
                <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-emerald-50/90 slim-scroll max-h-96">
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

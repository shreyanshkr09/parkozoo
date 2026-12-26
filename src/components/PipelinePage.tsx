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
    <div className="py-8 pb-20 space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between border-b border-[#262626] pb-6">
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#9A9A9A]">
            <span className="h-1.5 w-1.5 bg-[#C6F61E]" />
            <span>KAFKA + S3 → APACHE ICEBERG &amp; PARQUET</span>
          </div>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-white">
            OLAKE PIPELINE STUDIO
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex border border-[#303030] bg-[#141414]">
            {(['ICEBERG', 'PARQUET'] as WriterMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => handleSwitchWriter(mode)}
                className={`px-3.5 py-2 font-mono text-[11px] font-bold uppercase cursor-pointer ${
                  status?.writerMode === mode ? 'bg-white text-[#0E0E0E]' : 'text-[#888] hover:text-white'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <button
            onClick={handleSync}
            disabled={syncing}
            className="btn-lime inline-flex items-center gap-2 px-4 py-2.5 text-[11px] disabled:opacity-60 cursor-pointer"
          >
            <Play className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'SYNCING…' : 'RUN OLAKE SYNC'}
          </button>

          <button
            onClick={loadAll}
            className="inline-flex items-center justify-center border border-[#303030] px-3 py-2.5 text-white hover:border-[#C6F61E] cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* DAG Visualizer */}
      <div className="surface-card p-6 grid gap-4 lg:grid-cols-12 items-center">
        <div className="lg:col-span-4 space-y-3">
          <div className="border border-[#2C2C2C] bg-[#0E0E0E] p-4">
            <div className="flex items-center justify-between font-mono text-xs">
              <span className="flex items-center gap-2 font-bold text-[#C6F61E]">
                <Zap className="h-4 w-4" /> KAFKA (strict_cdc)
              </span>
              <span
                className={`px-2 py-0.5 text-[10px] font-bold ${
                  (status?.totalLag ?? 0) > 0 ? 'bg-amber-400 text-[#0E0E0E]' : 'bg-[#222] text-[#C6F61E]'
                }`}
              >
                LAG: {status?.totalLag ?? 0}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-[10px]">
              {['ticket_bookings', 'gate_entry_scans', 'queue_telemetry'].map((t) => (
                <div key={t} className="border border-[#222] bg-[#141414] px-2 py-1.5">
                  <div className="truncate text-[#777]">{t.split('_')[0]}</div>
                  <div className="font-bold text-white">#{status?.kafkaOffsets[t] ?? 0}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="border border-[#2C2C2C] bg-[#0E0E0E] p-4">
            <div className="flex items-center justify-between font-mono text-xs">
              <span className="flex items-center gap-2 font-bold text-white">
                <Cloud className="h-4 w-4 text-[#C6F61E]" /> S3 / MINIO
              </span>
              <span className="text-[10px] text-[#9A9A9A]">
                {unsyncedS3 > 0 ? `${unsyncedS3} PENDING` : 'SYNCED'}
              </span>
            </div>
            <p className="mt-1.5 font-mono text-[11px] text-[#777]">
              s3://gateflow-raw · {status?.s3Files.length ?? 0} batch file(s)
            </p>
          </div>
        </div>

        <div className="hidden lg:flex lg:col-span-1 justify-center">
          <ArrowRight className="h-5 w-5 text-[#C6F61E]" />
        </div>

        <div className="lg:col-span-3 border border-[#C6F61E] bg-[#C6F61E]/8 p-5 text-center space-y-2">
          <div className="mx-auto flex h-10 w-10 items-center justify-center bg-[#C6F61E] text-[#0E0E0E]">
            <Layers className="h-5 w-5" />
          </div>
          <p className="font-display text-lg font-bold uppercase text-white">OLake Go Engine</p>
          <p className="font-mono text-[10px] text-[#B8B8B8] leading-relaxed">
            Dedup key <code className="text-[#C6F61E]">booking_id</code> · Partitioned by day
          </p>
        </div>

        <div className="hidden lg:flex lg:col-span-1 justify-center">
          <ArrowRight className="h-5 w-5 text-[#C6F61E]" />
        </div>

        <div className="lg:col-span-3 border border-[#2C2C2C] bg-[#0E0E0E] p-5 space-y-2.5 font-mono text-xs">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 font-bold text-white">
              <Database className="h-4 w-4 text-[#C6F61E]" /> {status?.writerMode ?? 'ICEBERG'}
            </span>
            <span className="bg-[#C6F61E] px-1.5 py-0.5 text-[10px] font-bold text-[#0E0E0E]">
              V{status?.snapshots[0]?.version ?? 0}
            </span>
          </div>
          <div className="flex justify-between text-[#888]">
            <span>Snapshots</span>
            <span className="text-white font-bold">{status?.snapshots.length ?? 0}</span>
          </div>
          <div className="flex justify-between text-[#888]">
            <span>Total Rows</span>
            <span className="text-white font-bold">{status?.snapshots[0]?.total_records ?? 0}</span>
          </div>
          <div className="flex justify-between text-[#888]">
            <span>Format</span>
            <span className="text-[#C6F61E]">PARQUET</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#262626] pb-3">
        {[
          { id: 'logs' as StudioTab, label: 'LOGS & KAFKA', icon: Zap },
          { id: 's3' as StudioTab, label: 'S3 BUCKET', icon: Cloud },
          { id: 'snapshots' as StudioTab, label: 'TIME-TRAVEL', icon: History },
          { id: 'tables' as StudioTab, label: 'TABLES & PARQUET', icon: Table2 },
          { id: 'configs' as StudioTab, label: 'CONFIGS', icon: FileCode2 },
        ].map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-1.5 border px-3.5 py-2 font-mono text-[11px] font-bold uppercase cursor-pointer ${
                active
                  ? 'border-[#C6F61E] bg-[#C6F61E] text-[#0E0E0E]'
                  : 'border-[#2E2E2E] text-[#A3A3A3] hover:border-[#555] hover:text-white'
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
          <div className="lg:col-span-6 surface-card p-5 space-y-3">
            <h3 className="font-mono text-xs font-bold uppercase text-[#C6F61E]">OLAKE SYNC LOGS</h3>
            <div className="max-h-96 overflow-y-auto slim-scroll space-y-2 font-mono text-[11px]">
              {status?.syncLogs.map((log, i) => (
                <div key={i} className="border border-[#222] bg-[#0E0E0E] px-3 py-2 flex items-start gap-2.5">
                  <span className="shrink-0 text-[#666]">{log.timestamp.slice(11, 19)}</span>
                  <span
                    className={`shrink-0 px-1.5 py-0.2 font-bold text-[10px] ${
                      log.level === 'SUCCESS' ? 'bg-[#C6F61E] text-[#0E0E0E]' : 'bg-[#262626] text-white'
                    }`}
                  >
                    {log.stage}
                  </span>
                  <span className="text-[#D4D4D4] leading-relaxed">{log.message}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 surface-card p-5 space-y-3">
            <h3 className="font-mono text-xs font-bold uppercase text-white">KAFKA EVENT STREAM</h3>
            <div className="max-h-96 overflow-y-auto slim-scroll space-y-2">
              {status?.kafkaEvents.slice(0, 18).map((ev, i) => (
                <div key={i} className="border border-[#222] bg-[#0E0E0E] p-3 font-mono text-[10px] space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#C6F61E]">{ev.topic}</span>
                    <span className="text-[#777]">p{ev.partition} · #{ev.offset}</span>
                  </div>
                  <pre className="overflow-x-auto text-[#CFCFCF]">{JSON.stringify(ev.payload)}</pre>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 's3' && (
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          <form onSubmit={handleUploadS3} className="lg:col-span-4 surface-card p-6 space-y-4">
            <h3 className="font-mono text-xs font-bold uppercase text-white flex items-center gap-2">
              <Upload className="h-4 w-4 text-[#C6F61E]" /> STAGE S3 BATCH FILE
            </h3>
            <input
              type="text"
              value={batchName}
              onChange={(e) => setBatchName(e.target.value)}
              placeholder="bokaro_sunday_footfall"
              className="w-full border border-[#303030] bg-[#0E0E0E] px-3 py-2.5 font-mono text-xs text-white outline-none focus:border-[#C6F61E]"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={batchFormat}
                onChange={(e) => setBatchFormat(e.target.value as 'PARQUET' | 'JSON' | 'CSV')}
                className="border border-[#303030] bg-[#0E0E0E] px-3 py-2 font-mono text-xs text-white outline-none"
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
                className="border border-[#303030] bg-[#0E0E0E] px-3 py-2 font-mono text-xs text-white outline-none"
              />
            </div>
            <button type="submit" disabled={uploading} className="btn-lime w-full py-2.5 text-xs cursor-pointer">
              {uploading ? 'UPLOADING…' : 'UPLOAD TO S3'}
            </button>
          </form>

          <div className="lg:col-span-8 surface-card p-6 space-y-4">
            <h3 className="font-mono text-xs font-bold uppercase text-white">OBJECTS IN S3://GATEFLOW-RAW</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-xs">
                <thead>
                  <tr className="border-b border-[#262626] text-[10px] uppercase text-[#777]">
                    <th className="py-2 pr-3">KEY</th>
                    <th className="py-2 pr-3">FMT</th>
                    <th className="py-2 pr-3">ROWS</th>
                    <th className="py-2 text-right">STATE</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1D1D1D]">
                  {status?.s3Files.map((f) => (
                    <tr key={f.key}>
                      <td className="py-2.5 pr-3 text-white">{f.key}</td>
                      <td className="py-2.5 pr-3 text-[#999]">{f.format}</td>
                      <td className="py-2.5 pr-3 text-[#999]">{f.rows}</td>
                      <td className="py-2.5 text-right">
                        <span
                          className={`px-1.5 py-0.5 text-[10px] font-bold ${
                            f.synced ? 'bg-[#C6F61E] text-[#0E0E0E]' : 'bg-amber-400 text-[#0E0E0E]'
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
          <div className="lg:col-span-5 surface-card p-5 space-y-2.5 max-h-96 overflow-y-auto slim-scroll">
            {status?.snapshots.map((snap) => {
              const active = selectedSnap?.snapshot_id === snap.snapshot_id;
              return (
                <button
                  key={snap.snapshot_id}
                  onClick={() => setSelectedSnap(snap)}
                  className={`w-full border p-3.5 text-left font-mono cursor-pointer ${
                    active ? 'border-[#C6F61E] bg-[#C6F61E]/8' : 'border-[#262626] bg-[#0E0E0E] hover:border-[#444]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-bold text-white">
                      <GitCommitHorizontal className="h-3.5 w-3.5 text-[#C6F61E]" /> V{snap.version}
                    </span>
                    <span className="bg-[#222] px-1.5 py-0.5 text-[10px] text-[#C6F61E]">{snap.writer_mode}</span>
                  </div>
                  <p className="mt-1 text-[10px] text-[#777] truncate">{snap.snapshot_id}</p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 surface-card p-6 space-y-4 font-mono">
            {selectedSnap && (
              <>
                <div className="border-b border-[#262626] pb-3">
                  <p className="text-[11px] text-[#C6F61E]">SNAPSHOT V{selectedSnap.version}</p>
                  <h3 className="text-sm font-bold text-white mt-0.5">{selectedSnap.snapshot_id}</h3>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {Object.entries(selectedSnap.summary).map(([tbl, count]) => (
                    <div key={tbl} className="border border-[#262626] bg-[#0E0E0E] p-3">
                      <p className="text-[10px] text-[#777] truncate">{tbl}</p>
                      <p className="mt-1 text-lg font-bold text-white">{count}</p>
                    </div>
                  ))}
                </div>
                <code className="block border border-[#2C2C2C] bg-[#0B0B0B] px-3 py-2 text-[11px] text-[#C6F61E] break-all">
                  {selectedSnap.metadata_path}
                </code>
                <div className="space-y-1.5">
                  {selectedSnap.parquet_files.map((pf) => (
                    <code key={pf} className="block border border-[#222] bg-[#0E0E0E] px-3 py-1.5 text-[10px] text-[#D4D4D4] break-all">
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
        <div className="surface-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {TABLES.map((tbl) => (
                <button
                  key={tbl}
                  onClick={() => setSelectedTable(tbl)}
                  className={`border px-3 py-1.5 font-mono text-[11px] font-bold uppercase cursor-pointer ${
                    selectedTable === tbl
                      ? 'border-[#C6F61E] bg-[#C6F61E] text-[#0E0E0E]'
                      : 'border-[#303030] text-[#9A9A9A] hover:text-white'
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
                  className={`inline-flex items-center gap-1.5 px-3 py-2 font-mono text-[11px] font-bold uppercase ${
                    fmt === 'parquet' ? 'btn-lime' : 'border border-[#303030] text-white hover:border-[#C6F61E]'
                  }`}
                >
                  <Download className="h-3.5 w-3.5" /> .{fmt}
                </a>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto border border-[#262626] bg-[#0B0B0B]">
            {tableRows.length > 0 && (
              <table className="w-full text-left font-mono text-[11px]">
                <thead className="bg-[#151515] text-[#C6F61E]">
                  <tr>
                    {Object.keys(tableRows[0]).slice(0, 9).map((col) => (
                      <th key={col} className="px-3 py-2.5 uppercase whitespace-nowrap border-b border-[#262626]">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1D1D1D] text-[#E5E5E5]">
                  {tableRows.slice(0, 15).map((r, i) => (
                    <tr key={i} className="hover:bg-[#161616]">
                      {Object.keys(tableRows[0]).slice(0, 9).map((col) => (
                        <td key={col} className="px-3 py-2 whitespace-nowrap">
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
                  className={`w-full border p-3.5 text-left font-mono cursor-pointer ${
                    active ? 'border-[#C6F61E] bg-[#C6F61E]/8' : 'border-[#262626] bg-[#111111] hover:border-[#444]'
                  }`}
                >
                  <p className="text-xs font-bold text-white truncate">{c.label}</p>
                  <p className="text-[10px] text-[#777] mt-1">{c.description}</p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 surface-card p-5 space-y-3">
            {activeConfig && (
              <>
                <div className="flex items-center justify-between border-b border-[#262626] pb-3">
                  <code className="font-mono text-xs font-bold text-[#C6F61E]">{activeConfig.label}</code>
                  <button
                    onClick={() => copyConfig(activeConfig)}
                    className="inline-flex items-center gap-1.5 border border-[#333] px-3 py-1.5 font-mono text-[11px] uppercase text-white hover:border-[#C6F61E] cursor-pointer"
                  >
                    {copiedId === activeConfig.id ? <Check className="h-3.5 w-3.5 text-[#C6F61E]" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedId === activeConfig.id ? 'COPIED' : 'COPY'}
                  </button>
                </div>
                <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-[#E5E5E5] slim-scroll max-h-96">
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

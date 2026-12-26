import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  QrCode,
  RefreshCw,
  ScanLine,
  ShieldX,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { api } from '../api';
import type { BookingRecord, GateId, GateInfo, GateScanRecord } from '../types';

interface GateScannerPageProps {
  gates: GateInfo[];
  onScanned: () => void;
}

function playBeep(ok: boolean) {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = ok ? 'sine' : 'sawtooth';
    osc.frequency.value = ok ? 880 : 220;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + (ok ? 0.14 : 0.28));
  } catch {
    // Ignore audio context blocks
  }
}

export const GateScannerPage: React.FC<GateScannerPageProps> = ({ gates, onScanned }) => {
  const [selectedGate, setSelectedGate] = useState<GateId>('east-express');
  const [code, setCode] = useState('');
  const [soundOn, setSoundOn] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [scans, setScans] = useState<GateScanRecord[]>([]);
  const [lastResult, setLastResult] = useState<{
    scan: GateScanRecord;
    booking: BookingRecord | null;
    message: string;
  } | null>(null);

  const loadLists = async () => {
    const [bRes, sRes] = await Promise.all([api.getBookings(20), api.getScans()]);
    setBookings(bRes.bookings);
    setScans(sRes.scans);
  };

  useEffect(() => {
    loadLists();
  }, []);

  const handleScan = async (ticketCode?: string) => {
    const target = (ticketCode ?? code).trim();
    if (!target) return;
    setScanning(true);
    try {
      const res = await api.scanTicket(target, selectedGate);
      setLastResult(res);
      if (soundOn) playBeep(res.scan.status === 'GRANTED');
      if (!ticketCode) setCode('');
      await loadLists();
      onScanned();
    } finally {
      setScanning(false);
    }
  };

  const pendingBookings = bookings.filter((b) => b.status === 'BOOKED');
  const activeGate = gates.find((g) => g.id === selectedGate);

  return (
    <div className="pb-16 space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-700">
            Staff Turnstile Console
          </p>
          <h1 className="font-display text-4xl text-[#111E17]">Express QR Gate Scanner</h1>
        </div>
        <button
          onClick={() => setSoundOn((v) => !v)}
          className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-xl border border-[#DCE4DC] bg-white px-3.5 py-2 text-xs font-medium text-[#2E3F35] hover:bg-[#F1F5F1] cursor-pointer"
        >
          {soundOn ? <Volume2 className="h-3.5 w-3.5 text-emerald-700" /> : <VolumeX className="h-3.5 w-3.5" />}
          {soundOn ? 'Chime On' : 'Chime Muted'}
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Scanner Terminal */}
        <div className="lg:col-span-7 space-y-5">
          <div className="surface-dark rounded-3xl p-6 sm:p-8 text-white space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300">
                  <ScanLine className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-mono text-emerald-300 uppercase">Active Turnstile</p>
                  <p className="text-base font-semibold">{activeGate?.name ?? selectedGate}</p>
                </div>
              </div>

              <select
                value={selectedGate}
                onChange={(e) => setSelectedGate(e.target.value as GateId)}
                className="rounded-xl border border-emerald-400/25 bg-[#08120D] px-3 py-2 text-xs font-medium text-emerald-100 outline-none cursor-pointer"
              >
                {gates.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name} ({g.qrLanes} QR lanes)
                  </option>
                ))}
              </select>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleScan();
              }}
              className="flex flex-col sm:flex-row gap-3"
            >
              <div className="relative flex-1">
                <QrCode className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-300/70" />
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Scan QR payload or type Booking ID (e.g. GF-1043)"
                  className="w-full rounded-xl border border-emerald-400/25 bg-[#08120D] pl-10 pr-4 py-3 font-mono text-sm text-white placeholder:text-emerald-100/35 outline-none focus:border-emerald-400"
                />
              </div>
              <button
                type="submit"
                disabled={scanning || !code.trim()}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-semibold text-[#0C1812] hover:bg-emerald-300 disabled:opacity-50 cursor-pointer"
              >
                <Zap className="h-4 w-4" />
                {scanning ? 'Validating…' : 'Verify & Open Gate'}
              </button>
            </form>

            {/* Instant Validation Result */}
            {lastResult ? (
              <div
                className={`rounded-2xl border p-4 flex items-start gap-3 ${
                  lastResult.scan.status === 'GRANTED'
                    ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-100'
                    : lastResult.scan.status === 'DUPLICATE'
                      ? 'border-amber-400/40 bg-amber-500/15 text-amber-100'
                      : 'border-rose-400/40 bg-rose-500/15 text-rose-100'
                }`}
              >
                {lastResult.scan.status === 'GRANTED' ? (
                  <CheckCircle2 className="h-6 w-6 text-emerald-300 shrink-0 mt-0.5" />
                ) : lastResult.scan.status === 'DUPLICATE' ? (
                  <AlertTriangle className="h-6 w-6 text-amber-300 shrink-0 mt-0.5" />
                ) : (
                  <ShieldX className="h-6 w-6 text-rose-300 shrink-0 mt-0.5" />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold uppercase tracking-wider">
                      {lastResult.scan.status}
                    </span>
                    <span className="font-mono text-[11px] opacity-80">
                      {lastResult.scan.scan_duration_ms} ms · Kafka offset #{lastResult.scan._kafka_offset}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium">{lastResult.message}</p>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-xs text-emerald-100/70">
                Waiting for QR scan. Click any active booking on the right for an instant turnstile test — every scan publishes to Kafka <code className="font-mono text-emerald-300">gate_entry_scans</code> and updates gate wait times.
              </div>
            )}
          </div>

          {/* Live Scan Log */}
          <div className="surface-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#111E17]">Recent Turnstile Scans</h2>
              <button
                onClick={loadLists}
                className="inline-flex items-center gap-1 text-xs font-medium text-emerald-800 hover:text-emerald-600 cursor-pointer"
              >
                <RefreshCw className="h-3 w-3" /> Refresh
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E6EDE6] text-[#64786C]">
                    <th className="py-2 pr-3 font-medium">Booking</th>
                    <th className="py-2 pr-3 font-medium">Gate</th>
                    <th className="py-2 pr-3 font-medium">Lane</th>
                    <th className="py-2 pr-3 font-medium">Guests</th>
                    <th className="py-2 pr-3 font-medium">Status</th>
                    <th className="py-2 font-medium text-right">Latency</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2EE]">
                  {scans.slice(0, 10).map((s) => (
                    <tr key={s.scan_id} className="hover:bg-[#F9FBF9]">
                      <td className="py-2.5 pr-3 font-mono font-medium text-[#111E17]">{s.booking_id}</td>
                      <td className="py-2.5 pr-3 text-[#4A5E52]">{s.gate_id}</td>
                      <td className="py-2.5 pr-3 font-mono text-[11px] text-[#4A5E52]">{s.lane_type}</td>
                      <td className="py-2.5 pr-3 font-mono">{s.visitor_count}</td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            s.status === 'GRANTED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : s.status === 'DUPLICATE'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {s.status}
                        </span>
                      </td>
                      <td className="py-2.5 font-mono text-right text-[#64786C]">{s.scan_duration_ms}ms</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Quick-Pick Active Passes */}
        <div className="lg:col-span-5 surface-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#111E17]">Active Passes Ready to Scan</h2>
              <p className="text-xs text-[#5A6E62]">One-click test check-in</p>
            </div>
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-xs font-semibold text-emerald-800">
              {pendingBookings.length} open
            </span>
          </div>

          <div className="space-y-2.5 max-h-[520px] overflow-y-auto slim-scroll pr-1">
            {bookings.slice(0, 12).map((b) => {
              const checked = b.status === 'CHECKED_IN';
              return (
                <div
                  key={b.booking_id}
                  className="rounded-2xl border border-[#E2E8E2] bg-[#FAFBF9] p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#111E17]">{b.booking_id}</span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                          checked ? 'bg-slate-200 text-slate-700' : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {b.status}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-[#2E3F35] truncate mt-0.5">{b.visitor_name}</p>
                    <p className="text-[11px] text-[#64786C] flex items-center gap-1 mt-0.5">
                      <Clock className="h-3 w-3" /> {b.entry_slot} · {b.visitor_count} guests · {b.park_zone}
                    </p>
                  </div>

                  <button
                    onClick={() => handleScan(b.booking_id)}
                    className={`shrink-0 rounded-xl px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      checked
                        ? 'border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                        : 'bg-[#111E17] text-white hover:bg-[#0E7C4F]'
                    }`}
                  >
                    {checked ? 'Re-scan' : 'Scan'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

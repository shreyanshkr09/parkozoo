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
    // ignore
  }
}

export const GateScannerPage: React.FC<GateScannerPageProps> = ({ gates, onScanned }) => {
  const [selectedGate, setSelectedGate] = useState<GateId>('citypark-north');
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
    <div className="py-8 pb-20 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#262626] pb-6">
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#9A9A9A]">
            <span className="h-1.5 w-1.5 bg-[#C6F61E]" />
            <span>STAFF TURNSTILE CONSOLE</span>
          </div>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-white">
            GATE QR SCANNER
          </h1>
        </div>
        <button
          onClick={() => setSoundOn((v) => !v)}
          className="inline-flex items-center gap-2 border border-[#303030] px-4 py-2 font-mono text-[11px] uppercase text-[#C8C8C8] hover:border-[#C6F61E] cursor-pointer"
        >
          {soundOn ? <Volume2 className="h-3.5 w-3.5 text-[#C6F61E]" /> : <VolumeX className="h-3.5 w-3.5" />}
          {soundOn ? 'CHIME ON' : 'MUTED'}
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="surface-card p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center bg-[#C6F61E] text-[#0E0E0E]">
                  <ScanLine className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-[#C6F61E]">ACTIVE TURNSTILE</p>
                  <p className="font-display text-lg font-bold text-white">{activeGate?.name ?? selectedGate}</p>
                </div>
              </div>

              <select
                value={selectedGate}
                onChange={(e) => setSelectedGate(e.target.value as GateId)}
                className="border border-[#333] bg-[#0E0E0E] px-3 py-2 font-mono text-xs text-white outline-none focus:border-[#C6F61E] cursor-pointer"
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
                <QrCode className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#777]" />
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Scan QR or enter ID (e.g. BK-2043)"
                  className="w-full border border-[#303030] bg-[#0E0E0E] pl-10 pr-4 py-3.5 font-mono text-xs text-white placeholder:text-[#666] outline-none focus:border-[#C6F61E]"
                />
              </div>
              <button
                type="submit"
                disabled={scanning || !code.trim()}
                className="btn-lime inline-flex items-center justify-center gap-2 px-5 py-3.5 text-xs disabled:opacity-50 cursor-pointer"
              >
                <Zap className="h-4 w-4" />
                {scanning ? 'CHECKING…' : 'VERIFY & OPEN'}
              </button>
            </form>

            {lastResult ? (
              <div
                className={`border p-4 flex items-start gap-3 ${
                  lastResult.scan.status === 'GRANTED'
                    ? 'border-[#C6F61E]/60 bg-[#C6F61E]/10 text-[#ECFFA4]'
                    : lastResult.scan.status === 'DUPLICATE'
                      ? 'border-amber-400/50 bg-amber-400/10 text-amber-200'
                      : 'border-rose-500/50 bg-rose-500/10 text-rose-200'
                }`}
              >
                {lastResult.scan.status === 'GRANTED' ? (
                  <CheckCircle2 className="h-5 w-5 text-[#C6F61E] shrink-0 mt-0.5" />
                ) : lastResult.scan.status === 'DUPLICATE' ? (
                  <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                ) : (
                  <ShieldX className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
                )}
                <div className="flex-1 min-w-0 font-mono text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold uppercase tracking-wider">{lastResult.scan.status}</span>
                    <span className="text-[11px] opacity-80">
                      {lastResult.scan.scan_duration_ms}ms · Kafka #{lastResult.scan._kafka_offset}
                    </span>
                  </div>
                  <p className="mt-1.5 leading-relaxed">{lastResult.message}</p>
                </div>
              </div>
            ) : (
              <div className="border border-[#262626] bg-[#0E0E0E] p-4 font-mono text-xs text-[#888]">
                Click any active Bokaro pass on the right for an instant scan test. Every check-in streams to Kafka <code className="text-[#C6F61E]">gate_entry_scans</code>.
              </div>
            )}
          </div>

          <div className="surface-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-white">
                RECENT TURNSTILE SCANS
              </h2>
              <button
                onClick={loadLists}
                className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#C6F61E] hover:underline cursor-pointer"
              >
                <RefreshCw className="h-3 w-3" /> REFRESH
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-xs">
                <thead>
                  <tr className="border-b border-[#262626] text-[10px] uppercase tracking-wider text-[#777]">
                    <th className="py-2 pr-3">ID</th>
                    <th className="py-2 pr-3">GATE</th>
                    <th className="py-2 pr-3">LANE</th>
                    <th className="py-2 pr-3">GUESTS</th>
                    <th className="py-2 pr-3">STATUS</th>
                    <th className="py-2 text-right">MS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1F1F1F]">
                  {scans.slice(0, 10).map((s) => (
                    <tr key={s.scan_id} className="hover:bg-[#191919]">
                      <td className="py-2.5 pr-3 font-bold text-white">{s.booking_id}</td>
                      <td className="py-2.5 pr-3 text-[#A3A3A3]">{s.gate_id}</td>
                      <td className="py-2.5 pr-3 text-[#888]">{s.lane_type}</td>
                      <td className="py-2.5 pr-3 text-white">{s.visitor_count}</td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={`px-1.5 py-0.5 text-[10px] font-bold ${
                            s.status === 'GRANTED'
                              ? 'bg-[#C6F61E] text-[#0E0E0E]'
                              : s.status === 'DUPLICATE'
                                ? 'bg-amber-400 text-[#0E0E0E]'
                                : 'bg-rose-500 text-white'
                          }`}
                        >
                          {s.status}
                        </span>
                      </td>
                      <td className="py-2.5 text-right text-[#888]">{s.scan_duration_ms}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 surface-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#262626] pb-3">
            <div>
              <h2 className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-white">ACTIVE PASSES</h2>
              <p className="font-mono text-[10px] text-[#777] mt-0.5">One-click gate check-in</p>
            </div>
            <span className="bg-[#C6F61E] px-2 py-0.5 font-mono text-[10px] font-bold text-[#0E0E0E]">
              {pendingBookings.length} OPEN
            </span>
          </div>

          <div className="space-y-2 max-h-[540px] overflow-y-auto slim-scroll pr-1">
            {bookings.slice(0, 12).map((b) => {
              const checked = b.status === 'CHECKED_IN';
              return (
                <div
                  key={b.booking_id}
                  className="border border-[#262626] bg-[#0E0E0E] p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 font-mono">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">{b.booking_id}</span>
                      <span
                        className={`px-1.5 py-0.5 text-[9px] font-bold ${
                          checked ? 'bg-[#2B2B2B] text-[#9A9A9A]' : 'bg-[#C6F61E]/20 text-[#C6F61E]'
                        }`}
                      >
                        {b.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#D4D4D4] truncate mt-1">{b.visitor_name}</p>
                    <p className="text-[10px] text-[#777] flex items-center gap-1 mt-0.5">
                      <Clock className="h-3 w-3" /> {b.entry_slot} · {b.park_zone} · ₹{b.total_amount}
                    </p>
                  </div>

                  <button
                    onClick={() => handleScan(b.booking_id)}
                    className={`shrink-0 px-3 py-2 font-mono text-[10px] font-bold uppercase cursor-pointer ${
                      checked
                        ? 'border border-amber-400/50 text-amber-300 hover:bg-amber-400/10'
                        : 'bg-[#C6F61E] text-[#0E0E0E] hover:bg-[#D7FF47]'
                    }`}
                  >
                    {checked ? 'RE-SCAN' : 'SCAN'}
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

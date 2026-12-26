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
    <div className="pb-20 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#5E9E12]">Staff Turnstile Console</p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-[#0D2114]">
            Express Gate QR Scanner
          </h1>
        </div>
        <button
          onClick={() => setSoundOn((v) => !v)}
          className="inline-flex items-center gap-2 rounded-full border border-[#DCE6DD] bg-white px-4 py-2 text-xs font-semibold text-[#14532D] hover:bg-[#F2F9EB] cursor-pointer"
        >
          {soundOn ? <Volume2 className="h-3.5 w-3.5 text-[#5E9E12]" /> : <VolumeX className="h-3.5 w-3.5" />}
          {soundOn ? 'Chime On' : 'Muted'}
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="panel-forest rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#86DC1A] text-[#0D2615]">
                  <ScanLine className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#A8F542]">Active Turnstile</p>
                  <p className="font-display text-lg font-extrabold">{activeGate?.name ?? selectedGate}</p>
                </div>
              </div>

              <select
                value={selectedGate}
                onChange={(e) => setSelectedGate(e.target.value as GateId)}
                className="rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white outline-none cursor-pointer"
              >
                {gates.map((g) => (
                  <option key={g.id} value={g.id} className="text-[#0D2114]">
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
                <QrCode className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-200/70" />
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Scan QR or type Booking ID (e.g. BK-2043)"
                  className="w-full rounded-full border border-white/20 bg-white/10 pl-10 pr-4 py-3 font-mono text-sm text-white placeholder:text-emerald-100/50 outline-none focus:border-[#86DC1A]"
                />
              </div>
              <button
                type="submit"
                disabled={scanning || !code.trim()}
                className="btn-lime-pill inline-flex items-center justify-center gap-2 px-6 py-3 text-sm disabled:opacity-50 cursor-pointer"
              >
                <Zap className="h-4 w-4" />
                {scanning ? 'Validating…' : 'Verify Pass'}
              </button>
            </form>

            {lastResult ? (
              <div
                className={`rounded-2xl border p-4 flex items-start gap-3 ${
                  lastResult.scan.status === 'GRANTED'
                    ? 'border-[#86DC1A]/50 bg-[#86DC1A]/15 text-emerald-50'
                    : lastResult.scan.status === 'DUPLICATE'
                      ? 'border-amber-400/50 bg-amber-400/15 text-amber-100'
                      : 'border-rose-400/50 bg-rose-500/15 text-rose-100'
                }`}
              >
                {lastResult.scan.status === 'GRANTED' ? (
                  <CheckCircle2 className="h-6 w-6 text-[#A8F542] shrink-0 mt-0.5" />
                ) : lastResult.scan.status === 'DUPLICATE' ? (
                  <AlertTriangle className="h-6 w-6 text-amber-300 shrink-0 mt-0.5" />
                ) : (
                  <ShieldX className="h-6 w-6 text-rose-300 shrink-0 mt-0.5" />
                )}
                <div className="flex-1 min-w-0 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold uppercase">{lastResult.scan.status}</span>
                    <span className="font-mono text-[11px] opacity-80">
                      {lastResult.scan.scan_duration_ms} ms · Kafka #{lastResult.scan._kafka_offset}
                    </span>
                  </div>
                  <p className="mt-1 font-medium">{lastResult.message}</p>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl bg-white/5 border border-white/10 p-4 text-xs text-emerald-100/80">
                Click any active Bokaro pass on the right for an instant scan test. Every check-in streams to Kafka <code className="font-mono text-[#A8F542]">gate_entry_scans</code>.
              </div>
            )}
          </div>

          <div className="card-elevated rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-[#0D2114]">Recent Turnstile Scans</h2>
              <button
                onClick={loadLists}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#14532D] hover:underline cursor-pointer"
              >
                <RefreshCw className="h-3 w-3" /> Refresh
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E6EEE7] text-[#647B6B]">
                    <th className="py-2 pr-3 font-semibold">Booking</th>
                    <th className="py-2 pr-3 font-semibold">Gate</th>
                    <th className="py-2 pr-3 font-semibold">Lane</th>
                    <th className="py-2 pr-3 font-semibold">Guests</th>
                    <th className="py-2 pr-3 font-semibold">Status</th>
                    <th className="py-2 font-semibold text-right">Latency</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF4EE]">
                  {scans.slice(0, 10).map((s) => (
                    <tr key={s.scan_id} className="hover:bg-[#F8FBF6]">
                      <td className="py-2.5 pr-3 font-mono font-bold text-[#0D2114]">{s.booking_id}</td>
                      <td className="py-2.5 pr-3 text-[#4E6657]">{s.gate_id}</td>
                      <td className="py-2.5 pr-3 font-mono text-[11px] text-[#5A7061]">{s.lane_type}</td>
                      <td className="py-2.5 pr-3 font-mono">{s.visitor_count}</td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            s.status === 'GRANTED'
                              ? 'bg-[#DCF7A8] text-[#143D1D]'
                              : s.status === 'DUPLICATE'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {s.status}
                        </span>
                      </td>
                      <td className="py-2.5 font-mono text-right text-[#647B6B]">{s.scan_duration_ms}ms</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 card-elevated rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-extrabold text-[#0D2114]">Active Passes</h2>
              <p className="text-xs text-[#52695B]">One-click test check-in</p>
            </div>
            <span className="rounded-full bg-[#DCF7A8] px-3 py-1 font-mono text-xs font-bold text-[#143D1D]">
              {pendingBookings.length} open
            </span>
          </div>

          <div className="space-y-2.5 max-h-[540px] overflow-y-auto slim-scroll pr-1">
            {bookings.slice(0, 12).map((b) => {
              const checked = b.status === 'CHECKED_IN';
              return (
                <div
                  key={b.booking_id}
                  className="rounded-2xl border border-[#E0EBE1] bg-[#F8FBF6] p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#0D2114]">{b.booking_id}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          checked ? 'bg-slate-200 text-slate-700' : 'bg-[#DCF7A8] text-[#143D1D]'
                        }`}
                      >
                        {b.status}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-[#1E3628] truncate mt-0.5">{b.visitor_name}</p>
                    <p className="text-[11px] text-[#5A7061] flex items-center gap-1 mt-0.5">
                      <Clock className="h-3 w-3" /> {b.entry_slot} · {b.park_zone} · ₹{b.total_amount}
                    </p>
                  </div>

                  <button
                    onClick={() => handleScan(b.booking_id)}
                    className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold cursor-pointer ${
                      checked
                        ? 'border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                        : 'btn-lime-pill'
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

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Minus,
  Plus,
  Printer,
  ShieldCheck,
  Sparkles,
  Ticket,
  Zap,
} from 'lucide-react';
import { api } from '../api';
import type { BookingRecord, GateInfo, NavTab, ParkZone, ParkZoneId, TimeSlot } from '../types';

interface BookPassPageProps {
  zones: ParkZone[];
  gates: GateInfo[];
  initialZone?: ParkZoneId;
  onBookingCreated: () => void;
  onNavigate: (tab: NavTab) => void;
}

export const BookPassPage: React.FC<BookPassPageProps> = ({
  zones,
  gates,
  initialZone = 'safari',
  onBookingCreated,
  onNavigate,
}) => {
  const [selectedZone, setSelectedZone] = useState<ParkZoneId>(initialZone);
  const [date, setDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');
  const [adultCount, setAdultCount] = useState(2);
  const [childCount, setChildCount] = useState(1);
  const [seniorCount, setSeniorCount] = useState(0);
  const [fastLane, setFastLane] = useState(false);
  const [visitorName, setVisitorName] = useState('');
  const [visitorEmail, setVisitorEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState<BookingRecord | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    setSelectedZone(initialZone);
  }, [initialZone]);

  useEffect(() => {
    let active = true;
    api.getSlots(selectedZone, date).then(({ slots: fetched }) => {
      if (!active) return;
      setSlots(fetched);
      // Auto-pick the lowest congestion slot for optimal UX
      const optimal =
        [...fetched].sort((a, b) => a.loadPct - b.loadPct)[0] ?? fetched[0];
      setSelectedSlotId((prev) =>
        fetched.some((s) => s.id === prev) ? prev : optimal?.id || ''
      );
    });
    return () => {
      active = false;
    };
  }, [selectedZone, date]);

  useEffect(() => {
    if (!confirmed) return;
    QRCode.toDataURL(confirmed.qr_code, {
      width: 240,
      margin: 2,
      color: { dark: '#0C1812', light: '#FFFFFF' },
    }).then(setQrDataUrl);
  }, [confirmed]);

  const zone = zones.find((z) => z.id === selectedZone) ?? zones[0];
  const slot = slots.find((s) => s.id === selectedSlotId) ?? slots[0];
  const gate = gates.find((g) => g.id === slot?.recommendedGate) ?? gates[0];
  const totalVisitors = adultCount + childCount + seniorCount;

  const subtotal = zone
    ? adultCount * zone.basePriceAdult +
      childCount * zone.basePriceChild +
      seniorCount * zone.basePriceSenior
    : 0;
  const discount = slot ? subtotal * (slot.discountPct / 100) : 0;
  const fastLaneTotal = fastLane && zone ? totalVisitors * zone.fastLaneFee : 0;
  const total = Math.max(0, subtotal - discount + fastLaneTotal);
  const estWait = fastLane ? 1 : slot?.estWaitMinutes ?? 3;
  const estSaved = Math.max(8, (slot?.walkinWaitMinutes ?? 24) - estWait);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slot || totalVisitors < 1) {
      setError('Please select at least 1 visitor and a valid time slot.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const { booking } = await api.createBooking({
        visitor_name: visitorName || 'Park Guest',
        visitor_email: visitorEmail || 'guest@gateflow.local',
        park_zone: selectedZone,
        booking_date: date,
        entry_slot: slot.id,
        adult_count: adultCount,
        child_count: childCount,
        senior_count: seniorCount,
        fast_lane: fastLane,
        gate_id: slot.recommendedGate,
      });
      setConfirmed(booking);
      onBookingCreated();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const downloadQr = () => {
    if (!qrDataUrl || !confirmed) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `GateFlow-${confirmed.booking_id}.png`;
    link.click();
  };

  if (confirmed) {
    const confirmedZone = zones.find((z) => z.id === confirmed.park_zone);
    const confirmedGate = gates.find((g) => g.id === confirmed.gate_id);
    return (
      <div className="mx-auto max-w-2xl pb-16 space-y-6">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 flex items-start gap-3 no-print">
          <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
          <div className="text-sm text-emerald-950">
            <p className="font-semibold">Express QR Pass Issued &amp; Streamed to Kafka!</p>
            <p className="text-xs text-emerald-800 mt-0.5">
              Published event to topic <code className="font-mono font-semibold">ticket_bookings</code> at offset{' '}
              <code className="font-mono font-semibold">#{confirmed._kafka_offset}</code>. Ready for OLake sync into Apache Iceberg.
            </p>
          </div>
        </div>

        <div className="surface-card print-pass rounded-3xl overflow-hidden">
          <div className="bg-[#0C1812] text-white p-6 flex items-center justify-between">
            <div>
              <p className="font-mono text-xs text-emerald-300 uppercase tracking-wider">GateFlow Express Entry</p>
              <h2 className="font-display text-3xl mt-1">{confirmedZone?.name ?? confirmed.park_zone}</h2>
            </div>
            <div className="text-right">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-semibold text-emerald-200">
                <Zap className="h-3 w-3" /> {confirmed.fast_lane ? 'FAST LANE' : 'QR EXPRESS'}
              </span>
              <p className="font-mono text-xs text-emerald-100/70 mt-1.5">{confirmed.booking_id}</p>
            </div>
          </div>

          <div className="p-6 sm:p-8 grid sm:grid-cols-12 gap-6 items-center">
            <div className="sm:col-span-5 flex flex-col items-center">
              {qrDataUrl && (
                <div className="rounded-2xl border-2 border-[#DCE4DC] bg-white p-3 shadow-sm">
                  <img src={qrDataUrl} alt={`QR Pass ${confirmed.booking_id}`} className="h-44 w-44" />
                </div>
              )}
              <p className="mt-2 font-mono text-[11px] text-[#5A6E62]">{confirmed.qr_code}</p>
            </div>

            <div className="sm:col-span-7 space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#64786C]">Visitor</p>
                  <p className="font-semibold text-[#111E17] mt-0.5">{confirmed.visitor_name}</p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#64786C]">Party Size</p>
                  <p className="font-semibold text-[#111E17] mt-0.5">
                    {confirmed.visitor_count} Guest{confirmed.visitor_count > 1 ? 's' : ''}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#64786C]">Date &amp; Slot</p>
                  <p className="font-semibold text-[#111E17] mt-0.5 font-mono text-xs">
                    {confirmed.booking_date} · {confirmed.entry_slot}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#64786C]">Assigned Gate</p>
                  <p className="font-semibold text-emerald-800 mt-0.5">{confirmedGate?.name ?? confirmed.gate_id}</p>
                </div>
              </div>

              <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-3.5 flex items-center justify-between text-xs">
                <span className="text-emerald-900 font-medium">
                  Estimated entry wait: <strong className="font-mono">{confirmed.est_wait_minutes} min</strong>
                </span>
                <span className="rounded-full bg-white px-2.5 py-0.5 font-mono font-semibold text-emerald-800 border border-emerald-200">
                  Saves ~{confirmed.time_saved_minutes} min
                </span>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#E6EDE6]">
                <span className="text-xs text-[#5A6E62]">Total Paid</span>
                <span className="font-mono text-2xl font-bold text-[#111E17]">${confirmed.total_amount.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 no-print">
          <button
            onClick={downloadQr}
            className="inline-flex items-center gap-2 rounded-xl bg-[#111E17] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0E7C4F] transition-colors cursor-pointer"
          >
            <Download className="h-4 w-4" /> Download QR PNG
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl border border-[#DCE4DC] bg-white px-4 py-2.5 text-sm font-medium text-[#111E17] hover:bg-[#F1F5F1] cursor-pointer"
          >
            <Printer className="h-4 w-4" /> Print Pass
          </button>
          <button
            onClick={() => onNavigate('scanner')}
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-900 hover:bg-emerald-100 cursor-pointer"
          >
            Scan at Gate <ArrowRight className="h-4 w-4" />
          </button>
          <button
            onClick={() => {
              setConfirmed(null);
              setVisitorName('');
              setVisitorEmail('');
            }}
            className="px-4 py-2.5 text-sm font-medium text-[#52655A] hover:text-[#111E17] cursor-pointer"
          >
            Book Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="pb-16 space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-700">
            Smart Timed Entry
          </p>
          <h1 className="font-display text-4xl text-[#111E17]">Reserve your queue-less pass</h1>
        </div>
        <p className="text-xs text-[#5A6E62]">
          Our engine routes every booking to the least-congested gate using live Kafka &amp; Iceberg metrics.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Left Form Steps */}
        <div className="lg:col-span-8 space-y-6">
          {/* 1. Zone */}
          <div className="surface-card rounded-3xl p-6 space-y-4">
            <h2 className="text-sm font-semibold text-[#111E17] flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#111E17] text-[11px] font-mono text-white">1</span>
              Select Park Zone
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {zones.map((z) => {
                const active = z.id === selectedZone;
                return (
                  <button
                    type="button"
                    key={z.id}
                    onClick={() => setSelectedZone(z.id)}
                    className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                      active
                        ? 'border-emerald-600 bg-emerald-50/70 ring-1 ring-emerald-600/20'
                        : 'border-[#E0E7E0] bg-white hover:border-emerald-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-[#111E17]">{z.name}</span>
                      <span className="font-mono text-xs font-semibold text-emerald-800">${z.basePriceAdult}</span>
                    </div>
                    <p className="text-xs text-[#5A6E62] mt-1">{z.tagline}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Date & Smart Slots */}
          <div className="surface-card rounded-3xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-[#111E17] flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#111E17] text-[11px] font-mono text-white">2</span>
                Choose Smart Entry Window
              </h2>
              <label className="inline-flex items-center gap-2 rounded-xl border border-[#DCE4DC] bg-[#F9FBF9] px-3 py-1.5 text-xs font-medium text-[#2E3F35]">
                <Calendar className="h-3.5 w-3.5 text-emerald-700" />
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="bg-transparent outline-none font-mono"
                />
              </label>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {slots.map((s) => {
                const active = s.id === selectedSlotId;
                const badgeClass =
                  s.congestionLevel === 'LOW'
                    ? 'bg-emerald-100 text-emerald-800'
                    : s.congestionLevel === 'MODERATE'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-rose-100 text-rose-800';
                return (
                  <button
                    type="button"
                    key={s.id}
                    onClick={() => setSelectedSlotId(s.id)}
                    className={`rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                      active
                        ? 'border-emerald-600 bg-emerald-50/70 ring-1 ring-emerald-600/20'
                        : 'border-[#E0E7E0] bg-white hover:border-emerald-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-[#111E17]">{s.label}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${badgeClass}`}>
                        {s.congestionLevel}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-[#52655A]">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" /> ~{s.estWaitMinutes}m wait
                      </span>
                      <span className="font-mono">
                        {s.booked}/{s.capacity}
                        {s.discountPct > 0 && (
                          <span className="ml-1.5 font-semibold text-emerald-700">-{s.discountPct}%</span>
                        )}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#E8EFE8] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          s.congestionLevel === 'LOW'
                            ? 'bg-emerald-500'
                            : s.congestionLevel === 'MODERATE'
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                        }`}
                        style={{ width: `${s.loadPct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Guests & Details */}
          <div className="surface-card rounded-3xl p-6 space-y-5">
            <h2 className="text-sm font-semibold text-[#111E17] flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#111E17] text-[11px] font-mono text-white">3</span>
              Visitor Details
            </h2>

            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { label: 'Adults', sub: `$${zone?.basePriceAdult ?? 24}`, value: adultCount, set: setAdultCount, min: 0 },
                { label: 'Children', sub: `$${zone?.basePriceChild ?? 14}`, value: childCount, set: setChildCount, min: 0 },
                { label: 'Seniors', sub: `$${zone?.basePriceSenior ?? 16}`, value: seniorCount, set: setSeniorCount, min: 0 },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl border border-[#E0E7E0] p-3.5 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-[#111E17]">{item.label}</p>
                    <p className="text-xs font-mono text-[#5A6E62]">{item.sub}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => item.set(Math.max(item.min, item.value - 1))}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#DCE4DC] hover:bg-[#F1F5F1] cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-5 text-center font-mono text-sm font-semibold">{item.value}</span>
                    <button
                      type="button"
                      onClick={() => item.set(Math.min(15, item.value + 1))}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#DCE4DC] hover:bg-[#F1F5F1] cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#4A5E52] mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Priya Nair"
                  value={visitorName}
                  onChange={(e) => setVisitorName(e.target.value)}
                  className="w-full rounded-xl border border-[#DCE4DC] bg-[#F9FBF9] px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A5E52] mb-1">Email (for QR delivery)</label>
                <input
                  type="email"
                  required
                  placeholder="priya@example.com"
                  value={visitorEmail}
                  onChange={(e) => setVisitorEmail(e.target.value)}
                  className="w-full rounded-xl border border-[#DCE4DC] bg-[#F9FBF9] px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:bg-white"
                />
              </div>
            </div>

            <label className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 cursor-pointer">
              <div className="flex items-start gap-3">
                <Sparkles className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-emerald-950">Add Fast-Lane QR Priority</p>
                  <p className="text-xs text-emerald-800">
                    Guaranteed ~1 min walk-through lane (+${zone?.fastLaneFee ?? 10}/guest)
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={fastLane}
                onChange={(e) => setFastLane(e.target.checked)}
                className="h-5 w-5 accent-emerald-700 cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* Right Sticky Summary */}
        <div className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="surface-card rounded-3xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-[#E6EDE6] pb-3">
              <h3 className="font-display text-2xl text-[#111E17]">Pass Summary</h3>
              <ShieldCheck className="h-5 w-5 text-emerald-700" />
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#5A6E62]">Zone</span>
                <span className="font-medium text-[#111E17] text-right">{zone?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5A6E62]">Time Slot</span>
                <span className="font-mono text-xs font-semibold text-[#111E17]">{slot?.label ?? '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5A6E62]">Smart Gate</span>
                <span className="font-medium text-emerald-800">{gate?.shortName ?? 'East Express'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5A6E62]">Visitors</span>
                <span className="font-mono font-medium">{totalVisitors}</span>
              </div>
            </div>

            <div className="rounded-xl bg-[#F1F6F2] p-3.5 space-y-1.5 text-xs">
              <div className="flex justify-between text-[#4A5E52]">
                <span>Walk-in desk wait</span>
                <span className="font-mono line-through text-rose-600">{slot?.walkinWaitMinutes ?? 24} min</span>
              </div>
              <div className="flex justify-between font-semibold text-emerald-900">
                <span>Your QR gate wait</span>
                <span className="font-mono">{estWait} min (saves ~{estSaved}m)</span>
              </div>
            </div>

            <div className="space-y-1.5 text-sm border-t border-[#E6EDE6] pt-3">
              <div className="flex justify-between text-[#5A6E62]">
                <span>Tickets Subtotal</span>
                <span className="font-mono">${subtotal.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Off-peak Discount ({slot?.discountPct}%)</span>
                  <span className="font-mono">-${discount.toFixed(2)}</span>
                </div>
              )}
              {fastLaneTotal > 0 && (
                <div className="flex justify-between text-[#5A6E62]">
                  <span>Fast-Lane Priority</span>
                  <span className="font-mono">${fastLaneTotal.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-[#E6EDE6] text-base font-bold text-[#111E17]">
                <span>Total</span>
                <span className="font-mono text-2xl">${total.toFixed(2)}</span>
              </div>
            </div>

            {error && (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700 border border-rose-200">{error}</p>
            )}

            <button
              type="submit"
              disabled={submitting || totalVisitors < 1}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0E7C4F] px-5 py-3.5 text-sm font-semibold text-white shadow-md shadow-emerald-900/20 transition-all hover:bg-[#0B6640] disabled:opacity-60 cursor-pointer"
            >
              <Ticket className="h-4 w-4" />
              <span>{submitting ? 'Generating QR Pass…' : 'Generate Express QR Pass'}</span>
            </button>

            <p className="text-center text-[11px] text-[#64786C]">
              Emits a real-time event to Kafka <code className="font-mono">ticket_bookings</code> for OLake Iceberg sync.
            </p>
          </div>
        </div>
      </div>
    </form>
  );
};

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowUpRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Download,
  Minus,
  Plus,
  Printer,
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
  initialZone = 'jn-zoo',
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
  const [selectedRides, setSelectedRides] = useState<string[]>([]);
  const [fastLane, setFastLane] = useState(false);
  const [visitorName, setVisitorName] = useState('');
  const [visitorEmail, setVisitorEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState<BookingRecord | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    setSelectedZone(initialZone);
    setSelectedRides([]);
  }, [initialZone]);

  useEffect(() => {
    let active = true;
    api.getSlots(selectedZone, date).then(({ slots: fetched }) => {
      if (!active) return;
      setSlots(fetched);
      const optimal = [...fetched].sort((a, b) => a.loadPct - b.loadPct)[0] ?? fetched[0];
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
      color: { dark: '#0E0E0E', light: '#FFFFFF' },
    }).then(setQrDataUrl);
  }, [confirmed]);

  const zone = zones.find((z) => z.id === selectedZone) ?? zones[0];
  const slot = slots.find((s) => s.id === selectedSlotId) ?? slots[0];
  const gate = gates.find((g) => g.id === slot?.recommendedGate) ?? gates[0];
  const totalVisitors = adultCount + childCount + seniorCount;

  const toggleRide = (rideId: string) => {
    setSelectedRides((prev) =>
      prev.includes(rideId) ? prev.filter((id) => id !== rideId) : [...prev, rideId]
    );
  };

  const entrySubtotal = zone
    ? adultCount * zone.basePriceAdult +
      childCount * zone.basePriceChild +
      seniorCount * zone.basePriceSenior
    : 0;
  const discount = slot ? Math.round(entrySubtotal * (slot.discountPct / 100)) : 0;
  const ridesPerGuest = (zone?.rides ?? [])
    .filter((r) => selectedRides.includes(r.id))
    .reduce((sum, r) => sum + r.pricePerGuest, 0);
  const ridesTotal = ridesPerGuest * totalVisitors;
  const fastLaneTotal = fastLane && zone ? totalVisitors * zone.fastLaneFee : 0;
  const total = Math.max(0, entrySubtotal - discount + ridesTotal + fastLaneTotal);
  const estWait = fastLane ? 1 : slot?.estWaitMinutes ?? 3;
  const estSaved = Math.max(8, (slot?.walkinWaitMinutes ?? 24) - estWait);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slot || totalVisitors < 1) {
      setError('Select at least 1 visitor and a valid entry slot.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const { booking } = await api.createBooking({
        visitor_name: visitorName || 'Bokaro Guest',
        visitor_email: visitorEmail || 'guest@bokaro.in',
        park_zone: selectedZone,
        booking_date: date,
        entry_slot: slot.id,
        adult_count: adultCount,
        child_count: childCount,
        senior_count: seniorCount,
        selected_rides: selectedRides,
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
      <div className="mx-auto max-w-2xl py-8 pb-20 space-y-6">
        <div className="border border-[#C6F61E]/40 bg-[#C6F61E]/10 p-4 flex items-start gap-3 no-print">
          <CheckCircle2 className="h-5 w-5 text-[#C6F61E] shrink-0 mt-0.5" />
          <div className="font-mono text-xs text-[#E8F8A6]">
            <p className="font-bold uppercase tracking-wider">QR Pass Issued &amp; Streamed to Kafka</p>
            <p className="mt-1 text-[#C5D488]">
              Event published to <code className="text-white">ticket_bookings</code> offset #{confirmed._kafka_offset}. Ready for OLake sync.
            </p>
          </div>
        </div>

        <div className="surface-card print-pass">
          <div className="border-b border-[#272727] bg-[#111111] p-6 flex items-center justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C6F61E]">
                GateFlow Bokaro · {confirmedZone?.sector}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase text-white mt-1">
                {confirmedZone?.name ?? confirmed.park_zone}
              </h2>
            </div>
            <div className="text-right shrink-0">
              <span className="inline-flex items-center gap-1 bg-[#C6F61E] px-2.5 py-1 font-mono text-[10px] font-bold text-[#0E0E0E]">
                <Zap className="h-3 w-3" /> {confirmed.fast_lane ? 'FAST LANE' : 'QR EXPRESS'}
              </span>
              <p className="font-mono text-xs text-[#9A9A9A] mt-1.5">{confirmed.booking_id}</p>
            </div>
          </div>

          <div className="p-6 sm:p-8 grid sm:grid-cols-12 gap-6 items-center">
            <div className="sm:col-span-5 flex flex-col items-center">
              {qrDataUrl && (
                <div className="bg-white p-3">
                  <img src={qrDataUrl} alt={`QR Pass ${confirmed.booking_id}`} className="h-44 w-44" />
                </div>
              )}
              <p className="mt-2 font-mono text-[10px] text-[#7D7D7D] break-all text-center">{confirmed.qr_code}</p>
            </div>

            <div className="sm:col-span-7 space-y-4">
              <div className="grid grid-cols-2 gap-4 font-mono text-xs">
                <div>
                  <p className="text-[10px] uppercase text-[#777]">Visitor</p>
                  <p className="font-bold text-white mt-0.5">{confirmed.visitor_name}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase text-[#777]">Guests</p>
                  <p className="font-bold text-white mt-0.5">{confirmed.visitor_count}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase text-[#777]">Date &amp; Slot</p>
                  <p className="font-bold text-white mt-0.5">{confirmed.booking_date} · {confirmed.entry_slot}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase text-[#777]">Assigned Gate</p>
                  <p className="font-bold text-[#C6F61E] mt-0.5">{confirmedGate?.shortName ?? confirmed.gate_id}</p>
                </div>
              </div>

              {confirmed.selected_rides?.length > 0 && (
                <div className="border border-[#2C2C2C] bg-[#0E0E0E] p-3">
                  <p className="font-mono text-[10px] uppercase text-[#888]">Included Rides</p>
                  <p className="mt-1 font-mono text-xs font-bold text-[#C6F61E] uppercase">
                    {confirmed.selected_rides.join(' · ')} (₹{confirmed.rides_amount})
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between pt-3 border-t border-[#262626] font-mono">
                <span className="text-xs text-[#888]">Saves ~{confirmed.time_saved_minutes}m vs counter line</span>
                <span className="font-display text-3xl font-bold text-white">₹{confirmed.total_amount}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 no-print">
          <button onClick={downloadQr} className="btn-lime inline-flex items-center gap-2 px-5 py-3 text-xs cursor-pointer">
            <Download className="h-4 w-4" /> DOWNLOAD QR
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 border border-[#333] px-4 py-3 font-mono text-xs uppercase text-white hover:border-[#C6F61E] cursor-pointer"
          >
            <Printer className="h-4 w-4" /> PRINT PASS
          </button>
          <button
            onClick={() => onNavigate('scanner')}
            className="inline-flex items-center gap-2 border border-[#333] px-4 py-3 font-mono text-xs uppercase text-[#C6F61E] hover:bg-[#181818] cursor-pointer"
          >
            SCAN AT GATE <ArrowUpRight className="h-4 w-4" />
          </button>
          <button
            onClick={() => {
              setConfirmed(null);
              setSelectedRides([]);
              setVisitorName('');
              setVisitorEmail('');
            }}
            className="px-4 py-3 font-mono text-xs uppercase text-[#888] hover:text-white cursor-pointer"
          >
            BOOK ANOTHER
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="py-8 pb-20 space-y-8">
      <div className="border-b border-[#262626] pb-6">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#9A9A9A]">
          <span className="h-1.5 w-1.5 bg-[#C6F61E]" />
          <span>TIMED ENTRY + RIDE ADD-ONS</span>
        </div>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-white">
          BOOK YOUR PASS
        </h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-8 space-y-8">
          {/* 01 Park / Zoo */}
          <div className="surface-card p-6 space-y-4">
            <h2 className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-white">
              <span className="text-[#C6F61E] mr-2">01</span> SELECT PARK OR ZOO (BOKARO)
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {zones.map((z) => {
                const active = z.id === selectedZone;
                return (
                  <button
                    type="button"
                    key={z.id}
                    onClick={() => {
                      setSelectedZone(z.id);
                      setSelectedRides([]);
                    }}
                    className={`border p-4 text-left transition-all cursor-pointer ${
                      active
                        ? 'border-[#C6F61E] bg-[#C6F61E]/8'
                        : 'border-[#2B2B2B] bg-[#0E0E0E] hover:border-[#4A4A4A]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-widest text-[#C6F61E]">
                        {z.category} · {z.sector}
                      </span>
                      <span className="font-mono text-sm font-bold text-white">₹{z.basePriceAdult}</span>
                    </div>
                    <p className="mt-1.5 font-display text-lg font-bold text-white">{z.name}</p>
                    <p className="mt-1 font-mono text-[11px] text-[#888]">{z.tagline}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 02 Optional Rides (Bull, Boat, Rope Ascending, Toy Train) */}
          <div className="surface-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-white">
                <span className="text-[#C6F61E] mr-2">02</span> ADD RIDES &amp; ACTIVITIES (OPTIONAL)
              </h2>
              <span className="font-mono text-[10px] uppercase text-[#888]">Per guest pricing</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {(zone?.rides ?? []).map((ride) => {
                const active = selectedRides.includes(ride.id);
                return (
                  <button
                    type="button"
                    key={ride.id}
                    onClick={() => toggleRide(ride.id)}
                    className={`border p-4 text-left transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                      active
                        ? 'border-[#C6F61E] bg-[#C6F61E]/10'
                        : 'border-[#2B2B2B] bg-[#0E0E0E] hover:border-[#555]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] uppercase text-[#888]">{ride.durationLabel}</span>
                        <div
                          className={`flex h-4 w-4 items-center justify-center border ${
                            active ? 'border-[#C6F61E] bg-[#C6F61E] text-[#0E0E0E]' : 'border-[#444]'
                          }`}
                        >
                          {active && <Check className="h-3 w-3 stroke-[3]" />}
                        </div>
                      </div>
                      <p className="mt-2 font-display text-base font-bold text-white">{ride.name}</p>
                      <p className="mt-1 font-mono text-[10px] leading-relaxed text-[#888]">{ride.tagline}</p>
                    </div>
                    <p className="font-mono text-sm font-bold text-[#C6F61E]">+₹{ride.pricePerGuest} / guest</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 03 Date & Smart Time Slots */}
          <div className="surface-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-white">
                <span className="text-[#C6F61E] mr-2">03</span> CHOOSE ENTRY WINDOW
              </h2>
              <label className="inline-flex items-center gap-2 border border-[#303030] bg-[#0E0E0E] px-3 py-1.5 font-mono text-xs text-white">
                <Calendar className="h-3.5 w-3.5 text-[#C6F61E]" />
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="bg-transparent outline-none"
                />
              </label>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {slots.map((s) => {
                const active = s.id === selectedSlotId;
                const badgeClass =
                  s.congestionLevel === 'LOW'
                    ? 'bg-[#C6F61E] text-[#0E0E0E]'
                    : s.congestionLevel === 'MODERATE'
                      ? 'bg-amber-400 text-[#0E0E0E]'
                      : 'bg-rose-500 text-white';
                return (
                  <button
                    type="button"
                    key={s.id}
                    onClick={() => setSelectedSlotId(s.id)}
                    className={`border p-3.5 text-left transition-all cursor-pointer ${
                      active
                        ? 'border-[#C6F61E] bg-[#C6F61E]/8'
                        : 'border-[#2B2B2B] bg-[#0E0E0E] hover:border-[#4A4A4A]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-white">{s.label}</span>
                      <span className={`px-1.5 py-0.5 font-mono text-[9px] font-bold ${badgeClass}`}>
                        {s.congestionLevel}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-[#888]">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" /> ~{s.estWaitMinutes}m wait
                      </span>
                      <span>
                        {s.booked}/{s.capacity}
                        {s.discountPct > 0 && (
                          <span className="ml-1.5 text-[#C6F61E]">-{s.discountPct}%</span>
                        )}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 04 Visitor Details */}
          <div className="surface-card p-6 space-y-5">
            <h2 className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-white">
              <span className="text-[#C6F61E] mr-2">04</span> GUESTS &amp; DETAILS
            </h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { label: 'ADULTS', sub: `₹${zone?.basePriceAdult ?? 20}`, value: adultCount, set: setAdultCount },
                { label: 'CHILDREN', sub: `₹${zone?.basePriceChild ?? 10}`, value: childCount, set: setChildCount },
                { label: 'SENIORS', sub: `₹${zone?.basePriceSenior ?? 10}`, value: seniorCount, set: setSeniorCount },
              ].map((item) => (
                <div key={item.label} className="border border-[#2B2B2B] bg-[#0E0E0E] p-3.5 flex items-center justify-between">
                  <div>
                    <p className="font-mono text-xs font-bold text-white">{item.label}</p>
                    <p className="font-mono text-[11px] text-[#888]">{item.sub}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => item.set(Math.max(0, item.value - 1))}
                      className="flex h-7 w-7 items-center justify-center border border-[#333] text-white hover:border-[#C6F61E] cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-5 text-center font-mono text-sm font-bold text-white">{item.value}</span>
                    <button
                      type="button"
                      onClick={() => item.set(Math.min(15, item.value + 1))}
                      className="flex h-7 w-7 items-center justify-center border border-[#333] text-white hover:border-[#C6F61E] cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                placeholder="Full Name (e.g., Rohan Verma)"
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                className="w-full border border-[#2F2F2F] bg-[#0E0E0E] px-4 py-3 font-mono text-xs text-white placeholder:text-[#666] outline-none focus:border-[#C6F61E]"
              />
              <input
                type="email"
                required
                placeholder="Email (for QR pass delivery)"
                value={visitorEmail}
                onChange={(e) => setVisitorEmail(e.target.value)}
                className="w-full border border-[#2F2F2F] bg-[#0E0E0E] px-4 py-3 font-mono text-xs text-white placeholder:text-[#666] outline-none focus:border-[#C6F61E]"
              />
            </div>

            <label className="flex items-center justify-between border border-[#C6F61E]/35 bg-[#C6F61E]/6 p-4 cursor-pointer">
              <div>
                <p className="font-mono text-xs font-bold uppercase text-[#C6F61E]">
                  Fast-Lane QR Priority (+₹{zone?.fastLaneFee ?? 10}/guest)
                </p>
                <p className="font-mono text-[11px] text-[#B8B8B8] mt-0.5">
                  Guaranteed ~1 min walk-through turnstile access
                </p>
              </div>
              <input
                type="checkbox"
                checked={fastLane}
                onChange={(e) => setFastLane(e.target.checked)}
                className="h-5 w-5 accent-[#C6F61E] cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* Sticky Order Summary */}
        <div className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="surface-card p-6 space-y-5">
            <h3 className="font-display text-2xl font-bold uppercase text-white border-b border-[#262626] pb-3">
              PASS SUMMARY
            </h3>

            <div className="space-y-2.5 font-mono text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-[#888]">LOCATION</span>
                <span className="font-bold text-white text-right">{zone?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#888]">SLOT</span>
                <span className="text-white">{slot?.label ?? '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#888]">SMART GATE</span>
                <span className="text-[#C6F61E] font-bold">{gate?.shortName ?? 'City Park'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#888]">GUESTS</span>
                <span className="text-white">{totalVisitors}</span>
              </div>
            </div>

            <div className="border border-[#272727] bg-[#0E0E0E] p-3 font-mono text-[11px] space-y-1">
              <div className="flex justify-between text-[#888]">
                <span>Counter wait</span>
                <span className="line-through text-rose-400">{slot?.walkinWaitMinutes ?? 24}m</span>
              </div>
              <div className="flex justify-between text-[#C6F61E] font-bold">
                <span>QR gate wait</span>
                <span>{estWait}m (saves ~{estSaved}m)</span>
              </div>
            </div>

            <div className="space-y-2 border-t border-[#262626] pt-4 font-mono text-xs">
              <div className="flex justify-between text-[#B0B0B0]">
                <span>Entry Tickets</span>
                <span>₹{entrySubtotal}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#C6F61E]">
                  <span>Off-peak Discount ({slot?.discountPct}%)</span>
                  <span>-₹{discount}</span>
                </div>
              )}
              {ridesTotal > 0 && (
                <div className="flex justify-between text-[#B0B0B0]">
                  <span>Rides ({selectedRides.length} selected)</span>
                  <span>₹{ridesTotal}</span>
                </div>
              )}
              {fastLaneTotal > 0 && (
                <div className="flex justify-between text-[#B0B0B0]">
                  <span>Fast-Lane Priority</span>
                  <span>₹{fastLaneTotal}</span>
                </div>
              )}
              <div className="flex items-baseline justify-between pt-3 border-t border-[#262626]">
                <span className="text-[#888]">TOTAL PAYABLE</span>
                <span className="font-display text-3xl font-bold text-white">₹{total}</span>
              </div>
            </div>

            {error && (
              <p className="border border-rose-500/40 bg-rose-500/10 px-3 py-2 font-mono text-xs text-rose-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || totalVisitors < 1}
              className="btn-lime w-full inline-flex items-center justify-center gap-2 py-4 text-xs disabled:opacity-50 cursor-pointer"
            >
              <Ticket className="h-4 w-4" />
              <span>{submitting ? 'ISSUING PASS…' : 'GENERATE QR PASS'}</span>
            </button>
          </div>
        </div>
      </div>
    </form>
  );
};

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowRight,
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
import { usePreferences } from '../context/PreferencesContext';

interface BookPassPageProps {
  zones: ParkZone[];
  gates: GateInfo[];
  initialZone?: ParkZoneId;
  onBookingCreated: () => void;
  onNavigate: (tab: NavTab) => void;
}

const ZONE_THUMBS: Record<ParkZoneId, string> = {
  'jn-zoo': '/images/jn-zoo.jpg',
  'city-park': '/images/city-park.jpg',
  'garga-dam': '/images/garga-dam.jpg',
  'sec11-park': '/images/sec11-park.jpg',
};

export const BookPassPage: React.FC<BookPassPageProps> = ({
  zones,
  gates,
  initialZone = 'jn-zoo',
  onBookingCreated,
  onNavigate,
}) => {
  const { t, zoneLabel, rideLabel, gateLabel } = usePreferences();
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
      color: { dark: '#0F2B1A', light: '#FFFFFF' },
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
    link.download = `Parkozoo-${confirmed.booking_id}.png`;
    link.click();
  };

  if (confirmed) {
    const confirmedZone = zones.find((z) => z.id === confirmed.park_zone);
    const confirmedGate = gates.find((g) => g.id === confirmed.gate_id);
    return (
      <div className="mx-auto max-w-2xl py-8 pb-20 space-y-6">
        <div className="rounded-2xl border border-[#BBE583] bg-[#EFFBE0] p-4 flex items-start gap-3 no-print">
          <CheckCircle2 className="h-5 w-5 text-[#14532D] shrink-0 mt-0.5" />
          <div className="text-sm text-[#143D1D]">
            <p className="font-bold">{t('passReadyTitle')}</p>
            <p className="text-xs mt-0.5">
              {t('passReadyDesc')} <strong className="font-mono">{confirmed.booking_id}</strong>.
            </p>
          </div>
        </div>

        <div className="card-elevated print-pass rounded-3xl overflow-hidden">
          <div className="bg-[#0F2B1A] text-white p-6 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#86DC1A]">
                Parkozoo · {confirmedZone?.sector}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold mt-1">
                {confirmedZone ? zoneLabel(confirmedZone.id, confirmedZone.name) : confirmed.park_zone}
              </h2>
            </div>
            <div className="text-right shrink-0">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#86DC1A] px-3 py-1 text-xs font-bold text-[#FFFFFF]">
                <Zap className="h-3 w-3" /> {confirmed.fast_lane ? 'FAST LANE' : 'QR EXPRESS'}
              </span>
              <p className="font-mono text-xs text-emerald-200 mt-1.5">{confirmed.booking_id}</p>
            </div>
          </div>

          <div className="p-6 sm:p-8 grid sm:grid-cols-12 gap-6 items-center">
            <div className="sm:col-span-5 flex flex-col items-center">
              {qrDataUrl && (
                <div className="rounded-2xl border-2 border-[#DFEAE0] bg-white p-3 shadow-sm">
                  <img src={qrDataUrl} alt={`QR Pass ${confirmed.booking_id}`} className="h-44 w-44" />
                </div>
              )}
              <p className="mt-2 font-mono text-[10px] text-[#5A7061] break-all text-center">{confirmed.qr_code}</p>
            </div>

            <div className="sm:col-span-7 space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#647B6B]">Visitor</p>
                  <p className="font-bold text-[#0D2114] mt-0.5">{confirmed.visitor_name}</p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#647B6B]">Guests</p>
                  <p className="font-bold text-[#0D2114] mt-0.5">{confirmed.visitor_count}</p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#647B6B]">Date &amp; Slot</p>
                  <p className="font-mono text-xs font-bold text-[#0D2114] mt-0.5">{confirmed.booking_date} · {confirmed.entry_slot}</p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#647B6B]">{t('assignedGate')}</p>
                  <p className="font-bold text-[#14532D] mt-0.5">{confirmedGate ? gateLabel(confirmedGate.id, confirmedGate.shortName) : confirmed.gate_id}</p>
                </div>
              </div>

              {confirmed.selected_rides?.length > 0 && (
                <div className="rounded-xl bg-[#F2F9EB] border border-[#CFE6B5] p-3">
                  <p className="text-[11px] font-bold uppercase text-[#143D1D]">{t('includedRides')}</p>
                  <p className="mt-0.5 text-xs font-semibold text-[#102618]">
                    {confirmed.selected_rides.map((r) => rideLabel(r, r.replace('-', ' '))).join(' · ')} (₹{confirmed.rides_amount})
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between pt-3 border-t border-[#E6EEE7]">
                <span className="text-xs font-medium text-[#52695B]">Saves ~{confirmed.time_saved_minutes}m vs counter line</span>
                <span className="font-display text-3xl font-extrabold text-[#0D2114]">₹{confirmed.total_amount}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 no-print">
          <button onClick={downloadQr} className="btn-lime-pill inline-flex items-center gap-2 px-5 py-2.5 text-sm cursor-pointer">
            <Download className="h-4 w-4" /> {t('downloadQr')}
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-full border border-[#14532D]/25 bg-white px-5 py-2.5 text-sm font-semibold text-[#14532D] hover:bg-[#F2F9EB] cursor-pointer"
          >
            <Printer className="h-4 w-4" /> {t('printPass')}
          </button>
          <button
            onClick={() => onNavigate('scanner')}
            className="inline-flex items-center gap-2 rounded-full bg-[#0F2B1A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#19442A] cursor-pointer"
          >
            {t('scanAtGate')} <ArrowRight className="h-4 w-4" />
          </button>
          <button
            onClick={() => {
              setConfirmed(null);
              setSelectedRides([]);
              setVisitorName('');
              setVisitorEmail('');
            }}
            className="px-4 py-2.5 text-sm font-semibold text-[#52695B] hover:text-[#102618] cursor-pointer"
          >
            {t('bookAnother')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="pb-20 space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#5E9E12]">{t('bookEyebrow')}</p>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-[#0D2114]">
          {t('bookTitle')}
        </h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* 1. Park / Zoo */}
          <div className="card-elevated rounded-3xl p-6 space-y-4">
            <h2 className="text-sm font-extrabold text-[#0D2114] flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#14532D] text-xs text-white">1</span>
              {t('step1Park')}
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
                    className={`overflow-hidden rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3 p-2.5 ${active
                      ? 'border-[#14532D] bg-[#F2F9EB] ring-2 ring-[#86DC1A]/50'
                      : 'border-[#DCE6DD] bg-white hover:border-[#86DC1A]'
                      }`}
                  >
                    <img
                      src={ZONE_THUMBS[z.id]}
                      alt={z.name}
                      className="h-16 w-20 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase text-[#B85E0B]">{z.category} · {z.sector}</span>
                        <span className="font-display text-sm font-extrabold text-[#0D2114]">₹{z.basePriceAdult}</span>
                      </div>
                      <p className="font-bold text-sm text-[#0D2114] truncate">{zoneLabel(z.id, z.name)}</p>
                      <p className="text-[11px] text-[#52695B] truncate">{z.tagline}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Optional Rides */}
          <div className="card-elevated rounded-3xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-[#0D2114] flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#14532D] text-xs text-white">2</span>
                {t('step2Rides')}
              </h2>
              <span className="text-xs font-medium text-[#52695B]">{t('perGuestPrice')}</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {(zone?.rides ?? []).map((ride) => {
                const active = selectedRides.includes(ride.id);
                return (
                  <button
                    type="button"
                    key={ride.id}
                    onClick={() => toggleRide(ride.id)}
                    className={`rounded-2xl border p-4 text-left transition-all cursor-pointer flex flex-col justify-between gap-3 ${active
                      ? 'border-[#14532D] bg-[#F2F9EB] ring-2 ring-[#86DC1A]/50'
                      : 'border-[#DCE6DD] bg-white hover:border-[#86DC1A]'
                      }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-[#5A7061]">{ride.durationLabel}</span>
                        <div
                          className={`flex h-5 w-5 items-center justify-center rounded-full border ${active ? 'border-[#14532D] bg-[#86DC1A] text-[#FFFFFF]' : 'border-[#C9D8CB]'
                            }`}
                        >
                          {active && <Check className="h-3 w-3 stroke-[3]" />}
                        </div>
                      </div>
                      <p className="mt-2 font-display text-base font-extrabold text-[#0D2114]">{rideLabel(ride.id, ride.name)}</p>
                      <p className="mt-1 text-xs text-[#52695B]">{ride.tagline}</p>
                    </div>
                    <p className="font-display text-sm font-extrabold text-[#14532D]">+₹{ride.pricePerGuest} {t('perGuestShort')}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Date & Time Slot */}
          <div className="card-elevated rounded-3xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-extrabold text-[#0D2114] flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#14532D] text-xs text-white">3</span>
                {t('step3Slot')}
              </h2>
              <label className="inline-flex items-center gap-2 rounded-full border border-[#DCE6DD] bg-[#F6FAF2] px-4 py-1.5 text-xs font-semibold text-[#102618]">
                <Calendar className="h-3.5 w-3.5 text-[#14532D]" />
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
                    ? 'bg-[#DCF7A8] text-[#143D1D]'
                    : s.congestionLevel === 'MODERATE'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-rose-100 text-rose-800';
                return (
                  <button
                    type="button"
                    key={s.id}
                    onClick={() => setSelectedSlotId(s.id)}
                    className={`rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${active
                      ? 'border-[#14532D] bg-[#F2F9EB] ring-2 ring-[#86DC1A]/50'
                      : 'border-[#DCE6DD] bg-white hover:border-[#86DC1A]'
                      }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-[#0D2114]">{s.label}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${badgeClass}`}>
                        {s.congestionLevel}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs text-[#52695B]">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" /> ~{s.estWaitMinutes}m wait
                      </span>
                      <span className="font-mono">
                        {s.booked}/{s.capacity}
                        {s.discountPct > 0 && (
                          <span className="ml-1.5 font-bold text-[#B85E0B]">-{s.discountPct}%</span>
                        )}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Guests */}
          <div className="card-elevated rounded-3xl p-6 space-y-5">
            <h2 className="text-sm font-extrabold text-[#0D2114] flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#14532D] text-xs text-white">4</span>
              {t('step4Guests')}
            </h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { label: t('adults'), sub: `₹${zone?.basePriceAdult ?? 20}`, value: adultCount, set: setAdultCount },
                { label: t('children'), sub: `₹${zone?.basePriceChild ?? 10}`, value: childCount, set: setChildCount },
                { label: t('seniors'), sub: `₹${zone?.basePriceSenior ?? 10}`, value: seniorCount, set: setSeniorCount },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl border border-[#DCE6DD] bg-[#F8FBF6] p-3.5 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-[#0D2114]">{item.label}</p>
                    <p className="text-xs font-semibold text-[#52695B]">{item.sub}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => item.set(Math.max(0, item.value - 1))}
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-[#CBD8CD] bg-white hover:bg-[#EAF4DF] cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-5 text-center font-mono text-sm font-bold">{item.value}</span>
                    <button
                      type="button"
                      onClick={() => item.set(Math.min(15, item.value + 1))}
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-[#CBD8CD] bg-white hover:bg-[#EAF4DF] cursor-pointer"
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
                placeholder={t('fullNamePlaceholder')}
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                className="w-full rounded-xl border border-[#DCE6DD] bg-[#F8FBF6] px-4 py-3 text-sm outline-none focus:border-[#14532D] focus:bg-white"
              />
              <input
                type="email"
                required
                placeholder={t('emailPlaceholder')}
                value={visitorEmail}
                onChange={(e) => setVisitorEmail(e.target.value)}
                className="w-full rounded-xl border border-[#DCE6DD] bg-[#F8FBF6] px-4 py-3 text-sm outline-none focus:border-[#14532D] focus:bg-white"
              />
            </div>

            <label className="flex items-center justify-between rounded-2xl border border-[#BBE583] bg-[#F2F9EB] p-4 cursor-pointer">
              <div>
                <p className="text-sm font-bold text-[#143D1D]">
                  {t('fastLaneTitle')} (+₹{zone?.fastLaneFee ?? 10}{t('perGuestShort')})
                </p>
                <p className="text-xs text-[#3A6814]">{t('fastLaneDesc')}</p>
              </div>
              <input
                type="checkbox"
                checked={fastLane}
                onChange={(e) => setFastLane(e.target.checked)}
                className="h-5 w-5 accent-[#14532D] cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="panel-forest rounded-3xl p-6 space-y-5 shadow-xl">
            <h3 className="font-display text-2xl font-extrabold border-b border-white/15 pb-3">
              {t('passSummary')}
            </h3>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-emerald-200/80">{t('location')}</span>
                <span className="font-bold text-right">{zone ? zoneLabel(zone.id, zone.name) : ''}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-emerald-200/80">{t('slot')}</span>
                <span className="font-mono text-xs">{slot?.label ?? '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-emerald-200/80">{t('assignedGate')}</span>
                <span className="font-bold text-[#A8F542]">{gate ? gateLabel(gate.id, gate.shortName) : '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-emerald-200/80">{t('guests')}</span>
                <span className="font-mono font-bold">{totalVisitors}</span>
              </div>
            </div>

            <div className="rounded-2xl bg-white/10 p-3.5 text-xs space-y-1">
              <div className="flex justify-between text-emerald-100/80">
                <span>{t('counterLineWait')}</span>
                <span className="font-mono line-through text-rose-300">{slot?.walkinWaitMinutes ?? 24} min</span>
              </div>
              <div className="flex justify-between font-bold text-[#A8F542]">
                <span>{t('qrGateWait')}</span>
                <span className="font-mono">{estWait} min ({t('saves')}{estSaved}m)</span>
              </div>
            </div>

            <div className="space-y-2 border-t border-white/15 pt-4 text-sm">
              <div className="flex justify-between text-emerald-100/80">
                <span>{t('entryTickets')}</span>
                <span className="font-mono">₹{entrySubtotal}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#A8F542]">
                  <span>{t('offPeakDiscount')} ({slot?.discountPct}%)</span>
                  <span className="font-mono">-₹{discount}</span>
                </div>
              )}
              {ridesTotal > 0 && (
                <div className="flex justify-between text-emerald-100/80">
                  <span>{t('ridesLabel')} ({selectedRides.length})</span>
                  <span className="font-mono">₹{ridesTotal}</span>
                </div>
              )}
              {fastLaneTotal > 0 && (
                <div className="flex justify-between text-emerald-100/80">
                  <span>{t('fastLaneTitle')}</span>
                  <span className="font-mono">₹{fastLaneTotal}</span>
                </div>
              )}
              <div className="flex items-baseline justify-between pt-3 border-t border-white/15">
                <span className="text-emerald-200/80">{t('totalPayable')}</span>
                <span className="font-display text-3xl font-extrabold text-white">₹{total}</span>
              </div>
            </div>

            {error && (
              <p className="rounded-xl bg-rose-500/20 border border-rose-400/40 px-3 py-2 text-xs text-rose-100">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || totalVisitors < 1}
              className="btn-lime-pill w-full inline-flex items-center justify-center gap-2 py-3.5 text-sm disabled:opacity-50 cursor-pointer"
            >
              <Ticket className="h-4 w-4" />
              <span>{submitting ? t('generatingPass') : t('generateQrBtn')}</span>
            </button>
          </div>
        </div>
      </div>
    </form>
  );
};

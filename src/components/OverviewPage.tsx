import React, { useMemo, useState } from 'react';
import {
  Anchor,
  ArrowRight,
  Calendar,
  ChevronDown,
  Clock,
  Cloud,
  Database,
  Flame,
  Heart,
  Layers,
  MapPin,
  Mountain,
  QrCode,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Ticket,
  TrainFront,
  TrendingDown,
  Users,
  Zap,
} from 'lucide-react';
import type { DashboardMetrics, NavTab, ParkZoneId } from '../types';

export interface BookingPrefill {
  zone: ParkZoneId;
  date?: string;
  adults?: number;
  children?: number;
  rideId?: string;
}

interface OverviewPageProps {
  metrics: DashboardMetrics | null;
  loading?: boolean;
  onNavigate: (tab: NavTab) => void;
  onBookWithPrefill: (prefill: BookingPrefill) => void;
}

const ZONE_MEDIA: Record<
  ParkZoneId,
  { img: string; rating: string; reviews: number; badge: string; hours: string }
> = {
  'jn-zoo': {
    img: '/images/jn-zoo.jpg',
    rating: '4.9',
    reviews: 312,
    badge: 'Flagship Zoo',
    hours: '9:00 AM – 5:00 PM',
  },
  'city-park': {
    img: '/images/city-park.jpg',
    rating: '4.8',
    reviews: 248,
    badge: 'Most Popular',
    hours: '6:00 AM – 7:00 PM',
  },
  'garga-dam': {
    img: '/images/garga-dam.jpg',
    rating: '4.7',
    reviews: 164,
    badge: 'Scenic Dam',
    hours: '7:00 AM – 6:00 PM',
  },
  'sec11-park': {
    img: '/images/sec11-park.jpg',
    rating: '4.6',
    reviews: 118,
    badge: 'Tiranga Park',
    hours: '11:00 AM – 8:00 PM',
  },
};

const RIDES_SHOWCASE = [
  {
    id: 'boat-riding',
    name: 'Boat Riding',
    price: 50,
    duration: '20 min',
    zone: 'city-park' as ParkZoneId,
    img: '/images/ride-boating.jpg',
    desc: 'Relaxing paddle & family boat rides across emerald park lakes at golden hour.',
    icon: Anchor,
    tag: 'Family Favorite',
  },
  {
    id: 'bull-ride',
    name: 'Bull Ride',
    price: 40,
    duration: '5 min',
    zone: 'sec11-park' as ParkZoneId,
    img: '/images/sec11-park.jpg',
    desc: 'High-energy mechanical rodeo bull thrill arena with cushioned safety mats.',
    icon: Flame,
    tag: 'Thrill Ride',
  },
  {
    id: 'rope-ascending',
    name: 'Rope Ascending',
    price: 60,
    duration: '15 min',
    zone: 'city-park' as ParkZoneId,
    img: '/images/ride-adventure.jpg',
    desc: 'Harnessed climbing & elevated rope adventure with trained park guides.',
    icon: Mountain,
    tag: 'Adventure',
  },
  {
    id: 'toy-train',
    name: 'Mowgli Express',
    price: 20,
    duration: '15 min',
    zone: 'jn-zoo' as ParkZoneId,
    img: '/images/jn-zoo.jpg',
    desc: 'Classic miniature zoo train looping around shaded wildlife enclosures.',
    icon: TrainFront,
    tag: 'Kids Hit',
  },
];

const FILTERS = ['All', 'Zoo', 'Parks', 'Boat Riding', 'Bull Ride', 'Rope Ascending'] as const;
type FilterKey = (typeof FILTERS)[number];

export const OverviewPage: React.FC<OverviewPageProps> = ({
  metrics,
  loading = false,
  onNavigate,
  onBookWithPrefill,
}) => {
  const [heroZone, setHeroZone] = useState<ParkZoneId>('jn-zoo');
  const [heroDate, setHeroDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [heroAdults, setHeroAdults] = useState(2);
  const [heroChildren, setHeroChildren] = useState(2);

  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterKey>('All');
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});

  const kpis = metrics?.kpis;
  const gates = metrics?.gates ?? [];
  const zones = metrics?.zones ?? [];

  const filteredZones = useMemo(() => {
    return zones.filter((z) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        z.name.toLowerCase().includes(q) ||
        z.sector.toLowerCase().includes(q) ||
        z.rides.some((r) => r.name.toLowerCase().includes(q));

      if (!matchesSearch) return false;
      if (activeFilter === 'All') return true;
      if (activeFilter === 'Zoo') return z.category === 'ZOO';
      if (activeFilter === 'Parks') return z.category === 'PARK';
      return z.rides.some((r) => r.name.toLowerCase() === activeFilter.toLowerCase());
    });
  }, [zones, search, activeFilter]);

  const handleHeroSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onBookWithPrefill({
      zone: heroZone,
      date: heroDate,
      adults: heroAdults,
      children: heroChildren,
    });
  };

  return (
    <div className="space-y-0">
      {/* 1. ILLUSTRATED FOREST HERO — inspired by Orely Zoo reference */}
      <section className="relative min-h-[640px] sm:min-h-[700px] w-full overflow-hidden flex items-center justify-center bg-[#0B2918]">
        <img
          src="/images/hero-parkozoo.jpg"
          alt="Illustrated jungle canopy with toucan, monkey, deer, and birds framing Parkozoo"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-[#0B2918]/25" />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0B2918]/65 to-transparent" />

        <div className="relative mx-auto w-full max-w-5xl px-5 sm:px-8 pt-24 pb-16 text-center space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/12 px-4 py-1.5 text-xs font-semibold text-[#F8DF8B] border border-white/20 backdrop-blur-sm animate-fade-up">
            <Sparkles className="h-3.5 w-3.5 text-[#EB8A2E]" />
            <span>Zero Ticket Lines · Parks ₹20 · Zoo ₹30</span>
          </div>

          <h1 className="font-hero text-5xl sm:text-6xl lg:text-[72px] font-bold uppercase leading-[1.03] tracking-wide text-[#F8DF8B] drop-shadow-[0_6px_18px_rgba(0,0,0,0.45)] animate-fade-up">
            Explore The <br className="hidden sm:block" />
            Wild With Us!
          </h1>

          <p className="mx-auto max-w-xl text-sm sm:text-base font-medium leading-relaxed text-white/90 drop-shadow-sm animate-fade-up-delay">
            Let’s plan your queue-less day across parks, biological zoo &amp; amusement rides with instant QR entry passes.
          </p>

          {/* Iconic Floating White Pill Booking Bar */}
          <form
            onSubmit={handleHeroSubmit}
            className="mx-auto mt-8 max-w-4xl rounded-3xl sm:rounded-full bg-white p-2.5 sm:p-2 shadow-2xl shadow-black/30 animate-fade-up-delay"
          >
            <div className="grid gap-2 sm:grid-cols-12 sm:items-center text-left">
              {/* Location */}
              <label className="sm:col-span-4 flex items-center gap-3 rounded-2xl sm:rounded-full px-4 py-2.5 hover:bg-[#F3F8F5] transition-colors cursor-pointer">
                <MapPin className="h-5 w-5 shrink-0 text-[#114027]" />
                <div className="min-w-0 flex-1">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#627D6D]">
                    Choose Park / Zoo
                  </span>
                  <div className="relative flex items-center">
                    <select
                      value={heroZone}
                      onChange={(e) => setHeroZone(e.target.value as ParkZoneId)}
                      className="w-full appearance-none bg-transparent pr-5 text-sm font-bold text-[#0E2618] outline-none cursor-pointer truncate"
                    >
                      <option value="jn-zoo">J.N. Biological Park (₹30)</option>
                      <option value="city-park">City Park (₹20)</option>
                      <option value="garga-dam">Garga Dam Eco Park (₹20)</option>
                      <option value="sec11-park">Surya Surovar Park (₹20)</option>
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-0 h-4 w-4 text-[#627D6D]" />
                  </div>
                </div>
              </label>

              {/* Date */}
              <label className="sm:col-span-3 flex items-center gap-3 rounded-2xl sm:rounded-full px-4 py-2.5 sm:border-l border-[#E5EFE8] hover:bg-[#F3F8F5] transition-colors cursor-pointer">
                <Calendar className="h-5 w-5 shrink-0 text-[#114027]" />
                <div className="min-w-0 flex-1">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#627D6D]">
                    Date
                  </span>
                  <input
                    type="date"
                    value={heroDate}
                    onChange={(e) => setHeroDate(e.target.value)}
                    className="w-full bg-transparent text-sm font-bold text-[#0E2618] outline-none cursor-pointer"
                  />
                </div>
              </label>

              {/* Visitors */}
              <div className="sm:col-span-3 flex items-center gap-3 rounded-2xl sm:rounded-full px-4 py-2.5 sm:border-l border-[#E5EFE8] hover:bg-[#F3F8F5] transition-colors">
                <Users className="h-5 w-5 shrink-0 text-[#114027]" />
                <div className="min-w-0 flex-1">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#627D6D]">
                    Visitors
                  </span>
                  <div className="flex items-center gap-2 text-xs font-bold text-[#0E2618]">
                    <select
                      value={heroAdults}
                      onChange={(e) => setHeroAdults(Number(e.target.value))}
                      className="bg-transparent outline-none cursor-pointer"
                      aria-label="Adults"
                    >
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <option key={n} value={n}>{n} Adult{n > 1 ? 's' : ''}</option>
                      ))}
                    </select>
                    <span className="text-[#B8C7BE]">·</span>
                    <select
                      value={heroChildren}
                      onChange={(e) => setHeroChildren(Number(e.target.value))}
                      className="bg-transparent outline-none cursor-pointer"
                      aria-label="Children"
                    >
                      {[0, 1, 2, 3, 4].map((n) => (
                        <option key={n} value={n}>{n} Child</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="sm:col-span-2 p-1">
                <button
                  type="submit"
                  className="btn-forest w-full py-3.5 px-4 text-sm whitespace-nowrap cursor-pointer"
                >
                  Buy tickets
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* 2. LIVE METRICS STRIP */}
      <section className="relative z-10 -mt-8 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {loading || !kpis
            ? Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="card-surface rounded-2xl p-5 space-y-2.5">
                  <div className="skeleton h-3 w-24 rounded" />
                  <div className="skeleton h-8 w-20 rounded" />
                  <div className="skeleton h-3 w-36 rounded" />
                </div>
              ))
            : [
                {
                  label: 'Avg QR Gate Wait',
                  value: `${kpis.avgWaitMin} min`,
                  sub: `vs ${kpis.avgWalkinWaitMin} min ticket line`,
                  icon: Clock,
                },
                {
                  label: 'Congestion Reduced',
                  value: `${kpis.congestionReliefPct}%`,
                  sub: 'Smart routing across 4 gates',
                  icon: TrendingDown,
                },
                {
                  label: 'Visitors Today',
                  value: String(kpis.totalVisitorsBooked),
                  sub: `${kpis.totalCheckedIn} checked in via QR`,
                  icon: Users,
                },
                {
                  label: 'Entry Starts At',
                  value: '₹20',
                  sub: 'Parks ₹20 · Zoo ₹30 · Rides +₹20',
                  icon: Ticket,
                },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.label} className="card-surface card-lift rounded-2xl p-5 flex items-start justify-between">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#5A7564]">{stat.label}</p>
                      <p className="mt-1.5 font-hero text-3xl font-bold text-[#0B2918]">{stat.value}</p>
                      <p className="mt-1 text-xs text-[#5A7564]">{stat.sub}</p>
                    </div>
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF4E8] text-[#EB8A2E] border border-[#F5D5B2]">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                );
              })}
        </div>
      </section>

      {/* 3. PARKS & ZOO COLLECTION */}
      <section id="parks" className="mx-auto max-w-7xl px-5 sm:px-8 py-20 space-y-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF4E8] border border-[#F5D5B2] px-3 py-1 text-xs font-bold text-[#B85E0B]">
              <MapPin className="h-3.5 w-3.5" /> Bokaro Steel City Destinations
            </span>
            <h2 className="font-hero text-3xl sm:text-4xl font-bold text-[#0B2918]">
              Parks &amp; Zoo Open Today
            </h2>
            <p className="max-w-xl text-sm text-[#4F6B5A]">
              Pick a destination, check live crowd status, and bundle optional rides into one instant QR pass.
            </p>
          </div>

          <div className="flex w-full max-w-xs items-center rounded-full border border-[#D4E2D8] bg-white pl-4 pr-2 py-1.5 shadow-xs focus-within:border-[#114027]">
            <Search className="h-4 w-4 text-[#6B8475] shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search parks or rides..."
              className="flex-1 bg-transparent px-2.5 text-sm text-[#0E2618] placeholder:text-[#7E9486] outline-none"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="rounded-full bg-[#EDF4EF] px-2 py-0.5 text-[11px] font-semibold text-[#114027] cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => {
            const active = activeFilter === f;
            return (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#114027] text-white shadow-sm'
                    : 'border border-[#DCE7DF] bg-white text-[#234532] hover:border-[#114027]/40 hover:bg-[#F2F8F4]'
                }`}
              >
                {f}
              </button>
            );
          })}
        </div>

        {/* Cards Grid or Empty State */}
        {loading && zones.length === 0 ? (
          <div className="grid gap-6 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="card-surface rounded-3xl p-4 space-y-4">
                <div className="skeleton h-60 w-full rounded-2xl" />
                <div className="skeleton h-6 w-2/3 rounded" />
                <div className="skeleton h-4 w-1/2 rounded" />
              </div>
            ))}
          </div>
        ) : filteredZones.length === 0 ? (
          <div className="card-surface rounded-3xl p-12 text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF4E8] text-[#EB8A2E]">
              <Search className="h-7 w-7" />
            </div>
            <h3 className="font-hero text-2xl font-bold text-[#0B2918]">No matching parks or rides</h3>
            <p className="text-sm text-[#5A7564] max-w-md mx-auto">
              We couldn’t find anything for “{search || activeFilter}”. Try clearing your filter to explore all 4 Bokaro destinations.
            </p>
            <button
              onClick={() => {
                setSearch('');
                setActiveFilter('All');
              }}
              className="btn-orange px-6 py-2.5 text-sm cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {filteredZones.map((zone) => {
              const media = ZONE_MEDIA[zone.id];
              const bestGateObj = gates.find(
                (g) => g.gate_id === (zone.bestGate ?? zone.recommendedGate)
              );
              const isFav = Boolean(favorites[zone.id]);

              return (
                <article
                  key={zone.id}
                  className="card-surface card-lift group overflow-hidden rounded-3xl p-3 flex flex-col"
                >
                  <div className="relative h-64 w-full overflow-hidden rounded-2xl bg-[#E7F0EA]">
                    <img
                      src={media.img}
                      alt={zone.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B2918]/75 via-transparent to-black/15" />

                    <span className="absolute top-3.5 left-3.5 rounded-full bg-[#EB8A2E] px-3 py-1 text-[11px] font-bold text-white shadow-sm">
                      {media.badge}
                    </span>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setFavorites((prev) => ({ ...prev, [zone.id]: !prev[zone.id] }));
                      }}
                      className="absolute top-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#114027] shadow-sm transition-transform hover:scale-110 cursor-pointer"
                      aria-label={`Save ${zone.name}`}
                    >
                      <Heart className={`h-4 w-4 ${isFav ? 'fill-[#EB8A2E] text-[#EB8A2E]' : ''}`} />
                    </button>

                    <div className="absolute bottom-3.5 left-3.5 right-3.5 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-white">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1">
                          <Star className="h-3.5 w-3.5 fill-[#F8DF8B] text-[#F8DF8B]" /> {media.rating}
                        </span>
                        <span className="text-white/80">({media.reviews})</span>
                      </div>
                      <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-bold text-[#114027]">
                        {bestGateObj?.est_wait_minutes ?? 3} min QR wait
                      </span>
                    </div>
                  </div>

                  <div className="flex-1 p-4 flex flex-col justify-between gap-4">
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-hero text-xl font-bold text-[#0B2918]">{zone.name}</h3>
                          <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#5A7564]">
                            <MapPin className="h-3.5 w-3.5 text-[#EB8A2E]" /> {zone.sector} · {media.hours}
                          </p>
                        </div>
                      </div>
                      <p className="text-xs leading-relaxed text-[#4F6B5A]">{zone.description}</p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {zone.rides.map((r) => (
                          <span
                            key={r.id}
                            className="rounded-full border border-[#DCE7DF] bg-[#F2F8F4] px-2.5 py-1 text-[11px] font-semibold text-[#185534]"
                          >
                            {r.name} · ₹{r.pricePerGuest}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#E6EFE8]">
                      <div>
                        <span className="font-hero text-2xl font-bold text-[#0B2918]">
                          ₹{zone.basePriceAdult}
                        </span>
                        <span className="text-xs font-medium text-[#5A7564]"> / adult entry</span>
                      </div>
                      <button
                        onClick={() => onBookWithPrefill({ zone: zone.id })}
                        className="btn-forest inline-flex items-center gap-1.5 px-5 py-2.5 text-sm cursor-pointer"
                      >
                        Book Pass <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. AMUSEMENT RIDES & ATTRACTIONS */}
      <section className="bg-[#EEF5F0] py-20 border-y border-[#DCE7DF]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 space-y-10">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#F5D5B2] px-3 py-1 text-xs font-bold text-[#B85E0B]">
              <Sparkles className="h-3.5 w-3.5 text-[#EB8A2E]" /> Add-On Fun
            </span>
            <h2 className="font-hero text-3xl sm:text-4xl font-bold text-[#0B2918]">
              Rides &amp; Attractions
            </h2>
            <p className="text-sm text-[#4F6B5A]">
              Bundle amusement rides right inside your QR entry pass — no separate ride counter queues!
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {RIDES_SHOWCASE.map((ride) => {
              const Icon = ride.icon;
              return (
                <div
                  key={ride.id}
                  className="card-surface card-lift group overflow-hidden rounded-3xl flex flex-col"
                >
                  <div className="relative h-44 overflow-hidden bg-[#DCE7DF]">
                    <img
                      src={ride.img}
                      alt={ride.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B2918]/75 via-transparent to-transparent" />
                    <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-bold text-[#114027]">
                      {ride.tag}
                    </span>
                    <div className="absolute bottom-3 left-3 flex h-8 w-8 items-center justify-center rounded-xl bg-[#EB8A2E] text-white shadow">
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <div className="flex-1 p-4 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-hero text-lg font-bold text-[#0B2918]">{ride.name}</h3>
                        <span className="text-[11px] font-semibold text-[#627D6D]">{ride.duration}</span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#4F6B5A]">{ride.desc}</p>
                    </div>
                    <div className="flex items-center justify-between pt-2.5 border-t border-[#E6EFE8]">
                      <span className="font-hero text-xl font-bold text-[#114027]">
                        ₹{ride.price}<span className="text-[11px] font-sans font-medium text-[#5A7564]"> / guest</span>
                      </span>
                      <button
                        onClick={() => onBookWithPrefill({ zone: ride.zone, rideId: ride.id })}
                        className="inline-flex items-center gap-1 rounded-full bg-[#FFF4E8] border border-[#F5D5B2] px-3 py-1.5 text-xs font-bold text-[#B85E0B] hover:bg-[#EB8A2E] hover:text-white transition-colors cursor-pointer"
                      >
                        Add <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. HOW IT WORKS */}
      <section className="mx-auto max-w-7xl px-5 sm:px-8 py-20 space-y-10">
        <div className="text-center space-y-2 max-w-xl mx-auto">
          <h2 className="font-hero text-3xl sm:text-4xl font-bold text-[#0B2918]">
            How Queue-Less Entry Works
          </h2>
          <p className="text-sm text-[#4F6B5A]">Three quick steps from planning to stepping inside.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              step: '01',
              title: 'Pick Park, Rides & Slot',
              desc: 'Select a low-congestion hourly window with smart off-peak discounts and optional rides.',
              icon: Calendar,
            },
            {
              step: '02',
              title: 'Get Instant QR Pass',
              desc: 'Receive a scannable pass routed to the fastest open gate. Download PNG or print anytime.',
              icon: QrCode,
            },
            {
              step: '03',
              title: 'Walk Straight In',
              desc: 'Show your QR code at the Express Gate for sub-second verification and zero counter wait.',
              icon: ShieldCheck,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="card-surface rounded-3xl p-7 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#114027] text-[#F8DF8B]">
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="font-hero text-3xl font-bold text-[#DCE7DF]">{item.step}</span>
                </div>
                <h3 className="font-hero text-xl font-bold text-[#0B2918]">{item.title}</h3>
                <p className="text-sm leading-relaxed text-[#4F6B5A]">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. OLAKE LAKEHOUSE BANNER */}
      <section className="mx-auto max-w-7xl px-5 sm:px-8 pb-20">
        <div className="panel-forest rounded-3xl p-8 sm:p-10 shadow-xl space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#F8DF8B]">
                <Database className="h-3.5 w-3.5 text-[#EB8A2E]" /> Data Engineering Under The Hood
              </span>
              <h2 className="font-hero text-3xl font-bold text-white">
                Powered by OLake Lakehouse
              </h2>
            </div>
            <button
              onClick={() => onNavigate('pipeline')}
              className="btn-orange inline-flex items-center gap-2 px-5 py-2.5 text-sm cursor-pointer"
            >
              Open OLake Studio <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { title: 'Apache Kafka', desc: 'Live strict_cdc streams for bookings, scans & wait pings.', icon: Zap },
              { title: 'S3 / MinIO Batch', desc: 'Historical footfall Parquet archives & CSV uploads.', icon: Cloud },
              { title: 'OLake Go Engine', desc: 'JSON normalization, booking_id upsert dedup & partitioning.', icon: Layers },
              { title: 'Iceberg & Parquet', desc: 'ACID snapshots, time-travel & real .parquet exports.', icon: ShieldCheck },
            ].map((node) => {
              const Icon = node.icon;
              return (
                <div
                  key={node.title}
                  className="rounded-2xl border border-white/12 bg-white/6 p-5 space-y-2.5 backdrop-blur-xs"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EB8A2E] text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-hero text-base font-bold text-white">{node.title}</h3>
                  <p className="text-xs leading-relaxed text-emerald-100/75">{node.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};

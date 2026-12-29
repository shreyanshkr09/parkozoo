import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Cloud,
  Database,
  Heart,
  Layers,
  MapPin,
  QrCode,
  Search,
  ShieldCheck,
  Star,
  Zap,
} from 'lucide-react';
import type { DashboardMetrics, NavTab, ParkZoneId } from '../types';

interface OverviewPageProps {
  metrics: DashboardMetrics | null;
  onNavigate: (tab: NavTab) => void;
  onBookZone: (zone: ParkZoneId) => void;
}

const ZONE_MEDIA: Record<ParkZoneId, { img: string; rating: string; reviews: number; distance: string; badge: string }> = {
  'jn-zoo': {
    img: '/images/jn-zoo.jpg',
    rating: '4.9',
    reviews: 312,
    distance: '10 min from Bokaro Centre',
    badge: 'Flagship Zoo',
  },
  'city-park': {
    img: '/images/city-park.jpg',
    rating: '4.8',
    reviews: 248,
    distance: '8 min from Sector 4',
    badge: 'Most Popular',
  },
  'garga-dam': {
    img: '/images/garga-dam.jpg',
    rating: '4.7',
    reviews: 164,
    distance: '25 min via NH-23',
    badge: 'Sunset Escape',
  },
  'sec11-park': {
    img: '/images/sec11-park.jpg',
    rating: '4.6',
    reviews: 118,
    distance: '8 min from Camp 2',
    badge: 'Tiranga Park',
  },
};

const FILTERS = ['All', 'Zoo', 'Parks', 'Boat Riding', 'Bull Ride', 'Rope Ascending'] as const;
type FilterKey = (typeof FILTERS)[number];

export const OverviewPage: React.FC<OverviewPageProps> = ({ metrics, onNavigate, onBookZone }) => {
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

  const scrollToFeatured = () => {
    document.getElementById('featured-parks')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="space-y-0">
      {/* 1. HERO — inspired by Reference Image 1 */}
      <section className="relative -mt-[76px] min-h-[600px] sm:min-h-[650px] w-full overflow-hidden flex items-center">
        <img
          src="/images/hero-bokaro.jpg"
          alt="Lush misty lake and park sanctuary in Bokaro"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#092113]/85 via-[#0B2817]/55 to-[#092113]/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#092113]/75 via-transparent to-[#092113]/40" />

        <div className="relative mx-auto w-full max-w-7xl px-5 sm:px-8 pt-28 pb-16">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            {/* Search Pill matching left floating search bar */}
            <div className="lg:col-span-5 flex flex-col gap-4 items-start">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-emerald-100 backdrop-blur-md border border-white/20">
                <span className="h-2 w-2 rounded-full bg-[#86DC1A] animate-pulse-soft" />
                <span>Live Avg QR Wait: {kpis?.avgWaitMin ?? 4.8} min · -{kpis?.congestionReliefPct ?? 78}% line</span>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  scrollToFeatured();
                }}
                className="flex w-full max-w-md items-center rounded-full bg-white/85 pl-5 pr-2 py-1.5 shadow-2xl backdrop-blur-md"
              >
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search parks, zoo, boat or bull ride..."
                  className="flex-1 bg-transparent text-sm font-medium text-[#102618] placeholder:text-[#4F6657] outline-none"
                />
                <button
                  type="submit"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#14532D] text-white hover:bg-[#0D391E] transition-colors cursor-pointer"
                  aria-label="Search parks"
                >
                  <Search className="h-4 w-4" />
                </button>
              </form>
            </div>

            {/* Right Bold Headline matching reference 1 */}
            <div className="lg:col-span-7 text-white space-y-5">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[62px] font-extrabold leading-[1.06] tracking-tight drop-shadow-sm">
                Explore Bokaro <br />
                Parks Queue-Free
              </h1>
              <p className="max-w-lg text-base sm:text-lg leading-relaxed text-emerald-50/90">
                Book ₹20 park &amp; ₹30 zoo QR passes with instant ride add-ons, check live crowd levels, and walk straight in.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={scrollToFeatured}
                  className="btn-lime-pill px-7 py-3.5 text-sm shadow-lg cursor-pointer"
                >
                  Explore Parks &amp; Zoo
                </button>
                <button
                  onClick={() => onNavigate('operations')}
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur-md hover:bg-white/20 transition-colors cursor-pointer"
                >
                  <Clock className="h-4 w-4 text-[#A8F542]" />
                  <span>Check Live Crowd</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. EXPERIENCE BENTO GRID — inspired by Reference Image 2 */}
      <section className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 space-y-10">
          <div className="text-center space-y-2.5 max-w-2xl mx-auto">
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#0D2114]">
              Everything You Need For A Queue-Less Day Out
            </h2>
            <p className="text-sm sm:text-base font-semibold text-[#5E9E12]">
              Skip crowded counters. Let timed slots, QR gates, and Bokaro’s greenery do the rest.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-12">
            {/* Tall Left Feature */}
            <button
              onClick={() => onBookZone('jn-zoo')}
              className="group relative md:col-span-7 min-h-[340px] sm:min-h-[420px] overflow-hidden rounded-3xl text-left shadow-md cursor-pointer"
            >
              <img
                src="/images/jn-zoo.jpg"
                alt="Jawaharlal Nehru Biological Park"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#081C10]/90 via-[#081C10]/25 to-transparent" />
              <div className="absolute bottom-0 left-0 p-7 text-white max-w-md">
                <span className="inline-block rounded-full bg-[#86DC1A] px-3 py-1 text-[11px] font-bold text-[#0D2615] mb-3">
                  ₹30 Zoo Entry
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight">
                  Morning Walks at Bokaro Biological Park
                </h3>
                <p className="mt-2 text-sm text-emerald-50/85">
                  No long Sector 4 ticket queue. Scan your QR pass and step straight into Jharkhand’s largest zoo.
                </p>
              </div>
            </button>

            {/* Right Stacked Cards */}
            <div className="md:col-span-5 flex flex-col gap-5">
              <button
                onClick={() => onBookZone('city-park')}
                className="group relative flex-1 min-h-[200px] overflow-hidden rounded-3xl text-left shadow-md cursor-pointer"
              >
                <img
                  src="/images/ride-boating.jpg"
                  alt="Boat riding at City Park Bokaro"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#081C10]/85 via-[#081C10]/20 to-transparent" />
                <div className="absolute bottom-0 left-0 p-6 text-white">
                  <h3 className="font-display text-xl font-extrabold">Lake Boating &amp; Bull Ride</h3>
                  <p className="mt-1 text-xs text-emerald-50/85">Bundle rides right inside your QR pass.</p>
                </div>
              </button>

              <button
                onClick={() => onBookZone('sec11-park')}
                className="group relative flex-1 min-h-[200px] overflow-hidden rounded-3xl text-left shadow-md cursor-pointer"
              >
                <img
                  src="/images/ride-adventure.jpg"
                  alt="Nature walks and rope ascending"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#081C10]/85 via-[#081C10]/20 to-transparent" />
                <div className="absolute bottom-0 left-0 p-6 text-white">
                  <h3 className="font-display text-xl font-extrabold">Rope Ascending &amp; Forest Trails</h3>
                  <p className="mt-1 text-xs text-emerald-50/85">Timed slots prevent crowded ride decks.</p>
                </div>
              </button>
            </div>

            {/* Bottom Wide Panoramic Banner */}
            <button
              onClick={() => onBookZone('garga-dam')}
              className="group relative md:col-span-12 min-h-[160px] sm:min-h-[190px] overflow-hidden rounded-3xl text-left shadow-md cursor-pointer"
            >
              <img
                src="/images/garga-dam.jpg"
                alt="Sunset at Garga Dam Bokaro"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#081C10]/90 via-[#081C10]/45 to-transparent" />
              <div className="absolute inset-0 flex items-center justify-between px-7 sm:px-10 text-white">
                <div>
                  <h3 className="font-display text-2xl sm:text-3xl font-extrabold">Moments worth remembering</h3>
                  <p className="mt-1 text-sm text-emerald-50/85">
                    Golden sunsets at Garga Dam — spend time with family, not in ticket lines.
                  </p>
                </div>
                <span className="hidden sm:inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-xs font-bold backdrop-blur-md group-hover:bg-[#86DC1A] group-hover:text-[#0D2615] transition-colors">
                  Book ₹20 Pass <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* 3. FEATURED PARKS & ZOO — inspired by Reference Image 3 (deep forest band + white cards) */}
      <section id="featured-parks" className="bg-[#0F2B1A] py-16 sm:py-24 text-white">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 space-y-8">
          <div className="space-y-2">
            <p className="text-sm font-bold text-[#86DC1A]">Featured Passes</p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
              Parks &amp; zoo open today in Bokaro
            </h2>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-2.5">
            {FILTERS.map((f) => {
              const active = activeFilter === f;
              return (
                <button
                  key={f}
                  onClick={() => setActiveFilter(f)}
                  className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${active
                    ? 'bg-[#86DC1A] text-[#0D2615] shadow-md'
                    : 'bg-white/90 text-[#102618] hover:bg-white'
                    }`}
                >
                  {f}
                </button>
              );
            })}
          </div>

          {/* White Cards Grid */}
          <div className="grid gap-6 md:grid-cols-2">
            {filteredZones.map((zone) => {
              const media = ZONE_MEDIA[zone.id];
              const bestGateObj = gates.find((g) => g.gate_id === (zone.bestGate ?? zone.recommendedGate));
              const isFav = Boolean(favorites[zone.id]);

              return (
                <div
                  key={zone.id}
                  className="overflow-hidden rounded-3xl bg-white p-3 text-[#102618] shadow-xl transition-transform hover:-translate-y-1"
                >
                  <div className="relative h-60 w-full overflow-hidden rounded-2xl">
                    <img
                      src={media.img}
                      alt={zone.name}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/20" />

                    <span className="absolute top-3.5 left-3.5 rounded-full bg-[#DCF7A8] px-3 py-1 text-xs font-bold text-[#143D1D]">
                      {media.badge}
                    </span>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setFavorites((prev) => ({ ...prev, [zone.id]: !prev[zone.id] }));
                      }}
                      className="absolute top-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 backdrop-blur text-[#14532D] hover:bg-white cursor-pointer"
                      aria-label="Save favorite"
                    >
                      <Heart className={`h-4 w-4 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
                    </button>

                    <div className="absolute bottom-3.5 left-3.5 flex items-center gap-2 text-xs font-semibold text-white">
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {media.rating}
                      </span>
                      <span className="text-white/80">({media.reviews} Reviews)</span>
                      <span className="rounded-full bg-[#86DC1A]/90 px-2 py-0.5 text-[10px] font-bold text-[#0D2615]">
                        {bestGateObj?.est_wait_minutes ?? 3}m wait
                      </span>
                    </div>
                  </div>

                  <div className="p-4 space-y-3">
                    <div>
                      <h3 className="font-display text-xl font-extrabold text-[#0D2114]">{zone.name}</h3>
                      <p className="mt-1 inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#52695B]">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#14532D]" /> {zone.sector}, Bokaro Steel City
                          {zone.landmark ? ` · ${zone.landmark}` : ''}
                        </span>
                        {zone.hours && (
                          <span className="inline-flex items-center gap-1 text-[#2E5E12]">
                            <Clock className="h-3 w-3" /> {zone.hours}
                          </span>
                        )}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {zone.rides.map((r) => (
                        <span
                          key={r.id}
                          className="rounded-full bg-[#F1F6F1] px-2.5 py-1 text-[11px] font-semibold text-[#23432F]"
                        >
                          {r.name} · ₹{r.pricePerGuest}
                        </span>
                      ))}
                      <span className="rounded-full bg-[#E9F9D2] px-2.5 py-1 text-[11px] font-semibold text-[#2E5E12]">
                        QR Express Gate
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#E6EEE7]">
                      <div>
                        <span className="font-display text-2xl font-extrabold text-[#0D2114]">
                          ₹{zone.basePriceAdult}
                        </span>
                        <span className="text-xs font-medium text-[#5A7061]"> / Entry</span>
                      </div>

                      <button
                        onClick={() => onBookZone(zone.id)}
                        className="btn-lime-pill px-5 py-2.5 text-sm cursor-pointer"
                      >
                        Book Pass
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. DESTINATIONS SHOWCASE — inspired by Reference Image 4 (soft mint background) */}
      <section className="bg-[#F2F9EB] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 space-y-10">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0D2114]">
              Where do you want to explore?
            </h2>
            <p className="text-sm sm:text-base text-[#365441]">
              Handpicked Bokaro destinations for wildlife mornings, island boating, and sunset dam picnics.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {zones.slice(0, 3).map((zone) => {
              const media = ZONE_MEDIA[zone.id];
              return (
                <button
                  key={zone.id}
                  onClick={() => onBookZone(zone.id)}
                  className="group relative h-[360px] overflow-hidden rounded-3xl text-left shadow-lg cursor-pointer"
                >
                  <img
                    src={media.img}
                    alt={zone.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                  <div className="absolute bottom-0 left-0 p-6 text-white space-y-2">
                    <span className="inline-block rounded-full bg-[#86DC1A] px-3 py-1 text-xs font-bold text-[#0D2615]">
                      {zone.bookedToday ?? 0}+ booked today
                    </span>
                    <h3 className="font-display text-2xl font-extrabold flex items-center gap-1.5">
                      <MapPin className="h-5 w-5 text-[#A8F542]" /> {zone.id === 'jn-zoo' ? 'Bokaro Zoo' : zone.name}
                    </h3>
                    <p className="text-xs font-medium text-white/85 flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" /> {media.distance}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="text-center">
            <button
              onClick={() => onNavigate('book')}
              className="inline-flex items-center gap-2 text-base font-bold text-[#14532D] hover:text-[#0B321A] transition-colors cursor-pointer"
            >
              <span>Book Any Park &amp; Ride Pass</span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#14532D]">
                <ArrowRight className="h-4 w-4" />
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* 5. HOW QUEUE-LESS ENTRY WORKS */}
      <section className="bg-[#0F2B1A] py-16 text-white">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#86DC1A]">
                Simple &amp; Fast
              </p>
              <h2 className="mt-1 font-display text-3xl font-extrabold">
                How Queue-Less Entry Works
              </h2>
            </div>
            <button
              onClick={() => onNavigate('book')}
              className="btn-lime-pill inline-flex items-center gap-2 px-5 py-2.5 text-sm cursor-pointer"
            >
              <span>Book Your Pass</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {[
              { step: '01', title: 'Choose Park & Rides', desc: 'Pick J.N. Zoo, City Park, Garga Dam or Surya Surovar Park, add Boat, Bull or Rope rides, and choose a quieter slot.', icon: Layers },
              { step: '02', title: 'Get Instant QR Pass', desc: 'Download or print your single QR pass — automatically routed to the least crowded gate right now.', icon: QrCode },
              { step: '03', title: 'Scan & Walk Straight In', desc: 'Skip the paper-ticket counter completely and enter through the Express QR lane in under a second.', icon: ShieldCheck },
            ].map((node) => {
              const Icon = node.icon;
              return (
                <div
                  key={node.step}
                  className="rounded-2xl border border-white/15 bg-white/5 p-6 space-y-3 backdrop-blur-sm"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#86DC1A] text-[#0D2615]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-xs font-bold text-[#A8F542]">{node.step}</span>
                  </div>
                  <h3 className="font-display text-lg font-bold">{node.title}</h3>
                  <p className="text-sm leading-relaxed text-emerald-100/75">{node.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};

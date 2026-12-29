import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Heart,
  Layers,
  MapPin,
  QrCode,
  Search,
  ShieldCheck,
  Star,
} from 'lucide-react';
import type { DashboardMetrics, NavTab, ParkZoneId } from '../types';
import { usePreferences } from '../context/PreferencesContext';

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

const FILTER_DEFS = [
  { key: 'All', labelKey: 'filterAll' as const },
  { key: 'Zoo', labelKey: 'filterZoo' as const },
  { key: 'Parks', labelKey: 'filterParks' as const },
  { key: 'Boat Riding', labelKey: 'filterBoat' as const },
  { key: 'Bull Ride', labelKey: 'filterBull' as const },
  { key: 'Rope Ascending', labelKey: 'filterRope' as const },
];

export const OverviewPage: React.FC<OverviewPageProps> = ({ metrics, onNavigate, onBookZone }) => {
  const { t, zoneLabel, rideLabel, badgeLabel } = usePreferences();
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<string>('All');
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});

  const kpis = metrics?.kpis;
  const gates = metrics?.gates ?? [];
  const zones = metrics?.zones ?? [];

  const filteredZones = useMemo(() => {
    return zones.filter((z) => {
      const q = search.trim().toLowerCase();
      const localized = zoneLabel(z.id, z.name).toLowerCase();
      const matchesSearch =
        !q ||
        z.name.toLowerCase().includes(q) ||
        localized.includes(q) ||
        z.sector.toLowerCase().includes(q) ||
        z.rides.some((r) => r.name.toLowerCase().includes(q) || rideLabel(r.id, r.name).toLowerCase().includes(q));

      if (!matchesSearch) return false;
      if (activeFilter === 'All') return true;
      if (activeFilter === 'Zoo') return z.category === 'ZOO';
      if (activeFilter === 'Parks') return z.category === 'PARK';
      return z.rides.some((r) => r.name.toLowerCase() === activeFilter.toLowerCase());
    });
  }, [zones, search, activeFilter, zoneLabel, rideLabel]);

  const scrollToFeatured = () => {
    document.getElementById('featured-parks')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="space-y-0">
      {/* 1. HERO */}
      <section className="relative -mt-[76px] min-h-[600px] sm:min-h-[650px] w-full overflow-hidden flex items-center">
        <img
          src="/images/hero-bokaro.jpg"
          alt="Lush misty lake and park sanctuary in Bokaro"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#092113]/88 via-[#0B2817]/58 to-[#092113]/38" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#092113]/80 via-transparent to-[#092113]/40" />

        <div className="relative mx-auto w-full max-w-7xl px-5 sm:px-8 pt-28 pb-16">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5 flex flex-col gap-4 items-start">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-emerald-100 backdrop-blur-md border border-white/20">
                <span className="h-2 w-2 rounded-full bg-[#86DC1A] animate-pulse-soft" />
                <span>
                  {t('heroLivePrefix')} {kpis?.avgWaitMin ?? 4.8} min · -{kpis?.congestionReliefPct ?? 78}% {t('heroLessLine')}
                </span>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  scrollToFeatured();
                }}
                className="flex w-full max-w-md items-center rounded-full bg-white/90 dark:bg-[#0E2317]/90 pl-5 pr-2 py-1.5 shadow-2xl backdrop-blur-md border border-white/20"
              >
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t('heroSearchPlaceholder')}
                  className="flex-1 bg-transparent text-sm font-medium text-[#102618] dark:text-white placeholder:text-[#4F6657] dark:placeholder:text-[#A5C4B0] outline-none"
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

            <div className="lg:col-span-7 text-white space-y-5">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[60px] font-extrabold leading-[1.08] tracking-tight drop-shadow-sm">
                {t('heroTitleLine1')} <br />
                {t('heroTitleLine2')}
              </h1>
              <p className="max-w-lg text-base sm:text-lg leading-relaxed text-emerald-50/90">
                {t('heroSubtitle')}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={scrollToFeatured}
                  className="btn-lime-pill px-7 py-3.5 text-sm shadow-lg cursor-pointer"
                >
                  {t('heroExploreBtn')}
                </button>
                <button
                  onClick={() => onNavigate('operations')}
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur-md hover:bg-white/20 transition-colors cursor-pointer"
                >
                  <Clock className="h-4 w-4 text-[#A8F542]" />
                  <span>{t('heroCrowdBtn')}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. EXPERIENCE BENTO GRID */}
      <section className="bg-white dark:bg-[#07160D] py-16 sm:py-24 transition-colors">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 space-y-10">
          <div className="text-center space-y-2.5 max-w-2xl mx-auto">
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#0D2114]">
              {t('bentoTitle')}
            </h2>
            <p className="text-sm sm:text-base font-semibold text-[#5E9E12]">
              {t('bentoSubtitle')}
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-12">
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
                  {t('bentoZooBadge')}
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight">
                  {t('bentoZooTitle')}
                </h3>
                <p className="mt-2 text-sm text-emerald-50/85">{t('bentoZooDesc')}</p>
              </div>
            </button>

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
                  <h3 className="font-display text-xl font-extrabold">{t('bentoBoatTitle')}</h3>
                  <p className="mt-1 text-xs text-emerald-50/85">{t('bentoBoatDesc')}</p>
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
                  <h3 className="font-display text-xl font-extrabold">{t('bentoRopeTitle')}</h3>
                  <p className="mt-1 text-xs text-emerald-50/85">{t('bentoRopeDesc')}</p>
                </div>
              </button>
            </div>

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
                  <h3 className="font-display text-2xl sm:text-3xl font-extrabold">
                    {t('bentoBannerTitle')}
                  </h3>
                  <p className="mt-1 text-sm text-emerald-50/85">{t('bentoBannerDesc')}</p>
                </div>
                <span className="hidden sm:inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-xs font-bold backdrop-blur-md group-hover:bg-[#86DC1A] group-hover:text-[#0D2615] transition-colors">
                  {t('bentoBannerBtn')} <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* 3. FEATURED PARKS & ZOO */}
      <section id="featured-parks" className="bg-[#0F2B1A] dark:bg-[#0B1F13] py-16 sm:py-24 text-white">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 space-y-8">
          <div className="space-y-2">
            <p className="text-sm font-bold text-[#86DC1A]">{t('featuredEyebrow')}</p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
              {t('featuredTitle')}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {FILTER_DEFS.map((f) => {
              const active = activeFilter === f.key;
              return (
                <button
                  key={f.key}
                  onClick={() => setActiveFilter(f.key)}
                  className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#86DC1A] text-[#0D2615] shadow-md'
                      : 'bg-white/90 text-[#102618] hover:bg-white dark:bg-white/10 dark:text-emerald-50 dark:hover:bg-white/20'
                  }`}
                >
                  {t(f.labelKey)}
                </button>
              );
            })}
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {filteredZones.map((zone) => {
              const media = ZONE_MEDIA[zone.id];
              const bestGateObj = gates.find((g) => g.gate_id === (zone.bestGate ?? zone.recommendedGate));
              const isFav = Boolean(favorites[zone.id]);

              return (
                <div
                  key={zone.id}
                  className="overflow-hidden rounded-3xl bg-white dark:bg-[#112A1C] p-3 text-[#102618] dark:text-[#EDF7F0] shadow-xl transition-transform hover:-translate-y-1 border border-transparent dark:border-[#214631]"
                >
                  <div className="relative h-60 w-full overflow-hidden rounded-2xl">
                    <img src={media.img} alt={zone.name} className="h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/20" />

                    <span className="absolute top-3.5 left-3.5 rounded-full bg-[#DCF7A8] px-3 py-1 text-xs font-bold text-[#143D1D]">
                      {badgeLabel(media.badge)}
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
                      <span className="text-white/80">
                        ({media.reviews} {t('reviews')})
                      </span>
                      <span className="rounded-full bg-[#86DC1A]/90 px-2 py-0.5 text-[10px] font-bold text-[#0D2615]">
                        {bestGateObj?.est_wait_minutes ?? 3}
                        {t('waitMin')}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 space-y-3">
                    <div>
                      <h3 className="font-display text-xl font-extrabold text-[#0D2114]">
                        {zoneLabel(zone.id, zone.name)}
                      </h3>
                      <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#52695B]">
                        <MapPin className="h-3.5 w-3.5 text-[#14532D]" /> {zone.sector}, Bokaro Steel City
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {zone.rides.map((r) => (
                        <span
                          key={r.id}
                          className="rounded-full bg-[#F1F6F1] px-2.5 py-1 text-[11px] font-semibold text-[#23432F]"
                        >
                          {rideLabel(r.id, r.name)} · ₹{r.pricePerGuest}
                        </span>
                      ))}
                      <span className="rounded-full bg-[#E9F9D2] px-2.5 py-1 text-[11px] font-semibold text-[#2E5E12]">
                        {t('qrExpressGate')}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#E6EEE7]">
                      <div>
                        <span className="font-display text-2xl font-extrabold text-[#0D2114]">
                          ₹{zone.basePriceAdult}
                        </span>
                        <span className="text-xs font-medium text-[#5A7061]"> {t('perEntry')}</span>
                      </div>

                      <button
                        onClick={() => onBookZone(zone.id)}
                        className="btn-lime-pill px-5 py-2.5 text-sm cursor-pointer"
                      >
                        {t('bookPass')}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. DESTINATIONS SHOWCASE */}
      <section className="bg-[#F2F9EB] dark:bg-[#091A10] py-16 sm:py-24 transition-colors">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 space-y-10">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0D2114]">
              {t('destTitle')}
            </h2>
            <p className="text-sm sm:text-base text-[#365441]">{t('destSubtitle')}</p>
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
                      {zone.bookedToday ?? 0}
                      {t('bookedToday')}
                    </span>
                    <h3 className="font-display text-2xl font-extrabold flex items-center gap-1.5">
                      <MapPin className="h-5 w-5 text-[#A8F542]" /> {zoneLabel(zone.id, zone.name)}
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
              <span>{t('bookAnyCta')}</span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-current">
                <ArrowRight className="h-4 w-4" />
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* 5. HOW QUEUE-LESS ENTRY WORKS */}
      <section className="bg-[#0F2B1A] dark:bg-[#07150C] py-16 text-white">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#86DC1A]">
                {t('howEyebrow')}
              </p>
              <h2 className="mt-1 font-display text-3xl font-extrabold">{t('howTitle')}</h2>
            </div>
            <button
              onClick={() => onNavigate('book')}
              className="btn-lime-pill inline-flex items-center gap-2 px-5 py-2.5 text-sm cursor-pointer"
            >
              <span>{t('howCta')}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {[
              { step: '01', title: t('howStep1Title'), desc: t('howStep1Desc'), icon: Layers },
              { step: '02', title: t('howStep2Title'), desc: t('howStep2Desc'), icon: QrCode },
              { step: '03', title: t('howStep3Title'), desc: t('howStep3Desc'), icon: ShieldCheck },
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

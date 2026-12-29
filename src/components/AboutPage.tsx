import React from 'react';
import {
  ArrowRight,
  Clock,
  MapPin,
  QrCode,
  ShieldCheck,
  Sparkles,
  Ticket,
  Zap,
} from 'lucide-react';
import type { NavTab, ParkZone } from '../types';
import { usePreferences } from '../context/PreferencesContext';

interface AboutPageProps {
  zones: ParkZone[];
  onNavigate: (tab: NavTab) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ zones, onNavigate }) => {
  const { t, zoneLabel, rideLabel } = usePreferences();

  const stats = [
    { value: t('aboutStat1'), sub: t('aboutStat1Sub') },
    { value: t('aboutStat2'), sub: t('aboutStat2Sub') },
    { value: t('aboutStat3'), sub: t('aboutStat3Sub') },
    { value: t('aboutStat4'), sub: t('aboutStat4Sub') },
  ];

  const features = [
    { title: t('aboutFeat1Title'), desc: t('aboutFeat1Desc'), icon: QrCode },
    { title: t('aboutFeat2Title'), desc: t('aboutFeat2Desc'), icon: Ticket },
    { title: t('aboutFeat3Title'), desc: t('aboutFeat3Desc'), icon: Clock },
    { title: t('aboutFeat4Title'), desc: t('aboutFeat4Desc'), icon: Zap },
  ];

  return (
    <div className="pb-20 space-y-12">
      {/* Hero Banner */}
      <section className="panel-forest rounded-3xl p-8 sm:p-12 shadow-xl relative overflow-hidden">
        <div className="pointer-events-none absolute -top-20 -right-20 h-72 w-72 rounded-full bg-[#86DC1A]/15 blur-3xl" />
        <div className="relative max-w-3xl space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold text-[#A8F542]">
            <Sparkles className="h-3.5 w-3.5" /> {t('aboutEyebrow')}
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold leading-tight">
            {t('aboutTitle')}
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-emerald-100/85">
            {t('aboutSubtitle')}
          </p>
        </div>
      </section>

      {/* Stats Strip */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.value} className="card-elevated rounded-3xl p-6 text-center space-y-1">
            <p className="font-display text-3xl font-extrabold text-[#14532D]">{s.value}</p>
            <p className="text-xs font-medium text-[#5A7061]">{s.sub}</p>
          </div>
        ))}
      </section>

      {/* Story + Photo */}
      <section className="grid gap-8 lg:grid-cols-12 items-center">
        <div className="lg:col-span-6 space-y-4">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0D2114]">
            {t('aboutStoryTitle')}
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-[#4E6657]">{t('aboutStoryP1')}</p>
          <p className="text-sm sm:text-base leading-relaxed text-[#4E6657]">{t('aboutStoryP2')}</p>
          <div className="pt-2 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFFBE0] px-3.5 py-1.5 text-xs font-bold text-[#143D1D]">
              <MapPin className="h-3.5 w-3.5" /> Bokaro Steel City, Jharkhand
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFFBE0] px-3.5 py-1.5 text-xs font-bold text-[#143D1D]">
              <ShieldCheck className="h-3.5 w-3.5" /> Instant QR Verification
            </span>
          </div>
        </div>

        <div className="lg:col-span-6 grid grid-cols-2 gap-4">
          <img
            src="/images/jn-zoo.jpg"
            alt="Jawaharlal Nehru Biological Park"
            className="h-52 w-full rounded-3xl object-cover shadow-md"
          />
          <img
            src="/images/city-park.jpg"
            alt="City Park Bokaro"
            className="h-52 w-full rounded-3xl object-cover shadow-md mt-6"
          />
        </div>
      </section>

      {/* Features */}
      <section className="space-y-6">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0D2114] text-center">
          {t('aboutWhyTitle')}
        </h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="card-elevated rounded-3xl p-6 space-y-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#14532D] text-[#A8F542]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#0D2114]">{f.title}</h3>
                <p className="text-xs leading-relaxed text-[#52695B]">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pricing Summary */}
      <section className="card-elevated rounded-3xl p-6 sm:p-8 space-y-4">
        <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0D2114]">
          {t('aboutPricingTitle')}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#E6EEE7] text-xs uppercase tracking-wider text-[#647B6B]">
                <th className="py-3 pr-4 font-bold">{t('location')}</th>
                <th className="py-3 pr-4 font-bold">{t('adults')}</th>
                <th className="py-3 pr-4 font-bold">{t('children')} / {t('seniors')}</th>
                <th className="py-3 font-bold">{t('ridesLabel')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF4EE]">
              {zones.map((z) => (
                <tr key={z.id}>
                  <td className="py-3.5 pr-4 font-bold text-[#0D2114]">
                    {zoneLabel(z.id, z.name)}
                    <span className="block text-xs font-normal text-[#5A7061]">{z.sector}</span>
                  </td>
                  <td className="py-3.5 pr-4 font-mono font-bold text-[#14532D]">₹{z.basePriceAdult}</td>
                  <td className="py-3.5 pr-4 font-mono text-[#52695B]">
                    ₹{z.basePriceChild} / ₹{z.basePriceSenior}
                  </td>
                  <td className="py-3.5 text-xs text-[#52695B]">
                    {z.rides.map((r) => `${rideLabel(r.id, r.name)} (₹${r.pricePerGuest})`).join(' · ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="panel-forest rounded-3xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h3 className="font-display text-2xl font-extrabold text-white">{t('aboutCtaTitle')}</h3>
        <button
          onClick={() => onNavigate('book')}
          className="btn-lime-pill inline-flex items-center gap-2 px-6 py-3 text-sm cursor-pointer shrink-0"
        >
          <span>{t('aboutCtaBtn')}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </section>
    </div>
  );
};

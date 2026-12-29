import React from 'react';
import { Clock, Github, Linkedin, Mail, MapPin, Phone } from 'lucide-react';
import type { NavTab } from '../types';
import { usePreferences } from '../context/PreferencesContext';

const GITHUB_URL = 'https://github.com/shreyanshkr09';
const LINKEDIN_URL = 'https://www.linkedin.com/in/shreyansh-kumar-546479381';

interface FooterProps {
  onNavigate: (tab: NavTab) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { t } = usePreferences();

  return (
    <footer className="bg-[#0A2013] dark:bg-[#05100A] text-emerald-100/80 border-t border-white/10 no-print">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 pt-14 pb-8">
        <div className="grid gap-10 md:grid-cols-12 pb-10 border-b border-white/10">
          {/* Brand Column */}
          <div className="md:col-span-4 space-y-4">
            <button
              onClick={() => onNavigate('overview')}
              className="inline-flex items-center rounded-xl bg-white px-3 py-1.5 shadow-sm transition-transform hover:scale-105 cursor-pointer"
            >
              <img
                src="/images/parkozoo-logo.png"
                alt="Parkozoo — Explore, Book, Enjoy"
                className="h-11 w-auto object-contain"
              />
            </button>
            <p className="text-xs leading-relaxed text-emerald-100/70 max-w-sm">
              {t('footerDesc')}
            </p>
            <div className="space-y-1.5 text-xs text-emerald-100/75">
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#86DC1A] shrink-0" />
                {t('contactLocationVal')}, Bokaro
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-[#86DC1A] shrink-0" />
                {t('contactPhoneVal')}
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-[#86DC1A] shrink-0" />
                {t('contactEmailVal')}
              </p>
            </div>

            {/* Social Links */}
            <div className="flex items-center gap-2.5 pt-2">
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#86DC1A] hover:text-[#0D2615] hover:border-[#86DC1A] transition-colors"
                aria-label="GitHub profile"
              >
                <Github className="h-4 w-4" />
                <span>GitHub</span>
              </a>
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#86DC1A] hover:text-[#0D2615] hover:border-[#86DC1A] transition-colors"
                aria-label="LinkedIn profile"
              >
                <Linkedin className="h-4 w-4" />
                <span>LinkedIn</span>
              </a>
            </div>
          </div>

          {/* Explore Links */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#A8F542]">
              {t('footerExplore')}
            </h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: t('navHome'), tab: 'overview' as NavTab },
                { label: t('navBookNow'), tab: 'book' as NavTab },
                { label: t('navCrowd'), tab: 'operations' as NavTab },
                { label: t('navScanner'), tab: 'scanner' as NavTab },
              ].map((link) => (
                <li key={link.tab}>
                  <button
                    onClick={() => onNavigate(link.tab)}
                    className="hover:text-[#A8F542] transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Info Links */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#A8F542]">
              {t('footerInfoHeading')}
            </h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: t('navAbout'), tab: 'about' as NavTab },
                { label: t('navContact'), tab: 'contact' as NavTab },
              ].map((link) => (
                <li key={link.tab}>
                  <button
                    onClick={() => onNavigate(link.tab)}
                    className="hover:text-[#A8F542] transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Opening Hours */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#A8F542]">
              {t('footerHoursHeading')}
            </h4>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-2.5">
              <p className="flex items-center gap-2 text-sm font-bold text-white">
                <Clock className="h-4 w-4 text-[#86DC1A]" />
                {t('footerHours')}
              </p>
              <p className="text-xs leading-relaxed text-emerald-100/75">
                {t('footerHoursNote')}
              </p>
              <button
                onClick={() => onNavigate('book')}
                className="btn-lime-pill mt-1 inline-flex items-center px-5 py-2 text-xs cursor-pointer"
              >
                {t('navBookNow')}
              </button>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-emerald-100/60">
          <span>{t('footerRights')}</span>
          <span>{t('footerMadeIn')}</span>
        </div>
      </div>
    </footer>
  );
};

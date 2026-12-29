import React, { useState } from 'react';
import { Languages, Menu, Moon, Sun, X } from 'lucide-react';
import type { NavTab } from '../types';
import { usePreferences } from '../context/PreferencesContext';

interface NavbarProps {
  activeTab: NavTab;
  onSelect: (tab: NavTab) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, onSelect }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggleTheme, lang, toggleLang, t } = usePreferences();

  const navItems: Array<{ id: NavTab; label: string }> = [
    { id: 'overview', label: t('navHome') },
    { id: 'operations', label: t('navCrowd') },
    { id: 'scanner', label: t('navScanner') },
    { id: 'about', label: t('navAbout') },
    { id: 'contact', label: t('navContact') },
  ];

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6 no-print">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between rounded-2xl bg-[#14532D]/95 dark:bg-[#0D321D]/95 px-4 sm:px-7 text-white shadow-lg shadow-[#0B2B17]/20 backdrop-blur-md border border-white/10">
        {/* Brand with custom Parkozoo logo */}
        <button
          onClick={() => onSelect('overview')}
          className="flex items-center gap-2.5 text-left cursor-pointer group shrink-0"
        >
          <div className="flex h-11 items-center justify-center rounded-xl bg-white px-2.5 py-1 shadow-sm transition-transform group-hover:scale-105">
            <img
              src="/images/parkozoo-logo.png"
              alt="Parkozoo — Explore, Book, Enjoy"
              className="h-9 w-auto object-contain"
            />
          </div>
        </button>

        {/* Centered Nav Links */}
        <nav className="hidden lg:flex items-center gap-7">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelect(item.id)}
                className={`relative text-sm font-semibold transition-colors cursor-pointer ${
                  active ? 'text-[#A8F542]' : 'text-white/90 hover:text-[#A8F542]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Language, Dark Mode, Book Now */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <button
            onClick={toggleLang}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/22 transition-colors cursor-pointer border border-white/15"
            title={lang === 'en' ? 'Switch to Hindi' : 'Switch to English'}
            aria-label="Toggle language"
          >
            <Languages className="h-3.5 w-3.5 text-[#A8F542]" />
            <span>{lang === 'en' ? 'हिं' : 'EN'}</span>
          </button>

          <button
            onClick={toggleTheme}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/12 text-white hover:bg-white/22 transition-colors cursor-pointer border border-white/15"
            title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            aria-label="Toggle dark mode"
          >
            {theme === 'light' ? (
              <Moon className="h-4 w-4 text-[#A8F542]" />
            ) : (
              <Sun className="h-4 w-4 text-amber-300" />
            )}
          </button>

          <button
            onClick={() => onSelect('book')}
            className="btn-lime-pill hidden sm:inline-flex items-center px-5 py-2 text-sm cursor-pointer"
          >
            {t('navBookNow')}
          </button>

          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white lg:hidden cursor-pointer"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="mx-auto mt-2 max-w-7xl rounded-2xl bg-[#103E22] dark:bg-[#0B2616] p-4 text-white shadow-xl lg:hidden space-y-2 border border-white/10">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                onSelect(item.id);
                setMobileOpen(false);
              }}
              className={`block w-full rounded-xl px-4 py-2.5 text-left text-sm font-semibold cursor-pointer ${
                activeTab === item.id ? 'bg-white/15 text-[#A8F542]' : 'hover:bg-white/10'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            onClick={() => {
              onSelect('book');
              setMobileOpen(false);
            }}
            className="btn-lime-pill mt-2 w-full py-2.5 text-sm cursor-pointer"
          >
            {t('navBookNow')}
          </button>
        </div>
      )}
    </header>
  );
};

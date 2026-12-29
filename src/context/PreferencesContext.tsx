import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  BADGE_HI,
  GATE_NAMES_HI,
  RIDE_NAMES_HI,
  TRANSLATIONS,
  ZONE_NAMES_HI,
  type Lang,
  type TranslationKey,
} from '../i18n/translations';

export type Theme = 'light' | 'dark';

interface PreferencesValue {
  theme: Theme;
  toggleTheme: () => void;
  lang: Lang;
  toggleLang: () => void;
  t: (key: TranslationKey) => string;
  zoneLabel: (id: string, fallback: string) => string;
  rideLabel: (id: string, fallback: string) => string;
  badgeLabel: (fallback: string) => string;
  gateLabel: (id: string, fallback: string) => string;
}

const PreferencesContext = createContext<PreferencesValue | null>(null);

function readStored<T extends string>(key: string, valid: T[], fallback: T): T {
  try {
    const val = localStorage.getItem(key) as T | null;
    return val && valid.includes(val) ? val : fallback;
  } catch {
    return fallback;
  }
}

export const PreferencesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>(() =>
    readStored<Theme>('parkozoo-theme', ['light', 'dark'], 'light')
  );
  const [lang, setLang] = useState<Lang>(() =>
    readStored<Lang>('parkozoo-lang', ['en', 'hi'], 'en')
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('parkozoo-theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem('parkozoo-lang', lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  const value: PreferencesValue = {
    theme,
    toggleTheme: () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light')),
    lang,
    toggleLang: () => setLang((prev) => (prev === 'en' ? 'hi' : 'en')),
    t: (key) => TRANSLATIONS[lang][key] ?? TRANSLATIONS.en[key],
    zoneLabel: (id, fallback) => (lang === 'hi' ? ZONE_NAMES_HI[id] ?? fallback : fallback),
    rideLabel: (id, fallback) => (lang === 'hi' ? RIDE_NAMES_HI[id] ?? fallback : fallback),
    badgeLabel: (fallback) => (lang === 'hi' ? BADGE_HI[fallback] ?? fallback : fallback),
    gateLabel: (id, fallback) => (lang === 'hi' ? GATE_NAMES_HI[id] ?? fallback : fallback),
  };

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
};

export function usePreferences(): PreferencesValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error('usePreferences must be used inside PreferencesProvider');
  }
  return ctx;
}

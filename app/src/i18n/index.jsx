import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import en from './en.json';
import ta from './ta.json';
import kn from './kn.json';
import te from './te.json';
import hi from './hi.json';
import ml from './ml.json';
import { CONFIG } from '../config.js';
import { getStored, setStored } from '../utils/storage.js';

export const LANGUAGES = [
  { code: 'ta', native: 'தமிழ்', label: 'Tamil', font: 'Noto Serif Tamil' },
  { code: 'en', native: 'English', label: 'English', font: 'Cormorant Garamond' },
  { code: 'kn', native: 'ಕನ್ನಡ', label: 'Kannada', font: 'Noto Serif Kannada' },
  { code: 'te', native: 'తెలుగు', label: 'Telugu', font: 'Noto Serif Telugu' },
  { code: 'hi', native: 'हिन्दी', label: 'Hindi', font: 'Noto Serif Devanagari' },
  { code: 'ml', native: 'മലയാളം', label: 'Malayalam', font: 'Noto Serif Malayalam' },
];

const DICTS = { en, ta, kn, te, hi, ml };

function detectBrowserLanguage() {
  const nav = (navigator.language || 'en').toLowerCase();
  if (nav.startsWith('ta')) return 'ta';
  if (nav.startsWith('kn')) return 'kn';
  if (nav.startsWith('te')) return 'te';
  if (nav.startsWith('hi')) return 'hi';
  if (nav.startsWith('ml')) return 'ml';
  return 'en';
}

function getByPath(obj, path) {
  return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
}

export function interpolate(str, vars = {}) {
  if (typeof str !== 'string') return str;
  const merged = {
    bride: CONFIG.brideName,
    groom: CONFIG.groomName,
    origin: CONFIG.originCity,
    venue: CONFIG.venueCity,
    date: CONFIG.weddingDateDisplay,
    builder: CONFIG.builderName,
    ...vars,
  };
  return str.replace(/\{\{(\w+)\}\}/g, (_, k) => (merged[k] !== undefined ? String(merged[k]) : `{{${k}}}`));
}

export async function ensureLanguageFontLoaded(langCode) {
  const entry = LANGUAGES.find((l) => l.code === langCode) || LANGUAGES[1];
  try {
    if (document.fonts && document.fonts.load) {
      await Promise.all([
        document.fonts.load(`600 32px "${entry.font}"`),
        document.fonts.load('600 36px "Cormorant Garamond"'),
        document.fonts.load('500 28px "Caveat"'),
      ]);
      await document.fonts.ready;
    }
  } catch {
    // Graceful fallback if fonts API fails
  }
}

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const stored = getStored('wedding_lang', null);
  const [lang, setLangState] = useState(stored && DICTS[stored] ? stored : detectBrowserLanguage());
  const [hasChosenLang, setHasChosenLang] = useState(Boolean(stored && DICTS[stored]));

  useEffect(() => {
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.lang = lang;
    ensureLanguageFontLoaded(lang);
  }, [lang]);

  const setLanguage = useCallback((code, markChosen = true) => {
    if (!DICTS[code]) return;
    setLangState(code);
    if (markChosen) {
      setStored('wedding_lang', code);
      setHasChosenLang(true);
    }
  }, []);

  const t = useCallback(
    (key, vars) => {
      const val = getByPath(DICTS[lang], key) ?? getByPath(DICTS.en, key) ?? key;
      if (Array.isArray(val)) return val.map((item) => interpolate(item, vars));
      return interpolate(val, vars);
    },
    [lang]
  );

  const fontForCanvas = useCallback(
    (langCode = lang) => {
      const map = {
        en: '"Cormorant Garamond", Georgia, serif',
        ta: '"Noto Serif Tamil", "Mukta Malar", sans-serif',
        kn: '"Noto Serif Kannada", sans-serif',
        te: '"Noto Serif Telugu", sans-serif',
        hi: '"Noto Serif Devanagari", sans-serif',
        ml: '"Noto Serif Malayalam", sans-serif',
      };
      return map[langCode] || map.en;
    },
    [lang]
  );

  return (
    <I18nContext.Provider
      value={{
        lang,
        setLanguage,
        hasChosenLang,
        setHasChosenLang,
        t,
        fontForCanvas,
        languages: LANGUAGES,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}

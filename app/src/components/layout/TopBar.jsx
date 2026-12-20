import React, { useEffect, useState } from 'react';
import { Globe, Volume2, VolumeX, Type, Sparkles } from 'lucide-react';
import { CONFIG, isThankYouActive, isWeddingDayActive } from '../../config.js';
import { useI18n } from '../../i18n/index.jsx';
import { PVMonogramLogo } from '../art/RoyalSVGs.jsx';

export function useCountdown(targetISO) {
  const calc = () => {
    const diff = new Date(targetISO).getTime() - Date.now();
    if (diff <= 0) return { done: true, days: 0, hours: 0, mins: 0, secs: 0 };
    return {
      done: false,
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
      mins: Math.floor((diff / (1000 * 60)) % 60),
      secs: Math.floor((diff / 1000) % 60),
    };
  };
  const [cd, setCd] = useState(calc);
  useEffect(() => {
    const id = setInterval(() => setCd(calc()), 1000);
    return () => clearInterval(id);
  }, [targetISO]);
  return cd;
}

export function TopBar({ muted, onToggleMute, largeText, onToggleLargeText, onOpenLanguage }) {
  const { t, lang, languages } = useI18n();
  const cd = useCountdown(CONFIG.weddingDateISO);
  const thankYou = isThankYouActive();
  const weddingDay = isWeddingDayActive();
  const currentLang = languages.find((l) => l.code === lang);

  return (
    <header className="fixed top-0 inset-x-0 z-50 pt-[var(--safe-top)]">
      <div className="bg-ivory/95 backdrop-blur-md border-b border-gold-antique/45 shadow-sm">
        <div className="max-w-5xl mx-auto px-2.5 sm:px-5 h-[58px] flex items-center justify-between gap-2">
          {/* Custom Royal P & V Monogram Crest Logo + Countdown Pill */}
          <div className="flex items-center gap-2 min-w-0">
            <PVMonogramLogo size={38} variant="header" />
            <div className="px-2.5 py-1 rounded-full bg-ivory-card border border-gold-antique/50 text-[11px] font-bold text-kumkum flex items-center gap-1 shadow-sm truncate">
              <Sparkles className="w-3 h-3 text-turmeric shrink-0" />
              {thankYou ? (
                <span>{t('hero.thankYouBadge')}</span>
              ) : weddingDay || cd.done ? (
                <span>{t('hero.weddingDayBadge')}</span>
              ) : (
                <span className="tabular-nums whitespace-nowrap">
                  {cd.days}{t('hero.days')} {String(cd.hours).padStart(2, '0')}{t('hero.hours')} {String(cd.mins).padStart(2, '0')}{t('hero.mins')} {String(cd.secs).padStart(2, '0')}{t('hero.secs')}
                </span>
              )}
            </div>
          </div>

          {/* Right controls: Larger text, Nadaswaram Mute, Language Pill */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onToggleLargeText}
              aria-label={largeText ? t('common.smallerText') : t('common.largerText')}
              className={`min-w-[36px] min-h-[36px] rounded-full flex items-center justify-center transition-colors ${
                largeText ? 'bg-kumkum text-ivory' : 'text-sandal-soft hover:bg-kumkum/10'
              }`}
            >
              <Type className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? t('common.unmute') : t('common.mute')}
              className="min-w-[36px] min-h-[36px] rounded-full flex items-center justify-center text-peacock hover:bg-peacock/10 transition-colors"
            >
              {muted ? <VolumeX className="w-4 h-4 text-kumkum/65" /> : <Volume2 className="w-4 h-4 text-peacock" />}
            </button>
            <button
              type="button"
              onClick={onOpenLanguage}
              aria-label={t('common.language')}
              className="min-h-[36px] px-2.5 rounded-full bg-ivory-card border border-gold-antique/55 text-kumkum hover:bg-gold-pale/40 transition-colors inline-flex items-center gap-1 text-[11px] font-semibold"
            >
              <Globe className="w-3.5 h-3.5 text-peacock" />
              <span className="hidden sm:inline">{currentLang?.native}</span>
            </button>
          </div>
        </div>
        {/* Multi-colour Kanjeevaram temple border accent bar */}
        <div className="h-[3px] w-full bg-gradient-to-r from-leaf via-turmeric via-45% to-kumkum" />
      </div>
    </header>
  );
}

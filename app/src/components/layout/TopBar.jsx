import React, { useEffect, useState } from 'react';
import { Globe, Volume2, VolumeX, Type, Sparkles } from 'lucide-react';
import { CONFIG, isThankYouActive, isWeddingDayActive } from '../../config.js';
import { useI18n } from '../../i18n/index.jsx';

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

export function TopBar({ muted, onToggleMute, largeText, onToggleLargeText, onOpenLanguage, scrollProgress = 0 }) {
  const { t } = useI18n();
  const cd = useCountdown(CONFIG.weddingDateISO);
  const thankYou = isThankYouActive();
  const weddingDay = isWeddingDayActive();

  return (
    <header className="fixed top-0 inset-x-0 z-50 pt-[var(--safe-top)]">
      <div className="bg-emerald-deep/85 backdrop-blur-md border-b border-gold-antique/25">
        <div className="max-w-5xl mx-auto px-3 sm:px-5 h-14 flex items-center justify-between gap-2">
          {/* Couple Monogram + Live Countdown Pill */}
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="font-display font-bold text-base sm:text-lg text-gold-bright tracking-wide shrink-0">
              {CONFIG.coupleMonogram}
            </span>

            <div className="px-2.5 sm:px-3 py-1 rounded-full bg-emerald-mid/90 border border-gold-antique/40 text-[11px] sm:text-xs font-medium text-gold-pale flex items-center gap-1.5 truncate">
              <Sparkles className="w-3 h-3 text-turmeric shrink-0" />
              {thankYou ? (
                <span>{t('hero.thankYouBadge')}</span>
              ) : weddingDay || cd.done ? (
                <span className="text-gold-bright font-semibold">{t('hero.weddingDayBadge')}</span>
              ) : (
                <span className="tabular-nums tracking-tight whitespace-nowrap">
                  {cd.days}{t('hero.days')} {String(cd.hours).padStart(2, '0')}{t('hero.hours')} {String(cd.mins).padStart(2, '0')}{t('hero.mins')} {String(cd.secs).padStart(2, '0')}{t('hero.secs')}
                </span>
              )}
            </div>
          </div>

          {/* Right controls: Larger text, Mute, Language Globe */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onToggleLargeText}
              aria-label={largeText ? t('common.smallerText') : t('common.largerText')}
              title={largeText ? t('common.smallerText') : t('common.largerText')}
              className={`min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center transition-colors ${
                largeText ? 'bg-gold-antique text-emerald-deep' : 'text-gold-pale/90 hover:bg-white/10'
              }`}
            >
              <Type className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? t('common.unmute') : t('common.mute')}
              title={muted ? t('common.unmute') : t('common.mute')}
              className="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-gold-pale/90 hover:bg-white/10 transition-colors"
            >
              {muted ? <VolumeX className="w-4 h-4 text-kumkum-blush" /> : <Volume2 className="w-4 h-4 text-gold-bright" />}
            </button>
            <button
              type="button"
              onClick={onOpenLanguage}
              aria-label={t('common.language')}
              title={t('common.language')}
              className="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-gold-bright hover:bg-white/10 transition-colors"
            >
              <Globe className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Golden Bangalore -> Srirangam route scroll progress line */}
        <div className="relative h-[2.5px] bg-emerald-mid/70 w-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-gold-muted via-gold-bright to-turmeric transition-[width] duration-150"
            style={{ width: `${Math.max(4, Math.min(100, scrollProgress * 100))}%` }}
          />
        </div>
      </div>
    </header>
  );
}

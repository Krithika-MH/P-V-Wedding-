import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, X, Check } from 'lucide-react';
import { useI18n } from '../../i18n/index.jsx';
import { SikkuKolamSVG } from '../art/RoyalSVGs.jsx';
import { CONFIG } from '../../config.js';
import { haptic } from '../../utils/haptics.js';

/** Full-screen film-style opening title card for choosing one of 6 languages */
export function LanguageTitleCard({ onSelect }) {
  const { lang, setLanguage, languages, t } = useI18n();

  const handlePick = (code) => {
    haptic(14);
    setLanguage(code, true);
    onSelect?.(code);
  };

  return (
    <div className="fixed inset-0 z-[150] flex flex-col items-center justify-center px-5 py-8 bg-emerald-deep overflow-hidden">
      {/* Rotating faint gold kolam backdrop */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-15">
        <SikkuKolamSVG seed="Welcome" size={520} className="w-[92vw] max-w-[540px]" color="#D4AF37" strokeWidth={1.1} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="relative z-10 w-full max-w-md text-center"
      >
        <p className="text-xs uppercase tracking-[0.28em] text-gold-pale/75 mb-2">
          {CONFIG.brideName} &amp; {CONFIG.groomName} • {CONFIG.venueCity}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-gold-shimmer mb-2">
          {t('opening.chooseLanguage')}
        </h1>
        <p className="text-sm text-alabaster/70 mb-7">
          உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்
        </p>

        <div className="grid grid-cols-2 gap-3.5">
          {languages.map((l, idx) => {
            const active = l.code === lang;
            return (
              <motion.button
                key={l.code}
                type="button"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 * idx, duration: 0.4 }}
                onClick={() => handlePick(l.code)}
                className={`tap-target btn-royal relative rounded-2xl px-4 py-4 border text-center transition-all ${
                  active
                    ? 'bg-gradient-to-br from-gold-antique/28 to-emerald-mid border-gold-bright shadow-gold'
                    : 'glass-royal border-gold-antique/30 hover:border-gold-antique/70'
                }`}
              >
                {active && (
                  <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-gold-antique text-emerald-deep flex items-center justify-center">
                    <Check className="w-3 h-3" strokeWidth={3} />
                  </span>
                )}
                <span className="block text-xl font-semibold text-alabaster" style={{ fontFamily: `"${l.font}", serif` }}>
                  {l.native}
                </span>
                <span className="block text-[11px] uppercase tracking-[0.16em] text-gold-pale/70 mt-1">
                  {l.label}
                </span>
              </motion.button>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}

/** Modal switcher triggered from the globe icon in the top bar */
export function LanguageModal({ open, onClose }) {
  const { lang, setLanguage, languages, t } = useI18n();
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[140] bg-emerald-deep/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl glass-royal p-5 border-gold-antique/45"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-gold-bright">
                <Globe className="w-5 h-5" />
                <h2 className="font-display text-2xl font-semibold text-alabaster">{t('common.language')}</h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t('common.close')}
                className="tap-target rounded-full flex items-center justify-center text-alabaster/80 hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {languages.map((l) => {
                const active = l.code === lang;
                return (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => {
                      haptic(10);
                      setLanguage(l.code, true);
                      onClose();
                    }}
                    className={`tap-target rounded-2xl px-3 py-3 border text-center transition-all ${
                      active
                        ? 'bg-gold-antique/25 border-gold-bright text-gold-pale shadow-gold'
                        : 'bg-emerald-deep/50 border-gold-antique/20 text-alabaster hover:border-gold-antique/60'
                    }`}
                  >
                    <span className="block text-lg font-semibold" style={{ fontFamily: `"${l.font}", serif` }}>
                      {l.native}
                    </span>
                    <span className="block text-[10px] uppercase tracking-widest opacity-70">{l.label}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

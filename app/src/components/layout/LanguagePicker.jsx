import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, X } from 'lucide-react';
import { useI18n } from '../../i18n/index.jsx';
import { haptic } from '../../utils/haptics.js';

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
          className="fixed inset-0 z-[140] bg-sandal/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 26, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl card-royal p-5 border-2 border-gold-antique/55"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-kumkum">
                <Globe className="w-5 h-5" />
                <h2 className="font-display text-2xl font-bold">{t('common.language')}</h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t('common.close')}
                className="tap-target rounded-full flex items-center justify-center text-sandal-soft hover:bg-kumkum/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {languages.map((l) => {
                const active = l.code === lang;
                return (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => {
                      haptic(10);
                      setLanguage(l.code);
                      onClose();
                    }}
                    className={`tap-target rounded-2xl px-3 py-3 border text-center transition-all ${
                      active
                        ? 'bg-kumkum border-gold-bright text-ivory shadow-royal'
                        : 'bg-ivory border-gold-antique/35 text-sandal hover:border-kumkum'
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

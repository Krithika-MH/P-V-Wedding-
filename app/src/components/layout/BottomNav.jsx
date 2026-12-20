import React from 'react';
import { Home, MapPin, Camera, MessageCircleHeart, Gift } from 'lucide-react';
import { motion } from 'framer-motion';
import { useI18n } from '../../i18n/index.jsx';
import { haptic } from '../../utils/haptics.js';

export function BottomNav({ activeTab, onChange, showCoachMark, onDismissCoach }) {
  const { t } = useI18n();
  const items = [
    { id: 'home', label: t('nav.home'), icon: Home },
    { id: 'rsvp', label: t('nav.rsvp'), icon: MapPin },
    { id: 'album', label: t('nav.album'), icon: Camera },
    { id: 'wishes', label: t('nav.wishes'), icon: MessageCircleHeart },
    { id: 'takehome', label: t('nav.takeHome'), icon: Gift },
  ];

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 inset-x-0 z-50 bg-emerald-deep/92 backdrop-blur-lg border-t border-gold-antique/30 pb-[var(--safe-bottom)]"
    >
      {/* One-time gentle coach-mark pointing to RSVP */}
      {showCoachMark && (
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={() => {
            onDismissCoach?.();
            onChange('rsvp');
          }}
          className="absolute -top-12 left-1/2 -translate-x-1/2 whitespace-nowrap px-4 py-2 rounded-full bg-gold-antique text-emerald-deep text-xs font-semibold shadow-gold-lg animate-pulse-gold"
        >
          {t('startHere.nudge')}
        </motion.button>
      )}

      <div className="max-w-xl mx-auto grid grid-cols-5 h-[66px]">
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                haptic(8);
                if (item.id === 'rsvp') onDismissCoach?.();
                onChange(item.id);
              }}
              aria-current={active ? 'page' : undefined}
              className="tap-target relative flex flex-col items-center justify-center gap-1 text-[10px] sm:text-[11px] font-medium transition-colors px-1"
            >
              {active && (
                <motion.span
                  layoutId="bottom-nav-indicator"
                  className="absolute top-0 w-10 h-[3px] rounded-b-full bg-gradient-to-r from-gold-muted via-gold-bright to-gold-muted"
                />
              )}
              <Icon
                className={`w-5 h-5 transition-transform ${
                  active ? 'text-gold-bright scale-110' : 'text-alabaster/65'
                }`}
                strokeWidth={active ? 2.3 : 1.8}
              />
              <span className={`truncate max-w-full ${active ? 'text-gold-pale font-semibold' : 'text-alabaster/65'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

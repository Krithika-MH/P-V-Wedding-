import React from 'react';
import { Home, CalendarCheck, Camera, MessageCircleHeart, Gift } from 'lucide-react';
import { motion } from 'framer-motion';
import { useI18n } from '../../i18n/index.jsx';
import { haptic } from '../../utils/haptics.js';

export function BottomNav({ activeTab, onChange }) {
  const { t } = useI18n();
  const items = [
    { id: 'home', label: t('nav.home'), icon: Home },
    { id: 'rsvp', label: 'RSVP', icon: CalendarCheck },
    { id: 'album', label: t('nav.album'), icon: Camera },
    { id: 'wishes', label: t('nav.wishes'), icon: MessageCircleHeart },
    { id: 'takehome', label: t('nav.thamboolam'), icon: Gift },
  ];

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 inset-x-0 z-50 bg-ivory/95 backdrop-blur-lg border-t border-gold-antique/40 shadow-[0_-6px_24px_rgba(122,24,51,0.08)] pb-[var(--safe-bottom)]"
    >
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
                onChange(item.id);
              }}
              aria-current={active ? 'page' : undefined}
              className="tap-target relative flex flex-col items-center justify-center gap-1 text-[10px] sm:text-[11px] font-semibold transition-colors px-1"
            >
              {active && (
                <motion.span
                  layoutId="bottom-nav-indicator"
                  className="absolute top-0 w-10 h-[3px] rounded-b-full bg-gradient-to-r from-gold-antique via-kumkum to-gold-antique"
                />
              )}
              <Icon
                className={`w-5 h-5 transition-transform ${
                  active ? 'text-kumkum scale-110' : 'text-sandal-muted'
                }`}
                strokeWidth={active ? 2.3 : 1.8}
              />
              <span className={`truncate max-w-full ${active ? 'text-kumkum' : 'text-sandal-muted'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

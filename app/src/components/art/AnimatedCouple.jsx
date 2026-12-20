import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import { CONFIG } from '../../config.js';
import { SikkuKolam } from './SikkuKolam.jsx';
import { sound } from '../../utils/sound.js';
import { haptic } from '../../utils/haptics.js';

/**
 * Lifelike Royal Couple framed in a gold arch with a TRUE mathematical
 * glowing mirror-curve <SikkuKolam /> halo & mini Sikku sparkle burst on tap!
 */
export function AnimatedCouple({ liteMode = false, tapHint = '', artLabel = 'Portrait', realLabel = 'Photo' }) {
  const [mode, setMode] = useState('portrait');
  const [bursts, setBursts] = useState([]);

  const activeSrc = mode === 'real' ? CONFIG.coupleFallbackImage : CONFIG.coupleImage;

  const handleTap = () => {
    haptic(14);
    sound.playChime(1.08);
    const id = Date.now();
    const sparks = Array.from({ length: 8 }).map((_, i) => ({
      id: `${id}-${i}`,
      x: (Math.random() - 0.5) * 180,
      y: -45 - Math.random() * 105,
      rot: Math.random() * 180,
      type: i % 2 === 0 ? 'heart' : 'kolam',
    }));
    setBursts((prev) => [...prev.slice(-1), { id, sparks }]);
    setTimeout(() => setBursts((prev) => prev.filter((b) => b.id !== id)), 1400);
  };

  return (
    <div className="relative flex flex-col items-center select-none">
      {/* Glowing Mathematical Mirror-Curve Sikku Kolam Halo */}
      <motion.div
        animate={liteMode ? undefined : { rotate: 360 }}
        transition={{ duration: 110, repeat: Infinity, ease: 'linear' }}
        className="pointer-events-none absolute -top-6 opacity-40"
      >
        <SikkuKolam
          seed={`${CONFIG.brideName}${CONFIG.groomName}Hero`}
          size={300}
          variant="mandala"
          stroke="#C89828"
          dotColor="#FAF3E3"
          strokeWidth={3.0}
        />
      </motion.div>

      <motion.button
        type="button"
        onClick={handleTap}
        aria-label={tapHint}
        className="relative z-10 w-[236px] sm:w-[272px] aspect-[3/4] rounded-t-[136px] rounded-b-[24px] p-[5px] bg-gradient-to-b from-[#E7C766] via-[#C89828] to-[#841B38] shadow-royal-lg cursor-pointer transition-transform active:scale-[0.985]"
      >
        <div className="relative w-full h-full rounded-t-[131px] rounded-b-[19px] overflow-hidden bg-ivory-warm border border-[#FFF5D6]/85">
          <img
            src={activeSrc}
            alt={`${CONFIG.brideName} and ${CONFIG.groomName}`}
            onError={(e) => { e.currentTarget.src = CONFIG.coupleArtImage || '/couple/demo-couple.png'; }}
            className={`w-full h-full object-cover object-top ${liteMode ? '' : 'animate-breathe'}`}
            draggable={false}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2B1A13]/20 via-transparent to-[#FFF8DF]/15" />
          {!liteMode && (
            <motion.span
              animate={{ opacity: [0.25, 0.95, 0.25], scale: [0.8, 1.15, 0.8] }}
              transition={{ duration: 3.2, repeat: Infinity }}
              className="pointer-events-none absolute top-10 right-6 text-[#FFF6CE]"
            >
              <Sparkles className="w-4 h-4 drop-shadow" />
            </motion.span>
          )}
        </div>
        <div className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-gradient-to-b from-gold-bright to-gold-muted border-2 border-ivory shadow flex items-center justify-center">
          <span className="w-1.5 h-1.5 rounded-full bg-kumkum" />
        </div>
      </motion.button>

      {/* Verified mini Sikku Kolam + heart burst on tap */}
      <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-visible">
        <AnimatePresence>
          {bursts.map((burst) =>
            burst.sparks.map((p) => (
              <motion.span
                key={p.id}
                initial={{ opacity: 1, x: 0, y: 12, scale: 0.45 }}
                animate={{ opacity: 0, x: p.x, y: p.y, scale: 1.15, rotate: p.rot }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.35, ease: 'easeOut' }}
                className="absolute"
              >
                {p.type === 'heart' ? (
                  <Heart className="w-4 h-4 fill-kumkum text-gold-bright" />
                ) : (
                  <SikkuKolam seed={p.id} size={28} variant="mini" stroke="#C89828" dotColor="#841B38" glow={false} />
                )}
              </motion.span>
            ))
          )}
        </AnimatePresence>
      </div>

      <div className="mt-3 flex items-center gap-1 p-1 rounded-full bg-ivory-card/95 border border-gold-antique/45 shadow-sm">
        <button type="button" onClick={() => setMode('portrait')} className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors ${mode === 'portrait' ? 'bg-kumkum text-ivory' : 'text-sandal-soft'}`}>{artLabel}</button>
        <button type="button" onClick={() => setMode('real')} className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors ${mode === 'real' ? 'bg-kumkum text-ivory' : 'text-sandal-soft'}`}>{realLabel}</button>
      </div>
    </div>
  );
}

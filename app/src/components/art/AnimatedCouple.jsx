import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import { CONFIG } from '../../config.js';
import { JasmineStrandSVG, SikkuKolamSVG } from './RoyalSVGs.jsx';
import { sound } from '../../utils/sound.js';
import { haptic } from '../../utils/haptics.js';

/**
 * Hero Animated Couple framed in a royal gold temple arch.
 * Features gentle float, subtle garland sway, falling petals, golden sparkles,
 * touch/gyro tilt parallax, and tap-to-shower petals + heart pop!
 */
export function AnimatedCouple({ liteMode = false, tapHint = '' }) {
  const [src, setSrc] = useState(CONFIG.coupleImage);
  const [bursts, setBursts] = useState([]);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const wrapRef = useRef(null);

  useEffect(() => {
    setSrc(CONFIG.coupleImage);
  }, []);

  // Optional gentle gyroscope parallax (only fires when browser allows it without prompting)
  useEffect(() => {
    if (liteMode) return;
    const onOrient = (e) => {
      if (e.gamma === null || e.beta === null) return;
      const x = Math.max(-8, Math.min(8, e.gamma / 5));
      const y = Math.max(-6, Math.min(6, (e.beta - 45) / 8));
      setTilt({ x, y });
    };
    window.addEventListener('deviceorientation', onOrient, { passive: true });
    return () => window.removeEventListener('deviceorientation', onOrient);
  }, [liteMode]);

  const handleMove = (e) => {
    if (liteMode || !wrapRef.current) return;
    const r = wrapRef.current.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width - 0.5) * 2;
    const py = ((e.clientY - r.top) / r.height - 0.5) * 2;
    setTilt({ x: px * 7, y: py * 5 });
  };

  const handleTap = () => {
    haptic(18);
    sound.playChime(1.1);
    const id = Date.now();
    const petals = Array.from({ length: 14 }).map((_, i) => ({
      id: `${id}-${i}`,
      x: (Math.random() - 0.5) * 220,
      y: -60 - Math.random() * 140,
      rot: Math.random() * 260,
      type: i % 3 === 0 ? 'heart' : i % 2 === 0 ? 'jasmine' : 'rose',
    }));
    setBursts((prev) => [...prev.slice(-1), { id, petals }]);
    setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 1600);
  };

  return (
    <div
      ref={wrapRef}
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      className="relative flex flex-col items-center select-none"
    >
      {/* Slowly rotating Sikku Kolam mandala halo behind the arch */}
      <motion.div
        animate={liteMode ? undefined : { rotate: 360 }}
        transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}
        className="pointer-events-none absolute -top-6 w-[300px] h-[300px] sm:w-[360px] sm:h-[360px] opacity-25"
      >
        <SikkuKolamSVG seed={`${CONFIG.brideName}${CONFIG.groomName}`} size={360} color="#D4AF37" strokeWidth={1.3} />
      </motion.div>

      {/* Swaying Jasmine strands flanking the temple arch */}
      <div className="pointer-events-none absolute -left-1 sm:left-2 top-8 z-20 animate-sway">
        <JasmineStrandSVG className="w-6 h-24 sm:w-7 sm:h-28 opacity-90" />
      </div>
      <div className="pointer-events-none absolute -right-1 sm:right-2 top-8 z-20 animate-sway" style={{ animationDelay: '-2.2s' }}>
        <JasmineStrandSVG className="w-6 h-24 sm:w-7 sm:h-28 opacity-90" />
      </div>

      {/* Gold Temple Arch Frame */}
      <motion.button
        type="button"
        onClick={handleTap}
        aria-label={tapHint || 'Tap the couple for a petal shower'}
        style={{
          transform: liteMode
            ? undefined
            : `perspective(900px) rotateY(${tilt.x}deg) rotateX(${-tilt.y}deg)`,
        }}
        className="relative z-10 w-[262px] sm:w-[308px] aspect-[3/4] rounded-t-[150px] rounded-b-[28px] p-[6px] bg-gradient-to-b from-gold-bright via-gold-antique to-gold-muted shadow-gold-lg transition-transform duration-300 cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-gold-bright"
      >
        {/* Inner decorative border */}
        <div className="relative w-full h-full rounded-t-[144px] rounded-b-[22px] overflow-hidden bg-emerald-deep border border-emerald-deep/70">
          {/* Couple artwork with gentle float */}
          <motion.img
            src={src}
            alt={`${CONFIG.brideName} and ${CONFIG.groomName}`}
            onError={() => {
              if (src !== CONFIG.coupleFallbackImage) setSrc(CONFIG.coupleFallbackImage);
              else setSrc('/couple/demo-couple.png');
            }}
            animate={liteMode ? undefined : { y: [0, -5, 0] }}
            transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
            className="w-full h-full object-cover object-top"
            draggable={false}
          />

          {/* Subtle golden rim glow at bottom */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-emerald-deep/85 via-emerald-deep/20 to-transparent" />

          {/* Tiny golden sparkles */}
          {!liteMode && (
            <>
              <motion.span
                animate={{ opacity: [0.2, 1, 0.2], scale: [0.7, 1.15, 0.7] }}
                transition={{ duration: 2.8, repeat: Infinity }}
                className="pointer-events-none absolute top-14 left-7 text-gold-bright"
              >
                <Sparkles className="w-4 h-4" />
              </motion.span>
              <motion.span
                animate={{ opacity: [0.15, 0.95, 0.15], scale: [0.6, 1.1, 0.6] }}
                transition={{ duration: 3.4, repeat: Infinity, delay: 1.1 }}
                className="pointer-events-none absolute top-24 right-7 text-gold-pale"
              >
                <Sparkles className="w-3.5 h-3.5" />
              </motion.span>
            </>
          )}
        </div>

        {/* Top crown kalasam ornament */}
        <div className="pointer-events-none absolute -top-3.5 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-gradient-to-b from-gold-bright to-gold-muted border-2 border-emerald-deep flex items-center justify-center shadow-gold">
          <div className="w-2 h-2 rounded-full bg-kumkum" />
        </div>
      </motion.button>

      {/* Petal shower & heart pop on tap */}
      <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-visible">
        <AnimatePresence>
          {bursts.map((burst) =>
            burst.petals.map((p) => (
              <motion.span
                key={p.id}
                initial={{ opacity: 1, x: 0, y: 20, scale: 0.4, rotate: 0 }}
                animate={{ opacity: 0, x: p.x, y: p.y, scale: 1.15, rotate: p.rot }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.45, ease: 'easeOut' }}
                className="absolute"
              >
                {p.type === 'heart' ? (
                  <Heart className="w-5 h-5 fill-kumkum-rose text-gold-pale drop-shadow" />
                ) : p.type === 'jasmine' ? (
                  <span className="block w-3 h-3 rounded-full bg-alabaster shadow-sm" />
                ) : (
                  <span className="block w-3.5 h-2.5 rounded-full bg-kumkum-rose/90 rotate-45 shadow-sm" />
                )}
              </motion.span>
            ))
          )}
        </AnimatePresence>
      </div>

      {tapHint && (
        <p className="mt-3 text-[11px] uppercase tracking-[0.18em] text-gold-pale/75">
          {tapHint}
        </p>
      )}
    </div>
  );
}

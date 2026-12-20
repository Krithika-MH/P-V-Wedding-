import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { Sparkles, FastForward } from 'lucide-react';
import { KuthuvilakkuSVG, RajaGopuramSVG, SikkuKolamSVG } from '../art/RoyalSVGs.jsx';
import { useI18n } from '../../i18n/index.jsx';
import { sound } from '../../utils/sound.js';
import { haptic } from '../../utils/haptics.js';
import { CONFIG, isThankYouActive } from '../../config.js';

/**
 * Unforgettable film-style opening storyboard:
 *   Stage 1 (lamp): Single brass Kuthuvilakku -> "Tap to light the lamp"
 *   Stage 2 (dawn): Flame ignites with rising embers & rays, Kolam draws itself,
 *                   Srirangam gopuram rises over Kaveri as sky turns indigo -> gold,
 *                   birds glide & bronze temple bell resonates.
 *   Stage 3 (doors): Carved temple doors with gold studs swing open into the hero!
 */
export function CinematicOpening({ onComplete, liteMode = false }) {
  const { t } = useI18n();
  const [stage, setStage] = useState('lamp'); // lamp | dawn | doors
  const [lit, setLit] = useState(false);
  const canvasRef = useRef(null);
  const rootRef = useRef(null);
  const timerIds = useRef([]);
  const thankYou = isThankYouActive();

  useEffect(() => {
    return () => {
      timerIds.current.forEach(clearTimeout);
    };
  }, []);

  // Rising golden embers & soft light bloom on Canvas when lamp ignites
  useEffect(() => {
    if (!lit || liteMode || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = Array.from({ length: 46 }).map(() => ({
      x: canvas.width / 2 + (Math.random() - 0.5) * 140,
      y: canvas.height * 0.48 + (Math.random() - 0.5) * 60,
      vy: -0.7 - Math.random() * 1.9,
      vx: (Math.random() - 0.5) * 0.9,
      r: 1.5 + Math.random() * 2.8,
      alpha: 0.45 + Math.random() * 0.55,
      color: Math.random() > 0.35 ? '#F6E8B1' : '#F2B632',
    }));

    let raf;
    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= 0.0035;
        if (p.alpha <= 0 || p.y < 0) {
          p.x = canvas.width / 2 + (Math.random() - 0.5) * 260;
          p.y = canvas.height * 0.72 + Math.random() * 120;
          p.alpha = 0.5 + Math.random() * 0.45;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [lit, liteMode]);

  const handleLightLamp = () => {
    if (lit) return;
    setLit(true);
    haptic([18, 40, 22]);
    sound.playFlame();
    sound.playNadaswaramSwell();

    if (liteMode) {
      timerIds.current.push(setTimeout(() => onComplete(), 900));
      return;
    }

    timerIds.current.push(
      setTimeout(() => {
        sound.playBell();
        setStage('dawn');
        // Animate kolam strokes drawing via GSAP
        requestAnimationFrame(() => {
          gsap.fromTo(
            '.kolam-draw-path',
            { strokeDasharray: 1, strokeDashoffset: 1 },
            { strokeDashoffset: 0, duration: 2.2, ease: 'power2.inOut', stagger: 0.2 }
          );
        });
      }, 950)
    );

    timerIds.current.push(
      setTimeout(() => {
        sound.playSilk();
        setStage('doors');
      }, 3650)
    );

    timerIds.current.push(
      setTimeout(() => {
        onComplete();
      }, 5050)
    );
  };

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[130] overflow-hidden flex flex-col items-center justify-center bg-emerald-deep select-none"
    >
      {/* Always-accessible Skip button */}
      <button
        type="button"
        onClick={() => {
          timerIds.current.forEach(clearTimeout);
          onComplete();
        }}
        className="fixed top-4 right-4 z-[160] tap-target px-4 py-2 rounded-full bg-emerald-deep/75 border border-gold-antique/45 text-gold-pale text-xs uppercase tracking-[0.16em] flex items-center gap-1.5 hover:bg-emerald-mid transition-colors"
      >
        <span>{t('common.skip')}</span>
        <FastForward className="w-3.5 h-3.5" />
      </button>

      {/* Sky gradient transitioning from dark emerald/indigo to golden Srirangam dawn */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        animate={{
          background:
            stage === 'lamp'
              ? lit
                ? 'radial-gradient(circle at 50% 45%, #3B2F16 0%, #112A22 50%, #07130F 100%)'
                : 'radial-gradient(circle at 50% 50%, #15352A 0%, #0B1D17 65%, #050E0B 100%)'
              : 'linear-gradient(180deg, #1E2749 0%, #6B2A42 42%, #D49A48 76%, #112A22 100%)',
        }}
        transition={{ duration: 1.5, ease: 'easeInOut' }}
      />

      {/* Embers canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-10" />

      {/* STAGE 1: THE BRASS KUTHUVILAKKU LAMP */}
      <AnimatePresence>
        {stage === 'lamp' && (
          <motion.div
            key="lamp"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.08 }}
            transition={{ duration: 0.7 }}
            className="relative z-20 flex flex-col items-center text-center px-6"
          >
            {thankYou && (
              <p className="font-display text-2xl sm:text-3xl text-gold-pale mb-4 max-w-sm">
                {t('opening.thankYouTitle')}
              </p>
            )}
            <button
              type="button"
              onClick={handleLightLamp}
              aria-label={t('opening.tapToLight')}
              className="group relative flex flex-col items-center focus:outline-none cursor-pointer"
            >
              {/* Soft radiating bloom after tap */}
              {lit && (
                <motion.div
                  initial={{ scale: 0.2, opacity: 0.9 }}
                  animate={{ scale: 2.8, opacity: 0 }}
                  transition={{ duration: 1.1, ease: 'easeOut' }}
                  className="pointer-events-none absolute top-12 w-40 h-40 rounded-full bg-turmeric/60 blur-2xl"
                />
              )}
              <motion.div
                animate={!lit ? { y: [0, -6, 0] } : { scale: [1, 1.04, 1] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
              >
                <KuthuvilakkuSVG lit={lit} className="w-44 h-56 sm:w-52 sm:h-64 drop-shadow-[0_12px_28px_rgba(242,182,50,0.28)]" />
              </motion.div>

              <motion.div
                animate={{ opacity: lit ? 0.5 : 1 }}
                className="mt-5 px-6 py-3 rounded-full glass-royal border-gold-antique/55 animate-pulse-gold flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-gold-bright" />
                <span className="font-display text-lg sm:text-xl font-semibold text-gold-pale tracking-wide">
                  {t('opening.tapToLight')}
                </span>
              </motion.div>
              <p className="mt-3 text-xs text-alabaster/65 tracking-wide">
                {t('opening.tapToLightSub')}
              </p>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* STAGE 2: KOLAM DAWN OVER SRIRANGAM & KAVERI */}
      <AnimatePresence>
        {(stage === 'dawn' || stage === 'doors') && (
          <motion.div
            key="dawn"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9 }}
            className="absolute inset-0 z-10 flex flex-col items-center justify-end pb-14 pointer-events-none"
          >
            {/* Drawing Sikku Kolam sky halo */}
            <div className="mb-4 opacity-85">
              <SikkuKolamSVG
                seed={`${CONFIG.brideName}${CONFIG.groomName}Dawn`}
                size={280}
                color="#F6E8B1"
                strokeWidth={2}
                draw={true}
                className="w-56 h-56 sm:w-72 sm:h-72"
              />
            </div>

            {/* Birds gliding across dawn sky */}
            {!liteMode && (
              <motion.div
                initial={{ x: '-35vw', y: 0, opacity: 0 }}
                animate={{ x: '35vw', y: -40, opacity: [0, 0.85, 0.85, 0] }}
                transition={{ duration: 3.4, ease: 'easeInOut' }}
                className="absolute top-[28%] flex gap-5 text-gold-pale/80 text-xl"
              >
                <span>︵</span>
                <span className="-mt-2 text-base">︵</span>
                <span className="text-sm">︵</span>
              </motion.div>
            )}

            {/* Rising Raja Gopuram silhouette */}
            <motion.div
              initial={{ y: 80, opacity: 0, scale: 0.92 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              transition={{ duration: 1.4, ease: 'easeOut' }}
              className="flex flex-col items-center"
            >
              <RajaGopuramSVG className="w-64 sm:w-80 h-auto" fill="#0E241C" stroke="#F0CF65" />
              <div className="mt-1 text-center">
                <p className="font-display text-3xl sm:text-5xl font-bold text-gold-shimmer tracking-wide">
                  {CONFIG.brideName} &amp; {CONFIG.groomName}
                </p>
                <p className="text-xs sm:text-sm uppercase tracking-[0.26em] text-gold-pale/90 mt-1">
                  {CONFIG.venueCity} • {CONFIG.weddingDateDisplay}
                </p>
              </div>
            </motion.div>

            {/* Flowing Kaveri gold lines */}
            <svg viewBox="0 0 800 60" className="w-full h-14 mt-2" preserveAspectRatio="none">
              <path d="M0 30 Q100 6 200 30 T400 30 T600 30 T800 30" stroke="#F0CF65" strokeWidth="2" fill="none" opacity="0.65" />
              <path d="M0 44 Q100 24 200 44 T400 44 T600 44 T800 44" stroke="#D4AF37" strokeWidth="1.2" fill="none" opacity="0.4" />
            </svg>
          </motion.div>
        )}
      </AnimatePresence>

      {/* STAGE 3: CARVED TEMPLE DOORS SWINGING OPEN */}
      <AnimatePresence>
        {stage === 'doors' && (
          <div className="fixed inset-0 z-30 flex pointer-events-none" style={{ perspective: '1400px' }}>
            {/* Left Carved Door */}
            <motion.div
              initial={{ rotateY: 0, x: '0%' }}
              animate={{ rotateY: -78, x: '-100%' }}
              transition={{ duration: 1.35, ease: [0.65, 0, 0.35, 1] }}
              style={{ transformOrigin: 'left center' }}
              className="w-1/2 h-full bg-gradient-to-r from-[#2D1B12] via-[#4A2B1B] to-[#3B2114] border-r-4 border-gold-antique flex flex-col justify-evenly items-end pr-6 sm:pr-10 shadow-2xl"
            >
              {[0, 1, 2, 3].map((row) => (
                <div key={row} className="flex gap-5">
                  <span className="w-4 h-4 rounded-full bg-gradient-to-br from-gold-bright to-gold-muted shadow" />
                  <span className="w-4 h-4 rounded-full bg-gradient-to-br from-gold-bright to-gold-muted shadow" />
                </div>
              ))}
            </motion.div>
            {/* Right Carved Door */}
            <motion.div
              initial={{ rotateY: 0, x: '0%' }}
              animate={{ rotateY: 78, x: '100%' }}
              transition={{ duration: 1.35, ease: [0.65, 0, 0.35, 1] }}
              style={{ transformOrigin: 'right center' }}
              className="w-1/2 h-full bg-gradient-to-l from-[#2D1B12] via-[#4A2B1B] to-[#3B2114] border-l-4 border-gold-antique flex flex-col justify-evenly items-start pl-6 sm:pl-10 shadow-2xl"
            >
              {[0, 1, 2, 3].map((row) => (
                <div key={row} className="flex gap-5">
                  <span className="w-4 h-4 rounded-full bg-gradient-to-br from-gold-bright to-gold-muted shadow" />
                  <span className="w-4 h-4 rounded-full bg-gradient-to-br from-gold-bright to-gold-muted shadow" />
                </div>
              ))}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

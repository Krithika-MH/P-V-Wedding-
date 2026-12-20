import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, FastForward } from 'lucide-react';
import { PVMonogramLogo, KuthuvilakkuSVG } from '../art/RoyalSVGs.jsx';
import { SikkuKolam } from '../art/SikkuKolam.jsx';
import { TamilWeddingStageBackdrop } from '../art/TamilWeddingStageBackdrop.jsx';
import { VarmalaScene } from './VarmalaScene.jsx';
import { sound } from '../../utils/sound.js';
import { haptic } from '../../utils/haptics.js';
import { CONFIG } from '../../config.js';

/**
 * Refined 3-Act Cinematic Tamil Wedding Entrance (plays on EVERY refresh, always skippable):
 *   Act 1 (seal)    : Real painted temple backdrop + authentic Sikku Kolam + custom P & V Wax Seal
 *                     ("வணக்கம்" -> "Welcome to the wedding of [Couple]" -> "[Date]")
 *   Act 2 (lamp)    : Light the Peacock Brass Kuthuvilakku Lamp -> AUTO-PLAYS real uploaded Nadaswaram MP3!
 *   Act 3 (varmala) : TRUE GSAP Timeline rigged character acting (VarmalaScene):
 *                     No garlands at start -> walk in -> Bride garlands Groom -> Groom garlands Bride
 *                     -> cross-fade seamlessly into their lifelike royal portrait!
 */
export function CinematicOpening({ onComplete, liteMode = false }) {
  const [stage, setStage] = useState('seal'); // seal | lamp | varmala
  const [lit, setLit] = useState(false);
  const [phaseText, setPhaseText] = useState('Here come the Bride & Groom');
  const timers = useRef([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const handleOpenSeal = () => {
    haptic(14);
    sound.playSilk();
    sound.playChime(1.05);
    setStage('lamp');
  };

  const handleLightLamp = () => {
    if (lit) return;
    setLit(true);
    haptic([16, 28, 16]);
    sound.playFlame();
    sound.playNadaswaramSwell(); // Real uploaded Nadaswaram & Thavil MP3!

    if (liteMode) {
      timers.current.push(setTimeout(() => onComplete(), 1000));
      return;
    }

    timers.current.push(
      setTimeout(() => {
        sound.playBell();
        setStage('varmala');
      }, 1350)
    );
  };

  return (
    <div className="fixed inset-0 z-[130] overflow-hidden flex flex-col items-center justify-center select-none bg-[#FAF3E3]">
      <TamilWeddingStageBackdrop dark={stage === 'lamp'} seed={CONFIG.brideName + CONFIG.groomName} />

      {/* Always-accessible Enter / Skip pill */}
      <button
        type="button"
        onClick={() => {
          timers.current.forEach(clearTimeout);
          sound.playNadaswaramSwell();
          onComplete();
        }}
        className="fixed top-4 right-4 z-[160] px-4 py-2 rounded-full bg-kumkum text-ivory border border-gold-bright text-[11px] uppercase tracking-[0.14em] font-semibold flex items-center gap-1.5 shadow-royal"
      >
        <span>Enter</span>
        <FastForward className="w-3.5 h-3.5" />
      </button>

      {/* ACT 1: ROYAL P & V WAX SEAL */}
      <AnimatePresence>
        {stage === 'seal' && (
          <motion.div
            key="seal"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.06 }}
            transition={{ duration: 0.45 }}
            className="relative z-20 flex flex-col items-center text-center px-5 max-w-sm w-full"
          >
            <SikkuKolam
              seed={`${CONFIG.brideName}${CONFIG.groomName}`}
              size={140}
              variant="mandala"
              animate={!liteMode}
              stroke="#C89828"
              dotColor="#841B38"
              strokeWidth={3.8}
              className="mb-3"
            />

            <div className="w-full rounded-3xl p-6 sm:p-7 bg-[#FFFCF5]/95 border-2 border-gold-antique shadow-royal-lg">
              <div className="h-[3px] w-20 mx-auto mb-3 bg-gradient-to-r from-leaf via-turmeric to-kumkum rounded-full" />
              <p className="font-ta text-3xl sm:text-4xl font-bold text-kumkum">வணக்கம்</p>
              <p className="text-[11px] uppercase tracking-[0.18em] text-peacock font-bold mt-2">
                Welcome to the wedding of
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-sandal mt-0.5 leading-tight">
                {CONFIG.brideName} &amp; {CONFIG.groomName}
              </h1>
              <p className="text-xs font-semibold text-leaf mt-1 mb-5">
                {CONFIG.weddingDateDisplay}
              </p>

              <motion.button
                type="button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.93 }}
                onClick={handleOpenSeal}
                className="mx-auto block rounded-full p-2 bg-gradient-to-br from-gold-pale via-gold-bright to-gold-muted shadow-gold-lg animate-pulse-gold cursor-pointer"
                aria-label="Tap the seal to open"
              >
                <PVMonogramLogo size={76} variant="seal" />
              </motion.button>
              <p className="text-[11px] font-bold text-kumkum mt-3 uppercase tracking-[0.18em]">
                Tap the seal to open
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ACT 2: LIGHT THE PEACOCK BRASS LAMP */}
      <AnimatePresence>
        {stage === 'lamp' && (
          <motion.div
            key="lamp"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.06 }}
            transition={{ duration: 0.5 }}
            className="relative z-20 flex flex-col items-center text-center px-5 max-w-md w-full"
          >
            <p className="text-xs uppercase tracking-[0.22em] text-gold-pale font-semibold mb-1">
              Welcome to the wedding of
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-gold-shimmer mb-3">
              {CONFIG.brideName} &amp; {CONFIG.groomName}
            </h2>

            <button
              type="button"
              onClick={handleLightLamp}
              aria-label="Tap to light the lamp"
              className="relative flex flex-col items-center cursor-pointer focus:outline-none"
            >
              {lit && (
                <motion.div
                  initial={{ scale: 0.2, opacity: 0.95 }}
                  animate={{ scale: 3.4, opacity: 0 }}
                  transition={{ duration: 1.2, ease: 'easeOut' }}
                  className="pointer-events-none absolute top-10 w-36 h-36 rounded-full bg-gold-bright/80 blur-2xl"
                />
              )}
              <KuthuvilakkuSVG lit={lit} className="w-36 h-48 sm:w-44 sm:h-56 drop-shadow-[0_14px_28px_rgba(229,190,82,0.45)]" />
              <div className="mt-4 px-6 py-3 rounded-full bg-ivory text-kumkum border-2 border-gold-bright shadow-gold-lg flex items-center gap-2 animate-pulse-gold">
                <Sparkles className="w-4 h-4 text-turmeric" />
                <span className="font-display text-lg sm:text-xl font-bold">Tap to light the lamp</span>
              </div>
              <p className="text-xs text-ivory/85 mt-2">
                ♪ Nadaswaram &amp; Thavil begins on tap
              </p>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ACT 3: TRUE GSAP RIGGED TAMIL VARMALA (MAALAI MAATRAL) CHARACTER ACTING */}
      <AnimatePresence>
        {stage === 'varmala' && (
          <motion.div
            key="varmala"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="relative z-20 flex flex-col items-center text-center px-4 w-full max-w-md"
          >
            <p className="text-xs uppercase tracking-[0.22em] text-peacock font-bold mb-1">
              {phaseText}
            </p>
            <h2 className="font-display text-3xl font-bold text-kumkum mb-3">
              {CONFIG.brideName} &amp; {CONFIG.groomName}
            </h2>
            <VarmalaScene
              onPhaseText={setPhaseText}
              onComplete={onComplete}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

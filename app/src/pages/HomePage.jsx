import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CalendarCheck,
  Camera,
  MessageCircleHeart,
  Gift,
  PlayCircle,
  Grid3x3,
  Sparkles,
  CheckCircle2,
  RotateCcw,
  UserCheck,
  LogIn,
  X,
  Heart,
} from 'lucide-react';
import { CONFIG, isThankYouActive, isWeddingDayActive } from '../config.js';
import { useI18n } from '../i18n/index.jsx';
import { AnimatedCouple } from '../components/art/AnimatedCouple.jsx';
import { SikkuKolam } from '../components/art/SikkuKolam.jsx';
import { TamilWeddingStageBackdrop } from '../components/art/TamilWeddingStageBackdrop.jsx';
import { RoyalLotusDividerSVG } from '../components/art/RoyalSVGs.jsx';
import { useCountdown } from '../components/layout/TopBar.jsx';
import { getStored, setStored } from '../utils/storage.js';
import { sound } from '../utils/sound.js';
import { haptic } from '../utils/haptics.js';

/**
 * Clean, Logical, Luminous Royal Home Page:
 *   - Logical hierarchy: "Welcome to the wedding of" -> "[Couple]" -> "[Date]"
 *   - Unmistakable Guest Sign-In Card so every guest immediately sees how to sign in once
 *   - Real hand-painted watercolor backdrop (zero artificial ClipArt!)
 *   - Authentic interwoven Sikku Kolams (zero separate circles!)
 *   - Seamless auto-playing Rituals motion reel (NO separate tab!)
 */
export function HomePage({ onNavigate, onReplayOpening, onOpenAlbumUpload, onOpenGuestPass, guestProfile, onToast, liteMode = false }) {
  const { t } = useI18n();
  const cd = useCountdown(CONFIG.weddingDateISO);
  const thankYou = isThankYouActive();
  const weddingDay = isWeddingDayActive();

  const [bingoOpen, setBingoOpen] = useState(false);
  const [bingoDone, setBingoDone] = useState(() => getStored('wedding_bingo_done', []));
  const [ritualIdx, setRitualIdx] = useState(0);
  const [builderTaps, setBuilderTaps] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setRitualIdx((i) => (i + 1) % CONFIG.rituals.length), 4500);
    return () => clearInterval(id);
  }, []);

  const hubTiles = [
    { id: 'rsvp', title: 'RSVP', desc: guestProfile?.dates?.length ? `${guestProfile.dates.length} date(s)` : 'Select dates', icon: CalendarCheck, cls: 'bg-kumkum text-ivory border-gold-bright/70' },
    { id: 'album', title: 'Photo Album', desc: 'Share & view', icon: Camera, cls: 'bg-peacock text-ivory border-gold-bright/60' },
    { id: 'wishes', title: 'Wishes Wall', desc: 'Pin a blessing', icon: MessageCircleHeart, cls: 'bg-ivory-card text-kumkum border-gold-antique/65' },
    { id: 'takehome', title: 'Thamboolam', desc: 'Gifts & Scroll', icon: Gift, cls: 'bg-turmeric-soft text-sandal border-gold-antique/70' },
    { id: 'video', title: 'Invite Video', desc: 'Watch film', icon: PlayCircle, cls: 'bg-leaf text-ivory border-gold-bright/60' },
    { id: 'bingo', title: 'Photo Bingo', desc: '9 moments', icon: Grid3x3, cls: 'bg-ivory-card text-peacock border-peacock/45' },
  ];

  const handleTile = (id) => {
    haptic(10);
    if (id === 'bingo') setBingoOpen(true);
    else onNavigate(id);
  };

  const handleBingoTap = (idx, label) => {
    haptic(10);
    const updated = bingoDone.includes(idx) ? bingoDone : [...bingoDone, idx];
    setBingoDone(updated);
    setStored('wedding_bingo_done', updated);
    setBingoOpen(false);
    onToast?.(`Captured! ${label}`);
    onOpenAlbumUpload?.(label);
  };

  const handleBuilderTap = () => {
    const next = builderTaps + 1;
    setBuilderTaps(next);
    if (next >= 3) {
      sound.playChime(1.2);
      onToast?.('Made with warmth, tradition & lots of love!');
      setBuilderTaps(0);
    }
  };

  const activeRitual = CONFIG.rituals[ritualIdx];
  const ritualImg =
    activeRitual.id === 'oonjal' || activeRitual.id === 'maalai'
      ? CONFIG.ritualOonjalImage
      : activeRitual.id === 'muhurtham' || activeRitual.id === 'saptapadi'
        ? CONFIG.ritualMuhurthamImage
        : CONFIG.coupleImage;

  return (
    <div className="min-h-dvh pt-20 pb-24 px-4 sm:px-6 relative overflow-x-hidden">
      <TamilWeddingStageBackdrop
        dark={false}
        seed={guestProfile?.name || `${CONFIG.brideName}${CONFIG.groomName}`}
      />

      <div className="relative z-10 max-w-md mx-auto flex flex-col items-center text-center w-full">
        {/* LOGICAL, ELEGANT, CLEAN TITLE HIERARCHY */}
        <p className="text-[11px] uppercase tracking-[0.24em] text-peacock font-bold">
          Welcome to the wedding of
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-royal-gold mt-1 leading-tight">
          {CONFIG.brideName} <span className="italic font-normal text-sandal-soft text-3xl">&amp;</span> {CONFIG.groomName}
        </h1>
        <p className="text-xs uppercase tracking-[0.2em] text-leaf font-bold mt-1 mb-4">
          {CONFIG.weddingDateDisplay}
        </p>

        {/* Lifelike Royal Couple Portrait in Gold Arch */}
        <AnimatedCouple
          liteMode={liteMode}
          tapHint="Tap portrait for a Sikku Kolam sparkle"
          artLabel="Portrait"
          realLabel="Photo"
        />

        {/* Live Countdown Pill */}
        <div className="mt-3 px-4 py-1.5 rounded-full card-royal border-gold-antique/60 inline-flex items-center gap-1.5 text-xs font-bold text-kumkum">
          <Sparkles className="w-3.5 h-3.5 text-turmeric shrink-0" />
          {thankYou ? (
            <span>With Gratitude</span>
          ) : weddingDay || cd.done ? (
            <span>Today is the Wedding Day</span>
          ) : (
            <span className="tabular-nums tracking-wide">
              {cd.days}{t('hero.days')} &nbsp;{String(cd.hours).padStart(2, '0')}{t('hero.hours')} &nbsp;{String(cd.mins).padStart(2, '0')}{t('hero.mins')} &nbsp;{String(cd.secs).padStart(2, '0')}{t('hero.secs')}
            </span>
          )}
        </div>

        {/* UNMISTAKABLE, PROMINENT GUEST SIGN-IN CARD (so guests immediately know to sign in!) */}
        <button
          type="button"
          onClick={onOpenGuestPass}
          className={`w-full mt-4 rounded-2xl p-3.5 border-2 flex items-center justify-between gap-3 text-left transition-all shadow-royal ${
            guestProfile?.name
              ? 'bg-leaf-soft/95 border-leaf/50 text-sandal'
              : 'bg-ivory-card border-kumkum text-kumkum hover:bg-kumkum-blush/40'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${guestProfile?.name ? 'bg-leaf text-ivory' : 'bg-kumkum text-ivory'}`}>
              {guestProfile?.name ? <UserCheck className="w-5 h-5" /> : <LogIn className="w-5 h-5" />}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold truncate">
                {guestProfile?.name ? `Signed in as ${guestProfile.name}` : 'Guest Sign-In (Start Here)'}
              </p>
              <p className="text-[11px] opacity-80 truncate">
                {guestProfile?.name
                  ? 'Tap to edit name or switch guest'
                  : 'Enter your name once to sync RSVP, photos, wishes & Thamboolam'}
              </p>
            </div>
          </div>
          <span className={`px-3 py-1 rounded-full text-[11px] font-bold shrink-0 ${guestProfile?.name ? 'bg-white text-leaf' : 'bg-kumkum text-ivory'}`}>
            {guestProfile?.name ? 'Edit' : 'Sign In'}
          </span>
        </button>

        <RoyalLotusDividerSVG className="w-48 h-6 my-3.5" />

        {/* COMPACT 2×3 MULTI-COLOUR QUICK-ACTION HUB */}
        <div className="w-full grid grid-cols-2 gap-2.5 sm:gap-3">
          {hubTiles.map((tile) => {
            const Icon = tile.icon;
            return (
              <motion.button
                key={tile.id}
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => handleTile(tile.id)}
                className={`tap-target btn-royal rounded-2xl p-3 sm:p-3.5 text-left border shadow-royal flex items-center gap-2.5 min-w-0 overflow-hidden ${tile.cls}`}
              >
                <span className="w-9 h-9 rounded-xl bg-black/10 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                </span>
                <div className="min-w-0 flex-1 overflow-hidden">
                  <p className="font-display text-base sm:text-lg font-bold leading-tight truncate">{tile.title}</p>
                  <p className="text-[10px] sm:text-[11px] opacity-85 leading-tight truncate">{tile.desc}</p>
                </div>
              </motion.button>
            );
          })}
        </div>

        <RoyalLotusDividerSVG className="w-48 h-6 my-4" />

        {/* SEAMLESS AUTO-PLAYING TRADITIONAL RITUALS MOTION-PICTURE REEL */}
        <div className="w-full rounded-3xl overflow-hidden card-royal border-2 border-gold-antique/55 shadow-royal-lg">
          <div className="relative h-52 sm:h-60 overflow-hidden bg-ivory-silk">
            <AnimatePresence mode="wait">
              <motion.img
                key={activeRitual.id}
                src={ritualImg}
                onError={(e) => { e.currentTarget.src = CONFIG.coupleImage; }}
                alt={activeRitual.title}
                initial={{ opacity: 0.25, scale: 1.06 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.2 }}
                transition={{ duration: 0.9, ease: 'easeInOut' }}
                className="w-full h-full object-cover object-top"
              />
            </AnimatePresence>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2B1A13]/85 via-[#2B1A13]/40 to-transparent p-4 text-left text-ivory">
              <p className="font-display text-xl font-bold leading-tight">{activeRitual.title}</p>
              <p className="text-[11px] text-ivory/90 mt-0.5 line-clamp-2">{activeRitual.desc}</p>
            </div>
          </div>
          <div className="flex items-center justify-center gap-1.5 py-2.5 bg-ivory-card">
            {CONFIG.rituals.map((r, i) => (
              <button
                key={r.id}
                type="button"
                aria-label={r.title}
                onClick={() => setRitualIdx(i)}
                className={`h-1.5 rounded-full transition-all ${i === ritualIdx ? 'w-6 bg-kumkum' : 'w-1.5 bg-gold-antique/45'}`}
              />
            ))}
          </div>
        </div>

        {/* Personalized Interwoven Sikku Kolam */}
        <div className="mt-5 flex flex-col items-center">
          <SikkuKolam
            seed={guestProfile?.name || `${CONFIG.brideName}${CONFIG.groomName}Footer`}
            size={118}
            variant="mandala"
            stroke="#C89828"
            dotColor="#841B38"
            strokeWidth={3.8}
          />
          {guestProfile?.name && (
            <p className="text-[10px] uppercase tracking-[0.18em] text-sandal-muted mt-1">
              Unique Sikku Kolam for {guestProfile.name}
            </p>
          )}
        </div>

        {thankYou && (
          <button
            type="button"
            onClick={() => onNavigate('thankyou')}
            className="w-full tap-target btn-royal mt-4 py-3.5 rounded-full card-kumkum font-semibold text-sm flex items-center justify-center gap-2"
          >
            <Heart className="w-4 h-4 fill-gold-bright text-gold-bright" />
            <span>Thank you for gracing our wedding</span>
          </button>
        )}

        <footer className="mt-4 flex flex-col items-center gap-1.5 text-[11px] text-sandal-muted">
          <button type="button" onClick={onReplayOpening} className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-kumkum font-semibold">
            <RotateCcw className="w-3 h-3" />
            <span>Replay welcome</span>
          </button>
          <p onClick={handleBuilderTap} className="cursor-pointer select-none opacity-80">
            {t('hero.craftedWithLove')}
          </p>
        </footer>
      </div>

      {/* PHOTO BINGO MODAL */}
      <AnimatePresence>
        {bingoOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setBingoOpen(false)} className="fixed inset-0 z-[130] bg-sandal/55 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.94, opacity: 0 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-md card-royal rounded-3xl p-5 sm:p-6 border-2 border-gold-antique/60">
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-display text-2xl font-bold text-kumkum">Photo Bingo</h2>
                <button type="button" onClick={() => setBingoOpen(false)} className="w-9 h-9 rounded-full hover:bg-kumkum/10 flex items-center justify-center text-sandal"><X className="w-5 h-5" /></button>
              </div>
              <p className="text-xs text-sandal-soft mb-4">Tap any square to upload that moment straight to the album.</p>
              <div className="grid grid-cols-3 gap-2">
                {CONFIG.bingoKeys.map((key, idx) => {
                  const label = t(key);
                  const checked = bingoDone.includes(idx);
                  return (
                    <button key={key} type="button" onClick={() => handleBingoTap(idx, label)} className={`aspect-square rounded-2xl p-2 border flex flex-col items-center justify-center text-center overflow-hidden ${checked ? 'bg-leaf text-ivory border-gold-bright shadow-royal' : 'bg-ivory border-gold-antique/45 text-sandal hover:border-kumkum'}`}>
                      {checked ? <CheckCircle2 className="w-5 h-5 text-gold-bright mb-1 shrink-0" /> : <Camera className="w-4 h-4 text-peacock mb-1 shrink-0" />}
                      <span className="text-[10px] sm:text-[11px] font-semibold leading-tight break-words">{label}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

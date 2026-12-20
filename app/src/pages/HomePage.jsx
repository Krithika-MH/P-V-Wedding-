import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  MapPin,
  Play,
  ExternalLink,
  Coffee,
  Bell,
  Camera,
  MessageCircleHeart,
  Gift,
  Sparkles,
  RotateCcw,
  Heart,
} from 'lucide-react';
import { CONFIG, ENV, isThankYouActive, isWeddingDayActive } from '../config.js';
import { useI18n } from '../i18n/index.jsx';
import { AnimatedCouple } from '../components/art/AnimatedCouple.jsx';
import { RajaGopuramSVG, ToranamBannerSVG, KaveriDividerSVG, TempleCornerSVG } from '../components/art/RoyalSVGs.jsx';
import { useCountdown } from '../components/layout/TopBar.jsx';
import { ExtrasSection } from './ExtrasSection.jsx';
import { sound } from '../utils/sound.js';
import { haptic } from '../utils/haptics.js';
import { getGuestProfile } from '../utils/storage.js';

gsap.registerPlugin(ScrollTrigger);

export function HomePage({ onNavigate, onReplayOpening, onOpenAlbumUpload, onToast, liteMode = false, onScrollProgress }) {
  const { t } = useI18n();
  const cd = useCountdown(CONFIG.weddingDateISO);
  const thankYou = isThankYouActive();
  const weddingDay = isWeddingDayActive();
  const profile = getGuestProfile();

  const [videoPlaying, setVideoPlaying] = useState(false);
  const [builderTaps, setBuilderTaps] = useState(0);
  const containerRef = useRef(null);
  const gopuramParallaxRef = useRef(null);

  // Scroll-as-camera: Lenis smooth scroll + GSAP ScrollTrigger depth parallax
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      onScrollProgress?.(h > 0 ? window.scrollY / h : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    if (liteMode) {
      return () => window.removeEventListener('scroll', onScroll);
    }

    const lenis = new Lenis({ duration: 1.05, smoothWheel: true, touchMultiplier: 1.4 });
    let rafId;
    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    const ctx = gsap.context(() => {
      if (gopuramParallaxRef.current) {
        gsap.to(gopuramParallaxRef.current, {
          y: -60,
          scale: 1.06,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top top',
            end: '40% top',
            scrub: true,
          },
        });
      }
      gsap.utils.toArray('.reveal-card').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: 'power2.out',
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          }
        );
      });
    }, containerRef);

    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(rafId);
      lenis.destroy();
      ctx.revert();
    };
  }, [liteMode, onScrollProgress]);

  const handleCoffeeEasterEgg = () => {
    haptic(12);
    sound.playChime(1.25);
    onToast?.(t('twoCities.coffeeEgg'));
  };

  const handleBellEasterEgg = () => {
    haptic(16);
    sound.playBell();
    onToast?.(t('twoCities.bellEgg'));
  };

  const handleBuilderTap = () => {
    const next = builderTaps + 1;
    setBuilderTaps(next);
    if (next >= 3) {
      sound.playChime(1.2);
      haptic([12, 24, 12]);
      onToast?.(t('hero.builderEgg'));
      setBuilderTaps(0);
    }
  };

  const startSteps = [
    { n: '1', title: t('startHere.step1Title'), desc: t('startHere.step1Desc'), icon: MapPin, tab: 'rsvp', accent: 'from-kumkum to-kumkum-deep' },
    { n: '2', title: t('startHere.step2Title'), desc: t('startHere.step2Desc'), icon: Camera, tab: 'album', accent: 'from-peacock to-emerald-mid' },
    { n: '3', title: t('startHere.step3Title'), desc: t('startHere.step3Desc'), icon: MessageCircleHeart, tab: 'wishes', accent: 'from-gold-muted to-[#7C5F13]' },
    { n: '4', title: t('startHere.step4Title'), desc: t('startHere.step4Desc'), icon: Gift, tab: 'takehome', accent: 'from-emerald-soft to-emerald-deep' },
  ];

  const driveEmbedUrl = ENV.inviteVideoDriveId
    ? `https://drive.google.com/file/d/${encodeURIComponent(ENV.inviteVideoDriveId)}/preview`
    : '';
  const driveOpenUrl = ENV.inviteVideoDriveId
    ? `https://drive.google.com/file/d/${encodeURIComponent(ENV.inviteVideoDriveId)}/view`
    : '';

  return (
    <div ref={containerRef} className="pb-24">
      {/* HERO SECTION: Scroll-as-camera dawn → dusk temple atmosphere */}
      <section className="relative min-h-[92dvh] flex flex-col items-center justify-center px-4 pt-20 pb-12 overflow-hidden hero-grain hero-vignette bg-gradient-to-b from-[#0E241C] via-[#133127] to-[#112A22]">
        {/* Mango leaf Toranam at top edge */}
        <div className="pointer-events-none absolute top-14 inset-x-0 z-10 opacity-90">
          <ToranamBannerSVG className="w-full h-11 sm:h-14" />
        </div>

        {/* Far-layer Srirangam Raja Gopuram parallax silhouette */}
        <div
          ref={gopuramParallaxRef}
          className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 opacity-[0.14] z-0"
        >
          <RajaGopuramSVG className="w-[340px] sm:w-[540px] h-auto" stroke="#D4AF37" fill="#0A1B15" />
        </div>

        {/* Ambient floating jasmine petals */}
        {!liteMode && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden z-0">
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <span
                key={i}
                style={{
                  left: `${10 + i * 13}%`,
                  '--drift': `${(i % 2 === 0 ? 1 : -1) * (25 + i * 8)}px`,
                  animation: `petalFall ${11 + i * 1.4}s linear ${i * 1.3}s infinite`,
                }}
                className="absolute -top-6 w-2.5 h-2.5 rounded-full bg-alabaster/75 blur-[0.3px]"
              />
            ))}
          </div>
        )}

        <div className="relative z-10 flex flex-col items-center text-center max-w-2xl mx-auto">
          {/* Welcome back personalization */}
          {profile.name ? (
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xs uppercase tracking-[0.22em] text-gold-pale/85 mb-3"
            >
              {t('common.welcomeBack', { name: profile.name })}
            </motion.p>
          ) : (
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-ta text-sm sm:text-base text-gold-pale/90 mb-3"
            >
              வணக்கம் • {t('common.vanakkam')}
            </motion.p>
          )}

          {/* Animated Couple in Gold Arch */}
          <AnimatedCouple liteMode={liteMode} tapHint={t('hero.tapCoupleHint')} />

          {/* Title & Tamil auspicious blessing */}
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.7 }}
            className="font-display text-4xl sm:text-6xl font-bold text-gold-shimmer mt-5 leading-[1.06] tracking-wide"
          >
            {CONFIG.brideName} <span className="italic font-normal text-alabaster/90 text-3xl sm:text-4xl">{t('hero.weds')}</span> {CONFIG.groomName}
          </motion.h1>

          <p className="font-ta text-sm sm:text-base text-gold-pale/90 mt-2">
            {t('hero.tamilLine')}
          </p>

          {/* Venue + Date + Maps button */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 text-sm text-alabaster/90">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <MapPin className="w-4 h-4 text-gold-bright" />
              {CONFIG.venueCity}
            </span>
            <span className="text-gold-antique/60">•</span>
            <span>{CONFIG.weddingDateDisplay}</span>
            <a
              href={CONFIG.venueMapsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-mid border border-gold-antique/45 text-gold-pale text-xs font-medium hover:border-gold-bright transition-colors"
            >
              <span>{t('hero.openInMaps')}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {/* Live Hero Countdown Pill */}
          <div className="mt-5 px-5 py-2.5 rounded-full glass-royal border-gold-antique/50 inline-flex items-center gap-2 text-sm text-gold-bright shadow-gold">
            <Sparkles className="w-4 h-4 text-turmeric" />
            {thankYou ? (
              <span className="font-medium">{t('hero.thankYouBadge')}</span>
            ) : weddingDay || cd.done ? (
              <span className="font-semibold">{t('hero.weddingDayBadge')}</span>
            ) : (
              <span className="tabular-nums font-semibold tracking-wide">
                {cd.days}{t('hero.days')} &nbsp; {String(cd.hours).padStart(2, '0')}{t('hero.hours')} &nbsp; {String(cd.mins).padStart(2, '0')}{t('hero.mins')} &nbsp; {String(cd.secs).padStart(2, '0')}{t('hero.secs')}
              </span>
            )}
          </div>

          {/* Thank-You shortcut banner (post-wedding) */}
          {thankYou && (
            <button
              type="button"
              onClick={() => onNavigate('thankyou')}
              className="tap-target btn-royal mt-5 px-6 py-3 rounded-full bg-gradient-to-r from-kumkum to-kumkum-rose text-alabaster font-semibold text-sm shadow-gold flex items-center gap-2"
            >
              <Heart className="w-4 h-4 fill-current" />
              <span>{t('thankYou.title')}</span>
            </button>
          )}
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4">
        <KaveriDividerSVG className="w-full h-9 my-2" />
      </div>

      {/* INVITE VIDEO inside gold gopuram-arch frame */}
      <section className="reveal-card max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <div className="text-center mb-6">
          <p className="text-[11px] uppercase tracking-[0.26em] text-gold-bright/85">{t('invite.eyebrow')}</p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-alabaster mt-1">{t('invite.title')}</h2>
          <p className="text-sm text-alabaster/70 mt-1">{t('invite.subtitle')}</p>
        </div>

        <div className="relative rounded-t-[84px] rounded-b-3xl p-1.5 bg-gradient-to-b from-gold-bright via-gold-antique to-gold-muted shadow-gold-lg max-w-xl mx-auto">
          <div className="relative rounded-t-[78px] rounded-b-[20px] overflow-hidden bg-emerald-deep aspect-video">
            {driveEmbedUrl && videoPlaying ? (
              <iframe
                src={driveEmbedUrl}
                title="Wedding Invitation Video"
                className="w-full h-full border-0"
                allow="autoplay; fullscreen"
                allowFullScreen
              />
            ) : (
              <div className="relative w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[radial-gradient(circle_at_50%_40%,#1F4B3C,#0B1D17)]">
                <img
                  src="/og-cover.png"
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover opacity-35"
                />
                <div className="relative z-10 flex flex-col items-center">
                  <button
                    type="button"
                    onClick={() => {
                      haptic(14);
                      sound.playChime(1.0);
                      if (driveEmbedUrl) setVideoPlaying(true);
                      else onToast?.(t('invite.placeholderDesc'));
                    }}
                    className="tap-target btn-royal w-16 h-16 rounded-full bg-gradient-to-br from-gold-bright to-gold-muted text-emerald-deep flex items-center justify-center shadow-gold-lg mb-3"
                    aria-label={t('invite.playBtn')}
                  >
                    <Play className="w-7 h-7 fill-emerald-deep ml-1" />
                  </button>
                  <p className="font-display text-2xl font-semibold text-gold-pale">
                    {driveEmbedUrl ? t('invite.playBtn') : t('invite.placeholderTitle')}
                  </p>
                  {!driveEmbedUrl && (
                    <p className="text-xs text-alabaster/75 mt-1 max-w-xs">{t('invite.placeholderDesc')}</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {driveOpenUrl && (
          <div className="text-center mt-4">
            <a
              href={driveOpenUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-gold-pale/85 hover:text-gold-bright underline underline-offset-4"
            >
              <span>{t('invite.openInDrive')}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}
      </section>

      {/* START HERE: 4 big numbered cards */}
      <section className="reveal-card max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <div className="text-center mb-7">
          <p className="text-[11px] uppercase tracking-[0.26em] text-gold-bright/85">{t('startHere.eyebrow')}</p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-alabaster mt-1">{t('startHere.title')}</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {startSteps.map((s) => {
            const Icon = s.icon;
            return (
              <motion.button
                key={s.n}
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => onNavigate(s.tab)}
                className={`tap-target btn-royal group relative overflow-hidden rounded-3xl p-5 sm:p-6 text-left border border-gold-antique/35 bg-gradient-to-br ${s.accent} shadow-temple flex items-center gap-4`}
              >
                <span className="font-display text-5xl font-bold text-gold-bright/45 group-hover:text-gold-bright/80 transition-colors leading-none shrink-0 w-9">
                  {s.n}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-2xl font-semibold text-alabaster leading-tight">{s.title}</h3>
                  <p className="text-sm text-alabaster/80 mt-1">{s.desc}</p>
                </div>
                <span className="w-11 h-11 rounded-2xl bg-black/20 border border-gold-antique/35 flex items-center justify-center text-gold-pale shrink-0">
                  <Icon className="w-5 h-5" />
                </span>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* OUR TWO CITIES route story strip with Coffee & Bell Easter Eggs */}
      <section className="reveal-card max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <div className="relative glass-royal rounded-3xl p-6 sm:p-9 overflow-hidden">
          <TempleCornerSVG className="absolute top-2 left-2 w-8 h-8 opacity-65" />
          <TempleCornerSVG className="absolute top-2 right-2 w-8 h-8 opacity-65" flipX />
          <TempleCornerSVG className="absolute bottom-2 left-2 w-8 h-8 opacity-65" flipY />
          <TempleCornerSVG className="absolute bottom-2 right-2 w-8 h-8 opacity-65" flipX flipY />

          <div className="text-center max-w-xl mx-auto relative z-10">
            <p className="text-[11px] uppercase tracking-[0.26em] text-gold-bright/85">{t('twoCities.eyebrow')}</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-alabaster mt-1">{t('twoCities.title')}</h2>
            <p className="text-sm sm:text-base text-alabaster/80 mt-3 leading-relaxed">{t('twoCities.story')}</p>

            {/* Interactive golden route strip */}
            <div className="mt-7 flex items-center justify-between gap-2 sm:gap-4 max-w-md mx-auto">
              <button
                type="button"
                onClick={handleCoffeeEasterEgg}
                className="tap-target btn-royal px-4 py-3 rounded-2xl bg-emerald-deep/80 border border-gold-antique/45 hover:border-gold-bright flex flex-col items-center gap-1 min-w-[108px]"
              >
                <Coffee className="w-5 h-5 text-turmeric" />
                <span className="font-display text-lg font-semibold text-gold-pale">{CONFIG.originCity}</span>
              </button>

              <svg viewBox="0 0 140 24" className="flex-1 h-6 min-w-[40px]" fill="none" aria-hidden="true">
                <path
                  d="M2 14 Q35 2 70 12 T138 12"
                  stroke="#D4AF37"
                  strokeWidth="2.5"
                  strokeDasharray="6 6"
                  className="route-flow"
                />
                <circle cx="4" cy="14" r="3.5" fill="#F2B632" />
                <circle cx="136" cy="12" r="3.5" fill="#F0CF65" />
              </svg>

              <button
                type="button"
                onClick={handleBellEasterEgg}
                className="tap-target btn-royal px-4 py-3 rounded-2xl bg-emerald-deep/80 border border-gold-antique/45 hover:border-gold-bright flex flex-col items-center gap-1 min-w-[108px]"
              >
                <Bell className="w-5 h-5 text-gold-bright" />
                <span className="font-display text-lg font-semibold text-gold-pale">{CONFIG.venueCity}</span>
              </button>
            </div>
            <p className="text-[11px] text-gold-pale/65 mt-3">{t('twoCities.tapHint')}</p>
          </div>
        </div>
      </section>

      {/* LITTLE EXTRAS: Trivia, Photo Bingo, post-wedding Feedback */}
      <ExtrasSection
        onOpenAlbumUpload={(bingoLabel) => onOpenAlbumUpload?.(bingoLabel)}
        onToast={onToast}
      />

      {/* FOOTER */}
      <footer className="max-w-3xl mx-auto px-4 pt-6 pb-8 text-center border-t border-gold-antique/15 mt-6">
        <button
          type="button"
          onClick={onReplayOpening}
          className="tap-target inline-flex items-center gap-1.5 text-xs text-gold-pale/80 hover:text-gold-bright underline underline-offset-4"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{t('opening.replayOpening')}</span>
        </button>

        {thankYou && (
          <div className="mt-2">
            <button
              type="button"
              onClick={() => onNavigate('thankyou')}
              className="text-xs text-kumkum-blush hover:text-gold-bright underline underline-offset-4"
            >
              {t('thankYou.eyebrow')} →
            </button>
          </div>
        )}

        <p
          onClick={handleBuilderTap}
          className="mt-5 text-[11px] text-alabaster/45 select-none cursor-pointer"
        >
          {t('hero.craftedWithLove')}
        </p>
      </footer>
    </div>
  );
}

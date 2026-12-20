import React, { useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Download,
  Share2,
  Check,
  Gift,
  Archive,
  X,
  Shuffle,
  Camera,
  Coffee,
} from 'lucide-react';
import { CONFIG } from '../config.js';
import { useI18n } from '../i18n/index.jsx';
import { getGuestProfile, saveGuestProfile, getStored, setStored } from '../utils/storage.js';
import { AvatarRenderer, AVATAR_DEFAULTS, AVATAR_OPTIONS } from '../components/art/AvatarRenderer.jsx';
import { SikkuKolamSVG, KuthuvilakkuSVG } from '../components/art/RoyalSVGs.jsx';
import { toonifySelfie } from '../utils/imageUtils.js';
import {
  generateBlessingCardPng,
  generateDigiPolaroidPng,
  generateRecipeCardPng,
  downloadAllThamboolamZip,
  triggerDownload,
  shareBlobIfPossible,
} from '../utils/canvasCards.js';
import { hashString } from '../utils/kolam.js';
import { sound } from '../utils/sound.js';
import { haptic } from '../utils/haptics.js';

function svgNodeToDataUrl(svgEl) {
  if (!svgEl) return '';
  const xml = new XMLSerializer().serializeToString(svgEl);
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
}

export function TakeHomePage({ onToast, initialFocus = 'tray' }) {
  const { t, lang, fontForCanvas } = useI18n();
  const profile = getGuestProfile();

  const [section, setSection] = useState(initialFocus); // tray | digime | polaroid
  const [guestName, setGuestName] = useState(profile.name || '');
  const [unwrapped, setUnwrapped] = useState(() => getStored('thamboolam_unwrapped', false));
  const [opened, setOpened] = useState(() => getStored('thamboolam_opened', []));
  const [activeGift, setActiveGift] = useState(null); // 1..6

  // Digi Me Avatar state
  const [avatar, setAvatar] = useState(() => profile.avatar || AVATAR_DEFAULTS);
  const [toonSelfieUrl, setToonSelfieUrl] = useState('');
  const [realSelfieUrl, setRealSelfieUrl] = useState(profile.selfieData || '');
  const [useSelfie, setUseSelfie] = useState(false);

  // Polaroid Studio state
  const [backdrop, setBackdrop] = useState('gopuram'); // gopuram | mandap | sunset
  const [frameStyle, setFrameStyle] = useState('kanjeevaram'); // polaroid | kanjeevaram | film
  const [polaroidCaption, setPolaroidCaption] = useState(`Celebrating at ${CONFIG.venueCity}!`);
  const [polaroidPreview, setPolaroidPreview] = useState(null);
  const [busy, setBusy] = useState(false);

  // Gift results
  const [blessingCard, setBlessingCard] = useState(null);
  const [recipeCard, setRecipeCard] = useState(null);
  const hiddenAvatarWrapRef = useRef(null);

  const seedIdx = hashString(guestName || 'Guest');
  const blessingsList = t('takeHome.blessings');
  const fortunesList = t('takeHome.fortunes');
  const myBlessing = Array.isArray(blessingsList) ? blessingsList[seedIdx % blessingsList.length] : 'May joy walk beside you!';
  const myFortune = Array.isArray(fortunesList) ? fortunesList[seedIdx % fortunesList.length] : 'Warm joy awaits you this year!';

  const markOpened = (id) => {
    const next = opened.includes(id) ? opened : [...opened, id];
    setOpened(next);
    setStored('thamboolam_opened', next);
    if (next.length === 6 && opened.length < 6) {
      sound.playBell();
      setTimeout(() => sound.playChime(1.2), 350);
      haptic([20, 40, 20]);
      onToast?.(t('takeHome.completeTitle'));
    }
  };

  const handleUnwrapTray = () => {
    sound.playSilk();
    sound.playBell();
    haptic([18, 30, 18]);
    setUnwrapped(true);
    setStored('thamboolam_unwrapped', true);
  };

  const openGift = async (id) => {
    haptic(14);
    sound.playChime(0.95 + id * 0.08);
    setActiveGift(id);
    markOpened(id);

    if (id === 1 && !blessingCard) {
      const card = await generateBlessingCardPng({
        name: guestName.trim() || 'Dear Friend',
        blessing: myBlessing,
        langCode: lang,
        fontFamily: fontForCanvas(lang),
      });
      setBlessingCard(card);
    }
    if (id === 6 && !recipeCard) {
      const rc = await generateRecipeCardPng(CONFIG.familyRecipe);
      setRecipeCard(rc);
    }
  };

  const updateAvatar = (patch) => {
    const next = { ...avatar, ...patch };
    setAvatar(next);
    saveGuestProfile({ avatar: next });
  };

  const randomizeAvatar = () => {
    haptic(10);
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    updateAvatar({
      skin: pick(AVATAR_OPTIONS.skins),
      hair: pick(AVATAR_OPTIONS.hairs).id,
      hairColor: pick(AVATAR_OPTIONS.hairColors),
      outfit: pick(AVATAR_OPTIONS.outfits).id,
      outfitColor: pick(AVATAR_OPTIONS.outfitColors),
      glasses: pick(AVATAR_OPTIONS.glasses).id,
      mark: pick(AVATAR_OPTIONS.marks).id,
      jasmine: Math.random() > 0.4,
      turban: Math.random() > 0.85,
    });
  };

  const matchMyTeam = () => {
    const isGroom = (profile.team || 'bride') === 'groom';
    updateAvatar({
      outfitColor: isGroom ? '#1D6B80' : '#8B1E3F',
      accentColor: '#D4AF37',
    });
    sound.playChime(1.1);
  };

  const handleToonUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const toon = await toonifySelfie(file, 360);
      setToonSelfieUrl(toon);
      setUseSelfie(true);
      sound.playChime(1.15);
      onToast?.('Toon selfie ready!');
    } catch {
      onToast?.(t('album.heicNotice'));
    }
  };

  const buildPolaroid = async () => {
    setBusy(true);
    try {
      const svgEl = hiddenAvatarWrapRef.current?.querySelector('svg');
      const res = await generateDigiPolaroidPng({
        guestName: guestName.trim() || 'Dear Friend',
        caption: polaroidCaption,
        backdrop,
        frameStyle,
        hasJasmine: opened.includes(4),
        guestSvgDataUrl: svgNodeToDataUrl(svgEl),
        selfieDataUrl: useSelfie ? toonSelfieUrl || realSelfieUrl : '',
      });
      setPolaroidPreview(res);
      sound.playChime(1.12);
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadZip = async () => {
    setBusy(true);
    try {
      const bundle = [];
      const bCard =
        blessingCard ||
        (await generateBlessingCardPng({
          name: guestName.trim() || 'Dear Friend',
          blessing: myBlessing,
          langCode: lang,
          fontFamily: fontForCanvas(lang),
        }));
      bundle.push({ filename: 'Blessing-Card-Kolam.png', blob: bCard.blob });

      const rCard = recipeCard || (await generateRecipeCardPng(CONFIG.familyRecipe));
      bundle.push({ filename: 'Family-Recipe-Card.png', blob: rCard.blob });

      const svgEl = hiddenAvatarWrapRef.current?.querySelector('svg');
      const pCard =
        polaroidPreview ||
        (await generateDigiPolaroidPng({
          guestName: guestName.trim() || 'Dear Friend',
          caption: polaroidCaption,
          backdrop,
          frameStyle,
          hasJasmine: opened.includes(4),
          guestSvgDataUrl: svgNodeToDataUrl(svgEl),
          selfieDataUrl: useSelfie ? toonSelfieUrl || realSelfieUrl : '',
        }));
      bundle.push({ filename: 'Digi-Polaroid.png', blob: pCard.blob });

      await downloadAllThamboolamZip(bundle, `${CONFIG.brideName}${CONFIG.groomName}-Digital-Thamboolam.zip`);
      sound.playChime(1.25);
    } finally {
      setBusy(false);
    }
  };

  const gifts = useMemo(
    () => [
      { id: 1, title: t('takeHome.gift1Title'), sub: t('takeHome.gift1Sub'), emoji: '🥥', glow: 'from-[#6B4423] to-[#3B2512]' },
      { id: 2, title: t('takeHome.gift2Title'), sub: t('takeHome.gift2Sub'), emoji: '🍃', glow: 'from-[#1E5B3A] to-[#0F3120]' },
      { id: 3, title: t('takeHome.gift3Title'), sub: t('takeHome.gift3Sub'), emoji: '🌺', glow: 'from-kumkum to-[#5E1128]' },
      { id: 4, title: t('takeHome.gift4Title'), sub: t('takeHome.gift4Sub'), emoji: '🌼', glow: 'from-[#E0D6C0] to-[#B5A482]' },
      { id: 5, title: t('takeHome.gift5Title'), sub: t('takeHome.gift5Sub'), emoji: '💛', glow: 'from-gold-muted to-[#6B4F0E]' },
      { id: 6, title: t('takeHome.gift6Title'), sub: t('takeHome.gift6Sub'), emoji: '💌', glow: 'from-peacock to-[#133D4A]' },
    ],
    [t]
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-20 pb-28">
      {/* Hidden clean SVG avatar renderer for Canvas capture */}
      <div ref={hiddenAvatarWrapRef} className="fixed -left-[9999px] top-0 pointer-events-none">
        <AvatarRenderer config={avatar} size={260} showKumkumGlow={opened.includes(3)} />
      </div>

      <div className="text-center mb-6">
        <p className="text-[11px] uppercase tracking-[0.26em] text-gold-bright/85">{CONFIG.brideName} &amp; {CONFIG.groomName}</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-gold-shimmer mt-1">{t('takeHome.title')}</h1>
        <p className="text-sm text-alabaster/75 mt-1">{t('takeHome.subtitle')}</p>
      </div>

      {/* Mode Switch Tabs */}
      <div className="flex justify-center gap-2 mb-6 flex-wrap">
        {[
          { id: 'tray', label: t('takeHome.title'), icon: Gift },
          { id: 'digime', label: t('takeHome.digiMeTitle'), icon: Sparkles },
          { id: 'polaroid', label: t('takeHome.polaroidTitle'), icon: Camera },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className={`tap-target px-4 py-2.5 rounded-full text-xs font-semibold border inline-flex items-center gap-1.5 ${
                section === tab.id ? 'bg-gold-antique text-emerald-deep border-gold-bright shadow-gold' : 'glass-royal text-alabaster border-gold-antique/30'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Guest Name Personalization bar */}
      <div className="max-w-sm mx-auto mb-6">
        <input
          type="text"
          value={guestName}
          onChange={(e) => {
            setGuestName(e.target.value);
            saveGuestProfile({ name: e.target.value });
            setBlessingCard(null);
          }}
          placeholder={t('rsvp.namePlaceholder')}
          className="w-full text-center rounded-full bg-emerald-deep/85 border border-gold-antique/45 px-5 py-2.5 text-sm text-gold-pale placeholder:text-alabaster/40 focus:border-gold-bright outline-none"
        />
      </div>

      {/* SECTION 1: DIGITAL THAMBOOLAM RITUAL TRAY */}
      {section === 'tray' && (
        <div className="space-y-6">
          {!unwrapped ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative glass-royal rounded-[36px] p-8 sm:p-12 text-center overflow-hidden border-2 border-gold-antique/55"
            >
              <div className="flex justify-center mb-2">
                <KuthuvilakkuSVG lit={true} className="w-24 h-32" />
              </div>
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleUnwrapTray}
                className="relative mx-auto w-full max-w-sm rounded-3xl p-8 bg-gradient-to-br from-kumkum via-[#701532] to-[#4A0D20] border-4 border-gold-bright shadow-gold-lg cursor-pointer"
              >
                <div className="w-full h-1 bg-gold-bright/70 mb-4 rounded-full" />
                <p className="font-ta text-sm text-gold-pale/90 mb-1">வணக்கம் • தாம்பூலம்</p>
                <p className="font-display text-3xl sm:text-4xl font-bold text-gold-shimmer">
                  {guestName || 'Dear Guest'}
                </p>
                <p className="text-xs uppercase tracking-[0.2em] text-gold-pale/85 mt-4 animate-pulse">
                  {t('takeHome.tapToUnwrap')}
                </p>
                <div className="w-full h-1 bg-gold-bright/70 mt-4 rounded-full" />
              </motion.button>
            </motion.div>
          ) : (
            <>
              {/* Brass Plate Progress */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3.5 rounded-2xl glass-royal">
                <span className="text-sm font-semibold text-gold-pale">
                  {t('takeHome.progress', { count: opened.length })}
                </span>
                <div className="w-full sm:w-48 h-2.5 rounded-full bg-emerald-deep overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-gold-muted via-gold-bright to-turmeric transition-all duration-500"
                    style={{ width: `${(opened.length / 6) * 100}%` }}
                  />
                </div>
              </div>

              {/* 6 Glowing Sacred Items on the Brass Plate */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {gifts.map((g, idx) => {
                  const isOpen = opened.includes(g.id);
                  return (
                    <motion.button
                      key={g.id}
                      type="button"
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.06 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => openGift(g.id)}
                      className={`relative rounded-3xl p-5 text-center border-2 transition-all bg-gradient-to-br ${g.glow} ${
                        isOpen ? 'border-gold-bright shadow-gold' : 'border-gold-antique/45 hover:border-gold-bright'
                      }`}
                    >
                      {isOpen && (
                        <span className="absolute top-3 right-3 w-6 h-6 rounded-full bg-gold-bright text-emerald-deep flex items-center justify-center">
                          <Check className="w-3.5 h-3.5" strokeWidth={3} />
                        </span>
                      )}
                      <span className="text-4xl block mb-2 drop-shadow">{g.emoji}</span>
                      <h3 className={`font-display text-lg font-bold leading-tight ${g.id === 4 ? 'text-emerald-deep' : 'text-alabaster'}`}>
                        {g.title}
                      </h3>
                      <p className={`text-[11px] mt-1 ${g.id === 4 ? 'text-emerald-deep/75' : 'text-alabaster/75'}`}>
                        {g.sub}
                      </p>
                    </motion.button>
                  );
                })}
              </div>

              {/* Thamboolam Complete Celebration & Download Everything ZIP */}
              <div className="glass-royal rounded-3xl p-6 text-center space-y-3 border-gold-bright/60">
                {opened.length === 6 && (
                  <>
                    <p className="font-display text-3xl text-gold-shimmer">{t('takeHome.completeTitle')}</p>
                    <p className="text-sm text-alabaster/80">{t('takeHome.completeDesc')}</p>
                  </>
                )}
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleDownloadZip}
                  className="tap-target btn-royal px-7 py-3.5 rounded-full bg-gradient-to-r from-gold-antique via-gold-bright to-gold-antique text-emerald-deep font-bold text-sm shadow-gold-lg inline-flex items-center gap-2 disabled:opacity-60"
                >
                  <Archive className="w-4 h-4" />
                  <span>{busy ? t('common.loading') : t('takeHome.downloadAllZip')}</span>
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* SECTION 2: DIGI ME AVATAR MAKER */}
      {section === 'digime' && (
        <div className="glass-royal rounded-3xl p-5 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="flex flex-col items-center shrink-0">
              <div className="w-40 h-44 rounded-3xl bg-gradient-to-b from-emerald-mid to-emerald-deep border-2 border-gold-antique flex items-center justify-center shadow-gold overflow-hidden">
                {useSelfie && (toonSelfieUrl || realSelfieUrl) ? (
                  <img src={toonSelfieUrl || realSelfieUrl} alt="Your selfie" className="w-32 h-32 rounded-full object-cover border-2 border-gold-bright" />
                ) : (
                  <AvatarRenderer config={avatar} size={130} showKumkumGlow={opened.includes(3)} />
                )}
              </div>
              <div className="flex gap-2 mt-3 flex-wrap justify-center">
                <button type="button" onClick={randomizeAvatar} className="px-3 py-1.5 rounded-full bg-emerald-mid border border-gold-antique/40 text-xs text-gold-pale inline-flex items-center gap-1">
                  <Shuffle className="w-3 h-3" /> {t('takeHome.surpriseMe')}
                </button>
                <button type="button" onClick={matchMyTeam} className="px-3 py-1.5 rounded-full bg-kumkum/80 border border-gold-antique/40 text-xs text-gold-pale">
                  {t('takeHome.matchTeam')}
                </button>
              </div>
              <label className="mt-2 cursor-pointer text-[11px] text-gold-bright underline inline-flex items-center gap-1">
                <Camera className="w-3 h-3" />
                <span>{t('takeHome.toonSelfie')}</span>
                <input type="file" accept="image/*" capture="user" onChange={handleToonUpload} className="hidden" />
              </label>
            </div>

            <div className="flex-1 w-full space-y-3 text-xs">
              <div>
                <p className="text-gold-pale/80 mb-1">Skin tone</p>
                <div className="flex gap-2 flex-wrap">
                  {AVATAR_OPTIONS.skins.map((s) => (
                    <button key={s} type="button" onClick={() => { setUseSelfie(false); updateAvatar({ skin: s }); }} style={{ backgroundColor: s }} className={`w-7 h-7 rounded-full border-2 ${avatar.skin === s ? 'border-gold-bright scale-110' : 'border-transparent'}`} />
                  ))}
                </div>
              </div>
              <div>
                <p className="text-gold-pale/80 mb-1">Outfit</p>
                <div className="flex gap-1.5 flex-wrap">
                  {AVATAR_OPTIONS.outfits.map((o) => (
                    <button key={o.id} type="button" onClick={() => { setUseSelfie(false); updateAvatar({ outfit: o.id }); }} className={`px-3 py-1.5 rounded-full border ${avatar.outfit === o.id ? 'bg-gold-antique text-emerald-deep border-gold-bright font-semibold' : 'bg-emerald-deep border-gold-antique/25 text-alabaster'}`}>
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-gold-pale/80 mb-1">Outfit colour</p>
                <div className="flex gap-2 flex-wrap">
                  {AVATAR_OPTIONS.outfitColors.map((col) => (
                    <button key={col} type="button" onClick={() => { setUseSelfie(false); updateAvatar({ outfitColor: col }); }} style={{ backgroundColor: col }} className={`w-7 h-7 rounded-full border-2 ${avatar.outfitColor === col ? 'border-gold-bright scale-110' : 'border-white/25'}`} />
                  ))}
                </div>
              </div>
              <div>
                <p className="text-gold-pale/80 mb-1">Hair &amp; Extras</p>
                <div className="flex gap-1.5 flex-wrap">
                  {AVATAR_OPTIONS.hairs.map((h) => (
                    <button key={h.id} type="button" onClick={() => { setUseSelfie(false); updateAvatar({ hair: h.id }); }} className={`px-2.5 py-1 rounded-full border ${avatar.hair === h.id ? 'bg-gold-antique text-emerald-deep border-gold-bright font-semibold' : 'bg-emerald-deep border-gold-antique/25 text-alabaster'}`}>
                      {h.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-1.5 flex-wrap pt-1">
                {AVATAR_OPTIONS.glasses.map((gl) => (
                  <button key={gl.id} type="button" onClick={() => updateAvatar({ glasses: gl.id })} className={`px-2.5 py-1 rounded-full border ${avatar.glasses === gl.id ? 'bg-emerald-soft border-gold-bright text-gold-pale' : 'bg-emerald-deep border-gold-antique/20 text-alabaster/75'}`}>
                    {gl.label}
                  </button>
                ))}
                {AVATAR_OPTIONS.marks.map((m) => (
                  <button key={m.id} type="button" onClick={() => updateAvatar({ mark: m.id })} className={`px-2.5 py-1 rounded-full border ${avatar.mark === m.id ? 'bg-kumkum border-gold-bright text-gold-pale' : 'bg-emerald-deep border-gold-antique/20 text-alabaster/75'}`}>
                    {m.label}
                  </button>
                ))}
                <button type="button" onClick={() => updateAvatar({ jasmine: !avatar.jasmine })} className={`px-2.5 py-1 rounded-full border ${avatar.jasmine ? 'bg-alabaster text-emerald-deep font-semibold' : 'bg-emerald-deep border-gold-antique/20 text-alabaster/75'}`}>
                  Jasmine
                </button>
                <button type="button" onClick={() => updateAvatar({ turban: !avatar.turban })} className={`px-2.5 py-1 rounded-full border ${avatar.turban ? 'bg-gold-antique text-emerald-deep font-semibold' : 'bg-emerald-deep border-gold-antique/20 text-alabaster/75'}`}>
                  Turban
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setSection('polaroid');
              buildPolaroid();
            }}
            className="w-full tap-target btn-royal py-3.5 rounded-full bg-gold-antique text-emerald-deep font-bold shadow-gold"
          >
            Stand beside {CONFIG.brideName} &amp; {CONFIG.groomName} →
          </button>
        </div>
      )}

      {/* SECTION 3: DIGI POLAROID STUDIO */}
      {section === 'polaroid' && (
        <div className="glass-royal rounded-3xl p-5 sm:p-7 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
            <div className="flex flex-col items-center">
              {polaroidPreview ? (
                <img src={polaroidPreview.dataUrl} alt="Your Digi Polaroid" className="w-full max-w-[300px] rounded-xl shadow-temple" />
              ) : (
                <div className="w-full max-w-[300px] aspect-[1080/1320] rounded-xl bg-emerald-deep border-2 border-dashed border-gold-antique/45 flex flex-col items-center justify-center p-6 text-center">
                  <Camera className="w-10 h-10 text-gold-antique/70 mb-2" />
                  <p className="font-display text-xl text-gold-pale">{t('takeHome.polaroidSub')}</p>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs text-gold-pale/80 mb-1.5">{t('takeHome.backdrop')}</p>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'gopuram', label: 'Srirangam' },
                    { id: 'mandap', label: 'Flower Mandap' },
                    { id: 'sunset', label: 'Kaveri Sunset' },
                  ].map((b) => (
                    <button key={b.id} type="button" onClick={() => setBackdrop(b.id)} className={`px-3.5 py-2 rounded-full text-xs border ${backdrop === b.id ? 'bg-gold-antique text-emerald-deep border-gold-bright font-semibold' : 'bg-emerald-deep border-gold-antique/30 text-alabaster'}`}>
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs text-gold-pale/80 mb-1.5">{t('takeHome.frameStyle')}</p>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'polaroid', label: 'Classic Polaroid' },
                    { id: 'kanjeevaram', label: 'Kanjeevaram Gold' },
                    { id: 'film', label: 'Film Strip' },
                  ].map((f) => (
                    <button key={f.id} type="button" onClick={() => setFrameStyle(f.id)} className={`px-3.5 py-2 rounded-full text-xs border ${frameStyle === f.id ? 'bg-gold-antique text-emerald-deep border-gold-bright font-semibold' : 'bg-emerald-deep border-gold-antique/30 text-alabaster'}`}>
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <input
                type="text"
                value={polaroidCaption}
                onChange={(e) => setPolaroidCaption(e.target.value)}
                className="w-full rounded-2xl bg-emerald-deep border border-gold-antique/35 px-4 py-2.5 text-sm text-alabaster outline-none"
              />

              <label className="inline-flex items-center gap-2 text-xs text-gold-pale cursor-pointer">
                <input type="checkbox" checked={useSelfie} onChange={(e) => setUseSelfie(e.target.checked)} className="accent-gold-antique" />
                <span>{t('takeHome.useRealSelfie')}</span>
              </label>

              <button
                type="button"
                disabled={busy}
                onClick={buildPolaroid}
                className="w-full tap-target btn-royal py-3.5 rounded-full bg-gradient-to-r from-gold-antique via-gold-bright to-gold-antique text-emerald-deep font-bold shadow-gold"
              >
                {busy ? t('common.loading') : 'Generate Digi Polaroid'}
              </button>

              {polaroidPreview && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => triggerDownload(polaroidPreview.blob, 'Digi-Polaroid-Wedding.png')}
                    className="flex-1 tap-target py-2.5 rounded-full bg-emerald-soft border border-gold-bright text-gold-pale text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> {t('takeHome.downloadPng')}
                  </button>
                  <button
                    type="button"
                    onClick={() => shareBlobIfPossible(polaroidPreview.blob, 'Digi-Polaroid-Wedding.png', CONFIG.coupleAlbumTitle)}
                    className="flex-1 tap-target py-2.5 rounded-full bg-kumkum text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                  >
                    <Share2 className="w-3.5 h-3.5" /> {t('common.share')}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ACTIVE GIFT REVEAL MODAL */}
      <AnimatePresence>
        {activeGift && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveGift(null)}
            className="fixed inset-0 z-[135] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.88, y: 18 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm glass-royal rounded-3xl p-6 text-center max-h-[90dvh] overflow-y-auto space-y-4 border-2 border-gold-antique/60"
            >
              <button type="button" onClick={() => setActiveGift(null)} className="ml-auto block w-9 h-9 rounded-full hover:bg-white/10 text-alabaster flex items-center justify-center">
                <X className="w-5 h-5" />
              </button>

              {activeGift === 1 && (
                <>
                  <h3 className="font-display text-2xl text-gold-bright">🥥 {t('takeHome.gift1Title')}</h3>
                  {blessingCard ? (
                    <>
                      <img src={blessingCard.dataUrl} alt="Blessing Card" className="w-56 mx-auto rounded-2xl shadow-lg" />
                      <button
                        type="button"
                        onClick={() => triggerDownload(blessingCard.blob, 'Blessing-Card.png')}
                        className="w-full tap-target py-3 rounded-full bg-gold-antique text-emerald-deep font-bold text-sm inline-flex items-center justify-center gap-2"
                      >
                        <Download className="w-4 h-4" /> {t('common.download')}
                      </button>
                    </>
                  ) : (
                    <SikkuKolamSVG seed={guestName || 'Guest'} size={200} className="mx-auto animate-spin" />
                  )}
                </>
              )}

              {activeGift === 2 && (
                <>
                  <span className="text-5xl block">🍃</span>
                  <h3 className="font-display text-2xl text-gold-bright">{t('takeHome.gift2Title')}</h3>
                  <p className="font-hand text-3xl text-gold-pale leading-snug py-3">“{myFortune}”</p>
                </>
              )}

              {activeGift === 3 && (
                <>
                  <h3 className="font-display text-2xl text-gold-bright">🌺 {t('takeHome.gift3Title')}</h3>
                  <div className="py-2 flex justify-center">
                    <AvatarRenderer config={{ ...avatar, mark: 'bindi' }} size={135} showKumkumGlow={true} />
                  </div>
                  <p className="text-sm text-gold-pale">May auspicious turmeric &amp; kumkum bless your home with warmth!</p>
                </>
              )}

              {activeGift === 4 && (
                <>
                  <span className="text-5xl block">🌼</span>
                  <h3 className="font-display text-2xl text-gold-bright">{t('takeHome.gift4Title')}</h3>
                  <p className="text-sm text-alabaster/85">You unlocked the Mallipoo Jasmine Garland frame inside your Digi Polaroid Studio!</p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveGift(null);
                      setSection('polaroid');
                    }}
                    className="w-full tap-target py-3 rounded-full bg-gold-antique text-emerald-deep font-bold text-sm"
                  >
                    Open Digi Polaroid →
                  </button>
                </>
              )}

              {activeGift === 5 && (
                <>
                  <h3 className="font-display text-2xl text-gold-bright">💛 {t('takeHome.gift5Title')}</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: 'Emerald Bangle', url: CONFIG.wallpaperEmerald, file: 'Wallpaper-Emerald.png' },
                      { label: 'Maroon Bangle', url: CONFIG.wallpaperMaroon, file: 'Wallpaper-Maroon.png' },
                    ].map((wp) => (
                      <div key={wp.label} className="space-y-2">
                        <img
                          src={wp.url}
                          onError={(e) => { e.currentTarget.src = '/couple/demo-couple.png'; }}
                          alt={wp.label}
                          className="w-full aspect-[9/16] object-cover rounded-xl border border-gold-antique/50"
                        />
                        <a
                          href={wp.url}
                          download={wp.file}
                          className="block py-2 rounded-full bg-gold-antique text-emerald-deep text-[11px] font-bold"
                        >
                          {wp.label}
                        </a>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {activeGift === 6 && (
                <>
                  <h3 className="font-display text-2xl text-gold-bright">💌 {t('takeHome.gift6Title')}</h3>
                  <div className="p-4 rounded-2xl bg-alabaster text-emerald-deep text-left font-hand text-xl leading-snug shadow-inner">
                    “Dear {guestName || 'friend'}, thank you for carrying warmth, laughter, and blessings into our lives. — {CONFIG.brideName} &amp; {CONFIG.groomName}”
                  </div>
                  <div className="p-3.5 rounded-2xl bg-emerald-deep/75 border border-gold-antique/35 text-left">
                    <p className="text-xs font-semibold text-gold-bright flex items-center gap-1.5">
                      <Coffee className="w-3.5 h-3.5" /> {CONFIG.familyRecipe.title}
                    </p>
                    <p className="text-[11px] text-alabaster/75 mt-1">{CONFIG.familyRecipe.secretTip}</p>
                  </div>
                  {recipeCard && (
                    <button
                      type="button"
                      onClick={() => triggerDownload(recipeCard.blob, 'Family-Recipe-Card.png')}
                      className="w-full tap-target py-3 rounded-full bg-gold-antique text-emerald-deep font-bold text-sm inline-flex items-center justify-center gap-2"
                    >
                      <Download className="w-4 h-4" /> {t('takeHome.recipeTitle')}
                    </button>
                  )}
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

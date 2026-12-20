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
  generateThamboolamOnePagerPdf,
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
  const [activeGift, setActiveGift] = useState(null);

  const [avatar, setAvatar] = useState(() => profile.avatar || AVATAR_DEFAULTS);
  const [toonSelfieUrl, setToonSelfieUrl] = useState('');
  const [realSelfieUrl] = useState(profile.selfieData || '');
  const [useSelfie, setUseSelfie] = useState(false);

  const [backdrop, setBackdrop] = useState('gopuram');
  const [frameStyle, setFrameStyle] = useState('kanjeevaram');
  const [polaroidCaption, setPolaroidCaption] = useState('');
  const [polaroidPreview, setPolaroidPreview] = useState(null);
  const [busy, setBusy] = useState(false);

  const [blessingCard, setBlessingCard] = useState(null);
  const [recipeCard, setRecipeCard] = useState(null);
  const hiddenAvatarWrapRef = useRef(null);

  const seedIdx = hashString(guestName || 'Guest');
  const blessingsList = t('takeHome.blessings');
  const fortunesList = t('takeHome.fortunes');
  const myBlessing = Array.isArray(blessingsList) ? blessingsList[seedIdx % blessingsList.length] : 'May grace walk beside you!';
  const myFortune = Array.isArray(fortunesList) ? fortunesList[seedIdx % fortunesList.length] : 'Warm joy awaits you!';

  const markOpened = (id) => {
    const next = opened.includes(id) ? opened : [...opened, id];
    setOpened(next);
    setStored('thamboolam_opened', next);
    if (next.length === 6 && opened.length < 6) {
      sound.playBell();
      setTimeout(() => sound.playChime(1.2), 320);
      haptic([20, 35, 20]);
      onToast?.(t('takeHome.completeTitle'));
    }
  };

  const handleUnwrapTray = () => {
    sound.playSilk();
    sound.playBell();
    haptic([16, 28, 16]);
    setUnwrapped(true);
    setStored('thamboolam_unwrapped', true);
  };

  const openGift = async (id) => {
    haptic(12);
    sound.playChime(0.95 + id * 0.08);
    setActiveGift(id);
    markOpened(id);

    if (id === 1 && !blessingCard) {
      const card = await generateBlessingCardPng({
        name: guestName.trim() || 'Dear Guest',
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
      jasmine: Math.random() > 0.35,
      turban: Math.random() > 0.85,
    });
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
        guestName: guestName.trim() || 'Guest',
        caption: polaroidCaption.trim() || CONFIG.weddingDateDisplay,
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

  const handleDownloadOnePagerPdf = async () => {
    setBusy(true);
    try {
      const pdfRes = await generateThamboolamOnePagerPdf({
        guestName: guestName.trim() || 'Dear Guest',
        blessing: myBlessing,
        fortune: myFortune,
        recipe: CONFIG.familyRecipe,
        langCode: lang,
        fontFamily: fontForCanvas(lang),
      });
      await shareBlobIfPossible(pdfRes.blob, pdfRes.filename, `${CONFIG.brideName} & ${CONFIG.groomName} — Digital Thamboolam`);
      sound.playChime(1.25);
      onToast?.('Your One-Page Thamboolam PDF is ready!');
    } finally {
      setBusy(false);
    }
  };

  const gifts = useMemo(
    () => [
      { id: 1, title: t('takeHome.gift1Title'), sub: t('takeHome.gift1Sub'), emoji: '🥥', cls: 'bg-[#F8EBDC] border-gold-antique/55 text-sandal' },
      { id: 2, title: t('takeHome.gift2Title'), sub: t('takeHome.gift2Sub'), emoji: '🍃', cls: 'bg-leaf-soft border-leaf/45 text-sandal' },
      { id: 3, title: t('takeHome.gift3Title'), sub: t('takeHome.gift3Sub'), emoji: '🌺', cls: 'bg-kumkum-blush border-kumkum/45 text-kumkum-deep' },
      { id: 4, title: t('takeHome.gift4Title'), sub: t('takeHome.gift4Sub'), emoji: '🌼', cls: 'bg-turmeric-soft border-gold-antique/60 text-sandal' },
      { id: 5, title: t('takeHome.gift5Title'), sub: t('takeHome.gift5Sub'), emoji: '💛', cls: 'bg-gold-pale/70 border-gold-muted/60 text-sandal' },
      { id: 6, title: t('takeHome.gift6Title'), sub: t('takeHome.gift6Sub'), emoji: '💌', cls: 'bg-peacock-soft border-peacock/45 text-sandal' },
    ],
    [t]
  );

  return (
    <div
      className="min-h-dvh pt-20 pb-28 px-4 sm:px-6"
      style={{
        backgroundImage: `linear-gradient(180deg, rgba(250,244,232,0.92) 0%, rgba(244,233,214,0.95) 100%), url("${CONFIG.royalSilkBackdrop}")`,
        backgroundSize: 'cover',
        backgroundAttachment: 'fixed',
      }}
    >
      <div ref={hiddenAvatarWrapRef} className="fixed -left-[9999px] top-0 pointer-events-none">
        <AvatarRenderer config={avatar} size={260} showKumkumGlow={opened.includes(3)} />
      </div>

      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-5">
          <p className="text-[11px] uppercase tracking-[0.26em] text-gold-muted font-semibold">{CONFIG.brideName} &amp; {CONFIG.groomName}</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-kumkum mt-1">{t('takeHome.title')}</h1>
          <p className="text-sm text-sandal-soft mt-1">{t('takeHome.subtitle')}</p>
        </div>

        {/* Clean 3-tab Switcher */}
        <div className="flex justify-center gap-2 mb-5 flex-wrap">
          {[
            { id: 'tray', label: t('nav.thamboolam'), icon: Gift },
            { id: 'digime', label: t('takeHome.digiMeTitle'), icon: Sparkles },
            { id: 'polaroid', label: t('takeHome.polaroidTitle'), icon: Camera },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSection(tab.id)}
                className={`tap-target px-4 py-2 rounded-full text-xs font-semibold border inline-flex items-center gap-1.5 ${
                  section === tab.id ? 'bg-kumkum text-ivory border-gold-bright shadow-royal' : 'card-royal text-sandal-soft'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="max-w-sm mx-auto mb-6">
          <input
            type="text"
            value={guestName}
            onChange={(e) => {
              setGuestName(e.target.value);
              saveGuestProfile({ name: e.target.value });
              setBlessingCard(null);
            }}
            placeholder="Your name (for your Thamboolam)"
            className="w-full text-center rounded-full bg-ivory-card border border-gold-antique/55 px-5 py-2.5 text-sm text-sandal outline-none focus:border-kumkum shadow-sm"
          />
        </div>

        {/* SECTION 1: DIGITAL THAMBOOLAM RITUAL TRAY */}
        {section === 'tray' && (
          <div className="space-y-5">
            {!unwrapped ? (
              <div className="card-royal rounded-3xl p-8 sm:p-10 text-center border-2 border-gold-antique/55">
                <div className="flex justify-center mb-2">
                  <KuthuvilakkuSVG lit={true} className="w-20 h-28" />
                </div>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={handleUnwrapTray}
                  className="mx-auto w-full max-w-sm rounded-3xl p-8 card-kumkum border-4 border-gold-bright shadow-royal-lg cursor-pointer"
                >
                  <div className="w-full h-0.5 bg-gold-bright/70 mb-4" />
                  <p className="font-ta text-sm text-gold-pale mb-1">வணக்கம் • தாம்பூலம்</p>
                  <p className="font-display text-3xl sm:text-4xl font-bold text-gold-shimmer">
                    {guestName || 'Dear Guest'}
                  </p>
                  <p className="text-xs uppercase tracking-[0.18em] text-ivory/90 mt-4 animate-pulse">
                    {t('takeHome.tapToUnwrap')}
                  </p>
                  <div className="w-full h-0.5 bg-gold-bright/70 mt-4" />
                </motion.button>
              </div>
            ) : (
              <>
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3.5 rounded-2xl card-royal">
                  <span className="text-sm font-bold text-kumkum">{t('takeHome.progress', { count: opened.length })}</span>
                  <div className="w-full sm:w-48 h-2.5 rounded-full bg-ivory-warm overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-gold-antique to-kumkum transition-all duration-500" style={{ width: `${(opened.length / 6) * 100}%` }} />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                  {gifts.map((g) => {
                    const isOpen = opened.includes(g.id);
                    return (
                      <motion.button
                        key={g.id}
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        onClick={() => openGift(g.id)}
                        className={`relative rounded-3xl p-5 text-center border-2 shadow-royal transition-all ${g.cls} ${
                          isOpen ? 'ring-2 ring-gold-bright' : ''
                        }`}
                      >
                        {isOpen && (
                          <span className="absolute top-3 right-3 w-6 h-6 rounded-full bg-kumkum text-ivory flex items-center justify-center">
                            <Check className="w-3.5 h-3.5" strokeWidth={3} />
                          </span>
                        )}
                        <span className="text-4xl block mb-2">{g.emoji}</span>
                        <h3 className="font-display text-lg font-bold leading-tight">{g.title}</h3>
                        <p className="text-[11px] opacity-80 mt-1">{g.sub}</p>
                      </motion.button>
                    );
                  })}
                </div>

                <div className="card-royal rounded-3xl p-6 text-center space-y-3 border-2 border-gold-antique/55">
                  {opened.length === 6 && (
                    <>
                      <p className="font-display text-3xl font-bold text-kumkum">{t('takeHome.completeTitle')}</p>
                      <p className="text-sm text-sandal-soft">{t('takeHome.completeDesc')}</p>
                    </>
                  )}
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleDownloadOnePagerPdf}
                    className="tap-target btn-royal px-7 py-3.5 rounded-full card-kumkum font-bold text-sm inline-flex items-center gap-2 disabled:opacity-60"
                  >
                    <Archive className="w-4 h-4 text-gold-bright" />
                    <span>{busy ? t('common.loading') : 'Download Printable Thamboolam'}</span>
                  </button>
                  <p className="text-[11px] text-sandal-muted">
                    One-page heirloom scroll with your name, Sikku Kolam, blessings, heartfelt thank-you note &amp; traditional recipe.
                  </p>
                </div>
              </>
            )}
          </div>
        )}

        {/* SECTION 2: DIGI ME */}
        {section === 'digime' && (
          <div className="card-royal rounded-3xl p-5 sm:p-7 space-y-5">
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="flex flex-col items-center shrink-0">
                <div className="w-40 h-44 rounded-3xl bg-ivory border-2 border-gold-antique flex items-center justify-center shadow-royal overflow-hidden">
                  {useSelfie && (toonSelfieUrl || realSelfieUrl) ? (
                    <img src={toonSelfieUrl || realSelfieUrl} alt="Your selfie" className="w-32 h-32 rounded-full object-cover border-2 border-kumkum" />
                  ) : (
                    <AvatarRenderer config={avatar} size={130} showKumkumGlow={opened.includes(3)} />
                  )}
                </div>
                <div className="flex gap-2 mt-3">
                  <button type="button" onClick={randomizeAvatar} className="px-3 py-1.5 rounded-full bg-kumkum text-ivory text-xs font-semibold inline-flex items-center gap-1">
                    <Shuffle className="w-3 h-3" /> {t('takeHome.surpriseMe')}
                  </button>
                </div>
                <label className="mt-2 cursor-pointer text-[11px] text-kumkum underline font-semibold inline-flex items-center gap-1">
                  <Camera className="w-3 h-3" />
                  <span>{t('takeHome.toonSelfie')}</span>
                  <input type="file" accept="image/*" capture="user" onChange={handleToonUpload} className="hidden" />
                </label>
              </div>

              <div className="flex-1 w-full space-y-3 text-xs">
                <div>
                  <p className="text-sandal-muted font-semibold mb-1">Skin tone</p>
                  <div className="flex gap-2 flex-wrap">
                    {AVATAR_OPTIONS.skins.map((s) => (
                      <button key={s} type="button" onClick={() => { setUseSelfie(false); updateAvatar({ skin: s }); }} style={{ backgroundColor: s }} className={`w-7 h-7 rounded-full border-2 ${avatar.skin === s ? 'border-kumkum scale-110' : 'border-gold-antique/30'}`} />
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sandal-muted font-semibold mb-1">Outfit</p>
                  <div className="flex gap-1.5 flex-wrap">
                    {AVATAR_OPTIONS.outfits.map((o) => (
                      <button key={o.id} type="button" onClick={() => { setUseSelfie(false); updateAvatar({ outfit: o.id }); }} className={`px-3 py-1.5 rounded-full border ${avatar.outfit === o.id ? 'bg-kumkum text-ivory border-gold-bright font-semibold' : 'bg-ivory border-gold-antique/35 text-sandal-soft'}`}>{o.label}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sandal-muted font-semibold mb-1">Colour</p>
                  <div className="flex gap-2 flex-wrap">
                    {AVATAR_OPTIONS.outfitColors.map((col) => (
                      <button key={col} type="button" onClick={() => { setUseSelfie(false); updateAvatar({ outfitColor: col }); }} style={{ backgroundColor: col }} className={`w-7 h-7 rounded-full border-2 ${avatar.outfitColor === col ? 'border-kumkum scale-110' : 'border-gold-antique/40'}`} />
                    ))}
                  </div>
                </div>
                <div className="flex gap-1.5 flex-wrap">
                  {AVATAR_OPTIONS.hairs.map((h) => (
                    <button key={h.id} type="button" onClick={() => { setUseSelfie(false); updateAvatar({ hair: h.id }); }} className={`px-2.5 py-1 rounded-full border ${avatar.hair === h.id ? 'bg-peacock text-ivory border-gold-bright font-semibold' : 'bg-ivory border-gold-antique/30 text-sandal-soft'}`}>{h.label}</button>
                  ))}
                  {AVATAR_OPTIONS.marks.map((m) => (
                    <button key={m.id} type="button" onClick={() => updateAvatar({ mark: m.id })} className={`px-2.5 py-1 rounded-full border ${avatar.mark === m.id ? 'bg-kumkum text-ivory' : 'bg-ivory border-gold-antique/30 text-sandal-soft'}`}>{m.label}</button>
                  ))}
                  <button type="button" onClick={() => updateAvatar({ jasmine: !avatar.jasmine })} className={`px-2.5 py-1 rounded-full border ${avatar.jasmine ? 'bg-turmeric-soft border-kumkum text-sandal font-semibold' : 'bg-ivory border-gold-antique/30 text-sandal-soft'}`}>Jasmine</button>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setSection('polaroid');
                buildPolaroid();
              }}
              className="w-full tap-target btn-royal py-3.5 rounded-full card-kumkum font-bold"
            >
              Create Digi Polaroid →
            </button>
          </div>
        )}

        {/* SECTION 3: DIGI POLAROID */}
        {section === 'polaroid' && (
          <div className="card-royal rounded-3xl p-5 sm:p-7">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
              <div className="flex flex-col items-center">
                {polaroidPreview ? (
                  <img src={polaroidPreview.dataUrl} alt="Digi Polaroid" className="w-full max-w-[300px] rounded-xl shadow-royal-lg" />
                ) : (
                  <div className="w-full max-w-[300px] aspect-[1080/1320] rounded-xl bg-ivory border-2 border-dashed border-gold-antique flex flex-col items-center justify-center p-6 text-center">
                    <Camera className="w-10 h-10 text-kumkum/70 mb-2" />
                    <p className="font-display text-xl text-kumkum">{t('takeHome.polaroidSub')}</p>
                  </div>
                )}
              </div>
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {[{ id: 'gopuram', label: 'Temple Gold' }, { id: 'mandap', label: 'Flower Mandap' }, { id: 'sunset', label: 'Warm Dusk' }].map((b) => (
                    <button key={b.id} type="button" onClick={() => setBackdrop(b.id)} className={`px-3.5 py-2 rounded-full text-xs border font-semibold ${backdrop === b.id ? 'bg-kumkum text-ivory border-gold-bright' : 'bg-ivory border-gold-antique/40 text-sandal-soft'}`}>{b.label}</button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  {[{ id: 'polaroid', label: 'Classic' }, { id: 'kanjeevaram', label: 'Kanjeevaram' }, { id: 'film', label: 'Film Strip' }].map((f) => (
                    <button key={f.id} type="button" onClick={() => setFrameStyle(f.id)} className={`px-3.5 py-2 rounded-full text-xs border font-semibold ${frameStyle === f.id ? 'bg-peacock text-ivory border-gold-bright' : 'bg-ivory border-gold-antique/40 text-sandal-soft'}`}>{f.label}</button>
                  ))}
                </div>
                <input type="text" value={polaroidCaption} onChange={(e) => setPolaroidCaption(e.target.value)} placeholder="Optional tagline (defaults to date)" className="w-full rounded-2xl bg-ivory border border-gold-antique/45 px-4 py-2.5 text-sm text-sandal outline-none" />
                <label className="inline-flex items-center gap-2 text-xs text-sandal-soft cursor-pointer">
                  <input type="checkbox" checked={useSelfie} onChange={(e) => setUseSelfie(e.target.checked)} className="accent-kumkum" />
                  <span>{t('takeHome.useRealSelfie')}</span>
                </label>
                <button type="button" disabled={busy} onClick={buildPolaroid} className="w-full tap-target btn-royal py-3.5 rounded-full card-kumkum font-bold">
                  {busy ? t('common.loading') : 'Generate Digi Polaroid'}
                </button>
                {polaroidPreview && (
                  <div className="flex gap-2">
                    <button type="button" onClick={() => triggerDownload(polaroidPreview.blob, 'Digi-Polaroid.png')} className="flex-1 tap-target py-2.5 rounded-full bg-leaf text-ivory text-xs font-semibold inline-flex items-center justify-center gap-1.5"><Download className="w-3.5 h-3.5" /> PNG</button>
                    <button type="button" onClick={() => shareBlobIfPossible(polaroidPreview.blob, 'Digi-Polaroid.png', CONFIG.coupleAlbumTitle)} className="flex-1 tap-target py-2.5 rounded-full bg-kumkum text-ivory text-xs font-semibold inline-flex items-center justify-center gap-1.5"><Share2 className="w-3.5 h-3.5" /> Share</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* GIFT REVEAL MODAL */}
      <AnimatePresence>
        {activeGift && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setActiveGift(null)} className="fixed inset-0 z-[135] bg-sandal/65 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.9, y: 14 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-sm card-royal rounded-3xl p-6 text-center max-h-[90dvh] overflow-y-auto space-y-4 border-2 border-gold-antique/65">
              <button type="button" onClick={() => setActiveGift(null)} className="ml-auto block w-9 h-9 rounded-full hover:bg-kumkum/10 text-sandal flex items-center justify-center"><X className="w-5 h-5" /></button>

              {activeGift === 1 && (
                <>
                  <h3 className="font-display text-2xl font-bold text-kumkum">🥥 {t('takeHome.gift1Title')}</h3>
                  {blessingCard ? (
                    <>
                      <img src={blessingCard.dataUrl} alt="Blessing Card" className="w-56 mx-auto rounded-2xl shadow-lg" />
                      <button type="button" onClick={() => triggerDownload(blessingCard.blob, 'Thamboolam-Blessing-Card.png')} className="w-full tap-target py-3 rounded-full card-kumkum font-bold text-sm inline-flex items-center justify-center gap-2"><Download className="w-4 h-4" /> {t('common.download')}</button>
                    </>
                  ) : (
                    <SikkuKolamSVG seed={guestName || 'Guest'} size={180} className="mx-auto animate-spin" />
                  )}
                </>
              )}

              {activeGift === 2 && (
                <>
                  <span className="text-5xl block">🍃</span>
                  <h3 className="font-display text-2xl font-bold text-kumkum">{t('takeHome.gift2Title')}</h3>
                  <p className="font-hand text-3xl text-sandal leading-snug py-2">“{myFortune}”</p>
                </>
              )}

              {activeGift === 3 && (
                <>
                  <h3 className="font-display text-2xl font-bold text-kumkum">🌺 {t('takeHome.gift3Title')}</h3>
                  <div className="py-2 flex justify-center">
                    <AvatarRenderer config={{ ...avatar, mark: 'bindi' }} size={135} showKumkumGlow={true} />
                  </div>
                  <p className="text-sm text-sandal-soft">May auspicious turmeric and kumkum bless your home with warmth and peace!</p>
                </>
              )}

              {activeGift === 4 && (
                <>
                  <span className="text-5xl block">🌼</span>
                  <h3 className="font-display text-2xl font-bold text-kumkum">{t('takeHome.gift4Title')}</h3>
                  <p className="text-sm text-sandal-soft">The Mallipoo floral frame is now unlocked in your Digi Polaroid!</p>
                  <button type="button" onClick={() => { setActiveGift(null); setSection('polaroid'); }} className="w-full tap-target py-3 rounded-full card-kumkum font-bold text-sm">Open Digi Polaroid →</button>
                </>
              )}

              {activeGift === 5 && (
                <>
                  <h3 className="font-display text-2xl font-bold text-kumkum">💛 {t('takeHome.gift5Title')}</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {[{ label: 'Emerald', url: CONFIG.wallpaperEmerald, file: 'Wallpaper-Emerald.png' }, { label: 'Maroon', url: CONFIG.wallpaperMaroon, file: 'Wallpaper-Maroon.png' }].map((wp) => (
                      <div key={wp.label} className="space-y-2">
                        <img src={wp.url} onError={(e) => { e.currentTarget.src = '/couple/demo-couple.png'; }} alt={wp.label} className="w-full aspect-[9/16] object-cover rounded-xl border border-gold-antique" />
                        <a href={wp.url} download={wp.file} className="block py-2 rounded-full bg-kumkum text-ivory text-[11px] font-bold">{wp.label}</a>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {activeGift === 6 && (
                <>
                  <h3 className="font-display text-2xl font-bold text-kumkum">💌 ஆசீர்வாத மடல் • Thank You</h3>
                  <div className="p-4 rounded-2xl bg-ivory border border-gold-antique/55 text-sandal text-left space-y-2">
                    <p className="font-display text-lg font-bold text-kumkum">Dear {guestName || 'Family & Friends'},</p>
                    <p className="text-xs leading-relaxed text-sandal-soft">
                      Your presence, prayers, and warm smiles are the truest blessing of our wedding. As we begin this sacred chapter together, we carry your kindness and love in our hearts forever.
                    </p>
                    <p className="font-hand text-xl text-peacock pt-1">
                      With love &amp; deepest gratitude,<br />{CONFIG.brideName} &amp; {CONFIG.groomName}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleDownloadOnePagerPdf}
                    className="w-full tap-target py-3 rounded-full card-kumkum font-bold text-sm inline-flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4 text-gold-bright" /> Download Thamboolam Scroll
                  </button>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

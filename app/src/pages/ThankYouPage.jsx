import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Download, Share2, Sparkles, BookOpen, Camera, MessageCircleHeart } from 'lucide-react';
import { CONFIG, ENV } from '../config.js';
import { useI18n } from '../i18n/index.jsx';
import { fetchTopPhotos, fetchStats, findGuestByName } from '../utils/api.js';
import { generateThankYouCardPng, triggerDownload, shareBlobIfPossible } from '../utils/canvasCards.js';
import { getGuestProfile } from '../utils/storage.js';
import { sound } from '../utils/sound.js';

export function ThankYouPage({ onNavigate }) {
  const { t, lang, fontForCanvas } = useI18n();
  const profile = getGuestProfile();

  const [topPhotos, setTopPhotos] = useState([]);
  const [stats, setStats] = useState({ memories: 0, wishes: 0, cities: 0 });
  const [searchName, setSearchName] = useState(profile.name || '');
  const [card, setCard] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetchTopPhotos(6).then(setTopPhotos).catch(() => {});
    fetchStats().then(setStats).catch(() => {});
  }, []);

  const handleCreateCard = async (e) => {
    e.preventDefault();
    if (!searchName.trim()) return;
    setBusy(true);
    try {
      const match = await findGuestByName(searchName.trim());
      const message =
        match.found && match.guest?.city
          ? t('thankYou.matchedText', { name: match.guest.name || searchName.trim(), city: match.guest.city })
          : t('thankYou.genericText', { name: searchName.trim() });
      const res = await generateThankYouCardPng({
        name: searchName.trim(),
        message,
        langCode: lang,
        fontFamily: fontForCanvas(lang),
      });
      setCard(res);
      sound.playChime(1.15);
    } finally {
      setBusy(false);
    }
  };

  const tyVideoEmbed = ENV.thankYouVideoDriveId
    ? `https://drive.google.com/file/d/${encodeURIComponent(ENV.thankYouVideoDriveId)}/preview`
    : '';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-20 pb-28 space-y-10">
      <div className="text-center">
        <p className="text-[11px] uppercase tracking-[0.28em] text-gold-bright/85">{t('thankYou.eyebrow')}</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-gold-shimmer mt-1">{t('thankYou.title')}</h1>
        <p className="text-sm sm:text-base text-alabaster/80 mt-3 max-w-2xl mx-auto leading-relaxed">
          {t('thankYou.note')}
        </p>
      </div>

      {/* Warm Stats */}
      <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
        {[
          { value: stats.memories, label: t('thankYou.memoriesStat') },
          { value: stats.wishes, label: t('thankYou.wishesStat') },
          { value: stats.cities, label: t('thankYou.citiesStat') },
        ].map((st) => (
          <div key={st.label} className="glass-royal rounded-2xl p-4 text-center">
            <p className="font-display text-3xl sm:text-4xl font-bold text-gold-bright tabular-nums">{st.value}</p>
            <p className="text-[11px] uppercase tracking-wider text-gold-pale/80">{st.label}</p>
          </div>
        ))}
      </div>

      {/* Optional Thank-You Video */}
      {tyVideoEmbed && (
        <div className="max-w-xl mx-auto rounded-3xl p-1.5 bg-gradient-to-b from-gold-bright to-gold-muted shadow-gold-lg">
          <div className="aspect-video rounded-[20px] overflow-hidden bg-emerald-deep">
            <iframe src={tyVideoEmbed} title={t('thankYou.videoTitle')} className="w-full h-full border-0" allowFullScreen />
          </div>
        </div>
      )}

      {/* Most-hearted Polaroid Montage */}
      {topPhotos.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {topPhotos.map((p, idx) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 18, rotate: idx % 2 === 0 ? -3 : 3 }}
              animate={{ opacity: 1, y: 0, rotate: idx % 2 === 0 ? -2 : 2 }}
              transition={{ delay: idx * 0.08 }}
              className="bg-alabaster p-2.5 pb-4 rounded-sm shadow-temple"
            >
              <img src={p.thumbUrl || p.fullUrl} alt={p.caption} className="w-full aspect-[4/3] object-cover" />
              <p className="font-hand text-lg text-emerald-deep text-center mt-1.5 truncate">{p.caption || p.name}</p>
            </motion.div>
          ))}
        </div>
      )}

      {/* Personal Thank-You Card Finder */}
      <div className="glass-royal rounded-3xl p-6 sm:p-8 max-w-lg mx-auto text-center space-y-4">
        <Heart className="w-8 h-8 text-gold-bright mx-auto fill-gold-bright" />
        <h2 className="font-display text-3xl text-gold-pale">{t('thankYou.personalCardTitle')}</h2>
        <form onSubmit={handleCreateCard} className="flex flex-col sm:flex-row gap-2.5">
          <input
            required
            type="text"
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
            placeholder={t('thankYou.typeYourName')}
            className="flex-1 rounded-full bg-emerald-deep border border-gold-antique/45 px-5 py-3 text-sm text-alabaster outline-none"
          />
          <button type="submit" disabled={busy} className="tap-target btn-royal px-6 py-3 rounded-full bg-gold-antique text-emerald-deep font-bold text-sm">
            {busy ? t('common.loading') : t('thankYou.findBtn')}
          </button>
        </form>

        {card && (
          <div className="space-y-3 pt-2">
            <img src={card.dataUrl} alt="Personal thank-you card" className="w-56 mx-auto rounded-2xl shadow-lg" />
            <div className="flex justify-center gap-2">
              <button
                type="button"
                onClick={() => triggerDownload(card.blob, 'Thank-You-Card.png')}
                className="tap-target px-5 py-2.5 rounded-full bg-gold-antique text-emerald-deep font-semibold text-xs inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> {t('common.download')}
              </button>
              <button
                type="button"
                onClick={() => shareBlobIfPossible(card.blob, 'Thank-You-Card.png', CONFIG.coupleAlbumTitle)}
                className="tap-target px-5 py-2.5 rounded-full bg-kumkum text-white font-semibold text-xs inline-flex items-center gap-1.5"
              >
                <Share2 className="w-3.5 h-3.5" /> {t('common.share')}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 3 Clear Post-Wedding CTAs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button type="button" onClick={() => onNavigate('album')} className="tap-target btn-royal rounded-2xl p-4 glass-royal border-gold-antique/45 flex items-center justify-center gap-2 text-sm font-semibold text-gold-pale">
          <BookOpen className="w-4 h-4 text-gold-bright" /> {t('thankYou.ctaAlbum')}
        </button>
        <button type="button" onClick={() => onNavigate('takehome')} className="tap-target btn-royal rounded-2xl p-4 glass-royal border-gold-antique/45 flex items-center justify-center gap-2 text-sm font-semibold text-gold-pale">
          <Camera className="w-4 h-4 text-gold-bright" /> {t('thankYou.ctaPolaroid')}
        </button>
        <button type="button" onClick={() => onNavigate('wishes')} className="tap-target btn-royal rounded-2xl p-4 glass-royal border-gold-antique/45 flex items-center justify-center gap-2 text-sm font-semibold text-gold-pale">
          <MessageCircleHeart className="w-4 h-4 text-gold-bright" /> {t('thankYou.ctaWish')}
        </button>
      </div>
    </div>
  );
}

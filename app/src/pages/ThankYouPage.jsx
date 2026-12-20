import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Download, Share2, BookOpen, Camera, MessageCircleHeart } from 'lucide-react';
import { CONFIG, ENV } from '../config.js';
import { useI18n } from '../i18n/index.jsx';
import { fetchTopPhotos, fetchStats } from '../utils/api.js';
import { generateThankYouCardPng, triggerDownload, shareBlobIfPossible } from '../utils/canvasCards.js';
import { getGuestProfile } from '../utils/storage.js';
import { sound } from '../utils/sound.js';

export function ThankYouPage({ onNavigate }) {
  const { t, lang, fontForCanvas } = useI18n();
  const profile = getGuestProfile();

  const [topPhotos, setTopPhotos] = useState([]);
  const [stats, setStats] = useState({ memories: 0, wishes: 0 });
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
      const res = await generateThankYouCardPng({
        name: searchName.trim(),
        message: t('thankYou.genericText', { name: searchName.trim() }),
        langCode: lang,
        fontFamily: fontForCanvas(lang),
      });
      setCard(res);
      sound.playChime(1.12);
    } finally {
      setBusy(false);
    }
  };

  const tyVideoEmbed = ENV.thankYouVideoDriveId
    ? `https://drive.google.com/file/d/${encodeURIComponent(ENV.thankYouVideoDriveId)}/preview`
    : '';

  return (
    <div className="max-w-3xl mx-auto px-4 pt-20 pb-28 space-y-8 text-center">
      <div>
        <p className="text-[11px] uppercase tracking-[0.26em] text-gold-muted font-semibold">{t('thankYou.eyebrow')}</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-kumkum mt-1">{t('thankYou.title')}</h1>
        <p className="text-sm sm:text-base text-sandal-soft mt-3 max-w-xl mx-auto leading-relaxed">{t('thankYou.note')}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto">
        {[{ value: stats.memories, label: t('thankYou.memoriesStat') }, { value: stats.wishes, label: t('thankYou.wishesStat') }].map((st) => (
          <div key={st.label} className="card-royal rounded-2xl p-4">
            <p className="font-display text-3xl font-bold text-kumkum tabular-nums">{st.value}</p>
            <p className="text-[11px] uppercase tracking-wider text-sandal-muted">{st.label}</p>
          </div>
        ))}
      </div>

      {tyVideoEmbed && (
        <div className="max-w-[330px] mx-auto rounded-3xl p-1.5 bg-gradient-to-b from-gold-bright to-gold-muted shadow-royal-lg">
          <div className="aspect-[9/16] rounded-[20px] overflow-hidden bg-kumkum-deep">
            <iframe src={tyVideoEmbed} title={t('thankYou.videoTitle')} className="w-full h-full border-0" allowFullScreen />
          </div>
        </div>
      )}

      {topPhotos.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {topPhotos.map((p, idx) => (
            <motion.div key={p.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="bg-[#FFFEFA] p-2 pb-4 rounded-sm border border-gold-antique/35 shadow-royal">
              <img src={p.thumbUrl || p.fullUrl} alt="" className="w-full aspect-[4/3] object-cover" />
            </motion.div>
          ))}
        </div>
      )}

      <div className="card-royal rounded-3xl p-6 max-w-md mx-auto space-y-4">
        <Heart className="w-7 h-7 text-kumkum mx-auto fill-kumkum" />
        <h2 className="font-display text-2xl font-bold text-kumkum">{t('thankYou.personalCardTitle')}</h2>
        <form onSubmit={handleCreateCard} className="flex flex-col sm:flex-row gap-2">
          <input required type="text" value={searchName} onChange={(e) => setSearchName(e.target.value)} placeholder={t('thankYou.typeYourName')} className="flex-1 rounded-full bg-ivory border border-gold-antique/50 px-5 py-2.5 text-sm text-sandal outline-none" />
          <button type="submit" disabled={busy} className="tap-target px-5 py-2.5 rounded-full card-kumkum font-bold text-sm">{busy ? t('common.loading') : t('thankYou.findBtn')}</button>
        </form>
        {card && (
          <div className="space-y-3">
            <img src={card.dataUrl} alt="Thank-you card" className="w-52 mx-auto rounded-2xl shadow-lg" />
            <div className="flex justify-center gap-2">
              <button type="button" onClick={() => triggerDownload(card.blob, 'Thank-You-Card.png')} className="px-4 py-2 rounded-full card-kumkum text-xs font-bold inline-flex items-center gap-1.5"><Download className="w-3.5 h-3.5" /> {t('common.download')}</button>
              <button type="button" onClick={() => shareBlobIfPossible(card.blob, 'Thank-You-Card.png', CONFIG.coupleAlbumTitle)} className="px-4 py-2 rounded-full bg-peacock text-ivory text-xs font-bold inline-flex items-center gap-1.5"><Share2 className="w-3.5 h-3.5" /> {t('common.share')}</button>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button type="button" onClick={() => onNavigate('album')} className="tap-target rounded-2xl p-4 card-royal font-semibold text-sm text-kumkum inline-flex items-center justify-center gap-2"><BookOpen className="w-4 h-4" /> {t('thankYou.ctaAlbum')}</button>
        <button type="button" onClick={() => onNavigate('takehome')} className="tap-target rounded-2xl p-4 card-royal font-semibold text-sm text-kumkum inline-flex items-center justify-center gap-2"><Camera className="w-4 h-4" /> {t('thankYou.ctaPolaroid')}</button>
        <button type="button" onClick={() => onNavigate('wishes')} className="tap-target rounded-2xl p-4 card-royal font-semibold text-sm text-kumkum inline-flex items-center justify-center gap-2"><MessageCircleHeart className="w-4 h-4" /> {t('thankYou.ctaWish')}</button>
      </div>
    </div>
  );
}

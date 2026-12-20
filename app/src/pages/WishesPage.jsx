import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Mic, Square, Video, Download, ArrowDown, Sparkles, X, Heart } from 'lucide-react';
import { CONFIG } from '../config.js';
import { useI18n } from '../i18n/index.jsx';
import { fetchWishes, submitWish, uploadMediaChunked } from '../utils/api.js';
import { getGuestProfile } from '../utils/storage.js';
import { generateWishKeepsakePng, triggerDownload } from '../utils/canvasCards.js';
import { sound } from '../utils/sound.js';
import { haptic } from '../utils/haptics.js';

const NOTE_COLORS = [
  { id: 'turmeric', bg: '#F9E8BE', ink: '#3D2709' },
  { id: 'jasmine', bg: '#FFFCF5', ink: '#2B1A13' },
  { id: 'kumkum', bg: '#F6DFE5', ink: '#5A1125' },
  { id: 'peacock', bg: '#DFEEF0', ink: '#143C44' },
];

const STICKERS = [
  { id: 'lamp', icon: '🪔' },
  { id: 'jasmine', icon: '🌼' },
  { id: 'heart', icon: '💛' },
  { id: 'kolam', icon: '✨' },
];

export function WishesPage({ onToast }) {
  const { t, lang, fontForCanvas } = useI18n();
  const profile = getGuestProfile();

  const [wishes, setWishes] = useState([]);
  const [composerOpen, setComposerOpen] = useState(false);
  const [type, setType] = useState('text');
  const [name, setName] = useState(profile.name || '');
  const [text, setText] = useState('');
  const [color, setColor] = useState('turmeric');
  const [sticker, setSticker] = useState('lamp');
  const [posting, setPosting] = useState(false);
  const [keepsake, setKeepsake] = useState(null);

  const [recording, setRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState('');
  const mediaRecRef = useRef(null);
  const [videoFile, setVideoFile] = useState(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    fetchWishes().then(setWishes).catch(() => {});
  }, []);

  const startVoiceRecord = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      const chunks = [];
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((tr) => tr.stop());
      };
      rec.start();
      mediaRecRef.current = rec;
      setRecording(true);
      setTimeout(() => {
        if (mediaRecRef.current && mediaRecRef.current.state === 'recording') {
          mediaRecRef.current.stop();
          setRecording(false);
        }
      }, 20000);
    } catch {
      onToast?.('Microphone permission unavailable.');
    }
  };

  const stopVoiceRecord = () => {
    if (mediaRecRef.current && mediaRecRef.current.state === 'recording') {
      mediaRecRef.current.stop();
      setRecording(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (type === 'text' && !text.trim()) return;
    setPosting(true);
    try {
      let mediaFileId = '';
      let mediaPreviewUrl = '';
      if (type === 'voice' && audioBlob) {
        const up = await uploadMediaChunked({
          blob: audioBlob,
          fileName: `voice_${Date.now()}.webm`,
          mimeType: 'audio/webm',
          name: name.trim(),
          caption: text || 'Voice blessing',
          target: 'wishes',
        });
        mediaFileId = up.fileId || '';
        mediaPreviewUrl = up.previewUrl || audioUrl;
      } else if (type === 'video' && videoFile) {
        const up = await uploadMediaChunked({
          blob: videoFile,
          fileName: videoFile.name,
          mimeType: videoFile.type || 'video/mp4',
          name: name.trim(),
          caption: text || 'Video wish',
          target: 'wishes',
        });
        mediaFileId = up.fileId || '';
        mediaPreviewUrl = up.previewUrl || '';
      }

      const wishPayload = {
        name: name.trim(),
        type,
        text: text.trim() || (type === 'voice' ? 'Voice blessing' : 'Video wish'),
        color,
        sticker,
        mediaFileId,
        mediaPreviewUrl,
      };
      await submitWish(wishPayload);
      sound.playThunk();
      haptic([16, 12]);
      setComposerOpen(false);
      setAudioBlob(null);
      setVideoFile(null);

      const colObj = NOTE_COLORS.find((c) => c.id === color) || NOTE_COLORS[0];
      const card = await generateWishKeepsakePng({
        name: wishPayload.name,
        text: wishPayload.text,
        color: colObj.bg,
        langCode: lang,
        fontFamily: fontForCanvas(lang),
      });
      setKeepsake(card);
      setText('');
      fetchWishes().then(setWishes).catch(() => {});
    } catch {
      onToast?.(t('common.offlineMsg'));
    } finally {
      setPosting(false);
    }
  };

  const starters = [t('wishes.starter1'), t('wishes.starter2'), t('wishes.starter3'), t('wishes.starter4')];

  return (
    <div
      className="min-h-dvh pt-20 pb-28 px-4 sm:px-6"
      style={{
        backgroundImage: `linear-gradient(180deg, rgba(250,244,232,0.92) 0%, rgba(244,233,214,0.95) 100%), url("${CONFIG.royalSilkBackdrop}")`,
        backgroundSize: 'cover',
        backgroundAttachment: 'fixed',
      }}
    >
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-5">
          <p className="text-[11px] uppercase tracking-[0.26em] text-gold-muted font-semibold">{CONFIG.brideName} &amp; {CONFIG.groomName}</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-kumkum mt-1">{t('wishes.title')}</h1>
          <p className="text-sm text-sandal-soft mt-1">{t('wishes.subtitle')}</p>
        </div>

        <div className="flex items-center justify-center gap-3 mb-6 flex-wrap">
          <button
            type="button"
            onClick={() => setComposerOpen(true)}
            className="tap-target btn-royal px-6 py-3.5 rounded-full card-kumkum font-bold text-sm inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4 text-gold-bright" />
            <span>{t('wishes.pinBtn')}</span>
          </button>
          <button
            type="button"
            onClick={() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' })}
            className="tap-target px-4 py-3 rounded-full card-royal text-xs font-semibold text-kumkum inline-flex items-center gap-1.5"
          >
            <ArrowDown className="w-3.5 h-3.5" />
            <span>{t('wishes.jumpLatest')}</span>
          </button>
        </div>

        {/* Warm Royal Parchment Bulletin Board */}
        <div className="parchment-board rounded-3xl p-5 sm:p-8 border-2 border-gold-antique/55 shadow-royal-lg">
          {wishes.length === 0 ? (
            <p className="text-center py-12 font-display text-2xl text-kumkum">{t('wishes.emptyState')}</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {wishes.map((w, idx) => {
                const c = NOTE_COLORS.find((n) => n.id === w.color) || NOTE_COLORS[idx % NOTE_COLORS.length];
                const rot = [-1.8, 1.4, -0.9, 1.7, -1.2, 1.0][idx % 6];
                const st = STICKERS.find((s) => s.id === w.sticker)?.icon || '🪔';
                return (
                  <motion.article
                    key={w.id || idx}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{ backgroundColor: c.bg, color: c.ink, transform: `rotate(${rot}deg)` }}
                    className="relative rounded-sm p-5 pt-6 border border-gold-antique/30 shadow-[0_8px_18px_rgba(43,26,19,0.12)]"
                  >
                    <div className="washi-tape absolute -top-2.5 left-1/2 -translate-x-1/2 w-14 h-5 rotate-[-1.5deg]" />
                    <span className="absolute -top-1.5 right-4 w-3 h-3 rounded-full bg-kumkum border border-gold-bright shadow-sm" />
                    <div className="flex items-start justify-between mb-2">
                      <span className="text-lg">{st}</span>
                      {w.type === 'voice' && <span className="text-[10px] uppercase tracking-wider font-bold text-kumkum">Voice</span>}
                      {w.type === 'video' && <span className="text-[10px] uppercase tracking-wider font-bold text-peacock">Video</span>}
                    </div>
                    {w.type === 'voice' && (
                      <div className="my-2 p-2.5 rounded-xl bg-black/5 flex items-center gap-1 justify-center">
                        {[10, 22, 15, 26, 12, 24, 18, 22, 14].map((h, i) => (
                          <span key={i} className="w-1.5 rounded-full bg-gold-antique" style={{ height: h }} />
                        ))}
                        {w.mediaPreviewUrl && <audio controls src={w.mediaPreviewUrl} className="w-full h-7 mt-1" />}
                      </div>
                    )}
                    {w.type === 'video' && w.mediaPreviewUrl && (
                      <div className="my-2 rounded-lg overflow-hidden bg-black aspect-video">
                        <iframe src={w.mediaPreviewUrl} title={`Wish from ${w.name}`} className="w-full h-full border-0" />
                      </div>
                    )}
                    <p className="font-hand text-[22px] leading-snug break-words">“{w.text}”</p>
                    <p className="mt-3 text-xs font-semibold opacity-75">— {w.name}</p>
                  </motion.article>
                );
              })}
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Pin Wish Composer */}
      <AnimatePresence>
        {composerOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setComposerOpen(false)} className="fixed inset-0 z-[125] bg-sandal/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-3">
            <motion.form onSubmit={handleSubmit} initial={{ y: 36, opacity: 0 }} animate={{ y: 0, opacity: 1 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-md card-royal rounded-3xl p-5 sm:p-6 max-h-[90dvh] overflow-y-auto space-y-4 border-2 border-gold-antique/60">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold text-kumkum">{t('wishes.pinBtn')}</h2>
                <button type="button" onClick={() => setComposerOpen(false)} className="w-9 h-9 rounded-full hover:bg-kumkum/10 flex items-center justify-center text-sandal"><X className="w-5 h-5" /></button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[{ id: 'text', label: t('wishes.typeText'), icon: Sparkles }, { id: 'voice', label: t('wishes.typeVoice'), icon: Mic }, { id: 'video', label: t('wishes.typeVideo'), icon: Video }].map((opt) => {
                  const Icon = opt.icon;
                  return (
                    <button key={opt.id} type="button" onClick={() => setType(opt.id)} className={`tap-target rounded-2xl py-2.5 text-xs font-semibold border flex flex-col items-center gap-1 ${type === opt.id ? 'bg-kumkum text-ivory border-gold-bright' : 'bg-ivory text-sandal-soft border-gold-antique/35'}`}>
                      <Icon className="w-4 h-4" /> <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
              <input required type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder={t('album.yourName')} className="w-full rounded-2xl bg-ivory border border-gold-antique/45 px-4 py-3 text-sm text-sandal outline-none" />
              <div className="flex items-center justify-between">
                <div className="flex gap-2">
                  {NOTE_COLORS.map((nc) => (
                    <button key={nc.id} type="button" onClick={() => setColor(nc.id)} style={{ backgroundColor: nc.bg }} className={`w-8 h-8 rounded-full border-2 ${color === nc.id ? 'border-kumkum scale-110' : 'border-gold-antique/40'}`} />
                  ))}
                </div>
                <div className="flex gap-1.5">
                  {STICKERS.map((s) => (
                    <button key={s.id} type="button" onClick={() => setSticker(s.id)} className={`w-9 h-9 rounded-full text-lg flex items-center justify-center border ${sticker === s.id ? 'bg-gold-pale border-kumkum' : 'border-transparent'}`}>{s.icon}</button>
                  ))}
                </div>
              </div>
              {type === 'text' && (
                <>
                  <textarea required rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder={t('wishes.writePlaceholder')} className="w-full rounded-2xl bg-ivory border border-gold-antique/45 px-4 py-3 text-sm text-sandal outline-none" />
                  <div className="flex flex-wrap gap-1.5">
                    {starters.map((st) => (
                      <button key={st} type="button" onClick={() => setText((prev) => (prev ? `${prev} ${st}` : st))} className="text-[11px] px-2.5 py-1.5 rounded-full bg-ivory-silk border border-gold-antique/40 text-kumkum font-medium">{st}</button>
                    ))}
                  </div>
                </>
              )}
              {type === 'voice' && (
                <div className="p-4 rounded-2xl bg-ivory border border-gold-antique/40 text-center space-y-3">
                  {!recording ? (
                    <button type="button" onClick={startVoiceRecord} className="px-5 py-2.5 rounded-full bg-kumkum text-ivory text-xs font-semibold inline-flex items-center gap-2"><Mic className="w-4 h-4" /> {t('wishes.recordVoice')}</button>
                  ) : (
                    <button type="button" onClick={stopVoiceRecord} className="px-5 py-2.5 rounded-full bg-turmeric text-sandal text-xs font-semibold inline-flex items-center gap-2 animate-pulse"><Square className="w-4 h-4 fill-current" /> {t('wishes.stopRecording')}</button>
                  )}
                  {audioUrl && <audio controls src={audioUrl} className="w-full" />}
                </div>
              )}
              {type === 'video' && (
                <div className="p-4 rounded-2xl bg-ivory border border-gold-antique/40 text-center">
                  <label className="cursor-pointer px-5 py-2.5 rounded-full bg-peacock text-ivory text-xs font-semibold inline-flex items-center gap-2">
                    <Video className="w-4 h-4" /> <span>{videoFile ? videoFile.name : t('wishes.uploadVideo')}</span>
                    <input type="file" accept="video/*" capture="user" onChange={(e) => setVideoFile(e.target.files?.[0] || null)} className="hidden" />
                  </label>
                </div>
              )}
              <button type="submit" disabled={posting} className="w-full tap-target btn-royal py-3.5 rounded-full card-kumkum font-bold disabled:opacity-50">{posting ? t('common.loading') : t('wishes.pinSubmit')}</button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Downloadable Wish Card Modal */}
      <AnimatePresence>
        {keepsake && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setKeepsake(null)} className="fixed inset-0 z-[130] bg-sandal/70 flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.92 }} animate={{ scale: 1 }} onClick={(e) => e.stopPropagation()} className="max-w-xs w-full card-royal rounded-3xl p-5 text-center space-y-4">
              <Heart className="w-7 h-7 text-kumkum mx-auto fill-kumkum" />
              <img src={keepsake.dataUrl} alt="Your wish card" className="w-full rounded-2xl shadow-lg" />
              <button type="button" onClick={() => triggerDownload(keepsake.blob, 'Wedding-Wish-Card.png')} className="w-full tap-target py-3 rounded-full card-kumkum font-bold text-sm inline-flex items-center justify-center gap-2"><Download className="w-4 h-4" /> {t('wishes.downloadCard')}</button>
              <button type="button" onClick={() => setKeepsake(null)} className="text-xs text-sandal-muted underline">{t('common.close')}</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

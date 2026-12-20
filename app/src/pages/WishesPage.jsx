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
  { id: 'turmeric', bg: '#FBE5AE', ink: '#3B2804' },
  { id: 'jasmine', bg: '#FBF8F3', ink: '#112A22' },
  { id: 'kumkum', bg: '#F6DDE3', ink: '#5E1128' },
  { id: 'mint', bg: '#D8EFE5', ink: '#112A22' },
];

const STICKERS = [
  { id: 'heart', icon: '💛' },
  { id: 'jasmine', icon: '🌼' },
  { id: 'kolam', icon: '✨' },
  { id: 'lamp', icon: '🪔' },
];

export function WishesPage({ onToast }) {
  const { t, lang, fontForCanvas } = useI18n();
  const profile = getGuestProfile();

  const [wishes, setWishes] = useState([]);
  const [composerOpen, setComposerOpen] = useState(false);
  const [type, setType] = useState('text'); // text | voice | video
  const [name, setName] = useState(profile.name || '');
  const [text, setText] = useState('');
  const [color, setColor] = useState('turmeric');
  const [sticker, setSticker] = useState('jasmine');
  const [posting, setPosting] = useState(false);
  const [keepsake, setKeepsake] = useState(null);

  // Voice recording state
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
      haptic([18, 12]);
      setComposerOpen(false);
      setAudioBlob(null);
      setVideoFile(null);

      // Offer instant downloadable keepsake card of their wish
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
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-20 pb-28">
      <div className="text-center mb-6">
        <p className="text-[11px] uppercase tracking-[0.26em] text-gold-bright/85">{CONFIG.brideName} &amp; {CONFIG.groomName}</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-gold-shimmer mt-1">{t('wishes.title')}</h1>
        <p className="text-sm text-alabaster/75 mt-1">{t('wishes.subtitle')}</p>
      </div>

      {/* Action Row */}
      <div className="flex items-center justify-center gap-3 mb-6 flex-wrap">
        <button
          type="button"
          onClick={() => {
            haptic(10);
            setComposerOpen(true);
          }}
          className="tap-target btn-royal px-6 py-3.5 rounded-full bg-gradient-to-r from-gold-antique via-gold-bright to-gold-antique text-emerald-deep font-bold text-sm shadow-gold-lg inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>{t('wishes.pinBtn')}</span>
        </button>
        <button
          type="button"
          onClick={() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' })}
          className="tap-target px-4 py-3 rounded-full glass-royal text-xs font-medium text-gold-pale inline-flex items-center gap-1.5"
        >
          <ArrowDown className="w-3.5 h-3.5" />
          <span>{t('wishes.jumpLatest')}</span>
        </button>
      </div>

      {/* Warm Kraft / Cork Bulletin Board */}
      <div className="kraft-board rounded-3xl p-4 sm:p-7 border-[6px] border-[#5C3D22] shadow-temple">
        {wishes.length === 0 ? (
          <p className="text-center py-12 font-display text-2xl text-[#3E2813]">{t('wishes.emptyState')}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {wishes.map((w, idx) => {
              const c = NOTE_COLORS.find((n) => n.id === w.color) || NOTE_COLORS[idx % NOTE_COLORS.length];
              const rot = [-2.2, 1.8, -1.2, 2.4, -0.8, 1.5][idx % 6];
              const st = STICKERS.find((s) => s.id === w.sticker)?.icon || '🌼';
              return (
                <motion.article
                  key={w.id || idx}
                  initial={{ opacity: 0, scale: 0.92, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ delay: Math.min(0.4, idx * 0.04) }}
                  style={{
                    backgroundColor: c.bg,
                    color: c.ink,
                    transform: `rotate(${rot}deg)`,
                  }}
                  className="relative rounded-sm p-5 pt-6 shadow-[0_10px_22px_rgba(0,0,0,0.22)] hover:scale-[1.02] transition-transform"
                >
                  {/* Washi tape & brass pin */}
                  <div className="washi-tape absolute -top-2.5 left-1/2 -translate-x-1/2 w-14 h-5 rotate-[-2deg] opacity-90" />
                  <span className="absolute -top-1.5 right-4 w-3.5 h-3.5 rounded-full bg-kumkum border border-gold-bright shadow-sm" />

                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-lg">{st}</span>
                    {w.type === 'voice' && <span className="text-[10px] uppercase tracking-wider font-bold text-kumkum">Voice</span>}
                    {w.type === 'video' && <span className="text-[10px] uppercase tracking-wider font-bold text-peacock">Video</span>}
                  </div>

                  {/* Gold waveform for voice wishes */}
                  {w.type === 'voice' && (
                    <div className="my-2 p-2.5 rounded-xl bg-black/5 flex items-center gap-1 justify-center">
                      {[12, 24, 18, 30, 14, 26, 20, 28, 16, 22, 10].map((h, i) => (
                        <span key={i} className="w-1.5 rounded-full bg-gold-muted" style={{ height: h }} />
                      ))}
                      {w.mediaPreviewUrl && <audio controls src={w.mediaPreviewUrl} className="w-full h-7 mt-1" />}
                    </div>
                  )}

                  {w.type === 'video' && w.mediaPreviewUrl && (
                    <div className="my-2 rounded-lg overflow-hidden bg-black aspect-video">
                      <iframe src={w.mediaPreviewUrl} title={`Wish from ${w.name}`} className="w-full h-full border-0" />
                    </div>
                  )}

                  <p className="font-hand text-[22px] leading-snug break-words">
                    “{w.text}”
                  </p>
                  <p className="mt-3 text-xs font-semibold tracking-wide opacity-75">
                    — {w.name}
                  </p>
                </motion.article>
              );
            })}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* PIN YOUR WISH MODAL */}
      <AnimatePresence>
        {composerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setComposerOpen(false)}
            className="fixed inset-0 z-[125] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-3 sm:p-4"
          >
            <motion.form
              onSubmit={handleSubmit}
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 30, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md glass-royal rounded-3xl p-5 sm:p-6 max-h-[90dvh] overflow-y-auto space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold text-gold-pale">{t('wishes.pinBtn')}</h2>
                <button type="button" onClick={() => setComposerOpen(false)} className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center text-alabaster">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Type selector */}
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'text', label: t('wishes.typeText'), icon: Sparkles },
                  { id: 'voice', label: t('wishes.typeVoice'), icon: Mic },
                  { id: 'video', label: t('wishes.typeVideo'), icon: Video },
                ].map((opt) => {
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setType(opt.id)}
                      className={`tap-target rounded-2xl py-2.5 text-xs font-semibold border flex flex-col items-center gap-1 ${
                        type === opt.id ? 'bg-gold-antique text-emerald-deep border-gold-bright' : 'bg-emerald-deep/70 text-alabaster border-gold-antique/25'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              <input
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('album.yourName')}
                className="w-full rounded-2xl bg-emerald-deep/85 border border-gold-antique/35 px-4 py-3 text-sm text-alabaster outline-none"
              />

              {/* Colour & Sticker */}
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] text-gold-pale/80 mb-1.5">{t('wishes.chooseColor')}</p>
                  <div className="flex gap-2">
                    {NOTE_COLORS.map((nc) => (
                      <button
                        key={nc.id}
                        type="button"
                        onClick={() => setColor(nc.id)}
                        style={{ backgroundColor: nc.bg }}
                        className={`w-8 h-8 rounded-full border-2 ${color === nc.id ? 'border-gold-bright scale-110' : 'border-transparent'}`}
                        aria-label={nc.id}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[11px] text-gold-pale/80 mb-1.5">{t('wishes.chooseSticker')}</p>
                  <div className="flex gap-1.5">
                    {STICKERS.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSticker(s.id)}
                        className={`w-9 h-9 rounded-full text-lg flex items-center justify-center border ${
                          sticker === s.id ? 'bg-gold-antique/30 border-gold-bright' : 'border-transparent'
                        }`}
                      >
                        {s.icon}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {type === 'text' && (
                <>
                  <textarea
                    required
                    rows={3}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder={t('wishes.writePlaceholder')}
                    className="w-full rounded-2xl bg-emerald-deep/85 border border-gold-antique/35 px-4 py-3 text-sm text-alabaster placeholder:text-alabaster/45 outline-none"
                  />
                  <div>
                    <p className="text-[11px] text-gold-pale/75 mb-1.5">{t('wishes.startersLabel')}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {starters.map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setText((prev) => (prev ? `${prev} ${st}` : st))}
                          className="text-[11px] px-2.5 py-1.5 rounded-full bg-emerald-mid border border-gold-antique/30 text-gold-pale hover:border-gold-bright"
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {type === 'voice' && (
                <div className="p-4 rounded-2xl bg-emerald-deep/75 border border-gold-antique/30 text-center space-y-3">
                  {!recording ? (
                    <button
                      type="button"
                      onClick={startVoiceRecord}
                      className="tap-target px-5 py-3 rounded-full bg-kumkum text-alabaster font-semibold text-sm inline-flex items-center gap-2"
                    >
                      <Mic className="w-4 h-4" />
                      <span>{t('wishes.recordVoice')}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={stopVoiceRecord}
                      className="tap-target px-5 py-3 rounded-full bg-gold-antique text-emerald-deep font-semibold text-sm inline-flex items-center gap-2 animate-pulse"
                    >
                      <Square className="w-4 h-4 fill-current" />
                      <span>{t('wishes.stopRecording')}</span>
                    </button>
                  )}
                  {audioUrl && <audio controls src={audioUrl} className="w-full" />}
                  <input
                    type="text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder={t('album.caption')}
                    className="w-full rounded-xl bg-emerald-deep border border-gold-antique/25 px-3 py-2 text-xs text-alabaster outline-none"
                  />
                </div>
              )}

              {type === 'video' && (
                <div className="p-4 rounded-2xl bg-emerald-deep/75 border border-gold-antique/30 text-center space-y-3">
                  <label className="tap-target cursor-pointer px-5 py-3 rounded-full bg-peacock text-white font-semibold text-sm inline-flex items-center gap-2">
                    <Video className="w-4 h-4" />
                    <span>{videoFile ? videoFile.name : t('wishes.uploadVideo')}</span>
                    <input
                      type="file"
                      accept="video/*"
                      capture="user"
                      onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder={t('album.caption')}
                    className="w-full rounded-xl bg-emerald-deep border border-gold-antique/25 px-3 py-2 text-xs text-alabaster outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={posting}
                className="w-full tap-target btn-royal py-3.5 rounded-full bg-gradient-to-r from-gold-antique via-gold-bright to-gold-antique text-emerald-deep font-bold shadow-gold disabled:opacity-60"
              >
                {posting ? t('common.loading') : t('wishes.pinSubmit')}
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Keepsake Download Modal after posting */}
      <AnimatePresence>
        {keepsake && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setKeepsake(null)}
            className="fixed inset-0 z-[130] bg-black/80 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-xs w-full glass-royal rounded-3xl p-5 text-center space-y-4"
            >
              <Heart className="w-8 h-8 text-gold-bright mx-auto fill-gold-bright" />
              <img src={keepsake.dataUrl} alt="Your wish keepsake" className="w-full rounded-2xl shadow-lg" />
              <button
                type="button"
                onClick={() => triggerDownload(keepsake.blob, 'Wedding-Wish-Keepsake.png')}
                className="w-full tap-target btn-royal py-3 rounded-full bg-gold-antique text-emerald-deep font-bold text-sm inline-flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>{t('wishes.keepsakeBtn')}</span>
              </button>
              <button type="button" onClick={() => setKeepsake(null)} className="text-xs text-gold-pale/75 underline">
                {t('common.close')}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

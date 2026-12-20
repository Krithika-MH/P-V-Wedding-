import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Camera,
  BookOpen,
  Sparkles,
  Play,
  Download,
  Lock,
  Heart,
  X,
  ChevronLeft,
  ChevronRight,
  FileDown,
  RefreshCw,
  ArrowUp,
  ArrowDown,
  Trash2,
  Check,
  ExternalLink,
  Share2,
} from 'lucide-react';
import { CONFIG, ENV } from '../config.js';
import { useI18n } from '../i18n/index.jsx';
import { fetchPublicPhotos, uploadMediaChunked, heartPhoto, IS_LIVE_BACKEND } from '../utils/api.js';
import { compressImageFile, isHeicFile } from '../utils/imageUtils.js';
import { buildWeddingAlbumPdf, triggerDownload, shareBlobIfPossible } from '../utils/canvasCards.js';
import { getGuestProfile, saveGuestProfile } from '../utils/storage.js';
import { sound } from '../utils/sound.js';
import { haptic } from '../utils/haptics.js';

function formatStamp(iso) {
  try {
    const d = iso ? new Date(iso) : new Date();
    if (isNaN(d.getTime())) return CONFIG.weddingDateDisplay;
    return d.toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return CONFIG.weddingDateDisplay;
  }
}

export function AlbumPage({ initialUploadCaption = '', onClearInitialCaption, onToast }) {
  const { t, lang, fontForCanvas } = useI18n();
  const profile = getGuestProfile();

  const [photos, setPhotos] = useState([]);
  const [newPending, setNewPending] = useState([]);
  const [filterTag, setFilterTag] = useState('all');
  const [viewMode, setViewMode] = useState('garland'); // garland | book
  const [flippedId, setFlippedId] = useState(null);
  const [bookPage, setBookPage] = useState(0);
  const [viewerIdx, setViewerIdx] = useState(null);
  const [slideshow, setSlideshow] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);

  // Upload state (simple: Public Album OR Private Drive folder — no PIN needed!)
  const [uploadOpen, setUploadOpen] = useState(false);
  const [files, setFiles] = useState([]);
  const [upName, setUpName] = useState(profile.name || '');
  const [upCaption, setUpCaption] = useState('');
  const [upTag, setUpTag] = useState('candids');
  const [upDest, setUpDest] = useState('public'); // public | private
  const [uploading, setUploading] = useState(false);
  const [upProgress, setUpProgress] = useState(0);
  const [upDone, setUpDone] = useState(false);

  // PDF Album Builder (4 steps, unified template — NO chapters!)
  const [pdfOpen, setPdfOpen] = useState(false);
  const [pdfStep, setPdfStep] = useState(1);
  const [pdfSelectedIds, setPdfSelectedIds] = useState([]);
  const [pdfStyle, setPdfStyle] = useState('classic');
  const [pdfFormat, setPdfFormat] = useState('square');
  const [pdfProgress, setPdfProgress] = useState(0);
  const [pdfResult, setPdfResult] = useState(null);

  const countRef = useRef(0);

  useEffect(() => {
    if (initialUploadCaption) {
      setUpCaption(initialUploadCaption);
      setUploadOpen(true);
      onClearInitialCaption?.();
    }
  }, [initialUploadCaption, onClearInitialCaption]);

  useEffect(() => {
    fetchPublicPhotos()
      .then((list) => {
        setPhotos(list);
        countRef.current = list.length;
      })
      .catch(() => {});

    const interval = setInterval(() => {
      fetchPublicPhotos()
        .then((latest) => {
          if (latest.length > countRef.current) setNewPending(latest);
        })
        .catch(() => {});
    }, 20000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!slideshow || photos.length === 0) return;
    const id = setInterval(() => setSlideIdx((i) => (i + 1) % photos.length), 5000);
    return () => clearInterval(id);
  }, [slideshow, photos.length]);

  const filteredPhotos = useMemo(() => {
    if (filterTag === 'all') return photos;
    return photos.filter((p) => (p.eventTag || 'candids') === filterTag);
  }, [photos, filterTag]);

  const bookSpreads = useMemo(() => {
    const out = [];
    for (let i = 0; i < filteredPhotos.length; i += 2) {
      out.push(filteredPhotos.slice(i, i + 2));
    }
    return out;
  }, [filteredPhotos]);

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!files.length) return;
    setUploading(true);
    setUpProgress(5);
    setUpDone(false);
    try {
      const guestName = upName.trim() || profile.name || 'Guest';
      saveGuestProfile({ name: guestName });

      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        if (f.type.startsWith('video/') && f.size > 100 * 1024 * 1024) {
          onToast?.(t('album.videoCap'));
          continue;
        }
        let payloadBlob = f;
        let mimeType = f.type || 'image/jpeg';
        let width = 4;
        let height = 3;

        if (f.type.startsWith('image/') || isHeicFile(f)) {
          try {
            const comp = await compressImageFile(f, 2000, 0.82);
            payloadBlob = comp.blob;
            mimeType = comp.mimeType;
            width = comp.width;
            height = comp.height;
          } catch {
            if (isHeicFile(f)) onToast?.(t('album.heicNotice'));
          }
        }

        await uploadMediaChunked({
          blob: payloadBlob,
          fileName: f.name,
          mimeType,
          name: guestName,
          caption: upCaption.trim(),
          eventTag: upTag,
          visibility: upDest,
          target: 'album',
          width,
          height,
          onProgress: (p) => setUpProgress(Math.round(((i + p / 100) / files.length) * 100)),
        });
      }
      setUpDone(true);
      sound.playChime(1.1);
      haptic([14, 24]);
      const refreshed = await fetchPublicPhotos();
      setPhotos(refreshed);
      countRef.current = refreshed.length;
      setFiles([]);
      setUpCaption('');
    } catch {
      onToast?.(t('common.offlineMsg'));
    } finally {
      setUploading(false);
    }
  };

  const handleHeart = async (photo) => {
    haptic(10);
    sound.playChime(1.22);
    setPhotos((prev) => prev.map((p) => (p.id === photo.id ? { ...p, hearts: (p.hearts || 0) + 1 } : p)));
    await heartPhoto(photo.id).catch(() => {});
  };

  const pdfSelectedPhotos = useMemo(
    () => pdfSelectedIds.map((id) => photos.find((p) => p.id === id)).filter(Boolean),
    [pdfSelectedIds, photos]
  );

  const togglePdfPhoto = (id) => {
    setPdfSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 30) {
        onToast?.('Max 30 photos per PDF album');
        return prev;
      }
      return [...prev, id];
    });
  };

  const autoPickPdf = () => {
    const sorted = [...photos].sort((a, b) => (b.hearts || 0) - (a.hearts || 0)).slice(0, Math.min(24, photos.length));
    setPdfSelectedIds(sorted.map((p) => p.id));
    sound.playChime(1.1);
  };

  const movePdfPhoto = (idx, dir) => {
    setPdfSelectedIds((prev) => {
      const next = [...prev];
      const swap = idx + dir;
      if (swap < 0 || swap >= next.length) return prev;
      [next[idx], next[swap]] = [next[swap], next[idx]];
      return next;
    });
  };

  const runBindPdf = async () => {
    setPdfStep(4);
    setPdfProgress(5);
    setPdfResult(null);
    try {
      const res = await buildWeddingAlbumPdf({
        photos: pdfSelectedPhotos,
        style: pdfStyle,
        pageFormat: pdfFormat,
        compiledBy: profile.name || 'Guest',
        dedicationText: t('album.albumPdf.dedication'),
        fontFamily: fontForCanvas(lang),
        langCode: lang,
        onProgress: setPdfProgress,
      });
      setPdfResult(res);
      sound.playChime(1.2);
    } catch {
      onToast?.('Could not build PDF — please try fewer photos.');
      setPdfStep(3);
    }
  };

  return (
    <div
      className="min-h-dvh pt-20 pb-28 px-4 sm:px-6"
      style={{
        backgroundImage: `linear-gradient(180deg, rgba(250,244,232,0.92) 0%, rgba(244,233,214,0.94) 100%), url("${CONFIG.royalSilkBackdrop}")`,
        backgroundSize: 'cover',
        backgroundAttachment: 'fixed',
      }}
    >
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-5">
          <p className="text-[11px] uppercase tracking-[0.26em] text-gold-muted font-semibold">
            {CONFIG.brideName} &amp; {CONFIG.groomName}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-kumkum mt-1">{t('album.title')}</h1>
          <p className="text-sm text-sandal-soft mt-1">{t('album.subtitle')}</p>
          {!IS_LIVE_BACKEND && (
            <span className="inline-block mt-2 px-3 py-1 rounded-full bg-gold-pale/65 border border-gold-antique/45 text-[10px] font-semibold text-sandal">
              Preview samples shown until Apps Script URL is connected
            </span>
          )}
        </div>

        {/* Primary Upload + PDF Album Builder */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-5">
          <button
            type="button"
            onClick={() => {
              setUpDone(false);
              setUploadOpen(true);
            }}
            className="w-full sm:w-auto tap-target btn-royal px-8 py-3.5 rounded-full card-kumkum font-bold text-sm inline-flex items-center justify-center gap-2.5"
          >
            <Camera className="w-5 h-5 text-gold-bright" />
            <span>{t('album.addPhotos')}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (!pdfSelectedIds.length && photos.length) {
                setPdfSelectedIds(photos.slice(0, Math.min(12, photos.length)).map((p) => p.id));
              }
              setPdfStep(1);
              setPdfResult(null);
              setPdfOpen(true);
            }}
            className="w-full sm:w-auto tap-target btn-royal px-6 py-3.5 rounded-full card-royal border-gold-antique/60 text-kumkum font-semibold text-sm inline-flex items-center justify-center gap-2"
          >
            <FileDown className="w-4 h-4 text-gold-muted" />
            <span>{t('album.makePdf')}</span>
          </button>
        </div>

        {newPending.length > photos.length && (
          <div className="text-center mb-4">
            <button
              type="button"
              onClick={() => {
                setPhotos(newPending);
                countRef.current = newPending.length;
                setNewPending([]);
              }}
              className="tap-target px-5 py-2 rounded-full bg-turmeric text-sandal text-xs font-bold shadow-gold inline-flex items-center gap-2"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{t('album.newMemories', { count: newPending.length - photos.length })}</span>
            </button>
          </div>
        )}

        {/* Compact View Controls */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
          <button
            type="button"
            onClick={() => setViewMode('garland')}
            className={`px-4 py-2 rounded-full text-xs font-semibold border flex items-center gap-1.5 ${
              viewMode === 'garland' ? 'bg-kumkum text-ivory border-gold-bright' : 'card-royal text-sandal-soft'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t('album.styleGarland')}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setViewMode('book');
              setBookPage(0);
            }}
            className={`px-4 py-2 rounded-full text-xs font-semibold border flex items-center gap-1.5 ${
              viewMode === 'book' ? 'bg-kumkum text-ivory border-gold-bright' : 'card-royal text-sandal-soft'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{t('album.styleBook')}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSlideIdx(0);
              setSlideshow(true);
            }}
            className="px-4 py-2 rounded-full text-xs font-semibold card-royal text-kumkum flex items-center gap-1.5"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{t('album.slideshow')}</span>
          </button>
          {ENV.publicAlbumFolderUrl && (
            <a
              href={ENV.publicAlbumFolderUrl}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 rounded-full text-xs font-semibold card-royal text-kumkum inline-flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>{t('album.downloadAll')}</span>
            </a>
          )}
        </div>

        {/* Generic Category Filter Chips */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-6 justify-start sm:justify-center">
          {CONFIG.eventTags.map((tag) => (
            <button
              key={tag.id}
              type="button"
              onClick={() => {
                setFilterTag(tag.id);
                setBookPage(0);
              }}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                filterTag === tag.id
                  ? 'bg-peacock text-ivory border-gold-bright'
                  : 'bg-ivory-card border-gold-antique/35 text-sandal-soft'
              }`}
            >
              {t(tag.key)}
            </button>
          ))}
        </div>

        {/* Gallery Body */}
        {filteredPhotos.length === 0 ? (
          <div className="card-royal rounded-3xl p-12 text-center">
            <Camera className="w-12 h-12 text-gold-antique mx-auto mb-3" />
            <p className="font-display text-2xl text-kumkum">{t('album.emptyState')}</p>
          </div>
        ) : viewMode === 'garland' ? (
          <div className="card-royal rounded-3xl p-5 sm:p-8 border-2 border-gold-antique/40">
            <p className="text-center text-[11px] uppercase tracking-[0.2em] text-sandal-muted mb-6">
              {t('album.tapToFlip')}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredPhotos.map((p, idx) => {
                const isFlipped = flippedId === p.id;
                const rot = [-1.8, 1.4, -0.9, 1.6, -1.3, 1.0][idx % 6];
                const stamp = formatStamp(p.timestamp);
                return (
                  <div key={p.id} className="flip-scene flex flex-col items-center">
                    <div className="w-5 h-5 rounded-full bg-gradient-to-b from-gold-bright to-gold-muted border border-ivory -mb-2.5 z-20 shadow" />
                    <div
                      onClick={() => {
                        haptic(8);
                        setFlippedId(isFlipped ? null : p.id);
                      }}
                      style={{ transform: isFlipped ? 'rotateY(180deg)' : `rotate(${rot}deg)` }}
                      className={`flip-card w-full max-w-[290px] cursor-pointer ${isFlipped ? 'is-flipped' : ''}`}
                    >
                      <div className="flip-face bg-[#FFFEFA] p-3 pb-4 rounded-sm border border-gold-antique/30 shadow-[0_12px_26px_rgba(43,26,19,0.14)]">
                        <div className="aspect-[4/3] overflow-hidden bg-ivory-silk rounded-[2px]">
                          <img
                            src={p.thumbUrl || p.fullUrl}
                            alt={p.caption || stamp}
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <p className="text-center mt-2.5 text-xs font-medium text-sandal-muted tabular-nums">
                          {p.caption ? p.caption : stamp}
                        </p>
                      </div>

                      <div className="flip-face flip-face-back absolute inset-0 bg-ivory-silk p-5 rounded-sm border-2 border-gold-antique/60 shadow-royal flex flex-col items-center justify-center text-center text-sandal">
                        <p className="text-[11px] text-sandal-muted tabular-nums mb-1">{stamp}</p>
                        {p.caption && <p className="font-hand text-2xl text-kumkum leading-snug mb-2">“{p.caption}”</p>}
                        {p.name && <p className="text-xs font-semibold text-sandal-soft">{p.name}</p>}
                        <div className="flex items-center gap-2.5 mt-4">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleHeart(p);
                            }}
                            className="px-3.5 py-1.5 rounded-full bg-kumkum text-ivory text-xs font-semibold inline-flex items-center gap-1"
                          >
                            <Heart className="w-3.5 h-3.5 fill-ivory" />
                            <span>{p.hearts || 0}</span>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setViewerIdx(idx);
                            }}
                            className="px-3.5 py-1.5 rounded-full bg-ivory border border-gold-antique text-kumkum text-xs font-semibold"
                          >
                            View
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* Unified Royal Flip Book (NO chapters!) */
          <div className="book-spread max-w-2xl mx-auto">
            <AnimatePresence mode="wait">
              {bookPage === 0 ? (
                <motion.div
                  key="cover"
                  initial={{ opacity: 0, rotateY: -18 }}
                  animate={{ opacity: 1, rotateY: 0 }}
                  exit={{ opacity: 0, rotateY: 18 }}
                  onClick={() => setBookPage(1)}
                  className="cursor-pointer rounded-r-3xl rounded-l-md card-kumkum border-l-[14px] border-[#3F0817] border-y-2 border-r-2 border-gold-bright p-10 sm:p-16 text-center shadow-royal-lg"
                >
                  <p className="text-[11px] uppercase tracking-[0.28em] text-gold-pale/85 mb-3">Wedding Album</p>
                  <h2 className="font-display text-4xl sm:text-5xl font-bold text-gold-shimmer">
                    {CONFIG.brideName} &amp; {CONFIG.groomName}
                  </h2>
                  <p className="font-ta text-base text-gold-pale mt-3">மணமக்களுக்கு வாழ்த்துக்கள்</p>
                  <p className="text-xs text-ivory/80 mt-5">{CONFIG.weddingDateDisplay}</p>
                  <span className="inline-block mt-8 px-5 py-2 rounded-full border border-gold-bright/70 text-xs text-gold-pale">
                    Tap to open →
                  </span>
                </motion.div>
              ) : (
                <motion.div
                  key={`spread-${bookPage}`}
                  initial={{ opacity: 0, rotateY: 16 }}
                  animate={{ opacity: 1, rotateY: 0 }}
                  exit={{ opacity: 0, rotateY: -16 }}
                  className="book-page-shadow rounded-2xl bg-[#FFFCF5] p-5 sm:p-8 border-2 border-gold-antique/50"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {(bookSpreads[bookPage - 1] || []).map((p, idx) => (
                      <div key={p.id} className="relative p-2 bg-ivory border border-gold-antique/40 rounded-sm">
                        <span className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-gold-antique" />
                        <span className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-gold-antique" />
                        <span className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-gold-antique" />
                        <span className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-gold-antique" />
                        <img
                          src={p.thumbUrl || p.fullUrl}
                          alt={p.caption || ''}
                          onClick={() => setViewerIdx((bookPage - 1) * 2 + idx)}
                          className="w-full aspect-[4/3] object-cover cursor-pointer"
                        />
                        <p className="text-[11px] text-center mt-2 text-sandal-muted tabular-nums">
                          {p.caption ? p.caption : formatStamp(p.timestamp)}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between mt-6 pt-4 border-t border-gold-antique/25 text-xs">
                    <button type="button" onClick={() => setBookPage((b) => Math.max(0, b - 1))} className="px-4 py-2 rounded-full bg-kumkum text-ivory font-semibold">
                      ← {t('album.prevPage')}
                    </button>
                    <span className="text-sandal-muted font-medium">{bookPage} / {bookSpreads.length}</span>
                    <button type="button" onClick={() => setBookPage((b) => Math.min(bookSpreads.length, b + 1))} disabled={bookPage >= bookSpreads.length} className="px-4 py-2 rounded-full bg-kumkum text-ivory font-semibold disabled:opacity-40">
                      {t('album.nextPage')} →
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* UPLOAD MODAL (Simple Public OR Private Drive Folder — NO PIN!) */}
      <AnimatePresence>
        {uploadOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !uploading && setUploadOpen(false)}
            className="fixed inset-0 z-[125] bg-sandal/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-3 sm:p-4"
          >
            <motion.form
              onSubmit={handleUploadSubmit}
              initial={{ y: 36, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 24, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md card-royal rounded-3xl p-5 sm:p-6 max-h-[92dvh] overflow-y-auto space-y-4 border-2 border-gold-antique/60"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold text-kumkum">{t('album.uploadTitle')}</h2>
                <button type="button" onClick={() => setUploadOpen(false)} className="w-9 h-9 rounded-full hover:bg-kumkum/10 flex items-center justify-center text-sandal">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {upDone ? (
                <div className="py-8 text-center space-y-3">
                  <Sparkles className="w-12 h-12 text-gold-antique mx-auto" />
                  <p className="font-display text-2xl text-kumkum">{t('album.uploadDone')}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setUpDone(false);
                      setUploadOpen(false);
                    }}
                    className="px-6 py-2.5 rounded-full bg-kumkum text-ivory font-semibold text-sm"
                  >
                    {t('common.close')}
                  </button>
                </div>
              ) : (
                <>
                  <label className="block cursor-pointer rounded-2xl border-2 border-dashed border-gold-antique bg-ivory p-6 text-center hover:border-kumkum">
                    <Camera className="w-8 h-8 text-kumkum mx-auto mb-2" />
                    <span className="text-sm font-semibold text-kumkum block">
                      {files.length ? `${files.length} file(s) selected` : t('album.addPhotos')}
                    </span>
                    <span className="text-[11px] text-sandal-muted block mt-1">{t('album.videoCap')}</span>
                    <input type="file" multiple accept="image/*,video/*" onChange={(e) => setFiles(Array.from(e.target.files || []))} className="hidden" />
                  </label>

                  <input
                    type="text"
                    value={upName}
                    onChange={(e) => setUpName(e.target.value)}
                    placeholder={t('album.yourName')}
                    className="w-full rounded-2xl bg-ivory border border-gold-antique/45 px-4 py-3 text-sm text-sandal outline-none focus:border-kumkum"
                  />

                  <input
                    type="text"
                    value={upCaption}
                    onChange={(e) => setUpCaption(e.target.value)}
                    placeholder={t('album.caption')}
                    className="w-full rounded-2xl bg-ivory border border-gold-antique/45 px-4 py-3 text-sm text-sandal outline-none focus:border-kumkum"
                  />

                  <div className="flex flex-wrap gap-1.5">
                    {CONFIG.eventTags.filter((x) => x.id !== 'all').map((tag) => (
                      <button
                        key={tag.id}
                        type="button"
                        onClick={() => setUpTag(tag.id)}
                        className={`text-xs px-3 py-1.5 rounded-full border ${
                          upTag === tag.id ? 'bg-peacock text-ivory border-gold-bright font-semibold' : 'bg-ivory text-sandal-soft border-gold-antique/35'
                        }`}
                      >
                        {t(tag.key)}
                      </button>
                    ))}
                  </div>

                  {/* Simple Public vs Private Drive option */}
                  <div className="grid grid-cols-1 gap-2">
                    <button
                      type="button"
                      onClick={() => setUpDest('public')}
                      className={`p-3 rounded-2xl border-2 text-left transition-all ${
                        upDest === 'public' ? 'bg-leaf-soft border-leaf text-sandal' : 'bg-ivory border-gold-antique/30 text-sandal-soft'
                      }`}
                    >
                      <p className="text-sm font-bold text-leaf">{t('album.destPublic')}</p>
                      <p className="text-[11px]">{t('album.destPublicDesc')}</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setUpDest('private')}
                      className={`p-3 rounded-2xl border-2 text-left transition-all ${
                        upDest === 'private' ? 'bg-kumkum-blush border-kumkum text-sandal' : 'bg-ivory border-gold-antique/30 text-sandal-soft'
                      }`}
                    >
                      <p className="text-sm font-bold text-kumkum flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5" />
                        <span>{t('album.destPrivate')}</span>
                      </p>
                      <p className="text-[11px]">{t('album.destPrivateDesc')}</p>
                    </button>
                  </div>

                  {uploading && (
                    <div className="space-y-1">
                      <p className="text-xs text-kumkum text-center font-semibold">{t('album.uploading')} {upProgress}%</p>
                      <div className="h-2 rounded-full bg-ivory-warm overflow-hidden">
                        <div className="h-full bg-kumkum transition-all" style={{ width: `${upProgress}%` }} />
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={uploading || !files.length}
                    className="w-full tap-target btn-royal py-3.5 rounded-full card-kumkum font-bold disabled:opacity-50"
                  >
                    {uploading ? `${upProgress}%` : t('common.share')}
                  </button>
                </>
              )}
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FULL-SCREEN VIEWER */}
      <AnimatePresence>
        {viewerIdx !== null && filteredPhotos[viewerIdx] && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[140] bg-sandal/95 flex flex-col items-center justify-center p-4">
            <button type="button" onClick={() => setViewerIdx(null)} className="fixed top-4 right-4 w-11 h-11 rounded-full bg-white/15 text-ivory flex items-center justify-center">
              <X className="w-5 h-5" />
            </button>
            <img
              src={filteredPhotos[viewerIdx].fullUrl || filteredPhotos[viewerIdx].thumbUrl}
              alt=""
              className="max-h-[72dvh] max-w-[94vw] object-contain rounded-xl shadow-2xl"
            />
            <p className="text-xs text-gold-pale mt-3 tabular-nums">
              {filteredPhotos[viewerIdx].caption || formatStamp(filteredPhotos[viewerIdx].timestamp)}
            </p>
            <div className="flex items-center gap-4 mt-4">
              <button type="button" onClick={() => setViewerIdx((i) => (i - 1 + filteredPhotos.length) % filteredPhotos.length)} className="w-11 h-11 rounded-full bg-white/15 text-ivory flex items-center justify-center"><ChevronLeft /></button>
              <button type="button" onClick={() => handleHeart(filteredPhotos[viewerIdx])} className="px-4 py-2 rounded-full bg-kumkum text-ivory text-sm font-semibold inline-flex items-center gap-1.5">
                <Heart className="w-4 h-4 fill-ivory" /> <span>{filteredPhotos[viewerIdx].hearts || 0}</span>
              </button>
              <button type="button" onClick={() => triggerDownload(filteredPhotos[viewerIdx].fullUrl || filteredPhotos[viewerIdx].thumbUrl, `wedding-photo-${viewerIdx + 1}.jpg`)} className="w-11 h-11 rounded-full bg-gold-bright text-sandal flex items-center justify-center"><Download className="w-5 h-5" /></button>
              <button type="button" onClick={() => setViewerIdx((i) => (i + 1) % filteredPhotos.length)} className="w-11 h-11 rounded-full bg-white/15 text-ivory flex items-center justify-center"><ChevronRight /></button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SLIDESHOW MODE */}
      <AnimatePresence>
        {slideshow && photos[slideIdx] && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[150] bg-sandal flex flex-col items-center justify-center overflow-hidden">
            <img key={photos[slideIdx].id} src={photos[slideIdx].fullUrl || photos[slideIdx].thumbUrl} alt="" className="w-full h-full object-contain animate-ken-burns" />
            <div className="fixed bottom-8 px-5 py-2.5 rounded-full bg-ivory/90 text-kumkum text-sm font-semibold shadow-lg">
              {photos[slideIdx].caption || formatStamp(photos[slideIdx].timestamp)}
            </div>
            <button type="button" onClick={() => setSlideshow(false)} className="fixed top-5 right-5 px-4 py-2 rounded-full bg-ivory/90 text-kumkum text-xs font-bold">
              {t('album.exitSlideshow')} ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4-STEP PDF ALBUM BUILDER */}
      <AnimatePresence>
        {pdfOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[135] bg-sandal/65 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
            <div className="w-full max-w-2xl card-royal rounded-3xl p-5 sm:p-7 max-h-[92dvh] overflow-y-auto space-y-5 border-2 border-gold-antique/65">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-3xl font-bold text-kumkum">{t('album.albumPdf.title')}</h2>
                  <p className="text-xs text-sandal-soft">{t('album.albumPdf.subtitle')}</p>
                </div>
                <button type="button" onClick={() => setPdfOpen(false)} className="w-9 h-9 rounded-full hover:bg-kumkum/10 flex items-center justify-center text-sandal"><X className="w-5 h-5" /></button>
              </div>

              <div className="grid grid-cols-4 gap-1.5 text-[10px] sm:text-xs font-semibold">
                {[t('album.albumPdf.step1'), t('album.albumPdf.step2'), t('album.albumPdf.step3'), t('album.albumPdf.step4')].map((label, i) => (
                  <div key={label} className={`rounded-full py-1.5 px-2 text-center truncate ${pdfStep >= i + 1 ? 'bg-kumkum text-ivory' : 'bg-ivory-warm text-sandal-muted'}`}>
                    {i + 1}. {label}
                  </div>
                ))}
              </div>

              {pdfStep === 1 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="text-sm text-kumkum font-semibold">{t('album.albumPdf.chosenCount', { count: pdfSelectedIds.length, max: 30 })}</span>
                    <div className="flex gap-2">
                      <button type="button" onClick={autoPickPdf} className="px-3 py-1.5 rounded-full bg-kumkum text-ivory text-xs font-semibold">{t('album.albumPdf.autoPick')}</button>
                      <button type="button" onClick={() => setPdfSelectedIds([])} className="px-3 py-1.5 rounded-full border border-gold-antique/50 text-xs text-sandal-soft">{t('album.albumPdf.clearPick')}</button>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 max-h-[320px] overflow-y-auto pr-1">
                    {photos.map((p) => {
                      const picked = pdfSelectedIds.includes(p.id);
                      return (
                        <button key={p.id} type="button" onClick={() => togglePdfPhoto(p.id)} className={`relative aspect-square rounded-xl overflow-hidden border-2 ${picked ? 'border-kumkum scale-[0.97]' : 'border-transparent opacity-80'}`}>
                          <img src={p.thumbUrl || p.fullUrl} alt="" className="w-full h-full object-cover" />
                          {picked && <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-kumkum text-ivory flex items-center justify-center"><Check className="w-3.5 h-3.5" strokeWidth={3} /></span>}
                        </button>
                      );
                    })}
                  </div>
                  <button type="button" disabled={!pdfSelectedIds.length} onClick={() => setPdfStep(2)} className="w-full tap-target py-3.5 rounded-full card-kumkum font-bold disabled:opacity-40">{t('common.next')} →</button>
                </div>
              )}

              {pdfStep === 2 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      { id: 'classic', title: t('album.albumPdf.styleClassic'), desc: t('album.albumPdf.styleClassicDesc'), swatch: 'bg-[#FAF4E8] border-kumkum' },
                      { id: 'editorial', title: t('album.albumPdf.styleEditorial'), desc: t('album.albumPdf.styleEditorialDesc'), swatch: 'bg-white border-neutral-400' },
                      { id: 'scrapbook', title: t('album.albumPdf.styleScrapbook'), desc: t('album.albumPdf.styleScrapbookDesc'), swatch: 'bg-[#EFE0C4] border-gold-antique' },
                    ].map((st) => (
                      <button key={st.id} type="button" onClick={() => setPdfStyle(st.id)} className={`rounded-2xl p-4 text-left border-2 ${pdfStyle === st.id ? 'bg-ivory border-kumkum shadow-royal' : 'bg-ivory/60 border-gold-antique/35'}`}>
                        <div className={`w-full h-14 rounded-lg border-2 mb-3 ${st.swatch}`} />
                        <p className="font-display text-lg font-bold text-kumkum">{st.title}</p>
                        <p className="text-[11px] text-sandal-soft mt-1">{st.desc}</p>
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    {['square', 'a4'].map((fmt) => (
                      <button key={fmt} type="button" onClick={() => setPdfFormat(fmt)} className={`px-4 py-2 rounded-full text-xs font-semibold border ${pdfFormat === fmt ? 'bg-kumkum text-ivory border-gold-bright' : 'bg-ivory text-sandal-soft border-gold-antique/40'}`}>
                        {fmt === 'square' ? t('album.albumPdf.square') : t('album.albumPdf.a4')}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-3">
                    <button type="button" onClick={() => setPdfStep(1)} className="px-5 py-3 rounded-full border border-gold-antique/50 text-sm text-sandal-soft">← {t('common.back')}</button>
                    <button type="button" onClick={() => setPdfStep(3)} className="flex-1 tap-target py-3 rounded-full card-kumkum font-bold">{t('common.next')} →</button>
                  </div>
                </div>
              )}

              {pdfStep === 3 && (
                <div className="space-y-4">
                  <div className="rounded-2xl card-kumkum p-5 text-center border-2 border-gold-bright">
                    <p className="text-[10px] uppercase tracking-[0.25em] text-gold-pale">Cover Preview</p>
                    <h3 className="font-display text-3xl text-gold-shimmer mt-1">{CONFIG.brideName} &amp; {CONFIG.groomName}</h3>
                    <p className="font-ta text-xs text-gold-pale mt-1">மணமக்களுக்கு வாழ்த்துக்கள்</p>
                  </div>
                  <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                    {pdfSelectedPhotos.map((p, idx) => (
                      <div key={p.id} className="flex items-center gap-3 p-2 rounded-xl bg-ivory border border-gold-antique/30">
                        <img src={p.thumbUrl || p.fullUrl} alt="" className="w-11 h-11 rounded-lg object-cover shrink-0" />
                        <p className="text-xs font-medium text-sandal truncate flex-1">{p.caption || formatStamp(p.timestamp)}</p>
                        <button type="button" onClick={() => movePdfPhoto(idx, -1)} className="p-1.5 text-kumkum"><ArrowUp className="w-4 h-4" /></button>
                        <button type="button" onClick={() => movePdfPhoto(idx, 1)} className="p-1.5 text-kumkum"><ArrowDown className="w-4 h-4" /></button>
                        <button type="button" onClick={() => togglePdfPhoto(p.id)} className="p-1.5 text-sandal-muted"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-3">
                    <button type="button" onClick={() => setPdfStep(2)} className="px-5 py-3 rounded-full border border-gold-antique/50 text-sm text-sandal-soft">← {t('common.back')}</button>
                    <button type="button" onClick={runBindPdf} className="flex-1 tap-target btn-royal py-3.5 rounded-full card-kumkum font-bold">{t('album.albumPdf.bindBtn')}</button>
                  </div>
                </div>
              )}

              {pdfStep === 4 && (
                <div className="text-center py-8 space-y-4">
                  {!pdfResult ? (
                    <>
                      <BookOpen className="w-14 h-14 text-kumkum mx-auto animate-bounce" />
                      <p className="font-display text-2xl text-kumkum">{t('album.albumPdf.binding', { pct: pdfProgress })}</p>
                      <div className="max-w-xs mx-auto h-2.5 rounded-full bg-ivory-warm overflow-hidden">
                        <div className="h-full bg-kumkum transition-all" style={{ width: `${pdfProgress}%` }} />
                      </div>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-14 h-14 text-gold-antique mx-auto" />
                      <h3 className="font-display text-3xl text-kumkum">{t('album.albumPdf.ready')}</h3>
                      <div className="flex flex-wrap justify-center gap-3">
                        <button type="button" onClick={() => triggerDownload(pdfResult.blob, pdfResult.filename)} className="tap-target px-6 py-3 rounded-full card-kumkum font-bold text-sm inline-flex items-center gap-2"><Download className="w-4 h-4" /> {t('album.albumPdf.downloadPdf')}</button>
                        <button type="button" onClick={() => shareBlobIfPossible(pdfResult.blob, pdfResult.filename, CONFIG.coupleAlbumTitle)} className="tap-target px-5 py-3 rounded-full card-royal text-kumkum font-semibold text-sm inline-flex items-center gap-2"><Share2 className="w-4 h-4" /> {t('common.share')}</button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

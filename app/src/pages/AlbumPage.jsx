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
import { fetchPublicPhotos, uploadMediaChunked, heartPhoto, verifyFamilyPin } from '../utils/api.js';
import { compressImageFile, isHeicFile } from '../utils/imageUtils.js';
import { buildWeddingAlbumPdf, triggerDownload, shareBlobIfPossible } from '../utils/canvasCards.js';
import { getGuestProfile, saveGuestProfile } from '../utils/storage.js';
import { ToranamBannerSVG } from '../components/art/RoyalSVGs.jsx';
import { sound } from '../utils/sound.js';
import { haptic } from '../utils/haptics.js';

export function AlbumPage({ initialUploadCaption = '', onClearInitialCaption, onToast }) {
  const { t, lang, fontForCanvas } = useI18n();
  const profile = getGuestProfile();

  const [photos, setPhotos] = useState([]);
  const [newPending, setNewPending] = useState([]);
  const [filterTag, setFilterTag] = useState('all');
  const [viewMode, setViewMode] = useState('garland'); // garland | book
  const [flippedId, setFlippedId] = useState(null);
  const [bookPage, setBookPage] = useState(0); // 0 = cover, 1..N = spreads
  const [viewerIdx, setViewerIdx] = useState(null);
  const [slideshow, setSlideshow] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);

  // Upload state
  const [uploadOpen, setUploadOpen] = useState(false);
  const [files, setFiles] = useState([]);
  const [upName, setUpName] = useState(profile.name || '');
  const [upCaption, setUpCaption] = useState('');
  const [upTag, setUpTag] = useState('candid');
  const [upDest, setUpDest] = useState('public'); // public | private
  const [uploading, setUploading] = useState(false);
  const [upProgress, setUpProgress] = useState(0);
  const [upDone, setUpDone] = useState(false);

  // Family PIN state
  const [pinModal, setPinModal] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [privatePhotos, setPrivatePhotos] = useState(null);

  // "PandV Wedding Album" 4-step PDF Builder
  const [pdfOpen, setPdfOpen] = useState(false);
  const [pdfStep, setPdfStep] = useState(1); // 1 | 2 | 3 | 4
  const [pdfSelectedIds, setPdfSelectedIds] = useState([]);
  const [pdfStyle, setPdfStyle] = useState('classic'); // classic | editorial | scrapbook
  const [pdfFormat, setPdfFormat] = useState('square'); // square | a4
  const [pdfProgress, setPdfProgress] = useState(0);
  const [pdfResult, setPdfResult] = useState(null);

  const countRef = useRef(0);

  // Open upload automatically if navigated from Photo Bingo
  useEffect(() => {
    if (initialUploadCaption) {
      setUpCaption(initialUploadCaption);
      setUploadOpen(true);
      onClearInitialCaption?.();
    }
  }, [initialUploadCaption, onClearInitialCaption]);

  // Initial load + 20-second live polling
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
          if (latest.length > countRef.current) {
            setNewPending(latest);
          }
        })
        .catch(() => {});
    }, 20000);
    return () => clearInterval(interval);
  }, []);

  // Slideshow auto-advance
  useEffect(() => {
    if (!slideshow || photos.length === 0) return;
    const id = setInterval(() => {
      setSlideIdx((i) => (i + 1) % photos.length);
    }, 5200);
    return () => clearInterval(id);
  }, [slideshow, photos.length]);

  const filteredPhotos = useMemo(() => {
    if (filterTag === 'all') return photos;
    return photos.filter((p) => (p.eventTag || 'candid') === filterTag);
  }, [photos, filterTag]);

  // Group into spreads of 2 for the embossed Family Album Book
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
          onProgress: (p) => {
            const overall = Math.round(((i + p / 100) / files.length) * 100);
            setUpProgress(overall);
          },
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
    sound.playChime(1.25);
    setPhotos((prev) =>
      prev.map((p) => (p.id === photo.id ? { ...p, hearts: (p.hearts || 0) + 1 } : p))
    );
    await heartPhoto(photo.id).catch(() => {});
  };

  const handleUnlockPin = async (e) => {
    e.preventDefault();
    setPinError('');
    const res = await verifyFamilyPin(pinInput);
    if (!res.ok) {
      setPinError(res.error || t('album.wrongPin'));
      return;
    }
    setPrivatePhotos(res.photos || []);
    setPinModal(false);
    setPinInput('');
    sound.playChime(1.1);
  };

  // PDF Builder helpers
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
      haptic([18, 30, 18]);
    } catch {
      onToast?.('Could not bind PDF — please try fewer photos.');
      setPdfStep(3);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-20 pb-28">
      <div className="text-center mb-6">
        <p className="text-[11px] uppercase tracking-[0.26em] text-gold-bright/85">{CONFIG.brideName} &amp; {CONFIG.groomName}</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-gold-shimmer mt-1">{t('album.title')}</h1>
        <p className="text-sm text-alabaster/75 mt-1">{t('album.subtitle')}</p>
      </div>

      {/* HUGE PRIMARY UPLOAD BUTTON */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-6">
        <button
          type="button"
          onClick={() => {
            setUpDone(false);
            setUploadOpen(true);
          }}
          className="w-full sm:w-auto tap-target btn-royal px-8 py-4 rounded-full bg-gradient-to-r from-gold-antique via-gold-bright to-gold-antique text-emerald-deep font-bold text-base shadow-gold-lg inline-flex items-center justify-center gap-2.5"
        >
          <Camera className="w-5 h-5" />
          <span>{t('album.addPhotos')}</span>
        </button>

        {/* "PandV Wedding Album" PDF Builder button */}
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
          className="w-full sm:w-auto tap-target btn-royal px-6 py-4 rounded-full bg-gradient-to-r from-kumkum to-kumkum-rose text-alabaster font-semibold text-sm shadow-gold inline-flex items-center justify-center gap-2"
        >
          <FileDown className="w-4 h-4" />
          <span>{t('album.makePdf')}</span>
        </button>
      </div>

      {/* New Memories Live Poll Pill */}
      {newPending.length > photos.length && (
        <div className="text-center mb-4">
          <button
            type="button"
            onClick={() => {
              setPhotos(newPending);
              countRef.current = newPending.length;
              setNewPending([]);
            }}
            className="tap-target px-5 py-2 rounded-full bg-turmeric text-emerald-deep text-xs font-bold shadow-gold inline-flex items-center gap-2 animate-pulse"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{t('album.newMemories', { count: newPending.length - photos.length })}</span>
          </button>
        </div>
      )}

      {/* Controls: View toggle + Slideshow + Download All + Family PIN */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-5">
        <button
          type="button"
          onClick={() => setViewMode('garland')}
          className={`tap-target px-4 py-2 rounded-full text-xs font-semibold border flex items-center gap-1.5 ${
            viewMode === 'garland' ? 'bg-gold-antique text-emerald-deep border-gold-bright' : 'glass-royal text-alabaster border-gold-antique/30'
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
          className={`tap-target px-4 py-2 rounded-full text-xs font-semibold border flex items-center gap-1.5 ${
            viewMode === 'book' ? 'bg-gold-antique text-emerald-deep border-gold-bright' : 'glass-royal text-alabaster border-gold-antique/30'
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
          className="tap-target px-4 py-2 rounded-full text-xs font-semibold glass-royal border-gold-antique/30 text-gold-pale flex items-center gap-1.5 hover:border-gold-bright"
        >
          <Play className="w-3.5 h-3.5" />
          <span>{t('album.slideshow')}</span>
        </button>
        {ENV.publicAlbumFolderUrl && (
          <a
            href={ENV.publicAlbumFolderUrl}
            target="_blank"
            rel="noreferrer"
            className="tap-target px-4 py-2 rounded-full text-xs font-semibold glass-royal border-gold-antique/30 text-gold-pale inline-flex items-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>{t('album.downloadAll')}</span>
          </a>
        )}
        <button
          type="button"
          onClick={() => setPinModal(true)}
          className="tap-target px-4 py-2 rounded-full text-xs font-medium text-alabaster/75 border border-gold-antique/25 hover:text-gold-bright inline-flex items-center gap-1.5"
        >
          <Lock className="w-3.5 h-3.5" />
          <span>{t('album.familyAccess')}</span>
        </button>
      </div>

      {/* Event Filter Chips */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6 justify-start sm:justify-center">
        {CONFIG.eventTags.map((tag) => (
          <button
            key={tag.id}
            type="button"
            onClick={() => {
              setFilterTag(tag.id);
              setBookPage(0);
            }}
            className={`shrink-0 px-4 py-2 rounded-full text-xs font-medium border transition-all ${
              filterTag === tag.id
                ? 'bg-emerald-soft border-gold-bright text-gold-pale'
                : 'bg-emerald-deep/70 border-gold-antique/25 text-alabaster/80'
            }`}
          >
            {t(tag.key)}
          </button>
        ))}
      </div>

      {/* Empty State */}
      {filteredPhotos.length === 0 ? (
        <div className="glass-royal rounded-3xl p-12 text-center">
          <Camera className="w-12 h-12 text-gold-antique/70 mx-auto mb-3" />
          <p className="font-display text-2xl text-gold-pale">{t('album.emptyState')}</p>
        </div>
      ) : viewMode === 'garland' ? (
        /* STYLE A: POLAROID GARLAND on swaying jasmine & mango-leaf string */
        <div className="relative rounded-3xl bg-emerald-deep/55 border border-gold-antique/25 overflow-hidden px-3 sm:px-6 pb-10">
          <ToranamBannerSVG className="w-full h-11 opacity-90 -mx-3" />
          <p className="text-center text-[11px] uppercase tracking-[0.2em] text-gold-pale/60 mb-6 mt-2">
            {t('album.tapToFlip')}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredPhotos.map((p, idx) => {
              const isFlipped = flippedId === p.id;
              const rot = [-2.5, 1.8, -1.2, 2.2, -1.9, 1.4][idx % 6];
              return (
                <div key={p.id} className="flip-scene flex flex-col items-center">
                  {/* Tiny brass clip */}
                  <div className="w-5 h-6 rounded-t-sm bg-gradient-to-b from-gold-bright to-gold-muted -mb-2 z-20 shadow" />
                  <div
                    onClick={() => {
                      haptic(8);
                      setFlippedId(isFlipped ? null : p.id);
                    }}
                    style={{ transform: isFlipped ? 'rotateY(180deg)' : `rotate(${rot}deg)` }}
                    className={`flip-card w-full max-w-[290px] cursor-pointer ${isFlipped ? 'is-flipped' : ''}`}
                  >
                    {/* Front Polaroid */}
                    <div className="flip-face bg-alabaster p-3 pb-5 rounded-sm shadow-[0_14px_30px_rgba(0,0,0,0.4)]">
                      <div className="aspect-[4/3] overflow-hidden bg-emerald-deep rounded-[2px]">
                        <img
                          src={p.thumbUrl || p.fullUrl}
                          alt={p.caption || `Shared by ${p.name}`}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <p className="font-hand text-xl text-emerald-deep text-center mt-2.5 truncate">
                        {p.caption || `By ${p.name}`}
                      </p>
                    </div>

                    {/* Back Info Face */}
                    <div className="flip-face flip-face-back absolute inset-0 bg-alabaster-warm p-5 rounded-sm shadow-temple flex flex-col items-center justify-center text-center text-emerald-deep border-2 border-gold-antique/60">
                      <span className="text-[10px] uppercase tracking-[0.2em] px-2.5 py-0.5 rounded-full bg-kumkum/10 text-kumkum font-semibold mb-2">
                        {p.eventTag || 'candid'}
                      </span>
                      <p className="font-hand text-2xl leading-snug mb-2">“{p.caption || 'Sweet wedding memory'}”</p>
                      <p className="text-xs font-semibold text-emerald-mid">— {p.name || 'Guest'}</p>
                      <div className="flex items-center gap-3 mt-4">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleHeart(p);
                          }}
                          className="tap-target px-3.5 py-1.5 rounded-full bg-kumkum text-white text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <Heart className="w-3.5 h-3.5 fill-white" />
                          <span>{p.hearts || 0}</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setViewerIdx(idx);
                          }}
                          className="tap-target px-3.5 py-1.5 rounded-full bg-emerald-temple text-gold-pale text-xs font-semibold"
                        >
                          Full view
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
        /* STYLE B: EMBOSSED FAMILY ALBUM BOOK (page-flip chapters) */
        <div className="book-spread max-w-2xl mx-auto">
          <AnimatePresence mode="wait">
            {bookPage === 0 ? (
              <motion.div
                key="cover"
                initial={{ opacity: 0, rotateY: -20 }}
                animate={{ opacity: 1, rotateY: 0 }}
                exit={{ opacity: 0, rotateY: 20 }}
                transition={{ duration: 0.45 }}
                onClick={() => setBookPage(1)}
                className="cursor-pointer rounded-r-3xl rounded-l-md bg-gradient-to-br from-[#0F2A22] via-[#183B30] to-[#0B1D17] border-l-[14px] border-[#5E1428] border-y-2 border-r-2 border-gold-antique p-10 sm:p-16 text-center shadow-temple"
              >
                <p className="text-[11px] uppercase tracking-[0.3em] text-gold-bright/80 mb-3">Family Keepsake Book</p>
                <h2 className="font-display text-4xl sm:text-5xl font-bold text-gold-shimmer">
                  {CONFIG.brideName} &amp; {CONFIG.groomName}
                </h2>
                <p className="font-ta text-base text-gold-pale/90 mt-3">மணமக்களுக்கு வாழ்த்துக்கள்</p>
                <p className="text-xs text-alabaster/70 mt-6">{CONFIG.venueCity} • {CONFIG.weddingDateDisplay}</p>
                <span className="inline-block mt-8 px-5 py-2 rounded-full border border-gold-antique/55 text-xs text-gold-pale">
                  Tap to open book →
                </span>
              </motion.div>
            ) : (
              <motion.div
                key={`spread-${bookPage}`}
                initial={{ opacity: 0, rotateY: 18 }}
                animate={{ opacity: 1, rotateY: 0 }}
                exit={{ opacity: 0, rotateY: -18 }}
                transition={{ duration: 0.4 }}
                className="book-page-shadow rounded-2xl bg-alabaster text-emerald-deep p-5 sm:p-8 border-2 border-gold-antique/50"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {(bookSpreads[bookPage - 1] || []).map((p, idx) => (
                    <div key={p.id} className="relative p-2 bg-alabaster-warm border border-gold-antique/40 rounded-sm">
                      {/* Gold photo corners */}
                      <span className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-gold-antique" />
                      <span className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-gold-antique" />
                      <span className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-gold-antique" />
                      <span className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-gold-antique" />
                      <img
                        src={p.thumbUrl || p.fullUrl}
                        alt={p.caption || p.name}
                        onClick={() => setViewerIdx((bookPage - 1) * 2 + idx)}
                        className="w-full aspect-[4/3] object-cover cursor-pointer"
                      />
                      <p className="font-hand text-xl text-center mt-2 text-emerald-deep">{p.caption || `Shared by ${p.name}`}</p>
                      <p className="text-[11px] text-center text-kumkum uppercase tracking-wider">{p.eventTag} • {p.name}</p>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between mt-6 pt-4 border-t border-gold-antique/25 text-xs">
                  <button
                    type="button"
                    onClick={() => setBookPage((b) => Math.max(0, b - 1))}
                    className="tap-target px-4 py-2 rounded-full bg-emerald-temple text-gold-pale font-semibold"
                  >
                    ← {t('album.prevPage')}
                  </button>
                  <span className="text-emerald-deep/70 font-medium">
                    {bookPage} / {bookSpreads.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setBookPage((b) => Math.min(bookSpreads.length, b + 1))}
                    disabled={bookPage >= bookSpreads.length}
                    className="tap-target px-4 py-2 rounded-full bg-emerald-temple text-gold-pale font-semibold disabled:opacity-40"
                  >
                    {t('album.nextPage')} →
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* PRIVATE FAMILY PHOTOS VIEW (after PIN unlock) */}
      {privatePhotos && (
        <section className="mt-10 glass-royal rounded-3xl p-6 border-kumkum-rose/60">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-2xl text-gold-pale">{t('album.privateTitle')}</h3>
            <button type="button" onClick={() => setPrivatePhotos(null)} className="text-xs text-alabaster/70 underline">
              {t('common.close')}
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {privatePhotos.map((p) => (
              <img key={p.id} src={p.thumbUrl} alt={p.caption} className="w-full aspect-square object-cover rounded-xl" />
            ))}
          </div>
        </section>
      )}

      {/* UPLOAD MODAL */}
      <AnimatePresence>
        {uploadOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !uploading && setUploadOpen(false)}
            className="fixed inset-0 z-[125] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-3 sm:p-4"
          >
            <motion.form
              onSubmit={handleUploadSubmit}
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 30, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md glass-royal rounded-3xl p-5 sm:p-6 max-h-[92dvh] overflow-y-auto space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold text-gold-pale">{t('album.uploadTitle')}</h2>
                <button type="button" onClick={() => setUploadOpen(false)} className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center text-alabaster">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {upDone ? (
                <div className="py-8 text-center space-y-3">
                  <Sparkles className="w-12 h-12 text-gold-bright mx-auto" />
                  <p className="font-display text-2xl text-gold-pale">{t('album.uploadDone')}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setUpDone(false);
                      setUploadOpen(false);
                    }}
                    className="tap-target px-6 py-2.5 rounded-full bg-gold-antique text-emerald-deep font-semibold text-sm"
                  >
                    {t('common.close')}
                  </button>
                </div>
              ) : (
                <>
                  <label className="block cursor-pointer rounded-2xl border-2 border-dashed border-gold-antique/55 bg-emerald-deep/65 p-6 text-center hover:border-gold-bright">
                    <Camera className="w-8 h-8 text-gold-bright mx-auto mb-2" />
                    <span className="text-sm font-semibold text-gold-pale block">
                      {files.length ? `${files.length} file(s) selected` : t('album.addPhotos')}
                    </span>
                    <span className="text-[11px] text-alabaster/60 block mt-1">{t('album.videoCap')}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*,video/*"
                      onChange={(e) => setFiles(Array.from(e.target.files || []))}
                      className="hidden"
                    />
                  </label>

                  <input
                    required
                    type="text"
                    value={upName}
                    onChange={(e) => setUpName(e.target.value)}
                    placeholder={t('album.yourName')}
                    className="w-full rounded-2xl bg-emerald-deep/85 border border-gold-antique/35 px-4 py-3 text-sm text-alabaster outline-none"
                  />

                  <input
                    type="text"
                    value={upCaption}
                    onChange={(e) => setUpCaption(e.target.value)}
                    placeholder={t('album.caption')}
                    className="w-full rounded-2xl bg-emerald-deep/85 border border-gold-antique/35 px-4 py-3 text-sm text-alabaster outline-none"
                  />

                  {/* Tappable fun caption chips */}
                  <div className="flex flex-wrap gap-1.5">
                    {CONFIG.captionChipKeys.map((ck) => (
                      <button
                        key={ck}
                        type="button"
                        onClick={() => setUpCaption(t(ck))}
                        className="text-[11px] px-2.5 py-1.5 rounded-full bg-emerald-mid border border-gold-antique/30 text-gold-pale hover:border-gold-bright"
                      >
                        {t(ck)}
                      </button>
                    ))}
                  </div>

                  {/* Event tag */}
                  <div className="flex flex-wrap gap-1.5">
                    {CONFIG.eventTags.filter((x) => x.id !== 'all').map((tag) => (
                      <button
                        key={tag.id}
                        type="button"
                        onClick={() => setUpTag(tag.id)}
                        className={`text-xs px-3 py-1.5 rounded-full border ${
                          upTag === tag.id ? 'bg-gold-antique text-emerald-deep border-gold-bright font-semibold' : 'bg-emerald-deep/70 text-alabaster/80 border-gold-antique/25'
                        }`}
                      >
                        {t(tag.key)}
                      </button>
                    ))}
                  </div>

                  {/* Two Destinations: Public vs Private Family Drop */}
                  <div className="grid grid-cols-1 gap-2">
                    <button
                      type="button"
                      onClick={() => setUpDest('public')}
                      className={`p-3 rounded-2xl border text-left transition-all ${
                        upDest === 'public' ? 'bg-emerald-soft border-gold-bright' : 'bg-emerald-deep/60 border-gold-antique/25'
                      }`}
                    >
                      <p className="text-sm font-semibold text-gold-pale">{t('album.destPublic')}</p>
                      <p className="text-[11px] text-alabaster/70">{t('album.destPublicDesc')}</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setUpDest('private')}
                      className={`p-3 rounded-2xl border text-left transition-all ${
                        upDest === 'private' ? 'bg-kumkum/65 border-gold-bright' : 'bg-emerald-deep/60 border-gold-antique/25'
                      }`}
                    >
                      <p className="text-sm font-semibold text-gold-pale flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5" />
                        <span>{t('album.destPrivate')}</span>
                      </p>
                      <p className="text-[11px] text-alabaster/75">{t('album.destPrivateDesc')}</p>
                    </button>
                  </div>

                  {uploading && (
                    <div className="space-y-1">
                      <p className="text-xs text-gold-pale text-center">{t('album.uploading')} {upProgress}%</p>
                      <div className="h-2 rounded-full bg-emerald-deep overflow-hidden">
                        <div className="h-full bg-gold-bright transition-all" style={{ width: `${upProgress}%` }} />
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={uploading || !files.length}
                    className="w-full tap-target btn-royal py-3.5 rounded-full bg-gradient-to-r from-gold-antique via-gold-bright to-gold-antique text-emerald-deep font-bold shadow-gold disabled:opacity-50"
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
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[140] bg-black/95 flex flex-col items-center justify-center p-4"
          >
            <button type="button" onClick={() => setViewerIdx(null)} className="fixed top-4 right-4 w-11 h-11 rounded-full bg-white/10 text-white flex items-center justify-center">
              <X className="w-5 h-5" />
            </button>
            <img
              src={filteredPhotos[viewerIdx].fullUrl || filteredPhotos[viewerIdx].thumbUrl}
              alt={filteredPhotos[viewerIdx].caption}
              className="max-h-[72dvh] max-w-[94vw] object-contain rounded-xl shadow-2xl"
            />
            <p className="font-hand text-2xl text-gold-pale mt-3 text-center">
              {filteredPhotos[viewerIdx].caption} — {filteredPhotos[viewerIdx].name}
            </p>
            <div className="flex items-center gap-4 mt-4">
              <button
                type="button"
                onClick={() => setViewerIdx((i) => (i - 1 + filteredPhotos.length) % filteredPhotos.length)}
                className="w-11 h-11 rounded-full bg-white/10 text-white flex items-center justify-center"
              >
                <ChevronLeft />
              </button>
              <button
                type="button"
                onClick={() => handleHeart(filteredPhotos[viewerIdx])}
                className="px-4 py-2 rounded-full bg-kumkum text-white text-sm font-semibold inline-flex items-center gap-1.5"
              >
                <Heart className="w-4 h-4 fill-white" />
                <span>{filteredPhotos[viewerIdx].hearts || 0}</span>
              </button>
              <button
                type="button"
                onClick={() => triggerDownload(filteredPhotos[viewerIdx].fullUrl || filteredPhotos[viewerIdx].thumbUrl, `wedding-memory-${viewerIdx + 1}.jpg`)}
                className="w-11 h-11 rounded-full bg-gold-antique text-emerald-deep flex items-center justify-center"
              >
                <Download className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setViewerIdx((i) => (i + 1) % filteredPhotos.length)}
                className="w-11 h-11 rounded-full bg-white/10 text-white flex items-center justify-center"
              >
                <ChevronRight />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FULL-SCREEN PROJECTOR SLIDESHOW MODE (Ken Burns) */}
      <AnimatePresence>
        {slideshow && photos[slideIdx] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[150] bg-emerald-deep flex flex-col items-center justify-center overflow-hidden"
          >
            <img
              key={photos[slideIdx].id}
              src={photos[slideIdx].fullUrl || photos[slideIdx].thumbUrl}
              alt=""
              className="w-full h-full object-contain animate-ken-burns opacity-95"
            />
            <div className="fixed bottom-8 inset-x-0 text-center px-6">
              <div className="inline-block px-6 py-3 rounded-full glass-royal border-gold-antique/50">
                <p className="font-hand text-2xl text-gold-pale">{photos[slideIdx].caption}</p>
                <p className="text-xs text-alabaster/70">— {photos[slideIdx].name}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSlideshow(false)}
              className="fixed top-5 right-5 px-4 py-2 rounded-full glass-royal text-xs text-gold-pale"
            >
              {t('album.exitSlideshow')} ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FAMILY ACCESS 4-DIGIT PIN MODAL */}
      <AnimatePresence>
        {pinModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPinModal(false)}
            className="fixed inset-0 z-[130] bg-black/75 flex items-center justify-center p-4"
          >
            <motion.form
              onSubmit={handleUnlockPin}
              initial={{ scale: 0.92 }}
              animate={{ scale: 1 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xs glass-royal rounded-3xl p-6 text-center space-y-4"
            >
              <Lock className="w-8 h-8 text-gold-bright mx-auto" />
              <h3 className="font-display text-2xl text-gold-pale">{t('album.enterPin')}</h3>
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="••••"
                className="w-full text-center tracking-[0.4em] text-2xl rounded-2xl bg-emerald-deep border border-gold-antique/45 py-3 text-gold-bright outline-none"
              />
              {pinError && <p className="text-xs text-kumkum-blush">{pinError}</p>}
              <button type="submit" className="w-full tap-target py-3 rounded-full bg-gold-antique text-emerald-deep font-bold text-sm">
                {t('album.unlock')}
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* "PandV WEDDING ALBUM" 4-STEP PDF BUILDER MODAL */}
      <AnimatePresence>
        {pdfOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[135] bg-emerald-deep/95 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          >
            <div className="w-full max-w-2xl glass-royal rounded-3xl p-5 sm:p-7 max-h-[92dvh] overflow-y-auto space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-3xl font-bold text-gold-shimmer">{t('album.albumPdf.title')}</h2>
                  <p className="text-xs text-alabaster/70">{t('album.albumPdf.subtitle')}</p>
                </div>
                <button type="button" onClick={() => setPdfOpen(false)} className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center text-alabaster">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* 4-Step Progress Bar */}
              <div className="grid grid-cols-4 gap-1.5 text-[10px] sm:text-xs font-semibold">
                {[
                  t('album.albumPdf.step1'),
                  t('album.albumPdf.step2'),
                  t('album.albumPdf.step3'),
                  t('album.albumPdf.step4'),
                ].map((label, i) => (
                  <div
                    key={label}
                    className={`rounded-full py-1.5 px-2 text-center truncate ${
                      pdfStep >= i + 1 ? 'bg-gold-antique text-emerald-deep' : 'bg-emerald-deep text-alabaster/50'
                    }`}
                  >
                    {i + 1}. {label}
                  </div>
                ))}
              </div>

              {/* STEP 1: PICK PHOTOS */}
              {pdfStep === 1 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="text-sm text-gold-pale font-semibold">
                      {t('album.albumPdf.chosenCount', { count: pdfSelectedIds.length, max: 30 })}
                    </span>
                    <div className="flex gap-2">
                      <button type="button" onClick={autoPickPdf} className="px-3 py-1.5 rounded-full bg-kumkum text-white text-xs font-semibold">
                        ✨ {t('album.albumPdf.autoPick')}
                      </button>
                      <button type="button" onClick={() => setPdfSelectedIds([])} className="px-3 py-1.5 rounded-full border border-gold-antique/35 text-xs text-alabaster/75">
                        {t('album.albumPdf.clearPick')}
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 max-h-[340px] overflow-y-auto pr-1">
                    {photos.map((p) => {
                      const picked = pdfSelectedIds.includes(p.id);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => togglePdfPhoto(p.id)}
                          className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                            picked ? 'border-gold-bright scale-[0.97]' : 'border-transparent opacity-75'
                          }`}
                        >
                          <img src={p.thumbUrl || p.fullUrl} alt="" className="w-full h-full object-cover" />
                          {picked && (
                            <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-gold-bright text-emerald-deep flex items-center justify-center shadow">
                              <Check className="w-3.5 h-3.5" strokeWidth={3} />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    disabled={!pdfSelectedIds.length}
                    onClick={() => setPdfStep(2)}
                    className="w-full tap-target py-3.5 rounded-full bg-gold-antique text-emerald-deep font-bold disabled:opacity-40"
                  >
                    {t('common.next')} →
                  </button>
                </div>
              )}

              {/* STEP 2: STYLE & FORMAT */}
              {pdfStep === 2 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      { id: 'classic', title: t('album.albumPdf.styleClassic'), desc: t('album.albumPdf.styleClassicDesc'), swatch: 'bg-[#FBF8F3] border-gold-antique' },
                      { id: 'editorial', title: t('album.albumPdf.styleEditorial'), desc: t('album.albumPdf.styleEditorialDesc'), swatch: 'bg-white border-neutral-400' },
                      { id: 'scrapbook', title: t('album.albumPdf.styleScrapbook'), desc: t('album.albumPdf.styleScrapbookDesc'), swatch: 'bg-[#EFE5D1] border-[#8B5E34]' },
                    ].map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setPdfStyle(st.id)}
                        className={`rounded-2xl p-4 text-left border-2 transition-all ${
                          pdfStyle === st.id ? 'bg-emerald-soft border-gold-bright shadow-gold' : 'bg-emerald-deep/65 border-gold-antique/25'
                        }`}
                      >
                        <div className={`w-full h-14 rounded-lg border-2 mb-3 ${st.swatch}`} />
                        <p className="font-display text-lg font-bold text-gold-pale">{st.title}</p>
                        <p className="text-[11px] text-alabaster/75 mt-1">{st.desc}</p>
                      </button>
                    ))}
                  </div>
                  <div>
                    <p className="text-xs text-gold-pale mb-2">{t('album.albumPdf.pageFormat')}</p>
                    <div className="flex gap-2">
                      {['square', 'a4'].map((fmt) => (
                        <button
                          key={fmt}
                          type="button"
                          onClick={() => setPdfFormat(fmt)}
                          className={`px-4 py-2 rounded-full text-xs font-semibold border ${
                            pdfFormat === fmt ? 'bg-gold-antique text-emerald-deep border-gold-bright' : 'bg-emerald-deep text-alabaster border-gold-antique/30'
                          }`}
                        >
                          {fmt === 'square' ? t('album.albumPdf.square') : t('album.albumPdf.a4')}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button type="button" onClick={() => setPdfStep(1)} className="px-5 py-3 rounded-full border border-gold-antique/35 text-sm text-gold-pale">
                      ← {t('common.back')}
                    </button>
                    <button type="button" onClick={() => setPdfStep(3)} className="flex-1 tap-target py-3 rounded-full bg-gold-antique text-emerald-deep font-bold">
                      {t('common.next')} →
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: PREVIEW & REORDER */}
              {pdfStep === 3 && (
                <div className="space-y-4">
                  <div className="rounded-2xl bg-gradient-to-br from-emerald-deep to-[#081510] border-2 border-gold-antique p-5 text-center">
                    <p className="text-[10px] uppercase tracking-[0.25em] text-gold-bright">Embossed Cover Preview</p>
                    <h3 className="font-display text-3xl text-gold-shimmer mt-1">{CONFIG.brideName} &amp; {CONFIG.groomName}</h3>
                    <p className="font-ta text-xs text-gold-pale/80 mt-1">மணமக்களுக்கு வாழ்த்துக்கள்</p>
                    <p className="text-[11px] text-alabaster/70 mt-2">{t('album.albumPdf.compiledBy', { name: profile.name || 'Guest' })}</p>
                  </div>

                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {pdfSelectedPhotos.map((p, idx) => (
                      <div key={p.id} className="flex items-center gap-3 p-2 rounded-xl bg-emerald-deep/75 border border-gold-antique/20">
                        <img src={p.thumbUrl || p.fullUrl} alt="" className="w-12 h-12 rounded-lg object-cover shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-alabaster truncate">{p.caption || 'Sweet memory'}</p>
                          <p className="text-[10px] text-gold-pale/70">{p.eventTag} • {p.name}</p>
                        </div>
                        <button type="button" onClick={() => movePdfPhoto(idx, -1)} aria-label={t('album.albumPdf.moveUp')} className="p-1.5 text-gold-pale"><ArrowUp className="w-4 h-4" /></button>
                        <button type="button" onClick={() => movePdfPhoto(idx, 1)} aria-label={t('album.albumPdf.moveDown')} className="p-1.5 text-gold-pale"><ArrowDown className="w-4 h-4" /></button>
                        <button type="button" onClick={() => togglePdfPhoto(p.id)} aria-label={t('album.albumPdf.remove')} className="p-1.5 text-kumkum-blush"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-3">
                    <button type="button" onClick={() => setPdfStep(2)} className="px-5 py-3 rounded-full border border-gold-antique/35 text-sm text-gold-pale">
                      ← {t('common.back')}
                    </button>
                    <button type="button" onClick={runBindPdf} className="flex-1 tap-target btn-royal py-3.5 rounded-full bg-gradient-to-r from-gold-antique via-gold-bright to-gold-antique text-emerald-deep font-bold shadow-gold">
                      ✨ {t('album.albumPdf.bindBtn')}
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 4: BINDING & DOWNLOAD */}
              {pdfStep === 4 && (
                <div className="text-center py-8 space-y-4">
                  {!pdfResult ? (
                    <>
                      <BookOpen className="w-14 h-14 text-gold-bright mx-auto animate-bounce" />
                      <p className="font-display text-2xl text-gold-pale">{t('album.albumPdf.binding', { pct: pdfProgress })}</p>
                      <div className="max-w-xs mx-auto h-2.5 rounded-full bg-emerald-deep overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-gold-muted to-gold-bright transition-all duration-300" style={{ width: `${pdfProgress}%` }} />
                      </div>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-14 h-14 text-gold-bright mx-auto" />
                      <h3 className="font-display text-3xl text-gold-pale">{t('album.albumPdf.ready')}</h3>
                      <p className="text-xs text-alabaster/70">{pdfResult.filename}</p>
                      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => triggerDownload(pdfResult.blob, pdfResult.filename)}
                          className="tap-target btn-royal px-6 py-3 rounded-full bg-gold-antique text-emerald-deep font-bold text-sm inline-flex items-center gap-2 shadow-gold"
                        >
                          <Download className="w-4 h-4" />
                          <span>{t('album.albumPdf.downloadPdf')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => shareBlobIfPossible(pdfResult.blob, pdfResult.filename, CONFIG.coupleAlbumTitle)}
                          className="tap-target px-5 py-3 rounded-full border border-gold-antique/50 text-gold-pale font-semibold text-sm inline-flex items-center gap-2"
                        >
                          <Share2 className="w-4 h-4" />
                          <span>{t('common.share')}</span>
                        </button>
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

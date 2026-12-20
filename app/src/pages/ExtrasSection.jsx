import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Grid3x3, Heart, CheckCircle2, Camera, RotateCcw } from 'lucide-react';
import { CONFIG, isThankYouActive } from '../config.js';
import { useI18n } from '../i18n/index.jsx';
import { fetchTriviaLeaderboard, submitTriviaScore, submitFeedback } from '../utils/api.js';
import { getGuestProfile, getStored, setStored } from '../utils/storage.js';
import { sound } from '../utils/sound.js';
import { haptic } from '../utils/haptics.js';

export function ExtrasSection({ onOpenAlbumUpload, onToast }) {
  const { t } = useI18n();
  const thankYou = isThankYouActive();
  const [subTab, setSubTab] = useState('trivia'); // trivia | bingo | feedback

  // Trivia state
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [selected, setSelected] = useState(null);
  const [board, setBoard] = useState([]);

  // Bingo state
  const [bingoDone, setBingoDone] = useState(() => getStored('wedding_bingo_done', []));

  // Feedback state
  const [rating, setRating] = useState(5);
  const [moment, setMoment] = useState('');
  const [fbSent, setFbSent] = useState(false);

  useEffect(() => {
    fetchTriviaLeaderboard().then(setBoard).catch(() => {});
  }, [done]);

  const currentQ = CONFIG.trivia[qIdx];

  const handleAnswer = async (idx) => {
    if (selected !== null) return;
    setSelected(idx);
    const correct = idx === currentQ.answer;
    haptic(correct ? 14 : [12, 20, 12]);
    if (correct) sound.playChime(1.15);
    const nextScore = score + (correct ? 1 : 0);
    setScore(nextScore);

    setTimeout(async () => {
      if (qIdx + 1 < CONFIG.trivia.length) {
        setQIdx((q) => q + 1);
        setSelected(null);
      } else {
        setDone(true);
        const profile = getGuestProfile();
        await submitTriviaScore({
          name: profile.name || 'Guest',
          score: nextScore,
          total: CONFIG.trivia.length,
          team: profile.team || 'bride',
        });
        fetchTriviaLeaderboard().then(setBoard).catch(() => {});
      }
    }, 650);
  };

  const resetTrivia = () => {
    setQIdx(0);
    setScore(0);
    setDone(false);
    setSelected(null);
  };

  const handleBingoTap = (idx, label) => {
    haptic(10);
    const updated = bingoDone.includes(idx) ? bingoDone : [...bingoDone, idx];
    setBingoDone(updated);
    setStored('wedding_bingo_done', updated);
    onToast?.(`${t('extras.bingoDone')} "${label}"`);
    onOpenAlbumUpload?.(label);
  };

  const handleFeedback = async (e) => {
    e.preventDefault();
    const profile = getGuestProfile();
    await submitFeedback({ name: profile.name || 'Guest', rating, moment });
    setFbSent(true);
    sound.playChime(1.0);
    onToast?.(t('extras.feedbackThanks'));
  };

  const emojis = ['🥹', '😊', '🥰', '🤩', '👑'];

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <div className="text-center mb-6">
        <p className="text-[11px] uppercase tracking-[0.26em] text-gold-bright/85">{t('extras.eyebrow')}</p>
        <h2 className="font-display text-3xl sm:text-4xl font-semibold text-alabaster mt-1">
          {t('extras.title')}
        </h2>
      </div>

      {/* Sub-tabs */}
      <div className="flex items-center justify-center gap-2 mb-6 flex-wrap">
        <button
          type="button"
          onClick={() => setSubTab('trivia')}
          className={`tap-target px-4 py-2 rounded-full text-sm font-medium border flex items-center gap-2 transition-all ${
            subTab === 'trivia'
              ? 'bg-gold-antique text-emerald-deep border-gold-bright shadow-gold'
              : 'glass-royal text-alabaster border-gold-antique/30'
          }`}
        >
          <Trophy className="w-4 h-4" />
          <span>{t('extras.triviaTab')}</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('bingo')}
          className={`tap-target px-4 py-2 rounded-full text-sm font-medium border flex items-center gap-2 transition-all ${
            subTab === 'bingo'
              ? 'bg-gold-antique text-emerald-deep border-gold-bright shadow-gold'
              : 'glass-royal text-alabaster border-gold-antique/30'
          }`}
        >
          <Grid3x3 className="w-4 h-4" />
          <span>{t('extras.bingoTab')}</span>
        </button>
        {(thankYou || subTab === 'feedback') && (
          <button
            type="button"
            onClick={() => setSubTab('feedback')}
            className={`tap-target px-4 py-2 rounded-full text-sm font-medium border flex items-center gap-2 transition-all ${
              subTab === 'feedback'
                ? 'bg-gold-antique text-emerald-deep border-gold-bright shadow-gold'
                : 'glass-royal text-alabaster border-gold-antique/30'
            }`}
          >
            <Heart className="w-4 h-4" />
            <span>{t('extras.feedbackTab')}</span>
          </button>
        )}
      </div>

      {/* TRIVIA */}
      {subTab === 'trivia' && (
        <div className="glass-royal rounded-3xl p-5 sm:p-7">
          {!done ? (
            <div>
              <div className="flex items-center justify-between text-xs text-gold-pale/80 mb-3">
                <span>Q {qIdx + 1} / {CONFIG.trivia.length}</span>
                <span>Score: {score}</span>
              </div>
              <div className="h-1.5 w-full bg-emerald-deep rounded-full overflow-hidden mb-5">
                <div
                  className="h-full bg-gradient-to-r from-gold-muted to-gold-bright transition-all duration-300"
                  style={{ width: `${((qIdx + 1) / CONFIG.trivia.length) * 100}%` }}
                />
              </div>
              <h3 className="font-display text-2xl sm:text-3xl text-alabaster mb-5 leading-snug">
                {t(currentQ.qKey)}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentQ.opts.map((optKey, idx) => {
                  const isPicked = selected === idx;
                  const isRight = idx === currentQ.answer;
                  let cls = 'bg-emerald-deep/70 border-gold-antique/30 text-alabaster hover:border-gold-bright';
                  if (selected !== null) {
                    if (isRight) cls = 'bg-emerald-soft border-gold-bright text-gold-pale shadow-gold';
                    else if (isPicked) cls = 'bg-kumkum/80 border-kumkum-rose text-white';
                  }
                  return (
                    <button
                      key={optKey}
                      type="button"
                      onClick={() => handleAnswer(idx)}
                      className={`tap-target btn-royal px-4 py-3.5 rounded-2xl border text-left text-sm sm:text-base font-medium transition-all ${cls}`}
                    >
                      {t(optKey)}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="text-center py-3">
              <Trophy className="w-12 h-12 text-gold-bright mx-auto mb-2" />
              <h3 className="font-display text-3xl text-gold-pale mb-1">
                {t('extras.scoreMsg', { score, total: CONFIG.trivia.length })}
              </h3>
              <button
                type="button"
                onClick={resetTrivia}
                className="tap-target btn-royal mt-4 px-5 py-2.5 rounded-full bg-gold-antique text-emerald-deep font-semibold inline-flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t('extras.playAgain')}</span>
              </button>
            </div>
          )}

          {/* Leaderboard */}
          {board.length > 0 && (
            <div className="mt-7 pt-5 border-t border-gold-antique/20">
              <h4 className="text-xs uppercase tracking-[0.2em] text-gold-pale/80 mb-3">{t('extras.leaderboard')}</h4>
              <div className="space-y-2">
                {board.slice(0, 5).map((row, idx) => (
                  <div
                    key={row.id || idx}
                    className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-emerald-deep/60 text-sm"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-gold-bright font-bold w-5">#{idx + 1}</span>
                      <span className="text-alabaster">{row.name}</span>
                    </div>
                    <span className="text-gold-pale font-semibold tabular-nums">
                      {row.score}/{row.total}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* PHOTO BINGO 3x3 */}
      {subTab === 'bingo' && (
        <div className="glass-royal rounded-3xl p-5 sm:p-6">
          <p className="text-xs text-center text-gold-pale/80 mb-4">{t('extras.bingoHint')}</p>
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            {CONFIG.bingoKeys.map((key, idx) => {
              const label = t(key);
              const checked = bingoDone.includes(idx);
              return (
                <motion.button
                  key={key}
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => handleBingoTap(idx, label)}
                  className={`relative aspect-square rounded-2xl p-2 sm:p-3 border flex flex-col items-center justify-center text-center transition-all ${
                    checked
                      ? 'bg-gradient-to-br from-gold-antique/30 to-emerald-soft border-gold-bright text-gold-pale'
                      : 'bg-emerald-deep/65 border-gold-antique/25 text-alabaster/90 hover:border-gold-antique/70'
                  }`}
                >
                  {checked ? (
                    <CheckCircle2 className="w-5 h-5 text-gold-bright mb-1" />
                  ) : (
                    <Camera className="w-4 h-4 text-gold-antique/70 mb-1" />
                  )}
                  <span className="text-[11px] sm:text-xs leading-tight font-medium">{label}</span>
                </motion.button>
              );
            })}
          </div>
        </div>
      )}

      {/* POST-WEDDING FEEDBACK */}
      {subTab === 'feedback' && (
        <div className="glass-royal rounded-3xl p-6 text-center">
          {!fbSent ? (
            <form onSubmit={handleFeedback} className="space-y-4">
              <h3 className="font-display text-2xl text-gold-pale">{t('extras.feedbackTitle')}</h3>
              <div className="flex items-center justify-center gap-2 sm:gap-3">
                {emojis.map((em, idx) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => setRating(idx + 1)}
                    className={`tap-target text-2xl sm:text-3xl rounded-full w-12 h-12 flex items-center justify-center border transition-all ${
                      rating === idx + 1 ? 'bg-gold-antique/30 border-gold-bright scale-110' : 'border-transparent opacity-65'
                    }`}
                  >
                    {em}
                  </button>
                ))}
              </div>
              <textarea
                rows={3}
                value={moment}
                onChange={(e) => setMoment(e.target.value)}
                placeholder={t('extras.feedbackPlaceholder')}
                className="w-full rounded-2xl bg-emerald-deep/80 border border-gold-antique/35 px-4 py-3 text-sm text-alabaster placeholder:text-alabaster/45 focus:border-gold-bright outline-none"
              />
              <button
                type="submit"
                className="tap-target btn-royal px-7 py-3 rounded-full bg-gold-antique text-emerald-deep font-semibold shadow-gold"
              >
                {t('common.save')}
              </button>
            </form>
          ) : (
            <p className="font-display text-2xl text-gold-bright py-4">{t('extras.feedbackThanks')}</p>
          )}
        </div>
      )}
    </section>
  );
}

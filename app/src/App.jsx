import React, { useEffect, useState, useCallback } from 'react';
import { I18nProvider, useI18n } from './i18n/index.jsx';
import { LanguageTitleCard, LanguageModal } from './components/layout/LanguagePicker.jsx';
import { CinematicOpening } from './components/cinematic/CinematicOpening.jsx';
import { TopBar } from './components/layout/TopBar.jsx';
import { BottomNav } from './components/layout/BottomNav.jsx';
import { SilkTransition } from './components/layout/SilkTransition.jsx';
import { Toast } from './components/ui/Toast.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { RsvpPage } from './pages/RsvpPage.jsx';
import { AlbumPage } from './pages/AlbumPage.jsx';
import { WishesPage } from './pages/WishesPage.jsx';
import { TakeHomePage } from './pages/TakeHomePage.jsx';
import { ThankYouPage } from './pages/ThankYouPage.jsx';
import { IS_LIVE_BACKEND } from './utils/api.js';
import { getStored, setStored } from './utils/storage.js';
import { sound } from './utils/sound.js';

function detectLiteMode() {
  if (typeof window === 'undefined') return false;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  const lowMem = typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 2;
  const lowCpu = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2;
  return Boolean(reduced || lowMem || lowCpu);
}

function WeddingAppShell() {
  const { t, hasChosenLang } = useI18n();
  const [openingDone, setOpeningDone] = useState(() => getStored('wedding_opening_done', false));
  const [activeTab, setActiveTab] = useState('home'); // home | rsvp | album | wishes | takehome | thankyou
  const [silkWipe, setSilkWipe] = useState(false);
  const [langModalOpen, setLangModalOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [largeText, setLargeText] = useState(() => getStored('wedding_large_text', false));
  const [liteMode] = useState(() => detectLiteMode());
  const [toastMsg, setToastMsg] = useState('');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showCoachMark, setShowCoachMark] = useState(() => !getStored('wedding_coach_dismissed', false));
  const [bingoCaption, setBingoCaption] = useState('');
  const [takeHomeFocus, setTakeHomeFocus] = useState('tray');

  useEffect(() => {
    document.documentElement.classList.toggle('text-large', largeText);
    setStored('wedding_large_text', largeText);
  }, [largeText]);

  useEffect(() => {
    document.documentElement.classList.toggle('lite-mode', liteMode);
  }, [liteMode]);

  useEffect(() => {
    sound.setMuted(muted);
  }, [muted]);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((prev) => (prev === msg ? '' : prev)), 3200);
  }, []);

  const navigate = useCallback((nextTab) => {
    if (nextTab === activeTab) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (!liteMode) {
      setSilkWipe(true);
      sound.playSilk();
      setTimeout(() => {
        setActiveTab(nextTab);
        window.scrollTo({ top: 0 });
      }, 170);
      setTimeout(() => setSilkWipe(false), 450);
    } else {
      setActiveTab(nextTab);
      window.scrollTo({ top: 0 });
    }
  }, [activeTab, liteMode]);

  const handleFinishOpening = () => {
    setOpeningDone(true);
    setStored('wedding_opening_done', true);
  };

  const handleReplayOpening = () => {
    setOpeningDone(false);
    setStored('wedding_opening_done', false);
  };

  const dismissCoach = () => {
    setShowCoachMark(false);
    setStored('wedding_coach_dismissed', true);
  };

  // Screen 0: Film-style language choice card (first visit only)
  if (!hasChosenLang) {
    return <LanguageTitleCard />;
  }

  // Screen 1: Cinematic Opening (plays once per device, always skippable & replayable)
  if (!openingDone) {
    return <CinematicOpening onComplete={handleFinishOpening} liteMode={liteMode} />;
  }

  return (
    <div className="min-h-dvh bg-emerald-temple text-alabaster relative">
      <TopBar
        muted={muted}
        onToggleMute={() => setMuted((m) => !m)}
        largeText={largeText}
        onToggleLargeText={() => setLargeText((l) => !l)}
        onOpenLanguage={() => setLangModalOpen(true)}
        scrollProgress={activeTab === 'home' ? scrollProgress : 0.15}
      />

      {/* Subtle Preview Mode Banner when backend URL is not yet connected */}
      {!IS_LIVE_BACKEND && (
        <div className="fixed top-[58px] inset-x-0 z-40 px-3 py-1 bg-gold-antique/92 text-emerald-deep text-[10px] sm:text-[11px] font-semibold text-center truncate">
          {t('common.demoBanner')}
        </div>
      )}

      <main className={!IS_LIVE_BACKEND ? 'pt-6' : ''}>
        {activeTab === 'home' && (
          <HomePage
            onNavigate={navigate}
            onReplayOpening={handleReplayOpening}
            onOpenAlbumUpload={(caption) => {
              setBingoCaption(caption);
              navigate('album');
            }}
            onToast={showToast}
            liteMode={liteMode}
            onScrollProgress={setScrollProgress}
          />
        )}
        {activeTab === 'rsvp' && (
          <RsvpPage
            onToast={showToast}
            onOpenDigiMe={() => {
              setTakeHomeFocus('digime');
              navigate('takehome');
            }}
          />
        )}
        {activeTab === 'album' && (
          <AlbumPage
            initialUploadCaption={bingoCaption}
            onClearInitialCaption={() => setBingoCaption('')}
            onToast={showToast}
          />
        )}
        {activeTab === 'wishes' && <WishesPage onToast={showToast} />}
        {activeTab === 'takehome' && (
          <TakeHomePage onToast={showToast} initialFocus={takeHomeFocus} />
        )}
        {activeTab === 'thankyou' && <ThankYouPage onNavigate={navigate} />}
      </main>

      <BottomNav
        activeTab={activeTab === 'thankyou' ? 'home' : activeTab}
        onChange={navigate}
        showCoachMark={showCoachMark && activeTab === 'home'}
        onDismissCoach={dismissCoach}
      />

      <SilkTransition active={silkWipe} />
      <LanguageModal open={langModalOpen} onClose={() => setLangModalOpen(false)} />
      <Toast message={toastMsg} />
    </div>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <WeddingAppShell />
    </I18nProvider>
  );
}

import React, { useEffect, useState, useCallback } from 'react';
import { I18nProvider } from './i18n/index.jsx';
import { LanguageModal } from './components/layout/LanguagePicker.jsx';
import { CinematicOpening } from './components/cinematic/CinematicOpening.jsx';
import { TopBar } from './components/layout/TopBar.jsx';
import { BottomNav } from './components/layout/BottomNav.jsx';
import { SilkTransition } from './components/layout/SilkTransition.jsx';
import { Toast } from './components/ui/Toast.jsx';
import { GuestPassModal } from './components/ui/GuestPassModal.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { RsvpPage } from './pages/RsvpPage.jsx';
import { AlbumPage } from './pages/AlbumPage.jsx';
import { WishesPage } from './pages/WishesPage.jsx';
import { TakeHomePage } from './pages/TakeHomePage.jsx';
import { InviteVideoPage } from './pages/InviteVideoPage.jsx';
import { ThankYouPage } from './pages/ThankYouPage.jsx';
import { getStored, setStored, getGuestProfile } from './utils/storage.js';
import { sound } from './utils/sound.js';

function detectLiteMode() {
  if (typeof window === 'undefined') return false;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  const lowMem = typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 2;
  const lowCpu = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2;
  return Boolean(reduced || lowMem || lowCpu);
}

function WeddingAppShell() {
  // Always accessible on EVERY refresh so guests & hosts can experience the lamp welcome from start!
  const [openingDone, setOpeningDone] = useState(false);
  const [activeTab, setActiveTab] = useState('home'); // home | rsvp | album | wishes | takehome | video | thankyou
  const [silkWipe, setSilkWipe] = useState(false);
  const [langModalOpen, setLangModalOpen] = useState(false);
  const [guestPassOpen, setGuestPassOpen] = useState(false);
  const [guestProfile, setGuestProfile] = useState(() => getGuestProfile());
  const [muted, setMuted] = useState(false);
  const [largeText, setLargeText] = useState(() => getStored('wedding_large_text', false));
  const [liteMode] = useState(() => detectLiteMode());
  const [toastMsg, setToastMsg] = useState('');
  const [bingoCaption, setBingoCaption] = useState('');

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
      }, 150);
      setTimeout(() => setSilkWipe(false), 400);
    } else {
      setActiveTab(nextTab);
      window.scrollTo({ top: 0 });
    }
  }, [activeTab, liteMode]);

  if (!openingDone) {
    return <CinematicOpening onComplete={() => setOpeningDone(true)} liteMode={liteMode} />;
  }

  return (
    <div className="min-h-dvh bg-ivory text-sandal relative">
      <TopBar
        muted={muted}
        onToggleMute={() => setMuted((m) => !m)}
        largeText={largeText}
        onToggleLargeText={() => setLargeText((l) => !l)}
        onOpenLanguage={() => setLangModalOpen(true)}
      />

      <main>
        {activeTab === 'home' && (
          <HomePage
            onNavigate={navigate}
            onReplayOpening={() => setOpeningDone(false)}
            onOpenAlbumUpload={(caption) => {
              setBingoCaption(caption);
              navigate('album');
            }}
            onOpenGuestPass={() => setGuestPassOpen(true)}
            guestProfile={guestProfile}
            onToast={showToast}
            liteMode={liteMode}
          />
        )}
        {activeTab === 'rsvp' && (
          <RsvpPage onToast={showToast} onProfileChange={setGuestProfile} />
        )}
        {activeTab === 'album' && (
          <AlbumPage
            initialUploadCaption={bingoCaption}
            onClearInitialCaption={() => setBingoCaption('')}
            onToast={showToast}
          />
        )}
        {activeTab === 'wishes' && <WishesPage onToast={showToast} />}
        {activeTab === 'takehome' && <TakeHomePage onToast={showToast} />}
        {activeTab === 'video' && <InviteVideoPage onToast={showToast} />}
        {activeTab === 'thankyou' && <ThankYouPage onNavigate={navigate} />}
      </main>

      <BottomNav
        activeTab={activeTab === 'thankyou' || activeTab === 'video' ? 'home' : activeTab}
        onChange={navigate}
      />

      <SilkTransition active={silkWipe} />
      <LanguageModal open={langModalOpen} onClose={() => setLangModalOpen(false)} />
      <GuestPassModal
        open={guestPassOpen}
        onClose={() => setGuestPassOpen(false)}
        onChange={(p) => {
          setGuestProfile(p);
          showToast(p?.name ? `Welcome, ${p.name}!` : 'Signed out');
        }}
      />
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

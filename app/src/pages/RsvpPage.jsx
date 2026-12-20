import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Users, CheckCircle2, Camera, Sparkles, Search, Navigation, Heart } from 'lucide-react';
import { CONFIG } from '../config.js';
import { useI18n } from '../i18n/index.jsx';
import { fetchRsvps, submitRsvp, checkInGuest } from '../utils/api.js';
import { getGuestProfile, saveGuestProfile } from '../utils/storage.js';
import { createRoundAvatar } from '../utils/imageUtils.js';
import { AvatarRenderer, AVATAR_DEFAULTS } from '../components/art/AvatarRenderer.jsx';
import { sound } from '../utils/sound.js';
import { haptic } from '../utils/haptics.js';

function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'G';
}

export function RsvpPage({ onToast, onOpenDigiMe }) {
  const { t } = useI18n();
  const saved = getGuestProfile();

  const [step, setStep] = useState(saved.rsvpId ? 'map' : 1); // 1 | 2 | 3 | 'map'
  const [team, setTeam] = useState(saved.team || 'bride');
  const [name, setName] = useState(saved.name || '');
  const [cityQuery, setCityQuery] = useState(saved.city || '');
  const [selectedCity, setSelectedCity] = useState(
    CONFIG.cities.find((c) => c.name === saved.city) || null
  );
  const [customCity, setCustomCity] = useState('');
  const [showCustomCity, setShowCustomCity] = useState(false);
  const [guests, setGuests] = useState(1);
  const [attending, setAttending] = useState('yes');
  const [foodNote, setFoodNote] = useState('');
  const [selfieData, setSelfieData] = useState(saved.selfieData || '');
  const [submitting, setSubmitting] = useState(false);
  const [checkedIn, setCheckedIn] = useState(Boolean(saved.checkedIn));

  const [rsvps, setRsvps] = useState([]);
  const [clusterModal, setClusterModal] = useState(null);
  const mapElRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersLayerRef = useRef(null);

  useEffect(() => {
    fetchRsvps().then(setRsvps).catch(() => {});
  }, []);

  const filteredCities = useMemo(() => {
    const q = cityQuery.trim().toLowerCase();
    if (!q) return CONFIG.cities.slice(0, 8);
    return CONFIG.cities.filter(
      (c) => c.name.toLowerCase().includes(q) || c.region.toLowerCase().includes(q)
    );
  }, [cityQuery]);

  // Counters & Tug of War
  const stats = useMemo(() => {
    let reached = 0;
    let onWay = 0;
    let brideCount = 0;
    let groomCount = 0;
    rsvps.forEach((r) => {
      const g = Number(r.guests) || 1;
      if (r.team === 'groom') groomCount += g;
      else brideCount += g;
      if (r.checkedIn) reached += g;
      else if (r.attending !== 'blessings') onWay += g;
    });
    const totalTeams = Math.max(1, brideCount + groomCount);
    return {
      reached,
      onWay,
      brideCount,
      groomCount,
      bridePct: Math.round((brideCount / totalTeams) * 100),
    };
  }, [rsvps]);

  // Group guests by city for clustered markers
  const cityClusters = useMemo(() => {
    const map = {};
    rsvps.forEach((r) => {
      if (!r.lat || !r.lng) return;
      const key = `${r.city}_${Math.round(r.lat * 10)}_${Math.round(r.lng * 10)}`;
      if (!map[key]) {
        map[key] = { key, city: r.city, lat: Number(r.lat), lng: Number(r.lng), guests: [] };
      }
      map[key].guests.push(r);
    });
    return Object.values(map);
  }, [rsvps]);

  // Initialize Leaflet Map Wall
  useEffect(() => {
    if (step !== 'map' || !mapElRef.current) return;
    if (!mapInstanceRef.current) {
      const m = L.map(mapElRef.current, {
        center: [11.9, 78.1],
        zoom: 6,
        scrollWheelZoom: false,
        dragging: !L.Browser.mobile,
        tap: false,
      });
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 18,
      }).addTo(m);

      // Glowing golden curved route line connecting Origin (Bangalore) <-> Venue (Srirangam)
      const curvePts = [
        CONFIG.originCoords,
        [11.95, 77.78],
        CONFIG.venueCoords,
      ];
      L.polyline(curvePts, {
        color: '#D4AF37',
        weight: 3.5,
        dashArray: '8 8',
        opacity: 0.9,
        className: 'route-flow',
      }).addTo(m);

      // Anchor markers for Bangalore & Srirangam
      [
        { label: CONFIG.originCity, coords: CONFIG.originCoords, color: '#F2B632' },
        { label: CONFIG.venueCity, coords: CONFIG.venueCoords, color: '#F0CF65' },
      ].forEach((anchor) => {
        const icon = L.divIcon({
          className: '',
          html: `<div style="transform:translate(-50%,-50%);padding:4px 10px;border-radius:999px;background:#112A22;border:2px solid ${anchor.color};color:#F6E8B1;font-size:11px;font-weight:700;white-space:nowrap;box-shadow:0 0 18px ${anchor.color}99;">★ ${anchor.label}</div>`,
        });
        L.marker(anchor.coords, { icon }).addTo(m);
      });

      markersLayerRef.current = L.layerGroup().addTo(m);
      mapInstanceRef.current = m;
    }

    // Re-render guest clusters
    const layer = markersLayerRef.current;
    layer.clearLayers();
    cityClusters.forEach((cluster) => {
      const lead = cluster.guests[0];
      const count = cluster.guests.length;
      const ringColor = lead.team === 'groom' ? CONFIG.teams.groom.ring : CONFIG.teams.bride.ring;
      const avatarHtml = lead.photoData
        ? `<img src="${lead.photoData}" style="width:100%;height:100%;object-fit:cover;border-radius:999px;" />`
        : `<span style="font-size:12px;font-weight:700;color:#FBF8F3;">${getInitials(lead.name)}</span>`;

      const icon = L.divIcon({
        className: '',
        html: `<div style="position:relative;width:38px;height:38px;border-radius:999px;background:${lead.team === 'groom' ? '#1D6B80' : '#8B1E3F'};border:2.5px solid ${ringColor};display:flex;align-items:center;justify-content:center;box-shadow:0 4px 14px rgba(0,0,0,0.45);cursor:pointer;">
          ${avatarHtml}
          ${count > 1 ? `<span style="position:absolute;top:-6px;right:-6px;min-width:18px;height:18px;border-radius:999px;background:#D4AF37;color:#112A22;font-size:10px;font-weight:800;display:flex;align-items:center;justify-content:center;padding:0 4px;border:1.5px solid #112A22;">${count}</span>` : ''}
        </div>`,
      });
      const marker = L.marker([cluster.lat, cluster.lng], { icon });
      marker.on('click', () => {
        haptic(8);
        setClusterModal(cluster);
      });
      marker.addTo(layer);
    });

    setTimeout(() => mapInstanceRef.current?.invalidateSize(), 150);
  }, [step, cityClusters]);

  // Cleanup map on unmount
  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  const handleSelfieUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const round = await createRoundAvatar(file, 160);
      setSelfieData(round);
      onToast?.('Photo cropped!');
    } catch {
      onToast?.(t('album.heicNotice'));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    try {
      const cityName = showCustomCity ? customCity.trim() || CONFIG.venueCity : selectedCity?.name || cityQuery.trim() || CONFIG.venueCity;
      const coords = selectedCity
        ? { lat: selectedCity.lat, lng: selectedCity.lng }
        : { lat: CONFIG.venueCoords[0] + (Math.random() - 0.5) * 0.4, lng: CONFIG.venueCoords[1] + (Math.random() - 0.5) * 0.4 };

      const payload = {
        name: name.trim(),
        team,
        city: cityName,
        lat: coords.lat,
        lng: coords.lng,
        guests,
        attending,
        foodNote: foodNote.trim(),
        photoData: selfieData,
        avatar: saved.avatar || null,
      };
      const res = await submitRsvp(payload);
      saveGuestProfile({
        name: payload.name,
        team,
        city: cityName,
        rsvpId: res.id || '',
        selfieData,
      });
      haptic([14, 30, 14]);
      sound.playChime(1.1);
      setStep(3);
      fetchRsvps().then(setRsvps).catch(() => {});
    } catch {
      onToast?.(t('common.offlineMsg'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckIn = async () => {
    haptic([18, 30, 22]);
    sound.playBell();
    setCheckedIn(true);
    saveGuestProfile({ checkedIn: true });
    await checkInGuest(saved.rsvpId);
    onToast?.(t('rsvp.reachedDone'));
    fetchRsvps().then(setRsvps).catch(() => {});
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-20 pb-28">
      <div className="text-center mb-6">
        <p className="text-[11px] uppercase tracking-[0.26em] text-gold-bright/85">{CONFIG.venueCity} • {CONFIG.weddingDateDisplay}</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-gold-shimmer mt-1">{t('rsvp.title')}</h1>
        <p className="text-sm text-alabaster/75 mt-1">{t('rsvp.subtitle')}</p>
      </div>

      {/* Mode Switch Pills */}
      <div className="flex justify-center gap-2 mb-6">
        <button
          type="button"
          onClick={() => setStep(1)}
          className={`tap-target px-4 py-2 rounded-full text-xs font-semibold border transition-all ${
            step !== 'map' ? 'bg-gold-antique text-emerald-deep border-gold-bright' : 'glass-royal text-alabaster border-gold-antique/30'
          }`}
        >
          {t('startHere.step1Title')}
        </button>
        <button
          type="button"
          onClick={() => setStep('map')}
          className={`tap-target px-4 py-2 rounded-full text-xs font-semibold border transition-all flex items-center gap-1.5 ${
            step === 'map' ? 'bg-gold-antique text-emerald-deep border-gold-bright' : 'glass-royal text-alabaster border-gold-antique/30'
          }`}
        >
          <MapPin className="w-3.5 h-3.5" />
          <span>{t('rsvp.viewMap')} ({rsvps.length})</span>
        </button>
      </div>

      {/* STEP 1: CHOOSE YOUR SIDE */}
      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="glass-royal rounded-3xl p-6 sm:p-8"
          >
            <p className="text-center text-xs uppercase tracking-[0.22em] text-gold-pale/80 mb-5">
              {t('rsvp.step1Label')}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { id: 'bride', title: t('rsvp.teamBride'), sub: t('rsvp.teamBrideSub'), grad: 'from-kumkum to-kumkum-deep', ring: 'border-kumkum-rose' },
                { id: 'groom', title: t('rsvp.teamGroom'), sub: t('rsvp.teamGroomSub'), grad: 'from-peacock to-[#134654]', ring: 'border-peacock-light' },
              ].map((side) => (
                <button
                  key={side.id}
                  type="button"
                  onClick={() => {
                    haptic(12);
                    setTeam(side.id);
                    setStep(2);
                  }}
                  className={`tap-target btn-royal rounded-3xl p-7 text-center bg-gradient-to-br ${side.grad} border-2 ${
                    team === side.id ? 'border-gold-bright shadow-gold-lg' : side.ring
                  }`}
                >
                  <Sparkles className="w-7 h-7 text-gold-bright mx-auto mb-2" />
                  <h2 className="font-display text-3xl font-bold text-alabaster">{side.title}</h2>
                  <p className="text-sm text-alabaster/80 mt-1">{side.sub}</p>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* STEP 2: DETAILS */}
        {step === 2 && (
          <motion.form
            key="step2"
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="glass-royal rounded-3xl p-5 sm:p-8 space-y-5"
          >
            <div className="flex items-center justify-between">
              <button type="button" onClick={() => setStep(1)} className="text-xs text-gold-pale underline">
                ← {t('common.back')}
              </button>
              <span className="text-xs uppercase tracking-[0.2em] text-gold-pale/80">{t('rsvp.step2Label')}</span>
            </div>

            <div>
              <label className="block text-sm font-medium text-gold-pale mb-1.5">{t('rsvp.yourName')} *</label>
              <input
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('rsvp.namePlaceholder')}
                className="w-full tap-target rounded-2xl bg-emerald-deep/85 border border-gold-antique/35 px-4 py-3 text-alabaster placeholder:text-alabaster/40 focus:border-gold-bright outline-none"
              />
            </div>

            {/* Selfie or Digi Me avatar */}
            <div>
              <label className="block text-sm font-medium text-gold-pale mb-2">{t('rsvp.photoOrAvatar')}</label>
              <div className="flex items-center gap-3 flex-wrap">
                <div className="w-16 h-16 rounded-full bg-emerald-deep border-2 border-gold-antique overflow-hidden flex items-center justify-center shrink-0">
                  {selfieData ? (
                    <img src={selfieData} alt="Guest" className="w-full h-full object-cover" />
                  ) : saved.avatar ? (
                    <AvatarRenderer config={saved.avatar} size={58} />
                  ) : (
                    <span className="font-display text-2xl text-gold-bright">{getInitials(name)}</span>
                  )}
                </div>
                <label className="tap-target cursor-pointer px-4 py-2.5 rounded-full bg-emerald-mid border border-gold-antique/45 text-xs font-semibold text-gold-pale inline-flex items-center gap-1.5 hover:border-gold-bright">
                  <Camera className="w-4 h-4" />
                  <span>{t('rsvp.uploadSelfie')}</span>
                  <input type="file" accept="image/*" capture="user" onChange={handleSelfieUpload} className="hidden" />
                </label>
                {onOpenDigiMe && (
                  <button
                    type="button"
                    onClick={onOpenDigiMe}
                    className="tap-target px-4 py-2.5 rounded-full bg-kumkum/70 border border-gold-antique/40 text-xs font-semibold text-gold-pale inline-flex items-center gap-1.5"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{t('rsvp.useDigiMe')}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Searchable city selector */}
            <div>
              <label className="block text-sm font-medium text-gold-pale mb-1.5">{t('rsvp.comingFrom')}</label>
              <div className="relative">
                <Search className="w-4 h-4 text-gold-antique/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={cityQuery}
                  onChange={(e) => {
                    setCityQuery(e.target.value);
                    setSelectedCity(null);
                    setShowCustomCity(false);
                  }}
                  placeholder={t('rsvp.searchCity')}
                  className="w-full tap-target rounded-2xl bg-emerald-deep/85 border border-gold-antique/35 pl-10 pr-4 py-3 text-alabaster placeholder:text-alabaster/40 focus:border-gold-bright outline-none"
                />
              </div>
              <div className="flex flex-wrap gap-2 mt-2.5">
                {filteredCities.slice(0, 6).map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => {
                      setSelectedCity(c);
                      setCityQuery(c.name);
                      setShowCustomCity(false);
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${
                      selectedCity?.name === c.name
                        ? 'bg-gold-antique text-emerald-deep border-gold-bright font-semibold'
                        : 'bg-emerald-deep/60 border-gold-antique/25 text-alabaster/85'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setShowCustomCity(true);
                    setSelectedCity(null);
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs border ${
                    showCustomCity ? 'bg-gold-antique text-emerald-deep border-gold-bright font-semibold' : 'bg-emerald-deep/60 border-gold-antique/25 text-gold-pale'
                  }`}
                >
                  + {t('rsvp.somewhereElse')}
                </button>
              </div>
              {showCustomCity && (
                <input
                  type="text"
                  value={customCity}
                  onChange={(e) => setCustomCity(e.target.value)}
                  placeholder={t('rsvp.customCityPlaceholder')}
                  className="mt-2.5 w-full rounded-2xl bg-emerald-deep/85 border border-gold-antique/45 px-4 py-2.5 text-sm text-alabaster outline-none"
                />
              )}
            </div>

            {/* Guest count + Attending */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gold-pale mb-1.5">{t('rsvp.guestCount')}</label>
                <div className="inline-flex items-center gap-3 rounded-full bg-emerald-deep/85 border border-gold-antique/35 px-2 py-1">
                  <button type="button" onClick={() => setGuests(Math.max(1, guests - 1))} className="w-10 h-10 rounded-full bg-emerald-mid text-gold-bright font-bold text-lg">−</button>
                  <span className="font-semibold text-alabaster min-w-[2rem] text-center tabular-nums">{guests}</span>
                  <button type="button" onClick={() => setGuests(Math.min(12, guests + 1))} className="w-10 h-10 rounded-full bg-emerald-mid text-gold-bright font-bold text-lg">+</button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gold-pale mb-1.5">{t('rsvp.attending')}</label>
                <div className="flex flex-col gap-2">
                  {[
                    { id: 'yes', label: t('rsvp.yes') },
                    { id: 'maybe', label: t('rsvp.maybe') },
                    { id: 'blessings', label: t('rsvp.blessingsOnly') },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAttending(opt.id)}
                      className={`px-3.5 py-2 rounded-xl text-left text-xs sm:text-sm border transition-all ${
                        attending === opt.id
                          ? 'bg-gold-antique/25 border-gold-bright text-gold-pale font-semibold'
                          : 'bg-emerald-deep/55 border-gold-antique/20 text-alabaster/80'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gold-pale mb-1.5">{t('rsvp.foodNote')}</label>
              <input
                type="text"
                value={foodNote}
                onChange={(e) => setFoodNote(e.target.value)}
                placeholder={t('rsvp.foodPlaceholder')}
                className="w-full rounded-2xl bg-emerald-deep/85 border border-gold-antique/35 px-4 py-3 text-sm text-alabaster placeholder:text-alabaster/40 outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full tap-target btn-royal py-4 rounded-full bg-gradient-to-r from-gold-antique via-gold-bright to-gold-antique text-emerald-deep font-bold text-base shadow-gold-lg disabled:opacity-60"
            >
              {submitting ? t('common.loading') : t('rsvp.submit')}
            </button>
          </motion.form>
        )}

        {/* STEP 3: CELEBRATION */}
        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-royal rounded-3xl p-8 text-center"
          >
            <CheckCircle2 className="w-16 h-16 text-gold-bright mx-auto mb-3" />
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-gold-pale">
              {t('rsvp.step3Title', { name })}
            </h2>
            <p className="text-sm text-alabaster/80 mt-2 max-w-md mx-auto">
              {t('rsvp.step3Desc', { team: team === 'groom' ? t('rsvp.teamGroom') : t('rsvp.teamBride') })}
            </p>
            <button
              type="button"
              onClick={() => setStep('map')}
              className="tap-target btn-royal mt-6 px-7 py-3.5 rounded-full bg-gold-antique text-emerald-deep font-bold shadow-gold inline-flex items-center gap-2"
            >
              <MapPin className="w-4 h-4" />
              <span>{t('rsvp.viewMap')}</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* LIVE MAP WALL */}
      {step === 'map' && (
        <div className="space-y-5">
          {/* Wedding-Day "I've reached!" check-in button */}
          <div className="glass-royal rounded-3xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-4 text-sm font-semibold">
                <span className="text-gold-bright">{t('rsvp.reachedCounter', { count: stats.reached })}</span>
                <span className="text-alabaster/50">•</span>
                <span className="text-alabaster/85">{t('rsvp.onTheWayCounter', { count: stats.onWay })}</span>
              </div>
              <p className="text-xs text-alabaster/65 mt-1">{t('rsvp.mapHint')}</p>
            </div>
            <button
              type="button"
              onClick={handleCheckIn}
              disabled={checkedIn}
              className={`tap-target btn-royal px-6 py-3 rounded-full font-semibold text-sm flex items-center gap-2 shrink-0 ${
                checkedIn
                  ? 'bg-emerald-soft border border-gold-bright text-gold-pale'
                  : 'bg-gradient-to-r from-kumkum to-kumkum-rose text-alabaster shadow-gold animate-pulse-gold'
              }`}
            >
              {checkedIn ? <Heart className="w-4 h-4 fill-gold-bright text-gold-bright" /> : <Navigation className="w-4 h-4" />}
              <span>{checkedIn ? t('rsvp.reachedDone') : t('rsvp.reachedBtn')}</span>
            </button>
          </div>

          {/* Team Tug-of-War bar */}
          <div className="glass-royal rounded-2xl p-4">
            <div className="flex items-center justify-between text-xs font-semibold mb-2">
              <span className="text-kumkum-blush">{t('rsvp.teamBride')} ({stats.brideCount})</span>
              <span className="text-gold-pale uppercase tracking-widest text-[10px]">{t('rsvp.tugOfWar')}</span>
              <span className="text-[#88D1E2]">{t('rsvp.teamGroom')} ({stats.groomCount})</span>
            </div>
            <div className="h-3 rounded-full overflow-hidden flex bg-emerald-deep border border-gold-antique/30">
              <div
                className="h-full bg-gradient-to-r from-kumkum to-kumkum-rose transition-all duration-700"
                style={{ width: `${stats.bridePct}%` }}
              />
              <div
                className="h-full bg-gradient-to-r from-peacock to-peacock-light transition-all duration-700"
                style={{ width: `${100 - stats.bridePct}%` }}
              />
            </div>
          </div>

          {/* Stylized Emerald & Gold Leaflet Map */}
          <div className="wedding-map rounded-3xl overflow-hidden border-2 border-gold-antique/45 shadow-temple relative">
            <div ref={mapElRef} className="w-full h-[380px] sm:h-[440px]" />
          </div>

          {/* Guest List Preview Pills */}
          <div className="flex flex-wrap gap-2 justify-center">
            {cityClusters.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => setClusterModal(c)}
                className="px-3.5 py-1.5 rounded-full glass-royal text-xs text-gold-pale flex items-center gap-1.5 hover:border-gold-bright"
              >
                <Users className="w-3.5 h-3.5 text-gold-antique" />
                <span>{c.city}</span>
                <span className="px-1.5 py-0.5 rounded-full bg-gold-antique/25 text-gold-bright font-bold">{c.guests.length}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Cluster Faces Modal */}
      <AnimatePresence>
        {clusterModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setClusterModal(null)}
            className="fixed inset-0 z-[120] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm glass-royal rounded-3xl p-5"
            >
              <h3 className="font-display text-2xl text-gold-pale mb-3">
                {t('rsvp.clusterTitle', { city: clusterModal.city })}
              </h3>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {clusterModal.guests.map((g) => (
                  <div key={g.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-emerald-deep/70">
                    <div
                      className="w-10 h-10 rounded-full overflow-hidden flex items-center justify-center shrink-0 border-2"
                      style={{
                        borderColor: g.team === 'groom' ? CONFIG.teams.groom.ring : CONFIG.teams.bride.ring,
                        backgroundColor: g.team === 'groom' ? '#1D6B80' : '#8B1E3F',
                      }}
                    >
                      {g.photoData ? (
                        <img src={g.photoData} alt={g.name} className="w-full h-full object-cover" />
                      ) : g.avatar ? (
                        <AvatarRenderer config={{ ...AVATAR_DEFAULTS, ...g.avatar }} size={36} />
                      ) : (
                        <span className="text-xs font-bold text-white">{getInitials(g.name)}</span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-alabaster truncate">{g.name}</p>
                      <p className="text-[11px] text-gold-pale/75">
                        {g.team === 'groom' ? t('rsvp.teamGroom') : t('rsvp.teamBride')} • {g.guests || 1} guest(s)
                      </p>
                    </div>
                    {g.checkedIn && <span className="text-xs text-gold-bright">✓</span>}
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setClusterModal(null)}
                className="w-full tap-target mt-4 py-2.5 rounded-full bg-gold-antique text-emerald-deep font-semibold text-sm"
              >
                {t('common.close')}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

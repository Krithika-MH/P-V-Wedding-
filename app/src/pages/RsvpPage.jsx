import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CalendarCheck, Users, Check, Sparkles, UserCheck } from 'lucide-react';
import { CONFIG } from '../config.js';
import { fetchRsvps, submitRsvp, IS_LIVE_BACKEND } from '../utils/api.js';
import { getGuestProfile, saveGuestProfile } from '../utils/storage.js';
import { SikkuKolam } from '../components/art/SikkuKolam.jsx';
import { sound } from '../utils/sound.js';
import { haptic } from '../utils/haptics.js';

/**
 * Simple, Flexible Date-Wise RSVP (NO maps, NO locations, NO function names!).
 * Guests sign in once with their Name (+ optional Phone) and pick one or more dates.
 * Hosts can view the exact Date-Wise Attendance List showing who is attending each date!
 */
export function RsvpPage({ onToast, onProfileChange }) {
  const saved = getGuestProfile();

  const [tab, setTab] = useState('form'); // form | list
  const [name, setName] = useState(saved.name || '');
  const [phone, setPhone] = useState(saved.phone || '');
  const [selectedDates, setSelectedDates] = useState(
    Array.isArray(saved.dates) && saved.dates.length ? saved.dates : []
  );
  const [guests, setGuests] = useState(Number(saved.guests) || 1);
  const [note, setNote] = useState(saved.note || '');
  const [submitting, setSubmitting] = useState(false);

  const [rsvps, setRsvps] = useState([]);
  const [filterDate, setFilterDate] = useState(CONFIG.rsvpDates[0]?.id || '');

  useEffect(() => {
    fetchRsvps().then(setRsvps).catch(() => {});
  }, []);

  const toggleDate = (id) => {
    haptic(8);
    setSelectedDates((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (!selectedDates.length) {
      onToast?.('Please select at least one date.');
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        phone: phone.trim(),
        dates: selectedDates,
        guests,
        note: note.trim(),
      };
      const res = await submitRsvp(payload);
      const nextProfile = saveGuestProfile({
        ...payload,
        signedIn: true,
        rsvpId: res.id || saved.rsvpId || '',
      });
      onProfileChange?.(nextProfile);
      sound.playChime(1.12);
      haptic([14, 24, 14]);
      onToast?.(`Saved! See you on ${selectedDates.length} date(s).`);
      const list = await fetchRsvps();
      setRsvps(list);
      setTab('list');
      setFilterDate(selectedDates[0]);
    } catch {
      onToast?.('Could not save right now — please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Date-wise breakdown: exact guest names & total headcount per date!
  const byDate = useMemo(() => {
    const out = {};
    CONFIG.rsvpDates.forEach((d) => {
      const attendees = rsvps.filter((r) => Array.isArray(r.dates) && r.dates.includes(d.id));
      const headcount = attendees.reduce((sum, r) => sum + (Number(r.guests) || 1), 0);
      out[d.id] = { attendees, headcount };
    });
    return out;
  }, [rsvps]);

  const activeDateStats = byDate[filterDate] || { attendees: [], headcount: 0 };

  return (
    <div
      className="min-h-dvh pt-20 pb-28 px-4 sm:px-6"
      style={{
        backgroundImage: `linear-gradient(180deg, rgba(250,244,232,0.92) 0%, rgba(244,233,214,0.95) 100%), url("${CONFIG.royalSilkBackdrop}")`,
        backgroundSize: 'cover',
        backgroundAttachment: 'fixed',
      }}
    >
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-5">
          <SikkuKolam seed={name || 'WeddingRSVP'} size={76} variant="mini" stroke="#C89828" dotColor="#841B38" className="mx-auto mb-2" />
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-kumkum">Date-Wise RSVP</h1>
          <p className="text-sm text-sandal-soft mt-1">
            Confirm which dates you will be joining {CONFIG.brideName} &amp; {CONFIG.groomName}.
          </p>
          {!IS_LIVE_BACKEND && (
            <span className="inline-block mt-2 px-3 py-1 rounded-full bg-gold-pale/65 border border-gold-antique/45 text-[10px] font-semibold text-sandal">
              Preview mode — saved on this device until Apps Script is connected
            </span>
          )}
        </div>

        {/* Toggle: My RSVP Form vs Date-Wise Guest List */}
        <div className="flex justify-center gap-2 mb-6">
          <button
            type="button"
            onClick={() => setTab('form')}
            className={`tap-target px-5 py-2.5 rounded-full text-xs font-semibold border inline-flex items-center gap-1.5 ${
              tab === 'form' ? 'bg-kumkum text-ivory border-gold-bright shadow-royal' : 'card-royal text-sandal-soft'
            }`}
          >
            <CalendarCheck className="w-4 h-4" />
            <span>My RSVP</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('list');
              fetchRsvps().then(setRsvps).catch(() => {});
            }}
            className={`tap-target px-5 py-2.5 rounded-full text-xs font-semibold border inline-flex items-center gap-1.5 ${
              tab === 'list' ? 'bg-kumkum text-ivory border-gold-bright shadow-royal' : 'card-royal text-sandal-soft'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Guest List by Date ({rsvps.length})</span>
          </button>
        </div>

        {/* TAB 1: SIMPLE GUEST SIGN-IN + DATE-WISE RSVP FORM */}
        {tab === 'form' && (
          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="card-royal rounded-3xl p-5 sm:p-7 space-y-5 border-2 border-gold-antique/55"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-kumkum mb-1.5">
                  Your Name *
                </label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-2xl bg-ivory border border-gold-antique/50 px-4 py-3 text-sm text-sandal outline-none focus:border-kumkum"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-kumkum mb-1.5">
                  Mobile Number (optional)
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Keeps your pass synced"
                  className="w-full rounded-2xl bg-ivory border border-gold-antique/50 px-4 py-3 text-sm text-sandal outline-none focus:border-kumkum"
                />
              </div>
            </div>

            {/* Flexible Date Selection (Multi-select!) */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-kumkum mb-2">
                Select the date(s) you are attending *
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {CONFIG.rsvpDates.map((d) => {
                  const active = selectedDates.includes(d.id);
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => toggleDate(d.id)}
                      className={`tap-target rounded-2xl p-3.5 border-2 text-left transition-all relative ${
                        active
                          ? 'bg-kumkum text-ivory border-gold-bright shadow-royal'
                          : 'bg-ivory border-gold-antique/40 text-sandal hover:border-kumkum'
                      }`}
                    >
                      {active && (
                        <span className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-gold-bright text-kumkum-deep flex items-center justify-center">
                          <Check className="w-3 h-3" strokeWidth={3} />
                        </span>
                      )}
                      <p className="font-display text-xl font-bold leading-tight">{d.label}</p>
                      <p className={`text-[11px] mt-0.5 ${active ? 'text-gold-pale' : 'text-sandal-muted'}`}>
                        {d.day}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Guest Count + Note */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-kumkum mb-1.5">
                  Number of Guests
                </label>
                <div className="inline-flex items-center gap-3 rounded-full bg-ivory border border-gold-antique/50 px-2 py-1">
                  <button type="button" onClick={() => setGuests(Math.max(1, guests - 1))} className="w-9 h-9 rounded-full bg-kumkum text-ivory font-bold text-lg">−</button>
                  <span className="font-bold text-sandal min-w-[2rem] text-center tabular-nums">{guests}</span>
                  <button type="button" onClick={() => setGuests(Math.min(20, guests + 1))} className="w-9 h-9 rounded-full bg-kumkum text-ivory font-bold text-lg">+</button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-kumkum mb-1.5">
                  Note (optional)
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Any preference or note"
                  className="w-full rounded-2xl bg-ivory border border-gold-antique/50 px-4 py-2.5 text-sm text-sandal outline-none focus:border-kumkum"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full tap-target btn-royal py-4 rounded-full card-kumkum font-bold text-sm inline-flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <UserCheck className="w-4 h-4 text-gold-bright" />
              <span>{submitting ? 'Saving…' : 'Confirm My Attendance'}</span>
            </button>
          </motion.form>
        )}

        {/* TAB 2: DATE-WISE ATTENDANCE BREAKDOWN */}
        {tab === 'list' && (
          <div className="space-y-4">
            {/* Date Summary Pills */}
            <div className="grid grid-cols-3 gap-2.5">
              {CONFIG.rsvpDates.map((d) => {
                const st = byDate[d.id] || { attendees: [], headcount: 0 };
                const active = filterDate === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setFilterDate(d.id)}
                    className={`rounded-2xl p-3 border-2 text-center transition-all ${
                      active ? 'bg-kumkum text-ivory border-gold-bright shadow-royal' : 'card-royal text-sandal border-gold-antique/40'
                    }`}
                  >
                    <p className="font-display text-lg font-bold leading-tight">{d.label.replace(' 2027', '')}</p>
                    <p className={`text-xs font-bold mt-1 tabular-nums ${active ? 'text-gold-bright' : 'text-kumkum'}`}>
                      {st.headcount} guest(s)
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Names attending the selected date */}
            <div className="card-royal rounded-3xl p-5 sm:p-6 border-2 border-gold-antique/45">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-2xl font-bold text-kumkum">
                  {CONFIG.rsvpDates.find((d) => d.id === filterDate)?.label}
                </h2>
                <span className="px-3 py-1 rounded-full bg-gold-pale text-kumkum text-xs font-bold">
                  Total: {activeDateStats.headcount}
                </span>
              </div>

              {activeDateStats.attendees.length === 0 ? (
                <div className="py-8 text-center">
                  <Sparkles className="w-8 h-8 text-gold-antique mx-auto mb-2" />
                  <p className="text-sm text-sandal-muted">No confirmations for this date yet.</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {activeDateStats.attendees.map((g) => (
                    <div
                      key={g.id}
                      className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-ivory border border-gold-antique/35"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-sandal truncate">{g.name}</p>
                        {g.note && <p className="text-[11px] text-sandal-muted truncate">{g.note}</p>}
                      </div>
                      <span className="px-3 py-1 rounded-full bg-kumkum/10 text-kumkum text-xs font-bold shrink-0 tabular-nums">
                        {g.guests || 1} {Number(g.guests) === 1 ? 'guest' : 'guests'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

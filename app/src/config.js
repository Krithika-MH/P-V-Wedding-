/**
 * PUBLIC TEMPLATE CONFIGURATION
 * ------------------------------
 * This file is safe to commit to GitHub — it contains ONLY generic placeholder details.
 * To personalize the site without exposing personal info in Git:
 *   1. Create `src/config.local.js` (already in .gitignore) exporting `localConfig = { ... }`.
 *   2. Place personal couple images inside `public/personal/` (already in .gitignore).
 * Any field in `config.local.js` automatically overrides the defaults below.
 */

const BASE_CONFIG = {
  // Couple identity (generic showcase defaults for public repository)
  brideName: 'Aaradhya',
  groomName: 'Karthik',
  coupleMonogram: 'A & K',
  coupleAlbumTitle: 'Aaradhya & Karthik Wedding Album',
  couplePdfPrefix: 'AaradhyaKarthik-Wedding-Album',
  builderName: 'the wedding team',

  // Wedding date & venue (ISO with IST offset)
  weddingDateISO: '2027-01-20T09:00:00+05:30',
  weddingDateDisplay: '20 January 2027',
  thankYouAfterISO: '2027-01-22T00:00:00+05:30',

  // Two cities story
  originCity: 'Bengaluru',
  originCoords: [12.9716, 77.5946],
  venueCity: 'Srirangam',
  venueName: 'Sri Ranganathaswamy Temple Town, Srirangam',
  venueAddress: 'Srirangam, Tiruchirappalli, Tamil Nadu 620006',
  venueCoords: [10.8624, 78.6897],
  venueMapsUrl: 'https://maps.google.com/?q=Srirangam,Tiruchirappalli,Tamil+Nadu',

  // Artwork paths (public template defaults)
  coupleImage: '/couple/demo-couple.png',
  coupleFallbackImage: '/couple/demo-couple.png',
  wallpaperEmerald: '/couple/demo-couple.png',
  wallpaperMaroon: '/couple/demo-couple.png',

  // Optional custom audio file (synthesized Web Audio sounds always work as fallback)
  customNadaswaramUrl: '/audio/nadaswaram.mp3',

  // Teams
  teams: {
    bride: {
      id: 'bride',
      color: '#8B1E3F', // Kumkum maroon
      ring: '#B83359',
      soft: '#F6DDE3',
    },
    groom: {
      id: 'groom',
      color: '#1D6B80', // Peacock blue
      ring: '#2D8CA5',
      soft: '#D9EEF4',
    },
  },

  // Theme palette reference
  palette: {
    emerald: '#112A22',
    gold: '#D4AF37',
    alabaster: '#FBF8F3',
    kumkum: '#8B1E3F',
    turmeric: '#F2B632',
    peacock: '#1D6B80',
  },

  // Popular cities for RSVP searchable dropdown
  cities: [
    { name: 'Srirangam', region: 'Tamil Nadu', lat: 10.8624, lng: 78.6897 },
    { name: 'Tiruchirappalli (Trichy)', region: 'Tamil Nadu', lat: 10.7905, lng: 78.7047 },
    { name: 'Bengaluru (Bangalore)', region: 'Karnataka', lat: 12.9716, lng: 77.5946 },
    { name: 'Chennai', region: 'Tamil Nadu', lat: 13.0827, lng: 80.2707 },
    { name: 'Madurai', region: 'Tamil Nadu', lat: 9.9252, lng: 78.1198 },
    { name: 'Coimbatore', region: 'Tamil Nadu', lat: 11.0168, lng: 76.9558 },
    { name: 'Thanjavur', region: 'Tamil Nadu', lat: 10.787, lng: 79.1378 },
    { name: 'Kumbakonam', region: 'Tamil Nadu', lat: 10.9617, lng: 79.3881 },
    { name: 'Salem', region: 'Tamil Nadu', lat: 11.6643, lng: 78.146 },
    { name: 'Mysuru', region: 'Karnataka', lat: 12.2958, lng: 76.6394 },
    { name: 'Hyderabad', region: 'Telangana', lat: 17.385, lng: 78.4867 },
    { name: 'Kochi', region: 'Kerala', lat: 9.9312, lng: 76.2673 },
    { name: 'Thiruvananthapuram', region: 'Kerala', lat: 8.5241, lng: 76.9366 },
    { name: 'Mumbai', region: 'Maharashtra', lat: 19.076, lng: 72.8777 },
    { name: 'Pune', region: 'Maharashtra', lat: 18.5204, lng: 73.8567 },
    { name: 'New Delhi', region: 'Delhi', lat: 28.6139, lng: 77.209 },
    { name: 'Kolkata', region: 'West Bengal', lat: 22.5726, lng: 88.3639 },
    { name: 'Singapore', region: 'International', lat: 1.3521, lng: 103.8198 },
    { name: 'Dubai', region: 'UAE', lat: 25.2048, lng: 55.2708 },
    { name: 'London', region: 'UK', lat: 51.5072, lng: -0.1276 },
    { name: 'San Francisco', region: 'USA', lat: 37.7749, lng: -122.4194 },
    { name: 'New York', region: 'USA', lat: 40.7128, lng: -74.006 },
    { name: 'Sydney', region: 'Australia', lat: -33.8688, lng: 151.2093 },
    { name: 'Toronto', region: 'Canada', lat: 43.6532, lng: -79.3832 },
  ],

  // Event tags for Album organization & chapters (no timeline shown!)
  eventTags: [
    { id: 'all', key: 'album.tagAll' },
    { id: 'muhurtham', key: 'album.tagMuhurtham' },
    { id: 'reception', key: 'album.tagReception' },
    { id: 'nalangu', key: 'album.tagNalangu' },
    { id: 'family', key: 'album.tagFamily' },
    { id: 'candid', key: 'album.tagCandid' },
  ],

  // Fun caption chips (keys map to i18n)
  captionChipKeys: [
    'album.chip1',
    'album.chip2',
    'album.chip3',
    'album.chip4',
    'album.chip5',
    'album.chip6',
  ],

  // Photo Bingo 3x3 items (keys map to i18n)
  bingoKeys: [
    'bingo.item1',
    'bingo.item2',
    'bingo.item3',
    'bingo.item4',
    'bingo.item5',
    'bingo.item6',
    'bingo.item7',
    'bingo.item8',
    'bingo.item9',
  ],

  // Trivia questions (8 fun questions — customize in config.local.js)
  trivia: [
    { id: 1, qKey: 'trivia.q1', opts: ['trivia.q1a', 'trivia.q1b', 'trivia.q1c', 'trivia.q1d'], answer: 0 },
    { id: 2, qKey: 'trivia.q2', opts: ['trivia.q2a', 'trivia.q2b', 'trivia.q2c', 'trivia.q2d'], answer: 2 },
    { id: 3, qKey: 'trivia.q3', opts: ['trivia.q3a', 'trivia.q3b', 'trivia.q3c', 'trivia.q3d'], answer: 1 },
    { id: 4, qKey: 'trivia.q4', opts: ['trivia.q4a', 'trivia.q4b', 'trivia.q4c', 'trivia.q4d'], answer: 0 },
    { id: 5, qKey: 'trivia.q5', opts: ['trivia.q5a', 'trivia.q5b', 'trivia.q5c', 'trivia.q5d'], answer: 3 },
    { id: 6, qKey: 'trivia.q6', opts: ['trivia.q6a', 'trivia.q6b', 'trivia.q6c', 'trivia.q6d'], answer: 1 },
    { id: 7, qKey: 'trivia.q7', opts: ['trivia.q7a', 'trivia.q7b', 'trivia.q7c', 'trivia.q7d'], answer: 0 },
    { id: 8, qKey: 'trivia.q8', opts: ['trivia.q8a', 'trivia.q8b', 'trivia.q8c', 'trivia.q8d'], answer: 2 },
  ],

  // Family Recipe Card inside the Digital Thamboolam sealed letter
  familyRecipe: {
    title: 'Degree Filter Coffee (Davara-Tumbler)',
    subtitle: 'Trichy–Bengaluru House Blend',
    prepTime: '10 mins',
    serves: '2 cups',
    ingredients: [
      '2 tbsp freshly ground coffee (80% Arabica, 20% chicory)',
      '120 ml boiling hot water',
      '200 ml full-cream milk, boiled frothy',
      '2 tsp raw cane sugar (or to taste)',
    ],
    steps: [
      'Press coffee powder lightly in the upper brass filter chamber.',
      'Pour boiling water, cover, and wait 8 minutes for thick first decoction.',
      'Warm milk with sugar until bubbling; stir in 3 tbsp rich decoction.',
      'Pull high between davara and tumbler until crowned with golden foam.',
    ],
    secretTip: 'Served best alongside morning jasmine, old film songs, and warm conversation.',
  },
};

// Auto-load optional gitignored personal overrides without breaking public builds
const localModules = import.meta.glob('./config.local.js', { eager: true });
const localOverride = localModules['./config.local.js']?.localConfig || {};

export const CONFIG = {
  ...BASE_CONFIG,
  ...localOverride,
  teams: { ...BASE_CONFIG.teams, ...(localOverride.teams || {}) },
  palette: { ...BASE_CONFIG.palette, ...(localOverride.palette || {}) },
  familyRecipe: { ...BASE_CONFIG.familyRecipe, ...(localOverride.familyRecipe || {}) },
};

// Environment helpers (public values only)
export const ENV = {
  appsScriptUrl: (import.meta.env.VITE_APPS_SCRIPT_URL || '').trim(),
  inviteVideoDriveId: (import.meta.env.VITE_INVITE_VIDEO_DRIVE_ID || '').trim(),
  publicAlbumFolderUrl: (import.meta.env.VITE_PUBLIC_ALBUM_FOLDER_URL || '').trim(),
  thankYouVideoDriveId: (import.meta.env.VITE_THANKYOU_VIDEO_DRIVE_ID || '').trim(),
  forceThankYouMode: String(import.meta.env.VITE_THANK_YOU_MODE || '').toLowerCase() === 'true',
};

export function isThankYouActive() {
  if (ENV.forceThankYouMode) return true;
  return Date.now() >= new Date(CONFIG.thankYouAfterISO).getTime();
}

export function isWeddingDayActive() {
  const now = new Date();
  const wd = new Date(CONFIG.weddingDateISO);
  return (
    now.getFullYear() === wd.getFullYear() &&
    now.getMonth() === wd.getMonth() &&
    now.getDate() === wd.getDate()
  );
}

/**
 * PUBLIC TEMPLATE CONFIGURATION (Sanitized for GitHub)
 * Personal details override automatically via gitignored `src/config.local.js`.
 */

const BASE_CONFIG = {
  brideName: 'Aaradhya',
  groomName: 'Karthik',
  coupleMonogram: 'A & K',
  coupleAlbumTitle: 'Aaradhya & Karthik Wedding Album',
  couplePdfPrefix: 'Wedding-Album',
  builderName: 'the wedding team',

  weddingDateISO: '2027-01-20T09:00:00+05:30',
  weddingDateDisplay: '20 January 2027',
  thankYouAfterISO: '2027-01-22T00:00:00+05:30',

  // Flexible date-wise RSVP options (edit dates anytime — no function names required!)
  rsvpDates: [
    { id: '2027-01-18', label: '18 Jan 2027', day: 'Monday' },
    { id: '2027-01-19', label: '19 Jan 2027', day: 'Tuesday' },
    { id: '2027-01-20', label: '20 Jan 2027', day: 'Wednesday • Wedding Day' },
  ],

  // Artwork paths (public defaults)
  coupleImage: '/couple/demo-couple.png',
  coupleFallbackImage: '/couple/demo-couple.png',
  wallpaperEmerald: '/couple/demo-couple.png',
  wallpaperMaroon: '/couple/demo-couple.png',
  royalSilkBackdrop: '/og-cover.png',
  ritualOonjalImage: '/og-cover.png',
  ritualMuhurthamImage: '/og-cover.png',
  customNadaswaramUrl: '/audio/nadaswaram.mp3',

  // Clean royal mangalagaram palette reference
  palette: {
    ivory: '#FAF4E8',
    kumkum: '#7A1833',
    gold: '#C6972E',
    turmeric: '#D99520',
    peacock: '#1C5C69',
    leaf: '#235A42',
    sandal: '#2B1A13',
  },

  // Simple generic album filter tags (no split functions / no chapters!)
  eventTags: [
    { id: 'all', key: 'album.tagAll' },
    { id: 'bride', key: 'album.tagBride' },
    { id: 'groom', key: 'album.tagGroom' },
    { id: 'candids', key: 'album.tagCandids' },
    { id: 'look', key: 'album.tagLook' },
    { id: 'venue', key: 'album.tagVenue' },
    { id: 'feast', key: 'album.tagFeast' },
    { id: 'rituals', key: 'album.tagRituals' },
  ],

  // Clean generic Photo Bingo 3x3 items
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

  // Sacred Tamil Wedding Rituals highlighted cinematically (no timeline!)
  rituals: [
    { id: 'kaashi', tamil: 'காசி யாத்ரா', title: 'Kaashi Yaatra', desc: 'A playful traditional procession where the bride’s family persuades the groom to embrace grihastha life.', imageKey: 'ritualOonjalImage' },
    { id: 'maalai', tamil: 'மாலை மாற்றல்', title: 'Maalai Maatral', desc: 'Exchanging fragrant jasmine and rose garlands three times amidst laughter and cheers.', imageKey: 'ritualOonjalImage' },
    { id: 'oonjal', tamil: 'ஊஞ்சல்', title: 'Oonjal', desc: 'Gently swaying on a flower-decked swing while elders sing traditional lullabies and bless the couple.', imageKey: 'ritualOonjalImage' },
    { id: 'muhurtham', tamil: 'முகூர்த்தம்', title: 'Muhurtham & Thaali', desc: 'The sacred golden moment beneath the temple blessing, accompanied by auspicious Nadaswaram & Thavil.', imageKey: 'ritualMuhurthamImage' },
    { id: 'saptapadi', tamil: 'சப்தபதி', title: 'Saptapadi', desc: 'Seven sacred steps together around the ceremonial fire, promising friendship, harmony, and lifelong grace.', imageKey: 'ritualMuhurthamImage' },
    { id: 'arundhati', tamil: 'அருந்ததி', title: 'Arundhati', desc: 'Gazing skyward together towards the twin stars — timeless symbols of devotion and partnership.', imageKey: 'ritualMuhurthamImage' },
  ],

  // Traditional Sweet Recipe inside Digital Thamboolam Sealed Letter
  familyRecipe: {
    title: 'Sakkara Pongal (Temple Sweet Pongal)',
    subtitle: 'Traditional Auspicious Celebration Sweet',
    prepTime: '30 mins',
    serves: '4 bowls',
    ingredients: [
      '1 cup raw rice + ¼ cup yellow moong dal',
      '1½ cups powdered jaggery, melted & strained',
      '4 tbsp pure cow ghee',
      'Cashews, golden raisins, cardamom & a pinch of edible camphor',
    ],
    steps: [
      'Dry roast moong dal until gently fragrant, then pressure cook with rice and 3½ cups water until soft.',
      'Stir in warm strained jaggery syrup over low flame until glossy and rich.',
      'Fold in cardamom powder, a tiny pinch of edible camphor, and golden ghee-roasted cashews & raisins.',
      'Serve warm with auspicious blessings.',
    ],
    secretTip: 'Offered with love to celebrate bright new beginnings.',
  },
};

const localModules = import.meta.glob('./config.local.js', { eager: true });
const localOverride = localModules['./config.local.js']?.localConfig || {};

export const CONFIG = {
  ...BASE_CONFIG,
  ...localOverride,
  palette: { ...BASE_CONFIG.palette, ...(localOverride.palette || {}) },
  familyRecipe: { ...BASE_CONFIG.familyRecipe, ...(localOverride.familyRecipe || {}) },
};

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

/**
 * Clean, XML-safe artistic sample placeholders shown ONLY when VITE_APPS_SCRIPT_URL is blank.
 * Zero fake family taglines — polaroids show simple timestamps unless a guest writes a note!
 */

function escapeXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function makeRoyalArtCard(label, bg1, bg2, accent = '#C6972E', glyph = 'lotus') {
  const icon =
    glyph === 'lamp'
      ? `<path d="M400 205c16 30 24 46 24 64a24 24 0 1 1-48 0c0-18 8-34 24-64z" fill="#E5A12A"/><path d="M312 288h176c-12 38-42 58-88 58s-76-20-88-58z" fill="${accent}"/><rect x="387" y="344" width="26" height="92" rx="8" fill="${accent}"/><path d="M326 456c20-26 48-34 74-34s54 8 74 34z" fill="${accent}"/>`
      : glyph === 'gopuram'
        ? `<path d="M342 456l18-190h80l18 190z" fill="${accent}" opacity="0.92"/><rect x="368" y="236" width="64" height="30" rx="5" fill="#F3E3B3"/><line x1="356" y1="306" x2="444" y2="306" stroke="${bg1}" stroke-width="6"/><line x1="350" y1="360" x2="450" y2="360" stroke="${bg1}" stroke-width="6"/><line x1="345" y1="414" x2="455" y2="414" stroke="${bg1}" stroke-width="6"/>`
        : `<circle cx="400" cy="325" r="94" fill="none" stroke="${accent}" stroke-width="4" opacity="0.55"/><path d="M400 236c34 46 48 78 48 106a48 48 0 1 1-96 0c0-28 14-60 48-106z" fill="${accent}" opacity="0.9"/><path d="M400 272c22 32 32 54 32 74a32 32 0 1 1-64 0c0-20 10-42 32-74z" fill="#FAF4E8"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
    <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs>
    <rect width="800" height="600" fill="url(#bg)"/>
    <rect x="28" y="28" width="744" height="544" rx="18" fill="none" stroke="${accent}" stroke-width="3" opacity="0.5"/>
    ${icon}
    <text x="400" y="520" text-anchor="middle" fill="#FAF4E8" font-family="Georgia, serif" font-size="30" font-weight="600">${escapeXml(label)}</text>
  </svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

export const DEMO_PHOTOS = [
  {
    id: 'demo-1',
    name: 'Guest Photo',
    caption: '',
    eventTag: 'venue',
    hearts: 12,
    timestamp: '2027-01-20T09:15:00+05:30',
    width: 4,
    height: 3,
    mimeType: 'image/svg+xml',
    thumbUrl: makeRoyalArtCard('Venue & Decor', '#7A1833', '#521023', '#E0B84C', 'gopuram'),
    fullUrl: makeRoyalArtCard('Venue & Decor', '#7A1833', '#521023', '#E0B84C', 'gopuram'),
  },
  {
    id: 'demo-2',
    name: 'Guest Photo',
    caption: '',
    eventTag: 'rituals',
    hearts: 18,
    timestamp: '2027-01-20T09:42:00+05:30',
    width: 4,
    height: 3,
    mimeType: 'image/svg+xml',
    thumbUrl: makeRoyalArtCard('Sacred Rituals', '#1C5C69', '#123D46', '#E0B84C', 'lamp'),
    fullUrl: makeRoyalArtCard('Sacred Rituals', '#1C5C69', '#123D46', '#E0B84C', 'lamp'),
  },
  {
    id: 'demo-3',
    name: 'Guest Photo',
    caption: '',
    eventTag: 'bride',
    hearts: 15,
    timestamp: '2027-01-20T10:05:00+05:30',
    width: 4,
    height: 3,
    mimeType: 'image/svg+xml',
    thumbUrl: makeRoyalArtCard('Bride Side', '#9B4D18', '#6B2F0C', '#F3E3B3', 'lotus'),
    fullUrl: makeRoyalArtCard('Bride Side', '#9B4D18', '#6B2F0C', '#F3E3B3', 'lotus'),
  },
  {
    id: 'demo-4',
    name: 'Guest Photo',
    caption: '',
    eventTag: 'groom',
    hearts: 14,
    timestamp: '2027-01-20T10:22:00+05:30',
    width: 4,
    height: 3,
    mimeType: 'image/svg+xml',
    thumbUrl: makeRoyalArtCard('Groom Side', '#235A42', '#143828', '#E0B84C', 'lotus'),
    fullUrl: makeRoyalArtCard('Groom Side', '#235A42', '#143828', '#E0B84C', 'lotus'),
  },
  {
    id: 'demo-5',
    name: 'Guest Photo',
    caption: '',
    eventTag: 'candids',
    hearts: 20,
    timestamp: '2027-01-20T10:48:00+05:30',
    width: 4,
    height: 3,
    mimeType: 'image/svg+xml',
    thumbUrl: makeRoyalArtCard('Candids', '#6E2B4B', '#45182E', '#F3E3B3', 'lamp'),
    fullUrl: makeRoyalArtCard('Candids', '#6E2B4B', '#45182E', '#F3E3B3', 'lamp'),
  },
  {
    id: 'demo-6',
    name: 'Guest Photo',
    caption: '',
    eventTag: 'feast',
    hearts: 16,
    timestamp: '2027-01-20T12:15:00+05:30',
    width: 4,
    height: 3,
    mimeType: 'image/svg+xml',
    thumbUrl: makeRoyalArtCard('Wedding Feast', '#8C6216', '#5E3F0A', '#FAF4E8', 'lamp'),
    fullUrl: makeRoyalArtCard('Wedding Feast', '#8C6216', '#5E3F0A', '#FAF4E8', 'lamp'),
  },
];

export const DEMO_WISHES = [
  {
    id: 'w-1',
    name: 'Family & Friends',
    type: 'text',
    text: 'வாழ்க வளமுடன்! Wishing you a lifetime of love, harmony, and auspicious joy.',
    color: 'turmeric',
    sticker: 'jasmine',
    timestamp: '2027-01-20T09:10:00+05:30',
  },
  {
    id: 'w-2',
    name: 'Well-Wisher',
    type: 'text',
    text: 'மணமக்களுக்கு வாழ்த்துக்கள்! May your new journey together shine brighter every single day.',
    color: 'jasmine',
    sticker: 'lamp',
    timestamp: '2027-01-20T09:35:00+05:30',
  },
];

export const DEMO_RSVPS = [];
export const DEMO_TRIVIA = [];

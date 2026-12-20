/**
 * Artistic SVG-rendered sample data shown ONLY when VITE_APPS_SCRIPT_URL is empty
 * (so the preview site & public GitHub demo look gorgeous out of the box!).
 * Contains ZERO personal names or personal photos.
 */

function makeArtCardDataUrl(title, sub, bg1, bg2, accent = '#D4AF37', icon = 'lotus') {
  const glyph =
    icon === 'lamp'
      ? `<path d="M400 220c14 26 22 40 22 56a22 22 0 1 1-44 0c0-16 8-30 22-56z" fill="#F2B632"/><path d="M320 296h160c-10 34-36 52-80 52s-70-18-80-52z" fill="${accent}"/><rect x="388" y="346" width="24" height="90" rx="8" fill="${accent}"/><path d="M332 456c18-24 44-32 68-32s50 8 68 32z" fill="${accent}"/>`
      : icon === 'coffee'
        ? `<path d="M330 300h140v55c0 44-30 75-70 75s-70-31-70-75v-55z" fill="${accent}"/><ellipse cx="400" cy="300" rx="70" ry="14" fill="#F6E8B1"/><path d="M312 426h176c-12 28-44 40-88 40s-76-12-88-40z" fill="#A8892B"/><path d="M372 252c-10-18 10-30 0-48M400 242c-10-18 10-30 0-48M428 252c-10-18 10-30 0-48" stroke="#F6E8B1" stroke-width="5" fill="none" stroke-linecap="round"/>`
        : icon === 'gopuram'
          ? `<path d="M350 450l14-180h72l14 180z" fill="${accent}" opacity="0.92"/><rect x="372" y="242" width="56" height="28" rx="4" fill="#F6E8B1"/><line x1="362" y1="305" x2="438" y2="305" stroke="${bg1}" stroke-width="5"/><line x1="357" y1="355" x2="443" y2="355" stroke="${bg1}" stroke-width="5"/><line x1="352" y1="405" x2="448" y2="405" stroke="${bg1}" stroke-width="5"/>`
          : `<circle cx="400" cy="330" r="88" fill="none" stroke="${accent}" stroke-width="4" opacity="0.6"/><path d="M400 248c32 42 46 72 46 98a46 46 0 1 1-92 0c0-26 14-56 46-98z" fill="${accent}" opacity="0.9"/><path d="M400 278c20 30 30 50 30 68a30 30 0 1 1-60 0c0-18 10-38 30-68z" fill="#F6E8B1"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
    <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs>
    <rect width="800" height="600" fill="url(#bg)"/>
    <rect x="26" y="26" width="748" height="548" rx="18" fill="none" stroke="${accent}" stroke-width="3" opacity="0.45"/>
    ${glyph}
    <text x="400" y="510" text-anchor="middle" fill="#FBF8F3" font-family="Georgia, serif" font-size="30" font-weight="600">${title}</text>
    <text x="400" y="544" text-anchor="middle" fill="#F6E8B1" font-family="sans-serif" font-size="18" opacity="0.85">${sub}</text>
  </svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

export const DEMO_PHOTOS = [
  {
    id: 'demo-1',
    name: 'Lakshmi',
    caption: 'Dawn bells at the Raja Gopuram',
    eventTag: 'muhurtham',
    hearts: 24,
    width: 4,
    height: 3,
    mimeType: 'image/svg+xml',
    thumbUrl: makeArtCardDataUrl('Morning Muhurtham', 'Srirangam dawn glow', '#112A22', '#235143', '#D4AF37', 'gopuram'),
    fullUrl: makeArtCardDataUrl('Morning Muhurtham', 'Srirangam dawn glow', '#112A22', '#235143', '#D4AF37', 'gopuram'),
  },
  {
    id: 'demo-2',
    name: 'Raghav',
    caption: 'First degree filter coffee of the day!',
    eventTag: 'candid',
    hearts: 19,
    width: 4,
    height: 3,
    mimeType: 'image/svg+xml',
    thumbUrl: makeArtCardDataUrl('Filter Coffee Club', 'Hot & frothy davara', '#4A2C1D', '#8B1E3F', '#F2B632', 'coffee'),
    fullUrl: makeArtCardDataUrl('Filter Coffee Club', 'Hot & frothy davara', '#4A2C1D', '#8B1E3F', '#F2B632', 'coffee'),
  },
  {
    id: 'demo-3',
    name: 'Meenakshi',
    caption: 'Lighting the kuthuvilakku together',
    eventTag: 'muhurtham',
    hearts: 31,
    width: 4,
    height: 3,
    mimeType: 'image/svg+xml',
    thumbUrl: makeArtCardDataUrl('The Brass Lamp', 'Auspicious beginnings', '#0B1D17', '#66142D', '#F0CF65', 'lamp'),
    fullUrl: makeArtCardDataUrl('The Brass Lamp', 'Auspicious beginnings', '#0B1D17', '#66142D', '#F0CF65', 'lamp'),
  },
  {
    id: 'demo-4',
    name: 'Arvind',
    caption: 'Mallipoo & silk sarees everywhere',
    eventTag: 'reception',
    hearts: 27,
    width: 4,
    height: 3,
    mimeType: 'image/svg+xml',
    thumbUrl: makeArtCardDataUrl('Jasmine Evening', 'Kanjeevaram gold glow', '#1D4A56', '#112A22', '#D4AF37', 'lotus'),
    fullUrl: makeArtCardDataUrl('Jasmine Evening', 'Kanjeevaram gold glow', '#1D4A56', '#112A22', '#D4AF37', 'lotus'),
  },
  {
    id: 'demo-5',
    name: 'Divya',
    caption: 'All cousins squeezed onto one bench!',
    eventTag: 'family',
    hearts: 22,
    width: 4,
    height: 3,
    mimeType: 'image/svg+xml',
    thumbUrl: makeArtCardDataUrl('Family Portrait', 'Two cities, one joy', '#8B1E3F', '#4F1123', '#F6E8B1', 'lotus'),
    fullUrl: makeArtCardDataUrl('Family Portrait', 'Two cities, one joy', '#8B1E3F', '#4F1123', '#F6E8B1', 'lotus'),
  },
  {
    id: 'demo-6',
    name: 'Suresh',
    caption: 'Laughter during the Nalangu games',
    eventTag: 'nalangu',
    hearts: 18,
    width: 4,
    height: 3,
    mimeType: 'image/svg+xml',
    thumbUrl: makeArtCardDataUrl('Nalangu Fun', 'Smiles & turmeric glow', '#6E4E14', '#112A22', '#F2B632', 'lamp'),
    fullUrl: makeArtCardDataUrl('Nalangu Fun', 'Smiles & turmeric glow', '#6E4E14', '#112A22', '#F2B632', 'lamp'),
  },
];

export const DEMO_WISHES = [
  {
    id: 'w-1',
    name: 'Lakshmi Paati',
    type: 'text',
    text: 'வாழ்க வளமுடன்! May your home always be filled with jasmine, laughter, and warm filter coffee.',
    color: 'turmeric',
    sticker: 'jasmine',
    timestamp: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
  },
  {
    id: 'w-2',
    name: 'Arvind & Divya',
    type: 'text',
    text: 'मணமக்களுக்கு வாழ்த்துக்கள்! Counting down the days till we celebrate together in Srirangam!',
    color: 'jasmine',
    sticker: 'kolam',
    timestamp: new Date(Date.now() - 3600 * 1000 * 3).toISOString(),
  },
  {
    id: 'w-3',
    name: 'Neha from Bengaluru',
    type: 'text',
    text: 'So excited for the Kanjeevaram sarees, the music, and the wedding feast. Endless love to you both!',
    color: 'kumkum',
    sticker: 'heart',
    timestamp: new Date(Date.now() - 3600 * 1000 * 1.5).toISOString(),
  },
  {
    id: 'w-4',
    name: 'Sundar Uncle',
    type: 'text',
    text: 'Two wonderful families coming together under the temple sky. Wishing you decades of harmony!',
    color: 'mint',
    sticker: 'jasmine',
    timestamp: new Date(Date.now() - 1800 * 1000).toISOString(),
  },
];

export const DEMO_RSVPS = [
  { id: 'r-1', name: 'Lakshmi', team: 'bride', city: 'Tiruchirappalli (Trichy)', lat: 10.7905, lng: 78.7047, guests: 3, attending: 'yes', checkedIn: true },
  { id: 'r-2', name: 'Raghav', team: 'groom', city: 'Bengaluru (Bangalore)', lat: 12.9716, lng: 77.5946, guests: 2, attending: 'yes', checkedIn: false },
  { id: 'r-3', name: 'Anitha', team: 'bride', city: 'Chennai', lat: 13.0827, lng: 80.2707, guests: 4, attending: 'yes', checkedIn: true },
  { id: 'r-4', name: 'Vikram S.', team: 'groom', city: 'Mysuru', lat: 12.2958, lng: 76.6394, guests: 2, attending: 'yes', checkedIn: false },
  { id: 'r-5', name: 'Meenakshi', team: 'bride', city: 'Madurai', lat: 9.9252, lng: 78.1198, guests: 3, attending: 'yes', checkedIn: false },
  { id: 'r-6', name: 'Kiran', team: 'groom', city: 'Hyderabad', lat: 17.385, lng: 78.4867, guests: 2, attending: 'maybe', checkedIn: false },
  { id: 'r-7', name: 'Priya & Sam', team: 'bride', city: 'Singapore', lat: 1.3521, lng: 103.8198, guests: 2, attending: 'blessings', checkedIn: false },
  { id: 'r-8', name: 'Deepak', team: 'groom', city: 'Coimbatore', lat: 11.0168, lng: 76.9558, guests: 2, attending: 'yes', checkedIn: true },
  { id: 'r-9', name: 'Shreya', team: 'bride', city: 'Kochi', lat: 9.9312, lng: 76.2673, guests: 1, attending: 'yes', checkedIn: false },
];

export const DEMO_TRIVIA = [
  { id: 't-1', name: 'Anitha', score: 8, total: 8, team: 'bride' },
  { id: 't-2', name: 'Raghav', score: 7, total: 8, team: 'groom' },
  { id: 't-3', name: 'Divya', score: 6, total: 8, team: 'bride' },
];

# Royal South Indian Wedding — Interactive Web Experience

A free, ad-free, watermark-free, multilingual South Indian wedding web application built with **React, Vite, Tailwind CSS, Framer Motion, GSAP, Lenis, Leaflet, jsPDF, and Google Apps Script**.

> **Privacy Note:** This public repository contains **only generic template code and sample artwork**. Personal names, real photographs, `.env` values, Google Drive folder IDs, and private PINs are strictly gitignored via `src/config.local.js`, `public/personal/`, and `.env`.

## Preview

![App UI Showcase](docs/previews/app-showcase.png)

![Royal Tamil Wedding Backdrop](docs/previews/banner-preview.png)

---

## Key Features

- **6 Languages (Instant Switching, No Reload):** தமிழ் (Tamil), English, ಕನ್ನಡ (Kannada), తెలుగు (Telugu), हिन्दी (Hindi), മലയാളം (Malayalam). Detects browser language automatically and waits for Noto Indic fonts (`document.fonts.load`) before drawing any canvas card or PDF.
  > *Translation note:* All JSON strings in `app/src/i18n/` use warm, natural phrasing. Please ask a native speaker to proofread each language file before sending your live invite.
- **Film-Style Cinematic Opening:** Language title card → Brass *Kuthuvilakku* lamp ignition with rising canvas embers & rays → Self-drawing *Sikku Kolam* → Rising *Srirangam Raja Gopuram* over flowing Kaveri dawn sky → Carved temple doors swinging open into the hero. Always skippable, plays once per device, replayable from footer, automatic lite-mode on low-end phones or `prefers-reduced-motion`.
- **Animated Couple in Gold Arch:** Gentle float, swaying jasmine strands, golden sparkles, tilt parallax, and tap-to-shower petals + heart pop.
- **Zero-Download Web Audio Sound Design:** Synthesized lamp ignition, bronze temple bell, soft nadaswaram-inspired swell, thavil tap, wish-pin "thunk", silk wipe & chimes (with optional custom MP3 overlay and always-visible mute toggle).
- **Live Countdown & Two-Cities Easter Eggs:** Top bar countdown auto-switches on the wedding day and after the wedding into Thank-You mode. Tap either city on the route strip for a filter-coffee or temple-bell surprise.
- **Invite Video:** Embedded Google Drive player inside a golden gopuram-arch frame with fallback Drive link.
- **3-Step RSVP & Stylized Map Wall:** Team selection, searchable city dropdown, optional round-cropped selfie or Digi Me avatar, emerald-and-gold Leaflet map with OSM attribution, city clustering, animated golden route arc, Team Tug-of-War bar, and wedding-day *"I've reached!"* check-in.
- **Guest Album (Two Views + Projector Slideshow + Family PIN):**
  - Chunked uploads (compresses images to max 2000px JPEG @ 0.82, retries failed chunks, HEIC tip, 60s/100MB video cap).
  - *Public Album* (Polaroid Garland with swaying jasmine & 3D flip **or** embossed Family Album book with page-flip chapters).
  - *Private Family Drop* (dump-only for guests; viewed only after server-verified 4-digit PIN).
  - Live 20s polling with *"X new memories"* pill + Ken Burns full-screen projector Slideshow mode.
- **Custom Wedding Album PDF Builder:** 4-step guided flow (Pick up to 30 / Auto-pick → Style: *Kanjeevaram Classic*, *Modern Editorial*, or *Polaroid Scrapbook* → Preview & reorder → Bind & download print-ready Square or A4 PDF rendered via canvas to preserve Indic scripts perfectly!).
- **Wishes Bulletin Board:** Warm kraft board with pinned sticky notes (Indic typing, blessing starters, colours, stickers, thunk sound), voice blessings (≤20s), video wishes (≤30s), and downloadable keepsake cards.
- **Digi Me Avatar Maker & Digi Polaroid Studio:** Customizable illustrated guest avatar (non-gender-assuming, pattu saree / silk veshti / kurta / lehenga / suit, glasses, jewellery, jasmine, turban, bindi/tilak), *"Surprise me"*, *"Match my team"*, free in-browser *"Toon my selfie"* filter, and shareable polaroids beside the couple.
- **Digital Thamboolam Ritual:** Silk-wrapped tray unwraps into 6 sacred gifts (*Coconut → Kolam Blessing Card, Betel Leaves → Year Fortune, Manjal & Kumkum → Avatar Tilak Blessing, Jasmine → Polaroid Garland Frame, Bangles → 2 Phone Wallpapers, Sealed Letter → Couple Note & Family Recipe Card*) + **"Download everything (.zip)"**.
- **Little Extras & Thank-You Mode:** 8-question Couple Trivia with leaderboard, 3×3 Photo Bingo linked to album upload, post-wedding Feedback, and full Thank-You experience with personalized matched thank-you card PNG generator.
- **Installable PWA:** Offline shell service worker, Open Graph / WhatsApp preview tags, accessible 48px tap targets, safe-area padding, and a *"Larger text"* toggle.

---

## Project Structure

```text
├── backend/
│   ├── Code.gs                        # Google Apps Script serverless backend
│   ├── appsscript.json                # Apps Script manifest
│   └── script-properties.example.txt  # Server-side secret property names
├── app/
│   ├── .env.example                   # Public frontend env vars template
│   ├── public/
│   │   ├── couple/                    # Generic template artwork
│   │   ├── personal/                  # GITIGNORED — your private photos & art
│   │   ├── audio/                     # Optional royalty-free nadaswaram.mp3
│   │   ├── icons/                     # PWA icon
│   │   └── og-cover.png               # Social preview banner
│   └── src/
│       ├── config.js                  # Generic public defaults (safe for Git)
│       ├── config.local.js            # GITIGNORED — your personal overrides
│       ├── i18n/                      # 6 language JSON files (ta, en, kn, te, hi, ml)
│       ├── utils/                     # Sound, kolam, canvas, PDF/ZIP, API, image utils
│       ├── components/                # Opening, SVGs, Avatar, Couple, Layout
│       └── pages/                     # Home, RSVP, Album, Wishes, Take-Home, Thank-You
└── docs/previews/                     # Sanitized showcase screenshots
```

---

## Quick Setup Guide (100% Free Hosting)

### 1. Google Drive & Google Sheet
1. Create 3 folders in Google Drive:
   - `Public_Album` → Share as **Anyone with the link → Viewer**. Upload your invite video here.
   - `Private_Family_Drop` → Keep **Restricted / Private**.
   - `Wishes_Media` → Share as **Anyone with the link → Viewer** (so voice/video wishes play).
2. Create a new Google Sheet (tabs are auto-created on first run). Copy its **Sheet ID** from the URL.

### 2. Deploy Google Apps Script Backend
1. Go to [script.google.com](https://script.google.com) → **New project**.
2. Paste the contents of `backend/Code.gs`.
3. Open **Project Settings → Script Properties** and add:
   - `PUBLIC_FOLDER_ID`
   - `PRIVATE_FOLDER_ID`
   - `WISHES_FOLDER_ID`
   - `SHEET_ID`
   - `FAMILY_PIN` (your 4-digit secret PIN — never put this in frontend `.env`!)
4. Click **Deploy → New deployment → Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Copy the resulting Web App URL (`/exec`).

### 3. Configure Frontend Locally
1. `cd app && npm install`
2. Copy `.env.example` → `.env` and fill in public values only:
   - `VITE_APPS_SCRIPT_URL`
   - `VITE_INVITE_VIDEO_DRIVE_ID`
   - `VITE_PUBLIC_ALBUM_FOLDER_URL`
   - `VITE_THANKYOU_VIDEO_DRIVE_ID` (optional)
   - `VITE_THANK_YOU_MODE` (`false` by default; `true` forces Thank-You mode)
3. Create `app/src/config.local.js` (gitignored) exporting `export const localConfig = { brideName: '...', groomName: '...', ... };`.
4. Place personal photos/illustrations inside `app/public/personal/` (gitignored).

### 4. Host Free on Cloudflare Pages (Direct Upload, No GitHub Needed)
1. Run `npm run build` inside `/app`.
2. Log in to [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages → Create → Pages → Upload assets**.
3. Drag and drop the **`app/dist`** folder and click **Deploy**.
4. Optionally connect a free `*.pages.dev` subdomain or custom domain under **Custom domains**.

---

## 10-Point Real-Phone Pre-Launch Checklist
1. Open the live URL on iOS Safari & Android Chrome — no horizontal scroll at 360px & 390px.
2. Language title card appears once, remembers choice, and Globe icon switches all text without reload.
3. Tap the brass lamp — flame lights, embers rise, sound starts gently, and mute toggle works.
4. Skip button and Footer *"Replay opening"* both work smoothly.
5. Invite video plays cleanly inside the golden arch and *"Open in Drive"* opens fallback.
6. RSVP submits a pin, refreshes on the map wall, and *"I've reached!"* increments live counters.
7. Upload 1 public photo and 1 private photo; verify private photo only appears after entering the 4-digit PIN.
8. Wishes board accepts Tamil/Indic text, voice note, and downloads keepsake card.
9. Digital Thamboolam unwraps all 6 gifts, opens wallpapers, and downloads the `.zip` bundle.
10. PDF Album Builder creates a crisp downloadable PDF with 24 photos (check Indic font clarity, file size < 25MB, and WhatsApp share sheet).

## Multilingual & PDF Verification Checklist
- [ ] Test **Tamil (தமிழ்)**, **English**, **Kannada (ಕನ್ನಡ)**, **Telugu (తెలుగు)**, **Hindi (हिन्दी)**, and **Malayalam (മലയാളം)** on real mobile screens for glyph shaping, line wrapping, and canvas Blessing/Thank-You cards.
- [ ] Test the PDF Album Builder with **24 photos** across *Kanjeevaram Classic*, *Modern Editorial*, and *Polaroid Scrapbook* in both Square and A4 formats.

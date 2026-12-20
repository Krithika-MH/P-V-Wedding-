import { jsPDF } from 'jspdf';
import JSZip from 'jszip';
import { CONFIG } from '../config.js';
import { drawKolamOnCanvas } from './kolam.js';
import { ensureLanguageFontLoaded } from '../i18n/index.jsx';
import { fetchPhotosBase64 } from './api.js';

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = src;
  });
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = String(text || '').split(/\s+/);
  let line = '';
  let currY = y;
  for (let i = 0; i < words.length; i++) {
    const test = line ? line + ' ' + words[i] : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, currY);
      line = words[i];
      currY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, currY);
  return currY + lineHeight;
}

function drawTempleFrame(ctx, w, h, pad = 42, color = '#D4AF37') {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
  ctx.lineWidth = 1.6;
  ctx.globalAlpha = 0.7;
  ctx.strokeRect(pad + 14, pad + 14, w - (pad + 14) * 2, h - (pad + 14) * 2);
  // Corner diamond rosettes
  const corners = [
    [pad + 14, pad + 14],
    [w - pad - 14, pad + 14],
    [pad + 14, h - pad - 14],
    [w - pad - 14, h - pad - 14],
  ];
  ctx.globalAlpha = 1;
  ctx.fillStyle = color;
  corners.forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

export function triggerDownload(dataUrlOrBlob, filename) {
  const a = document.createElement('a');
  if (typeof dataUrlOrBlob === 'string') {
    a.href = dataUrlOrBlob;
  } else {
    a.href = URL.createObjectURL(dataUrlOrBlob);
  }
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  if (typeof dataUrlOrBlob !== 'string') {
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
}

export async function shareBlobIfPossible(blob, filename, title = '') {
  try {
    const file = new File([blob], filename, { type: blob.type || 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title });
      return true;
    }
  } catch {
    // cancelled or unsupported
  }
  triggerDownload(blob, filename);
  return false;
}

/** 1. Story-size Personalized Blessing Card (1080×1920) with name-seeded Sikku Kolam */
export async function generateBlessingCardPng({ name, blessing, langCode = 'en', fontFamily = '"Cormorant Garamond", serif' }) {
  await ensureLanguageFontLoaded(langCode);
  const w = 1080;
  const h = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Deep temple emerald radial backdrop
  const bg = ctx.createRadialGradient(w / 2, h * 0.44, 80, w / 2, h / 2, h * 0.65);
  bg.addColorStop(0, '#1C4638');
  bg.addColorStop(0.55, '#112A22');
  bg.addColorStop(1, '#091712');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  drawTempleFrame(ctx, w, h, 48, '#D4AF37');

  // Unique seeded Sikku Kolam
  drawKolamOnCanvas(ctx, name || 'Guest', w / 2, 740, 590, '#D4AF37', 3.4, 0.9);
  drawKolamOnCanvas(ctx, name || 'Guest', w / 2, 740, 320, '#F6E8B1', 2, 0.45);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#F0CF65';
  ctx.font = '600 32px "Inter", sans-serif';
  ctx.fillText(`${CONFIG.brideName}  &  ${CONFIG.groomName}`.toUpperCase(), w / 2, 165);

  ctx.fillStyle = '#F6E8B1';
  ctx.font = `500 36px "Noto Serif Tamil", serif`;
  ctx.fillText('வாழ்க வளமுடன் • மணமக்களுக்கு வாழ்த்துக்கள்', w / 2, 232);

  ctx.fillStyle = '#D4AF37';
  ctx.font = `600 72px ${fontFamily}`;
  wrapText(ctx, name || 'Dear Friend', w / 2, 1210, 840, 86);

  ctx.fillStyle = '#FBF8F3';
  ctx.font = `500 46px ${fontFamily}`;
  wrapText(ctx, `“${blessing}”`, w / 2, 1365, 820, 68);

  ctx.fillStyle = 'rgba(246, 232, 177, 0.78)';
  ctx.font = '500 30px "Inter", sans-serif';
  ctx.fillText(`Kolam uniquely woven for ${name || 'you'}`, w / 2, 1675);
  ctx.fillText(`${CONFIG.venueCity} • ${CONFIG.weddingDateDisplay}`, w / 2, 1730);

  return {
    dataUrl: canvas.toDataURL('image/png'),
    blob: await new Promise((r) => canvas.toBlob(r, 'image/png')),
  };
}

/** 2. Personal Thank-You Card (1080×1920) */
export async function generateThankYouCardPng({ name, message, langCode = 'en', fontFamily = '"Cormorant Garamond", serif' }) {
  await ensureLanguageFontLoaded(langCode);
  const w = 1080;
  const h = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#112A22');
  bg.addColorStop(0.5, '#193B30');
  bg.addColorStop(1, '#4F1528');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  drawTempleFrame(ctx, w, h, 48, '#D4AF37');

  drawKolamOnCanvas(ctx, `${name}-thanks`, w / 2, 650, 440, '#D4AF37', 2.6, 0.42);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#F0CF65';
  ctx.font = '600 40px "Caveat", cursive';
  ctx.fillText('with heartfelt gratitude', w / 2, 340);

  ctx.fillStyle = '#FBF8F3';
  ctx.font = `700 84px ${fontFamily}`;
  wrapText(ctx, `Thank you, ${name || 'Friend'}!`, w / 2, 1080, 860, 96);

  ctx.fillStyle = '#F6E8B1';
  ctx.font = `500 44px ${fontFamily}`;
  wrapText(ctx, message, w / 2, 1275, 820, 68);

  ctx.fillStyle = '#D4AF37';
  ctx.font = '600 42px "Cormorant Garamond", serif';
  ctx.fillText(`With love, ${CONFIG.brideName} & ${CONFIG.groomName}`, w / 2, 1660);
  ctx.fillStyle = 'rgba(251,248,243,0.72)';
  ctx.font = '500 28px "Inter", sans-serif';
  ctx.fillText(`${CONFIG.venueCity} • ${CONFIG.weddingDateDisplay}`, w / 2, 1720);

  return {
    dataUrl: canvas.toDataURL('image/png'),
    blob: await new Promise((r) => canvas.toBlob(r, 'image/png')),
  };
}

/** 3. Digi Polaroid (Couple + Guest Avatar or Real Selfie) */
export async function generateDigiPolaroidPng({
  guestName = 'Guest',
  caption = 'Celebrating love at Srirangam!',
  backdrop = 'gopuram', // gopuram | mandap | sunset
  frameStyle = 'polaroid', // polaroid | kanjeevaram | film
  hasJasmine = false,
  guestSvgDataUrl = '',
  selfieDataUrl = '',
}) {
  await ensureLanguageFontLoaded('en');
  const w = 1080;
  const h = 1320;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Outer Frame
  if (frameStyle === 'kanjeevaram') {
    ctx.fillStyle = '#8B1E3F';
    ctx.fillRect(0, 0, w, h);
    drawTempleFrame(ctx, w, h, 26, '#D4AF37');
  } else if (frameStyle === 'film') {
    ctx.fillStyle = '#141414';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#FBF8F3';
    for (let y = 46; y < h - 46; y += 92) {
      ctx.fillRect(20, y, 28, 46);
      ctx.fillRect(w - 48, y, 28, 46);
    }
  } else {
    ctx.fillStyle = '#FBF8F3';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(17,42,34,0.1)';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, w - 4, h - 4);
  }

  // Photo window
  const px = 72;
  const py = 72;
  const pw = w - 144;
  const ph = 940;
  ctx.save();
  ctx.beginPath();
  ctx.rect(px, py, pw, ph);
  ctx.clip();

  // Backdrop gradient
  const bg = ctx.createLinearGradient(px, py, px, py + ph);
  if (backdrop === 'sunset') {
    bg.addColorStop(0, '#3D1E42');
    bg.addColorStop(0.5, '#8B1E3F');
    bg.addColorStop(1, '#E09A48');
  } else if (backdrop === 'mandap') {
    bg.addColorStop(0, '#6B1C34');
    bg.addColorStop(0.55, '#B84A62');
    bg.addColorStop(1, '#F2B632');
  } else {
    bg.addColorStop(0, '#0D241C');
    bg.addColorStop(0.6, '#1B4335');
    bg.addColorStop(1, '#2D5C49');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(px, py, pw, ph);

  drawKolamOnCanvas(ctx, CONFIG.brideName + CONFIG.groomName, w / 2, py + 310, 480, '#F6E8B1', 2, 0.25);

  // Couple image on left-center
  try {
    const coupleImg = await loadImage(CONFIG.coupleImage).catch(() => loadImage('/couple/demo-couple.png'));
    const ch = 840;
    const cw = (coupleImg.width / coupleImg.height) * ch;
    ctx.drawImage(coupleImg, px + 18, py + ph - ch + 20, Math.min(cw, 610), ch);
  } catch {
    // skip if missing
  }

  // Guest avatar or selfie on right
  const guestSrc = selfieDataUrl || guestSvgDataUrl;
  if (guestSrc) {
    try {
      const gImg = await loadImage(guestSrc);
      if (selfieDataUrl) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(px + pw - 185, py + ph - 320, 150, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fillStyle = '#D4AF37';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(px + pw - 185, py + ph - 320, 140, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(gImg, px + pw - 325, py + ph - 460, 280, 280);
        ctx.restore();
      } else {
        ctx.drawImage(gImg, px + pw - 365, py + ph - 440, 355, 420);
      }
    } catch {
      // ignore
    }
  }

  // Optional Jasmine garland frame unlocked from Digital Thamboolam
  if (hasJasmine) {
    for (let x = px; x <= px + pw; x += 42) {
      ctx.fillStyle = '#FBF8F3';
      ctx.beginPath();
      ctx.arc(x, py + 18, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F3ECE0';
      ctx.beginPath();
      ctx.arc(x + 18, py + 24, 12, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();

  // Caption area
  ctx.textAlign = 'center';
  const textDark = frameStyle === 'polaroid';
  ctx.fillStyle = textDark ? '#112A22' : '#F6E8B1';
  ctx.font = '700 58px "Caveat", cursive';
  ctx.fillText(caption || `${guestName} with ${CONFIG.brideName} & ${CONFIG.groomName}`, w / 2, 1125);
  ctx.fillStyle = textDark ? '#8B1E3F' : '#FBF8F3';
  ctx.font = '600 30px "Cormorant Garamond", serif';
  ctx.fillText(`${guestName}  •  ${CONFIG.brideName} & ${CONFIG.groomName}  •  ${CONFIG.venueCity}`, w / 2, 1205);
  ctx.fillStyle = textDark ? 'rgba(17,42,34,0.55)' : 'rgba(246,232,177,0.7)';
  ctx.font = '500 22px "Inter", sans-serif';
  ctx.fillText(CONFIG.weddingDateDisplay, w / 2, 1255);

  return {
    dataUrl: canvas.toDataURL('image/png'),
    blob: await new Promise((r) => canvas.toBlob(r, 'image/png')),
  };
}

/** 4. Wish Keepsake Card PNG */
export async function generateWishKeepsakePng({ name, text, color = '#FBE5AE', langCode = 'en', fontFamily = '"Caveat", cursive' }) {
  await ensureLanguageFontLoaded(langCode);
  const w = 1080;
  const h = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#112A22';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(90, 110, w - 180, h - 220);
  drawTempleFrame(ctx, w, h, 46, '#D4AF37');

  ctx.textAlign = 'center';
  ctx.fillStyle = '#8B1E3F';
  ctx.font = '600 34px "Cormorant Garamond", serif';
  ctx.fillText(`Wish for ${CONFIG.brideName} & ${CONFIG.groomName}`, w / 2, 230);

  ctx.fillStyle = '#112A22';
  ctx.font = `600 54px ${langCode === 'en' ? '"Caveat", cursive' : fontFamily}`;
  wrapText(ctx, `“${text}”`, w / 2, 420, 740, 78);

  ctx.fillStyle = '#66142D';
  ctx.font = '600 36px "Cormorant Garamond", serif';
  ctx.fillText(`— ${name}`, w / 2, 850);

  return {
    dataUrl: canvas.toDataURL('image/png'),
    blob: await new Promise((r) => canvas.toBlob(r, 'image/png')),
  };
}

/** 5. Family Recipe Card PNG (for the Sealed Letter gift) */
export async function generateRecipeCardPng(recipe = CONFIG.familyRecipe) {
  const w = 1080;
  const h = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#FBF8F3';
  ctx.fillRect(0, 0, w, h);
  drawTempleFrame(ctx, w, h, 40, '#D4AF37');

  ctx.textAlign = 'center';
  ctx.fillStyle = '#8B1E3F';
  ctx.font = '600 28px "Inter", sans-serif';
  ctx.fillText('FAMILY RECIPE KEEPSAKE', w / 2, 145);
  ctx.fillStyle = '#112A22';
  ctx.font = '700 62px "Cormorant Garamond", serif';
  wrapText(ctx, recipe.title, w / 2, 235, 860, 74);
  ctx.fillStyle = '#A8892B';
  ctx.font = 'italic 34px "Cormorant Garamond", serif';
  ctx.fillText(`${recipe.subtitle}  •  ${recipe.prepTime}  •  ${recipe.serves}`, w / 2, 345);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#8B1E3F';
  ctx.font = '700 30px "Inter", sans-serif';
  ctx.fillText('INGREDIENTS', 110, 460);
  ctx.fillStyle = '#112A22';
  ctx.font = '500 30px "Inter", sans-serif';
  let y = 520;
  recipe.ingredients.forEach((ing) => {
    y = wrapText(ctx, `•  ${ing}`, 120, y, 820, 46);
  });

  ctx.fillStyle = '#8B1E3F';
  ctx.font = '700 30px "Inter", sans-serif';
  ctx.fillText('METHOD', 110, y + 40);
  y += 100;
  ctx.fillStyle = '#112A22';
  ctx.font = '500 28px "Inter", sans-serif';
  recipe.steps.forEach((st, i) => {
    y = wrapText(ctx, `${i + 1}. ${st}`, 120, y, 820, 44) + 12;
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = '#8B1E3F';
  ctx.font = '600 42px "Caveat", cursive';
  wrapText(ctx, recipe.secretTip, w / 2, 1185, 820, 52);

  return {
    dataUrl: canvas.toDataURL('image/png'),
    blob: await new Promise((r) => canvas.toBlob(r, 'image/png')),
  };
}

/** 6. Download all Thamboolam keepsakes bundled in one ZIP */
export async function downloadAllThamboolamZip(files, zipName = 'Digital-Thamboolam.zip') {
  const zip = new JSZip();
  for (const item of files) {
    if (item?.blob) zip.file(item.filename, item.blob);
  }
  const out = await zip.generateAsync({ type: 'blob' });
  triggerDownload(out, zipName);
}

/**
 * 7. "PandV Wedding Album" Print-Quality PDF Builder
 * Renders each page as a crisp high-res canvas (solves ALL Indic font shaping issues!)
 * and assembles them with jsPDF under ~25MB.
 */
export async function buildWeddingAlbumPdf({
  photos,
  style = 'classic', // classic | editorial | scrapbook
  pageFormat = 'square', // square | a4
  compiledBy = 'Guest',
  dedicationText = '',
  fontFamily = '"Cormorant Garamond", serif',
  langCode = 'en',
  onProgress,
}) {
  await ensureLanguageFontLoaded(langCode);

  const pageW = pageFormat === 'a4' ? 1240 : 1200;
  const pageH = pageFormat === 'a4' ? 1754 : 1200;
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'px',
    format: pageFormat === 'a4' ? [595, 842] : [600, 600],
    compress: true,
  });
  const pdfW = pdf.internal.pageSize.getWidth();
  const pdfH = pdf.internal.pageSize.getHeight();

  // Safely fetch images (CORS first, Apps Script base64 fallback if tainted)
  const resolved = [];
  const needBase64Ids = [];
  for (let i = 0; i < photos.length; i++) {
    const p = photos[i];
    try {
      const img = await loadImage(p.fullUrl || p.thumbUrl);
      resolved.push({ photo: p, img });
    } catch {
      if (p.fileId) needBase64Ids.push(p.fileId);
      resolved.push({ photo: p, img: null });
    }
  }
  if (needBase64Ids.length) {
    try {
      const b64Map = await fetchPhotosBase64(needBase64Ids);
      for (const r of resolved) {
        if (!r.img && r.photo.fileId && b64Map[r.photo.fileId]) {
          try {
            r.img = await loadImage(b64Map[r.photo.fileId]);
          } catch {
            // keep null
          }
        }
      }
    } catch {
      // continue gracefully with loaded photos
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = pageW;
  canvas.height = pageH;
  const ctx = canvas.getContext('2d');

  const commitPage = (isFirst = false) => {
    if (!isFirst) pdf.addPage();
    const jpg = canvas.toDataURL('image/jpeg', 0.86);
    pdf.addImage(jpg, 'JPEG', 0, 0, pdfW, pdfH, undefined, 'FAST');
  };

  // --- COVER PAGE ---
  onProgress?.(10);
  ctx.fillStyle = style === 'editorial' ? '#181818' : '#112A22';
  ctx.fillRect(0, 0, pageW, pageH);
  drawTempleFrame(ctx, pageW, pageH, 54, '#D4AF37');
  drawKolamOnCanvas(ctx, CONFIG.brideName + CONFIG.groomName, pageW / 2, pageH * 0.44, 520, '#D4AF37', 2.4, 0.34);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#F0CF65';
  ctx.font = '600 28px "Inter", sans-serif';
  ctx.fillText('WEDDING ALBUM', pageW / 2, pageH * 0.24);

  ctx.fillStyle = '#FBF8F3';
  ctx.font = '700 84px "Cormorant Garamond", serif';
  wrapText(ctx, `${CONFIG.brideName} & ${CONFIG.groomName}`, pageW / 2, pageH * 0.44, pageW - 200, 96);

  ctx.fillStyle = '#F6E8B1';
  ctx.font = '500 32px "Noto Serif Tamil", serif';
  ctx.fillText('மணமக்களுக்கு வாழ்த்துக்கள் • வாழ்க வளமுடன்', pageW / 2, pageH * 0.56);

  ctx.fillStyle = '#D4AF37';
  ctx.font = '500 30px "Inter", sans-serif';
  ctx.fillText(`${CONFIG.venueCity}  •  ${CONFIG.weddingDateDisplay}`, pageW / 2, pageH * 0.72);

  ctx.fillStyle = 'rgba(251,248,243,0.78)';
  ctx.font = 'italic 32px "Cormorant Garamond", serif';
  ctx.fillText(`Compiled by ${compiledBy}`, pageW / 2, pageH * 0.84);
  commitPage(true);

  // --- DEDICATION PAGE ---
  const pageBg = style === 'editorial' ? '#FFFFFF' : style === 'scrapbook' ? '#EFE5D1' : '#FBF8F3';
  ctx.fillStyle = pageBg;
  ctx.fillRect(0, 0, pageW, pageH);
  if (style === 'classic') drawTempleFrame(ctx, pageW, pageH, 48, '#D4AF37');
  ctx.textAlign = 'center';
  ctx.fillStyle = style === 'editorial' ? '#112A22' : '#8B1E3F';
  ctx.font = '600 34px "Caveat", cursive';
  ctx.fillText('a keepsake for always', pageW / 2, pageH * 0.38);
  ctx.fillStyle = '#112A22';
  ctx.font = `600 44px ${fontFamily}`;
  wrapText(ctx, dedicationText || `For every smile shared and blessing spoken at ${CONFIG.venueCity}.`, pageW / 2, pageH * 0.48, pageW - 240, 68);
  commitPage(false);

  // --- GROUP PHOTOS BY CHAPTER (eventTag) INTO 1-TO-4 PHOTO SPREADS ---
  const chapters = {};
  resolved.forEach((r) => {
    const tag = r.photo.eventTag || 'candid';
    if (!chapters[tag]) chapters[tag] = [];
    chapters[tag].push(r);
  });

  const tagEntries = Object.entries(chapters);
  let processed = 0;
  for (const [tag, items] of tagEntries) {
    // Subtle chapter divider
    ctx.fillStyle = style === 'classic' ? '#F3ECE0' : pageBg;
    ctx.fillRect(0, 0, pageW, pageH);
    if (style === 'classic') drawTempleFrame(ctx, pageW, pageH, 48, '#8B1E3F');
    ctx.textAlign = 'center';
    ctx.fillStyle = '#A8892B';
    ctx.font = '600 24px "Inter", sans-serif';
    ctx.fillText('CHAPTER', pageW / 2, pageH * 0.43);
    ctx.fillStyle = '#112A22';
    ctx.font = '700 76px "Cormorant Garamond", serif';
    ctx.fillText(tag.charAt(0).toUpperCase() + tag.slice(1), pageW / 2, pageH * 0.52);
    drawKolamOnCanvas(ctx, tag, pageW / 2, pageH * 0.67, 160, '#D4AF37', 2, 0.55);
    commitPage(false);

    // Chunk into 2 per page (or 4 for > 6 in chapter)
    const perPage = items.length >= 4 ? 2 : items.length;
    for (let i = 0; i < items.length; i += perPage) {
      const slice = items.slice(i, i + perPage);
      ctx.fillStyle = pageBg;
      ctx.fillRect(0, 0, pageW, pageH);
      if (style === 'classic') drawTempleFrame(ctx, pageW, pageH, 36, '#D4AF37');

      const slots =
        slice.length === 1
          ? [{ x: 110, y: 120, w: pageW - 220, h: pageH - 300 }]
          : [
              { x: 96, y: 100, w: pageW - 192, h: (pageH - 300) / 2 - 20 },
              { x: 96, y: 100 + (pageH - 300) / 2 + 24, w: pageW - 192, h: (pageH - 300) / 2 - 20 },
            ];

      slice.forEach((entry, idx) => {
        const s = slots[idx];
        ctx.save();
        if (style === 'scrapbook') {
          ctx.translate(s.x + s.w / 2, s.y + s.h / 2);
          ctx.rotate(idx % 2 === 0 ? -0.025 : 0.022);
          ctx.translate(-(s.x + s.w / 2), -(s.y + s.h / 2));
          ctx.fillStyle = '#FFFFFF';
          ctx.shadowColor = 'rgba(17,42,34,0.18)';
          ctx.shadowBlur = 22;
          ctx.fillRect(s.x - 16, s.y - 16, s.w + 32, s.h + 76);
          ctx.shadowBlur = 0;
        }
        if (entry.img) {
          const imgRatio = entry.img.width / entry.img.height;
          const slotRatio = s.w / s.h;
          let dw = s.w;
          let dh = s.h;
          if (imgRatio > slotRatio) {
            dh = s.w / imgRatio;
          } else {
            dw = s.h * imgRatio;
          }
          const dx = s.x + (s.w - dw) / 2;
          const dy = s.y + (s.h - dh) / 2;
          ctx.drawImage(entry.img, dx, dy, dw, dh);
          if (style === 'classic') {
            ctx.strokeStyle = '#D4AF37';
            ctx.lineWidth = 3;
            ctx.strokeRect(dx - 4, dy - 4, dw + 8, dh + 8);
          }
        }
        ctx.textAlign = 'center';
        ctx.fillStyle = '#112A22';
        ctx.font = style === 'scrapbook' ? '600 30px "Caveat", cursive' : 'italic 24px "Cormorant Garamond", serif';
        ctx.fillText(
          `${entry.photo.caption || 'Sweet memory'}  —  ${entry.photo.name || 'Guest'}`,
          s.x + s.w / 2,
          s.y + s.h + (style === 'scrapbook' ? 40 : 34)
        );
        ctx.restore();
      });

      commitPage(false);
      processed += slice.length;
      onProgress?.(Math.min(92, 15 + Math.round((processed / Math.max(1, resolved.length)) * 75)));
    }
  }

  // --- THANK YOU BACK PAGE ---
  ctx.fillStyle = '#112A22';
  ctx.fillRect(0, 0, pageW, pageH);
  drawTempleFrame(ctx, pageW, pageH, 54, '#D4AF37');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F0CF65';
  ctx.font = '600 54px "Caveat", cursive';
  ctx.fillText('Thank you for being part of our story', pageW / 2, pageH * 0.44);
  ctx.fillStyle = '#FBF8F3';
  ctx.font = '700 60px "Cormorant Garamond", serif';
  ctx.fillText(`${CONFIG.brideName} & ${CONFIG.groomName}`, pageW / 2, pageH * 0.54);
  ctx.fillStyle = '#D4AF37';
  ctx.font = '500 28px "Noto Serif Tamil", serif';
  ctx.fillText('வாழ்க வளமுடன்', pageW / 2, pageH * 0.62);
  commitPage(false);

  onProgress?.(100);
  const safeName = String(compiledBy || 'Guest').replace(/[^a-zA-Z0-9_-]/g, '');
  const filename = `${CONFIG.couplePdfPrefix}-${safeName || 'Guest'}.pdf`;
  const blob = pdf.output('blob');
  return { blob, filename };
}

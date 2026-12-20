/**
 * Client-side image compression, round selfie crop, and free "Toon my selfie" filter.
 */

export function isHeicFile(file) {
  const name = (file?.name || '').toLowerCase();
  return file?.type === 'image/heic' || file?.type === 'image/heif' || name.endsWith('.heic') || name.endsWith('.heif');
}

export async function fileToImageElement(file) {
  const url = URL.createObjectURL(file);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not decode image'));
    };
    img.src = url;
  });
}

/** Compresses any image to maxDim (default 2000px) JPEG at quality 0.82 */
export async function compressImageFile(file, maxDim = 2000, quality = 0.82) {
  const img = await fileToImageElement(file);
  let { width, height } = img;
  if (width > maxDim || height > maxDim) {
    const ratio = Math.min(maxDim / width, maxDim / height);
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, width, height);
  const dataUrl = canvas.toDataURL('image/jpeg', quality);
  const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', quality));
  return { dataUrl, blob, width, height, mimeType: 'image/jpeg' };
}

/** Round avatar crop for RSVP map pin (compact base64) */
export async function createRoundAvatar(file, size = 180) {
  const img = await fileToImageElement(file);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const side = Math.min(img.width, img.height);
  const sx = (img.width - side) / 2;
  const sy = (img.height - side) / 2;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
  return canvas.toDataURL('image/jpeg', 0.78);
}

/** Free in-browser cartoon/posterize filter ("Toon my selfie") */
export async function toonifySelfie(fileOrDataUrl, size = 360) {
  const img =
    typeof fileOrDataUrl === 'string'
      ? await new Promise((res, rej) => {
          const i = new Image();
          i.crossOrigin = 'anonymous';
          i.onload = () => res(i);
          i.onerror = rej;
          i.src = fileOrDataUrl;
        })
      : await fileToImageElement(fileOrDataUrl);

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const side = Math.min(img.width, img.height);
  const sx = (img.width - side) / 2;
  const sy = (img.height - side) / 2;

  ctx.filter = 'contrast(1.18) saturate(1.32) brightness(1.04)';
  ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
  ctx.filter = 'none';

  // Soft posterization for storybook illustration feel
  const imgData = ctx.getImageData(0, 0, size, size);
  const d = imgData.data;
  const levels = 6;
  const step = 255 / (levels - 1);
  for (let i = 0; i < d.length; i += 4) {
    d[i] = Math.round(d[i] / step) * step;
    d[i + 1] = Math.round(d[i + 1] / step) * step;
    d[i + 2] = Math.round(d[i + 2] / step) * step;
  }
  ctx.putImageData(imgData, 0, 0);

  // Subtle warm gold inner vignette
  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.34, size / 2, size / 2, size * 0.5);
  grad.addColorStop(0, 'rgba(212,175,55,0)');
  grad.addColorStop(1, 'rgba(17,42,34,0.28)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  return canvas.toDataURL('image/png');
}

/** Splits a Blob/File into ~2.5MB base64 chunks (safe for Apps Script) */
export async function fileToBase64Chunks(blob, chunkBytes = 2.2 * 1024 * 1024) {
  const chunks = [];
  let offset = 0;
  while (offset < blob.size) {
    const slice = blob.slice(offset, offset + chunkBytes);
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
      reader.onerror = reject;
      reader.readAsDataURL(slice);
    });
    chunks.push(dataUrl);
    offset += chunkBytes;
  }
  return chunks.length ? chunks : [''];
}

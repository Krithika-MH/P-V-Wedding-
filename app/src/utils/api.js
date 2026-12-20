import { ENV } from '../config.js';
import { getDeviceId, getStored, setStored } from './storage.js';
import { fileToBase64Chunks } from './imageUtils.js';
import { DEMO_PHOTOS, DEMO_WISHES, DEMO_RSVPS, DEMO_TRIVIA } from '../data/demoSeed.js';

export const IS_LIVE_BACKEND = Boolean(ENV.appsScriptUrl);

async function getJson(action, params = {}) {
  const url = new URL(ENV.appsScriptUrl);
  url.searchParams.set('action', action);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
  });
  const res = await fetch(url.toString(), { method: 'GET' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function postJson(payload, retries = 2) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(ENV.appsScriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // avoids CORS preflight on Apps Script
        body: JSON.stringify({
          ...payload,
          deviceId: getDeviceId(),
          website: '', // honeypot field
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      lastErr = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 700 * (attempt + 1)));
      }
    }
  }
  throw lastErr;
}

/* ---------- RSVP ---------- */
export async function fetchRsvps() {
  if (!IS_LIVE_BACKEND) {
    const local = getStored('demo_rsvps', []);
    return [...DEMO_RSVPS, ...local];
  }
  const data = await getJson('listRsvps');
  return data.ok ? data.rsvps : [];
}

export async function submitRsvp(entry) {
  if (!IS_LIVE_BACKEND) {
    const local = getStored('demo_rsvps', []);
    const idx = local.findIndex(
      (r) =>
        String(r.name || '').trim().toLowerCase() === String(entry.name || '').trim().toLowerCase() &&
        (!entry.phone || String(r.phone || '').trim() === String(entry.phone || '').trim())
    );
    if (idx >= 0) {
      local[idx] = { ...local[idx], ...entry, timestamp: new Date().toISOString() };
      setStored('demo_rsvps', local);
      return { ok: true, id: local[idx].id, updated: true, demo: true };
    }
    const id = 'local_' + Date.now();
    const record = { ...entry, id, timestamp: new Date().toISOString() };
    setStored('demo_rsvps', [...local, record]);
    return { ok: true, id, demo: true };
  }
  return postJson({ action: 'submitRsvp', ...entry });
}

export async function checkInGuest(rsvpId) {
  if (!IS_LIVE_BACKEND) {
    const local = getStored('demo_rsvps', []).map((r) =>
      r.id === rsvpId ? { ...r, checkedIn: true } : r
    );
    setStored('demo_rsvps', local);
    return { ok: true, demo: true };
  }
  return postJson({ action: 'checkIn', rsvpId });
}

/* ---------- PHOTOS & ALBUM ---------- */
export async function fetchPublicPhotos() {
  if (!IS_LIVE_BACKEND) {
    const local = getStored('demo_photos', []);
    return [...local, ...DEMO_PHOTOS];
  }
  const data = await getJson('listPublicPhotos');
  return data.ok ? data.photos : [];
}

export async function fetchTopPhotos(limit = 12) {
  if (!IS_LIVE_BACKEND) {
    const all = await fetchPublicPhotos();
    return [...all].sort((a, b) => (b.hearts || 0) - (a.hearts || 0)).slice(0, limit);
  }
  const data = await getJson('getTopPhotos', { limit });
  return data.ok ? data.photos : [];
}

export async function uploadMediaChunked({
  blob,
  fileName,
  mimeType,
  name,
  caption,
  eventTag,
  visibility = 'public',
  target = 'album',
  width = 4,
  height = 3,
  onProgress,
}) {
  if (!IS_LIVE_BACKEND) {
    // Store small preview locally in Demo Mode so user can immediately see their upload!
    const dataUrl = await new Promise((resolve) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result));
      r.readAsDataURL(blob);
    });
    for (let p = 20; p <= 100; p += 20) {
      onProgress?.(p);
      await new Promise((r) => setTimeout(r, 90));
    }
    if (target === 'album' && visibility === 'public') {
      const item = {
        id: 'local_p_' + Date.now(),
        timestamp: new Date().toISOString(),
        name,
        caption,
        eventTag,
        hearts: 1,
        width,
        height,
        mimeType,
        thumbUrl: dataUrl,
        fullUrl: dataUrl,
      };
      const local = getStored('demo_photos', []);
      setStored('demo_photos', [item, ...local].slice(0, 18));
      return { ok: true, id: item.id, photo: item, demo: true };
    }
    if (target === 'wishes') {
      return { ok: true, fileId: 'demo_media_' + Date.now(), previewUrl: dataUrl, demo: true };
    }
    return { ok: true, id: 'demo_priv_' + Date.now(), demo: true };
  }

  const chunks = await fileToBase64Chunks(blob);
  const uploadId = 'up_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
  let lastRes = { ok: false };
  for (let i = 0; i < chunks.length; i++) {
    lastRes = await postJson({
      action: 'uploadChunk',
      uploadId,
      chunkIndex: i,
      totalChunks: chunks.length,
      chunkData: chunks[i],
      fileName,
      mimeType,
      totalSize: blob.size,
      name,
      caption,
      eventTag,
      visibility,
      target,
      width,
      height,
    });
    if (!lastRes.ok) throw new Error(lastRes.error || 'Upload failed');
    onProgress?.(Math.round(((i + 1) / chunks.length) * 100));
  }
  return lastRes;
}

export async function heartPhoto(photoId) {
  if (!IS_LIVE_BACKEND) {
    const local = getStored('demo_photos', []);
    const idx = local.findIndex((p) => p.id === photoId);
    if (idx >= 0) {
      local[idx].hearts = (local[idx].hearts || 0) + 1;
      setStored('demo_photos', local);
      return { ok: true, hearts: local[idx].hearts };
    }
    return { ok: true };
  }
  return postJson({ action: 'heartPhoto', photoId });
}

export async function verifyFamilyPin(pin) {
  if (!IS_LIVE_BACKEND) {
    if (String(pin).trim() === '2027') {
      return { ok: true, photos: DEMO_PHOTOS.slice(0, 3) };
    }
    return { ok: false, error: 'In demo preview mode, try PIN 2027.' };
  }
  return postJson({ action: 'verifyFamilyPin', pin });
}

export async function fetchPhotosBase64(fileIds) {
  if (!IS_LIVE_BACKEND || !fileIds.length) return {};
  const data = await postJson({ action: 'getPhotoBase64', fileIds });
  return data.ok ? data.images || {} : {};
}

/* ---------- WISHES ---------- */
export async function fetchWishes() {
  if (!IS_LIVE_BACKEND) {
    const local = getStored('demo_wishes', []);
    return [...local, ...DEMO_WISHES];
  }
  const data = await getJson('listWishes');
  return data.ok ? data.wishes : [];
}

export async function submitWish(wish) {
  if (!IS_LIVE_BACKEND) {
    const item = { ...wish, id: 'local_w_' + Date.now(), timestamp: new Date().toISOString() };
    const local = getStored('demo_wishes', []);
    setStored('demo_wishes', [item, ...local]);
    return { ok: true, wish: item, demo: true };
  }
  return postJson({ action: 'submitWish', ...wish });
}

/* ---------- TRIVIA, FEEDBACK, STATS ---------- */
export async function fetchTriviaLeaderboard() {
  if (!IS_LIVE_BACKEND) {
    const local = getStored('demo_trivia', []);
    return [...DEMO_TRIVIA, ...local].sort((a, b) => b.score - a.score).slice(0, 12);
  }
  const data = await getJson('listTrivia');
  return data.ok ? data.scores : [];
}

export async function submitTriviaScore(entry) {
  if (!IS_LIVE_BACKEND) {
    const local = getStored('demo_trivia', []);
    setStored('demo_trivia', [...local, { ...entry, id: 't_' + Date.now() }]);
    return { ok: true, demo: true };
  }
  return postJson({ action: 'submitTrivia', ...entry });
}

export async function submitFeedback(entry) {
  if (!IS_LIVE_BACKEND) {
    return { ok: true, demo: true };
  }
  return postJson({ action: 'submitFeedback', ...entry });
}

export async function fetchStats() {
  if (!IS_LIVE_BACKEND) {
    const photos = await fetchPublicPhotos();
    const wishes = await fetchWishes();
    const rsvps = await fetchRsvps();
    const cities = new Set(rsvps.map((r) => r.city));
    return {
      memories: photos.length,
      wishes: wishes.length,
      cities: cities.size,
      guests: rsvps.reduce((s, r) => s + (r.attending !== 'blessings' ? Number(r.guests || 1) : 0), 0),
    };
  }
  const data = await getJson('getStats');
  return data.ok ? data.stats : { memories: 0, wishes: 0, cities: 0, guests: 0 };
}

export async function findGuestByName(name) {
  const q = String(name || '').trim().toLowerCase();
  if (!q) return { found: false };
  if (!IS_LIVE_BACKEND) {
    const rsvps = await fetchRsvps();
    const match = rsvps.find((r) => String(r.name || '').toLowerCase().includes(q));
    if (!match) return { found: false };
    return { found: true, guest: match };
  }
  const data = await getJson('findGuest', { name });
  return data.ok ? data : { found: false };
}

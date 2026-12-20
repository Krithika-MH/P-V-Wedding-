const memFallback = new Map();

export function getStored(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return memFallback.has(key) ? memFallback.get(key) : fallback;
  }
}

export function setStored(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    memFallback.set(key, value);
  }
}

export function getDeviceId() {
  let id = getStored('wedding_device_id', null);
  if (!id) {
    id = 'dev_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    setStored('wedding_device_id', id);
  }
  return id;
}

export function getGuestProfile() {
  return getStored('wedding_guest_profile', {
    name: '',
    phone: '',
    signedIn: false,
    guests: 1,
    dates: [],
    note: '',
    rsvpId: '',
    avatar: null,
    selfieData: '',
  });
}

export function saveGuestProfile(patch) {
  const prev = getGuestProfile();
  const next = { ...prev, ...patch };
  setStored('wedding_guest_profile', next);
  return next;
}

export function signOutGuest() {
  setStored('wedding_guest_profile', {
    name: '',
    phone: '',
    signedIn: false,
    guests: 1,
    dates: [],
    note: '',
    rsvpId: '',
    avatar: null,
    selfieData: '',
  });
}

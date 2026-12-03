// Plant engine: turns the plant's state into a mood and pre-authored responses.
// Rule: the plant state decides WHAT is needed; personality only changes HOW it is expressed
// (and which of several equivalent moods is drawn). Care changes the mood only after a delay.

export let CARE_DELAY_MIN = 60;            // care becomes part of the mood after 1 h (plant time)
// Demo only (no Firebase): care reaches the mood after 30 s so it can be tried quickly.
export function useDemoTiming() { CARE_DELAY_MIN = 0.5; }
export const SUNSET = 16.25, SUNRISE = 7.85; // Vancouver, early December (hours)
export const DRY_DAYS = 7;                 // a peace lily typically needs water about once a week

export const ARCHETYPES = {
  drama:  { id: 'drama',  name: 'Drama Lily',     eager: [0.6, 0.95], expressive: [0.6, 0.95] },
  steady: { id: 'steady', name: 'Steady Drinker', eager: [0.6, 0.95], expressive: [0.05, 0.4] },
  dreamer:{ id: 'dreamer',name: 'Dreamer',        eager: [0.05, 0.4], expressive: [0.6, 0.95] },
  stoic:  { id: 'stoic',  name: 'Stoic',          eager: [0.05, 0.4], expressive: [0.05, 0.4] }
};
const DEFAULT_ORDER = ['drama', 'steady', 'dreamer', 'stoic'];

// ---------- seeded randomness (same inputs -> same choice, whenever the app is opened)
export function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function rng(seed) {
  let a = typeof seed === 'number' ? seed : hash(String(seed));
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function pickWeighted(weights, r) {
  const entries = Object.entries(weights).filter(([, w]) => w > 0);
  const total = entries.reduce((s, [, w]) => s + w, 0);
  let x = r() * total;
  for (const [k, w] of entries) { if ((x -= w) <= 0) return k; }
  return entries[entries.length - 1][0];
}

export function defaultPersonality(code) {
  const n = parseInt(String(code).replace(/\D/g, ''), 10) || hash(code);
  const id = DEFAULT_ORDER[(n - 1 + DEFAULT_ORDER.length) % DEFAULT_ORDER.length];
  return personalityFor(id, code);
}
export function personalityFor(id, code) {
  const a = ARCHETYPES[id] || ARCHETYPES.drama, r = rng('traits:' + code + ':' + id);
  const inr = ([lo, hi]) => Math.round((lo + (hi - lo) * r()) * 100) / 100;
  return { id: a.id, name: a.name, eager: inr(a.eager), expressive: inr(a.expressive) };
}

// Personality from the calibration photo of the plant in its spot:
// - eager (fast <-> slow drinker): more light where the plant lives -> it uses water faster
// - expressive (shows it <-> keeps it): more leaf surface in the photo -> more transpiring surface, wilting shows more
export function personalityFromCalibration(calib, code) {
  const r = rng('calib:' + code), clamp = x => Math.max(0.05, Math.min(0.95, x));
  const b = calib?.brightness ?? 0.45, g = calib?.green ?? 0.25;
  // ranges tuned to indoor Vancouver winter photos (most are dark): the split sits at brightness 0.32 and leaf share 0.15
  const eager = clamp((b - 0.12) / 0.4 + (r() - 0.5) * 0.12);
  const expressive = clamp((g - 0.03) / 0.24 + (r() - 0.5) * 0.12);
  const id = eager >= 0.5 ? (expressive >= 0.5 ? 'drama' : 'steady') : (expressive >= 0.5 ? 'dreamer' : 'stoic');
  return { id, name: ARCHETYPES[id].name, eager: Math.round(eager * 100) / 100, expressive: Math.round(expressive * 100) / 100, from: 'photo' };
}

// ---------- time of day, from the person's schedule
const hm = s => { const [h, m] = String(s || '0:0').split(':').map(Number); return h + (m || 0) / 60; };
function inRange(x, a, b) { return a <= b ? (x >= a && x < b) : (x >= a || x < b); }
export function period(now, schedule = {}) {
  const t = now.getHours() + now.getMinutes() / 60;
  const wake = hm(schedule.wake || '07:30'), sleep = hm(schedule.sleep || '23:30');
  if (inRange(t, sleep, wake)) return 'asleep';
  if (inRange(t, (sleep - 2 + 24) % 24, sleep)) return 'sleepy';
  if (t >= SUNSET || t < SUNRISE) return 'cozy';
  return 'day';
}

// ---------- soil model: estimate drifts toward dry between observations
const SOIL_VALUE = { dry: 0.2, low: 0.36, ok: 0.55, wet: 0.9 };
// low = 'a bit dry': needs water soon, but the plant is still fine
export function soilFromValue(v) { return v < 0.28 ? 'dry' : v < 0.42 ? 'low' : v > 0.75 ? 'wet' : 'ok'; }
export function moistureNow(state, now) {
  const v = state.moist ?? SOIL_VALUE.ok, at = state.moistAt ? new Date(state.moistAt) : now;
  const days = Math.max(0, (now - at) / 864e5);
  const light = state.light ?? 0.5;
  return Math.max(0, v - days * (1 / DRY_DAYS) * (0.7 + 0.6 * light));
}
export function setSoil(state, cat, now) { return { ...state, moist: SOIL_VALUE[cat], moistAt: now.toISOString(), soilSetBy: 'wizard' }; }

// ---------- real sensors (ESP32 → Firestore sensors/<id>)
// Raw readings are 12-bit (0–4095). Soil: resistive probe, 4095 = dry air/soil, lower = wetter.
// Light: photoresistor divider, higher = brighter. Calibrate per plant from the wizard (dry/wet, dark/bright buttons).
export const SENSOR_CAL = { soilDry: 4095, soilWet: 1700, lightDark: 300, lightBright: 3600 };
export const SENSOR_FRESH_MIN = 10;     // older readings are ignored (sensor unplugged / WiFi down)
const clamp01 = x => Math.max(0, Math.min(1, x));
// the ESP32's clock comes from NTP; if it never synced (year 1970) fall back to when the app received the reading
export function sensorTime(sn) { const a = sn && sn.at; const t = a && a.toDate ? a.toDate() : a ? new Date(a) : null; return t && !isNaN(t) && t.getFullYear() >= 2025 ? t : null; }
export function sensorFresh(sn, now = new Date()) { const t = sensorTime(sn) || (sn && sn._seenAt ? new Date(sn._seenAt) : null); return !!t && (now - t) < SENSOR_FRESH_MIN * 60000; }
export function sensorReading(sn, cal = {}) {
  const c = { ...SENSOR_CAL, ...cal };
  const moist = sn && sn.soil != null ? clamp01((c.soilDry - sn.soil) / Math.max(1, c.soilDry - c.soilWet)) : null;
  const light = sn && sn.light != null ? clamp01((sn.light - c.lightDark) / Math.max(1, c.lightBright - c.lightDark)) : null;
  return { moist: moist == null ? null : Math.round(moist * 100) / 100, light: light == null ? null : Math.round(light * 100) / 100 };
}
// thresholds the plant reacts to
export const LIGHT_DIM = 0.3, LIGHT_BRIGHT = 0.85, WATER_JUMP = 0.15;
export function lightBucket(v) { return v == null ? null : v < LIGHT_DIM ? 'dim' : v > LIGHT_BRIGHT ? 'bright' : 'ok'; }

// Apply care that is older than the delay: this is the state the plant "has processed".
export function effectiveState(p, now) {
  const s = { ...(p.state || {}) };
  const cutoff = now.getTime() - CARE_DELAY_MIN * 60000;
  for (const c of (p.pending || [])) {
    const at = new Date(c.at).getTime();
    if (at > cutoff) continue;
    if (at < new Date(s.updatedAt || 0).getTime()) continue; // a later wizard reading wins
    if (c.type === 'water') { s.moist = SOIL_VALUE.wet; s.moistAt = c.at; s.lastWater = c.at; }
    if (c.type === 'mist') s.lastMist = c.at;
    if (c.type === 'wipe') s.lastWipe = c.at;
    if (c.type === 'light' && c.brightness != null) { s.light = c.brightness; s.lightAt = c.at; }
  }
  // a live sensor replaces the wizard's soil and light (leaves stay manual)
  if (p.sensor && p.sensorId && sensorFresh(p.sensor, now)) {
    const r = sensorReading(p.sensor, p.sensorCal);
    if (r.moist != null) { s.moist = r.moist; s.moistAt = now.toISOString(); }
    if (r.light != null) { s.light = r.light; s.lightAt = now.toISOString(); }
    s.sensed = true;
  }
  return s;
}

// ---------- the decision: mood + prepared responses
export function decide(p, now = new Date()) {
  const per = period(now, p.schedule);
  const s = effectiveState(p, now);
  const soil = soilFromValue(moistureNow(s, now));
  const leaves = s.leaves || 'up';
  const light = s.light ?? 0.5;
  const pers = p.personality || defaultPersonality(p.code);
  const recentWater = s.lastWater && (now - new Date(s.lastWater)) < 6 * 3600e3;
  // the decision key only changes when what the plant "knows" changes, or the time of day changes
  const key = [p.code, per, soil, leaves, light < 0.3 ? 'low' : light > 0.8 ? 'high' : 'mid', recentWater ? 'rw' : '', s.soil || '', s.updatedAt || ''].join('|');
  const r = rng(key);
  let mood, needs = [];
  // Critical soil states always show, even at night: the plant's need beats the time of day.
  // "Soaked" = the wizard judged the soil too wet after the last watering report.
  const soaked = s.sensed
    ? s.moist >= 0.95 && (!s.lastWater || (now - new Date(s.lastWater)) > 3 * 3600e3)   // still drenched hours after watering
    : s.soil === 'wet' && (!s.lastWater || new Date(s.updatedAt || 0) >= new Date(s.lastWater));
  if (soaked) { mood = 'soggy'; needs = ['dry']; }
  else if (soil === 'dry') {
    needs = ['water'];
    mood = pickWeighted(leaves === 'down' ? { grumpy: 0.3 + 0.6 * pers.expressive, thirsty: 1 } : { thirsty: 1, grumpy: 0.25 * pers.expressive }, r);
  }
  else if (soil === 'low' && leaves === 'down' && per !== 'asleep') { needs = ['water']; mood = 'thirsty'; }
  else if (per === 'asleep') mood = 'asleep';
  else if (per === 'sleepy') mood = 'sleepy';
  else if (recentWater && leaves === 'down') mood = 'recovering';
  else if (soil === 'wet' && leaves === 'down') { mood = 'soggy'; needs = ['dry']; }  // wet + drooping, no recent water
  else if (soil === 'low') { mood = 'sippy'; needs = ['water']; }
  else if (per === 'day' && light < 0.3) { mood = 'tired'; needs = ['light']; }
  else if (per === 'cozy') mood = 'cozy';
  else mood = pickWeighted({ content: 1, playful: light >= 0.5 ? 0.3 + 0.7 * pers.eager : 0 }, r);
  // prepared responses (fixed at decision time)
  const night = mood === 'asleep' || mood === 'sleepy'; // a critical need (dry/soaked) answers normally even at night
  const prepared = {
    water: night ? 'sleepy' : (soil === 'dry' || soil === 'low') ? 'water_accept' : soil === 'wet' ? 'water_refuse' : 'water_noneed',
    mist: night ? 'sleepy' : mood === 'soggy' ? 'mist_refuse' : 'mist_accept',
    wipe: night ? 'sleepy' : mood === 'grumpy' ? 'wipe_refuse' : 'wipe_accept',  // grumpy turns away from a caress
    light: night ? 'sleepy' : 'light' // depends on the photo itself
  };
  const lineSeed = Math.floor(r() * 1e6);
  return { mood, period: per, soil, leaves, light, needs, prepared, key, lineSeed, personality: pers, state: s };
}

// What the care action does to the stored data right away (response is instant; mood changes later)
export function careRecord(type, now, extra = {}) { return { type, at: now.toISOString(), ...extra }; }
export function lightResponse(b) { return b < LIGHT_DIM ? 'light_dim' : b > LIGHT_BRIGHT ? 'light_bright' : 'light_ok'; }

// Image brightness 0..1 from a canvas
export function brightnessOf(ctx, w, h) { return analyzePhoto(ctx, w, h).brightness; }
// brightness 0..1 and green = share of pixels that look like leaves
export function analyzePhoto(ctx, w, h) {
  const d = ctx.getImageData(0, 0, w, h).data; let s = 0, n = 0, R = 0, G = 0, B = 0;
  for (let i = 0; i < d.length; i += 16) { const r = d[i], g = d[i + 1], b = d[i + 2]; s += 0.2126 * r + 0.7152 * g + 0.0722 * b; R += r; G += g; B += b; n++; }
  // gray-world white balance: warm night bulbs and dim basements turn leaves yellow-brown in the raw photo,
  // so leaf pixels are counted after scaling each channel to the same average
  const m = (R + G + B) / 3 / n || 1, kr = m / (R / n || 1), kg = m / (G / n || 1), kb = m / (B / n || 1);
  let gr = 0;
  for (let i = 0; i < d.length; i += 16) {
    const r = d[i] * kr, g = d[i + 1] * kg, b = d[i + 2] * kb;
    if (r + g + b > 30 && g > r * 1.08 && g > b * 1.04) gr++;
  }
  return { brightness: Math.round((s / n / 255) * 100) / 100, green: Math.round((gr / n) * 100) / 100 };
}

// Next moment when the person is awake and not out at work/school, at or after t.
// Free windows: [wake, leave) and [home, sleep). Used to hold scheduled notifications.
export function nextFreeTime(t, schedule = {}) {
  const hmv = s => { const [h, m] = String(s || '0:0').split(':').map(Number); return h + (m || 0) / 60; };
  const wake = hmv(schedule.wake || '07:30'), leave = hmv(schedule.leave || '09:00'), home = hmv(schedule.home || '17:30'), sleep = hmv(schedule.sleep || '23:30');
  const inWin = (x, a, b) => a <= b ? (x >= a && x < b) : (x >= a || x < b);
  const free = x => inWin(x, wake, leave) || inWin(x, home, sleep);
  const d = new Date(t);
  for (let i = 0; i < 48 * 4; i++) {                 // look ahead up to 2 days in 15-minute steps
    const x = d.getHours() + d.getMinutes() / 60;
    if (free(x)) return d.getTime();
    d.setMinutes(Math.floor(d.getMinutes() / 15) * 15 + 15, 0, 0);
  }
  return new Date(t).getTime();
}

import { init, mode, connectionError } from './store.js';
import { SEED_MINUTES } from './config.js';
import { moodSVG, seedSVG, radarSVG, hatchSVG, reactionSVG, REACTION_MS, BG } from './lulu.js';
import { decide, defaultPersonality, personalityFromCalibration, careRecord, lightResponse, analyzePhoto, period as periodOf, useDemoTiming, nextFreeTime, sensorReading, sensorFresh, lightBucket, WATER_JUMP } from './engine.js';
import { UI, ACTIVITY, MOODNAME, ARCH_DESC, ARCH_NAME, LINES, NUDGES, fmt, line } from './text.js';
import { topicFor, subscribeLink, push, tellWizard } from './notify.js';

// participant code from the link: index.html#P1 (or index.html?p=P1). Add "-fast" (#P1-fast) for a 1-minute seed when testing.
const params = new URLSearchParams(location.search);
const HASH = decodeURIComponent(location.hash.slice(1));
const RAW = (params.get('p') || HASH.replace(/-fast$/i, '') || '').trim().toUpperCase();
const CODE = RAW.replace(/[^A-Z0-9_-]/g, '');
const SEED_MS = ((params.get('fast') || /-fast$/i.test(HASH)) ? 1 : SEED_MINUTES) * 60000;
window.addEventListener('hashchange', () => location.reload());
const $app = document.getElementById('app');
let editingSched = false;
let S, P = null, tab = 'home', bubble = null, bubbleTimer = null, tapCount = 0, draft = {};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const T = () => UI[(P && P.lang) || draft.lang || 'en'];
const lang = () => (P && P.lang) || 'en';
const now = () => new Date();

const ICON = {
  water: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 C8 9 6 12 6 15 a6 6 0 0 0 12 0 C18 12 16 9 12 3Z"></path></svg>',
  mist: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="6" cy="6" r="1"></circle><circle cx="11" cy="4" r="1"></circle><circle cx="16" cy="6" r="1"></circle><circle cx="9" cy="10" r="1"></circle><circle cx="14" cy="10" r="1"></circle><path d="M8 20 h8 v-5 h-8z"></path></svg>',
  wipe: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 19 C5 11 11 5 19 5 C19 13 13 19 5 19Z"></path><path d="M5 19 L13 11"></path></svg>',
  light: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 8 h4 l2-3 h4 l2 3 h4 v11 h-16z"></path><circle cx="12" cy="13" r="3.5"></circle></svg>'
};

// ---------------------------------------------------------------- boot
(async function boot() {
  S = await init();
  if (mode === 'demo') { useDemoTiming(); DEMO_FAST = true; }
  if (!CODE) {
    const demo = mode === 'demo' ? `<div class="card"><b>Demo</b><p class="small">Try the app as a participant, and open the wizard panel in another tab.</p><div class="row"><a class="btn primary" href="#P1-fast">Try as P1</a><a class="btn soft" href="#P2-fast">Try as P2</a><a class="btn ghost" href="wizard.html">Wizard panel</a></div><p class="muted small">"-fast" makes the seed last 1 minute instead of 2 hours.</p></div>` : '';
    $app.innerHTML = `<div class="screen"><h1>Don't Leaf Me Alone</h1><p class="warn">${UI.en.missingCode}<br>${UI.es.missingCode}</p>${demo}</div>`; return;
  }
  S.watchParticipant(CODE, p => { P = p; if (P) P.sensor = SENSOR; followSensor(); render(); });
  setInterval(() => { if (P && P.placePhotoAt && !document.querySelector('input:focus, textarea:focus')) render(); }, 30000);
  S.addEvent(CODE, 'open');
  touchSeen();
})();

// ---------------------------------------------------------------- real sensor (v2)
// The wizard links a participant to an ESP32 (sensors/<sensorId>). Soil and light then come from the sensor
// (engine.effectiveState); here the app reacts to *changes*: a touch, a sudden rise in soil moisture (watering),
// and the light crossing the too-dark / too-bright thresholds.
let SENSOR = null, sensorSub = null, sensorFor = null, lastTouchFx = 0, lightNow = null, lightCand = null, lightTimer = null;
function followSensor() {
  const sid = P && P.sensorId || null;
  if (sid === sensorFor) return;
  if (sensorSub) sensorSub(); sensorSub = null; sensorFor = sid; SENSOR = null; lightNow = null; if (P) P.sensor = null;
  if (sid) sensorSub = S.watchSensor(sid, sn => onSensor(sn));
}
function onSensor(sn) {
  const prev = SENSOR;
  SENSOR = sn ? { ...sn, _seenAt: now().toISOString() } : null;
  if (P) P.sensor = SENSOR;
  if (!P || !P.hatched || !SENSOR || !sensorFresh(SENSOR, now())) { render(); return; }
  const cal = P.sensorCal || {};
  const r = sensorReading(SENSOR, cal);
  // 1) touch: the count went up (or a new touch started)
  if (prev && ((SENSOR.touches ?? 0) > (prev.touches ?? 0) || (SENSOR.touching && !prev.touching))) touchReaction();
  // 2) watering: soil moisture jumped up since the previous reading
  const rp = prev ? sensorReading(prev, cal) : null;
  if (rp && r.moist != null && rp.moist != null && r.moist - rp.moist >= WATER_JUMP) sensedWater(prev, r.moist - rp.moist);
  // 3) light: react when it crosses a threshold and stays there 20 s (a hand passing over doesn't count); daytime only
  const day = periodOf(now(), P.schedule) === 'day';
  const b = day ? lightBucket(r.light) : null;
  if (lightNow === null) lightNow = b;
  else if (b !== lightNow && b !== lightCand) {
    lightCand = b; clearTimeout(lightTimer);
    lightTimer = setTimeout(() => { const was = lightNow; lightNow = lightCand; lightCand = null; if (lightNow && was) lightReaction(lightNow, r.light); }, DEMO_FAST ? 3000 : 20000);
  } else if (b === lightNow) { lightCand = null; clearTimeout(lightTimer); }
  render();
}
function react(kind, text, mood) {
  if (kind) { reaction = { kind, mood, until: Date.now() + REACTION_MS }; setTimeout(() => render(true), REACTION_MS + 50); }
  bubble = text; clearTimeout(bubbleTimer); bubbleTimer = setTimeout(() => { bubble = null; render(); }, 5000); render(true);
}
function touchReaction() {
  if (Date.now() - lastTouchFx < 6000 || screenId() !== 'home') return;
  lastTouchFx = Date.now();
  const D = decide(P, now()), arch = D.personality.id;
  const night = D.mood === 'asleep' || D.mood === 'sleepy', cross = D.mood === 'grumpy' || D.mood === 'soggy';
  const key = night ? 'touch_sleepy' : cross ? 'touch_grumpy' : 'touch';
  react(night ? 'nod' : cross ? 'refuse' : 'touch', line(lang(), arch, key, D.lineSeed + tapCount++), D.mood);
  S.addEvent(CODE, 'sensor_touch', { response: key, mood: D.mood, touches: SENSOR.touches ?? null });
}
function sensedWater(prevReading, jump) {
  const recent = (P.pending || []).filter(c => c.type === 'water' && (now() - new Date(c.at)) < 30 * 60000);
  if (recent.length) return;  // they already told the plant (button) — don't count it twice
  const before = { ...P, sensor: prevReading };  // the plant answers from what it felt *before* the water arrived
  care('water', { source: 'sensor', D: decide(before, now()), jump: Math.round(jump * 100) / 100 });
}
function lightReaction(bucket, v) {
  if (screenId() !== 'home') return;
  const D = decide(P, now()), arch = D.personality.id;
  const key = bucket === 'dim' ? 'light_dim' : bucket === 'bright' ? 'light_bright' : 'light_ok';
  react(bucket === 'dim' ? 'dim' : bucket === 'bright' ? 'bright' : 'accept', line(lang(), arch, key, D.lineSeed + tapCount++), D.mood);
  S.addEvent(CODE, 'sensor_light', { response: key, light: v, mood: D.mood });
}

let lastSeenWrite = 0;
function touchSeen() { if (Date.now() - lastSeenWrite > 60000) { lastSeenWrite = Date.now(); if (P) S.saveParticipant(CODE, { lastSeen: now().toISOString() }); } }
document.addEventListener('visibilitychange', () => { if (!document.hidden) { S.addEvent(CODE, 'open'); touchSeen(); render(); } });

const save = patch => S.saveParticipant(CODE, patch);
const wizLink = () => location.href.replace(/index\.html.*$|#.*$/, '').replace(/\/?$/, '/') + 'wizard.html';
const who = () => `${CODE}${P && P.petName ? ' (' + P.petName + ')' : ''}`;
const tell = msg => tellWizard(`${who()}: ${msg}`, wizLink());
const CARE_ES = { water: 'regó 💧', mist: 'roció 🌫️', wipe: 'limpió las hojas 🍃', light: 'movió la planta y mandó foto 📷' };

// ---------------------------------------------------------------- router
const FORMS = new Set(['notif', 'consent', 'pre', 'schedule', 'schedule-edit', 'hatch', 'final']);
let lastScreen = null;
function screenId() {
  if (!P || !P.lang) return 'lang';
  if (!P.consent) return 'consent';
  if (!P.pre) return 'pre';
  if (!P.schedule) return 'schedule';
  if (!P.placePhotoAt) return 'place';
  if (!P.hatched) return (now() - new Date(P.seedStart) >= SEED_MS) ? 'hatch' : 'seed';
  if (editingSched) return 'schedule-edit';
  if (P.finalRequested && !P.post && tab === 'final') return 'final';
  return tab === 'profile' ? 'profile' : 'home';
}
function render(force) {
  if (!force && reaction && Date.now() < reaction.until) return; // let the reaction play once, uninterrupted
  document.documentElement.lang = lang();
  const id = screenId();
  if (!force && id === lastScreen && FORMS.has(id)) return; // never wipe a half-filled form
  lastScreen = id;
  const banner = connectionError ? `<div class="warn" style="border-radius:0;text-align:center">⚠ ${lang() === 'es' ? 'Sin conexión: tus datos no se están guardando. Avísale a la investigadora.' : 'Not connected: your data is not being saved. Please tell the researcher.'}</div>`
    : mode === 'demo' ? `<div class="demo">${T().demo} <a href="wizard.html">Wizard panel →</a></div>` : '';
  const html = { lang: screenLang, consent: screenConsent, notif: screenNotif, pre: screenPre, schedule: () => screenSchedule(), place: screenPlace, seed: screenSeed, hatch: screenHatch, final: screenFinal, profile: screenProfile, home: screenHome, 'schedule-edit': () => screenSchedule(true) }[id]();
  $app.classList.toggle('fit', id === 'home');
  $app.innerHTML = banner + html;
  bind();
}

// ---------------------------------------------------------------- onboarding
function screenLang() {
  return `<div class="screen"><h1>Don't Leaf Me Alone</h1><p class="muted">${UI.en.chooseLang} · ${UI.es.chooseLang}</p>
  <button class="btn primary block" data-lang="es">Español</button><button class="btn soft block" data-lang="en">English</button></div>`;
}
function screenConsent() {
  const t = T();
  return `<div class="screen"><h1>${t.consentTitle}</h1><p>${t.consentBody}</p>
  <label class="chip"><input type="checkbox" id="agree"><span>${t.consentCheck}</span></label>
  <label class="chip"><input type="checkbox" id="agreePhotos"><span>${t.consentPhotos}</span></label>
  <label class="chip"><input type="checkbox" id="agreeNotif"><span>${t.consentNotif}</span></label>
  <button class="btn primary block" id="consentGo" disabled>${t.continue}</button></div>`;
}
function screenNotif() {
  const t = T(), topic = topicFor(CODE);
  return `<div class="screen"><h1>${t.notifTitle}</h1><p class="muted">${t.notifHint}</p>
  <ol class="steps"><li>${t.notifSteps[0]}</li><li>${t.notifSteps[1]}<div class="topic"><code>${esc(topic)}</code></div>
  <div class="row"><a class="btn soft" href="${esc(subscribeLink(topic))}">${t.notifOpen}</a><button class="btn ghost" id="copyTopic">${t.notifCopy}</button></div></li>
  <li>${t.notifSteps[2]}<div class="row"><button class="btn soft" id="notifTest">${t.notifTest}</button></div><p class="muted small" id="notifMsg"></p></li></ol>
  <button class="btn primary block" id="notifOk">${t.notifDone}</button><button class="btn ghost block" id="notifSkip">${t.notifSkip}</button></div>`;
}
const radio = (name, opts, vals) => `<div class="choices" role="radiogroup">${opts.map((o, i) => `<label class="chip"><input type="radio" name="${name}" value="${esc(vals ? vals[i] : o)}"><span>${esc(o)}</span></label>`).join('')}</div>`;
const scale5 = (name, left, right, extra) => `<div class="scale" role="radiogroup">${[1, 2, 3, 4, 5].map(v => `<label class="chip"><input type="radio" name="${name}" value="${v}" aria-label="${v}"><span>${v}</span></label>`).join('')}</div><div class="ends"><span>${esc(left)}</span><span>${esc(right)}</span></div>${extra || ''}`;
function iosSVG(i, t) { // 7 pictures: me + plant circles that overlap more at each step
  const sep = [48, 37, 29, 21, 14, 7, 1][i], c1 = 100 - sep / 2 - 9, c2 = 100 + sep / 2 + 9 - 18 + 18;
  const a = 100 - (sep + 36) / 2 + 18, b = 100 + (sep + 36) / 2 - 18;
  return `<svg viewBox="0 0 200 44" aria-hidden="true"><text x="${a - 24}" y="26" font-size="12" font-weight="800" fill="#6B3414" text-anchor="end">${t.me}</text><circle cx="${a}" cy="22" r="18" fill="#FBE3D2" fill-opacity="0.85" stroke="#B5502A" stroke-width="2"></circle><circle cx="${b}" cy="22" r="18" fill="#3A8F5C" fill-opacity="0.3" stroke="#2F7D4F" stroke-width="2"></circle><text x="${b + 24}" y="26" font-size="12" font-weight="800" fill="#1F5A37">${t.plantShort}</text></svg>`;
}
function iosBlock(t, name) {
  return `<div class="field"><span class="q">${t.iosTitle}</span><p class="muted small">${t.iosHint}</p><div class="ios">${[0, 1, 2, 3, 4, 5, 6].map(i => `<label class="chip"><input type="radio" name="${name}" value="${i + 1}" aria-label="${i + 1}"><span><b>${i + 1}</b>${iosSVG(i, t)}</span></label>`).join('')}</div><div class="ends"><span>${t.iosFar}</span><span>${t.iosClose}</span></div></div>`;
}
function godBlock(t, prefix) {
  return `<div class="field"><span class="q">${t.godTitle}</span><p class="muted small">${t.godHint}</p>${t.god.map(([a, b], i) => scale5(prefix + i, a, b)).join('<div style="height:6px"></div>')}</div>`;
}
function screenPre() {
  const t = T();
  return `<div class="screen"><h1>${t.preTitle}</h1><p class="muted">${t.preHint}</p>
  <div class="field"><label for="age">${t.age}</label><input type="number" id="age" min="16" max="99" inputmode="numeric"></div>
  <div class="field"><span class="q">${t.gender}</span>${radio('gender', t.genderOpts)}</div>
  <div class="field"><span class="q">${t.living}</span>${radio('living', t.livingOpts)}</div>
  <div class="field"><span class="q">${t.pets}</span>${radio('pets', [t.yes, t.no], ['yes', 'no'])}</div>
  <div class="field"><span class="q">${t.plantsNow}</span>${radio('plantsNow', t.plantsOpts)}</div>
  <div class="field"><span class="q">${t.peaceBefore}</span>${radio('peaceBefore', [t.yes, t.no], ['yes', 'no'])}</div>
  <div class="field"><span class="q">${t.likePlants}</span>${scale5('likePlants', t.disagree, t.agree)}</div>
  <div class="field"><span class="q">${t.likeGames}</span>${scale5('likeGames', t.disagree, t.agree, `<label class="chip"><input type="radio" name="likeGames" value="never"><span>${t.neverPlayed}</span></label>`)}</div>
  ${iosBlock(t, 'ios')}${godBlock(t, 'god')}
  <p class="warn" id="preErr" hidden></p>
  <button class="btn primary block" id="preGo">${t.continue}</button></div>`;
}
function screenSchedule(editing) {
  const t = T(), s = (P && P.schedule) || { wake: '07:30', leave: '09:00', home: '17:30', sleep: '23:30' };
  return `<div class="screen"><h1>${t.scheduleTitle}</h1><p class="muted">${t.scheduleHint}</p>
  ${['wake', 'leave', 'home', 'sleep'].map(k => `<div class="field"><label for="s_${k}">${t[k]}</label><input type="time" id="s_${k}" value="${s[k]}"></div>`).join('')}
  <button class="btn primary block" id="schedGo">${editing ? t.save : t.continue}</button>${editing ? `<button class="btn ghost block" data-tab="profile">${t.cancel}</button>` : ''}</div>`;
}
function screenPlace() {
  const t = T();
  return `<div class="screen"><h1>${t.placeTitle}</h1><p class="muted">${t.placeHint}</p>
  ${draft.photo ? `<img class="preview" src="${draft.photo.dataUrl}" alt="">${draft.photo.green < 0.06 ? `<p class="warn">${t.placeLow}</p>` : ''}` : ''}
  <label class="btn ${draft.photo ? 'ghost' : 'primary'} block">${ICON.light}<span>${draft.photo ? t.retake : t.takePhoto}</span><input class="sr" type="file" accept="image/*" capture="environment" id="placeFile"></label>
  ${draft.photo ? `<button class="btn primary block" id="placeGo">${t.continue}</button>` : ''}</div>`;
}
function screenSeed() {
  const t = T(), left = Math.max(0, SEED_MS - (now() - new Date(P.seedStart)));
  const mins = Math.ceil(left / 60000), tt = mins >= 60 ? `${Math.floor(mins / 60)} h ${mins % 60} min` : `${mins} min`;
  return `<div class="screen"><h1>${t.seedTitle}</h1><p class="muted">${t.seedHint}</p>
  <div class="seed-wrap" id="seedTap" role="button" tabindex="0" aria-label="${t.seedTap}">${seedSVG(P.state?.light ?? 0.5, periodOf(now(), P.schedule) === 'asleep' ? 'night' : periodOf(now(), P.schedule))}</div>
  <p style="text-align:center;font-weight:800;font-size:28px;font-variant-numeric:tabular-nums" id="seedLeft">${clock(left)}</p><p class="muted small" style="text-align:center">${fmt(t.seedLeft, { t: tt })}</p><p class="muted small" style="text-align:center">${t.seedTap}</p></div>`;
}
function clock(ms) { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' : '') + String(m).padStart(2, '0') + ':' + String(x).padStart(2, '0'); }
let seedTimer = null;
// Scripted first messages: "I'm thirsty" 5 min after hatching, "mist me" 10 h after, each held until the person's free time.
const FIRST_MESSAGES = [['water', 5 * 60e3], ['mist', 10 * 3600e3]];
async function scheduleFirstMessages(pers, petName) {
  const out = [];
  for (const [type, after] of FIRST_MESSAGES) {
    const due = Date.now() + (DEMO_FAST ? (type === 'water' ? 30e3 : 120e3) : after);
    const atMs = DEMO_FAST ? due : nextFreeTime(due, P.schedule);
    const text = (NUDGES[lang()][type] || {})[pers.id];
    const item = { id: 'sch-' + type + '-' + Date.now().toString(36), type, text, at: new Date(atMs).toISOString(), scripted: true };
    item.pushed = await push(topicFor(CODE), { title: (petName || 'Lulu') + ' 🌱', message: text, tags: ['seedling'], click: location.href, deliverAt: atMs });
    out.push(item);
  }
  S.addEvent(CODE, 'scheduled_messages', { items: out.map(i => i.type + '@' + i.at) });
  return out;
}
// When a scheduled message is due, it becomes the current in-app signal (the push already went out on time).
function deliverDue() {
  const due = (P.scheduled || []).filter(s => new Date(s.at) <= now());
  if (!due.length) return;
  const last = due[due.length - 1];
  save({ signal: { id: last.id, type: last.type, text: last.text, at: last.at, scripted: true }, scheduled: (P.scheduled || []).filter(s => new Date(s.at) > now()) });
  due.forEach(s => S.addEvent(CODE, 'scheduled_delivered', { signal: s.type }));
}
function screenHatch() {
  const t = T(), pers = P.personality || personalityFromCalibration(P.calib, CODE);
  return `<div class="screen"><h1>${t.hatchTitle}</h1><p class="muted">${t.hatchHint}</p>
  <div class="seed-wrap">${hatchSVG(pers)}</div>
  <div class="card"><b>${ARCH_NAME[lang()][pers.id]}</b>${radarSVG(pers, t.poles)}<p class="small">${ARCH_DESC[lang()][pers.id]}</p></div>
  <div class="field"><label for="petName">${t.namePh}</label><input type="text" id="petName" maxlength="20" autocomplete="off"></div>
  <button class="btn primary block" id="hatchGo" disabled>${t.nameBtn}</button></div>`;
}

// ---------------------------------------------------------------- home
function ago(iso) {
  const t = T(); if (!iso) return t.never;
  const m = Math.max(0, Math.round((now() - new Date(iso)) / 60000));
  return fmt(t.ago, { t: m < 60 ? `${m} ${t.min}` : m < 1440 ? `${Math.round(m / 60)} ${t.h}` : `${Math.round(m / 1440)} ${t.d}` });
}
// care button state: 'done' (marked) from the moment it is pressed until its cooldown ends; 'wait' if pressed again too soon
const pressedAt = {};   // marks the button the instant it is pressed, before the save comes back
const justPressed = type => !!pressedAt[type] && (Date.now() - pressedAt[type]) < cooldownMs(type) && !askedSince(type, new Date(pressedAt[type]).toISOString());
// 1st press: done (green) · 2nd too soon: wait (orange) · 3rd or more: stop (red)
function cls(type) { if (!inCooldown(type) && !justPressed(type)) { warned.delete(type); return ''; } const n = warned.get(type) || 0; return n >= 2 ? 'stop' : n === 1 ? 'wait' : 'done'; }
let doneTimer = null;
function refreshWhenCooldownEnds() {
  const left = ['water', 'mist', 'wipe', 'light'].map(type => { const prev = ((P && P.pending) || []).filter(c => c.type === type).map(c => c.at).sort().pop(); return prev ? new Date(prev).getTime() + cooldownMs(type) - now().getTime() : -1; }).filter(ms => ms > 0);
  clearTimeout(doneTimer); if (left.length) doneTimer = setTimeout(() => render(), Math.min(Math.min(...left) + 500, 6 * 3600e3)); // capped: browsers break timers past ~24 days
}
let shownMood = null, shownSVG = null, reaction = null;
function screenHome() {
  if (P && P.scheduled && P.scheduled.length) setTimeout(deliverDue, 0);
  setTimeout(refreshWhenCooldownEnds, 0);
  const t = T(), D = decide(P, now()), pers = D.personality, name = esc(P.petName || 'Lulu');
  const lightCat = D.light < 0.3 ? 'low' : D.light > 0.8 ? 'high' : 'mid';
  const per = D.period === 'asleep' ? 'night' : D.period;
  const lastWaterRaw = (P.pending || []).filter(c => c.type === 'water').map(c => c.at).sort().pop();
  const dream = lastWaterRaw && (now() - new Date(lastWaterRaw)) < 6 * 3600e3 && (P.state?.leaves || 'up') === 'down';
  const final = P.finalRequested && !P.post ? `<div style="padding:10px 14px 0"><div class="warn" style="display:flex;gap:10px;align-items:center;justify-content:space-between"><span>${t.finalBanner}</span><button class="btn primary" data-tab="final">${t.finalBtn}</button></div></div>` : (P.post ? `<div style="padding:10px 14px 0"><div class="card small">${t.thanks}</div></div>` : '');
  const sig = P.signal && P.signal.id !== P.signalSeen ? `<div class="signal" role="status"><b>${fmt(t.signalTitle, { name })}</b><span>${esc(P.signal.text)}</span><button class="btn primary" id="signalOk">${t.signalOk}</button></div>` : '';
  return `${final}<div class="top"><div style="display:flex;gap:10px;align-items:center"><span class="name">${name}</span><span class="pill">${ARCH_NAME[lang()][pers.id]}</span></div></div>
  <p class="evidence">${fmt(t.evidence, { soil: t.soil[D.soil], light: t.lightW[lightCat], leaves: t.leavesW[D.leaves], photo: ago(P.lastPhotoAt) })}</p>
  ${(() => { const live = reaction && Date.now() < reaction.until;
    const svg = live ? reactionSVG(reaction.kind, reaction.mood, per, { tall: true }) : moodSVG(D.mood, per, pers, { dream, tall: true, label: MOODNAME[lang()][D.mood] }); const key = live ? 'reaction' : D.mood + per;
    const old = !live && shownMood && shownMood !== key && shownMood !== 'reaction' ? shownSVG : null; shownMood = key; shownSVG = svg;
    return `<div class="scene" id="pet" role="button" tabindex="0" style="background:${BG[per] || BG.day}" aria-label="${fmt(t.tapHint, { name })}"><div class="${old ? 'mood-in' : ''}">${svg}</div>${old ? `<div class="mood-out" aria-hidden="true">${old}</div>` : ''}`; })()}
  ${sig || bubble ? `<div class="overlay-top">${sig}${bubble ? `<div class="bubble"><span>${esc(bubble)}</span></div>` : ''}</div>` : ''}
  ${warnMsg ? `<p class="scene-warn" role="alert"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 L22 20 H2 Z" fill="#8A3B12"></path><path d="M12 9 v5 M12 17 v.5" stroke="#fff" stroke-width="2.2" stroke-linecap="round"></path></svg><span>${esc(warnMsg)}</span></p>` : ''}</div>
  <div class="status"><b>${MOODNAME[lang()][D.mood]}</b><span class="muted small">${ACTIVITY[lang()][D.mood]} · ${fmt(t.tapHint, { name })}</span></div>
  <h2 style="padding:0 20px;font-size:15px">${fmt(t.careTitle, { name })}</h2>
  <div class="care care4">
    <button class="btn ${cls('water')}" data-care="water">${ICON.water}<span>${t.careWater}</span></button>
    <button class="btn ${cls('mist')}" data-care="mist">${ICON.mist}<span>${t.careMist}</span></button>
    <button class="btn ${cls('wipe')}" data-care="wipe">${ICON.wipe}<span>${t.careWipe}</span></button>
    <label class="btn ${cls('light')}" style="cursor:pointer">${ICON.light}<span>${t.careLight}</span><input class="sr" type="file" accept="image/*" capture="environment" id="lightFile"></label>
  </div><p class="note">${t.careNote}</p>${tabs()}`;
}
function tabs() {
  const t = T();
  return `<nav class="tabs"><button data-tab="home" ${tab === 'home' ? 'aria-current="page"' : ''}>${t.tabHome}</button><button data-tab="profile" ${tab === 'profile' ? 'aria-current="page"' : ''}>${t.tabProfile}</button></nav>`;
}
function say(text) { bubble = text; clearTimeout(bubbleTimer); bubbleTimer = setTimeout(() => { bubble = null; render(); }, 5000); render(); }

// Cooldown per care action, from peace lily care: water about once a week (when the top 2-3 cm of soil are dry),
// mist at most once a day, wipe the leaves every couple of weeks, and don't move her around more than once a day.
// A request from the plant (wizard signal or scripted message) for that care ends the cooldown early.
const TOO_SOON_H = { water: 7 * 24, mist: 24, wipe: 14 * 24, light: 24 };
const ASKS_FOR = { water: 'water', sippy: 'water', mist: 'mist', wipe: 'wipe', photo: 'light', retake: 'light', light: 'light', shade: 'light' };
let DEMO_FAST = false;                                             // demo: every cooldown is 30 s
const cooldownMs = type => DEMO_FAST ? 30000 : TOO_SOON_H[type] * 3600e3;
let warnMsg = null, warnTimer = null; const warned = new Map();
const askedSince = (type, t) => { const sg = P && P.signal; return !!(sg && sg.at && ASKS_FOR[sg.type] === type && new Date(sg.at) > new Date(t)); };
const inCooldown = type => { const prev = ((P && P.pending) || []).filter(c => c.type === type).map(c => c.at).sort().pop(); return !!prev && (now() - new Date(prev)) < cooldownMs(type) && !askedSince(type, prev); };
async function care(type, extra = {}) {
  const D = extra.D || decide(P, now()), arch = D.personality.id, sensed = extra.source === 'sensor';
  // pressing "I watered" right after the sensor already felt it: a thank-you, not a repeat
  const lastSensed = (P.pending || []).filter(c => c.type === type && c.source === 'sensor').map(c => c.at).sort().pop();
  if (!sensed && lastSensed && (now() - new Date(lastSensed)) < 30 * 60000) {
    react('accept', T().sensedConfirm, D.mood);
    S.addEvent(CODE, 'care_confirm', { action: type, after: 'sensor' }); return;
  }
  const prev = (P.pending || []).filter(c => c.type === type).map(c => c.at).sort().pop();
  const repeat = inCooldown(type);
  if (!repeat) pressedAt[type] = Date.now();
  let key = D.prepared[type];
  if (sensed && key === 'water_accept') key = 'water_sensed';
  if (type === 'light' && key === 'light') key = lightResponse(extra.brightness);
  if (repeat) {
    key = 'again';
    warned.set(type, (warned.get(type) || 0) + 1);
    warnMsg = fmt(T().tooSoon[type], { name: P.petName || 'Lulu' }); clearTimeout(warnTimer);
    warnTimer = setTimeout(() => { warnMsg = null; render(); }, 7000);
  }
  const text = line(lang(), arch, key, D.lineSeed + tapCount++);
  const warm = arch === 'drama' || arch === 'dreamer';            // expressive personalities show more
  const kind = /refuse|again/.test(key) ? 'refuse' : key === 'water_noneed' ? (warm ? 'accept' : 'nod')
    : /accept|light_ok|water_sensed/.test(key) ? 'accept' : key === 'light_dim' ? 'dim' : key === 'light_bright' ? 'bright' : null;
  if (kind) { reaction = { kind, mood: D.mood, until: Date.now() + REACTION_MS }; setTimeout(() => render(true), REACTION_MS + 50); }
  bubble = text; clearTimeout(bubbleTimer); bubbleTimer = setTimeout(() => { bubble = null; render(); }, 5000); render(true);
  const rec = careRecord(type, now(), { ...(extra.brightness != null ? { brightness: extra.brightness } : {}), ...(sensed ? { source: 'sensor' } : {}) });
  const patch = { pending: [...(P.pending || []), rec].slice(-40), lastCareAt: rec.at };
  if (type === 'light') patch.lastPhotoAt = rec.at;
  await save(patch);
  tell(`${sensed ? '📡 sensor: ' : ''}${CARE_ES[type]}${repeat ? ' (otra vez, muy pronto)' : ''} · ánimo ${D.mood} · respuesta ${key}${type === 'water' && D.soil === 'wet' ? ' · ⚠️ tierra mojada' : ''}${extra.brightness != null ? ' · brillo ' + Math.round(extra.brightness * 100) + '%' : ''}`);
  await S.addEvent(CODE, 'care', { action: type, response: key, mood: D.mood, soil: D.soil, repeat: !!repeat, overwater: type === 'water' && (D.soil === 'wet' || !!repeat), brightness: extra.brightness ?? null, source: sensed ? 'sensor' : 'button', jump: extra.jump ?? null });
}

// ---------------------------------------------------------------- photos
function readPhoto(file) {
  return new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const max = 480, k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0, c.width, c.height);
      const { brightness, green } = analyzePhoto(ctx, c.width, c.height);
      URL.revokeObjectURL(url); res({ dataUrl: c.toDataURL('image/jpeg', 0.6), brightness, green });
    };
    img.onerror = rej; img.src = url;
  });
}

// ---------------------------------------------------------------- profile
let diaryCache = [];
function screenProfile() {
  const t = T(), pers = P.personality || defaultPersonality(CODE), name = esc(P.petName || 'Lulu');
  const days = P.hatchedAt ? Math.max(1, Math.ceil((now() - new Date(P.hatchedAt)) / 864e5)) : 1;
  const items = diaryCache.filter(e => e.type === 'care' || e.type === 'hatch').slice(0, 30).map(e => {
    const k = e.type === 'hatch' ? 'hatch' : e.action;
    const d = new Date(e.at), when = d.toLocaleString(lang() === 'es' ? 'es-MX' : 'en-CA', { weekday: 'short', hour: '2-digit', minute: '2-digit' });
    return `<div><time>${when}</time><span>${fmt(t.ev[k] || k, { name })}</span></div>`;
  }).join('');
  return `<div class="screen"><h1>${name}</h1>
  <div class="card"><b>${t.profileAbout}: ${ARCH_NAME[lang()][pers.id]}</b>${radarSVG(pers, t.poles)}<p class="small">${ARCH_DESC[lang()][pers.id]}</p></div>
  <h2>${t.diary}</h2><p class="muted small">${days === 1 ? t.day1 : fmt(t.days, { n: days })}</p><div class="diary">${items || `<p class="muted small">${t.diaryEmpty}</p>`}</div>
  <h2>${fmt(t.guide, { name })}</h2><ul class="guide">${t.guideBody.map(g => `<li>${g}</li>`).join('')}</ul>
  <h2>${t.settings}</h2><div class="row"><button class="btn ${lang() === 'es' ? 'primary' : 'ghost'}" data-setlang="es">Español</button><button class="btn ${lang() === 'en' ? 'primary' : 'ghost'}" data-setlang="en">English</button><button class="btn ghost" id="editSched">${t.mySchedule}</button></div>
  ${P.finalRequested && !P.post ? `<button class="btn primary block" data-tab="final">${t.finalBtn}</button>` : ''}
  <h2>${t.study}</h2><p class="muted small">${t.studyBody} · ${esc(CODE)}</p></div>${tabs()}`;
}

// ---------------------------------------------------------------- final questionnaire
function screenFinal() {
  const t = T();
  return `<div class="screen"><h1>${t.finalTitle}</h1>
  ${iosBlock(t, 'ios')}${godBlock(t, 'god')}
  <div class="field"><span class="q">${t.attrTitle}</span><p class="muted small" id="attrSum">${fmt(t.attrHint, { n: 0 })}</p>
  ${t.attr.map((a, i) => `<div class="attr"><label for="attr${i}">${a}</label><input type="number" id="attr${i}" min="0" max="100" inputmode="numeric" value="0"></div>`).join('')}</div>
  <h2>${t.susTitle}</h2>${t.sus.map((q, i) => `<div class="field"><span class="q">${i + 1}. ${q}</span>${scale5('sus' + i, t.disagree, t.agree)}</div>`).join('')}
  <div class="field"><label for="comment">${t.comment}</label><textarea id="comment"></textarea></div>
  <p class="warn" id="finErr" hidden></p>
  <button class="btn primary block" id="finGo">${t.send}</button><button class="btn ghost block" data-tab="home">${t.back}</button></div>`;
}

// ---------------------------------------------------------------- events
const val = n => { const el = document.querySelector(`input[name="${n}"]:checked`); return el ? el.value : null; };
function bind() {
  $app.querySelectorAll('[data-lang]').forEach(b => b.onclick = async () => {
    await save({ lang: b.dataset.lang, createdAt: (P && P.createdAt) || now().toISOString(), state: (P && P.state) || { leaves: 'up', light: 0.5 } });
  });
  $app.querySelectorAll('[data-setlang]').forEach(b => b.onclick = () => save({ lang: b.dataset.setlang }));
  $app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { editingSched = false; tab = b.dataset.tab; window.scrollTo(0, 0); render(true); if (tab === 'profile') S.getEvents(CODE).then(e => { diaryCache = e; if (tab === 'profile') render(); }); });
  const agree = document.getElementById('agree');
  if (agree) agree.onchange = () => document.getElementById('consentGo').disabled = !agree.checked;
  const cg = document.getElementById('consentGo');
  if (cg) cg.onclick = () => { const c = { at: now().toISOString(), participate: true, photos: document.getElementById('agreePhotos').checked, notif: document.getElementById('agreeNotif').checked };
    save({ consent: c }); S.addEvent(CODE, 'consent', { photos: c.photos, notif: c.notif }); tell(`aceptó participar · fotos en el paper: ${c.photos ? 'sí' : 'no'} · notificaciones: ${c.notif ? 'sí' : 'no'}`); };
  const ct = document.getElementById('copyTopic');
  if (ct) ct.onclick = async () => { try { await navigator.clipboard.writeText(topicFor(CODE)); ct.textContent = T().notifCopied; } catch { /* the topic is shown on screen */ } };
  const nt = document.getElementById('notifTest');
  if (nt) nt.onclick = async () => { await push(topicFor(CODE), { title: (P.petName || 'Lulu') + ' 🌱', message: T().notifTestMsg, tags: ['seedling'], click: location.href }); document.getElementById('notifMsg').textContent = T().notifTestSent; S.addEvent(CODE, 'notif_test'); };
  const no = document.getElementById('notifOk');
  if (no) no.onclick = () => { save({ notifSetup: 'ok', notifSetupAt: now().toISOString() }); S.addEvent(CODE, 'notif_setup', { result: 'ok' }); tell('configuró las notificaciones ✓'); };
  const ns = document.getElementById('notifSkip');
  if (ns) ns.onclick = () => { save({ notifSetup: 'skipped', notifSetupAt: now().toISOString() }); S.addEvent(CODE, 'notif_setup', { result: 'skipped' }); tell('se saltó las notificaciones'); };
  const nset = document.getElementById('notifAgain');
  if (nset) nset.onclick = () => { save({ consent: { ...(typeof P.consent === 'object' ? P.consent : { at: P.consent, participate: true }), notif: true }, notifSetup: null }); };
  const sok = document.getElementById('signalOk');
  if (sok) sok.onclick = () => { const id = P.signal && P.signal.id; save({ signalSeen: id }); S.addEvent(CODE, 'signal_seen', { signal: P.signal && P.signal.type }); };
  const pre = document.getElementById('preGo');
  if (pre) pre.onclick = () => {
    const ans = { age: document.getElementById('age').value, gender: val('gender'), living: val('living'), pets: val('pets'), plantsNow: val('plantsNow'), peaceBefore: val('peaceBefore'), likePlants: val('likePlants'), likeGames: val('likeGames'), ios: val('ios'), godspeed: [0, 1, 2, 3, 4, 5].map(i => val('god' + i)) };
    const missing = !ans.age || !ans.living || !ans.pets || !ans.plantsNow || !ans.peaceBefore || !ans.likePlants || !ans.likeGames || !ans.ios || ans.godspeed.includes(null);
    const err = document.getElementById('preErr');
    if (missing) { err.hidden = false; err.textContent = lang() === 'es' ? 'Falta contestar alguna pregunta.' : 'Some questions are still unanswered.'; return; }
    save({ pre: { ...ans, at: now().toISOString() } }); tell('terminó el cuestionario inicial');
  };
  const sg = document.getElementById('schedGo');
  if (sg) sg.onclick = () => { const s = {}; ['wake', 'leave', 'home', 'sleep'].forEach(k => s[k] = document.getElementById('s_' + k).value); const wasEditing = editingSched; editingSched = false; tab = wasEditing ? 'profile' : 'home'; save({ schedule: s }).then(() => render(true)); };
  const es = document.getElementById('editSched');
  if (es) es.onclick = () => { editingSched = true; render(true); };
  const pf = document.getElementById('placeFile');
  if (pf) pf.onchange = async () => { if (!pf.files[0]) return; draft.photo = await readPhoto(pf.files[0]); render(); };
  const pg = document.getElementById('placeGo');
  if (pg) pg.onclick = async () => {
    pg.disabled = true; const at = now().toISOString();
    await S.addPhoto(CODE, { at, dataUrl: draft.photo.dataUrl, brightness: draft.photo.brightness, kind: 'placement' });
    await save({ placePhotoAt: at, lastPhotoAt: at, seedStart: at, calib: { brightness: draft.photo.brightness, green: draft.photo.green, at }, state: { ...(P.state || {}), light: draft.photo.brightness, lightAt: at, leaves: P.state?.leaves || 'up' } });
    S.addEvent(CODE, 'placement', { brightness: draft.photo.brightness, green: draft.photo.green }); tell(`mandó la foto del lugar 📷 (brillo ${Math.round(draft.photo.brightness * 100)}%) · empieza la semilla`); draft.photo = null;
  };
  clearInterval(seedTimer);
  const sl = document.getElementById('seedLeft');
  if (sl) seedTimer = setInterval(() => { const left = SEED_MS - (now() - new Date(P.seedStart)); if (left <= 0) { clearInterval(seedTimer); render(true); } else sl.textContent = clock(left); }, 1000);
  const seed = document.getElementById('seedTap');
  if (seed) { const shake = () => { const g = seed.querySelector('.seed'); g.classList.remove('shake'); void g.getBBox(); g.classList.add('shake'); S.addEvent(CODE, 'tap_seed'); }; seed.onclick = shake; seed.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') shake(); }; }
  const pn = document.getElementById('petName');
  if (pn) { pn.oninput = () => document.getElementById('hatchGo').disabled = !pn.value.trim(); }
  const hg = document.getElementById('hatchGo');
  if (hg) hg.onclick = async () => { const at = now().toISOString(); const pers = P.personality || personalityFromCalibration(P.calib, CODE); await save({ petName: pn.value.trim(), hatched: true, hatchedAt: at, personality: pers, scheduled: await scheduleFirstMessages(pers, pn.value.trim()) }); S.addEvent(CODE, 'hatch', { personality: pers.id, eager: pers.eager, expressive: pers.expressive }); tell(`su planta brotó: ${pn.value.trim()} · ${pers.name} 🌱`); say(line(lang(), pers.id, 'hatch', 0)); };
  const pet = document.getElementById('pet');
  if (pet) {
    const tap = () => { const D = decide(P, now()); const txt = line(lang(), D.personality.id, 'tap', D.lineSeed + tapCount++, D.mood); say(txt); S.addEvent(CODE, 'tap', { mood: D.mood }); };
    pet.onclick = tap; pet.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(); } };
  }
  $app.querySelectorAll('[data-care]').forEach(b => b.onclick = () => care(b.dataset.care));
  const lf = document.getElementById('lightFile');
  if (lf) lf.onchange = async () => {
    if (!lf.files[0]) return; const ph = await readPhoto(lf.files[0]);
    await S.addPhoto(CODE, { at: now().toISOString(), dataUrl: ph.dataUrl, brightness: ph.brightness, kind: 'light' });
    care('light', { brightness: ph.brightness });
  };
  // final questionnaire
  const attrs = [0, 1, 2].map(i => document.getElementById('attr' + i));
  if (attrs[0]) attrs.forEach(a => a.oninput = () => { const n = attrs.reduce((s, x) => s + (+x.value || 0), 0); document.getElementById('attrSum').textContent = fmt(T().attrHint, { n }); });
  const fg = document.getElementById('finGo');
  if (fg) fg.onclick = () => {
    const att = attrs.map(a => +a.value || 0), sum = att.reduce((a, b) => a + b, 0);
    const ans = { ios: val('ios'), godspeed: [0, 1, 2, 3, 4, 5].map(i => val('god' + i)), attribution: { plant: att[0], me: att[1], chance: att[2] }, sus: T().sus.map((_, i) => val('sus' + i)), comment: document.getElementById('comment').value };
    const err = document.getElementById('finErr');
    if (!ans.ios || ans.godspeed.includes(null) || ans.sus.includes(null)) { err.hidden = false; err.textContent = lang() === 'es' ? 'Falta contestar alguna pregunta.' : 'Some questions are still unanswered.'; return; }
    if (sum !== 100) { err.hidden = false; err.textContent = fmt(T().attrHint, { n: sum }); return; }
    tab = 'home'; save({ post: { ...ans, at: now().toISOString() } }); S.addEvent(CODE, 'final_done'); tell('terminó el cuestionario final 🎉');
  };
}

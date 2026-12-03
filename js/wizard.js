import { init, mode, connectionError } from './store.js';
import { moodSVG } from './lulu.js';
import { decide, setSoil, defaultPersonality, personalityFromCalibration, ARCHETYPES, moistureNow, sensorReading, sensorFresh, sensorTime, lightBucket, SENSOR_CAL } from './engine.js';
import { NUDGES, MOODNAME } from './text.js';
import { wizardTopic, subscribeLink, tellWizard, push, topicFor } from './notify.js';

const $ = document.getElementById('wz');
let S, people = [], events = [], photos = [], sensors = [], newCodeDraft = '';
const sensorOpen = new Set();   // keeps "Calibrate / simulate" open across re-renders
const sensorOf = p => p.sensorId ? sensors.find(x => x.id === p.sensorId) || null : null;
const askPhoto = new Set(), customDraft = {};
let flash = {};   // code -> short confirmation shown on the card
// Desktop notifications while this panel is open (in addition to ntfy on the phone)
const seenEv = new Set(); let evBooted = false;
const NOTIFY_TYPES = new Set(['care', 'placement', 'hatch', 'final_done', 'consent', 'signal_seen']);
function desktopNotify(e) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  try { new Notification(`${e.code}: ${describe(e)}`, { tag: e.id }); } catch { /* some browsers only allow this from a service worker */ }
}
// Signals the wizard can send: shown inside the participant's app, and copied for WhatsApp
const SIGNALS = [['water', '💧 Water'], ['sippy', '💧 Soon water'], ['dry', '🚱 Too wet'], ['shade', '☀️ Too bright'], ['light', '🌑 Too dark'], ['mist', '🌫️ Mist'], ['wipe', '🍃 Wipe leaves'], ['photo', '📷 Photo'], ['retake', '🔁 Retake photo']];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const now = () => new Date();
const ago = iso => { if (!iso) return '—'; const m = Math.round((now() - new Date(iso)) / 60000); return m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; };
const hhmm = iso => new Date(iso).toLocaleString('en-CA', { weekday: 'short', hour: '2-digit', minute: '2-digit' });
const base = location.href.replace(/wizard\.html.*$/, '');
const linkFor = code => `${base}index.html#${encodeURIComponent(code)}`;

(async function boot() {
  S = await init();
  S.watchParticipants(p => { people = p.sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true })); render(); });
  S.watchSensors(list => { const t = now().toISOString(); sensors = list.map(x => ({ ...x, _seenAt: (sensors.find(o => o.id === x.id && o.soil === x.soil && o.light === x.light && o.touches === x.touches) || {})._seenAt || t })); render(); });
  S.watchEvents(e => {
    events = e;
    if (evBooted) e.filter(x => !seenEv.has(x.id) && NOTIFY_TYPES.has(x.type)).forEach(desktopNotify);
    e.forEach(x => seenEv.add(x.id)); evBooted = true; render();
  });
  S.watchPhotos(ph => { photos = ph; render(); });
  setInterval(render, 60000);
})();

function stage(p) {
  if (p.post) return 'Done ✓';
  if (p.hatched) return 'Living with the pet';
  if (p.placePhotoAt) return 'Seed (calibrating)';
  if (p.schedule) return 'Onboarding: placement photo';
  if (p.pre) return 'Onboarding: schedule';
  if (p.consent) return 'Onboarding: questionnaire';
  if (p.lang) return 'Onboarding: consent';
  return 'Link not opened yet';
}

let renderLater = false;
function render() {
  const ae = document.activeElement;
  if (ae && ae.tagName === 'INPUT' && $.contains(ae)) { if (!renderLater) { renderLater = true; ae.addEventListener('blur', () => { renderLater = false; setTimeout(render, 150); }, { once: true }); } return; }
  const typed = document.getElementById('newCode'); if (typed) newCodeDraft = typed.value;
  const today = now().toDateString();
  const care = events.filter(e => e.type === 'care');
  const careToday = care.filter(e => new Date(e.at).toDateString() === today).length;
  const waiting = photos.filter(p => !p.reviewed);
  const cards = people.map(card);
  const alerts = cards.reduce((n, c) => n + c.alerts, 0);
  $.innerHTML = `
  ${connectionError ? `<div class="warn">NOT CONNECTED to Firebase: nothing is being saved. ${esc(connectionError)}</div>` : mode === 'firebase' ? '<div class="small" style="color:#1F5A37;font-weight:800">● Connected to Firebase · data is being saved</div>' : ''}
  ${mode === 'demo' && !connectionError ? '<div class="demo" style="border-radius:10px">Demo mode: data lives in this browser only. Open index.html#P1-fast in another tab to play the participant (1-minute seed).</div>' : ''}
  <header><div><h1>Wizard panel</h1><p class="muted">Don't Leaf Me Alone · ${now().toLocaleString('en-CA', { weekday: 'short', hour: '2-digit', minute: '2-digit' })}</p></div>
  <div class="row"><a class="btn ghost" href="index.html">← Participant app</a><button class="btn ghost" id="csv">Export CSV</button><button class="btn ghost" id="finalAll">Send final questionnaire to all</button></div></header>
  <div class="tiles">
    <div class="tile">Participants<b>${people.length}</b></div>
    <div class="tile">Care actions today<b>${careToday}</b></div>
    <div class="tile">Photos waiting<b>${waiting.length}</b></div>
    <div class="tile ${alerts ? 'alert' : ''}">Alerts<b>${alerts}</b></div>
  </div>
  <details class="panel"><summary><b>My notifications</b> <span class="muted small">(ntfy on your phone + this panel)</span></summary>
    <ol class="small" style="padding-left:18px;display:flex;flex-direction:column;gap:6px;margin:8px 0 0">
      <li>Install <b>ntfy</b> on your phone (App Store / Google Play).</li>
      <li>Tap <b>+</b> and subscribe to <code style="user-select:all">${esc(wizardTopic)}</code> (server: ntfy.sh). Keep this topic private.</li>
      <li>Press <b>Send test</b>. Every care action, photo, consent, name and questionnaire will reach your phone.</li></ol>
    <div class="row"><button class="mini soft" id="wzTest">Send test</button><button class="mini ghost" data-copy="${esc(wizardTopic)}">Copy topic</button>
    <button class="mini ghost" id="deskOn">${'Notification' in window && Notification.permission === 'granted' ? 'Desktop notifications on ✓' : 'Turn on desktop notifications'}</button></div></details>
  <div class="panel"><b>Add participant</b>
    <div class="row" style="align-items:center"><input type="text" id="newCode" placeholder="Code, e.g. P1" style="max-width:160px" value="${esc(newCodeDraft)}">
    <button class="btn primary" id="addP">Create</button></div>
    <p class="muted small">The personality is not chosen by you: it comes from the plant's placement photo (light → fast/slow drinker, leaf surface → expressive/reserved). Send each person the link on their card.</p></div>
  <div class="cols"><div class="cards">${cards.map(c => c.html).join('') || '<p class="muted">No participants yet.</p>'}</div>
  <div class="side">
    <div class="panel"><b>New photos (${waiting.length})</b><div class="photos">${waiting.slice(0, 8).map(ph => `<figure><img src="${ph.dataUrl || ''}" alt="Photo from ${esc(ph.code)}"><figcaption><b>${esc(ph.code)}</b> · ${hhmm(ph.at)} · brightness ${Math.round((ph.brightness ?? 0) * 100)}%</figcaption><button class="mini ghost" data-reviewed="${ph.id}">Reviewed</button></figure>`).join('') || '<p class="muted small">Nothing to review.</p>'}</div></div>
    <div class="panel"><b>Latest events</b><div class="log">${events.filter(e => e.type !== 'open').slice(0, 40).map(e => `<span>${hhmm(e.at)} · <b>${esc(e.code)}</b> ${esc(describe(e))}</span>`).join('') || '—'}</div></div>
  </div></div>`;
  bind();
}

function describe(e) {
  if (e.type === 'care') return `${e.action} → "${e.response}" (mood ${e.mood}${e.overwater ? ', OVERWATER' : ''})`;
  if (e.type === 'tap') return `tapped the pet (${e.mood})`;
  if (e.type === 'nudge_sent') return `nudge sent: ${e.need}`;
  if (e.type === 'signal_sent') return `you sent "${e.signal}": ${e.text}`;
  if (e.type === 'signal_seen') return `read your message (${e.signal})`;
  if (e.type === 'consent') return `consent ✓ · photos in paper: ${e.photos ? 'yes' : 'no'} · WhatsApp: ${e.notif ? 'yes' : 'no'}`;
  if (e.type === 'placement') return `placement photo (brightness ${Math.round((e.brightness ?? 0) * 100)}%)`;
  if (e.type === 'hatch') return `sprouted (${e.personality})`;
  return e.type.replace(/_/g, ' ');
}

// ---- v2: real sensor. Link a participant to an ESP32 document (sensors/<id>), see live readings, calibrate.
function sensorBlock(p, D) {
  const sn = sensorOf(p), cal = { ...SENSOR_CAL, ...(p.sensorCal || {}) }, code = esc(p.code);
  const ids = [...new Set(sensors.map(x => x.id).concat(p.sensorId ? [p.sensorId] : [], [p.code]))].sort();
  const pick = `<select data-sensorpick="${code}" style="min-height:30px"><option value="">none (Wizard of Oz)</option>${ids.map(id => `<option value="${esc(id)}" ${id === p.sensorId ? 'selected' : ''}>${esc(id)}</option>`).join('')}</select>`;
  if (!p.sensorId) return `<div class="seg"><span>Sensor</span>${pick}</div>`;
  const fresh = sn && sensorFresh(sn, now()), r = sensorReading(sn, p.sensorCal), t = sn && (sensorTime(sn) || new Date(sn._seenAt));
  const pct = v => v == null ? '—' : Math.round(v * 100) + '%';
  const live = sn ? `Soil <b>${sn.soil ?? '—'}</b> → ${pct(r.moist)} (${D.soil}) · Light <b>${sn.light ?? '—'}</b> → ${pct(r.light)} (${lightBucket(r.light) || '—'}) · Touches <b>${sn.touches ?? 0}</b>${sn.touching ? ' ✋' : ''} · ${t ? ago(t.toISOString()) : '—'}` : 'no readings yet';
  const cb = (k, label) => `<button class="mini ghost" data-sensorcal="${k}" data-code="${code}">${label}</button>`;
  const sim = (k, label) => `<button class="mini ghost" data-sensorsim="${k}" data-code="${code}">${label}</button>`;
  return `<div class="seg"><span>Sensor</span>${pick}<span class="small" style="width:auto;font-weight:600;color:${fresh ? '#2F7D4F' : '#B3261E'}">${fresh ? '● live: soil & light come from the sensor' : '● no fresh reading (10 min): using your buttons'}</span></div>
    <p class="small" style="margin:0">${live}</p>
    <details class="small" data-sensordet="${code}" ${sensorOpen.has(p.code) ? 'open' : ''}><summary>Calibrate / simulate</summary>
      <div class="row" style="margin-top:6px">${cb('soilDry', 'Soil is DRY now')}${cb('soilWet', 'Soil just WATERED now')}${cb('lightDark', 'DARK now')}${cb('lightBright', 'BRIGHT now')}${cb('reset', 'Reset')}</div>
      <p class="muted" style="margin:4px 0">dry ${cal.soilDry} · wet ${cal.soilWet} · dark ${cal.lightDark} · bright ${cal.lightBright}</p>
      <div class="row">${sim('water', 'Sim: water')}${sim('dry', 'Sim: dry')}${sim('touch', 'Sim: touch')}${sim('dark', 'Sim: dark')}${sim('ok', 'Sim: light OK')}${sim('bright', 'Sim: bright')}</div>
    </details>`;
}
function card(p) {
  const predicted = p.personality || (p.calib ? personalityFromCalibration(p.calib, p.code) : null), D = decide({ ...p, sensor: sensorOf(p), personality: predicted || defaultPersonality(p.code) }, now()), pers = predicted || defaultPersonality(p.code), ev = events.filter(e => e.code === p.code);
  const cnt = t => ev.filter(e => e.type === 'care' && e.action === t).length;
  const lastAct = ev.find(e => !['open', 'wizard_update', 'nudge_sent', 'final_requested'].includes(e.type));
  const opens = ev.filter(e => e.type === 'open').length, taps = ev.filter(e => e.type === 'tap').length;
  const over = ev.filter(e => e.overwater).length;
  const alerts = [];
  if (over) alerts.push(`Watered with wet soil ×${over}`);
  const m = moistureNow(D.state, now());
  if (D.soil === 'dry') alerts.push('Soil estimated dry: send "Water"');
  if (D.soil === 'low') alerts.push('Soil getting dry: "Soon water" suggested');
  if (D.period === 'day' && D.light < 0.3) alerts.push('Low light: ask to move (before 15:00)');
  if (p.hatched && p.lastSeen && now() - new Date(p.lastSeen) > 12 * 3600e3) alerts.push('Not seen for 12 h+');
  const s = p.state || {}, soilCat = D.soil, leaves = s.leaves || 'up', lightCat = D.light < 0.3 ? 'low' : D.light > 0.8 ? 'high' : 'ok';
  const need = D.needs[0] || (D.mood === 'soggy' ? 'dry' : null);
  const suggest = D.soil === 'low' ? 'sippy' : need;
  const btn = (grp, v, label, on) => `<button data-code="${esc(p.code)}" data-${grp}="${v}" aria-pressed="${on}">${label}</button>`;
  const html = `<div class="pcard">
    <div class="hd"><b>${esc(p.code)} · ${esc(p.petName || '—')}</b><span class="muted small">${(p.lang || '?').toUpperCase()}</span></div>
    <div style="display:flex;gap:10px;align-items:center"><div class="thumb">${moodSVG(D.mood, D.period === 'asleep' ? 'night' : D.period, pers, { noDecor: true })}</div>
    <div class="small"><b>${MOODNAME.en[D.mood]}</b> · ${D.period}<br>${esc(stage(p))}<br><span class="muted">last seen ${ago(p.lastSeen)}</span><br><span class="muted">last activity: ${lastAct ? esc(describe(lastAct)) + ' · ' + ago(lastAct.at) : '—'}</span></div></div>
    <div class="seg"><span>Persona</span><span style="width:auto;font-weight:600">${predicted ? `${pers.name} · eager ${pers.eager} · expressive ${pers.expressive}${p.hatched ? '' : p.personality?.from === 'wizard' ? ' (set by you)' : ' (preview)'}` : 'from the placement photo'}</span></div>
    ${p.hatched ? '' : `<div class="seg"><span>Change</span>${btn('persona', 'auto', 'Photo', p.personality?.from !== 'wizard')}${Object.values(ARCHETYPES).map(a => btn('persona', a.id, a.name.split(' ')[0], p.personality?.from === 'wizard' && p.personality.id === a.id)).join('')}</div>`}
    ${sensorBlock(p, D)}
    <div class="seg"><span>Soil</span>${btn('soil', 'dry', 'Dry', soilCat === 'dry')}${btn('soil', 'low', 'A bit dry', soilCat === 'low')}${btn('soil', 'ok', 'OK', soilCat === 'ok')}${btn('soil', 'wet', 'Soaked', (p.state || {}).soil === 'wet')}<span class="muted" style="width:auto;font-weight:600">est. ${Math.round(m * 100)}%</span></div>
    <div class="seg"><span>Leaves</span>${btn('leaves', 'down', 'Down', leaves === 'down')}${btn('leaves', 'up', 'Up', leaves === 'up')}</div>
    <div class="seg"><span>Light</span>${btn('light', '0.2', 'Low', lightCat === 'low')}${btn('light', '0.55', 'OK', lightCat === 'ok')}${btn('light', '0.9', 'Bright', lightCat === 'high')}</div>
    <p class="small muted">Water ${cnt('water')} · Mist ${cnt('mist')} · Wipe ${cnt('wipe')} · Photos ${cnt('light')} · Opens ${opens} · Taps ${taps}</p>
    ${alerts.map(a => `<p class="warn" style="margin:0;padding:6px 10px">${esc(a)}</p>`).join('')}
    ${(() => { const c = typeof p.consent === 'object' ? p.consent : null; return `<p class="small muted" style="margin:0">Consent ${p.consent ? '✓' : '—'}${c ? ` · photos in paper: <b>${c.photos ? 'yes' : 'no'}</b> · WhatsApp: <b>${c.notif ? 'yes' : 'no'}</b>` : ''}</p>`; })()}
    <div class="sig"><b class="small">Send a message from the plant</b>
      <div class="row">${SIGNALS.map(([k, l]) => `<button class="mini ${k === suggest ? 'dark' : 'ghost'}" data-signal="${k}" data-code="${esc(p.code)}" title="${esc((NUDGES[p.lang || 'en'][k] || {})[pers.id] || '')}">${l}</button>`).join('')}</div>
      ${(p.scheduled || []).length ? `<p class="small muted" style="margin:0">Scheduled: ${(p.scheduled || []).map(s => `${esc(s.type)} at ${hhmm(s.at)}${s.pushed === false ? ' (push failed)' : ''}`).join(' · ')}</p>` : ''}
      <div class="row" style="align-items:center"><input type="text" placeholder="Custom message…" data-custom="${esc(p.code)}" value="${esc(customDraft[p.code] || '')}" style="flex:1;min-width:140px;min-height:34px"><button class="mini soft" data-signal="custom" data-code="${esc(p.code)}">Send</button></div>
      ${p.signal ? `<span class="small muted">Last: "${esc(p.signal.text)}" · ${ago(p.signal.at)} · ${p.signalSeen === p.signal.id ? 'read ✓' : 'not read yet'}</span>` : ''}
      ${flash[p.code] ? `<span class="small" style="color:var(--accent-ink);font-weight:700">${esc(flash[p.code])}</span>` : ''}</div>
    <div class="row" style="justify-content:space-between;align-items:center"><span class="small muted">Pre ${p.pre ? '✓' : '—'} · Final ${p.post ? '✓' : p.finalRequested ? 'sent' : '—'}</span>
    <div class="row"><button class="mini ghost" data-final="${esc(p.code)}">${p.finalRequested ? 'Final sent' : 'Send final'}</button><button class="mini ghost" data-copy="${esc(linkFor(p.code))}">Copy link</button><button class="mini ghost" data-del="${esc(p.code)}">Reset</button></div></div>
    <a class="link" href="${esc(linkFor(p.code))}" target="_blank" rel="noopener">${esc(linkFor(p.code))}</a>
  </div>`;
  return { html, alerts: alerts.length };
}

function bind() {
  const upd = async (code, patch) => { const p = people.find(x => x.code === code); const st = { ...(p.state || {}), ...patch, updatedAt: now().toISOString() }; await S.saveParticipant(code, { state: st }); S.addEvent(code, 'wizard_update', { patch: JSON.stringify(patch) }); };
  $.querySelectorAll('[data-soil]').forEach(b => b.onclick = () => { const p = people.find(x => x.code === b.dataset.code); const st = setSoil(p.state || {}, b.dataset.soil, now()); upd(p.code, { moist: st.moist, moistAt: st.moistAt, soil: b.dataset.soil }); });
  $.querySelectorAll('[data-persona]').forEach(b => b.onclick = () => {
    const code = b.dataset.code, id = b.dataset.persona, p = people.find(x => x.code === code);
    if (!p || p.hatched) return;
    const mid = r => Math.round((r[0] + r[1]) / 2 * 100) / 100, a = ARCHETYPES[id];
    const personality = id === 'auto' ? null : { id, name: a.name, eager: mid(a.eager), expressive: mid(a.expressive), from: 'wizard' };
    S.saveParticipant(code, { personality }); S.addEvent(code, 'persona_override', { personality: id, photoPrediction: p.calib ? personalityFromCalibration(p.calib, code).id : null });
  });
  $.querySelectorAll('[data-sensordet]').forEach(d => d.ontoggle = () => { d.open ? sensorOpen.add(d.dataset.sensordet) : sensorOpen.delete(d.dataset.sensordet); });
  $.querySelectorAll('[data-sensorpick]').forEach(sel => sel.onchange = () => {
    const code = sel.dataset.sensorpick, sid = sel.value || null;
    S.saveParticipant(code, { sensorId: sid }); S.addEvent(code, 'sensor_link', { sensorId: sid });
  });
  $.querySelectorAll('[data-sensorcal]').forEach(b => b.onclick = () => {
    const p = people.find(x => x.code === b.dataset.code), sn = sensorOf(p), k = b.dataset.sensorcal;
    if (k === 'reset') { S.saveParticipant(p.code, { sensorCal: null }); return; }
    if (!sn) return;
    const raw = k.startsWith('soil') ? sn.soil : sn.light;
    S.saveParticipant(p.code, { sensorCal: { ...(p.sensorCal || {}), [k]: raw } }); S.addEvent(p.code, 'sensor_calibrate', { [k]: raw });
  });
  $.querySelectorAll('[data-sensorsim]').forEach(b => b.onclick = () => {
    const p = people.find(x => x.code === b.dataset.code), sn = sensorOf(p) || {}, c = { ...SENSOR_CAL, ...(p.sensorCal || {}) }, k = b.dataset.sensorsim;
    const patch = { at: now().toISOString(), simulated: true };
    if (k === 'water') patch.soil = Math.round(c.soilWet + 100);
    if (k === 'dry') patch.soil = Math.round(c.soilDry - 100);
    if (k === 'touch') { patch.touches = (sn.touches || 0) + 1; patch.touching = false; }
    const L = f => Math.round(c.lightDark + f * (c.lightBright - c.lightDark));
    if (k === 'dark') patch.light = L(0.1); if (k === 'ok') patch.light = L(0.55); if (k === 'bright') patch.light = L(0.95);
    S.setSensor(p.sensorId, patch);
  });
  $.querySelectorAll('[data-leaves]').forEach(b => b.onclick = () => upd(b.dataset.code, { leaves: b.dataset.leaves }));
  $.querySelectorAll('[data-light]').forEach(b => b.onclick = () => upd(b.dataset.code, { light: +b.dataset.light, lightAt: now().toISOString() }));
  $.querySelectorAll('[data-final]').forEach(b => b.onclick = () => { S.saveParticipant(b.dataset.final, { finalRequested: now().toISOString() }); S.addEvent(b.dataset.final, 'final_requested'); });
  $.querySelectorAll('[data-nudge]').forEach(b => b.onclick = () => { S.addEvent(b.dataset.nudge, 'nudge_sent', { need: b.dataset.need }); if (b.dataset.need === 'photo') { askPhoto.delete(b.dataset.nudge); } });
  $.querySelectorAll('[data-custom]').forEach(i => i.oninput = () => { customDraft[i.dataset.custom] = i.value; });
  $.querySelectorAll('[data-signal]').forEach(b => b.onclick = async () => {
    const p = people.find(x => x.code === b.dataset.code), type = b.dataset.signal;
    const pers = p.personality || (p.calib ? personalityFromCalibration(p.calib, p.code) : defaultPersonality(p.code));
    const text = type === 'custom' ? (customDraft[p.code] || '').trim() : (NUDGES[p.lang || 'en'][type] || {})[pers.id];
    if (!text) return;
    const sig = { id: Date.now().toString(36), type, text, at: now().toISOString() };
    await S.saveParticipant(p.code, { signal: sig });
    // also a real push notification on the participant's phone (ntfy), if they subscribed during setup
    const pushed = await push(topicFor(p.code), { title: (p.petName || 'Lulu') + ' 🌱', message: text, tags: ['seedling'], click: linkFor(p.code) });
    S.addEvent(p.code, 'signal_sent', { signal: type, text, pushed });
    const wa = `${p.petName || 'Lulu'} 🌱: ${text}`;
    let copied = false; try { await navigator.clipboard.writeText(wa); copied = true; } catch { /* clipboard blocked */ }
    if (type === 'custom') customDraft[p.code] = '';
    flash[p.code] = (pushed ? 'Push sent ✓ · ' : 'Push failed · ') + (copied ? 'shown in the app ✓ · text copied for WhatsApp' : 'shown in the app ✓ · copy for WhatsApp: ' + wa);
    setTimeout(() => { delete flash[p.code]; render(); }, 8000); render();
  });
  // Reset = delete this participant so the link starts from zero (two clicks, no browser dialog). Their old events stay in the log.
  $.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
    if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = 'Click again to reset'; setTimeout(() => { delete b.dataset.armed; b.textContent = 'Reset'; }, 4000); return; }
    await S.deleteParticipant(b.dataset.del); S.addEvent(b.dataset.del, 'reset');
  });
  const wt = document.getElementById('wzTest');
  if (wt) wt.onclick = async () => { const ok = await tellWizard('Test from the wizard panel ✓', location.href); wt.textContent = ok ? 'Sent ✓ check your phone' : 'Failed (network?)'; };
  const dk = document.getElementById('deskOn');
  if (dk) dk.onclick = async () => { if (!('Notification' in window)) { dk.textContent = 'Not supported here'; return; } const r = await Notification.requestPermission(); dk.textContent = r === 'granted' ? 'Desktop notifications on ✓' : 'Blocked by the browser'; };
  $.querySelectorAll('[data-askphoto]').forEach(b => b.onclick = () => { const c = b.dataset.askphoto; askPhoto.has(c) ? askPhoto.delete(c) : askPhoto.add(c); render(); });
  $.querySelectorAll('[data-copy]').forEach(b => b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied ✓'; } catch { prompt('Copy:', b.dataset.copy); } });
  $.querySelectorAll('[data-reviewed]').forEach(b => b.onclick = () => S.setPhoto(b.dataset.reviewed, { reviewed: true, reviewedAt: now().toISOString() }));
  document.getElementById('finalAll').onclick = () => { if (!confirmSafe('Send the final questionnaire to everyone?')) return; people.forEach(p => { if (!p.finalRequested) { S.saveParticipant(p.code, { finalRequested: now().toISOString() }); S.addEvent(p.code, 'final_requested'); } }); };
  document.getElementById('addP').onclick = async () => {
    const code = document.getElementById('newCode').value.trim().toUpperCase(); if (!code) return;
    if (people.some(p => p.code === code)) { newCodeDraft = ''; document.getElementById('newCode').value = ''; return; }
    await S.saveParticipant(code, { createdAt: now().toISOString(), state: { leaves: 'up', light: 0.5 } });
    newCodeDraft = ''; document.getElementById('newCode').value = ''; render();
  };
  document.getElementById('csv').onclick = exportCSV;
}
// a tiny in-page confirm, so no browser dialog is needed
function confirmSafe(msg) { const b = document.getElementById('finalAll'); if (b.dataset.armed) { delete b.dataset.armed; return true; } b.dataset.armed = '1'; b.textContent = 'Click again to confirm'; setTimeout(() => { delete b.dataset.armed; b.textContent = 'Send final questionnaire to all'; }, 4000); return false; }

function toCSV(rows) {
  const cols = [...new Set(rows.flatMap(r => Object.keys(r)))];
  const cell = v => { const s = v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  return [cols.join(','), ...rows.map(r => cols.map(c => cell(r[c])).join(','))].join('\n');
}
function download(name, text) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' })); a.download = name; a.click(); }
// Test data is left out of the export: codes that start with TEST, and anything a participant did before their last Reset.
const isTest = code => /^TEST/i.test(String(code || ''));
function cleanData(d) {
  const lastReset = {};
  d.events.filter(e => e.type === 'reset').forEach(e => { if (!lastReset[e.code] || e.at > lastReset[e.code]) lastReset[e.code] = e.at; });
  const keep = r => !isTest(r.code) && !(lastReset[r.code] && String(r.at) <= lastReset[r.code]);
  return { participants: d.participants.filter(p => !isTest(p.code)), events: d.events.filter(keep), photos: d.photos.filter(keep) };
}
async function exportCSV() {
  const d = cleanData(await S.allData());
  const flat = d.participants.map(p => {
    const r = { code: p.code, lang: p.lang, petName: p.petName, personality: p.personality?.id, eager: p.personality?.eager, expressive: p.personality?.expressive, createdAt: p.createdAt, consent: p.consent, hatchedAt: p.hatchedAt, finalRequested: p.finalRequested, schedule: p.schedule };
    Object.entries(p.pre || {}).forEach(([k, v]) => r['pre_' + k] = v);
    Object.entries(p.post || {}).forEach(([k, v]) => r['post_' + k] = v);
    if (p.post?.sus) { const s = p.post.sus.map(Number); r.post_SUS_score = s.reduce((a, v, i) => a + (i % 2 === 0 ? v - 1 : 5 - v), 0) * 2.5; }
    return r;
  });
  const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
  download(`participants_${stamp}.csv`, toCSV(flat));
  download(`events_${stamp}.csv`, toCSV(d.events));
  download(`photos_${stamp}.csv`, toCSV(d.photos));
}

import { init, mode } from './store.js';
import { moodSVG } from './lulu.js';
import { decide, setSoil, defaultPersonality, personalityFromCalibration, ARCHETYPES, moistureNow } from './engine.js';
import { NUDGES, MOODNAME } from './text.js';

const $ = document.getElementById('wz');
let S, people = [], events = [], photos = [], newCodeDraft = '';
const askPhoto = new Set();
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const now = () => new Date();
const ago = iso => { if (!iso) return '—'; const m = Math.round((now() - new Date(iso)) / 60000); return m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; };
const hhmm = iso => new Date(iso).toLocaleString('en-CA', { weekday: 'short', hour: '2-digit', minute: '2-digit' });
const base = location.href.replace(/wizard\.html.*$/, '');
const linkFor = code => `${base}index.html#${encodeURIComponent(code)}`;

(async function boot() {
  S = await init();
  S.watchParticipants(p => { people = p.sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true })); render(); });
  S.watchEvents(e => { events = e; render(); });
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

function render() {
  const typed = document.getElementById('newCode'); if (typed) newCodeDraft = typed.value;
  const today = now().toDateString();
  const care = events.filter(e => e.type === 'care');
  const careToday = care.filter(e => new Date(e.at).toDateString() === today).length;
  const waiting = photos.filter(p => !p.reviewed);
  const cards = people.map(card);
  const alerts = cards.reduce((n, c) => n + c.alerts, 0);
  $.innerHTML = `
  ${mode === 'demo' ? '<div class="demo" style="border-radius:10px">Demo mode: data lives in this browser only. Open index.html#P1-fast in another tab to play the participant (1-minute seed).</div>' : ''}
  <header><div><h1>Wizard panel</h1><p class="muted">Don't Leaf Me Alone · ${now().toLocaleString('en-CA', { weekday: 'short', hour: '2-digit', minute: '2-digit' })}</p></div>
  <div class="row"><a class="btn ghost" href="index.html">← Participant app</a><button class="btn ghost" id="csv">Export CSV</button><button class="btn ghost" id="finalAll">Send final questionnaire to all</button></div></header>
  <div class="tiles">
    <div class="tile">Participants<b>${people.length}</b></div>
    <div class="tile">Care actions today<b>${careToday}</b></div>
    <div class="tile">Photos waiting<b>${waiting.length}</b></div>
    <div class="tile ${alerts ? 'alert' : ''}">Alerts<b>${alerts}</b></div>
  </div>
  <div class="panel"><b>Add participant</b>
    <div class="row" style="align-items:center"><input type="text" id="newCode" placeholder="Code, e.g. P1" style="max-width:160px" value="${esc(newCodeDraft)}">
    <button class="btn primary" id="addP">Create</button></div>
    <p class="muted small">The personality is not chosen by you: it comes from the plant's placement photo (light → fast/slow drinker, leaf surface → expressive/reserved). Send each person the link on their card; make a QR from it with any QR generator.</p></div>
  <div class="cols"><div class="cards">${cards.map(c => c.html).join('') || '<p class="muted">No participants yet.</p>'}</div>
  <div class="side">
    <div class="panel"><b>New photos (${waiting.length})</b><div class="photos">${waiting.slice(0, 8).map(ph => `<figure><img src="${ph.dataUrl || ''}" alt="Photo from ${esc(ph.code)}"><figcaption><b>${esc(ph.code)}</b> · ${hhmm(ph.at)} · brightness ${Math.round((ph.brightness ?? 0) * 100)}%</figcaption><button class="mini ghost" data-reviewed="${ph.id}">Reviewed</button></figure>`).join('') || '<p class="muted small">Nothing to review.</p>'}</div></div>
    <div class="panel"><b>Latest events</b><div class="log">${events.filter(e => e.type !== 'open').slice(0, 40).map(e => `<span>${hhmm(e.at)} · <b>${esc(e.code)}</b> ${esc(describe(e))}</span>`).join('') || '—'}</div></div>
    <div class="pending"><b>PENDING (v2)</b>: soil/light/mist/photo gauges with a pointer, and the care + app-activity timeline.</div>
  </div></div>`;
  bind();
}

function describe(e) {
  if (e.type === 'care') return `${e.action} → "${e.response}" (mood ${e.mood}${e.overwater ? ', OVERWATER' : ''})`;
  if (e.type === 'tap') return `tapped the pet (${e.mood})`;
  if (e.type === 'nudge_sent') return `nudge sent: ${e.need}`;
  return e.type.replace(/_/g, ' ');
}

function card(p) {
  const predicted = p.personality || (p.calib ? personalityFromCalibration(p.calib, p.code) : null), D = decide({ ...p, personality: predicted || defaultPersonality(p.code) }, now()), pers = predicted || defaultPersonality(p.code), ev = events.filter(e => e.code === p.code);
  const cnt = t => ev.filter(e => e.type === 'care' && e.action === t).length;
  const lastAct = ev.find(e => !['open', 'wizard_update', 'nudge_sent', 'final_requested'].includes(e.type));
  const opens = ev.filter(e => e.type === 'open').length, taps = ev.filter(e => e.type === 'tap').length;
  const over = ev.filter(e => e.overwater).length;
  const alerts = [];
  if (over) alerts.push(`Watered with wet soil ×${over}`);
  const m = moistureNow(D.state, now());
  if (D.soil === 'dry') alerts.push('Soil estimated dry: a water nudge is suggested');
  if (D.period === 'day' && D.light < 0.3) alerts.push('Low light: ask to move (before 15:00)');
  if (p.hatched && p.lastSeen && now() - new Date(p.lastSeen) > 12 * 3600e3) alerts.push('Not seen for 12 h+');
  const s = p.state || {}, soilCat = D.soil, leaves = s.leaves || 'up', lightCat = (s.light ?? 0.5) < 0.3 ? 'low' : (s.light ?? 0.5) > 0.8 ? 'high' : 'ok';
  const need = D.needs[0] || (D.mood === 'soggy' ? 'dry' : null);
  const nudge = need ? (NUDGES[p.lang || 'en'][need] || {})[pers.id] : null;
  const btn = (grp, v, label, on) => `<button data-code="${esc(p.code)}" data-${grp}="${v}" aria-pressed="${on}">${label}</button>`;
  const html = `<div class="pcard">
    <div class="hd"><b>${esc(p.code)} · ${esc(p.petName || '—')}</b><span class="muted small">${(p.lang || '?').toUpperCase()}</span></div>
    <div style="display:flex;gap:10px;align-items:center"><div class="thumb">${moodSVG(D.mood, D.period === 'asleep' ? 'night' : D.period, pers, { noDecor: true })}</div>
    <div class="small"><b>${MOODNAME.en[D.mood]}</b> · ${D.period}<br>${esc(stage(p))}<br><span class="muted">last seen ${ago(p.lastSeen)}</span><br><span class="muted">last activity: ${lastAct ? esc(describe(lastAct)) + ' · ' + ago(lastAct.at) : '—'}</span></div></div>
    <div class="seg"><span>Persona</span><span style="width:auto;font-weight:600">${predicted ? `${pers.name} · eager ${pers.eager} · expressive ${pers.expressive}${p.personality ? '' : ' (preview)'}` : 'from the placement photo'}</span></div>
    <div class="seg"><span>Soil</span>${btn('soil', 'dry', 'Dry', soilCat === 'dry')}${btn('soil', 'ok', 'OK', soilCat === 'ok')}${btn('soil', 'wet', 'Soaked', (p.state || {}).soil === 'wet')}<span class="muted" style="width:auto;font-weight:600">est. ${Math.round(m * 100)}%</span></div>
    <div class="seg"><span>Leaves</span>${btn('leaves', 'down', 'Down', leaves === 'down')}${btn('leaves', 'up', 'Up', leaves === 'up')}</div>
    <div class="seg"><span>Light</span>${btn('light', '0.2', 'Low', lightCat === 'low')}${btn('light', '0.55', 'OK', lightCat === 'ok')}${btn('light', '0.9', 'Bright', lightCat === 'high')}</div>
    <p class="small muted">Water ${cnt('water')} · Mist ${cnt('mist')} · Wipe ${cnt('wipe')} · Photos ${cnt('light')} · Opens ${opens} · Taps ${taps}</p>
    ${alerts.map(a => `<p class="warn" style="margin:0;padding:6px 10px">${esc(a)}</p>`).join('')}
    ${nudge ? `<div class="nudge"><span><b>Suggested nudge (${need})</b>: "${esc(nudge)}"</span><div class="row"><button class="mini soft" data-copy="${esc(nudge)}">Copy text</button><button class="mini ghost" data-nudge="${esc(p.code)}" data-need="${need}">Mark as sent</button></div></div>` : ''}
    ${askPhoto.has(p.code) ? (() => { const txt = NUDGES[p.lang || 'en'].photo[pers.id]; return `<div class="nudge"><span><b>Photo request</b>: "${esc(txt)}"</span><div class="row"><button class="mini soft" data-copy="${esc(txt)}">Copy text</button><button class="mini ghost" data-nudge="${esc(p.code)}" data-need="photo">Mark as sent</button></div></div>`; })() : ''}
    <div class="row" style="justify-content:space-between;align-items:center"><span class="small muted">Pre ${p.pre ? '✓' : '—'} · Final ${p.post ? '✓' : p.finalRequested ? 'sent' : '—'}</span>
    <div class="row"><button class="mini ghost" data-askphoto="${esc(p.code)}">${askPhoto.has(p.code) ? 'Hide photo request' : 'Ask for a photo'}</button><button class="mini ghost" data-final="${esc(p.code)}">${p.finalRequested ? 'Final sent' : 'Send final'}</button><button class="mini ghost" data-copy="${esc(linkFor(p.code))}">Copy link</button></div></div>
    <a class="link" href="${esc(linkFor(p.code))}" target="_blank" rel="noopener">${esc(linkFor(p.code))}</a>
  </div>`;
  return { html, alerts: alerts.length };
}

function bind() {
  const upd = async (code, patch) => { const p = people.find(x => x.code === code); const st = { ...(p.state || {}), ...patch, updatedAt: now().toISOString() }; await S.saveParticipant(code, { state: st }); S.addEvent(code, 'wizard_update', { patch: JSON.stringify(patch) }); };
  $.querySelectorAll('[data-soil]').forEach(b => b.onclick = () => { const p = people.find(x => x.code === b.dataset.code); const st = setSoil(p.state || {}, b.dataset.soil, now()); upd(p.code, { moist: st.moist, moistAt: st.moistAt, soil: b.dataset.soil }); });
  $.querySelectorAll('[data-leaves]').forEach(b => b.onclick = () => upd(b.dataset.code, { leaves: b.dataset.leaves }));
  $.querySelectorAll('[data-light]').forEach(b => b.onclick = () => upd(b.dataset.code, { light: +b.dataset.light, lightAt: now().toISOString() }));
  $.querySelectorAll('[data-final]').forEach(b => b.onclick = () => { S.saveParticipant(b.dataset.final, { finalRequested: now().toISOString() }); S.addEvent(b.dataset.final, 'final_requested'); });
  $.querySelectorAll('[data-nudge]').forEach(b => b.onclick = () => { S.addEvent(b.dataset.nudge, 'nudge_sent', { need: b.dataset.need }); if (b.dataset.need === 'photo') { askPhoto.delete(b.dataset.nudge); } });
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
async function exportCSV() {
  const d = await S.allData();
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

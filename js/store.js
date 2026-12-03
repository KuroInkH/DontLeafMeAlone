// Storage layer. Firebase Firestore when configured, otherwise a localStorage demo
// that syncs across tabs of the same browser.
import { FIREBASE_CONFIG } from './config.js';

const FB = 'https://www.gstatic.com/firebasejs/10.12.2/';
let impl = null;
export let mode = 'demo';
export let connectionError = null; // set when Firebase was configured but could not be reached

export async function init() {
  if (impl) return impl;
  if (FIREBASE_CONFIG) {
    try { impl = await firebaseImpl(); mode = 'firebase'; return impl; }
    catch (e) { console.error('Firebase failed, using demo mode', e); connectionError = String(e && e.message || e); }
  }
  impl = demoImpl(); mode = 'demo'; return impl;
}

// ---------------- demo (localStorage)
function demoImpl() {
  const K = { p: 'lma:participants', e: 'lma:events', ph: 'lma:photos', s: 'lma:sensors' };
  const obj = k => k === K.p || k === K.s;
  const read = k => { try { return JSON.parse(localStorage.getItem(k)) ?? (obj(k) ? {} : []); } catch { return obj(k) ? {} : []; } };
  const write = (k, v) => { localStorage.setItem(k, JSON.stringify(v)); emit(k); };
  const subs = { [K.p]: new Set(), [K.e]: new Set(), [K.ph]: new Set(), [K.s]: new Set() };
  const emit = k => subs[k].forEach(f => f());
  window.addEventListener('storage', ev => { if (subs[ev.key]) emit(ev.key); });
  const on = (k, f) => { subs[k].add(f); f(); return () => subs[k].delete(f); };
  const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  return {
    async getParticipant(code) { return read(K.p)[code] || null; },
    async saveParticipant(code, patch) { const all = read(K.p); all[code] = { ...(all[code] || { code }), ...patch, code }; write(K.p, all); },
    async deleteParticipant(code) { const all = read(K.p); delete all[code]; write(K.p, all); },
    watchParticipant(code, cb) { return on(K.p, () => cb(read(K.p)[code] || null)); },
    watchParticipants(cb) { return on(K.p, () => cb(Object.values(read(K.p)))); },
    async addEvent(code, type, data = {}) { const ev = read(K.e); ev.push({ id: id(), code, type, at: new Date().toISOString(), ...data }); write(K.e, ev.slice(-3000)); },
    watchEvents(cb) { return on(K.e, () => cb(read(K.e).slice().sort((a, b) => b.at.localeCompare(a.at)))); },
    async getEvents(code) { return read(K.e).filter(e => e.code === code).sort((a, b) => b.at.localeCompare(a.at)); },
    async addPhoto(code, data) { const ph = read(K.ph); const pid = id(); ph.push({ id: pid, code, reviewed: false, ...data }); write(K.ph, ph.slice(-60)); return pid; },
    watchPhotos(cb) { return on(K.ph, () => cb(read(K.ph).slice().sort((a, b) => b.at.localeCompare(a.at)))); },
    async setPhoto(pid, patch) { const ph = read(K.ph).map(p => p.id === pid ? { ...p, ...patch } : p); write(K.ph, ph); },
    // sensors/<id>: written by the ESP32 (soil, light, touch, touching, touches, at); in demo mode, by the wizard's simulator
    watchSensor(sid, cb) { return on(K.s, () => cb(read(K.s)[sid] || null)); },
    watchSensors(cb) { return on(K.s, () => cb(Object.entries(read(K.s)).map(([id, v]) => ({ id, ...v })))); },
    async setSensor(sid, patch) { const all = read(K.s); all[sid] = { ...(all[sid] || {}), ...patch }; write(K.s, all); },
    async allData() { return { participants: Object.values(read(K.p)), events: read(K.e), photos: read(K.ph).map(({ dataUrl, ...r }) => r) }; }
  };
}

// ---------------- Firebase Firestore
async function firebaseImpl() {
  const { initializeApp } = await import(FB + 'firebase-app.js');
  const fs = await import(FB + 'firebase-firestore.js');
  const app = initializeApp(FIREBASE_CONFIG);
  const db = fs.getFirestore(app);
  const P = c => fs.doc(db, 'participants', c);
  const list = snap => snap.docs.map(d => ({ id: d.id, ...d.data() }));
  const desc = arr => arr.sort((a, b) => String(b.at).localeCompare(String(a.at)));
  return {
    async getParticipant(code) { const s = await fs.getDoc(P(code)); return s.exists() ? s.data() : null; },
    async saveParticipant(code, patch) { await fs.setDoc(P(code), { ...patch, code }, { merge: true }); },
    async deleteParticipant(code) { await fs.deleteDoc(P(code)); },
    watchParticipant(code, cb) { return fs.onSnapshot(P(code), s => cb(s.exists() ? s.data() : null)); },
    watchParticipants(cb) { return fs.onSnapshot(fs.collection(db, 'participants'), s => cb(list(s))); },
    async addEvent(code, type, data = {}) { await fs.addDoc(fs.collection(db, 'events'), { code, type, at: new Date().toISOString(), ...data }); },
    watchEvents(cb) { return fs.onSnapshot(fs.collection(db, 'events'), s => cb(desc(list(s)))); },
    async getEvents(code) { const s = await fs.getDocs(fs.query(fs.collection(db, 'events'), fs.where('code', '==', code))); return desc(list(s)); },
    async addPhoto(code, data) { const r = await fs.addDoc(fs.collection(db, 'photos'), { code, reviewed: false, ...data }); return r.id; },
    watchPhotos(cb) { return fs.onSnapshot(fs.collection(db, 'photos'), s => cb(desc(list(s)))); },
    async setPhoto(pid, patch) { await fs.updateDoc(fs.doc(db, 'photos', pid), patch); },
    watchSensor(sid, cb) { return fs.onSnapshot(fs.doc(db, 'sensors', sid), s => cb(s.exists() ? s.data() : null), e => { console.error('sensor', e); cb(null); }); },
    watchSensors(cb) { return fs.onSnapshot(fs.collection(db, 'sensors'), s => cb(list(s)), e => { console.error('sensors', e); cb([]); }); },
    async setSensor(sid, patch) { await fs.setDoc(fs.doc(db, 'sensors', sid), patch, { merge: true }); },
    async allData() {
      const [p, e, ph] = await Promise.all(['participants', 'events', 'photos'].map(c => fs.getDocs(fs.collection(db, c))));
      return { participants: list(p), events: list(e), photos: list(ph).map(({ dataUrl, ...r }) => r) };
    }
  };
}

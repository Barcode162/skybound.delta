// Saves (section 22.3): up to three characters on this device. Online accounts need the server (owner step),
// so for now everything lives in this browser's storage.
import { G } from './state.js';
import { D } from './data.js';
import { newUid } from './items.js';

const KEY = 'swordbound.v1';
const MAX = 3;
let store = null;

function read() {
  if (store) return store;
  try { store = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { store = null; }
  if (!store || !Array.isArray(store.slots)) store = { slots: [null, null, null], settings: null, creatorHash: null, audit: [], tuning: null };
  while (store.slots.length < MAX) store.slots.push(null);
  return store;
}
function write() {
  try { localStorage.setItem(KEY, JSON.stringify(store)); return true; } catch { return false; }
}
export const slots = () => read().slots;
export const storeData = () => read();

export const CREATOR_NAME = 'Barcode';
export const isCreatorName = (name) => String(name || '').trim().toLowerCase() === CREATOR_NAME.toLowerCase();

export function newSave(name, look) {
  const creator = isCreatorName(name);
  const s = { v: 1, name: creator ? CREATOR_NAME : name.trim(), look, creator, level: 1, exp: 0, gild: 0, bag: [], stacks: {},
    eq: { weapon: null, offhand: null, armor: null, acc1: null, acc2: null }, unlocked: ['f1'], beaten: [], skills: { learned: [], slots: [null, null, null] },
    packs: { learned: [], active: {} }, lastLeg: {}, seenTale: false, tutorial: 0, mythics: {}, stash: [], stashStacks: {}, created: Date.now(), playMin: 0, where: 'lanternfall' };
  const sword = { uid: newUid(), id: 'w_iron_longsword', up: 0 }; s.bag.push(sword); s.eq.weapon = sword.uid;
  if (creator) { const bb = { uid: newUid(), id: 'u_the_bound_blade', up: 0, shapeId: 'w_iron_longsword', shapeClass: 'longsword' }; s.bag.push(bb); s.eq.weapon = bb.uid; }
  return s;
}
export function migrate(s) {
  if (!s) return s;
  s.beaten ??= []; s.unlocked ??= ['f1']; s.unlocked = s.unlocked.map((u) => (typeof u === 'number' ? (u === 1 ? 'f1' : 'f' + u) : u));
  s.stash ??= []; s.stashStacks ??= {}; s.mythics ??= {}; s.lastLeg ??= {}; s.tutorial ??= 0; s.where ??= 'lanternfall';
  s.packs ??= { learned: [], active: {} }; s.skills ??= { learned: [], slots: [null, null, null] };
  for (const b of s.bag) if (!D.item[b.id]) b.id = 'w_iron_longsword';
  return s;
}
export function saveTo(slot, s) { read().slots[slot] = s; return write(); }
export function deleteSlot(slot) { read().slots[slot] = null; write(); }
export function loadSlot(slot) { return migrate(structuredClone(read().slots[slot])); }

// The running game saves itself a moment after anything changes, and every 20 s
let dirty = false, lastSave = 0;
export function saveSoon() { dirty = true; }
export function saveNow() {
  if (!G.save || G.slot < 0) return;
  const P = G.player; if (P) G.save.where = G.area?.kind === 'town' ? G.area.id : G.save.where;
  saveTo(G.slot, G.save); dirty = false; lastSave = performance.now();
}
export function saveTick(dt) {
  if (!G.save) return; G.save.playMin += dt / 60;
  if ((dirty && performance.now() - lastSave > 1500) || performance.now() - lastSave > 20000) saveNow();
}
addEventListener('pagehide', () => { try { saveNow(); } catch {} });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { try { saveNow(); } catch {} } });

export function saveSettings(st) { read().settings = st; write(); }
export function loadSettings() { return read().settings; }

// The Creator's passcode: the real lock is the server's sign-in (section 23.1). Until that exists, the Creator's Forge on
// this device asks for a passcode the owner sets the first time. Only a hash is kept.
export async function hashCode(code) {
  const data = new TextEncoder().encode('swordbound:' + code);
  if (crypto?.subtle) { const h = await crypto.subtle.digest('SHA-256', data); return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join(''); }
  let x = 2166136261; for (const b of data) { x ^= b; x = Math.imul(x, 16777619) >>> 0; } return 'f' + x.toString(16);
}
export const hasCreatorCode = () => !!read().creatorHash;
export async function setCreatorCode(code) { read().creatorHash = await hashCode(code); write(); }
export async function checkCreatorCode(code) { return (await hashCode(code)) === read().creatorHash; }

export function audit(what) { const a = read().audit; a.push({ t: new Date().toISOString(), what }); while (a.length > 300) a.shift(); write(); }
export const auditLog = () => read().audit;
export function saveTuning(t) { read().tuning = t; write(); }
export const loadTuning = () => read().tuning;

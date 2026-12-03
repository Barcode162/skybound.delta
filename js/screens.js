// Title, characters and the customizer (section 21). Saves stay on this device until the server exists.
import * as THREE from 'three';
import { G } from './state.js';
import { D } from './data.js';
import { sfx, audioUnlock, playMusic } from './audio.js';
import { el, esc } from './util.js';
import { makeHumanoid } from './models.js';
import { slots, newSave, saveTo, deleteSlot, isCreatorName, hasCreatorCode, setCreatorCode, checkCreatorCode, audit } from './save.js';
import { ui } from './ui.js';

let root, scr = null; let preview = null;
const SKIN = [0xf6d3b3, 0xe8b88e, 0xd09a6a, 0xa8714a, 0x7a4e32, 0x55351f];
const HAIRC = [0x1a1410, 0x3a2a1c, 0x6a4a2a, 0xa8783a, 0xd8b878, 0xb8b8b8, 0x8a2a1a, 0x3a4a8a];
const EYES = [0x2a2a2a, 0x3a5a8a, 0x3a7a4a, 0x6a4a2a, 0x8a8a9a, 0xa83a3a];
const DYES = [0x4a6a8a, 0x8a2a2a, 0x2f6a3a, 0xd8b060, 0x6a4a8a, 0xe2742c, 0x2a2a30, 0xe8e0d0, 0x7a5432, 0x3aa0b0, 0xc84a7a, 0x5a5a62];
const hex = (n) => '#' + n.toString(16).padStart(6, '0');

export function screensInit(uiRoot) { root = uiRoot; }
function show(node) { if (scr) scr.remove(); scr = node; if (node) root.append(node); }
const btn = (label, cls, fn) => { const b = el('button', cls || '', label); b.onclick = (e) => { e.stopPropagation(); audioUnlock(); sfx('ui'); fn(b); }; return b; };
export function hideScreens() { show(null); setPreview(null); }

export function titleScreen() {
  G.camMode = 'title'; setPreview(null); ui.showHud(false); playMusic('MU_Title');
  const s = el('div', 'screen');
  s.append(el('div', 'logo', 'SWORDBOUND'), el('div', 'tagline', 'The Tale of the Bound Blade'));
  const c = el('div', 'menu-col');
  c.append(btn('Play', 'primary', characterScreen), btn('Settings', '', () => G.openSettingsFromTitle?.()), btn('Watch the tale', '', () => G.playTale?.(true, titleScreen)));
  s.append(c);
  const note = el('div', 'tagline'); note.style.cssText = 'margin-top:18px;font-size:13px;max-width:440px'; note.textContent = 'Your characters are saved on this device. Signing in, co-op and trading arrive with the online server.';
  s.append(note);
  s.addEventListener('pointerdown', () => audioUnlock(), { once: true });
  show(s);
}

export function characterScreen() {
  G.camMode = 'title'; setPreview(null);
  const s = el('div', 'screen dim'); s.append(el('div', 'logo', 'SWORDBOUND'));
  const list = el('div', 'slots');
  slots().forEach((sv, i) => {
    const r = el('div', 'slot');
    if (sv) {
      const where = sv.where === 'anvilreach' ? 'Anvilreach' : 'Lanternfall';
      r.append(el('div', 'info', `<div class="nm">${esc(sv.name)}${sv.creator ? ' <span style="color:var(--gold);font-size:13px">the Creator</span>' : ''}</div><div class="sub">Level ${sv.level} · ${where} · Floors open: ${sv.unlocked.length}</div>`));
      r.append(btn('Play', 'primary', () => G.startGame?.(i)), btn('🗑', 'danger', () => ui.confirm(`Delete ${sv.name}? This can't be undone.`, () => { deleteSlot(i); characterScreen(); }, { typed: sv.name, danger: true, yes: 'Delete', title: 'Delete this character' })));
    } else { r.append(el('div', 'info', '<div class="nm" style="color:var(--dim)">Empty slot</div>')); r.append(btn('Create', 'primary', () => customizer(i))); }
    list.append(r);
  });
  s.append(list); const back = el('div', 'row'); back.style.marginTop = '14px'; back.append(btn('Back', '', titleScreen)); s.append(back);
  show(s);
}

function customizer(slot) {
  G.camMode = 'custom';
  const look = { skin: SKIN[1], hair: 0, hairColor: HAIRC[1], face: 0, eye: EYES[0], dyes: [DYES[0], DYES[8], DYES[3]] };
  setPreview(look);
  const s = el('div', 'screen'); s.style.justifyContent = 'flex-end'; s.style.alignItems = 'stretch';
  const card = el('div', 'card'); card.style.cssText += 'margin:0 auto;max-height:52vh;overflow-y:auto;touch-action:pan-y';
  card.append(el('h2', '', 'Your Wayfarer'));
  const name = el('input'); name.placeholder = 'Name'; name.maxLength = 16; name.addEventListener('keydown', (e) => e.stopPropagation());
  const nr = el('div', 'row'); nr.append(el('label', '', 'Name'), name); card.append(nr);
  const chips = (label, n, key, names) => { const r = el('div', 'row'); r.append(el('label', '', label)); const w = el('div', 'swatches'); for (let i = 0; i < n; i++) { const b = el('button', 'chip' + (look[key] === i ? ' on' : ''), names ? names[i] : String(i + 1)); b.onclick = () => { look[key] = i; [...w.children].forEach((c, k) => c.classList.toggle('on', k === i)); setPreview(look); sfx('ui'); }; w.append(b); } r.append(w); card.append(r); };
  const sw = (label, list, get, set) => { const r = el('div', 'row'); r.append(el('label', '', label)); const w = el('div', 'swatches'); for (const c of list) { const b = el('button', 'sw' + (get() === c ? ' on' : '')); b.style.background = hex(c); b.onclick = () => { set(c); [...w.children].forEach((x) => x.classList.toggle('on', x === b)); setPreview(look); sfx('ui'); }; w.append(b); } r.append(w); card.append(r); };
  chips('Face', 4, 'face', ['Calm', 'Grin', 'Bold', 'Wide']);
  chips('Hair', 8, 'hair', ['Short', 'Long', 'Tail', 'Spiky', 'Bun', 'Swept', 'Bald', 'Braid']);
  sw('Skin', SKIN, () => look.skin, (c) => (look.skin = c)); sw('Hair colour', HAIRC, () => look.hairColor, (c) => (look.hairColor = c)); sw('Eyes', EYES, () => look.eye, (c) => (look.eye = c));
  for (let k = 0; k < 3; k++) sw(['Main dye', 'Second dye', 'Trim dye'][k], DYES, () => look.dyes[k], (c) => (look.dyes[k] = c));
  const r = el('div', 'row'); r.style.marginTop = '10px';
  r.append(btn('Back', '', characterScreen), btn('Begin the climb', 'primary', async () => {
    const nm = name.value.trim().replace(/\s+/g, ' ');
    if (!/^[A-Za-z][A-Za-z0-9 '-]{1,15}$/.test(nm)) { ui.toast('Pick a name of 2–16 letters (numbers, spaces and \' - are fine after the first letter).'); sfx('error'); return; }
    if (isCreatorName(nm)) {
      if (slots().some((x) => x?.creator)) { ui.toast('The Bound Blade already has its bearer on this device.'); sfx('error'); return; }
      // Only the Creator holds the Bound Blade: guard the name with the Creator's passcode
      const make = () => { const sv = newSave(nm, structuredClone(look)); saveTo(slot, sv); audit('Creator character made'); G.startGame?.(slot); };
      if (!hasCreatorCode()) ui.ask('Set the Creator passcode', [{ label: 'Passcode', type: 'password', mode: 'numeric', note: 'The name Barcode belongs to the Creator. Pick 6+ digits; you will need them to open the Creator\'s Forge.' }, { label: 'Again', type: 'password', mode: 'numeric' }], async ([a, b]) => { if (!a || a.length < 6 || a !== b) { ui.toast('Codes must match and be 6+ digits.'); return; } await setCreatorCode(a); make(); });
      else ui.ask('The Creator', [{ label: 'Passcode', type: 'password', mode: 'numeric', note: 'This name belongs to the Creator.' }], async ([a]) => { if (await checkCreatorCode(a || '')) make(); else { ui.toast('That name is taken.'); sfx('error'); } });
      return;
    }
    const sv = newSave(nm, structuredClone(look)); saveTo(slot, sv); G.startGame?.(slot);
  }));
  card.append(r); s.append(card); show(s);
}

// The turning preview in the plaza
function setPreview(look) {
  if (preview) { G.scene.remove(preview.root); preview = null; }
  G.previewModel = null; if (!look) return;
  const h = makeHumanoid({ skin: look.skin, main: look.dyes[0], second: look.dyes[1], trim: look.dyes[2], hair: look.hair, hairColor: look.hairColor, eyeColor: look.eye, face: look.face, scarf: [look.dyes[0], look.dyes[2]], sheath: true, pauldron: true });
  h.root.position.set(0, 0.05, 10); G.scene.add(h.root); preview = h; G.previewModel = h.root;
}
void THREE; void D;

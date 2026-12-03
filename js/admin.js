// Section 23: the Creator's Forge. Only the Creator (Barcode's character) can open it. Until the online server
// exists, a passcode set on this device guards it; the Players and Server tabs need that server.
import * as THREE from 'three';
import { G, isCreator } from './state.js';
import { D, TIERS, TIER_NAME, TIER_COLOR, capOf, isGear } from './data.js';
import { In } from './input.js';
import { sfx } from './audio.js';
import { el, esc, clamp } from './util.js';
import * as I from './items.js';
import { Mob } from './mobs.js';
import { beam, burst } from './fx.js';
import { ui } from './ui.js';
import { awaken } from './rites.js';
import { hasCreatorCode, setCreatorCode, checkCreatorCode, audit, auditLog, saveTuning } from './save.js';

let root, pane, out, favs, side, cmd; let tab = 'Self'; let unlocked = false; let openState = false;
const TABS = ['Self', 'Items', 'World', 'Spawn', 'Tuning', 'Players', 'Debug', 'Server'];
const SERVER = 'Needs the online server (an owner step). Works on this device once the server is set up.';
const log = (t) => { out.textContent = t; audit(t); };

export function adminInit(uiRoot) {
  root = el('div', 'admin'); root.addEventListener('pointerdown', (e) => e.stopPropagation());
  const hd = el('header'); hd.append(el('h2', '', "THE CREATOR'S FORGE")); const x = el('button', '', '✕'); x.onclick = closeAdmin; hd.append(x);
  cmd = el('input', 'cmd'); cmd.placeholder = 'Type a command: give kingsplitter +20 · tp floor 10 boss · spawn gorran 3';
  cmd.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') { runCommand(cmd.value); cmd.value = ''; } if (e.key === 'Escape') closeAdmin(); });
  favs = el('div', 'favs'); out = el('div', 'out');
  const wrap = el('div', 'wrap'); side = el('div', 'side'); pane = el('div', 'pane');
  for (const t of TABS) { const b = el('button', '', t); b.onclick = () => { tab = t; sfx('ui'); draw(); }; side.append(b); }
  wrap.append(side, pane); root.append(hd, cmd, favs, out, wrap); uiRoot.append(root);
  G.openAdmin = openAdmin;
}
export const adminOpen = () => openState;
export async function openAdmin() {
  if (!isCreator()) return;
  if (openState) return closeAdmin();
  if (!unlocked) {
    if (!hasCreatorCode()) {
      ui.ask('Set the Creator passcode', [{ label: 'Passcode', type: 'password', mode: 'numeric', note: 'Pick 6 or more digits. It guards the Creator\'s Forge on this device. When the online server is set up, the real sign-in replaces it.' }, { label: 'Again', type: 'password', mode: 'numeric' }], async ([a, b]) => {
        if (!a || a.length < 6) return ui.toast('Use at least 6 digits.'); if (a !== b) return ui.toast("The two codes don't match.");
        await setCreatorCode(a); unlocked = true; audit('passcode set'); openAdmin();
      });
      return;
    }
    ui.ask("The Creator's Forge", [{ label: 'Passcode', type: 'password', mode: 'numeric' }], async ([a]) => { if (await checkCreatorCode(a || '')) { unlocked = true; audit('signed in'); openAdmin(); } else { sfx('error'); ui.toast('That code is wrong.'); } });
    return;
  }
  openState = true; G.admin.on = true; root.classList.add('on'); sfx('admin'); draw();
}
export function closeAdmin() { openState = false; root?.classList.remove('on'); }

// ---- the controls ----------------------------------------------------------------------------------------
const A = () => G.admin;
function row(t, small, ...ctrls) { const r = el('div', 'pw'); r.append(el('div', 't', `<b>${esc(t)}</b><small>${esc(small || '')}</small>`), ...ctrls); pane.append(r); return r; }
function toggle(key, label, does, after) { const b = el('button', A()[key] ? 'on' : '', A()[key] ? 'On' : 'Off'); b.onclick = () => { A()[key] = !A()[key]; sfx(A()[key] ? 'toggle_on' : 'toggle_off'); log(`${label} ${A()[key] ? 'on' : 'off'}`); after?.(A()[key]); draw(); ui.refreshHud(); }; return row(label, does, b); }
function number(label, does, get, set, o = {}) { const i = el('input'); i.type = 'number'; i.step = o.step ?? 'any'; i.value = get(); if (o.min != null) i.min = o.min; if (o.max != null) i.max = o.max; const b = el('button', '', o.go || 'Set'); b.onclick = () => { let v = +i.value; if (o.min != null) v = Math.max(o.min, v); if (o.max != null) v = Math.min(o.max, v); set(v); log(`${label} → ${v}`); draw(); }; i.addEventListener('keydown', (e) => e.stopPropagation()); return row(label, does, i, b); }
function action(label, does, fn, bl = 'Go') { const b = el('button', '', bl); b.onclick = () => { const r = fn(); log(r || label); draw(); }; return row(label, does, b); }
function select(opts, val) { const s = el('select'); for (const [v, t] of opts) { const o = el('option', '', esc(t)); o.value = v; if (v === val) o.selected = true; s.append(o); } return s; }
const doesOf = (id) => D.admin.find((a) => a.id === id)?.does || '';

function drawFavs() {
  favs.innerHTML = '';
  for (const [k, label] of [['god', 'God'], ['fly', 'Fly'], ['noclip', 'Noclip'], ['onehit', 'One-hit'], ['unseen', 'Unseen'], ['stamina', 'Stamina'], ['cooldowns', 'No CD']]) {
    const b = el('button', A()[k] ? 'on' : '', label); b.onclick = () => { A()[k] = !A()[k]; sfx(A()[k] ? 'toggle_on' : 'toggle_off'); log(`${label} ${A()[k] ? 'on' : 'off'}`); draw(); ui.refreshHud(); }; favs.append(b);
  }
}
function draw() {
  if (!openState) return; drawFavs();
  [...side.children].forEach((b) => b.classList.toggle('on', b.textContent === tab));
  pane.innerHTML = ''; const P = G.player, s = G.save;
  if (tab === 'Self') {
    toggle('god', 'God', doesOf('god')); toggle('stamina', 'Infinite stamina', doesOf('stamina')); toggle('cooldowns', 'No cooldowns', doesOf('cooldowns')); toggle('onehit', 'One-hit', doesOf('onehit'));
    number('Damage ×', doesOf('damage'), () => A().dmg, (v) => (A().dmg = v), { min: 0.1, max: 100 });
    toggle('fly', 'Fly', doesOf('fly')); toggle('noclip', 'Noclip', doesOf('noclip'));
    number('Speed ×', doesOf('speed'), () => A().speed, (v) => (A().speed = v), { min: 0.5, max: 10 });
    number('Jump ×', doesOf('jump'), () => A().jump, (v) => (A().jump = v), { min: 1, max: 10 });
    toggle('unseen', 'Unseen', doesOf('unseen'));
    row('Stealth', SERVER);
    number('Level', doesOf('level'), () => s.level, (v) => { I.setLevel(Math.round(v)); P.hp = P.s.maxHp; ui.refreshHud(); G.saveSoon?.(); }, { min: 1, max: 100, step: 1 });
    action('Heal', doesOf('heal'), () => { P.hp = P.s.maxHp; P.st = 100; P.winded = false; P.buffs = {}; return 'Healed'; });
    action('Revive', 'Revive yourself (party members need the server)', () => { if (P.dead) { P.dead = false; P.state = 'idle'; P.hp = P.s.maxHp; P.root.rotation.set(0, P.yaw, 0); } return 'Revived'; });
    number('Size ×', doesOf('size'), () => A().size, (v) => (A().size = v), { min: 0.5, max: 3 });
    const bb = s.bag.find((b) => b.id === 'u_the_bound_blade');
    if (bb) { const sel = select(D.items.filter((x) => x.kind === 'weapon').map((x) => [x.id, x.name]), bb.shapeId); const b = el('button', '', 'Shape'); b.onclick = () => { const it = D.item[sel.value]; bb.shapeId = it.id; bb.shapeClass = it.class; P.refreshGear(); G.saveSoon?.(); log(`The Bound Blade → ${it.name}`); }; row('Blade shape', doesOf('blade_shape'), sel, b); }
    toggle('title', 'Title', doesOf('title'), () => G.refreshTitle?.());
  } else if (tab === 'Items') {
    const gear = D.items.filter((x) => x.kind !== 'mythic' || s.mythics[x.id] || true);
    const sel = select(gear.map((x) => [x.id, `${x.name} (${x.kind})`]), gear[0].id); const up = el('input'); up.type = 'number'; up.value = 0; up.style.width = '60px'; up.addEventListener('keydown', (e) => e.stopPropagation());
    const gb = el('button', '', 'Give'); gb.onclick = () => { give(sel.value, +up.value || 0); draw(); }; row('Give', doesOf('give'), sel, up, gb);
    number('Gild', 'Add (or take, with a minus) Gild', () => 10000, (v) => { s.gild = Math.max(0, s.gild + Math.round(v)); ui.refreshHud(); G.saveSoon?.(); }, { go: 'Add' });
    const ts = select(TIERS.map((t) => [t, TIER_NAME[t]]), 'rare'); const cn = el('input'); cn.type = 'number'; cn.value = 10; cn.style.width = '60px'; cn.addEventListener('keydown', (e) => e.stopPropagation());
    const cb = el('button', '', 'Add'); cb.onclick = () => { I.addItem('crystal_' + ts.value, +cn.value || 1); log(`+${cn.value} ${TIER_NAME[ts.value]} Crystals`); G.saveSoon?.(); }; row('Crystals', doesOf('crystals'), ts, cn, cb);
    number('Scrolls', doesOf('scrolls'), () => 10, (v) => { I.addItem('scroll_protect', Math.round(v)); G.saveSoon?.(); }, { go: 'Add' });
    const fs = select(D.floors.filter((f) => f.materials).map((f) => [f.id, `Floor ${f.floor}`]), 'f1');
    const mb = el('button', '', 'Add ×10'); mb.onclick = () => { for (const m of D.floor[fs.value].materials) I.addItem(m, 10); log(`Materials of ${D.floor[fs.value].name} ×10`); G.saveSoon?.(); }; row('Materials', doesOf('materials'), fs, mb);
    action('Catalysts', doesOf('catalysts'), () => { for (const it of D.items.filter((x) => x.kind === 'catalyst')) I.addItem(it.id, 3); G.saveSoon?.(); return 'Every catalyst ×3'; }, 'Add ×3');
    const rs = select(D.rites.rites.map((r) => [r.floor, `Floor ${r.floor}: ${D.item[r.relic].name}`]), 1);
    const rb = el('button', '', 'Give relic'); rb.onclick = () => { const r = D.rites.rites.find((q) => q.floor === +rs.value); I.addItem(r.relic, 1); log(`Gave ${D.item[r.relic].name}`); G.saveSoon?.(); };
    const ab = el('button', '', 'Awaken'); ab.onclick = () => { const r = D.rites.rites.find((q) => q.floor === +rs.value); if (!I.count(r.relic)) I.addItem(r.relic, 1); awaken(+rs.value); log(`Awakened ${D.mythic[r.awakens].name}`); };
    row('Relic / Awaken', 'Give a relic, or awaken its mythic now', rs, rb, ab);
    action('Max', doesOf('max'), () => { const w = I.eqItem('weapon'); if (!w) return 'No weapon'; w.up = capOf(I.itemOf(w)); P.refreshGear(); G.saveSoon?.(); return `${I.itemOf(w).name} → +${w.up}`; });
    row('Copy', SERVER); row('Allow trade', SERVER);
    action('Clear bag', doesOf('clear_bag'), () => { ui.confirm('Empty the bag? Equipped gear and the Bound Blade stay.', () => { s.bag = s.bag.filter((b) => I.isEquipped(b.uid) || b.id === 'u_the_bound_blade'); s.stacks = {}; G.saveSoon?.(); log('Bag cleared'); }, { danger: true, yes: 'Empty it' }); return 'Asked'; }, 'Clear');
  } else if (tab === 'World') {
    const dest = [['lanternfall', 'Lanternfall'], ['anvilreach', 'Anvilreach']].concat(D.floors.filter((f) => f.size_m).map((f) => [f.id, `Floor ${f.floor}: ${f.name}`]));
    const ds = select(dest, G.area?.id); const spot = select([['gate', 'Spire Gate'], ['boss', 'Boss'], ['mini', 'Mini-boss'], ['dungeon', 'Dungeon']], 'gate');
    const tb = el('button', '', 'Go'); tb.onclick = () => { log(`tp ${ds.value} ${spot.value}`); G.travel?.(ds.value, { spot: spot.value }); }; row('Teleport', doesOf('tp'), ds, spot, tb);
    if (G.area?.zones?.length) { const zs = select(G.area.zones.map((z) => [z.key, z.name]), G.area.zones[0].key); const zb = el('button', '', 'Go'); zb.onclick = () => { const z = G.area.zones.find((q) => q.key === zs.value); tpTo(z.cx ?? centre(z)[0], z.cz ?? centre(z)[1]); log(`tp ${z.name}`); }; row('Teleport here', 'Jump to a zone on this floor', zs, zb); }
    toggle('unlockAll', 'Unlock all', doesOf('unlock_all'), (on) => { if (on) for (const f of D.floors) if (f.size_m && !s.unlocked.includes(f.id)) s.unlocked.push(f.id); G.saveSoon?.(); });
    const tw = select([['dawn', 'Dawn'], ['noon', 'Noon'], ['dusk', 'Dusk'], ['midnight', 'Midnight']], G.dayWindow?.() || 'noon'); const tbb = el('button', '', 'Set'); tbb.onclick = () => { G.setDayWindow?.(tw.value); log(`time ${tw.value}`); };
    const fz = el('button', G.day.frozen ? 'on' : '', G.day.frozen ? 'Frozen' : 'Freeze'); fz.onclick = () => { G.day.frozen = !G.day.frozen; log(`time ${G.day.frozen ? 'frozen' : 'running'}`); draw(); };
    row('Time', doesOf('time'), tw, tbb, fz);
    number('Day length (min)', doesOf('day_length'), () => G.day.lengthMin, (v) => (G.day.lengthMin = clamp(v, 1, 600)), { min: 1, max: 600 });
    number('Fog ×', doesOf('fog'), () => A().fog, (v) => (A().fog = v), { min: 0, max: 5 });
    number('Light ×', doesOf('light'), () => A().light ?? 1, (v) => (A().light = v), { min: 0.1, max: 4 });
    number('Gravity ×', doesOf('gravity'), () => A().gravity, (v) => (A().gravity = v), { min: 0.1, max: 4 });
    number('Respawns (s)', 'Set every respawn timer here (empty = normal)', () => A().respawn ?? 30, (v) => (A().respawn = v), { min: 0, max: 600 });
    action('Normal respawns', 'Back to the tables', () => { A().respawn = null; return 'Respawns normal'; });
    action('Reset floor', doesOf('reset_floor'), () => { G.travel?.(G.area.id, { spot: 'here' }); return 'Floor reset'; });
  } else if (tab === 'Spawn') {
    const ms = select(D.mobs.map((m) => [m.id, `${m.name} (${m.kind}, Lv ${m.level})`]), D.mobs[0].id); const n = el('input'); n.type = 'number'; n.value = 1; n.style.width = '60px'; n.addEventListener('keydown', (e) => e.stopPropagation());
    const sb = el('button', '', 'Spawn'); sb.onclick = () => { spawn(ms.value, +n.value || 1); log(`spawn ${D.mob[ms.value].name} ×${n.value}`); }; row('Spawn', doesOf('spawn'), ms, n, sb);
    action('Wave', doesOf('wave'), () => { const ids = [...new Set((G.area?.groups || []).filter((g) => g.def.kind === 'mob').map((g) => g.def.id))]; for (let i = 0; i < 8 && ids.length; i++) spawn(ids[i % ids.length], 1, 10); return 'A wave of 8'; });
    action('Boss phase', doesOf('boss_phase'), () => { const b = nearest((m) => m.kind !== 'mob'); if (!b) return 'No boss near'; b.hp = Math.min(b.hp, Math.floor(b.maxHp * 0.5)); b.aggro?.(); return `${b.name} → half health`; });
    action('Kill all', doesOf('kill_all'), () => { let k = 0; for (const m of [...G.mobs]) if (!m.dead && !m.isDummy && Math.hypot(m.pos.x - P.pos.x, m.pos.z - P.pos.z) < 80) { m.hurt(m.hp + 1, { from: P }); k++; } return `Killed ${k}`; });
    toggle('freeze', 'Freeze minds', doesOf('freeze_minds'));
    const ag = select([['normal', 'Normal'], ['all', 'Everything aggros'], ['ignore', 'Nothing aggros']], A().aggro); ag.onchange = () => { A().aggro = ag.value; log(`aggro ${ag.value}`); }; row('Aggro', doesOf('aggro'), ag);
    const ct = select([['wood', 'Wood'], ['iron', 'Iron'], ['gold', 'Gold']], 'gold'); const cb = el('button', '', 'Place'); cb.onclick = () => { G.placeChestHere?.(ct.value); log(`chest ${ct.value}`); }; row('Chest', doesOf('chest'), ct, cb);
    action('Beam test', doesOf('beam_test'), () => { const p = P.pos; TIERS.forEach((t, i) => { const a = (i / 5) * Math.PI * 2; const g = beam(new THREE.Vector3(p.x + Math.cos(a) * 3, p.y, p.z + Math.sin(a) * 3), TIER_COLOR[t]); setTimeout(() => G.scene.remove(g), 8000); }); sfx('legendary'); return 'Five beams, one per tier'; });
  } else if (tab === 'Tuning') {
    for (const k of ['drop', 'exp', 'gild']) number(`${k[0].toUpperCase() + k.slice(1)} rate ×`, doesOf('rates'), () => G.rates[k], (v) => (G.rates[k] = v), { min: 0, max: 1000 });
    action('Event: double EXP and drops', doesOf('event'), () => { G.rates.exp = 2; G.rates.drop = 2; ui.feed('From the Creator: double EXP and drops!', '#ffb36b'); return 'Event on'; });
    const path = el('input'); path.placeholder = 'e.g. stamina.roll'; path.addEventListener('keydown', (e) => e.stopPropagation()); const val = el('input'); val.type = 'number'; val.style.width = '80px'; val.addEventListener('keydown', (e) => e.stopPropagation());
    const eb = el('button', '', 'Edit'); eb.onclick = () => { const r = editSetting(path.value, +val.value); log(r); }; row('Edit', doesOf('edit') + ' (settings table)', path, val, eb);
    action('Save tuning', doesOf('save_tuning'), () => { saveTuning({ rates: G.rates, settings: D.settings }); return 'Tuning saved on this device'; });
    action('Reload', doesOf('reload'), () => { location.reload(); return 'Reloading'; });
  } else if (tab === 'Players') {
    pane.append(el('div', 'desc', esc(SERVER)));
    for (const a of D.admin.filter((x) => x.tab === 'Players')) row(a.power, a.does);
    row('Audit log', 'The last actions taken here'); const box = el('div', 'desc'); box.style.whiteSpace = 'pre-wrap'; box.textContent = auditLog().slice(-25).reverse().map((e) => `${e.t.slice(5, 16).replace('T', ' ')}  ${e.what}`).join('\n'); pane.append(box);
  } else if (tab === 'Debug') {
    toggle('hitboxes', 'Hitboxes', doesOf('hitboxes')); toggle('minds', 'Minds', doesOf('minds')); toggle('collision', 'Collision', doesOf('collision')); toggle('stats', 'Stats', doesOf('stats'));
    toggle('spawnsDbg', 'Spawns', doesOf('spawns')); toggle('rolls', 'Rolls', doesOf('rolls'));
    row('Nav', 'Mobs here walk straight; no nav mesh to show'); row('Net', SERVER);
    toggle('freecam', 'Free camera', doesOf('free_camera') + ' (WASD, mouse, Space/Shift)'); toggle('overview', 'Overview', doesOf('overview'));
    toggle('photo', 'Photo', doesOf('photo') + ' (hides the HUD)', (on) => ui.showHud(!on));
    number('Slow motion ×', doesOf('slow_motion'), () => A().slow, (v) => (A().slow = v), { min: 0.05, max: 1 });
    const pb = el('button', G.paused ? 'on' : '', G.paused ? 'Paused' : 'Pause'); pb.onclick = () => { G.stepPause = !G.stepPause; draw(); }; const st = el('button', '', 'Step'); st.onclick = () => { G.stepOnce = true; };
    row('Step', doesOf('step'), pb, st);
  } else if (tab === 'Server') {
    pane.append(el('div', 'desc', esc(SERVER)));
    for (const a of D.admin.filter((x) => x.tab === 'Server')) row(a.power, a.does);
  }
}
const centre = (z) => { const s = z.shape; return s.t === 'rect' ? [(s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2] : s.t === 'multi' ? [s.list[0].x, s.list[0].z] : [s.x, s.z]; };
function tpTo(x, z) { const P = G.player; P.pos.set(x, G.area.W.floorAt(x, z, 200), z); P.body.vy = 0; }
function nearest(f) { const P = G.player; let best = null, bd = 1e9; for (const m of G.mobs) { if (m.dead || !f(m)) continue; const d = Math.hypot(m.pos.x - P.pos.x, m.pos.z - P.pos.z); if (d < bd) { bd = d; best = m; } } return best; }
export function spawn(id, n = 1, r = 5) {
  const def = D.mob[id]; if (!def) return null; const P = G.player; const out = [];
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2; const m = new Mob(def, P.pos.x + Math.sin(P.yaw) * 6 + Math.cos(a) * r * Math.random(), P.pos.z + Math.cos(P.yaw) * 6 + Math.sin(a) * r * Math.random(), { awake: true }); m.adminMade = true; G.mobs.push(m); out.push(m); }
  return out;
}
function give(id, up = 0) {
  const it = D.item[id]; if (!it) return;
  if (isGear(it)) { const inst = I.addItem(id, 1, { admin: true }); inst.up = clamp(up, 0, capOf(it)); } else I.addItem(id, Math.max(1, up || 1));
  log(`give ${it.name}${up ? ' +' + up : ''}`); G.saveSoon?.(); sfx('pickup');
}
function editSetting(path, v) {
  const keys = path.split('.').filter(Boolean); let o = D.settings; for (let i = 0; i < keys.length - 1; i++) { o = o?.[keys[i]]; } const k = keys[keys.length - 1];
  if (!o || typeof o[k] !== 'number') return `No number at settings.${path}`; const was = o[k]; o[k] = v; return `settings.${path}: ${was} → ${v}`;
}

// Typed commands (23.3)
const findBy = (list, q) => { q = q.toLowerCase().replace(/[^a-z0-9 ]/g, ''); return list.find((x) => x.name.toLowerCase() === q) || list.find((x) => x.name.toLowerCase().includes(q)) || list.find((x) => x.id.includes(q.replace(/ /g, '_'))); };
export function runCommand(text) {
  const t = text.trim(); if (!t) return; const [c, ...rest] = t.split(/\s+/); const arg = rest.join(' '); const P = G.player; const s = G.save; const lc = c.toLowerCase();
  const toggles = { god: 'god', fly: 'fly', noclip: 'noclip', onehit: 'onehit', unseen: 'unseen', stamina: 'stamina', cooldowns: 'cooldowns', freecam: 'freecam', overview: 'overview', hitboxes: 'hitboxes', stats: 'stats', minds: 'minds', collision: 'collision' };
  if (toggles[lc]) { const k = toggles[lc]; A()[k] = arg ? /on|1|true/.test(arg) : !A()[k]; log(`${lc} ${A()[k] ? 'on' : 'off'}`); draw(); ui.refreshHud(); return; }
  switch (lc) {
    case 'give': { const m = /^(.*?)(?:\s*\+(\d+))?(?:\s*x(\d+))?$/i.exec(arg); const it = findBy(D.items, m[1]); if (!it) return log(`No item "${m[1]}"`); give(it.id, +(m[2] || m[3] || 0)); break; }
    case 'gild': s.gild = Math.max(0, s.gild + (+arg || 0)); ui.refreshHud(); log(`gild ${arg}`); break;
    case 'level': I.setLevel(+arg || 1); P.hp = P.s.maxHp; ui.refreshHud(); log(`level ${arg}`); break;
    case 'heal': P.hp = P.s.maxHp; P.st = 100; log('healed'); break;
    case 'speed': case 'jump': case 'size': case 'gravity': A()[lc] = +arg || 1; log(`${lc} ×${A()[lc]}`); break;
    case 'damage': case 'dmg': A().dmg = +arg || 1; log(`damage ×${A().dmg}`); break;
    case 'time': G.setDayWindow?.(arg || 'noon'); log(`time ${arg}`); break;
    case 'tp': {
      const m = /floor\s*(\d+)\s*(\w+)?/i.exec(arg); if (m) { const f = D.floorByNum[+m[1]]; if (!f) return log('No such floor'); G.travel?.(f.id, { spot: m[2] || 'gate' }); log(`tp floor ${m[1]} ${m[2] || ''}`); break; }
      if (/anvil/i.test(arg)) { G.travel?.('anvilreach'); break; } if (/lantern|town|home/i.test(arg)) { G.travel?.('lanternfall'); break; }
      const z = G.area?.zones?.find((q) => q.name.toLowerCase().includes(arg.toLowerCase())); if (z) { tpTo(...centre(z)); log(`tp ${z.name}`); } else log(`Where is "${arg}"?`); break;
    }
    case 'spawn': { const m = /^(.*?)\s*(\d+)?$/.exec(arg); const def = findBy(D.mobs, m[1]); if (!def) return log(`No enemy "${m[1]}"`); spawn(def.id, +(m[2] || 1)); log(`spawn ${def.name} ×${m[2] || 1}`); break; }
    case 'kill': case 'killall': for (const m of [...G.mobs]) if (!m.dead && Math.hypot(m.pos.x - P.pos.x, m.pos.z - P.pos.z) < 80) m.hurt(m.hp + 1, { from: P }); log('kill all'); break;
    case 'unlock': for (const f of D.floors) if (f.size_m && !s.unlocked.includes(f.id)) s.unlocked.push(f.id); log('unlock all'); break;
    case 'awaken': { const f = +arg; const r = D.rites.rites.find((q) => q.floor === f); if (!r) return log('Which floor?'); if (!I.count(r.relic)) I.addItem(r.relic, 1); awaken(f); log(`awaken floor ${f}`); break; }
    case 'chest': G.placeChestHere?.(arg || 'gold'); log(`chest ${arg || 'gold'}`); break;
    case 'broadcast': ui.feed(`From the Creator: ${arg}`, '#ffb36b'); log('broadcast (this device only)'); break;
    default: log(`Unknown command "${c}". Try: give, gild, level, tp, spawn, time, god, fly, noclip, kill, unlock, awaken, chest.`);
  }
  G.saveSoon?.(); burst(P.pos.clone().setY(P.pos.y + 1), 0xffb36b, 8, 2);
}

// Debug drawing: hitboxes, minds, collision, spawn points
let dbg = null, dbgT = 0; const dbgTags = [];
export function adminFrame(dt) {
  const on = A().hitboxes || A().collision || A().spawnsDbg || A().minds;
  if (!on) { if (dbg) { G.scene.remove(dbg); dbg = null; } for (const t of dbgTags) t.style.display = 'none'; return; }
  dbgT -= dt; if (dbgT > 0 && dbg) { updMinds(); return; } dbgT = 0.25;
  if (dbg) { G.scene.remove(dbg); dbg.traverse((o) => o.geometry?.dispose()); } dbg = new THREE.Group(); G.scene.add(dbg);
  const P = G.player; const lm = new THREE.LineBasicMaterial({ color: 0xff8a3a }), cm = new THREE.LineBasicMaterial({ color: 0x3ad8ff }), sm = new THREE.LineBasicMaterial({ color: 0xffe08a });
  if (A().hitboxes) for (const m of G.mobs) { if (m.dead) continue; const c = new THREE.LineLoop(new THREE.CircleGeometry(m.radius, 20).deleteAttribute('normal').deleteAttribute('uv'), lm); c.rotation.x = -Math.PI / 2; c.position.set(m.pos.x, m.pos.y + 0.1, m.pos.z); dbg.add(c); }
  if (A().collision) G.area.W.near(P.pos.x, P.pos.z, 30, (o) => { if (o.t !== 'box' || !o.active) return; const b = new THREE.Box3Helper(new THREE.Box3(new THREE.Vector3(o.x0, o.y0, o.z0), new THREE.Vector3(o.x1, o.y1, o.z1)), o.big ? 0xff3a3a : 0x3ad8ff); dbg.add(b); });
  if (A().spawnsDbg) for (const g of G.area.groups || []) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 6, 6), new THREE.MeshBasicMaterial({ color: g.def.kind === 'boss' ? 0xff3a3a : g.def.kind === 'mini' ? 0xffa03a : 0xffe08a, wireframe: true })); c.position.set(g.x, G.area.W.terrain(g.x, g.z) + 3, g.z); dbg.add(c); }
  void cm; void sm; updMinds();
}
function updMinds() {
  if (!A().minds) { for (const t of dbgTags) t.style.display = 'none'; return; }
  const v = new THREE.Vector3(); let n = 0;
  for (const m of G.mobs) { if (m.dead || n > 20) continue; v.set(m.pos.x, m.pos.y + m.height + 0.9, m.pos.z).project(G.camera); if (v.z > 1) continue; let t = dbgTags[n]; if (!t) { t = el('div', 'tele'); t.style.fontSize = '12px'; t.style.color = '#ffb36b'; document.getElementById('ui').append(t); dbgTags.push(t); } t.style.display = 'block'; t.style.left = (v.x * 0.5 + 0.5) * innerWidth + 'px'; t.style.top = (-v.y * 0.5 + 0.5) * innerHeight + 'px'; t.textContent = `${m.state}${m.dormant ? ' (dormant)' : ''}`; n++; }
  for (let i = n; i < dbgTags.length; i++) dbgTags[i].style.display = 'none';
}
void In;

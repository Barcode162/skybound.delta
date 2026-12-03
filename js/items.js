// Items, the bag, equipment, stats, loot rolls, EXP, shops and the forge (sections 8–11, 16).
// Rules only; the screens are in ui.js.
import { D, tierOf, isGear, isWeapon, weaponDamage, gearDefense, weaponClass, weaponCrit, maxHealth, crystalFor, capOf, LEVEL_CAP, totalExpFor, sellable, TIER_NAME } from './data.js';
import { G } from './state.js';
import { randInt } from './util.js';

let uidN = Math.floor(Math.random() * 1e6);
export const newUid = () => 'i' + Date.now().toString(36) + (uidN++).toString(36);
export const itemOf = (inst) => D.item[inst?.id];
const S = () => G.save;

// ---- the bag -----------------------------------------------------------------------------------
export function addItem(id, n = 1, extra = {}) {
  const it = D.item[id]; if (!it) return null;
  if (isGear(it)) {
    const out = [];
    for (let i = 0; i < n; i++) { const inst = { uid: newUid(), id, up: extra.up || 0, ...extra }; S().bag.push(inst); out.push(inst); }
    return out[0];
  }
  S().stacks[id] = (S().stacks[id] || 0) + n; return { id, count: S().stacks[id] };
}
export const count = (id) => S().stacks[id] || 0;
export function take(id, n = 1) { if (count(id) < n) return false; S().stacks[id] -= n; if (S().stacks[id] <= 0) delete S().stacks[id]; return true; }
export const findInst = (uid) => S().bag.find((b) => b.uid === uid);
export function removeInst(uid) {
  const i = S().bag.findIndex((b) => b.uid === uid); if (i < 0) return null;
  for (const k of Object.keys(S().eq)) if (S().eq[k] === uid) S().eq[k] = null;
  return S().bag.splice(i, 1)[0];
}
export const isEquipped = (uid) => Object.values(S().eq).includes(uid);

// ---- equipment ---------------------------------------------------------------------------------
export const SLOTS = ['weapon', 'offhand', 'armor', 'acc1', 'acc2'];
export function eqItem(slot) { const u = S().eq[slot]; return u ? findInst(u) : null; }
export function needLevel(inst) { const it = itemOf(inst); return typeof it.level === 'number' ? it.level : 1; }
export function canEquip(inst) { return needLevel(inst) <= S().level; }
export function equip(inst, slot) {
  const it = itemOf(inst); if (!it) return 'No such item.';
  if (!canEquip(inst)) return `Needs level ${needLevel(inst)}.`;
  if (!slot) {
    if (isWeapon(it)) slot = 'weapon';
    else if (it.kind === 'armor') slot = 'armor';
    else slot = !S().eq.acc1 ? 'acc1' : !S().eq.acc2 ? 'acc2' : 'acc1';
  }
  if (slot === 'offhand') {
    const main = eqItem('weapon');
    if (!main || weaponClass(itemOf(main), main) !== 'longsword' || weaponClass(it, inst) !== 'longsword') return 'Only two longswords can be dual wielded.';
    if (main.uid === inst.uid) return 'That blade is already in your main hand.';
  }
  if ((slot === 'acc1' || slot === 'acc2') && !['shield', 'charm'].includes(it.kind)) return 'Accessories are shields and charms.';
  if (slot === 'weapon' && !isWeapon(it)) return 'That is not a weapon.';
  if (slot === 'armor' && it.kind !== 'armor') return 'That is not armor.';
  for (const k of SLOTS) if (S().eq[k] === inst.uid) S().eq[k] = null;
  S().eq[slot] = inst.uid;
  // Dual wielding needs both blades to be longswords
  const off = eqItem('offhand'), main = eqItem('weapon');
  if (off && (!main || weaponClass(itemOf(main), main) !== 'longsword')) S().eq.offhand = null;
  G.player?.refreshGear();
  return null;
}
export function unequip(slot) { if (slot === 'weapon' && S().bag.length) { /* keep one weapon */ } S().eq[slot] = null; if (slot === 'weapon') S().eq.offhand = null; G.player?.refreshGear(); }

// Everything the hero's numbers depend on (sections 5.1, 5.5, 8)
export function stats() {
  const s = S(); const L = s.level;
  const w = eqItem('weapon'), off = eqItem('offhand');
  const wi = w ? itemOf(w) : null;
  let cls = wi ? weaponClass(wi, w) : 'longsword';
  let damage = wi ? weaponDamage(wi, w, L) : 3, crit = wi ? weaponCrit(wi, w) : 0.1;
  let dual = false;
  if (off && cls === 'longsword') { const oi = itemOf(off); dual = true; damage = Math.floor((damage + weaponDamage(oi, off, L)) / 2); cls = 'dual'; }
  let defense = 0, hpR = 0, stR = 0;
  for (const slot of SLOTS) {
    const inst = eqItem(slot); if (!inst) continue; const it = itemOf(inst);
    if (['armor', 'shield', 'charm'].includes(it.kind)) defense += gearDefense(it, inst);
    for (const p of it.perks || []) { if (p.stat === 'health_regen') hpR += p.value; if (p.stat === 'stamina_regen') stR += p.value; }
  }
  const cap = D.settings.combat.regen_cap ?? 2;
  hpR = Math.min(hpR, cap); stR = Math.min(stR, cap);
  return { level: L, cls, dual, damage, crit, defense, maxHp: maxHealth(L, defense), hpRegen: hpR, stRegen: stR, weapon: w, weaponItem: wi, offhand: off };
}

// ---- levels ------------------------------------------------------------------------------------
export function levelForExp(total) { let L = 1; while (L < LEVEL_CAP && total >= totalExpFor(L + 1)) L++; return L; }
export function grantExp(n) {
  const s = S(); if (s.level >= LEVEL_CAP) return 0;
  s.exp += Math.round(n * G.rates.exp);
  const L = levelForExp(s.exp); const ups = L - s.level;
  if (ups > 0) { s.level = L; G.player?.onLevelUp(ups); }
  return ups;
}
export function setLevel(L) { const s = S(); s.level = Math.max(1, Math.min(LEVEL_CAP, L)); s.exp = totalExpFor(s.level); G.player?.refreshGear(); }

// ---- loot (section 9.3): every line rolls on its own; no pity --------------------------------------
export function rollTable(tableId, opts = {}) {
  const t = D.loot[tableId]; if (!t) return [];
  const out = [];
  for (const r of t.rolls) {
    const it = D.item[r.item]; if (!it) continue;
    if (opts.echo && !['material', 'catalyst', 'token'].includes(it.kind)) continue; // echoes drop only materials and catalysts
    const p = r.p * (it.kind === 'relic' ? 1 : G.rates.drop);
    if (Math.random() < p) out.push(r.item);
  }
  return out;
}
export function gildRoll([a, b]) { return Math.round(randInt(a, b) * G.rates.gild); }

// ---- shops (section 16) ----------------------------------------------------------------------------
export function buy(shopId, itemId) {
  const sh = D.shop[shopId]; const row = sh?.stock.find((r) => r.item === itemId); if (!row) return 'Not sold here.';
  if (S().gild < row.price) return 'Not enough Gild.';
  S().gild -= row.price; addItem(itemId, 1); return null;
}
export function sellPriceOf(it) { return sellable(it) ? it.sell : 0; }
export function sellInst(uid) {
  const inst = findInst(uid); if (!inst) return 'Gone.'; const it = itemOf(inst);
  if (isEquipped(uid)) return 'Unequip it first.';
  const v = sellPriceOf(it); if (!v) return `${it.name} can't be sold.`;
  removeInst(uid); S().gild += v; return null;
}
export function sellStack(id, n = 1) {
  const it = D.item[id]; const v = sellPriceOf(it); if (!v) return `${it.name} can't be sold.`;
  if (!take(id, n)) return 'Not enough.'; S().gild += v * n; return null;
}

// ---- the forge (section 10) --------------------------------------------------------------------------
export function dismantle(uid) {
  const inst = findInst(uid); if (!inst) return { err: 'Gone.' }; const it = itemOf(inst);
  if (it.kind === 'unique') return { err: 'The Bound Blade cannot be dismantled.' };
  if (isEquipped(uid)) return { err: 'Unequip it first.' };
  const tier = tierOf(it); removeInst(uid); addItem(crystalFor(tier), 1);
  return { crystal: crystalFor(tier), tier };
}
export function nextChance(inst) {
  const it = itemOf(inst); const tier = tierOf(it); const table = D.odds.success_percent[tier];
  if ((inst.up || 0) >= capOf(it)) return null;
  return table[inst.up || 0];
}
// One attempt. scroll: use a Protection Scroll if the attempt fails (C02)
export function upgrade(uid, useScroll, roll = Math.random()) {
  const inst = findInst(uid); if (!inst) return { err: 'Gone.' }; const it = itemOf(inst);
  const tier = tierOf(it), cap = capOf(it);
  if ((inst.up || 0) >= cap) return { err: `${it.name} is at its cap (+${cap}).` };
  const crystal = crystalFor(tier);
  if (!take(crystal, 1)) return { err: `You need a ${TIER_NAME[tier]} Crystal.` };
  const chance = nextChance(inst);
  const ok = roll * 100 < chance;
  if (ok) { inst.up = (inst.up || 0) + 1; G.player?.refreshGear(); return { ok: true, level: inst.up, chance }; }
  if (useScroll && take('scroll_protect', 1)) return { ok: false, saved: true, level: inst.up, chance };
  inst.up = Math.max(0, (inst.up || 0) - 1); G.player?.refreshGear();
  return { ok: false, saved: false, level: inst.up, chance };
}
export function recipesAt(where) { return D.recipes.filter((r) => r.where === 'any_forge' || r.where === where); }
export function canCraft(r) {
  for (const [id, n] of Object.entries(r.in)) {
    if (id === 'any_catalyst') { if (!Object.keys(S().stacks).some((k) => k.startsWith('cat_') && count(k) >= n)) return false; }
    else if (count(id) < n) return false;
  }
  return true;
}
export function craft(r, catalystId) {
  if (!canCraft(r)) return 'Missing ingredients.';
  for (const [id, n] of Object.entries(r.in)) {
    if (id === 'any_catalyst') { const c = catalystId && count(catalystId) >= n ? catalystId : Object.keys(S().stacks).find((k) => k.startsWith('cat_') && count(k) >= n); take(c, n); }
    else take(id, n);
  }
  for (const [id, n] of Object.entries(r.out)) addItem(id, n);
  return null;
}

// ---- display helpers ------------------------------------------------------------------------------
export function itemLine(it, inst) {
  const L = S()?.level || 1;
  if (isWeapon(it)) return `${weaponDamage(it, inst, L)} damage · ${Math.round(weaponCrit(it, inst) * 100)}% crit`;
  if (['armor', 'shield', 'charm'].includes(it.kind)) return `${gearDefense(it, inst)} defense`;
  return '';
}
export function describe(it) {
  // One line in the game's voice, from its look (section 15.6). No numbers.
  if (it.kind === 'unique') return 'An old blade bound to one bearer. It takes the shape of every sword its bearer finds, and a thin gold line of light never leaves its edge.';
  if (it.kind === 'mythic') return it.brief.replace(/; a one-of-a-kind silhouette.*$/, '.') + ' It woke for you, and for no one else.';
  let b = (it.brief || '').replace(/^a /, 'A ');
  b = b.replace(/, shaped by its name/, '').replace(/; (plain and worn|plain shop steel)$/, '. Plain, honest work.')
    .replace(/; cleaner, with one trim colour$/, '. Cleaner than most, with a single trim.')
    .replace(/; glowing blue inlay$/, '. Blue light runs through its inlay, as if it remembers something.')
    .replace(/; ornate gold with a soft glow$/, '. Gold and glowing; whoever carried it before did not give it up easily.');
  if (!/[.!]$/.test(b)) b += '.';
  return b.charAt(0).toUpperCase() + b.slice(1);
}

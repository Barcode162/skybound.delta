// Loads the data pack (data/*.json) and gives every rule in the plan as one function.
// No number lives in code when the tables hold it.

export const D = {
  items: [], item: {}, mobs: [], mob: {}, loot: {}, floors: [], floor: {}, floorByNum: {}, shops: [], shop: {},
  skills: [], skill: {}, packs: [], pack: {}, odds: null, recipes: [], chests: null, npcs: [], npc: {}, exp: [],
  settings: null, music: [], admin: [], rites: null, mythic: {},
};

const FILES = ['items', 'mobs', 'loot', 'floors', 'shops', 'skills', 'packs', 'odds', 'recipes', 'chests', 'npcs', 'exp', 'settings', 'music', 'admin', 'rites'];

export async function loadData(base = 'data/') {
  const raw = {};
  if (window.__SB_DATA__) Object.assign(raw, window.__SB_DATA__);
  else {
    await Promise.all(FILES.map(async (f) => {
      const r = await fetch(base + f + '.json');
      if (!r.ok) throw new Error('Could not load ' + f);
      raw[f] = await r.json();
    }));
  }
  D.items = raw.items; for (const i of D.items) D.item[i.id] = i;
  D.mobs = raw.mobs; for (const m of D.mobs) D.mob[m.id] = m;
  for (const l of raw.loot) D.loot[l.id] = l;
  D.floors = raw.floors; for (const f of D.floors) { D.floor[f.id] = f; if (f.floor != null) D.floorByNum[f.floor] = f; }
  D.shops = raw.shops; for (const s of D.shops) D.shop[s.id] = s;
  D.skills = raw.skills.map(parseSkill); for (const s of D.skills) D.skill[s.id] = s;
  D.packs = raw.packs; for (const p of D.packs) D.pack[p.item] = p;
  D.odds = raw.odds; D.recipes = raw.recipes; D.chests = raw.chests;
  D.npcs = raw.npcs; for (const n of D.npcs) D.npc[n.id] = n;
  D.exp = raw.exp; D.settings = raw.settings; D.music = raw.music; D.admin = raw.admin;
  D.rites = raw.rites; for (const m of D.rites.mythics) { D.mythic[m.id] = m; D.item[m.id] = m; }
  // Mob names → ids (drop tables name sources by name)
  D.mobByName = {}; for (const m of D.mobs) D.mobByName[m.name] = m;
  return D;
}

function parseSkill(s) {
  const num = (t) => { const m = /([\d.]+)/.exec(t || ''); return m ? parseFloat(m[1]) : 0; };
  const id = s.Skill.toLowerCase().replace(/[^a-z]+/g, '_');
  const who = s.Who.toLowerCase();
  const cls = who.startsWith('dual') ? 'dual' : ['longsword', 'greatsword', 'katana', 'rapier'].includes(who) ? who : 'any';
  const lvl = /Level (\d+)/.exec(s['How you get it']);
  return { id, name: s.Skill, cls, level: lvl ? +lvl[1] : null, tome: s.tome, mult: s.multiplier, stamina: num(s.Stamina), cooldown: num(s.Cooldown), effect: s.Effect, how: s['How you get it'] };
}

// ---- Tiers --------------------------------------------------------------------------------
export const TIERS = ['common', 'uncommon', 'rare', 'legendary', 'mythic'];
const CODE = { C: 'common', U: 'uncommon', R: 'rare', L: 'legendary', M: 'mythic' };
export const tierOf = (item) => CODE[item?.tier] || (item?.kind === 'mythic' ? 'mythic' : 'common');
export const TIER_COLOR = { common: 0xa3a7ad, uncommon: 0x5fcf5f, rare: 0x4f9bff, legendary: 0xf2b632, mythic: 0xe65cf0 };
export const TIER_NAME = { common: 'Common', uncommon: 'Uncommon', rare: 'Rare', legendary: 'Legendary', mythic: 'Mythic' };
export const crystalFor = (tier) => 'crystal_' + tier;
export const isGear = (item) => ['weapon', 'armor', 'shield', 'charm', 'mythic', 'unique'].includes(item?.kind);
export const isWeapon = (item) => ['weapon', 'mythic', 'unique'].includes(item?.kind);
export const capOf = (item) => item.cap ?? D.odds.caps[tierOf(item)];

// ---- Combat formulas (section 5) ----------------------------------------------------------
export const S = () => D.settings;
export const base = (L) => 5 + 0.17 * L * L;
export function mythicDamage(cls, level) { const f = D.settings.class_factor[cls] ?? 1; return Math.round(base(level) * f * D.settings.rarity_factor.mythic); }
export function upgradeK(tier) { return D.settings.combat.upgrade_k[tier] ?? 0.04; }
// hit = floor(base × (1 + k × upgrade)); the item's base for mythics and the Bound Blade is its bearer's level
export function weaponBase(item, inst, level) {
  if (item.kind === 'mythic') return mythicDamage(item.class, level);
  if (item.kind === 'unique') return mythicDamage(inst?.shapeClass || 'longsword', level);
  return item.damage || 0;
}
export function weaponDamage(item, inst, level) { const t = tierOf(item); return Math.floor(weaponBase(item, inst, level) * (1 + upgradeK(t) * (inst?.up || 0))); }
export function gearDefense(item, inst) { const t = tierOf(item); return Math.floor((item.defense || 0) * (1 + upgradeK(t) * (inst?.up || 0))); }
export function weaponClass(item, inst) { if (item.kind === 'unique') return inst?.shapeClass || 'longsword'; return item.class; }
export function weaponCrit(item, inst) {
  if (item.kind === 'unique') return D.settings.crit[inst?.shapeClass || 'longsword'];
  return item.crit ?? D.settings.crit[item.class] ?? 0.12;
}

// ---- Levels (section 8) -------------------------------------------------------------------
export const LEVEL_CAP = 100; // every floor is built, so the cap is the top of Floor 10's band
export function expToNext(L) { return D.exp[L - 1]?.to_next ?? Math.round(20 * Math.pow(L, 1.7)); }
export function totalExpFor(L) { return D.exp[L - 1]?.total ?? 0; }
export const maxHealth = (L, defense) => D.settings.combat.health.base + D.settings.combat.health.per_level * L + defense;

// ---- Economy (section 16) -----------------------------------------------------------------
export function priceAt(L) {
  const p = D.settings.price; const A = p.anchors;
  let v;
  if (L <= A[0][0]) v = A[0][1];
  else if (L <= 43) {
    for (let i = 0; i < A.length - 1; i++) {
      const [l0, p0] = A[i], [l1, p1] = A[i + 1];
      if (L >= l0 && L <= l1) { v = Math.exp(Math.log(p0) + (Math.log(p1) - Math.log(p0)) * (L - l0) / (l1 - l0)); break; }
    }
  } else v = 18000 * Math.pow(p.above_43_per_level, Math.min(L, p.last_shop_level) - 43);
  return v < 1000 ? Math.round(v / 5) * 5 : Math.round(v / 50) * 50;
}
export function sellValue(item) {
  if (item.sell != null) return item.sell;
  return 0;
}
export const sellable = (item) => item.sell != null && item.sell > 0 && !['scroll', 'relic', 'mythic', 'tome', 'token', 'unique'].includes(item.kind) && item.id !== 'crystal_mythic';

// ---- Icons (emoji stand-ins until the painted icons exist) ---------------------------------
export function iconFor(item) {
  if (!item) return '?';
  switch (item.kind) {
    case 'weapon': return { longsword: '🗡️', greatsword: '⚔️', katana: '🔪', rapier: '🤺' }[item.class] || '🗡️';
    case 'mythic': return '✴️';
    case 'unique': return '🌟';
    case 'armor': return '🥋';
    case 'shield': return '🛡️';
    case 'charm': return '📿';
    case 'crystal': return '💎';
    case 'scroll': return '📜';
    case 'material': return '🪨';
    case 'token': return '🏅';
    case 'catalyst': return '🔮';
    case 'relic': return '🗿';
    case 'tome': return '📕';
    case 'pack': return '📘';
    default: return '❔';
  }
}
export const CLASS_NAME = { longsword: 'Longsword', dual: 'Dual longswords', greatsword: 'Greatsword', katana: 'Katana', rapier: 'Rapier' };

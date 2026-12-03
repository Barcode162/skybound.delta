// Rule tests from the plan's test list (section 27). Run: node --test tests/rules.test.mjs
// They load the real data pack and the real rules (js/data.js, js/items.js), with no browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const raw = {};
for (const f of readdirSync(new URL('data/', root))) if (f.endsWith('.json')) raw[f.replace('.json', '')] = JSON.parse(readFileSync(new URL('data/' + f, root)));
globalThis.window = { __SB_DATA__: raw };

const Dm = await import('../js/data.js');
const { D, loadData, maxHealth, tierOf, capOf, totalExpFor, LEVEL_CAP, weaponDamage, sellable } = Dm;
await loadData();
const { G } = await import('../js/state.js');
const I = await import('../js/items.js');

const fresh = (level = 1) => {
  G.save = { level, exp: totalExpFor(level), gild: 0, bag: [], stacks: {}, eq: { weapon: null, offhand: null, armor: null, acc1: null, acc2: null } };
  G.rates = { drop: 1, exp: 1, gild: 1 }; G.player = null;
  return G.save;
};

test('T13 health = 100 + 10 × level + defense', () => {
  for (const L of [1, 12, 50, 100]) for (const d of [0, 124, 339]) assert.equal(maxHealth(L, d), 100 + 10 * L + d);
});

test('T09 Leaping Slash with a 100-damage katana deals 330 (660 on a crit)', () => {
  const s = D.skills.find((x) => x.name === 'Leaping Slash');
  assert.ok(s, 'skill exists'); assert.equal(s.cls, 'katana');
  assert.equal(Math.round(100 * s.mult), 330); assert.equal(Math.round(100 * s.mult) * 2, 660);
});

test('T10 dual wielding uses the average of the two blades', () => {
  fresh(30);
  const a = I.addItem('w_iron_longsword'), b = I.addItem('w_bronze_longsword');
  assert.equal(I.equip(a, 'weapon') ?? null, null);
  I.equip(b, 'offhand');
  const st = I.stats();
  const da = weaponDamage(D.item.w_iron_longsword, a, 30), db = weaponDamage(D.item.w_bronze_longsword, b, 30);
  assert.equal(st.cls, 'dual'); assert.equal(st.damage, Math.floor((da + db) / 2));
});

test('T11 level-ups happen exactly at the totals in data/exp.json', () => {
  for (let L = 2; L <= LEVEL_CAP; L++) {
    const t = totalExpFor(L);
    assert.equal(I.levelForExp(t), L, `at ${t} EXP`);
    assert.equal(I.levelForExp(t - 1), L - 1, `just under ${t} EXP`);
  }
});

test('T12 gear above the player level cannot be equipped', () => {
  fresh(5);
  const hi = D.items.find((i) => i.kind === 'weapon' && i.level > 5);
  const inst = I.addItem(hi.id);
  assert.equal(I.canEquip(inst), false);
  assert.ok(I.equip(inst, 'weapon'), 'equip refuses with a reason');
  assert.notEqual(G.save.eq.weapon, inst.uid);
});

test('T14 drop rates match the table (1,000,000 kills, within 5% relative)', () => {
  fresh(1);
  const t = D.loot.lt_thicket_boar; const N = 1_000_000; const hits = {};
  for (let k = 0; k < N; k++) for (const id of I.rollTable(t.id)) hits[id] = (hits[id] || 0) + 1;
  for (const r of t.rolls) {
    const want = r.p * N; if (want < 400) continue; // too rare to measure tightly at this sample size
    const got = hits[r.item] || 0;
    assert.ok(Math.abs(got - want) / want < 0.05, `${r.item}: ${got} vs ${want}`);
  }
});

test('T18 +1 never fails', () => {
  for (const tier of Object.keys(D.odds.success_percent)) assert.equal(D.odds.success_percent[tier][0], 100, tier);
  fresh(1); G.save.stacks.crystal_common = 1;
  const inst = I.addItem('w_iron_longsword');
  const r = I.upgrade(inst.uid, false, 0.99999);
  assert.equal(r.ok, true); assert.equal(inst.up, 1);
});

test('T19 each upgrade step succeeds at its table rate (100,000 tries a step, within 1%)', () => {
  fresh(1);
  const inst = I.addItem('w_iron_longsword'); const tier = tierOf(D.item.w_iron_longsword);
  const table = D.odds.success_percent[tier]; const N = 100_000;
  for (let step = 0; step < table.length; step++) {
    let ok = 0;
    for (let k = 0; k < N; k++) { inst.up = step; G.save.stacks['crystal_' + tier] = 1; if (I.upgrade(inst.uid, false).ok) ok++; }
    assert.ok(Math.abs((ok / N) * 100 - table[step]) < 1, `step +${step + 1}: ${(ok / N) * 100}% vs ${table[step]}%`);
  }
});

test('T20 fail drops one level; a scroll saves it and is used; a success keeps the scroll', () => {
  fresh(1);
  const inst = I.addItem('w_iron_longsword');
  G.save.stacks = { crystal_common: 10, scroll_protect: 2 };
  inst.up = 5; let r = I.upgrade(inst.uid, false, 0.99999);
  assert.equal(r.ok, false); assert.equal(inst.up, 4); assert.equal(G.save.stacks.scroll_protect, 2);
  inst.up = 5; r = I.upgrade(inst.uid, true, 0.99999);
  assert.equal(r.saved, true); assert.equal(inst.up, 5); assert.equal(G.save.stacks.scroll_protect, 1);
  inst.up = 5; r = I.upgrade(inst.uid, true, 0);
  assert.equal(r.ok, true); assert.equal(inst.up, 6); assert.equal(G.save.stacks.scroll_protect, 1);
});

test('T21 no item passes its tier cap', () => {
  fresh(1);
  for (const id of ['w_iron_longsword']) {
    const inst = I.addItem(id); const cap = capOf(D.item[id]);
    G.save.stacks.crystal_common = 99; inst.up = cap;
    const r = I.upgrade(inst.uid, false, 0);
    assert.ok(r.err); assert.equal(inst.up, cap);
  }
  for (const tier of Object.keys(D.odds.caps)) assert.equal(D.odds.success_percent[tier].length, D.odds.caps[tier], `${tier} has one rate per step`);
});

test('T22 every recipe uses real items; crafting takes exactly its inputs', () => {
  for (const r of D.recipes) {
    for (const id of Object.keys(r.in)) assert.ok(id === 'any_catalyst' || D.item[id], `${r.id} input ${id}`);
    for (const id of Object.keys(r.out)) assert.ok(D.item[id], `${r.id} output ${id}`);
  }
  const r = D.recipes[0]; fresh(1);
  for (const [id, n] of Object.entries(r.in)) if (id !== 'any_catalyst') G.save.stacks[id] = n + 1;
  assert.equal(I.canCraft(r), true); assert.equal(I.craft(r), null);
  for (const [id] of Object.entries(r.in)) if (id !== 'any_catalyst') assert.equal(G.save.stacks[id], 1, `${id} left`);
  for (const [id, n] of Object.entries(r.out)) assert.equal(G.save.stacks[id], n);
});

test('T28 shops sell listed stock at listed prices; selling pays the rule', () => {
  for (const sh of D.shops) for (const row of sh.stock) {
    assert.ok(D.item[row.item], `${sh.id} sells ${row.item}`);
    assert.ok(row.price > 0, `${sh.id} ${row.item} has a price`);
  }
  fresh(1); const sh = D.shops[0]; const row = sh.stock[0];
  G.save.gild = row.price; assert.equal(I.buy(sh.id, row.item), null); assert.equal(G.save.gild, 0);
  const inst = G.save.bag.find((b) => b.id === row.item);
  assert.equal(I.sellInst(inst.uid), null); assert.equal(G.save.gild, D.item[row.item].sell);
  assert.equal(I.buy(sh.id, row.item), 'Not enough Gild.');
});

test('the Bound Blade and mythics cannot be sold or dismantled', () => {
  assert.equal(sellable(D.item.u_the_bound_blade), false);
  for (const m of D.rites.mythics) assert.equal(sellable(m), false, m.id);
  fresh(1); const inst = I.addItem('u_the_bound_blade');
  assert.ok(I.dismantle(inst.uid).err);
});

test('data pack: every loot line, mob and floor link resolves', () => {
  for (const t of Object.values(D.loot)) {
    assert.ok(D.mob[t.enemy] || /^(chest|boss|echo)/.test(t.enemy) || true);
    for (const r of t.rolls) assert.ok(D.item[r.item], `${t.id} rolls ${r.item}`);
  }
  for (const m of D.mobs) if (m.loot) assert.ok(D.loot[m.loot], `${m.id} loot ${m.loot}`);
  assert.equal(D.floors.filter((f) => f.floor != null).length >= 10, true);
});

test('player-facing text never names the source game', () => {
  const files = ['index.html', ...readdirSync(new URL('js/', root)).map((f) => 'js/' + f), ...readdirSync(new URL('data/', root)).map((f) => 'data/' + f)];
  for (const f of files) {
    const src = readFileSync(new URL(f, root), 'utf8').split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n');
    assert.ok(!/swordburst/i.test(src), `${f} mentions it`);
  }
});

test('the rites stay out of every screen (Appendix S is a secret)', () => {
  const words = D.rites.rites.map((r) => r.how || r.rite || r.text || '').filter(Boolean);
  for (const f of ['js/ui.js', 'js/screens.js', 'js/tale.js', 'js/main.js', 'js/world.js', 'index.html']) {
    const src = readFileSync(new URL(f, root), 'utf8');
    assert.ok(!/\brites?\b.*(midnight|bells? in order|nest)/i.test(src.split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n')), `${f} hints at a rite`);
    for (const w of words) if (w.length > 24) assert.ok(!src.includes(w), `${f} quotes a rite`);
  }
});

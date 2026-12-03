// The interface (section 21): HUD, panels (bag, gear, skills, forge, shops, Spire Gate, map, settings, stash),
// NPC talk, inscriptions. Rules live in items.js; this only shows them and calls them.
import * as THREE from 'three';
import { G, isCreator } from './state.js';
import { D, tierOf, TIER_NAME, TIER_COLOR, iconFor, isGear, isWeapon, weaponClass, crystalFor, capOf, expToNext, totalExpFor, LEVEL_CAP, CLASS_NAME, sellable } from './data.js';
import { In, releasePointer } from './input.js';
import { sfx } from './audio.js';
import { el, esc, fmt, pct, clamp, pick } from './util.js';
import * as I from './items.js';

export const ui = {};
let R, H = {}; let openName = null, panelEl = null, dialogEl = null; const tags = [];
const _v = new THREE.Vector3();
const say = (t) => ui.toast(t);
const tierCls = (it) => 't-' + tierOf(it);
const colCls = (it) => 'c-' + tierOf(it);
const btn = (label, cls, fn) => { const b = el('button', cls || '', label); b.onclick = (e) => { e.stopPropagation(); sfx('ui'); fn(b); }; return b; };

ui.init = (root) => {
  R = root;
  const tl = el('div', 'hud-tl');
  H.lvlRow = el('div', 'lvl-row'); H.badge = el('div', 'badge', '1'); H.gild = el('div', 'gild', '0 Gild'); H.creator = el('div', 'creator-badge', 'Creator');
  H.lvlRow.append(H.badge, H.gild, H.creator);
  H.hp = bar('hp'); H.st = bar('st'); H.xp = bar('xp');
  H.area = el('div', 'area-name'); H.clock = el('div', 'clock');
  tl.append(H.lvlRow, H.hp.e, H.st.e, H.xp.e, H.area, H.clock);
  // the level badge: hold it 2 s to open the Creator's Forge (Barcode only)
  let holdT = null; H.badge.addEventListener('pointerdown', (e) => { e.stopPropagation(); holdT = setTimeout(() => { holdT = null; G.openAdmin?.(); }, 2000); });
  const cancel = () => { if (holdT) { clearTimeout(holdT); holdT = null; } }; H.badge.addEventListener('pointerup', cancel); H.badge.addEventListener('pointerleave', cancel); H.badge.addEventListener('pointercancel', cancel);
  H.boss = el('div', 'boss'); H.bossNm = el('div', 'nm'); H.bossSub = el('div', 'sub'); H.bossBar = bar('boss'); H.boss.append(H.bossNm, H.bossBar.e, H.bossSub);
  const tr = el('div', 'hud-tr');
  tr.append(iconBtn('🎒', 'Bag (I)', () => ui.open('bag')), iconBtn('🗺️', 'Map (M)', () => ui.open('map')), iconBtn('☰', 'Menu (Esc)', () => ui.open('menu')));
  H.banner = el('div', 'banner'); H.toasts = el('div', 'toasts'); H.feed = el('div', 'feed'); H.prompt = el('div', 'prompt');
  H.vig = el('div', 'vignette'); H.lock = el('div', 'lock-ring'); H.tagRoot = el('div'); H.stats = el('div', 'stats-box');
  H.skillbar = el('div', 'skillbar'); H.sk = [1, 2, 3, 4].map((n) => { const s = el('div', 'sk'); const b = el('b', '', String(n)); const nm = el('span'); const cd = el('div', 'cd'); s.append(b, nm, cd); H.skillbar.appendChild(s); return { s, nm, cd }; });
  H.keys = el('div', 'keys-hint', 'WASD move · Click attack · Right-click block · F roll · Space jump · Shift sprint · Q draw · Tab lock · E use · I bag · M map');
  dialogEl = el('div', 'dialog'); H.dialogWho = el('div', 'who'); H.dialogWhat = el('div', 'what'); H.dialogActs = el('div', 'acts'); dialogEl.append(H.dialogWho, H.dialogWhat, H.dialogActs);
  H.hud = el('div'); H.hud.style.cssText = 'position:absolute;inset:0;display:none';
  H.hud.append(H.vig, H.tagRoot, H.lock, tl, H.boss, tr, H.feed, H.banner, H.toasts, H.prompt, H.skillbar, H.keys, H.stats, dialogEl);
  R.appendChild(H.hud);
};
function bar(kind) { const e = el('div', 'bar ' + kind); const i = el('i'); const s = el('span'); e.append(i, s); return { e, i, s, set(k, txt) { i.style.transform = `scaleX(${clamp(k, 0, 1)})`; if (txt != null) s.textContent = txt; } }; }
function iconBtn(icon, title, fn) { const b = el('button', 'icon-btn', icon); b.title = title; b.onclick = (e) => { e.stopPropagation(); sfx('ui'); fn(); }; return b; }
ui.showHud = (on) => { H.hud.style.display = on ? 'block' : 'none'; document.body.classList.toggle('hud-off', !on); };

// ---- small messages --------------------------------------------------------------------------------
ui.toast = (text) => { if (!H.toasts) return; const t = el('div', 'toast'); t.textContent = text; H.toasts.prepend(t); while (H.toasts.children.length > 4) H.toasts.lastChild.remove(); setTimeout(() => t.remove(), 3800); };
ui.feed = (text, color) => { const d = el('div'); d.textContent = text; if (color) d.style.color = color; H.feed.prepend(d); while (H.feed.children.length > 5) H.feed.lastChild.remove(); setTimeout(() => d.remove(), 7000); };
let bannerT = null;
ui.banner = (title, sub = '', color) => { H.banner.innerHTML = esc(title) + (sub ? `<small>${esc(sub)}</small>` : ''); H.banner.style.color = color || ''; H.banner.style.opacity = 1; clearTimeout(bannerT); bannerT = setTimeout(() => (H.banner.style.opacity = 0), 2600); };
ui.hurtFlash = () => { if (G.settings.reducedMotion) return; H.vig.style.boxShadow = 'inset 0 0 120px rgba(200,0,0,0.55)'; setTimeout(() => (H.vig.style.boxShadow = ''), 180); };
let promptFor = null;
ui.prompt = (it) => {
  if (it === promptFor) return; promptFor = it;
  const act = In.tb?.act;
  if (!it) { H.prompt.style.display = 'none'; if (act) act.style.display = 'none'; return; }
  H.prompt.style.display = In.touch ? 'none' : 'block'; H.prompt.textContent = `E · ${it.label}`;
  if (act) { act.style.display = In.touch ? 'flex' : 'none'; act.textContent = it.label.length > 14 ? 'Use' : it.label.replace(/^Talk to /, 'Talk'); }
};
ui.bossBar = (m) => { H.boss.style.display = m ? 'block' : 'none'; H.bossTarget = m; if (m) { H.bossNm.textContent = m.name; H.bossSub.textContent = m.kind === 'boss' ? `Level ${m.level} · Boss` : `Level ${m.level} · Mini-boss`; } };

// ---- every frame -------------------------------------------------------------------------------------
ui.refreshHud = () => {
  const s = G.save, P = G.player; if (!s || !P) return;
  H.badge.textContent = s.level; H.gild.textContent = fmt(s.gild) + ' Gild';
  H.creator.style.display = isCreator() && Object.entries(G.admin).some(([k, v]) => ['god', 'stamina', 'cooldowns', 'onehit', 'fly', 'noclip', 'unseen'].includes(k) && v) ? 'inline-block' : 'none';
  H.st.e.classList.toggle('winded', P.winded);
  for (let i = 0; i < 4; i++) { const sk = P.skillIn(i + 1); H.sk[i].nm.textContent = sk ? sk.name : '—'; }
  const t1 = In.tb?.skill1?.firstChild; if (t1 && t1.nodeType === 3) { const sk = P.skillIn(1); t1.nodeValue = sk && s.level >= 21 ? sk.name.split(' ')[0] : 'Skill'; }
};
let clockAcc = 0;
ui.frame = (dt) => {
  const P = G.player, s = G.save; if (!P || !s) return;
  const sm = P.s;
  H.hp.set(P.hp / sm.maxHp, `${Math.ceil(Math.max(0, P.hp))} / ${sm.maxHp}`);
  H.st.set(P.st / 100, P.winded ? 'Winded' : `${Math.floor(P.st)}`);
  const L = s.level; const into = s.exp - totalExpFor(L), need = expToNext(L); H.xp.set(L >= LEVEL_CAP ? 1 : into / need, '');
  // skills: cooldown rings
  for (let i = 0; i < 4; i++) {
    const sk = P.skillIn(i + 1); const cd = sk ? (P.cds[sk.id] || 0) : 0; const k = sk && sk.cooldown ? cd / sk.cooldown : 0;
    const why = sk ? P.skillReady(sk) : 'none'; const locked = why && why !== 'cd' && why !== 'Not enough stamina.' && why !== "You're winded.";
    const bg = k > 0 ? `conic-gradient(rgba(0,0,0,0.65) ${k * 360}deg, transparent 0)` : '';
    H.sk[i].cd.style.background = bg; H.sk[i].s.style.opacity = locked ? 0.45 : 1;
    const tb = In.tb?.['skill' + (i + 1)]; if (tb) { let c = tb.querySelector('.cd'); if (!c) { c = el('div', 'cd'); tb.appendChild(c); } c.style.background = bg; tb.style.opacity = locked ? 0.35 : 1; }
  }
  H.skillbar.style.display = In.touch ? 'none' : 'flex'; H.keys.style.display = In.touch || s.level > 5 ? 'none' : 'block';
  if (In.tb) { const show = G.admin.fly ? 'flex' : 'none'; In.tb.up.style.display = show; In.tb.down.style.display = show; }
  // boss bar
  const b = H.bossTarget; if (b) { if (b.dead || b.state === 'idle') ui.bossBar(null); else H.bossBar.set(b.hp / b.maxHp, `${fmt(Math.ceil(b.hp))} / ${fmt(b.maxHp)}`); }
  // the clock
  clockAcc += dt; if (clockAcc > 0.5) { clockAcc = 0; H.clock.textContent = G.dayName?.() || ''; ui.refreshHud(); }
  // lock ring and mob tags
  const cam = G.camera; const w = innerWidth, h = innerHeight;
  const proj = (x, y, z) => { _v.set(x, y, z).project(cam); return _v.z < 1 ? [(_v.x * 0.5 + 0.5) * w, (-_v.y * 0.5 + 0.5) * h] : null; };
  if (P.lock && !P.lock.dead) { const q = proj(P.lock.pos.x, P.lock.pos.y + P.lock.height * 0.55 + (P.lock.hover || 0), P.lock.pos.z); if (q) { H.lock.style.display = 'block'; H.lock.style.left = q[0] + 'px'; H.lock.style.top = q[1] + 'px'; } else H.lock.style.display = 'none'; } else H.lock.style.display = 'none';
  let n = 0; const pp = P.pos;
  for (const m of G.mobs) {
    if (m.dead || m.hidden || m.dormant || !m.root.visible || m.kind !== 'mob') continue;
    const d = Math.hypot(m.pos.x - pp.x, m.pos.z - pp.z); if (d > 24) continue;
    if (m.state === 'idle' && m.hp >= m.maxHp && P.lock !== m) continue;
    const q = proj(m.pos.x, m.pos.y + m.height + (m.hover || 0) + 0.35, m.pos.z); if (!q) continue;
    let t = tags[n]; if (!t) { t = { e: el('div', 'mob-tag'), nm: el('div'), mb: el('div', 'mb'), i: el('i') }; t.mb.appendChild(t.i); t.e.append(t.nm, t.mb); H.tagRoot.appendChild(t.e); tags.push(t); }
    if (t.m !== m) { t.m = m; t.nm.innerHTML = `${esc(m.name)} <span class="lv">Lv ${m.level}</span>`; }
    t.e.style.display = 'block'; t.e.style.left = q[0] + 'px'; t.e.style.top = q[1] + 'px'; t.i.style.width = (100 * m.hp / m.maxHp) + '%'; n++;
    if (n >= 10) break;
  }
  for (let i = n; i < tags.length; i++) tags[i].e.style.display = 'none';
  if (G.admin.stats) H.stats.style.display = 'block', (H.stats.textContent = G.statsText?.() || ''); else H.stats.style.display = 'none';
};

// ---- panels --------------------------------------------------------------------------------------------
ui.isOpen = () => !!openName;
ui.openName = () => openName;
ui.close = () => {
  if (panelEl) { panelEl.remove(); panelEl = null; sfx('close'); }
  openName = null; In.enabled = true; G.paused = false;
};
function panel(name, title, tabs, render, o = {}) {
  ui.close(); releasePointer(); ui.closeDialog();
  openName = name; In.enabled = false; In.keys.clear(); In.attack = false; In.block = false; sfx('open');
  const p = el('div', 'panel'); const hd = el('header'); const h2 = el('h2'); h2.textContent = title; hd.append(h2);
  if (o.extra) hd.append(o.extra);
  hd.append(btn('✕', 'close', ui.close)); p.append(hd);
  const tabRow = el('div', 'tabs'); const body = el('div', 'body'); let cur = o.tab || tabs?.[0];
  const draw = () => { body.innerHTML = ''; render(body, cur, draw); };
  if (tabs && tabs.length > 1) { for (const t of tabs) { const b = el('button', 'chip' + (t === cur ? ' on' : ''), t); b.onclick = () => { cur = t; sfx('ui'); [...tabRow.children].forEach((c) => c.classList.toggle('on', c === b)); draw(); }; tabRow.appendChild(b); } p.append(tabRow); }
  p.append(body); p.addEventListener('pointerdown', (e) => e.stopPropagation()); R.appendChild(p); panelEl = p; draw();
  p.redraw = draw; return p;
}
ui.redraw = () => panelEl?.redraw?.();

ui.open = (name, arg) => {
  if (!G.save) return;
  if (name === openName && !arg) { ui.close(); return; }
  switch (name) {
    case 'bag': return openBag(arg);
    case 'gear': return openBag('Gear');
    case 'skills': return openBag('Skills');
    case 'shop': return openShop(arg);
    case 'forge': return openForge(arg);
    case 'spire': return openSpire();
    case 'map': return openMap();
    case 'menu': return openMenu();
    case 'settings': return openSettings();
    case 'stash': return openStash();
    case 'echo': return openEcho();
    case 'carvings': return openCarvings();
  }
};

// ---- item cells and details ------------------------------------------------------------------------------
function cell(it, inst, o = {}) {
  const c = el('div', 'cell ' + tierCls(it) + (o.sel ? ' sel' : '') + (inst && I.isEquipped(inst.uid) ? ' eq' : '') + (o.locked ? ' locked' : ''));
  c.innerHTML = `<div class="ic">${iconFor(it)}</div><div class="${colCls(it)}">${esc(it.name)}</div>`;
  if (inst?.up) c.append(el('div', 'up', '+' + inst.up));
  if (typeof it.level === 'number') c.append(el('div', 'lv', 'Lv ' + it.level));
  if (o.count != null) c.append(el('div', 'cnt', '×' + o.count));
  if (o.onClick) c.onclick = () => { sfx('ui'); o.onClick(); };
  return c;
}
function statLines(it, inst) {
  const out = [];
  const L = G.save.level;
  if (isWeapon(it)) { const cls = weaponClass(it, inst); out.push(['Class', CLASS_NAME[cls] || cls]); out.push(['Damage', I.itemLine(it, inst).split(' · ')[0]]); out.push(['Crit', I.itemLine(it, inst).split(' · ')[1]]); }
  else if (['armor', 'shield', 'charm'].includes(it.kind)) out.push(['Defense (extra health)', I.itemLine(it, inst)]);
  for (const p of it.perks || []) out.push([p.stat === 'health_regen' ? 'Health regen' : p.stat === 'stamina_regen' ? 'Stamina regen' : p.stat, '+' + Math.round(p.value * 100) + '%']);
  if (isGear(it)) out.push(['Upgrade', `+${inst?.up || 0} / +${capOf(it)}`]);
  if (it.effect) out.push(['Effect', it.effect]);
  if (typeof it.level === 'number') out.push(['Needs level', it.level + (it.level > L ? ' (too high)' : '')]);
  return out;
}
// What changes if you equip this (compare with what's on)
function compare(it, inst) {
  if (!isGear(it) || I.isEquipped(inst.uid)) return '';
  const now = I.stats(); const eq = G.save.eq; const slot = isWeapon(it) ? 'weapon' : it.kind === 'armor' ? 'armor' : !eq.acc1 ? 'acc1' : !eq.acc2 ? 'acc2' : 'acc1';
  const old = eq[slot]; eq[slot] = inst.uid; if (slot === 'weapon' && weaponClass(it, inst) !== 'longsword') { var off = eq.offhand; eq.offhand = null; }
  const then = I.stats(); eq[slot] = old; if (off !== undefined) eq.offhand = off;
  const d = (a, b, label) => { const x = b - a; return x ? `<div class="stat"><span>${label}</span><span class="${x > 0 ? 'up' : 'down'}">${x > 0 ? '+' : ''}${x}</span></div>` : ''; };
  return d(now.damage, then.damage, 'Damage') + d(now.maxHp, then.maxHp, 'Health') + d(Math.round(now.crit * 100), Math.round(then.crit * 100), 'Crit %');
}
function detail(box, it, inst, actions) {
  box.innerHTML = ''; const d = el('div', 'detail');
  d.innerHTML = `<h3 class="${colCls(it)}">${iconFor(it)} ${esc(it.name)}${inst?.up ? ' +' + inst.up : ''}</h3><div class="stat"><span>${TIER_NAME[tierOf(it)]} ${esc(kindName(it))}</span><span>${it.floor ? 'Floor ' + it.floor : ''}</span></div>`;
  for (const [k, v] of statLines(it, inst)) d.innerHTML += `<div class="stat"><span>${esc(k)}</span><span>${esc(v)}</span></div>`;
  d.innerHTML += `<div class="desc">${esc(I.describe(it))}</div>` + (inst ? compare(it, inst) : '');
  const row = el('div', 'row'); for (const a of actions) row.append(a); d.append(row); box.append(d);
}
const kindName = (it) => ({ weapon: CLASS_NAME[it.class] || 'Weapon', mythic: 'Mythic ' + (CLASS_NAME[it.class] || ''), unique: 'Unique', armor: 'Armor', shield: 'Shield', charm: 'Charm', crystal: 'Crystal', scroll: 'Scroll', material: 'Material', token: 'Token', catalyst: 'Catalyst', relic: 'Relic', tome: 'Skill tome', pack: 'Technique' }[it.kind] || it.kind);

// ---- Bag, Gear, Skills -----------------------------------------------------------------------------------------
let bagSel = null, bagFilter = 'All', bagSort = 'Tier';
function openBag(tab) {
  panel('bag', 'Bag', ['Bag', 'Gear', 'Skills'], (body, cur, redraw) => {
    if (cur === 'Bag') drawBag(body, redraw); else if (cur === 'Gear') drawGear(body, redraw); else drawSkills(body, redraw);
  }, { tab: typeof tab === 'string' ? tab : 'Bag', extra: el('span', 'gild', fmt(G.save.gild) + ' Gild') });
}
const TORD = { common: 0, uncommon: 1, rare: 2, legendary: 3, mythic: 4 };
function drawBag(body, redraw) {
  const s = G.save; const fr = el('div', 'row');
  for (const f of ['All', 'Weapons', 'Armor', 'Accessories', 'Other']) fr.append(Object.assign(btn(f, 'chip' + (f === bagFilter ? ' on' : ''), () => { bagFilter = f; redraw(); })));
  const sorter = el('select'); for (const o of ['Tier', 'Level', 'Kind', 'Name']) { const op = el('option', '', o); op.value = o; if (o === bagSort) op.selected = true; sorter.append(op); } sorter.onchange = () => { bagSort = sorter.value; redraw(); }; fr.append(el('span', '', 'Sort'), sorter);
  body.append(fr);
  let gear = s.bag.map((inst) => ({ inst, it: I.itemOf(inst) })).filter((g) => g.it);
  let stacks = Object.entries(s.stacks).filter(([, n]) => n > 0).map(([id, n]) => ({ id, n, it: D.item[id] })).filter((g) => g.it);
  const fk = { Weapons: ['weapon', 'mythic', 'unique'], Armor: ['armor'], Accessories: ['shield', 'charm'] }[bagFilter];
  if (fk) { gear = gear.filter((g) => fk.includes(g.it.kind)); stacks = []; } else if (bagFilter === 'Other') gear = [];
  const key = (it) => bagSort === 'Tier' ? -TORD[tierOf(it)] * 1000 - (it.level || 0) : bagSort === 'Level' ? -(typeof it.level === 'number' ? it.level : 999) : bagSort === 'Kind' ? it.kind : it.name;
  const cmp = (a, b) => { const x = key(a.it), y = key(b.it); return x < y ? -1 : x > y ? 1 : 0; };
  gear.sort(cmp); stacks.sort(cmp);
  const grid = el('div', 'grid'); const det = el('div');
  if (!gear.length && !stacks.length) grid.append(el('div', 'desc', 'Nothing here yet. Beasts drop things; chests too.'));
  for (const g of gear) grid.append(cell(g.it, g.inst, { sel: bagSel === g.inst.uid, locked: !I.canEquip(g.inst), onClick: () => { bagSel = g.inst.uid; redraw(); } }));
  for (const g of stacks) grid.append(cell(g.it, null, { count: g.n, sel: bagSel === g.id, onClick: () => { bagSel = g.id; redraw(); } }));
  body.append(grid, det);
  body.append(el('div', 'desc', `${gear.length + stacks.length} kinds of thing · ${fmt(s.gild)} Gild`));
  const inst = I.findInst(bagSel);
  if (inst) {
    const it = I.itemOf(inst); const acts = [];
    if (I.isEquipped(inst.uid)) acts.push(btn('Unequip', '', () => { const slot = Object.keys(s.eq).find((k) => s.eq[k] === inst.uid); I.unequip(slot); afterGear(redraw); }));
    else {
      acts.push(btn('Equip', 'primary', () => { const e = I.equip(inst); if (e) { say(e); sfx('error'); } else { sfx('equip'); afterGear(redraw); } }));
      if (isWeapon(it) && weaponClass(it, inst) === 'longsword' && I.eqItem('weapon') && weaponClass(I.itemOf(I.eqItem('weapon')), I.eqItem('weapon')) === 'longsword') acts.push(btn('Equip in off-hand', '', () => { const e = I.equip(inst, 'offhand'); if (e) say(e); else afterGear(redraw); }));
      if (['shield', 'charm'].includes(it.kind)) acts.push(btn('Equip as 2nd accessory', '', () => { const e = I.equip(inst, 'acc2'); if (e) say(e); else afterGear(redraw); }));
    }
    if (it.kind === 'unique') acts.push(btn('Change its shape', '', () => openShapes(inst)));
    detail(det, it, inst, acts);
    requestAnimationFrame(() => det.scrollIntoView?.({ block: 'nearest' }));
  } else if (bagSel && s.stacks[bagSel]) {
    const it = D.item[bagSel]; const acts = [];
    if (it.kind === 'tome') acts.push(btn('Read it', 'primary', () => { const sk = D.skills.find((k) => k.tome === it.id); if (!sk) return; if (s.skills.learned.includes(sk.id)) { say(`You already know ${sk.name}.`); return; } I.take(it.id); s.skills.learned.push(sk.id); sfx('levelup'); say(`You learned ${sk.name}.`); G.saveSoon?.(); redraw(); }));
    if (it.kind === 'pack') acts.push(btn('Learn it', 'primary', () => { const pk = D.pack[it.id]; if (!pk) return; if (s.packs.learned.includes(pk.Pack)) { say('You already know that technique.'); return; } I.take(it.id); s.packs.learned.push(pk.Pack); sfx('levelup'); say(`You learned ${pk.Pack}. Turn it on in Skills.`); G.saveSoon?.(); redraw(); }));
    detail(det, it, null, acts);
  }
}
function afterGear(redraw) { G.player?.refreshGear(); ui.refreshHud(); G.saveSoon?.(); redraw(); }
function openShapes(inst) {
  panel('shapes', 'The Bound Blade: choose its shape', null, (body) => {
    body.append(el('div', 'desc', 'It takes the shape of every sword its bearer finds. The gold line along its edge never changes.'));
    const grid = el('div', 'grid');
    for (const it of D.items.filter((x) => x.kind === 'weapon')) grid.append(cell(it, null, { sel: inst.shapeId === it.id, onClick: () => { inst.shapeId = it.id; inst.shapeClass = it.class; G.player?.refreshGear(); G.saveSoon?.(); say(`The Bound Blade becomes a ${it.name}.`); sfx('mythic'); ui.open('bag'); } }));
    body.append(grid);
  });
}
function drawGear(body, redraw) {
  const s = G.save; const g = el('div', 'equip-grid');
  const names = { weapon: 'Weapon', offhand: 'Second longsword', armor: 'Armor', acc1: 'Accessory 1', acc2: 'Accessory 2' };
  for (const slot of I.SLOTS) {
    const inst = I.eqItem(slot); const it = inst && I.itemOf(inst); const e = el('div', 'eqslot' + (it ? ' ' + tierCls(it) : ''));
    e.innerHTML = `<div class="k">${names[slot]}</div>` + (it ? `<div class="${colCls(it)}">${iconFor(it)} ${esc(it.name)}${inst.up ? ' +' + inst.up : ''}</div><div class="desc">${esc(I.itemLine(it, inst))}</div>` : '<div class="desc">Empty</div>');
    if (it) e.onclick = () => { bagSel = inst.uid; ui.open('bag', 'Bag'); }; g.append(e);
  }
  body.append(g);
  const st = I.stats(); const sm = el('div', 'summary');
  const rows = [['Level', s.level], ['Class', CLASS_NAME[st.cls]], ['Damage', st.damage], ['Crit', Math.round(st.crit * 100) + '%'], ['Health', st.maxHp], ['Defense', st.defense], ['Health regen', '1% a second' + (st.hpRegen ? ` +${Math.round(st.hpRegen * 100)}%` : '')], ['Stamina regen', '12% a second' + (st.stRegen ? ` +${Math.round(st.stRegen * 100)}%` : '')], ['EXP', `${fmt(s.exp - totalExpFor(s.level))} / ${fmt(expToNext(s.level))}`], ['Gild', fmt(s.gild)]];
  for (const [k, v] of rows) sm.innerHTML += `<div><span style="color:var(--dim)">${k}</span><br><b>${esc(v)}</b></div>`;
  body.append(sm);
  body.append(el('div', 'desc', 'Armor adds health; it never lowers a hit. Only Block does that.'));
}
function drawSkills(body, redraw) {
  const s = G.save, P = G.player; const cls = P.cls;
  const s1 = P.skillIn(1);
  body.append(el('h3', '', 'Slot 1: your class skill'));
  body.append(skillRow(s1, s.level >= 21 ? 'Ready' : 'Unlocks at level 21'));
  body.append(el('h3', '', 'Slots 2–4'));
  const avail = D.skills.filter((k) => k.id !== 'block' && !['sweeping_strike', 'whirlwind_spin', 'downward_smash', 'leaping_slash', 'piercing_dash'].includes(k.id) && ((k.id === 'heal' && s.level >= 50) || s.skills.learned.includes(k.id)));
  for (let i = 0; i < 3; i++) {
    const r = el('div', 'shop-row'); const cur = s.skills.slots[i]; r.append(el('span', 'nm', `<b>${i + 2}</b> · ${cur ? esc(D.skill[cur].name) : '<span style="color:var(--dim)">empty</span>'}`));
    const sel = el('select'); sel.append(Object.assign(el('option', '', '—'), { value: '' }));
    for (const k of avail) { const o = el('option', '', k.name); o.value = k.id; if (k.id === cur) o.selected = true; sel.append(o); }
    sel.onchange = () => { const v = sel.value || null; for (let j = 0; j < 3; j++) if (s.skills.slots[j] === v) s.skills.slots[j] = null; s.skills.slots[i] = v; G.saveSoon?.(); ui.refreshHud(); redraw(); };
    r.append(sel); body.append(r);
  }
  if (!avail.length) body.append(el('div', 'desc', 'Heal arrives at level 50. Rarer skills come from tomes the beasts of the Spire guard.'));
  for (const k of avail) body.append(skillRow(k, ''));
  body.append(el('h3', '', `Techniques for ${CLASS_NAME[cls]}`));
  const packs = D.packs.filter((p) => ({ Longsword: 'longsword', 'Dual longswords': 'dual', Greatsword: 'greatsword', Katana: 'katana', Rapier: 'rapier' }[p.Class] === cls));
  for (const p of packs) {
    const known = s.packs.learned.includes(p.Pack); const on = s.packs.active[cls] === p.Pack; const r = el('div', 'shop-row');
    r.append(el('span', 'nm', `<b>${esc(p.Pack)}</b><br><small style="color:var(--dim)">${esc(p.Change)}</small>`));
    if (known) r.append(btn(on ? 'On' : 'Use', on ? 'chip on' : 'chip', () => { s.packs.active[cls] = on ? null : p.Pack; G.saveSoon?.(); redraw(); }));
    else r.append(el('span', 'desc', 'Not learned'));
    body.append(r);
  }
}
function skillRow(k, note) { const r = el('div', 'detail'); if (!k) { r.textContent = '—'; return r; } r.innerHTML = `<b>${esc(k.name)}</b> <span style="color:var(--dim)">${esc(note)}</span><div class="desc" style="font-style:normal">${esc(k.effect)}</div><div class="stat"><span>Stamina ${k.stamina}%</span><span>Cooldown ${k.cooldown} s${k.mult ? ' · ×' + k.mult : ''}</span></div>`; return r; }

// ---- Shops (section 16) ----------------------------------------------------------------------------------
function openShop(shopId) {
  const sh = D.shop[shopId]; if (!sh) return;
  const gl = el('span', 'gild');
  panel('shop', sh.name, ['Buy', 'Sell'], (body, cur, redraw) => {
    gl.textContent = fmt(G.save.gild) + ' Gild';
    if (cur === 'Buy') {
      for (const r of sh.stock) {
        const it = D.item[r.item]; if (!it) continue; const row = el('div', 'shop-row');
        row.append(el('span', 'ic', iconFor(it)), el('span', 'nm', `<span class="${colCls(it)}">${esc(it.name)}</span><br><small style="color:var(--dim)">${typeof it.level === 'number' ? 'Lv ' + it.level + ' · ' : ''}${esc(I.itemLine(it, null) || kindName(it))}</small>`), el('span', 'pr', fmt(r.price)));
        const b = btn('Buy', 'primary', () => { const e = I.buy(shopId, r.item); if (e) { say(e); sfx('error'); } else { sfx('coin'); say(`Bought ${it.name}.`); G.saveSoon?.(); ui.refreshHud(); redraw(); } });
        if (G.save.gild < r.price) b.disabled = true; row.append(b); body.append(row);
      }
    } else {
      const s = G.save; let any = false;
      for (const inst of s.bag) {
        const it = I.itemOf(inst); if (!it || I.isEquipped(inst.uid) || !sellable(it)) continue; any = true;
        const row = el('div', 'shop-row'); row.append(el('span', 'ic', iconFor(it)), el('span', 'nm', `<span class="${colCls(it)}">${esc(it.name)}${inst.up ? ' +' + inst.up : ''}</span>`), el('span', 'pr', fmt(it.sell)));
        row.append(btn('Sell', '', () => { const e = I.sellInst(inst.uid); if (e) say(e); else { sfx('coin'); G.saveSoon?.(); ui.refreshHud(); redraw(); } })); body.append(row);
      }
      for (const [id, n] of Object.entries(s.stacks)) {
        const it = D.item[id]; if (!it || !sellable(it) || n <= 0) continue; any = true;
        const row = el('div', 'shop-row'); row.append(el('span', 'ic', iconFor(it)), el('span', 'nm', `<span class="${colCls(it)}">${esc(it.name)}</span> ×${n}`), el('span', 'pr', fmt(it.sell)));
        row.append(btn('Sell 1', '', () => { const e = I.sellStack(id, 1); if (e) say(e); else { sfx('coin'); G.saveSoon?.(); ui.refreshHud(); redraw(); } }));
        if (n > 1) row.append(btn('All', '', () => { I.sellStack(id, n); sfx('coin'); G.saveSoon?.(); ui.refreshHud(); redraw(); }));
        body.append(row);
      }
      if (!any) body.append(el('div', 'desc', 'Nothing you carry can be sold here. Equipped gear, relics, tomes, scrolls and mythics never sell.'));
    }
  }, { extra: gl });
}

// ---- The forge (section 10) --------------------------------------------------------------------------------------
let forgeSel = null, useScroll = true;
function openForge(where) {
  const grand = where === 'grand_forge' || where === 'crucible';
  const tabs = where === 'dismantle' ? ['Dismantle', 'Upgrade'] : grand ? ['Upgrade', 'Dismantle', 'Fusion', 'Catalysts'] : ['Upgrade', 'Dismantle', 'Craft'];
  panel('forge', grand ? 'The Grand Forge' : 'The Forge', tabs, (body, cur, redraw) => {
    const s = G.save;
    const gearList = s.bag.filter((b) => I.itemOf(b));
    if (cur === 'Upgrade') {
      const grid = el('div', 'grid');
      for (const inst of gearList) { const it = I.itemOf(inst); grid.append(cell(it, inst, { sel: forgeSel === inst.uid, onClick: () => { forgeSel = inst.uid; redraw(); } })); }
      body.append(grid);
      const inst = I.findInst(forgeSel); if (!inst) { body.append(el('div', 'desc', 'Pick a piece of gear. Each try uses one crystal of its rarity. +1 never fails.')); return; }
      const it = I.itemOf(inst); const tier = tierOf(it); const cap = capOf(it); const ch = I.nextChance(inst);
      const box = el('div', 'detail'); box.innerHTML = `<h3 class="${colCls(it)}">${iconFor(it)} ${esc(it.name)} +${inst.up || 0}</h3>`;
      const scene = el('div', 'forge-scene', '🔨' + iconFor(it)); box.append(scene);
      if (ch == null) box.append(el('div', 'odds', `At its cap (+${cap})`));
      else {
        box.append(el('div', 'odds', `${ch}% to reach +${(inst.up || 0) + 1}`));
        const cry = crystalFor(tier); box.innerHTML += `<div class="stat"><span>${TIER_NAME[tier]} Crystals</span><span>${I.count(cry)} (uses 1)</span></div><div class="stat"><span>Protection Scrolls</span><span>${I.count('scroll_protect')}</span></div>`;
        box.innerHTML += `<div class="desc">A fail drops it one level${useScroll && I.count('scroll_protect') ? ', unless the scroll saves it (the scroll burns only on a fail)' : ''}.</div>`;
        const row = el('div', 'row');
        row.append(btn(useScroll ? 'Scroll: on' : 'Scroll: off', 'chip' + (useScroll ? ' on' : ''), () => { useScroll = !useScroll; redraw(); }));
        const go = btn('Strike', 'primary', (b) => {
          if (I.count(cry) < 1) { say(`You need a ${TIER_NAME[tier]} Crystal.`); sfx('error'); return; }
          b.disabled = true; let n = 0;
          const strike = () => { n++; sfx('hammer', { pitch: 0.9 + n * 0.08 }); scene.classList.remove('spark'); void scene.offsetWidth; scene.classList.add('spark');
            if (n < 3) return setTimeout(strike, 380);
            const r = I.upgrade(inst.uid, useScroll); setTimeout(() => {
              if (r.err) say(r.err);
              else if (r.ok) { sfx('forge_ok'); say(`${it.name} is now +${r.level}.`); if (r.level >= 10) ui.feed(`Brannoc: "Now that is a blade that has been argued with."`, '#ffd9a8'); }
              else if (r.saved) { sfx('scroll_burn'); say(`Your Protection Scroll saved ${it.name}.`); }
              else { sfx('forge_fail'); scene.classList.add('crack'); say(`The upgrade failed. ${it.name} dropped to +${r.level}.`); }
              G.saveSoon?.(); ui.refreshHud(); setTimeout(redraw, 350);
            }, 200); };
          strike();
        });
        row.append(go); box.append(row);
      }
      body.append(box);
    } else if (cur === 'Dismantle') {
      body.append(el('div', 'desc', 'Any gear becomes one crystal of its rarity. Its upgrade level doesn\'t matter.'));
      for (const inst of gearList) {
        const it = I.itemOf(inst); if (it.kind === 'unique') continue; const row = el('div', 'shop-row'); const t = tierOf(it);
        row.append(el('span', 'ic', iconFor(it)), el('span', 'nm', `<span class="${colCls(it)}">${esc(it.name)}${inst.up ? ' +' + inst.up : ''}</span><br><small style="color:var(--dim)">→ 1 ${TIER_NAME[t]} Crystal</small>`));
        const b = btn(I.isEquipped(inst.uid) ? 'Equipped' : 'Dismantle', 'danger', () => { const r = I.dismantle(inst.uid); if (r.err) say(r.err); else { sfx('dismantle'); say(`You got 1 ${TIER_NAME[r.tier]} Crystal.`); G.saveSoon?.(); redraw(); } });
        if (I.isEquipped(inst.uid)) b.disabled = true; row.append(b); body.append(row);
      }
    } else {
      const list = cur === 'Fusion' ? D.recipes.filter((r) => r.id.startsWith('fuse_')) : cur === 'Catalysts' ? D.recipes.filter((r) => r.id.startsWith('cat_')) : I.recipesAt(where === 'grand_forge' ? 'grand_forge' : 'lanternfall').filter((r) => r.where === 'any_forge');
      if (cur === 'Fusion') body.append(el('div', 'desc', 'Five greys become a green. Five greens become a blue. Five blues and a catalyst become gold.'));
      for (const r of list) {
        const row = el('div', 'shop-row'); const out = Object.keys(r.out)[0]; const oi = D.item[out];
        const ins = Object.entries(r.in).map(([id, n]) => { const have = id === 'any_catalyst' ? Object.keys(G.save.stacks).filter((k) => k.startsWith('cat_')).reduce((a, k) => a + I.count(k), 0) : I.count(id); return `<span style="color:${have >= n ? 'var(--good)' : 'var(--dim)'}">${n}× ${esc(id === 'any_catalyst' ? 'any catalyst' : D.item[id]?.name || id)} (${have})</span>`; }).join(', ');
        row.append(el('span', 'ic', iconFor(oi)), el('span', 'nm', `<span class="${colCls(oi)}">${esc(oi.name)}</span><br><small>${ins}</small>`));
        const b = btn('Make', 'primary', () => { const e = I.craft(r); if (e) say(e); else { sfx('forge_ok'); say(`You made ${oi.name}.`); G.saveSoon?.(); redraw(); } }); if (!I.canCraft(r)) b.disabled = true; row.append(b); body.append(row);
      }
      if (!list.length) body.append(el('div', 'desc', 'Nothing to make here.'));
    }
  }, { tab: where === 'dismantle' ? 'Dismantle' : where === 'crucible' ? 'Fusion' : undefined });
}

// ---- The Spire Gate (travel) -------------------------------------------------------------------------------
function openSpire() {
  panel('spire', 'The Spire Gate', null, (body) => {
    const sp = el('div', 'spire'); const s = G.save;
    const stops = [{ id: 'lanternfall', name: 'Lanternfall', sub: 'the town at the foot', color: '#e2742c', open: true }];
    for (const f of D.floors.filter((x) => x.floor)) {
      if (f.id === 'anvilreach') stops.push({ id: 'anvilreach', name: 'Floor 6 · Anvilreach', sub: 'the second town', color: '#c8703a', open: s.unlocked.includes('f7') || s.unlocked.includes('anvilreach') });
      else stops.push({ id: f.id, name: `Floor ${f.floor} · ${f.name}`, sub: `Levels ${f.levels[0]}–${f.levels[1]}${s.beaten.includes(f.boss) ? ' · cleared' : ''}`, color: f.color, open: s.unlocked.includes(f.id) || G.admin.unlockAll });
    }
    stops.sort((a, b) => num(b.id) - num(a.id));
    for (const st of stops) {
      const b = el('button', st.open ? '' : 'locked'); b.innerHTML = `<span><i class="sw2" style="background:${st.color}"></i>${esc(st.name)}<br><small style="color:var(--dim)">${esc(st.sub)}</small></span><span>${st.open ? (G.area?.id === st.id ? 'You are here' : 'Travel') : '🔒'}</span>`;
      b.onclick = () => { if (!st.open) { sfx('error'); say('Beat the floor below to open this one.'); return; } if (G.area?.id === st.id) { ui.close(); return; } ui.close(); G.travel?.(st.id); };
      sp.append(b);
    }
    body.append(sp); requestAnimationFrame(() => (body.scrollTop = body.scrollHeight));
  });
}
const num = (id) => (id === 'lanternfall' ? 0 : id === 'anvilreach' ? 6 : D.floor[id]?.floor ?? 99);

// ---- Map (zones and you; no enemy markers) -----------------------------------------------------------------------
function openMap() {
  panel('map', G.area?.name || 'Map', null, (body) => {
    const box = el('div', 'mapbox'); const cv = el('canvas'); box.append(cv); body.append(box);
    const legend = el('div', 'desc', 'The arrow is you. The ring is the Spire Gate.'); body.append(legend);
    const draw = () => {
      if (!cv.isConnected) return; const A = G.area; const r = box.getBoundingClientRect(); const dpr = Math.min(2, devicePixelRatio || 1); cv.width = r.width * dpr; cv.height = r.height * dpr;
      const g = cv.getContext('2d'); g.scale(dpr, dpr); const W = r.width, Hh = r.height; const [sw, sh] = A.size || [100, 100]; const sc = Math.min(W / (sw + 30), Hh / (sh + 30));
      const X = (x) => W / 2 + x * sc, Z = (z) => Hh / 2 + z * sc;
      g.fillStyle = '#1d1813'; g.fillRect(0, 0, W, Hh);
      const col = A.color || '#e2742c';
      g.strokeStyle = 'rgba(200,180,150,0.55)'; g.lineCap = 'round';
      for (const c of A.corridors || []) { g.lineWidth = c.w * 2 * sc; g.beginPath(); g.moveTo(X(c.ax), Z(c.az)); g.lineTo(X(c.bx), Z(c.bz)); g.stroke(); }
      for (const z of A.zones || []) {
        const s = z.shape; g.fillStyle = z.kind === 'boss' ? 'rgba(200,60,40,0.45)' : z.kind === 'dungeon' ? 'rgba(140,120,100,0.5)' : z.kind === 'town' ? 'rgba(140,120,100,0.25)' : 'rgba(120,150,100,0.45)'; g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 1;
        g.beginPath();
        if (s.t === 'circle') g.arc(X(s.x), Z(s.z), s.r * sc, 0, Math.PI * 2);
        else if (s.t === 'ellipse') g.ellipse(X(s.x), Z(s.z), s.rx * sc, s.rz * sc, 0, 0, Math.PI * 2);
        else if (s.t === 'rect') g.rect(X(s.x0), Z(s.z0), (s.x1 - s.x0) * sc, (s.z1 - s.z0) * sc);
        else if (s.t === 'multi') for (const c of s.list) { g.moveTo(X(c.x) + c.r * sc, Z(c.z)); g.arc(X(c.x), Z(c.z), c.r * sc, 0, Math.PI * 2); }
        else if (s.t === 'seg') { g.rect(X(s.ax), Z(s.az) - 2, (s.bx - s.ax) * sc, 4); }
        g.fill(); g.stroke();
        const [cx, cz] = s.t === 'rect' ? [(s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2] : s.t === 'multi' ? [s.list[0].x, s.list[0].z] : s.t === 'seg' ? [(s.ax + s.bx) / 2, s.az] : [s.x, s.z];
        g.fillStyle = '#f3ece4'; g.font = '600 11px Trebuchet MS'; g.textAlign = 'center'; g.fillText(z.name, X(cx), Z(cz) + 4);
      }
      const gt = A.gate; if (gt) { g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); g.arc(X(gt.x), Z(gt.z), 6, 0, Math.PI * 2); g.stroke(); }
      const P = G.player; if (P) { g.save(); g.translate(X(P.pos.x), Z(P.pos.z)); g.rotate(-P.yaw + Math.PI); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -8); g.lineTo(5.5, 6); g.lineTo(0, 3); g.lineTo(-5.5, 6); g.closePath(); g.fill(); g.restore(); }
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  });
}

// ---- Menu and settings ------------------------------------------------------------------------------------------------
function openMenu() {
  panel('menu', 'Menu', null, (body) => {
    const c = el('div', 'menu-col'); c.style.margin = '0 auto';
    c.append(btn('Resume', 'primary', ui.close), btn('Bag', '', () => ui.open('bag')), btn('Gear', '', () => ui.open('bag', 'Gear')), btn('Skills', '', () => ui.open('bag', 'Skills')), btn('Map', '', () => ui.open('map')), btn('Settings', '', () => ui.open('settings')));
    if (G.area?.kind !== 'town') c.append(btn('Return to town', '', () => { ui.close(); G.travel?.(G.area?.floorNum >= 7 ? 'anvilreach' : 'lanternfall'); }));
    if (isCreator()) c.append(btn("The Creator's Forge", '', () => { ui.close(); G.openAdmin?.(); }));
    c.append(btn('Save and leave to the title', '', () => { ui.close(); G.toTitle?.(); }));
    body.append(c);
    body.append(el('div', 'desc', 'Saved on this device. Online play (accounts, parties, trading) opens when the Spire\'s server is set up.'));
  });
}
function openSettings() {
  panel('settings', 'Settings', null, (body) => {
    const S = G.settings; const row = (label, input) => { const r = el('div', 'row'); r.append(el('label', '', label), input); body.append(r); };
    const slider = (k, min, max, step, on) => { const i = el('input'); i.type = 'range'; i.min = min; i.max = max; i.step = step; i.value = S[k]; i.oninput = () => { S[k] = +i.value; on?.(+i.value); G.applySettings?.(); }; return i; };
    row('Music', slider('music', 0, 1, 0.05)); row('Sound', slider('sfx', 0, 1, 0.05)); row('Camera', slider('camSpeed', 0.3, 2.5, 0.05));
    const tog = (k, label) => btn(`${label}: ${S[k] ? 'on' : 'off'}`, 'chip' + (S[k] ? ' on' : ''), () => { S[k] = !S[k]; G.applySettings?.(); ui.redraw(); });
    row('Aim', tog('shiftLock', 'Shift-lock')); row('Motion', tog('reducedMotion', 'Reduced motion'));
    const gr = el('div', 'row'); for (const q of ['auto', 'low', 'medium', 'high']) gr.append(btn(q[0].toUpperCase() + q.slice(1), 'chip' + (S.graphics === q ? ' on' : ''), () => { S.graphics = q; G.applySettings?.(); ui.redraw(); })); row('Graphics', gr);
    const tc = el('div', 'row'); tc.append(btn(`Touch controls: ${In.touch ? 'on' : 'off'}`, 'chip' + (In.touch ? ' on' : ''), () => { G.setTouch?.(!In.touch); ui.redraw(); })); row('Controls', tc);
    body.append(el('div', 'desc', 'PC: WASD move, mouse look, left click attack, right click block, F roll, Space jump, Shift sprint, Q draw, Tab lock on, E use, 1–4 skills, I bag, M map, Esc menu. Phone: left stick, drag right side to look, tap an enemy to lock on.'));
  });
}

// ---- Stash (Tamsin and Brom share it) ---------------------------------------------------------------------------------
function openStash() {
  panel('stash', 'Your stash', ['Bag → stash', 'Stash → bag'], (body, cur, redraw) => {
    const s = G.save;
    if (cur === 'Bag → stash') {
      for (const inst of s.bag) { const it = I.itemOf(inst); if (!it || I.isEquipped(inst.uid) || it.kind === 'unique') continue; const r = el('div', 'shop-row'); r.append(el('span', 'ic', iconFor(it)), el('span', 'nm', `<span class="${colCls(it)}">${esc(it.name)}${inst.up ? ' +' + inst.up : ''}</span>`)); r.append(btn('Store', '', () => { I.removeInst(inst.uid); s.stash.push(inst); G.saveSoon?.(); redraw(); })); body.append(r); }
      for (const [id, n] of Object.entries(s.stacks)) { const it = D.item[id]; if (!it || n <= 0) continue; const r = el('div', 'shop-row'); r.append(el('span', 'ic', iconFor(it)), el('span', 'nm', `${esc(it.name)} ×${n}`)); r.append(btn('Store all', '', () => { I.take(id, n); s.stashStacks[id] = (s.stashStacks[id] || 0) + n; G.saveSoon?.(); redraw(); })); body.append(r); }
    } else {
      if (!s.stash.length && !Object.keys(s.stashStacks).length) body.append(el('div', 'desc', 'Empty. "I\'ve seen worse hoards."'));
      s.stash.forEach((inst, i) => { const it = I.itemOf(inst); if (!it) return; const r = el('div', 'shop-row'); r.append(el('span', 'ic', iconFor(it)), el('span', 'nm', `<span class="${colCls(it)}">${esc(it.name)}${inst.up ? ' +' + inst.up : ''}</span>`)); r.append(btn('Take', '', () => { s.stash.splice(i, 1); s.bag.push(inst); G.saveSoon?.(); redraw(); })); body.append(r); });
      for (const [id, n] of Object.entries(s.stashStacks)) { const it = D.item[id]; if (!it || n <= 0) continue; const r = el('div', 'shop-row'); r.append(el('span', 'ic', iconFor(it)), el('span', 'nm', `${esc(it.name)} ×${n}`)); r.append(btn('Take all', '', () => { delete s.stashStacks[id]; I.addItem(id, n); G.saveSoon?.(); redraw(); })); body.append(r); }
    }
  });
}

// ---- The Echo Hall (refight beaten bosses) -----------------------------------------------------------------------------
function openEcho() {
  panel('echo', 'The Echo Hall', null, (body) => {
    body.append(el('div', 'desc', 'Down here the kings fight again. Their echoes drop only materials and catalysts.'));
    const beaten = G.save.beaten || []; if (!beaten.length) body.append(el('div', 'desc', 'No king has fallen to you yet.'));
    for (const id of beaten) { const m = D.mob[id]; if (!m) continue; const r = el('div', 'shop-row'); r.append(el('span', 'nm', `<b>${esc(m.name)}</b><br><small style="color:var(--dim)">Floor ${m.floor} · Level ${m.level}</small>`)); r.append(btn('Face the echo', 'primary', () => { ui.close(); G.travel?.('echo', { boss: id }); })); body.append(r); }
  });
}
function openCarvings() {
  panel('carvings', 'Carvings in the Undercroft', null, (body) => {
    for (const t of ['Before the Spire had floors, before Lanternfall had lanterns, there was a blade.', 'It was bound to one bearer, and it became every sword its bearer found.', 'With it, the first climber carved the Spire: floor by floor, king by king.', 'At the top he made a promise. The blade would pass only to his line.', 'It passes still. Only one holds it now: the Creator.', 'The rest of us were given the Spire.']) body.append(el('p', 'desc', esc(t)));
    body.append(btn('Watch the tale again', '', () => { ui.close(); G.playTale?.(true); }));
  });
}

// ---- Talking (section 15.2) --------------------------------------------------------------------------------------------
ui.closeDialog = () => { if (dialogEl) dialogEl.style.display = 'none'; };
ui.dialogOpen = () => dialogEl?.style.display === 'block';
function pickLine(n) {
  const s = G.save; const best = Math.max(0, ...s.bag.map((b) => TORD[tierOf(I.itemOf(b))] || 0)); const maxUp = Math.max(0, ...s.bag.map((b) => b.up || 0));
  const lines = []; let special = null;
  for (const l of n.lines) {
    const m = /^\(([^)]*)\)\s*(.*)$/.exec(l); if (!m) { lines.push(l); continue; }
    const cond = m[1].toLowerCase(), text = m[2];
    if (cond.includes('+10') && maxUp >= 10) special = text;
    else if (cond.includes('rare or better') && best >= 2) special = special || text;
    else if (cond.includes('a legendary') && best >= 3) special = text;
    else if (cond === 'pip' || cond === 'she smiles') lines.push(cond === 'pip' ? 'Pip: ' + text : text.replace(/^/, '') + ' (she smiles)');
    else if (cond.startsWith('before phase')) lines.push(text);
    else if (cond.startsWith('after each boss')) { const last = [...(s.beaten || [])].reverse().map((b) => D.floors.find((f) => f.boss === b)).find(Boolean); if (last) special = `${last.name}: "${last.riddle}"`; }
  }
  // the second line of a pair like "Mythic crystals? Never heard of them. (she smiles)"
  return special && Math.random() < 0.7 ? special : pick(lines.length ? lines : n.lines);
}
ui.talk = (npcId, acts = {}) => {
  const n = D.npc[npcId]; if (!n) return; ui.close();
  dialogEl.style.display = 'block'; H.dialogWho.textContent = n.name + ' · ' + n.role; H.dialogWhat.textContent = pickLine(n); H.dialogActs.innerHTML = '';
  const A = (label, fn, cls) => H.dialogActs.append(btn(label, cls || '', () => { ui.closeDialog(); fn(); }));
  if (acts.shop) A('Shop', () => ui.open('shop', acts.shop), 'primary');
  if (acts.forge) A(acts.forge === 'grand_forge' ? 'Forge' : 'Upgrade', () => ui.open('forge', acts.forge), 'primary');
  if (acts.crucible) A('Fusion', () => ui.open('forge', 'crucible'), 'primary');
  if (acts.dismantle) A('Dismantle', () => ui.open('forge', 'dismantle'), 'primary');
  if (acts.stash) A('Stash', () => ui.open('stash'), 'primary');
  if (acts.party) A('Party board', () => say('Parties need the online server. Soon.'));
  if (acts.spire) A('The Spire Gate', () => ui.open('spire'), 'primary');
  if (acts.tale) A('Tell me the tale', () => G.playTale?.(true));
  if (acts.tutorial) A(G.save.tutorial >= 8 ? 'Train again' : 'Start training', () => G.tutorial?.start(), 'primary');
  if (acts.echo) A('The Echo Hall', () => ui.open('echo'), 'primary');
  if (acts.carvings) A('Read the walls', () => ui.open('carvings'));
  if (npcId === 'npc_gatewarden_oro') { const r = (G.save.beaten || []).map((b) => D.floors.find((f) => f.boss === b)).filter(Boolean); if (r.length) A('Riddles', () => ui.riddles(r)); }
  A('Bye', () => {});
  sfx('ui');
};
ui.riddles = (floors) => {
  panel('riddles', "Oro's riddles", null, (body) => { for (const f of floors) { const d = el('div', 'detail'); d.innerHTML = `<b>Floor ${f.floor} · ${esc(f.name)}</b><div class="desc">"${esc(f.riddle)}"</div>`; body.append(d); } });
};
ui.inscription = (text) => {
  ui.close(); dialogEl.style.display = 'block'; H.dialogWho.textContent = 'An inscription, worn by weather'; H.dialogWhat.innerHTML = `<i>"${esc(text)}"</i>`; H.dialogActs.innerHTML = '';
  H.dialogActs.append(btn('Step back', '', ui.closeDialog)); sfx('ui');
};
ui.say = (who, text, acts = []) => {
  dialogEl.style.display = 'block'; H.dialogWho.textContent = who; H.dialogWhat.textContent = text; H.dialogActs.innerHTML = '';
  for (const [label, fn] of acts) H.dialogActs.append(btn(label, '', () => { ui.closeDialog(); fn?.(); }));
  if (!acts.length) H.dialogActs.append(btn('OK', '', ui.closeDialog));
};
// A simple yes/no box used by the screens and the admin menu
ui.confirm = (text, yes, o = {}) => {
  panel('confirm', o.title || 'Are you sure?', null, (body) => {
    body.append(el('p', '', esc(text))); let input = null;
    if (o.typed) { input = el('input'); input.placeholder = `Type ${o.typed}`; body.append(input); }
    const r = el('div', 'row'); r.append(btn(o.yes || 'Yes', o.danger ? 'danger' : 'primary', () => { if (o.typed && input.value.trim() !== o.typed) { say(`Type ${o.typed} to confirm.`); return; } ui.close(); yes(input?.value); }), btn('Cancel', '', ui.close)); body.append(r);
  });
};
ui.ask = (title, fields, done) => {
  panel('ask', title, null, (body) => {
    const ins = fields.map((f) => { const r = el('div', 'row'); r.append(el('label', '', esc(f.label))); const i = el('input'); i.type = f.type || 'text'; i.placeholder = f.placeholder || ''; if (f.mode) i.inputMode = f.mode; r.append(i); body.append(r); return i; });
    if (fields[0]?.note) body.append(el('div', 'desc', esc(fields[0].note)));
    const go = () => { const v = ins.map((i) => i.value); ui.close(); done(v); };
    ins.forEach((i) => i.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); e.stopPropagation(); }));
    body.append(btn('OK', 'primary', go)); setTimeout(() => ins[0]?.focus(), 50);
  });
};
export { panel, btn, cell };

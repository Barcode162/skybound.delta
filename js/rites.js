// Appendix S: the mythic rites. This file is the only place they live in the game; no word of them reaches
// any menu, hint or help text. Players learn them from inscriptions, Oro's riddles and the smiths' gossip.
import { G } from './state.js';
import { D } from './data.js';
import { count, take, addItem, eqItem, itemOf } from './items.js';
import { sfx } from './audio.js';
import { ring, burst, glow, beam } from './fx.js';
import { ui } from './ui.js';
import * as THREE from 'three';

const has = (id, n = 1) => count(id) >= n;
const win = () => G.dayWindow?.();
const st = {};
function zoneIn(key) { const z = G.area?.zones?.find((q) => q.key === key); return z && z.sdf(G.player.pos.x, G.player.pos.z) < 0 ? z : null; }

export function awaken(floor) {
  const r = D.rites.rites.find((x) => x.floor === floor); if (!r) return false;
  if (!has(r.relic) && !G.admin.on) return false;
  const m = D.mythic[r.awakens]; if (!m) return false;
  take(r.relic, 1); addItem(m.id, 1); G.save.mythics[m.id] = true;
  const p = G.player.pos; for (let i = 0; i < 3; i++) setTimeout(() => ring(p, 0.5, 4 + i * 2, 0xe65cf0, 0.8), i * 200); glow(p, 4, 0xe65cf0, 2); burst(p.clone().setY(p.y + 1), 0xe65cf0, 40, 6, 4);
  sfx('mythic'); G.shake = 0.3;
  ui.feed(`${G.save.name} awakened ${m.name}!`, '#e65cf0'); ui.banner(m.name, 'awakened', '#f0a8f8');
  G.saveSoon?.(); return true;
}

// called by the world when an area is built
export function riteArea(area) {
  for (const k of Object.keys(st)) delete st[k];
  const c = area.ctx; if (!c) return;
  if (area.id === 'f2' && c.topTorch) {
    const t = c.topTorch;
    area.interact.push({ x: t.x, z: t.z, y: t.y, r: 2.6, label: 'The highest torch', act: () => {
      if (has('relic_emberleaf') && has('mat_wasp_stinger', 5) && win() === 'dusk') { t.mesh.userData.flame.material.color.setHex(0xf2b632); awaken(2); }
      else { sfx('lamp'); ui.toast('The white flame burns steady.'); }
    } });
  }
  if (area.id === 'f8' && c.nest) {
    const n = c.nest;
    area.interact.push({ x: n.x, z: n.z, y: n.y, r: 5, label: 'The griffin nest', act: () => {
      if (has('relic_bloomcrest') && st.highLift && G.time - st.highLift < 90) awaken(8);
      else ui.toast('Feathers, twigs and old shells.');
    } });
  }
}

export function riteEvent(name, d = {}) {
  const A = G.area; if (!A || !G.save) return;
  if (name === 'hurt') st.ringT = 0;
  if (name === 'roll') st.carry = false;
  if (name === 'weather' && d.kind === 'blizzard') st.blizzard = d.on;
  if (name === 'lift' && A.id === 'f8' && d.last && win() === 'dawn') st.highLift = G.time;
  if (name === 'bell' && A.id === 'f9' && d.order.join() === '2,1,0' && has('relic_cinderwrath')) awaken(9);
  if (name === 'lampOut') st.lampWalk = false;
  if (name === 'inHazard' && A.id === 'f7' && d.h?.owner?.id === 'b_sporegut' && d.h.owner.splitEvery && has('relic_murkcap')) { d.h.ritT = (d.h.ritT || 0) + d.dt; if (d.h.ritT >= 10 && !d.h.ritDone) { d.h.ritDone = true; awaken(7); } }
  if (name === 'quench') quench();
}

export function riteKill(mob) {
  if (mob.id === 'b_kyrr' && st.blizzard && has('relic_frostmantle')) awaken(3);
  if (mob.id === 'b_saberjaw' && has('relic_verdant_deep')) { const n = G.mobs.filter((m) => m.id === 'm_lion_guard' && !m.dead && m.zoneId === mob.zoneId).length; if (n >= 4) awaken(4); }
}

export function riteTick(dt) {
  const A = G.area, P = G.player; if (!A || !P || P.dead || A.kind !== 'floor') return;
  const w = win();
  if (A.id === 'f1') {
    const z = zoneIn('fang_isle'); const okay = z && w === 'dawn' && has('relic_greenhollow') && has('mat_fangmaw_pelt');
    if (okay) { st.ringT = (st.ringT || 0) + dt; if (st.ringT >= 30 && !st.done1) { st.done1 = true; awaken(1); } } else st.ringT = 0;
  }
  if (A.id === 'f5') {
    if (w !== 'noon' || !has('relic_sunscar')) st.carry = false;
    else if (zoneIn('stingers_den')) st.carry = true;
    else if (st.carry && zoneIn('oasis_valley')) { st.carry = false; awaken(5); }
  }
  if (A.id === 'f10') {
    if (w !== 'midnight' || !has('relic_duskveil')) st.lampWalk = false;
    else if (zoneIn('the_long_stair') && P.pos.y < 3 && st.lampWalk == null) st.lampWalk = true;
    if (st.lampWalk && zoneIn('hall_of_the_bellwarden')) { st.lampWalk = null; awaken(10); }
    if (st.lampWalk === false && !zoneIn('the_long_stair')) st.lampWalk = null;
  }
}

// The mythic crystal: the only way to make one
function quench() {
  const w = eqItem('weapon'); const awake = w && itemOf(w)?.kind === 'mythic';
  if (win() === 'midnight' && awake && has('crystal_legendary')) {
    take('crystal_legendary', 1); addItem('crystal_mythic', 1); sfx('mythic'); const p = new THREE.Vector3(-50, 0.7, 4); burst(p, 0xe65cf0, 30, 3, 4); glow(p, 2.5, 0xe65cf0, 1.5);
    ui.toast('The water hisses. Something new glows at the bottom of the pool.'); G.saveSoon?.();
  } else { sfx('splash'); ui.toast('Cold, still water. Smiths quench their steel here.'); }
}
void beam;

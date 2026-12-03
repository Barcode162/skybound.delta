// Enemies (sections 5.6, 12.4, 13): minds that chase where you were, readable wind-ups, leashing,
// every attack type, bosses with move-sets and half-health changes, projectiles and ground hazards.
import * as THREE from 'three';
import { G } from './state.js';
import { D, tierOf, TIER_COLOR, TIER_NAME } from './data.js';
import { makeMob } from './models.js';
import { moveBody } from './physics.js';
import { sfx, stingThenResume, playMusic } from './audio.js';
import { dmgNumber, burst, ring, telegraph, glow, beam } from './fx.js';
import { rollTable, gildRoll, grantExp, addItem } from './items.js';
import { clamp, lerp, angDiff, approachAngle, rand, TAU, pick, has } from './util.js';
import { ui } from './ui.js';

const _v = new THREE.Vector3();
const FWD = (yaw) => ({ x: Math.sin(yaw), z: Math.cos(yaw) });

// ---- how an attack plays, from its name and the mob's type ------------------------------------------
function attackShape(type, a) {
  const n = (a.name || a.id || '').toLowerCase(), t = (a.text || '').toLowerCase();
  const s = { ...a, reach: a.reach_m ?? 3, arc: a.arc_deg ?? 90, windup: a.windup_s ?? 0.8, active: a.active_s ?? 0.3, recover: a.recover_s ?? 0.9, dmgX: a.damage_x ?? 1, weight: a.weight ?? 1 };
  const m = (re) => re.test(n) || re.test(t);
  if (m(/howl|alarm|mend|rise again|shield wall|spore shield|roar$|^roar|mirror|blink|snuff/)) s.shape = 'util';
  else if (m(/tongue pull|drag|surge|root grab/)) s.shape = 'pull';
  else if (m(/charge|dash|gore|lunge|shell roll|rolling/)) s.shape = 'charge';
  else if (m(/leap|pounce|dive|burrow bite/)) s.shape = 'leap';
  else if (type === 'ranged' || type === 'caster' || m(/bolt|spit|throw|dart|note|dirge/)) s.shape = 'shot';
  else if (m(/flop|pound|pop|stomp|burst/) || s.arc >= 300) s.shape = 'ring';
  else s.shape = 'melee';
  if (m(/burning trail/)) s.trail = true;
  if (m(/root grab/)) s.snare = true;
  if (m(/blinding dust/)) s.blind = true;
  if (m(/wing buffet|buffet/)) s.knock = 3;
  return s;
}
// Boss and mini-boss moves, read from their written descriptions (section 13)
function bossMove(def, a, idx) {
  const t = (a.text || '').toLowerCase(), n = a.id; const sz = def.kind === 'boss' ? 1.6 : 1.25;
  const num = (re, d) => { const m = re.exec(t); return m ? parseFloat(m[1]) : d; };
  const mv = { id: n, name: a.name, windup: Math.min(a.windup_s && a.windup_s < 3 ? a.windup_s : num(/([\d.]+) s(?: wind-up)?(?!\w)/, 0.9), 1.6), dmgX: a.damage_x ?? 1, recover: 1.0, active: 0.35, weight: 1, cd: 0 };
  if (mv.windup > 2) mv.windup = 0.9;
  if (a.phase) {
    mv.phase = true;
    if (/(\d+) (?:\w+ )*?(wolves|knights|wasps|lancers|choristers|guards|sporelings)/.test(t) || /joins?|join/.test(t)) mv.summon = summonFromText(def, t);
    if (/split/.test(t)) { mv.summonEvery = 20; mv.summon = { id: 'm_sporeling', n: 4 }; }
    if (/blizzard|sandstorm/.test(t)) { mv.weather = /blizzard/.test(t) ? 'blizzard' : 'sandstorm'; }
    if (/blizzard/.test(t)) { mv.repeat = 60; mv.dur = 20; }
    if (/\+20%/.test(t)) mv.buffGuards = 1.2;
    if (/front hits deal only 20%/.test(t)) mv.barkArmor = true;
    if (/only the lamps/.test(t)) mv.darkness = true;
    if (/at 10% health/.test(t)) { mv.at = 0.1; mv.shape = 'expand'; mv.r = 30; mv.windup = 1.6; mv.dmgX = 1.5; }
    return mv;
  }
  if (/calls (\w+) (\w+)/.test(t)) { const w = /calls (\w+) ([\w ]+?),/.exec(t); mv.shape = 'summon'; mv.summon = summonFromText(def, t); mv.cd = num(/every ([\d.]+) s/, 30); mv.windup = 0.8; mv.dmgX = 0; return mv; }
  if (/hits from the front take/.test(t)) { mv.passive = 'thorns'; return mv; }
  if (/grabs and swallows/.test(t)) { mv.shape = 'grab'; mv.r = 3 * sz; mv.arc = 70; mv.windup = 1.0; return mv; }
  if (/expanding ring/.test(t)) { mv.shape = 'expand'; mv.r = 18; return mv; }
  if (/slow orbs/.test(t)) { mv.shape = 'homing'; mv.windup = 1.0; return mv; }
  if (/blocks your skills/.test(t)) { mv.shape = 'ring'; mv.r = 7 * sz; mv.silence = 2; return mv; }
  if (/five darts|five spears|arc of five/.test(t)) { mv.shape = 'fan'; mv.count = 5; return mv; }
  if (/cone/.test(t) || /knocks you back/.test(t)) { mv.shape = 'cone'; mv.r = 8 * sz * 0.7; mv.arc = 70; if (/knock/.test(t)) mv.knock = 6; if (/breath|fire/.test(t)) mv.fire = true; return mv; }
  if (/pool|cloud|zones|burning zones/.test(t)) { mv.shape = 'zones'; mv.count = /zones/.test(t) ? 4 : 1; mv.slow = num(/slows by (\d+)%/, 0) / 100; mv.dur = num(/for ([\d.]+) s/, 6); mv.fire = /burning/.test(t); mv.windup = Math.min(mv.windup, 1.2); return mv; }
  if (/thrown tree/.test(t)) { mv.shape = 'throw'; mv.r = 4; return mv; }
  if (/under you|resurfaces/.test(t)) { mv.shape = 'under'; mv.r = 3.5; return mv; }
  if (/huge circle/.test(t)) { mv.shape = 'under'; mv.r = 7; return mv; }
  if (/leap|from the sky|from hiding|pounce/.test(t) || /pounce|dive|leap/.test(n)) { mv.shape = 'leap'; mv.r = 3.2 * sz * 0.8; mv.range = num(/leap of (\d+)/, 10); if (/burning crater/.test(t)) mv.crater = true; return mv; }
  if (/lines/.test(t)) { mv.shape = 'line'; mv.lines = 3; mv.l = 16; mv.w = 2.4; return mv; }
  if (/line|beam|charge/.test(t) || /charge|beam/.test(n)) { mv.shape = 'line'; mv.l = /long line/.test(t) ? 18 : 14; mv.w = /beam/.test(t) ? 2.2 : 3; mv.charge = /charge|rolling/.test(t) || /charge/.test(n); return mv; }
  if (/ring/.test(t)) { mv.shape = 'ring'; mv.r = (/big ring/.test(t) ? 9 : 6.5) * sz * 0.8; if (/freezes/.test(t)) mv.freeze = 1; if (/knockback|roar/.test(n)) mv.knock = 6; return mv; }
  if (/combo|three|two snaps|claws/.test(t)) { mv.shape = 'combo'; mv.hits = /two/.test(t) ? 2 : 3; mv.r = 3.2 * sz; mv.arc = 120; return mv; }
  if (/(\d+)° arc|wide sweep/.test(t)) { mv.shape = 'sector'; mv.arc = num(/(\d+)° arc/, 200); mv.r = 4.2 * sz; return mv; }
  if (/stuns/.test(t)) { mv.shape = 'sector'; mv.arc = 60; mv.r = num(/([\d.]+) m/, 2.5) * sz * 0.8; mv.stun = num(/stuns ([\d.]+) s/, 0.5); return mv; }
  if (/% health a second/.test(t)) { mv.shape = 'sector'; mv.arc = 70; mv.r = 4 * sz; mv.dot = { pct: num(/(\d+)% health/, 3) / 100, t: num(/for (\d+) s/, 4) }; return mv; }
  mv.shape = 'sector'; mv.arc = 110; mv.r = 3.5 * sz; return mv;
}
function summonFromText(def, t) {
  const names = { wolves: 'm_glade_wolf', knights: 'm_barrow_knight', wasps: 'm_amber_wasp', lancers: 'm_centaur_lancer', choristers: 'm_fallen_chorister', guards: 'm_lion_guard', sporelings: 'm_sporeling' };
  const words = { one: 1, a: 1, two: 2, three: 3, four: 4, fourth: 1 };
  if (t.includes('a fourth joins')) return { id: names.knights, n: 1 };
  for (const [w, id] of Object.entries(names)) if (t.includes(w)) { const m = new RegExp('(\\d+|one|two|three|four|a|fourth) [\\w ]*?' + w).exec(t); return { id, n: m ? (+m[1] || words[m[1]] || 1) : 2 }; }
  if (t.includes('fourth')) return { id: 'm_barrow_knight', n: 1 };
  return null;
}

let mobN = 0;
export class Mob {
  constructor(def, x, z, o = {}) {
    this.def = def; this.id = def.id; this.kind = def.kind; this.name = def.name; this.level = def.level; this.n = mobN++;
    const md = makeMob(def); this.m = md; this.root = md.root; this.j = md.j; this.height = md.height; this.radius = md.radius; this.hover = md.hover || 0; this.size = md.size;
    this.mat = md.material; this.root.position.set(x, 0, z); this.pos = this.root.position;
    this.body = { pos: this.pos, vy: 0, r: Math.min(1.6, this.radius * 0.8), h: this.height, onGround: false, big: this.radius > 1.0 || def.mind?.type === 'tank' };
    this.maxHp = Math.round(def.hp * (o.hpMul || 1)); this.hp = this.maxHp;
    this.mind = def.mind; this.type = def.mind?.type || 'mob';
    this.home = { x, z }; this.spawn = o.spawn; this.group = o.group; this.echo = o.echo; this.guardOf = o.guardOf; this.summoned = o.summoned;
    this.state = 'idle'; this.st = 0; this.wanderT = rand(1, 4); this.yaw = rand(0, TAU); this.lastReach = 0; this.hitsTaken = 0; this.shellT = 0;
    this.speedMul = 1; this.dmgMul = o.dmgMul || 1; this.cds = {}; this.flash = 0; this.dead = false; this.deathT = 0; this.walk = rand(0, 10);
    this.hidden = this.type === 'ambush' && !o.awake; this.contributed = false; this.dots = [];
    if (this.kind === 'mob') this.attacks = (this.mind.attacks || []).map((a) => attackShape(this.type, a));
    else {
      this.moves = this.mind.attacks.map((a, i) => bossMove(def, a, i));
      this.attacks = this.moves.filter((m) => !m.phase && !m.passive);
      this.phases = this.moves.filter((m) => m.phase);
      this.passives = this.moves.filter((m) => m.passive).map((m) => m.passive);
      this.notice = 20;
    }
    if (this.hidden) this.root.visible = false;
    G.scene.add(this.root);
    const y = G.area.W.floorAt(x, z, 50); this.pos.y = y;
  }
  get notice() { return this._notice ?? this.mind.notice_m ?? 14; }
  set notice(v) { this._notice = v; }

  update(dt) {
    if (this.dormant) return;
    if (this.hitstop > 0) { this.hitstop -= dt; return; }
    if (this.flash > 0) { this.flash -= dt; this.mat.emissive.setScalar(this.flash > 0 ? 0.55 : 0); }
    if (this.dead) { this.deathT += dt; const k = Math.min(1, this.deathT / 0.7); this.root.rotation.z = k * 1.4; this.pos.y -= dt * (this.deathT > 0.8 ? 1.5 : 0); if (this.deathT > 2.2) { this.root.visible = false; } return; }
    for (const d of this.dots) { d.t -= dt; d.acc += dt; if (d.acc >= 1) { d.acc -= 1; this.hurt(d.per, { dot: true }); } } this.dots = this.dots.filter((d) => d.t > 0);
    if (this.frozen > 0) { this.frozen -= dt; if (this.frozen <= 0) this.unfreeze(); return; }
    if (this.slow) { this.slow.t -= dt; if (this.slow.t <= 0) this.slow = null; }
    if (this.stagger > 0) { this.stagger -= dt; this.animate(dt, 0); this.physics(0, 0, dt); return; }
    const P = G.player; const pp = P.pos;
    const dx = pp.x - this.pos.x, dz = pp.z - this.pos.z; const d = Math.hypot(dx, dz);
    const canSee = !P.dead && !G.admin.unseen && G.admin.aggro !== 'ignore' && Math.abs(pp.y - this.pos.y) < 12;
    if (G.admin.freeze) { this.animate(dt, 0); return; }
    this.st += dt;
    let mv = 0, myaw = this.yaw;
    const speed = (this.mind.speed_mps || 5) * this.speedMul * (this.slow ? 1 - this.slow.amt : 1);
    switch (this.state) {
      case 'idle': {
        if (this.hidden) { if (canSee && d < this.notice) this.reveal(); break; }
        this.wanderT -= dt;
        if (this.wanderT <= 0) { this.wanderT = rand(3, 7); const a = rand(0, TAU), r = rand(0, 6); this.wander = { x: this.home.x + Math.cos(a) * r, z: this.home.z + Math.sin(a) * r }; }
        if (this.wander) { const wx = this.wander.x - this.pos.x, wz = this.wander.z - this.pos.z; if (Math.hypot(wx, wz) > 0.6) { myaw = Math.atan2(wx, wz); mv = speed * 0.25; } else this.wander = null; }
        if (canSee && (d < this.notice || G.admin.aggro === 'all') && this.kind !== 'guardIdle') this.aggro();
        break;
      }
      case 'notice': if (this.st > 0.35) this.go('chase'); myaw = Math.atan2(dx, dz); break;
      case 'chase': {
        if (!canSee) { this.go('leash'); break; }
        const tgt = P.pastPos(this.mind.chase_delay_s ?? 0.4);
        const tx = tgt.x - this.pos.x, tz = tgt.z - this.pos.z, td = Math.hypot(tx, tz);
        myaw = Math.atan2(tx, tz);
        const atk = this.pickAttack(td, d);
        if (atk) { this.startWindup(atk, tgt); break; }
        const stop = this.kind === 'mob' ? (this.attacks[0]?.reach ?? 2) * 0.6 : 2.2 * this.size;
        if (td > stop) mv = speed;
        if (d < (this.attacks[0]?.reach ?? 2) + this.radius + 1) this.lastReach = G.time;
        const leash = this.mind.leash_m ?? 35, give = this.mind.give_up_s ?? 8;
        if (Math.hypot(this.pos.x - this.home.x, this.pos.z - this.home.z) > leash || G.time - this.lastReach > give) this.go('leash');
        break;
      }
      case 'windup': {
        myaw = this.yaw; // committed when the wind-up started (5.6)
        const a = this.atk; if (a.track && this.st < a.windup * 0.6) { myaw = approachAngle(this.yaw, Math.atan2(dx, dz), 2 * dt); }
        if (this.st >= a.windup) this.strike();
        break;
      }
      case 'strike': this.strikeUpdate(dt); myaw = this.yaw; if (this.atk?.moveV) mv = this.atk.moveV; break;
      case 'recover': if (this.st >= (this.atk?.recover ?? 0.8)) this.go(this.leashing ? 'leash' : 'chase'); break;
      case 'leash': {
        const hx = this.home.x - this.pos.x, hz = this.home.z - this.pos.z, hd = Math.hypot(hx, hz);
        myaw = Math.atan2(hx, hz); mv = speed;
        if (hd < 1.5 || this.st > 15) { this.hp = this.maxHp; this.contributed = false; this.go('idle'); if (this.kind !== 'mob') this.resetBoss(); if (this.type === 'ambush') this.hide(); }
        break;
      }
    }
    if (this.kind !== 'mob' && this.state !== 'leash' && this.state !== 'idle') this.bossTick(dt);
    if (this.state !== 'windup' && this.state !== 'strike') this.yaw = approachAngle(this.yaw, myaw, 7 * dt);
    else this.yaw = myaw;
    this.root.rotation.y = this.yaw;
    this.physics(Math.sin(this.yaw) * mv * dt, Math.cos(this.yaw) * mv * dt, dt);
    this.animate(dt, mv);
  }
  physics(dx, dz, dt) {
    if (this.hover) { // flyers
      this.pos.x += dx; this.pos.z += dz; G.area.W.resolve(this.pos, this.body.r, this.height, 0.6, this.body.big);
      const g = G.area.W.floorAt(this.pos.x, this.pos.z, this.pos.y + 2, 3);
      const want = g + (this.state === 'strike' ? 0.2 : this.state === 'windup' ? this.hover * 0.6 : 0) - (this.state === 'strike' ? this.hover * 0.8 : 0);
      this.pos.y = lerp(this.pos.y, Math.max(g - this.hover + 0.4, want), 1 - Math.exp(-6 * dt));
      return;
    }
    moveBody(G.area.W, this.body, dx, dz, dt, {});
    if (this.pos.y < -18) { this.pos.set(this.home.x, G.area.W.floorAt(this.home.x, this.home.z, 60), this.home.z); this.body.vy = 0; this.go('leash'); }
    if (this.body.inWater && this.type !== 'ambush') this.pos.y = Math.max(this.pos.y, G.area.W.waterY - this.height * 0.5);
  }
  go(s) { this.state = s; this.st = 0; this.leashing = s === 'leash'; if (s === 'leash') this.tele?.forEach((t) => (t.done = true)); }
  aggro(fromPack) {
    if (this.state !== 'idle' || this.dead) return;
    this.go('notice'); this.lastReach = G.time; sfx('notice', { pitch: this.kind === 'mob' ? 1 : 0.6 });
    if (this.kind !== 'mob') { G.bossNotice?.(this); }
    if (this.group && !fromPack) for (const m of G.mobs) if (m !== this && m.group === this.group) m.aggro(true);
    if (this.guardOf || this.guards) { const boss = this.guardOf || this; for (const m of G.mobs) if ((m.guardOf === boss || m === boss) && m !== this) m.aggro(true); }
  }
  reveal() { this.hidden = false; this.root.visible = true; burst(this.pos.clone().setY(this.pos.y + 0.5), 0x6a8a9a, 14, 3); this.aggro(); this.st = 0.3; }
  hide() { this.hidden = true; this.root.visible = false; }
  pickAttack(td, d) {
    const list = this.attacks; if (!list.length) return null;
    if (this.kind === 'mob') {
      // A second attack, where one exists, is picked one time in three (13.0)
      const ready = list.filter((a) => !(this.cds[a.id] > G.time));
      const a = ready.length > 1 && Math.random() < 1 / 3 ? ready[1] : ready[0]; if (!a) return null;
      const range = a.shape === 'shot' ? a.reach : a.shape === 'leap' ? Math.max(5, a.reach) : a.shape === 'charge' ? a.reach + 3 : a.shape === 'util' ? 12 : a.reach + this.radius * 0.6;
      if (a.shape === 'util') { if (!(this.cds[a.id] > G.time) && d < 12) { this.cds[a.id] = G.time + 12; return a; } return td <= list[0].reach + this.radius * 0.6 && list[0].shape !== 'util' ? list[0] : null; }
      if (td <= range * 0.92) return this.tune(a);
      return null;
    }
    const ready = this.attacks.filter((m) => !(this.cds[m.id] > G.time) && !(m.at));
    if (!ready.length) return null;
    const gap = this.lastAtkEnd ? G.time - this.lastAtkEnd : 9;
    if (gap < (this.phase2 ? 0.5 : 0.9)) return null;
    const ranged = ready.filter((m) => ['line', 'fan', 'zones', 'throw', 'under', 'leap', 'homing', 'expand', 'summon'].includes(m.shape));
    const melee = ready.filter((m) => !ranged.includes(m));
    if (td < 4 * this.size && melee.length) return this.tuneBoss(pick(melee));
    if (ranged.length && (td > 6 || Math.random() < 0.02)) return this.tuneBoss(pick(ranged));
    if (td < 5 * this.size && ready.length) return this.tuneBoss(pick(ready));
    return null;
  }
  tune(a) { return { ...a, windup: a.windup * (a === this.attacks[1] ? 1 : 1) }; }
  tuneBoss(m) { return { ...m, reach: m.r, recover: this.phase2 ? 0.7 : 1.0 }; }
  startWindup(a, tgt) {
    this.atk = a; this.go('windup');
    this.yaw = Math.atan2(tgt.x - this.pos.x, tgt.z - this.pos.z);
    this.aim = { x: tgt.x, z: tgt.z, y: tgt.y ?? this.pos.y };
    this.tele = [];
    const y = this.pos.y; const f = FWD(this.yaw);
    const T = (s) => this.tele.push(telegraph({ ...s, y: s.y ?? (s.type === 'circle' ? G.area.W.floorAt(s.x, s.z, y + 3) : y) }, a.windup));
    const sh = a.shape;
    if (sh === 'melee' || sh === 'sector' || sh === 'cone' || sh === 'grab' || sh === 'combo' || sh === 'pull') T({ type: 'sector', x: this.pos.x, z: this.pos.z, yaw: this.yaw, r: (a.reach ?? a.r) + this.radius * 0.6, arc: (a.arc || 90) * Math.PI / 180 });
    else if (sh === 'ring') T({ type: 'circle', x: this.pos.x, z: this.pos.z, r: (a.r || a.reach || 3) + this.radius * 0.5 });
    else if (sh === 'charge' || sh === 'line') { const l = a.l || (a.reach + 3) * 1.6; const w = a.w || Math.max(1.4, this.radius * 1.6); if (a.lines) for (let i = -1; i <= 1; i++) T({ type: 'rect', x: this.pos.x, z: this.pos.z, yaw: this.yaw + i * 0.5, l, w }); else T({ type: 'rect', x: this.pos.x, z: this.pos.z, yaw: this.yaw, l, w }); this.atk.l = l; this.atk.w = w; }
    else if (sh === 'leap') { const r = a.r || 2.4; let lx = tgt.x, lz = tgt.z; const dd = Math.hypot(lx - this.pos.x, lz - this.pos.z); const max = a.range || 9; if (dd > max) { lx = this.pos.x + (lx - this.pos.x) * max / dd; lz = this.pos.z + (lz - this.pos.z) * max / dd; } this.aim.x = lx; this.aim.z = lz; T({ type: 'circle', x: lx, z: lz, r }); }
    else if (sh === 'under' || sh === 'throw') { const p = G.player.pos; this.aim = { x: p.x, z: p.z, y: p.y }; T({ type: 'circle', x: p.x, z: p.z, r: a.r || 3.5 }); }
    else if (sh === 'zones') { this.zoneAt = []; const p = G.player.pos; for (let i = 0; i < (a.count || 1); i++) { const z = i === 0 ? { x: p.x, z: p.z } : { x: p.x + rand(-7, 7), z: p.z + rand(-7, 7) }; this.zoneAt.push(z); T({ type: 'circle', x: z.x, z: z.z, r: 3.2 }); } }
    else if (sh === 'fan') for (let i = 0; i < (a.count || 5); i++) T({ type: 'rect', x: this.pos.x, z: this.pos.z, yaw: this.yaw + (i - 2) * 0.22, l: 16, w: 0.8 });
    else if (sh === 'expand') T({ type: 'circle', x: this.pos.x, z: this.pos.z, r: 3 });
    else if (sh === 'shot') T({ type: 'rect', x: this.pos.x, z: this.pos.z, yaw: this.yaw, l: Math.min(a.reach, Math.hypot(tgt.x - this.pos.x, tgt.z - this.pos.z) + 2), w: 0.7 });
    // the wind-up sound and a glint are part of every telegraph (20)
    sfx('windup', { d: a.windup, f: this.kind === 'mob' ? 300 : 160, pitch: 1 / Math.max(0.6, this.size * 0.6) });
    if (this.kind !== 'mob' || a.windup > 0.55) setTimeout(() => sfx('glint'), Math.max(0, a.windup * 600));
  }
  strike() {
    const a = this.atk; this.go('strike'); this.tele?.forEach((t) => (t.done = true)); this.struck = false; this.atk.moveV = 0; this.comboN = 0;
    const p = G.player; const dmg = this.def.damage * (a.dmgX || 1) * this.dmgMul;
    const f = FWD(this.yaw);
    switch (a.shape) {
      case 'melee': case 'sector': case 'pull': case 'grab': this.hitArc(a.reach ?? a.r, a.arc, dmg, a); if (a.shape === 'pull' && this.lastHit) { G.player.knock = { yaw: Math.atan2(this.pos.x - p.pos.x, this.pos.z - p.pos.z), v: 3, t: 0.3 }; } sfx('impact', { vol: 0.5 }); break;
      case 'cone': this.hitArc(a.r, a.arc, dmg, a); burstCone(this, a.r, a.fire ? 0xff7020 : 0xe8e8e8); break;
      case 'combo': this.hitArc(a.r, a.arc, dmg, a); this.comboN = 1; break;
      case 'ring': { const r = (a.r || a.reach || 3) + this.radius * 0.5; ring(this.pos, 0.5, r, a.freeze ? 0xbfe3f5 : 0xffd27a, 0.35); if (this.distToPlayer() < r) this.hitPlayer(dmg, a); sfx('boom', { vol: 0.6 }); G.shake = Math.max(G.shake, 0.12); break; }
      case 'charge': this.atk.moveV = (a.l || 6) / Math.max(0.2, a.active || 0.35); this.chargeHit = false; break;
      case 'line': if (a.charge) { this.atk.moveV = a.l / 0.55; this.chargeHit = false; this.atk.active = 0.55; } else { this.hitLines(a, dmg); } break;
      case 'leap': this.leapFrom = { x: this.pos.x, z: this.pos.z }; this.atk.active = 0.45; break;
      case 'under': case 'throw': { const r = a.r || 3.5; ring({ x: this.aim.x, y: G.area.W.floorAt(this.aim.x, this.aim.z, this.pos.y + 5), z: this.aim.z }, 0.5, r, 0xffa060, 0.4); burst(new THREE.Vector3(this.aim.x, this.pos.y + 0.5, this.aim.z), 0x9a7a5a, 16, 5, 4); if (Math.hypot(p.pos.x - this.aim.x, p.pos.z - this.aim.z) < r) this.hitPlayer(dmg, a); sfx('boom', { vol: 0.5 }); break; }
      case 'zones': for (const z of this.zoneAt || []) spawnHazard({ x: z.x, z: z.z, r: 3.2, t: a.dur || 6, dps: dmg * 0.35, slow: a.slow, color: a.fire ? 0xff5a1a : a.slow ? 0xe8a83a : 0x8ad04a, owner: this }); break;
      case 'fan': for (let i = 0; i < (a.count || 5); i++) { const yy = this.yaw + (i - 2) * 0.22; shoot(this, yy, 18, dmg, { color: 0xe8c070 }); } sfx('projectile'); break;
      case 'shot': shoot(this, Math.atan2(this.aim.x - this.pos.x, this.aim.z - this.pos.z), 16, dmg, { color: this.type === 'caster' ? 0x9ad8ff : 0xc8a070, slow: a.snare ? 0.4 : 0 }); sfx('projectile'); break;
      case 'homing': for (let i = 0; i < 3; i++) shoot(this, this.yaw + (i - 1) * 0.6, 4.5, dmg, { color: 0xc8e8ff, homing: true, life: 6 }); break;
      case 'expand': expandingRing(this, a.r || 18, dmg, a); break;
      case 'summon': if (a.summon) this.summon(a.summon.id, a.summon.n); if (a.cd) this.cds[a.id] = G.time + a.cd; sfx('roar'); break;
      case 'util': this.util(a); break;
    }
    if (a.trail) spawnHazard({ x: this.pos.x, z: this.pos.z, r: 2, t: 4, dps: dmg * 0.3, color: 0xff5a1a, owner: this });
    if (this.kind !== 'mob' && a.cd == null) this.cds[a.id] = G.time + 1.5 + Math.random() * 2;
  }
  strikeUpdate(dt) {
    const a = this.atk; const dmg = this.def.damage * (a.dmgX || 1) * this.dmgMul;
    if ((a.shape === 'charge' || (a.shape === 'line' && a.charge)) && !this.chargeHit) {
      if (this.distToPlayer() < this.radius + 1.0 && Math.abs(angDiff(this.yaw, Math.atan2(G.player.pos.x - this.pos.x, G.player.pos.z - this.pos.z))) < 1.3) { this.chargeHit = true; this.hitPlayer(dmg, a); this.atk.moveV *= 0.3; }
    }
    if (a.shape === 'leap' && this.leapFrom) {
      const k = clamp(this.st / a.active, 0, 1);
      this.pos.x = lerp(this.leapFrom.x, this.aim.x, k); this.pos.z = lerp(this.leapFrom.z, this.aim.z, k);
      const g = G.area.W.floorAt(this.pos.x, this.pos.z, this.pos.y + 6); this.pos.y = g + Math.sin(k * Math.PI) * 3;
      if (k >= 1) { this.leapFrom = null; const r = a.r || 2.4; ring(this.pos, 0.5, r, 0xffd27a, 0.35); sfx('impact'); if (this.distToPlayer() < r + 0.4) this.hitPlayer(dmg, a); if (a.crater) spawnHazard({ x: this.pos.x, z: this.pos.z, r: 3, t: 6, dps: dmg * 0.3, color: 0xff5a1a, owner: this }); }
    }
    if (a.shape === 'combo' && this.comboN < (a.hits || 3) && this.st > this.comboN * 0.35) { this.comboN++; this.struck = false; this.hitArc(a.r, a.arc, dmg, a); sfx('swing_heavy'); }
    const active = a.shape === 'combo' ? (a.hits || 3) * 0.35 : (a.active || 0.3);
    if (this.st >= active) { this.atk.moveV = 0; this.lastAtkEnd = G.time; this.go('recover'); }
  }
  hitArc(r, arcDeg, dmg, a) {
    const p = G.player; this.lastHit = false; if (this.struck && a.shape !== 'combo') return;
    const dx = p.pos.x - this.pos.x, dz = p.pos.z - this.pos.z; const d = Math.hypot(dx, dz);
    if (d > (r ?? 2.5) + this.radius * 0.6 + 0.3) return;
    if (Math.abs(p.pos.y - this.pos.y) > 2.5 + this.hover) return;
    if (Math.abs(angDiff(this.yaw, Math.atan2(dx, dz))) > ((arcDeg || 90) * Math.PI / 180) / 2 + (d < 1 ? 0.8 : 0)) return;
    this.struck = true; this.lastHit = true; this.hitPlayer(dmg, a);
  }
  hitLines(a, dmg) {
    const p = G.player; const lines = a.lines ? [-0.5, 0, 0.5] : [0];
    for (const off of lines) {
      const y = this.yaw + off; const f = FWD(y); const rx = p.pos.x - this.pos.x, rz = p.pos.z - this.pos.z;
      const along = rx * f.x + rz * f.z, side = Math.abs(rx * f.z - rz * f.x);
      if (along > 0 && along < a.l && side < a.w / 2 + 0.3) { this.hitPlayer(dmg, a); break; }
    }
    for (const off of lines) { const f = FWD(this.yaw + off); for (let i = 2; i < a.l; i += 2) burst(new THREE.Vector3(this.pos.x + f.x * i, this.pos.y + 0.4, this.pos.z + f.z * i), /ice|spike/.test(a.id) ? 0xbfe3f5 : /root/.test(a.id) ? 0x6b4a2e : 0xfff0c0, 3, 2, 3); }
    sfx('boom', { vol: 0.5 });
  }
  hitPlayer(dmg, a = {}) {
    const P = G.player; if (G.admin.unseen) return;
    if (P.mirage && G.time < P.mirage.until) { burst(new THREE.Vector3(P.mirage.x, P.mirage.y + 1, P.mirage.z), 0xf2d79a, 10); return; }
    P.takeHit(dmg, this, { stun: a.stun, slow: a.slow, slowT: a.dur, freeze: a.freeze, silence: a.silence, knock: a.knock, dot: a.dot, grab: a.shape === 'grab' });
    if (a.blind) G.events?.('blind');
  }
  distToPlayer() { return Math.hypot(G.player.pos.x - this.pos.x, G.player.pos.z - this.pos.z); }
  util(a) {
    const n = a.name.toLowerCase();
    if (/mend/.test(n)) { for (const m of G.mobs) if (!m.dead && m !== this && Math.hypot(m.pos.x - this.pos.x, m.pos.z - this.pos.z) < 8) { m.hp = Math.min(m.maxHp, m.hp + m.maxHp * 0.1); glow(m.pos, 1.2, 0x8cf08a, 0.6); } sfx('heal'); }
    else if (/howl|roar|alarm/.test(n)) { ring(this.pos, 0.5, 10, 0xffd27a, 0.6); sfx(/alarm/.test(n) ? 'bell' : 'roar'); for (const m of G.mobs) if (!m.dead && Math.hypot(m.pos.x - this.pos.x, m.pos.z - this.pos.z) < 20) { m.aggro(true); if (/howl|roar/.test(n)) { m.dmgMul = Math.max(m.dmgMul, 1.1); } } }
    else if (/shield wall|spore shield/.test(n)) { this.shieldUp = G.time + 3; glow(this.pos, 1.5, 0x9aa3ad, 0.8); }
    else if (/mirror|blink/.test(n)) { const p = G.player.pos; const a2 = rand(0, TAU); this.pos.x = p.x + Math.cos(a2) * 5; this.pos.z = p.z + Math.sin(a2) * 5; G.area.W.resolve(this.pos, this.body.r, this.height); burst(this.pos.clone().setY(this.pos.y + 1), 0xe8d8ff, 14, 2); }
    else if (/snuff/.test(n)) { G.events?.('snuff', { x: this.pos.x, z: this.pos.z }); }
    else if (/rise again/.test(n)) { /* handled on death */ }
  }
  summon(id, n) {
    const def = D.mob[id]; if (!def) return;
    for (let i = 0; i < n; i++) { const a = rand(0, TAU); const m = new Mob(def, this.pos.x + Math.cos(a) * 4, this.pos.z + Math.sin(a) * 4, { summoned: true, guardOf: this.kind !== 'mob' ? this : null, awake: true, echo: this.echo }); m.aggro(true); G.mobs.push(m); burst(m.pos.clone().setY(m.pos.y + 0.5), 0xffd27a, 10); }
  }
  bossTick(dt) {
    // half-health changes (12.4)
    if (!this.phase2 && this.hp <= this.maxHp * 0.5) {
      this.phase2 = true; this.speedMul = 1.15; sfx('roar'); G.shake = 0.3; ui.toast?.(`${this.name} grows fierce!`);
      for (const ph of this.phases) {
        if (ph.at) continue;
        if (ph.summon && !ph.summonEvery) this.summon(ph.summon.id, ph.summon.n);
        if (ph.summonEvery) { this.splitT = 0; this.splitEvery = ph.summonEvery; this.splitSum = ph.summon; this.summon(ph.summon.id, ph.summon.n); }
        if (ph.buffGuards) for (const m of G.mobs) if (m.guardOf === this) m.dmgMul = ph.buffGuards;
        if (ph.weather) { this.weather = ph; this.weatherT = 0; G.events?.('weather', { kind: ph.weather, on: true, boss: this }); if (ph.weather === 'sandstorm') { /* fog only, lancers via summon */ } }
        if (ph.barkArmor) this.barkArmor = true;
        if (ph.darkness) G.events?.('darkness', { on: true });
      }
      if (this.def.guards && /join at half health|until half health/.test(this.def.guards)) for (const m of G.mobs) if (m.guardOf === this && m.dormant) { m.dormant = false; m.hidden = false; m.root.visible = true; burst(m.pos.clone().setY(m.pos.y + 1), 0xffd27a, 12); m.aggro(true); }
    }
    if (this.splitEvery) { this.splitT += dt; if (this.splitT > this.splitEvery) { this.splitT = 0; this.summon(this.splitSum.id, this.splitSum.n); G.events?.('split', { boss: this }); } }
    if (this.weather?.repeat) { this.weatherT += dt; const w = this.weather; const on = (this.weatherT % w.repeat) < w.dur; if (on !== this.weatherOn) { this.weatherOn = on; G.events?.('weather', { kind: w.weather, on, boss: this }); } }
    for (const ph of this.phases) if (ph.at && !ph.done && this.hp <= this.maxHp * ph.at && this.state === 'chase') { ph.done = true; this.startWindup({ ...ph, shape: 'expand', windup: 1.6 }, G.player.pos); }
  }
  resetBoss() { this.phase2 = false; this.speedMul = 1; this.splitEvery = 0; this.barkArmor = false; for (const ph of this.phases) ph.done = false; if (this.weather) { G.events?.('weather', { kind: this.weather.weather, on: false, boss: this }); this.weather = null; this.weatherOn = false; } G.events?.('darkness', { on: false }); for (const m of G.mobs) if (m.summoned && m.guardOf === this) m.despawn(); G.bossReset?.(this); }

  // ---- taking damage --------------------------------------------------------------------------------
  hurt(dmg, o = {}) {
    if (this.dead) return 0;
    const P = G.player; let mul = 1;
    const fromFront = o.from ? Math.abs(angDiff(this.yaw, Math.atan2(o.from.pos.x - this.pos.x, o.from.pos.z - this.pos.z))) < 1.2 : false;
    if (this.type === 'guard' && fromFront && (this.state === 'chase' || this.state === 'notice' || this.state === 'idle') && !o.dot) mul *= this.shieldUp > G.time ? 0.1 : 0.35;
    if (this.type === 'shell' && this.shellT > G.time && fromFront && !o.dot) mul *= 0.1;
    if (this.barkArmor && fromFront && !o.dot) mul *= 0.2;
    if (this.passives?.includes('thorns') && fromFront && o.from === P && !o.dot) P.takeHit(dmg * mul * 0.1, this, { unblockable: true });
    dmg = Math.max(1, Math.round(dmg * mul));
    this.hp -= dmg; this.contributed = true; this.flash = 0.08;
    if (o.from) this.hitstop = o.crit ? 0.1 : 0.06;
    dmgNumber(this.pos.clone().setY(this.pos.y + this.height * 0.8 + this.hover * 0.3), mul < 0.5 && !o.dot ? `${dmg}` : String(dmg), o.crit ? 'crit' : mul < 0.5 ? 'miss' : '');
    burst(this.pos.clone().setY(this.pos.y + this.height * 0.5 + this.hover * 0.5), o.crit ? 0xffd040 : 0xffffff, o.crit ? 14 : 7, 4);
    sfx('mob_hurt', { f: 400 / this.size });
    if (this.type === 'shell' && !o.dot) { this.hitsTaken++; if (this.hitsTaken >= 2 && !(this.shellT > G.time)) { this.shellT = G.time + 2.2; this.hitsTaken = 0; } }
    if (o.stagger && this.kind === 'mob' && this.state !== 'strike') { this.stagger = o.stagger; this.go('chase'); this.tele?.forEach((t) => (t.done = true)); }
    if (o.knock && this.kind === 'mob') { const a = Math.atan2(this.pos.x - P.pos.x, this.pos.z - P.pos.z); this.physics(Math.sin(a) * o.knock * 0.4, Math.cos(a) * o.knock * 0.4, 0.016); }
    if (o.freeze) this.freezeFor(this.kind === 'mob' ? o.freeze : o.freeze * 0.3);
    if (this.state === 'idle' || this.state === 'leash') { if (this.hidden) this.reveal(); this.leashing = false; this.aggro(); }
    if (this.hp <= 0) {
      if (this.def.mind.attacks.some((x) => /rise again/i.test(x.name)) && !this.rose) { this.rose = true; this.hp = Math.round(this.maxHp * 0.3); ring(this.pos, 0.5, 3, 0xc8d8ff, 0.6); ui.toast?.(`${this.name} rises again!`); return dmg; }
      this.die(o);
    }
    return dmg;
  }
  freezeFor(t) { this.frozen = Math.max(this.frozen || 0, t); this.mat.emissive.setRGB(0.25, 0.45, 0.6); this.tele?.forEach((x) => (x.done = true)); if (this.state === 'windup' || this.state === 'strike') this.go('recover'); }
  unfreeze() { this.mat.emissive.setScalar(0); }
  die(o) {
    this.dead = true; this.deathT = 0; this.tele?.forEach((t) => (t.done = true)); sfx('mob_death', { f: 300 / this.size });
    if (G.player.lock === this) G.player.lock = null;
    if (this.summoned && this.guardOf) { /* summons give a little */ }
    G.onKill?.(this, o);
  }
  despawn() { this.dead = true; this.deathT = 3; this.root.visible = false; G.scene.remove(this.root); }
  dispose() { G.scene.remove(this.root); this.tele?.forEach((t) => (t.done = true)); }

  // ---- animation -----------------------------------------------------------------------------------
  animate(dt, mv) {
    const j = this.j; this.walk += dt * (mv > 0.1 ? 4 + mv * 1.2 : 1.2); const w = Math.sin(this.walk);
    const st = this.state, k = this.atk ? clamp(this.st / Math.max(0.05, this.atk.windup || 0.5), 0, 1) : 0;
    const wind = st === 'windup', strike = st === 'strike';
    const bob = this.hover ? Math.sin(G.time * 3 + this.n) * 0.15 : 0;
    if (this.m.rig === 'Q') {
      const amp = mv > 0.1 ? 0.6 : 0.05;
      if (j.fl) { j.fl.rotation.x = w * amp; j.br.rotation.x = w * amp; j.fr.rotation.x = -w * amp; j.bl.rotation.x = -w * amp; }
      j.body.rotation.x = wind ? -0.35 * k : strike ? 0.25 : 0; j.head.rotation.x = wind ? -0.3 * k : strike ? 0.35 : Math.sin(G.time * 2 + this.n) * 0.05;
      if (j.tail) j.tail.rotation.y = Math.sin(G.time * 6) * 0.4;
      if (j.wingL) { const f = Math.sin(G.time * 10) * 0.5; j.wingL.rotation.z = f; j.wingR.rotation.z = -f; }
    } else if (this.m.rig === 'H') {
      const amp = mv > 0.1 ? 0.6 : 0.03;
      j.lL.rotation.x = w * amp; j.lR.rotation.x = -w * amp; j.kL.rotation.x = Math.max(0, -w) * amp; j.kR.rotation.x = Math.max(0, w) * amp;
      const sR = wind ? -2.6 * k : strike ? -0.6 : -w * amp * 0.5 - 0.15; j.sR.rotation.x = lerp(j.sR.rotation.x, sR, 1 - Math.exp(-20 * dt));
      j.eR.rotation.x = wind ? -0.5 : -0.3; j.sL.rotation.x = w * amp * 0.5 - (this.type === 'guard' ? 0.9 : 0.1); j.eL.rotation.x = this.type === 'guard' ? -1.2 : -0.3;
      j.chest.rotation.x = wind ? -0.2 * k : strike ? 0.3 : 0; j.chest.rotation.y = wind ? -0.4 * k : strike ? 0.4 : 0;
    } else if (this.m.rig === 'I') {
      for (let i = 0; i < (j.legs?.length || 0); i++) j.legs[i].rotation.y = Math.sin(this.walk * 2 + i) * (mv > 0.1 ? 0.4 : 0.05);
      if (j.clawL) { const o = wind ? 0.6 * k : strike ? -0.3 : Math.sin(G.time * 3) * 0.1; j.clawL.rotation.y = -o; j.clawR.rotation.y = o; }
      if (j.tail) j.tail.rotation.x = wind ? -0.6 * k : strike ? 0.8 : 0;
      j.body.position.y = 0.35 + (this.type === 'shell' && this.shellT > G.time ? -0.2 : 0);
    } else if (this.m.rig === 'F') {
      const f = Math.sin(G.time * (wind ? 22 : 14) + this.n) * 0.7; if (j.wingL) { j.wingL.rotation.z = f; j.wingR.rotation.z = -f; }
      j.body.position.y = 1.6 + bob; j.body.rotation.x = strike ? 0.6 : wind ? -0.4 * k : 0.1;
    } else if (this.m.rig === 'S') {
      j.segs.forEach((s, i) => { if (i) s.rotation.y = Math.sin(G.time * 4 + i * 0.8) * (mv > 0.1 ? 0.35 : 0.12); });
      j.segs[0].position.y = 0.35 + (wind ? 0.5 * k : 0); j.head.rotation.x = wind ? -0.5 * k : strike ? 0.5 : 0;
    } else {
      j.body.rotation.z = Math.sin(G.time * 1.5 + this.n) * 0.05 + (wind ? -0.15 * k : 0); if (j.armL) { j.armL.rotation.x = wind ? -2 * k : strike ? 0.8 : Math.sin(G.time * 2) * 0.2; j.armR.rotation.x = wind ? -2 * k : strike ? 0.8 : -Math.sin(G.time * 2) * 0.2; }
      if (j.head) j.head.rotation.x = wind ? -0.3 * k : 0;
    }
    if (this.type === 'shell' && this.shellT > G.time) this.root.scale.setScalar(this.size * 0.92); else if (this.m.rig !== 'H') this.root.scale.setScalar(this.size);
  }
}
function burstCone(mob, r, color) { const f = FWD(mob.yaw); for (let i = 1; i < r; i += 1.2) burst(new THREE.Vector3(mob.pos.x + f.x * i, mob.pos.y + 1, mob.pos.z + f.z * i), color, 4, i * 0.6, 1); }

// ---- projectiles and hazards ---------------------------------------------------------------------------
const projGeo = new THREE.SphereGeometry(0.28, 7, 5);
export function shoot(mob, yaw, speed, dmg, o = {}) {
  const f = FWD(yaw); const y = mob.pos.y + Math.max(1, mob.height * 0.55) + (mob.hover ? 0 : 0);
  spawnProjectile({ from: 'mob', owner: mob, x: mob.pos.x + f.x, y, z: mob.pos.z + f.z, vx: f.x * speed, vy: 0, vz: f.z * speed, life: o.life || 1.6, r: 0.6, dmg, color: o.color || 0xffc080, homing: o.homing, slow: o.slow });
}
export function spawnProjectile(p) {
  p.mesh = new THREE.Mesh(projGeo, new THREE.MeshBasicMaterial({ color: p.color || 0xffffff })); p.mesh.position.set(p.x, p.y, p.z); p.hit = new Set(); G.scene.add(p.mesh); G.projectiles.push(p); return p;
}
G.spawnProjectile = spawnProjectile;
export function spawnHazard(h) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(h.r, 24), new THREE.MeshBasicMaterial({ color: h.color, transparent: true, opacity: 0.4, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; const y = G.area.W.floorAt(h.x, h.z, (G.player?.pos.y || 0) + 4); m.position.set(h.x, y + 0.1, h.z); G.scene.add(m);
  h.mesh = m; h.max = h.t; h.acc = 0; G.hazards.push(h); return h;
}
function expandingRing(mob, maxR, dmg, a) {
  const c = { x: mob.pos.x, z: mob.pos.z, y: mob.pos.y }; let r = 1; let hitDone = false;
  const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 48), new THREE.MeshBasicMaterial({ color: 0xffb060, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(c.x, c.y + 0.2, c.z); G.scene.add(m); sfx('bell', { pitch: 0.6 });
  G.fx.push({ update(dt) { r += 9 * dt; m.scale.setScalar(r); const d = Math.hypot(G.player.pos.x - c.x, G.player.pos.z - c.z); if (!hitDone && Math.abs(d - r) < 0.8 && Math.abs(G.player.pos.y - c.y) < 2) { hitDone = true; mob.hitPlayer(dmg, a); } m.material.opacity = 0.85 * (1 - r / maxR); return r < maxR; }, dispose() { G.scene.remove(m); m.geometry.dispose(); m.material.dispose(); } });
}
export function updateProjectiles(dt) {
  const P = G.player;
  for (let i = G.projectiles.length - 1; i >= 0; i--) {
    const p = G.projectiles[i]; p.life -= dt;
    if (p.homing && P) { const dx = P.pos.x - p.x, dz = P.pos.z - p.z, d = Math.hypot(dx, dz) || 1; const sp = Math.hypot(p.vx, p.vz); p.vx = lerp(p.vx, dx / d * sp, 1.5 * dt); p.vz = lerp(p.vz, dz / d * sp, 1.5 * dt); p.vy = (P.pos.y + 1 - p.y) * 2; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.mesh.position.set(p.x, p.y, p.z);
    let gone = p.life <= 0 || p.y < G.area.W.floorAt(p.x, p.z, p.y + 1) - 0.2;
    if (!gone) {
      if (p.from === 'mob') {
        if (!P.dead && Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < p.r + 0.3 && p.y > P.pos.y - 0.2 && p.y < P.pos.y + 2.2) { gone = true; p.owner?.hitPlayer(p.dmg, { slow: p.slow, dur: 3 }); }
      } else {
        for (const m of G.mobs) { if (m.dead || m.hidden || p.hit.has(m)) continue; if (Math.hypot(m.pos.x - p.x, m.pos.z - p.z) < p.r + m.radius && Math.abs(p.y - (m.pos.y + m.height * 0.5 + m.hover * 0.5)) < m.height) { p.hit.add(m); p.onHit?.(m); gone = !p.pierce; break; } }
      }
    }
    if (gone) { burst(p.mesh.position, p.color, 6, 2); G.scene.remove(p.mesh); p.mesh.material.dispose(); G.projectiles.splice(i, 1); }
  }
  for (let i = G.hazards.length - 1; i >= 0; i--) {
    const h = G.hazards[i]; h.t -= dt; h.mesh.material.opacity = 0.4 * Math.min(1, h.t / 0.5);
    if (P && !P.dead && Math.hypot(P.pos.x - h.x, P.pos.z - h.z) < h.r && Math.abs(P.pos.y - h.mesh.position.y) < 2) {
      h.acc += dt; h.inside = (h.inside || 0) + dt; if (h.slow) P.buffs.slow = { t: 0.5, amt: h.slow };
      if (h.acc >= 0.5) { h.acc = 0; if (h.dps) P.takeHit(h.dps * 0.5, h.owner, { unblockable: true }); }
      G.events?.('inHazard', { h, dt });
    }
    if (h.t <= 0) { G.scene.remove(h.mesh); h.mesh.geometry.dispose(); h.mesh.material.dispose(); G.hazards.splice(i, 1); }
  }
}
export function clearCombat() {
  for (const p of G.projectiles) { G.scene.remove(p.mesh); } G.projectiles.length = 0;
  for (const h of G.hazards) { G.scene.remove(h.mesh); } G.hazards.length = 0;
  for (const m of G.mobs) m.dispose(); G.mobs.length = 0;
}

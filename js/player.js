// The Wayfarer: movement, stamina, Block, Roll, Sprint, the five weapon classes' combos, skills, packs,
// mythic effects, taking hits, death and the camera (sections 4–7).
import * as THREE from 'three';
import { G } from './state.js';
import { D, tierOf, TIER_COLOR, isWeapon } from './data.js';
import { In, wasPressed, moveAxes } from './input.js';
import { moveBody } from './physics.js';
import { makeHumanoid, makeWeapon, makeShield } from './models.js';
import { stats, itemOf, eqItem } from './items.js';
import { sfx, stingThenResume } from './audio.js';
import { dmgNumber, burst, ring, glow, Trail, beam } from './fx.js';
import { clamp, lerp, angDiff, approachAngle, TAU } from './util.js';
import { ui } from './ui.js';

// Class table from data/settings.json (5.4), with the plan's numbers as a fallback
function classTable() {
  const out = {}; const key = { 'Longsword': 'longsword', 'Dual longswords': 'dual', 'Greatsword': 'greatsword', 'Katana': 'katana', 'Rapier': 'rapier' };
  for (const c of D.settings.classes) {
    const id = key[c.Class]; if (!id) continue;
    const nums = (s) => (String(s).match(/[\d.]+/g) || []).map(Number);
    const fr = nums(c['Frames at 30 fps (wind-up, hit, recovery)']);
    out[id] = { combo: nums(c.Combo)[0], frames: fr.slice(0, 3), reach: nums(c.Reach)[0], arc: nums(c.Arc)[0], sps: nums(c['Swings/s'])[0] };
  }
  return out;
}
let CLS = null;
const POSES = {
  longsword: ['slashR', 'slashL', 'slashR', 'overhead'], dual: ['dualA', 'dualB', 'dualA', 'dualC'], greatsword: ['heavyR', 'heavyL', 'overhead'],
  katana: ['rising', 'slashL', 'slashR', 'rising'], rapier: ['thrust', 'thrust', 'thrust', 'thrust', 'thrust'],
};
// Animation packs (section 7): each a trade-off
const PACKS = {
  Duelist: { arc: 80, speed: 1.1 }, Brawler: { arc: 140, speed: 0.9, lastKnock: true },
  Tempest: { combo: 3, strikes: 2, reach: 1.8, speed: 1.15, poses: ['dualA', 'dualB', 'dualC'] }, 'Twin Fang': { combo: 3, strikes: 2, reach: 2.3, speed: 0.85, poses: ['dualB', 'dualA', 'dualC'] },
  Juggernaut: { combo: 2, dmg: 1.25, speed: 0.8, poses: ['overhead', 'heavyR'] }, Pendulum: { combo: 4, arc: 180, dmg: 0.85, poses: ['heavyR', 'heavyL', 'heavyR', 'heavyL'] },
  Crescent: { combo: 3, arcs: [60, 180, 60], speed: 0.9, poses: ['rising', 'heavyR', 'rising'] }, Iai: { combo: 3, speed: 1.25, iai: true, poses: ['slashR', 'slashL', 'rising'] },
  Fencer: { combo: 5, reach: 0.3, add: true }, Viper: { combo: 4, sidestep: true },
};
export const DUAL_STRIKE = 0.41; // tuning (P2): two strikes a swing at 1.6/s land within 10% of one longsword's damage per second

const _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _q = new THREE.Quaternion();
const FWD = (yaw) => _v.set(Math.sin(yaw), 0, Math.cos(yaw));

export class Player {
  constructor(save) {
    CLS = CLS || classTable();
    this.save = save;
    const lk = save.look;
    this.m = makeHumanoid({ skin: lk.skin, main: lk.dyes[0], second: lk.dyes[1], trim: lk.dyes[2], hair: lk.hair, hairColor: lk.hairColor, eyeColor: lk.eye, face: lk.face,
      scarf: [lk.dyes[0], lk.dyes[2]], sheath: true, pauldron: true });
    this.root = this.m.root; this.j = this.m.j;
    this.body = { pos: this.root.position, vy: 0, r: 0.38, h: 1.75, onGround: false };
    this.yaw = 0; this.camYaw = 0; this.camPitch = 0.28; this.camDist = 5.2;
    this.st = 100; this.stSpent = 0; this.winded = false; this.blockCd = 0; this.blocking = false;
    this.state = 'idle'; this.t = 0; this.drawn = false; this.combo = { step: 0, phase: null, t: 0, queued: false, lastEnd: -9 };
    this.cds = {}; this.buffs = {}; this.hitCount = 0; this.hitstop = 0; this.lock = null; this.dead = false;
    this.hist = []; this.walkPhase = 0; this.stepT = 0; this.mirage = null; this.lastHitAt = -99; this.lastHurt = -99; this.rollT = 0;
    this.trail = new Trail(0xffffff, 12); this.trail2 = new Trail(0xffffff, 12);
    this.label = null;
    this.refreshGear();
    this.hp = this.st_maxHp();
  }
  st_maxHp() { return this.s.maxHp; }
  refreshGear() {
    const s = this.s = stats();
    const wInst = s.weapon, wItem = s.weaponItem;
    // rebuild weapon meshes
    for (const k of ['wMesh', 'oMesh', 'shMesh']) if (this[k]) { this[k].parent?.remove(this[k]); this[k] = null; }
    if (wItem) {
      let lookItem = wItem;
      if (wItem.kind === 'unique' && wInst.shapeId) lookItem = { ...D.item[wInst.shapeId], kind: 'unique', id: wInst.shapeId, tier: 'M' };
      this.wMesh = makeWeapon(lookItem, wInst, { cls: s.cls === 'dual' ? 'longsword' : s.cls });
    } else this.wMesh = makeWeapon(null, null, { cls: 'longsword' });
    this.wMesh.rotation.x = Math.PI / 2;
    if (s.offhand) { this.oMesh = makeWeapon(itemOf(s.offhand), s.offhand, { cls: 'longsword' }); this.oMesh.rotation.x = Math.PI / 2; }
    const acc = ['acc1', 'acc2'].map(eqItem).find((i) => i && itemOf(i).kind === 'shield');
    if (acc && !s.offhand) { this.shMesh = makeShield(itemOf(acc)); this.j.eL.add(this.shMesh); this.shMesh.position.set(0.1, -0.16, 0.04); this.shMesh.rotation.set(0, Math.PI / 2, 0); }
    this.placeWeapons();
    const tier = wItem ? tierOf(wItem) : 'common';
    const tc = wItem?.kind === 'unique' ? 0xffe08a : tier === 'common' ? 0xffffff : TIER_COLOR[tier];
    this.trail.setColor(tc); this.trail2.setColor(tc);
    if (this.hp > s.maxHp) this.hp = s.maxHp;
    this.mythic = wItem?.kind === 'mythic' ? wItem.id : null;
    ui.refreshHud?.();
  }
  placeWeapons() {
    if (!this.wMesh) return;
    if (this.drawn) { this.j.wR.add(this.wMesh); this.wMesh.position.set(0, 0, 0); this.wMesh.rotation.set(Math.PI / 2, 0, 0); if (this.oMesh) { this.j.wL.add(this.oMesh); this.oMesh.rotation.set(Math.PI / 2, 0, 0); } }
    else { this.j.sheath.add(this.wMesh); this.wMesh.position.set(0, -0.35, 0); this.wMesh.rotation.set(0, 0, 0); if (this.oMesh) { this.j.sheath.add(this.oMesh); this.oMesh.position.set(0.1, -0.35, 0); this.oMesh.rotation.set(0, 0, 0.1); } }
  }
  setDrawn(v) { if (this.drawn === v) return; this.drawn = v; this.placeWeapons(); sfx('equip'); }
  get cls() { return this.s.cls; }

  // ---- the swing spec for the current class, step and pack -------------------------------------------
  spec(step) {
    const cls = this.cls; const c = CLS[cls];
    const packName = this.save.packs.active[cls]; const pk = packName ? PACKS[packName] : null;
    const combo = pk?.combo ?? c.combo;
    const sps = c.sps * (pk?.speed ?? 1);
    const total = 1 / sps; const [w, h, r] = c.frames; const sum = w + h + r;
    let reach = c.reach + (pk?.add ? pk.reach : 0); if (pk?.reach && !pk.add) reach = pk.reach;
    let arc = pk?.arcs ? pk.arcs[step % pk.arcs.length] : pk?.arc ?? c.arc;
    let strikes = pk?.strikes ?? (cls === 'dual' ? 2 : 1);
    if (cls === 'rapier' && step === 3 && !pk) strikes = 2; // hit 4 is a double thrust
    const poses = pk?.poses ?? POSES[cls];
    return { combo, windup: total * w / sum, hit: total * h / sum, recover: total * r / sum, reach, arc, strikes, dmg: pk?.dmg ?? 1, pose: poses[step % poses.length], knock: pk?.lastKnock && step === combo - 1, sidestep: pk?.sidestep && step === 3, iai: pk?.iai && step === 0 };
  }

  update(dt) {
    const A = G.admin; const s = this.s;
    if (this.hitstop > 0) { this.hitstop -= dt; dt *= 0.05; }
    this.t += dt;
    const now = G.time;
    // position history for mob chase targets (5.6)
    this.hist.push({ t: now, x: this.root.position.x, z: this.root.position.z, y: this.root.position.y }); while (this.hist.length > 90) this.hist.shift();
    // buffs
    for (const [k, b] of Object.entries(this.buffs)) { b.t -= dt; if (b.tick) b.tick(dt, b); if (b.t <= 0) delete this.buffs[k]; }
    for (const k in this.cds) this.cds[k] = Math.max(0, this.cds[k] - dt);
    this.blockCd = Math.max(0, this.blockCd - dt);
    if (this.dead) { this.deathT += dt; this.animDeath(dt); if (this.deathT > 3) this.respawn(); return; }

    // ---- regen (5.1)
    const hpRegen = 0.01 * s.maxHp * (1 + s.hpRegen) * (this.buffs.spore ? 3 : 1);
    if (this.hp < s.maxHp) this.hp = Math.min(s.maxHp, this.hp + hpRegen * dt);
    const stMul = (1 + s.stRegen) * (this.buffs.blizzard ? 0.5 : 1);
    if (now - this.stSpent > D.settings.combat.stamina_regen_delay_s) this.st = Math.min(100, this.st + 12 * stMul * dt);
    if (this.buffs.ward) this.st = Math.min(100, this.st + 6 * dt);
    if (A.stamina) this.st = 100;
    if (this.winded && this.st >= D.settings.stamina.winded_until) { this.winded = false; ui.refreshHud?.(); }
    // swallowed: hit to escape
    if (this.buffs.grab) { if (wasPressed('attack')) { this.buffs.grab.n--; burst(this.root.position.clone().setY(this.root.position.y + 1), 0x8ad04a, 6); if (this.buffs.grab.n <= 0) { delete this.buffs.grab; this.root.visible = true; } } this.updateCamera(dt); return; }

    const ax = moveAxes();
    const stunned = this.buffs.stun || this.buffs.freeze;
    // ---- input → actions
    if (!stunned && In.enabled) {
      if (wasPressed('draw')) this.setDrawn(!this.drawn);
      if (wasPressed('roll')) this.tryRoll(ax);
      if (wasPressed('jump') && !A.fly) this.tryJump();
      for (let i = 1; i <= 4; i++) if (wasPressed('skill' + i)) this.trySkill(i);
      const wantBlock = In.block && !this.winded && this.state !== 'roll' && this.state !== 'skill';
      if (wantBlock && !this.blocking && this.blockCd <= 0 && this.st >= 5 && (this.state === 'idle' || this.combo.phase === 'recover')) { this.blocking = true; this.spend(D.settings.stamina.block_raise); sfx('block_raise'); this.state = 'idle'; this.combo.phase = null; this.setDrawn(true); }
      if (this.blocking && (!In.block || this.winded)) { this.blocking = false; this.blockCd = D.settings.stamina.block_cooldown_s; }
      if ((wasPressed('attack') || In.attack) && !this.blocking) this.queueAttack();
      if (wasPressed('lock')) this.toggleLock();
    } else if (this.blocking) { this.blocking = false; this.blockCd = 1; }
    if (In.tap) this.tapLock(In.tap);

    if (this.knock) { this.knock.t -= dt; this.move(this.knock.yaw, this.knock.v * 4 * dt, dt); if (this.knock.t <= 0) this.knock = null; }
    // ---- states
    let speed = 0, moveYaw = null;
    const camF = this.camYaw;
    const inX = ax.x, inY = ax.y, mag = Math.min(1, Math.hypot(inX, inY));
    if (mag > 0.05) moveYaw = camF + Math.atan2(-inX, -inY);
    if (this.state === 'roll') {
      this.rollT += dt; const dur = D.settings.stamina.roll_s; const dist = this.mythic === 'myth_griffins_feather' ? 6 : D.settings.stamina.roll_m;
      const k = this.rollT / dur; const v = (dist / dur) * (k < 0.7 ? 1.25 : 0.4);
      this.move(this.rollYaw, v * dt, dt);
      if (this.rollT >= dur) { this.state = 'idle'; }
    } else if (this.state === 'skill') {
      this.skillUpdate(dt);
    } else if (this.state === 'attack') {
      this.attackUpdate(dt);
      if (moveYaw != null && !stunned) this.move(moveYaw, 1.2 * mag * dt, dt);
      else this.move(this.yaw, 0, dt);
    } else {
      // idle / move
      if (!stunned && moveYaw != null) {
        const sprinting = ax.sprint && !this.winded && !this.blocking && this.st > 0;
        speed = this.blocking ? D.settings.speeds_mps.walk : (In.touch && mag < 0.45 ? D.settings.speeds_mps.walk : D.settings.speeds_mps.run);
        if (sprinting && mag > 0.5) { speed = D.settings.speeds_mps.sprint; this.spend(D.settings.stamina.sprint_per_s * dt, true); }
        speed *= mag > 0.45 ? 1 : mag / 0.45;
      }
      if (this.buffs.slow) speed *= 1 - this.buffs.slow.amt;
      speed *= A.speed;
      if (this.body.inWater) speed *= 0.6;
      speed *= G.area?.speedAt?.(this.root.position.x, this.root.position.z) ?? 1;
      this.move(moveYaw ?? this.yaw, speed * dt, dt);
      this.combo.phase = null;
    }
    // facing (shift-lock style when drawn)
    const faceTarget = this.lock && !this.lock.dead ? Math.atan2(this.lock.pos.x - this.root.position.x, this.lock.pos.z - this.root.position.z) : null;
    if (this.state === 'roll') this.yaw = approachAngle(this.yaw, this.rollYaw, 20 * dt);
    else if (this.state === 'attack' || this.state === 'skill') { const want = faceTarget ?? (G.settings.shiftLock ? camF : this.attackYaw ?? this.yaw); if (this.combo.phase === 'windup' || this.state === 'skill') this.yaw = approachAngle(this.yaw, want, 14 * dt); }
    else if (this.drawn && G.settings.shiftLock && !In.touch) this.yaw = approachAngle(this.yaw, faceTarget ?? camF, 16 * dt);
    else if (faceTarget != null && this.drawn) this.yaw = approachAngle(this.yaw, faceTarget, 12 * dt);
    else if (moveYaw != null && speed > 0) this.yaw = approachAngle(this.yaw, moveYaw, 12 * dt);
    this.root.rotation.y = this.yaw;
    // fly (admin)
    if (A.fly) { this.body.vy = (ax.up ? 8 : 0) - (ax.down ? 8 : 0); }
    this.root.scale.setScalar(A.size);
    this.animate(dt, speed);
    this.updateCamera(dt);
    // fall out of the world
    if (this.root.position.y < G.area.W.killY) this.fallOut();
  }
  move(yaw, d, dt) {
    const dx = Math.sin(yaw) * d, dz = Math.cos(yaw) * d;
    const g = 22 * G.admin.gravity;
    moveBody(G.area.W, this.body, dx, dz, dt, { gravity: g, noclip: G.admin.noclip, fly: G.admin.fly || G.admin.noclip, onLand: (v) => { if (v > 7) sfx('land'); } });
    if (G.admin.noclip && !G.admin.fly) { const fl = G.area.W.floorAt(this.root.position.x, this.root.position.z, 999); this.root.position.y = fl; }
    // footsteps
    if (this.body.onGround && d > 0.01) { this.stepT += d; if (this.stepT > 1.6) { this.stepT = 0; sfx('step', { surface: G.area.surface || 'grass', pitch: 0.9 + Math.random() * 0.2 }); } }
  }
  spend(n, cont = false) {
    if (G.admin.stamina) return true;
    this.st -= n; this.stSpent = G.time;
    if (this.st <= 0) { this.st = 0; if (!this.winded) { this.winded = true; sfx('winded'); this.blocking = false; ui.toast?.("You're winded. Back off and breathe."); ui.refreshHud?.(); } }
    return true;
  }
  tryJump() {
    if (!this.body.onGround || this.state === 'roll' || this.state === 'skill') return;
    const h = D.settings.jump_m * G.admin.jump; this.body.vy = Math.sqrt(2 * 22 * G.admin.gravity * h); this.body.onGround = false; sfx('jump');
  }
  tryRoll(ax) {
    if (this.winded || this.st < D.settings.stamina.roll || this.state === 'roll' || this.state === 'skill' || this.buffs.stun) return;
    if (this.state === 'attack' && this.combo.phase !== 'recover') return; // cancels recovery only, after the hit window
    const mag = Math.hypot(ax.x, ax.y);
    this.rollYaw = mag > 0.1 ? this.camYaw + Math.atan2(-ax.x, -ax.y) : this.yaw;
    this.spend(D.settings.stamina.roll); this.state = 'roll'; this.rollT = 0; this.combo.phase = null; this.blocking = false; sfx('roll');
    this.rolledAt = G.time;
    if (this.mythic === 'myth_mirage_edge') { this.mirage = { x: this.root.position.x, z: this.root.position.z, y: this.root.position.y, until: G.time + 2 }; burst(this.root.position.clone().setY(this.root.position.y + 1), 0xf2d79a, 14, 2); }
    G.events?.('roll');
  }
  invulnerable() { if (G.admin.god) return true; if (this.state === 'roll') { const s = D.settings.stamina; return this.rollT > 0.03 && this.rollT < 0.03 + s.roll_iframes_s; } return false; }

  // ---- attacks -----------------------------------------------------------------------------------
  queueAttack() {
    if (this.state === 'roll' || this.state === 'skill' || this.buffs.stun || this.buffs.freeze) return;
    if (this.state !== 'attack') {
      const cont = G.time - this.combo.lastEnd < D.settings.combat.combo_reset_s;
      this.startSwing(cont ? this.combo.next : 0); return;
    }
    const c = this.combo; const sp = c.sp;
    if (c.phase === 'recover' || (c.phase === 'hit' && c.t > sp.hit - D.settings.combat.combo_buffer_ms / 1000)) c.queued = true;
  }
  startSwing(step) {
    const wasDrawn = this.drawn; this.setDrawn(true);
    const sp = this.spec(step);
    if (step >= sp.combo) step = 0;
    const c = this.combo; c.step = step; c.sp = this.spec(step); c.phase = 'windup'; c.t = 0; c.queued = false; c.strike = 0; c.hit = new Set();
    c.iaiBonus = c.sp.iai && !wasDrawn;
    this.state = 'attack';
    this.attackYaw = this.assistYaw() ?? this.yaw;
    if (In.touch && !this.lock) { const a = this.assistYaw(); if (a != null) this.yaw = a; }
    sfx(this.cls === 'greatsword' ? 'swing_heavy' : 'swing', { pitch: 0.9 + step * 0.05 });
  }
  assistYaw() { // soft aim on touch: the nearest enemy just in front
    let best = null, bd = 1e9; const p = this.root.position;
    for (const m of G.mobs) { if (m.dead || m.hidden) continue; const d = Math.hypot(m.pos.x - p.x, m.pos.z - p.z); if (d > 5) continue; const a = Math.atan2(m.pos.x - p.x, m.pos.z - p.z); if (Math.abs(angDiff(this.camYaw, a)) > 1.2 && !In.touch) continue; if (d < bd) { bd = d; best = a; } }
    return best;
  }
  attackUpdate(dt) {
    const c = this.combo, sp = c.sp; c.t += dt;
    if (c.phase === 'windup' && c.t >= sp.windup) { c.phase = 'hit'; c.t = 0; c.strike = 0; c.hit = new Set(); if (sp.sidestep) this.move(this.yaw + Math.PI / 2, 1.2, dt); }
    if (c.phase === 'hit') {
      const per = sp.hit / sp.strikes; const strike = Math.min(sp.strikes - 1, Math.floor(c.t / per));
      if (strike !== c.strike) { c.strike = strike; c.hit = new Set(); sfx('swing', { pitch: 1.1 }); }
      this.meleeTest(sp, c);
      if (c.t >= sp.hit) { c.phase = 'recover'; c.t = 0; }
    }
    if (c.phase === 'recover') {
      if (In.attack) c.queued = true;
      if (c.t >= sp.recover) {
        c.lastEnd = G.time; c.next = (c.step + 1) % sp.combo;
        if (c.queued) this.startSwing(c.next); else { this.state = 'idle'; c.phase = null; }
      }
    }
  }
  meleeTest(sp, c) {
    const p = this.root.position; const reach = sp.reach * G.admin.size + 0.2; const half = (sp.arc * Math.PI / 180) / 2;
    const targets = this.targets();
    let landed = false;
    for (const m of targets) {
      if (c.hit.has(m)) continue;
      const dx = m.pos.x - p.x, dz = m.pos.z - p.z; const d = Math.hypot(dx, dz) - m.radius * 0.8;
      if (d > reach) continue; if (Math.abs(m.pos.y + (m.hover || 0) * 0.5 - p.y) > 3 + m.height * 0.5) continue;
      const a = Math.atan2(dx, dz); if (Math.abs(angDiff(this.yaw, a)) > half + (d < 0.6 ? 1 : 0)) continue;
      c.hit.add(m); landed = true;
      let mul = sp.dmg * (this.cls === 'dual' ? DUAL_STRIKE : 1);
      if (c.iaiBonus && c.step === 0) mul *= 1.5;
      this.dealTo(m, mul, { knock: sp.knock ? 4 : 0, kind: 'melee' });
    }
    if (landed) { this.hitCount++; this.onLanded(); }
  }
  targets() { return G.mobs.filter((m) => !m.dead && !m.hidden).concat(G.area?.dummies || []).concat(G.chests.filter((c) => !c.broken)); }
  // One hit on one target: hit = floor(base × (1 + k × upgrade)) × 2 on a crit (5.1)
  dealTo(m, mul, o = {}) {
    if (m.isChest) { m.breakOpen(); return 0; }
    const s = this.s; const crit = Math.random() < s.crit; let dmg = s.damage * mul;
    if (this.mythic === 'myth_lions_mane' && this.hp <= s.maxHp * 0.5) { dmg *= 1.25; o.knock = Math.max(o.knock || 0, 2); }
    if (this.mythic === 'myth_last_lamp' && G.isNight?.()) dmg *= 1.1;
    dmg = Math.floor(dmg) * (crit ? D.settings.combat.crit_multiplier : 1) * G.admin.dmg;
    if (G.admin.onehit) dmg = Math.max(dmg, m.hp + 1);
    dmg = Math.max(1, Math.floor(dmg));
    const dealt = m.hurt(dmg, { crit, from: this, knock: o.knock, stagger: o.stagger, freeze: o.freeze, kind: o.kind });
    this.hitstop = Math.max(this.hitstop, crit ? D.settings.combat.hitstop_crit_ms / 1000 : D.settings.combat.hitstop_ms / 1000);
    if (crit) G.shake = Math.max(G.shake, G.settings.reducedMotion ? 0 : 0.18);
    sfx(crit ? 'crit' : 'hit', { pitch: { greatsword: 0.75, katana: 1.1, rapier: 1.3, dual: 1.05 }[this.cls] || 1 });
    // mythic effects on hit
    if (crit && this.mythic === 'myth_hive_queens_sting' && !m.isDummy) { let left = 3; const per = Math.floor(dmg * 0.15 / 3) || 1; m.dots = m.dots || []; m.dots.push({ t: 3, per, acc: 0 }); }
    if (this.mythic === 'myth_rimefang' && (this.hitCount + 1) % 3 === 0) { if (m.kind === 'boss' || m.kind === 'mini') m.slow = { t: 2, amt: 0.15 }; else m.freezeFor?.(0.5); }
    return dealt;
  }
  onLanded() {
    this.lastHitAt = G.time;
    if (this.mythic === 'myth_verdant_oath' && this.hitCount % 4 === 0) { const p = this.root.position; ring(p, 0.5, 2, 0x5fcf5f, 0.4); for (const m of this.targets()) if (!m.isChest && Math.hypot(m.pos.x - p.x, m.pos.z - p.z) < 2 + m.radius) this.dealTo(m, 0.4, {}); }
    if (this.mythic === 'myth_toll_of_ash' && this.hitCount % 10 === 0) { const p = this.root.position; ring(p, 0.5, 4, 0xff5a1a, 0.5); sfx('bell', { pitch: 1.5 }); for (const m of this.targets()) if (!m.isChest && Math.hypot(m.pos.x - p.x, m.pos.z - p.z) < 4 + m.radius) this.dealTo(m, 1, {}); }
  }

  // ---- skills (section 6) -----------------------------------------------------------------------------
  skillIn(slot) {
    if (slot === 1) { const id = { longsword: 'sweeping_strike', dual: 'whirlwind_spin', greatsword: 'downward_smash', katana: 'leaping_slash', rapier: 'piercing_dash' }[this.cls]; return D.skill[id]; }
    const id = this.save.skills.slots[slot - 2]; return id ? D.skill[id] : null;
  }
  skillReady(sk) {
    if (!sk) return 'No skill in that slot.';
    if (sk.level && this.save.level < sk.level && !sk.tome) return `${sk.name} unlocks at level ${sk.level}.`;
    if (sk.tome && !this.save.skills.learned.includes(sk.id)) return `You haven't learned ${sk.name}.`;
    if (sk.cls !== 'any' && sk.cls !== this.cls) return `${sk.name} needs a ${sk.cls === 'dual' ? 'pair of longswords' : sk.cls}.`;
    if (this.winded) return "You're winded.";
    if (this.buffs.silence) return 'Silenced!';
    if ((this.cds[sk.id] || 0) > 0 && !G.admin.cooldowns) return 'cd';
    if (this.st < sk.stamina && !G.admin.stamina) return 'Not enough stamina.';
    if ((sk.id === 'verdant_ward' && this.buffs.ward) || (sk.id === 'mending_glow' && this.buffs.mend)) return 'Already active.';
    return '';
  }
  trySkill(slot) {
    if (this.state === 'roll' || this.state === 'skill' || this.buffs.stun) return;
    const sk = this.skillIn(slot); const why = this.skillReady(sk);
    if (why === 'cd') return; if (why) { ui.toast?.(why); sfx('error'); return; }
    this.spend(sk.stamina); this.cds[sk.id] = G.admin.cooldowns ? 0 : sk.cooldown;
    this.setDrawn(true); this.blocking = false; this.combo.phase = null;
    this.state = 'skill'; this.sk = { def: sk, t: 0, hit: new Set(), stage: 0 };
    if (this.lock && !this.lock.dead) this.yaw = Math.atan2(this.lock.pos.x - this.root.position.x, this.lock.pos.z - this.root.position.z);
    else if (In.touch) { const a = this.assistYaw(); if (a != null) this.yaw = a; else this.yaw = this.camYaw; } else this.yaw = this.camYaw;
    sfx('skill');
  }
  skillHit(m, mult, o = {}) { if (this.sk.hit.has(m) && !o.repeat) return; this.sk.hit.add(m); this.dealTo(m, mult, { stagger: 0.3, ...o }); this.hitCount++; this.onLanded(); }
  skillUpdate(dt) {
    const k = this.sk; k.t += dt; const d = k.def; const p = this.root.position; const f = FWD(this.yaw).clone();
    const near = (r, arc = TAU, ox = 0) => this.targets().filter((m) => { if (m.isChest) return false; const cx = p.x + f.x * ox, cz = p.z + f.z * ox; const dd = Math.hypot(m.pos.x - cx, m.pos.z - cz); if (dd > r + m.radius) return false; if (arc >= TAU) return true; return Math.abs(angDiff(this.yaw, Math.atan2(m.pos.x - p.x, m.pos.z - p.z))) < arc / 2; });
    const end = (t) => { if (k.t >= t) this.state = 'idle'; };
    switch (d.id) {
      case 'sweeping_strike':
        if (k.stage === 0 && k.t > 0.22) { k.stage = 1; this.wave = { x: p.x, z: p.z, y: p.y, yaw: this.yaw, d: 0, hit: new Set() }; ring(p, 0.3, 2.5, 0xffffff, 0.3); }
        if (this.wave) { const w = this.wave; w.d += 18 * dt; const wx = w.x + Math.sin(w.yaw) * w.d, wz = w.z + Math.cos(w.yaw) * w.d; burst(new THREE.Vector3(wx, w.y + 1, wz), 0xdff4ff, 3, 1, 0.5);
          for (const m of this.targets()) { if (m.isChest || w.hit.has(m)) continue; if (Math.hypot(m.pos.x - wx, m.pos.z - wz) < 1.6 + m.radius) { w.hit.add(m); this.dealTo(m, d.mult, { stagger: 0.3 }); } }
          if (w.d > 10) this.wave = null; }
        end(0.6); break;
      case 'whirlwind_spin':
        this.yaw += dt * 18; if (k.t > 0.15 && k.stage === 0) { k.stage = 1; ring(p, 0.5, 3.2, 0xffffff, 0.4); for (const m of near(3)) this.skillHit(m, d.mult); }
        end(0.65); break;
      case 'downward_smash':
        if (k.stage === 0 && k.t > 0.38) { k.stage = 1; const c = p.clone().add(f.clone().multiplyScalar(1.5)); ring(c, 0.5, 3.5, 0xffd27a, 0.45); burst(c.clone().setY(c.y + 0.3), 0xc8b090, 20, 6, 3); sfx('boom'); G.shake = 0.25; for (const m of near(3.5, TAU, 1.5)) this.skillHit(m, d.mult, { stagger: 0.6 }); }
        end(0.85); break;
      case 'leaping_slash':
        if (k.t > 0.45 && k.t < 0.8) { this.move(this.yaw, (5 / 0.35) * dt, dt); if (k.stage === 0) { k.stage = 1; this.body.vy = 6; } }
        if (k.stage === 1 && k.t >= 0.8) { k.stage = 2; ring(p, 0.4, 2.6, 0xffffff, 0.4); for (const m of near(2.6)) this.skillHit(m, d.mult); }
        end(1.05); break;
      case 'piercing_dash':
        if (k.t > 0.12 && k.t < 0.42) { this.move(this.yaw, (7 / 0.3) * dt, dt); burst(p.clone().setY(p.y + 1), 0xffffff, 2, 1, 0.3); for (const m of near(1.4)) this.skillHit(m, d.mult, { stagger: 0.8, knock: 3 }); }
        end(0.6); break;
      case 'heal':
        if (k.stage === 0 && k.t > 0.35) { k.stage = 1; this.healPct(0.3); }
        end(0.6); break;
      case 'thousand_cuts': {
        const per = 0.12; const n = Math.floor(k.t / per);
        if (n > k.stage && k.stage < 10) { k.stage = n; sfx('swing', { pitch: 1.2 + Math.random() * 0.2 }); for (const m of near(2.6, 2.8)) { this.dealTo(m, d.mult / 10, { stagger: 0.1 }); } this.hitCount++; this.onLanded(); }
        end(1.3); break; }
      case 'rime_lance':
        if (k.stage === 0 && k.t > 0.25) { k.stage = 1; G.spawnProjectile?.({ from: 'player', x: p.x + f.x, y: p.y + 1.2, z: p.z + f.z, vx: f.x * 25, vy: 0, vz: f.z * 25, life: 0.8, r: 0.6, color: 0xbfe3f5, onHit: (m) => { this.dealTo(m, d.mult, { freeze: 1 }); sfx('freeze'); } }); }
        end(0.5); break;
      case 'verdant_ward':
        if (k.stage === 0) { k.stage = 1; this.buffs.ward = { t: 10 }; glow(p, 8, 0x5fcf5f, 1); sfx('heal'); }
        end(0.4); break;
      case 'mending_glow':
        if (k.stage === 0) { k.stage = 1; let acc = 0; this.buffs.mend = { t: 3, tick: (dt2, b) => { acc += dt2; while (acc >= 0.3) { acc -= 0.3; this.healPct(0.04, true); } } }; sfx('heal'); }
        end(0.4); break;
      default: end(0.3);
    }
  }
  healPct(p, quiet) { const n = Math.round(this.s.maxHp * p); this.hp = Math.min(this.s.maxHp, this.hp + n); dmgNumber(this.root.position.clone().setY(this.root.position.y + 2), '+' + n, 'heal'); if (!quiet) { glow(this.root.position, 1.6, 0x8cf08a, 0.8); sfx('heal'); } }

  // ---- being hit -------------------------------------------------------------------------------------
  // Armor adds health; Block is the only damage reduction (5.1). taken = damage × 0.25 while blocking.
  takeHit(dmg, src, o = {}) {
    if (this.dead || this.invulnerable() || this.buffs.grab) return 0;
    if (o.unblockable !== true && this.blocking) { dmg *= D.settings.combat.block_taken; sfx('block'); burst(this.root.position.clone().add(FWD(this.yaw).clone().multiplyScalar(0.6)).setY(this.root.position.y + 1.2), 0xffffff, 8, 3); }
    else sfx('hurt');
    dmg = Math.max(1, Math.round(dmg));
    this.hp -= dmg; this.lastHurt = G.time;
    dmgNumber(this.root.position.clone().setY(this.root.position.y + 1.9), String(dmg), 'hurt');
    ui.hurtFlash?.();
    if (o.stun && !this.blocking) this.buffs.stun = { t: o.stun };
    if (o.slow) this.buffs.slow = { t: o.slowT || 6, amt: o.slow };
    if (o.freeze && this.state !== 'roll') this.buffs.freeze = { t: o.freeze };
    if (o.silence) this.buffs.silence = { t: o.silence };
    if (o.dot) { const per = this.s.maxHp * o.dot.pct; let acc = 0; this.buffs.dot = { t: o.dot.t, tick: (dt) => { acc += dt; if (acc >= 1) { acc -= 1; this.hp -= per; dmgNumber(this.root.position.clone().setY(this.root.position.y + 1.9), String(Math.round(per)), 'hurt'); if (this.hp <= 0) this.die(); } } }; }
    if (o.knock && !this.blocking) { const a = Math.atan2(this.root.position.x - (src?.pos?.x ?? 0), this.root.position.z - (src?.pos?.z ?? 0)); this.knock = { yaw: a, v: o.knock, t: 0.25 }; }
    if (o.grab) { this.buffs.grab = { t: 6, n: 5, src }; ui.toast?.('Swallowed! Hit Attack 5 times to escape.'); }
    if (this.state === 'attack' && dmg > this.s.maxHp * 0.15 && !this.blocking) { this.state = 'idle'; this.combo.phase = null; }
    G.events?.('hurt', { src });
    if (this.hp <= 0) this.die();
    return dmg;
  }
  die() {
    if (this.dead) return; this.hp = 0; this.dead = true; this.deathT = 0; this.state = 'dead'; this.blocking = false; sfx('death');
    ui.toast?.('You were defeated. Back at the Spire Gate.'); this.lock = null;
  }
  respawn() {
    this.dead = false; this.state = 'idle'; this.hp = this.s.maxHp; this.st = 100; this.winded = false; this.buffs = {};
    G.respawnAtGate?.(); sfx('respawn'); this.root.rotation.set(0, this.yaw, 0);
  }
  fallOut() { if (G.admin.god || G.admin.fly) { this.root.position.y = G.area.W.floorAt(this.root.position.x, this.root.position.z, 999); return; } G.events?.('fall'); }
  onLevelUp(n) {
    this.refreshGear(); this.hp = this.s.maxHp; this.st = 100;
    stingThenResume('levelup'); ui.banner?.(`Level ${this.save.level}!`, '');
    glow(this.root.position, 2, 0x8fd3ff, 1.2); ring(this.root.position, 0.5, 3, 0x8fd3ff, 0.8);
    if (this.save.level === 21) ui.toast?.('Your class skill is ready: press 1, or the Skill button.');
    if (this.save.level === 50) ui.toast?.('You learned Heal. Put it in a skill slot from the Skills tab.');
    G.saveSoon?.();
  }

  // ---- lock-on -------------------------------------------------------------------------------------
  toggleLock() {
    if (this.lock) { this.lock = null; return; }
    let best = null, bs = 1e9; const p = this.root.position;
    for (const m of G.mobs) { if (m.dead || m.hidden) continue; const d = Math.hypot(m.pos.x - p.x, m.pos.z - p.z); if (d > 25) continue; const a = Math.abs(angDiff(this.camYaw, Math.atan2(m.pos.x - p.x, m.pos.z - p.z))); const sc = d + a * 10; if (sc < bs) { bs = sc; best = m; } }
    this.lock = best;
  }
  tapLock(tap) {
    const cam = G.camera; let best = null, bd = 60;
    for (const m of G.mobs) { if (m.dead || m.hidden) continue; _v2.set(m.pos.x, m.pos.y + m.height * 0.6, m.pos.z).project(cam); if (_v2.z > 1) continue; const x = (_v2.x * 0.5 + 0.5) * innerWidth, y = (-_v2.y * 0.5 + 0.5) * innerHeight; const d = Math.hypot(x - tap.x, y - tap.y); if (d < bd) { bd = d; best = m; } }
    this.lock = best && best !== this.lock ? best : (best ? null : this.lock);
  }

  // ---- animation (procedural poses) ---------------------------------------------------------------------
  animate(dt, speed) {
    const j = this.j; const T = {}; // target rotations
    const set = (name, x = 0, y = 0, z = 0) => { T[name] = [x, y, z]; };
    const moving = this.body.moved / Math.max(dt, 1e-4);
    this.walkPhase += dt * Math.min(moving, 10) * 1.6;
    const sw = Math.sin(this.walkPhase), run = clamp(moving / 6, 0, 1.4);
    // legs
    set('lL', sw * 0.7 * run, 0, 0); set('lR', -sw * 0.7 * run, 0, 0);
    set('kL', Math.max(0, -sw) * 0.9 * run + 0.05, 0, 0); set('kR', Math.max(0, sw) * 0.9 * run + 0.05, 0, 0);
    set('hips', 0, 0, 0); set('chest', 0.08 * run, 0, 0); set('head', 0, 0, 0);
    // arms
    if (this.drawn) { set('sR', -0.55, 0, -0.2); set('eR', -0.9, 0, 0); set('wR', 0.25, 0, 0); set('sL', -0.3 + sw * 0.3 * run, 0, 0.15); set('eL', -0.5, 0, 0); set('wL', 0.25, 0, 0); if (this.cls === 'dual') { set('sL', -0.55, 0, 0.2); set('eL', -0.9, 0, 0); } }
    else { set('sR', sw * 0.6 * run, 0, -0.08); set('eR', -0.25 - run * 0.4, 0, 0); set('sL', -sw * 0.6 * run, 0, 0.08); set('eL', -0.25 - run * 0.4, 0, 0); set('wR', 0, 0, 0); }
    if (this.blocking) { set('sR', -1.35, 0.6, 0.3); set('eR', -1.2, 0, 0); set('wR', 1.2, 0, 0.9); set('sL', -1.2, 0, 0.3); set('eL', -1.4, 0, 0); set('chest', 0.15, 0, 0); }
    if (this.state === 'attack' && this.combo.phase) this.attackPose(set);
    if (this.state === 'skill') this.skillPose(set);
    if (this.state === 'roll') { const k = this.rollT / D.settings.stamina.roll_s; set('hips', -k * TAU, 0, 0); set('lL', -1.5, 0, 0); set('lR', -1.5, 0, 0); set('kL', 2.2, 0, 0); set('kR', 2.2, 0, 0); set('chest', 0.6, 0, 0); set('sL', -1.2, 0, 0); set('sR', -1.2, 0, 0); }
    if (!this.body.onGround && this.state !== 'roll') { set('lL', -0.5, 0, 0); set('kL', 0.9, 0, 0); set('lR', 0.2, 0, 0); set('kR', 0.4, 0, 0); }
    if (this.buffs.stun || this.buffs.freeze) set('chest', -0.3, 0, 0);
    const rate = this.state === 'attack' || this.state === 'skill' ? 30 : this.state === 'roll' ? 40 : 14;
    const k = 1 - Math.exp(-rate * dt);
    for (const [name, [x, y, z]] of Object.entries(T)) {
      const o = j[name]; if (!o) continue;
      if (name === 'hips' && this.state === 'roll') { o.rotation.x = x; continue; }
      o.rotation.x = lerp(o.rotation.x, x, k); o.rotation.y = lerp(o.rotation.y, y, k); o.rotation.z = lerp(o.rotation.z, z, k);
    }
    // idle breathing, scarf spring
    j.chest.position.y = 0.12 + Math.sin(this.t * 2) * 0.008;
    if (j.scarf) j.scarf.rotation.x = lerp(j.scarf.rotation.x, 0.25 + clamp(moving / 9, 0, 1) * 1.1 + Math.sin(this.t * 7) * 0.06 * run, 1 - Math.exp(-6 * dt));
    // swing trail
    const active = (this.state === 'attack' && this.combo.phase === 'hit') || (this.state === 'skill');
    if (active && this.wMesh) { this.trailPush(this.trail, this.wMesh); if (this.oMesh) this.trailPush(this.trail2, this.oMesh); } else { this.trail.fade(); this.trail2.fade(); }
    this.root.visible = !this.buffs.grab;
  }
  trailPush(tr, w) { w.updateMatrixWorld(true); const a = w.localToWorld(_v.set(0, 0.25, 0)).clone(); const b = w.localToWorld(_v2.copy(w.userData.tip)).clone(); tr.push(a, b); }
  attackPose(set) {
    const c = this.combo; const sp = c.sp; let k;
    if (c.phase === 'windup') k = -1 + c.t / sp.windup; else if (c.phase === 'hit') k = c.t / sp.hit; else k = 1;
    // k: -1 (ready) → 0 (wind-up done) → 1 (strike done)
    const W = (a, b) => (k < 0 ? lerp(a[0], a[1], k + 1) : lerp(a[1], b, Math.min(1, k)));
    const P = {
      slashR: () => { set('chest', 0.1, W([0, -0.7], 0.7), 0); set('sR', W([-0.6, -1.3], -1.45), 0, W([-0.3, -1.1], 0.7)); set('eR', W([-0.8, -0.4], -0.15), 0, 0); set('wR', W([0.4, 1.3], 1.45), 0, 0); },
      slashL: () => { set('chest', 0.1, W([0, 0.7], -0.7), 0); set('sR', W([-0.6, -1.45], -1.3), 0, W([-0.2, 0.75], -1.1)); set('eR', W([-0.8, -0.3], -0.15), 0, 0); set('wR', W([0.4, 1.45], 1.3), 0, 0); },
      overhead: () => { set('chest', W([0, -0.25], 0.35), 0, 0); set('sR', W([-0.6, -2.9], -0.75), 0, -0.1); set('eR', W([-0.8, -0.6], -0.1), 0, 0); set('wR', W([0.3, 0.4], 1.25), 0, 0); set('sL', W([-0.3, -2.7], -0.8), 0, 0.1); set('eL', W([-0.5, -0.6], -0.1), 0, 0); },
      rising: () => { set('chest', 0, W([0, -0.4], 0.35), 0); set('sR', W([-0.5, -0.1], -2.6), 0, W([-0.3, -0.5], 0.2)); set('eR', W([-0.8, -0.2], -0.1), 0, 0); set('wR', W([0.3, 1.7], 0.5), 0, 0); },
      thrust: () => { set('chest', W([0, 0.05], 0.25), W([0, -0.45], 0.15), 0); set('sR', W([-0.7, -1.2], -1.57), 0, W([-0.2, -0.3], 0)); set('eR', W([-0.9, -1.7], -0.05), 0, 0); set('wR', 1.57, 0, 0); set('lL', W([0, -0.4], -0.7), 0, 0); set('kL', W([0, 0.5], 0.4), 0, 0); },
      heavyR: () => { P.slashR(); set('sL', W([-0.6, -1.2], -1.3), 0, W([0.2, -0.6], 0.9)); set('eL', -0.4, 0, 0); set('chest', 0.15, W([0, -0.9], 0.9), 0); },
      heavyL: () => { P.slashL(); set('sL', W([-0.6, -1.3], -1.2), 0, W([0.2, 0.9], -0.5)); set('eL', -0.4, 0, 0); set('chest', 0.15, W([0, 0.9], -0.9), 0); },
      dualA: () => { P.slashR(); set('sL', W([-0.6, -1.3], -1.45), 0, W([0.3, 1.1], -0.7)); set('eL', -0.2, 0, 0); set('wL', W([0.4, 1.3], 1.45), 0, 0); set('chest', 0.1, 0, 0); },
      dualB: () => { P.slashL(); set('sL', W([-0.6, -1.45], -1.3), 0, W([0.2, -0.75], 1.1)); set('eL', -0.2, 0, 0); set('wL', W([0.4, 1.45], 1.3), 0, 0); },
      dualC: () => { P.overhead(); set('wL', W([0.3, 0.4], 1.25), 0, 0); },
    };
    (P[sp.pose] || P.slashR)();
  }
  skillPose(set) {
    const id = this.sk.def.id; const t = this.sk.t;
    if (id === 'heal' || id === 'verdant_ward' || id === 'mending_glow') { set('sR', -2.8, 0, -0.2); set('sL', -2.8, 0, 0.2); set('eR', -0.2, 0, 0); set('eL', -0.2, 0, 0); return; }
    if (id === 'piercing_dash' || id === 'rime_lance') { set('sR', -1.57, 0, 0); set('eR', 0, 0, 0); set('wR', 1.57, 0, 0); set('chest', 0.35, 0, 0); return; }
    if (id === 'whirlwind_spin' || id === 'thousand_cuts') { set('sR', -1.5, 0, -1.3); set('sL', -1.5, 0, 1.3); set('wR', 1.5, 0, 0); set('wL', 1.5, 0, 0); return; }
    // big overhead (smash, leap, sweep)
    const up = id === 'sweeping_strike' ? t < 0.22 : id === 'downward_smash' ? t < 0.38 : t < 0.75;
    set('sR', up ? -2.9 : -0.6, 0, -0.1); set('eR', up ? -0.5 : -0.1, 0, 0); set('wR', up ? 0.3 : 1.3, 0, 0); set('sL', up ? -2.7 : -0.7, 0, 0.1); set('chest', up ? -0.2 : 0.45, 0, 0);
  }
  animDeath(dt) { const k = Math.min(1, this.deathT / 0.8); this.root.rotation.x = lerp(0, -Math.PI / 2, k); this.root.position.y = G.area.W.floorAt(this.root.position.x, this.root.position.z, this.root.position.y + 1) + 0.25 * k; this.updateCamera(dt); }

  // ---- camera: over the shoulder; with a weapon drawn the hero faces where the camera looks ------------------
  updateCamera(dt) {
    const cam = G.camera; const ax = moveAxes();
    this.camYaw -= (In.lookX * 0.0042 + ax.turn * 2.4 * dt) * G.settings.camSpeed;
    this.camPitch = clamp(this.camPitch + In.lookY * 0.0035 * G.settings.camSpeed + ax.pitch * 1.6 * dt, -0.6, 1.25);
    if (this.lock && (this.lock.dead || this.lock.hidden || Math.hypot(this.lock.pos.x - this.root.position.x, this.lock.pos.z - this.root.position.z) > 35)) this.lock = null;
    if (this.lock) { const a = Math.atan2(this.lock.pos.x - this.root.position.x, this.lock.pos.z - this.root.position.z); this.camYaw = approachAngle(this.camYaw, a, 4 * dt); }
    if (G.admin.freecam || G.admin.overview) return;
    const portrait = innerHeight > innerWidth * 1.1;
    const dist = (portrait ? 6.6 : 5.2) * (G.admin.size > 1 ? G.admin.size : 1);
    const head = _v.set(this.root.position.x, this.root.position.y + 1.55 * G.admin.size, this.root.position.z);
    const back = _v2.set(-Math.sin(this.camYaw) * Math.cos(this.camPitch), Math.sin(this.camPitch), -Math.cos(this.camYaw) * Math.cos(this.camPitch));
    const right = new THREE.Vector3(-Math.cos(this.camYaw), 0, Math.sin(this.camYaw)).multiplyScalar(portrait ? 0.25 : 0.55);
    const origin = head.clone().add(right.clone().multiplyScalar(0.5));
    const free = G.area.W.ray(origin.x, origin.y, origin.z, back.x, back.y, back.z, dist);
    this.camDist = free < this.camDist ? free : lerp(this.camDist, free, 1 - Math.exp(-4 * dt));
    const want = origin.clone().addScaledVector(back, this.camDist).add(right.clone().multiplyScalar(0.5));
    cam.position.copy(want);
    if (G.shake > 0) { cam.position.x += (Math.random() - 0.5) * G.shake; cam.position.y += (Math.random() - 0.5) * G.shake; G.shake = Math.max(0, G.shake - dt); }
    const look = head.clone().add(right).addScaledVector(new THREE.Vector3(Math.sin(this.camYaw), 0, Math.cos(this.camYaw)), 2);
    cam.lookAt(look.x, look.y - 0.1, look.z);
    const fov = portrait ? 72 : 62; if (Math.abs(cam.fov - fov) > 0.1) { cam.fov = fov; cam.updateProjectionMatrix(); }
  }
  // where the player was `delay` seconds ago (for mob minds)
  pastPos(delay) {
    const t = G.time - delay; const h = this.hist;
    if (this.mirage && G.time < this.mirage.until) return this.mirage;
    for (let i = h.length - 1; i >= 0; i--) if (h[i].t <= t) return h[i];
    return h[0] || { x: this.root.position.x, z: this.root.position.z, y: this.root.position.y };
  }
  get pos() { return this.root.position; }
  dispose() { this.trail.mesh.parent?.remove(this.trail.mesh); this.trail2.mesh.parent?.remove(this.trail2.mesh); }
}

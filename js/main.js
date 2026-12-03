// Swordbound: boot, renderer, the day, travel between areas, the game loop and every hook the modules call.
import * as THREE from 'three';
import { G, isCreator } from './state.js';
import { D, loadData, tierOf, TIER_COLOR, TIER_NAME, isGear } from './data.js';
import { In, initInput, wasPressed, endFrame, setTouch, setCamSpeed, moveAxes, releasePointer } from './input.js';
import { audioInit, audioUnlock, setVolume, sfx, playMusic, stingThenResume } from './audio.js';
import { fxInit, fxReattach, fxUpdate, fxClear, beam, burst, ring, glow, dmgNumber } from './fx.js';
import { Player } from './player.js';
import { updateProjectiles, clearCombat } from './mobs.js';
import { buildArea, placeChests, textSprite, spawnGroup } from './world.js';
import * as I from './items.js';
import { ui } from './ui.js';
import { adminInit, adminFrame, adminOpen, closeAdmin, openAdmin } from './admin.js';
import { screensInit, titleScreen, hideScreens } from './screens.js';
import { playTale } from './tale.js';
import { riteArea, riteEvent, riteKill, riteTick } from './rites.js';
import { loadSlot, saveSoon, saveNow, saveTick, loadSettings, saveSettings, loadTuning } from './save.js';
import { clamp, lerp, smooth, TAU, pct } from './util.js';
import { makeGateRing } from './models.js';

const canvas = document.getElementById('view'); const uiRoot = document.getElementById('ui');
const bootMsg = (t) => { const e = document.getElementById('boot-msg'); if (e) e.textContent = t; };
let sun, hemi, amb, skyMat, sky;
let lastSafe = null, safeT = 0, zoneT = 0, curZone = null, bogT = 0, statsFrames = 0, statsT = 0, fps = 0;

// ---- boot ---------------------------------------------------------------------------------------------
async function boot() {
  try {
    bootMsg('Reading the plan…'); await loadData();
    window.__SB_MUSIC__ = D.music;
    const tn = loadTuning(); if (tn?.settings) Object.assign(D.settings, tn.settings);
    const st = loadSettings(); if (st) Object.assign(G.settings, st);
    bootMsg('Lighting the lanterns…');
    G.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    G.renderer.outputColorSpace = THREE.SRGBColorSpace; G.renderer.shadowMap.type = THREE.PCFShadowMap;
    G.scene = new THREE.Scene(); G.camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 1400);
    hemi = new THREE.HemisphereLight(0xcfe4ff, 0x4a3a2a, 0.75); amb = new THREE.AmbientLight(0xffffff, 0.18);
    sun = new THREE.DirectionalLight(0xfff0d8, 1.6); sun.castShadow = true; sun.shadow.camera.left = -45; sun.shadow.camera.right = 45; sun.shadow.camera.top = 45; sun.shadow.camera.bottom = -45; sun.shadow.camera.near = 1; sun.shadow.camera.far = 260; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
    G.sun = sun; G.hemi = hemi;
    // the sky: a dome whose colours follow the day
    skyMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color(0x5a8ad8) }, bot: { value: new THREE.Color(0xbcd8ea) }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color(0xfff0d0) } },
      vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 top; uniform vec3 bot; uniform vec3 sunDir; uniform vec3 sunCol; varying vec3 vP; void main(){ float h = clamp(vP.y*1.4+0.15,0.0,1.0); vec3 c = mix(bot, top, h); float s = max(dot(normalize(vP), normalize(sunDir)),0.0); c += sunCol * (pow(s, 220.0)*1.4 + pow(s, 8.0)*0.18); gl_FragColor = vec4(c,1.0); }' });
    sky = new THREE.Mesh(new THREE.SphereGeometry(900, 24, 12), skyMat); sky.renderOrder = -1; sky.frustumCulled = false;
    G.scene.fog = new THREE.Fog(0xbcd8ea, 60, 420);
    addSceneBasics();
    initInput(canvas, uiRoot); fxInit(uiRoot); ui.init(uiRoot); adminInit(uiRoot); screensInit(uiRoot);
    applySettings(); onResize(); addEventListener('resize', onResize);
    addEventListener('pointerdown', () => audioUnlock(), { passive: true }); addEventListener('keydown', () => audioUnlock());
    bootMsg('Raising the Spire…');
    await new Promise((r) => setTimeout(r, 30));
    enterArea('lanternfall', { title: true });
    const b = document.getElementById('boot'); b.style.opacity = 0; setTimeout(() => b.remove(), 700);
    titleScreen();
    requestAnimationFrame(loop);
  } catch (e) { console.error(e); bootMsg('Something went wrong loading the game: ' + (e.message || e)); }
}
function addSceneBasics() { G.scene.add(hemi, amb, sun, sun.target, sky); }
function onResize() { G.renderer.setSize(innerWidth, innerHeight, false); G.camera.aspect = innerWidth / innerHeight; G.camera.updateProjectionMatrix(); }
function applySettings() {
  const S = G.settings; setVolume('music', S.music); setVolume('sfx', S.sfx); setCamSpeed(S.camSpeed);
  const touch = matchMedia('(pointer: coarse)').matches; const q = S.graphics === 'auto' ? (touch ? 'medium' : 'high') : S.graphics;
  G.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, q === 'high' ? 2 : q === 'medium' ? 1.5 : 1));
  G.renderer.shadowMap.enabled = q !== 'low'; sun.castShadow = q !== 'low'; const sz = q === 'high' ? 2048 : 1024;
  if (sun.shadow.mapSize.x !== sz) { sun.shadow.mapSize.set(sz, sz); sun.shadow.map?.dispose(); sun.shadow.map = null; }
  G.quality = q; saveSettings(S); onResize();
}
G.applySettings = applySettings;
G.setTouch = (on) => setTouch(on);
G.openSettingsFromTitle = () => { G.save ? ui.open('settings') : settingsNoSave(); };
function settingsNoSave() { const s = G.save; G.save = { gild: 0, bag: [], stacks: {}, eq: {}, level: 1 }; ui.open('settings'); G.save = s; }

// ---- the day (48 minutes; dawn, noon, dusk and midnight last 3 minutes each) ------------------------------------
const WIN = { midnight: 0, dawn: 0.25, noon: 0.5, dusk: 0.75 };
const half = () => (D.settings.day.windows_min / 2) / G.day.lengthMin;
G.dayWindow = () => { const t = G.day.t; for (const [k, c] of Object.entries(WIN)) { let d = Math.abs(t - c); d = Math.min(d, 1 - d); if (d <= half()) return k; } return null; };
G.setDayWindow = (k) => { if (WIN[k] != null) G.day.t = WIN[k]; };
G.isNight = () => G.day.t < 0.22 || G.day.t > 0.78;
G.dayName = () => { const w = G.dayWindow(); const t = G.day.t; const h = Math.floor(t * 24), m = Math.floor((t * 24 - h) * 60); const clock = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`; const n = w ? w[0].toUpperCase() + w.slice(1) : t < 0.25 ? 'Night' : t < 0.5 ? 'Morning' : t < 0.75 ? 'Afternoon' : 'Evening'; return `${n} · ${clock}`; };
const cA = new THREE.Color(), cB = new THREE.Color(), cC = new THREE.Color();
let weather = null, dark = 0, blindT = 0;
function updateDay(dt) {
  if (!G.day.frozen) G.day.t = (G.day.t + dt / (G.day.lengthMin * 60)) % 1;
  const A = G.area; if (!A) return;
  const ang = (G.day.t - 0.25) * TAU; const el = Math.sin(ang); const day = clamp(el * 1.6 + 0.35, 0, 1); const golden = clamp(1 - Math.abs(el) * 3.2, 0, 1);
  const P = G.player; const cx = P ? P.pos.x : 0, cz = P ? P.pos.z : 0, cy = P ? P.pos.y : 0;
  sun.position.set(cx + Math.cos(ang) * 80 + 30, cy + Math.max(18, Math.abs(el) * 120), cz + 40); sun.target.position.set(cx, cy, cz); sun.target.updateMatrixWorld();
  sky.position.set(G.camera.position.x, 0, G.camera.position.z);
  const lightMul = (G.admin.light ?? 1) * (1 - dark * 0.75);
  sun.intensity = (0.15 + day * 1.55) * lightMul; hemi.intensity = (0.32 + day * 0.55) * lightMul; amb.intensity = (0.14 + (A.theme?.ambient ?? 0)) * lightMul + (A.kind === 'town' ? 0.06 : 0);
  sun.color.setHex(0xfff0d8).lerp(cA.setHex(0xff9a50), golden * 0.7); if (el < 0) sun.color.setHex(0x8aa0d8);
  // sky and fog: the area's own colours by day, warm at dawn and dusk, deep blue at night
  const skyDay = cA.set(A.sky ?? 0x8fc4ea), night = cB.setHex(0x0e1428), warm = cC.setHex(0xe8905a);
  const top = skyDay.clone().multiplyScalar(0.75).lerp(warm, golden * 0.35).lerp(night, 1 - day);
  const bot = new THREE.Color(A.fog ?? 0xbcd8ea).lerp(warm, golden * 0.55).lerp(cB.setHex(0x1a2038), 1 - day);
  let fogNear = 70, fogFar = A.kind === 'town' ? 260 : 430;
  if (weather === 'blizzard') { bot.lerp(cA.setHex(0xe8eef4), 0.85); fogNear = 2; fogFar = 26; }
  if (weather === 'sandstorm') { bot.lerp(cA.setHex(0xd8b880), 0.85); fogNear = 3; fogFar = 40; }
  if (dark > 0) { bot.lerp(cA.setHex(0x05060a), dark); top.lerp(cA, dark); fogFar = lerp(fogFar, 30, dark); }
  fogFar /= Math.max(0.05, G.admin.fog || 1) ** 0.5; fogNear = Math.min(fogNear, fogFar * 0.5);
  skyMat.uniforms.top.value.copy(top); skyMat.uniforms.bot.value.copy(bot); skyMat.uniforms.sunDir.value.set(Math.cos(ang), el, 0.4); skyMat.uniforms.sunCol.value.setHex(el > -0.05 ? 0xfff0c0 : 0x9ab0ff);
  G.scene.fog.color.copy(bot); G.scene.fog.near = fogNear; G.scene.fog.far = fogFar * (G.quality === 'low' ? 0.75 : 1);
  G.renderer.setClearColor(bot);
}

// ---- areas and travel -----------------------------------------------------------------------------------
function disposeArea() {
  const A = G.area; if (!A) return;
  clearCombat(); for (const d of G.drops) G.scene.remove(d.mesh); G.drops.length = 0; fxClear();
  A.dispose(); G.area = null; G.chests.length = 0; ui.bossBar(null); weather = null; dark = 0;
}
function enterArea(id, o = {}) {
  disposeArea();
  const A = buildArea(id, o); G.area = A; riteArea(A);
  fxReattach(); G.player?.trail.reattach(); G.player?.trail2.reattach();
  curZone = null; lastSafe = null;
  return A;
}
let travelling = false;
G.travel = (id, o = {}) => {
  if (travelling) return; travelling = true; const fade = document.createElement('div'); fade.className = 'fade'; document.body.append(fade);
  requestAnimationFrame(() => (fade.style.opacity = 1)); sfx('gate'); ui.close(); ui.closeDialog();
  setTimeout(() => {
    try {
      const P = G.player; const keep = o.spot === 'here' && P ? P.pos.clone() : null;
      enterArea(id, o); placePlayer(o.spot, keep);
      if (G.area.kind === 'town') G.save.where = G.area.id; G.saveSoon?.();
      const A = G.area; ui.banner(A.name, A.kind === 'floor' ? `Floor ${A.floorNum} · Levels ${A.fd.levels[0]}–${A.fd.levels[1]}` : A.kind === 'echo' ? 'The Echo Hall' : '', A.color);
      pickMusic(true);
    } catch (e) { console.error(e); ui.toast('That way is blocked: ' + e.message); }
    fade.style.opacity = 0; setTimeout(() => fade.remove(), 600); travelling = false;
  }, 450);
};
function placePlayer(spot, keep) {
  const A = G.area, P = G.player; if (!P) return;
  let x = A.spawn.x, z = A.spawn.z, yaw = A.spawn.yaw ?? 0;
  if (keep) { x = keep.x; z = keep.z; }
  else if (spot && spot !== 'gate' && A.zones) { const zn = A.zones.find((q) => q.kind === spot) || (spot === 'boss' && A.zones.find((q) => q.kind === 'boss')); if (zn) { const s = zn.shape; const c = s.t === 'rect' ? [(s.x0 + s.x1) / 2, s.z1 - 6] : s.t === 'multi' ? [s.list[0].x, s.list[0].z] : [s.x, s.z + (s.rz || s.r || 10) * 0.6]; x = c[0]; z = c[1]; } }
  if (!G.scene.children.includes(P.root)) G.scene.add(P.root);
  P.pos.set(x, A.W.floorAt(x, z, (A.spawn.y ?? 0) + 60), z); P.body.vy = 0; P.yaw = yaw; P.camYaw = yaw; P.lock = null; P.knock = null; P.lift = null;
  P.dead = false; P.state = 'idle'; P.root.rotation.set(0, yaw, 0);
  lastSafe = P.pos.clone();
}
G.respawnAtGate = () => { placePlayer('gate'); ui.bossBar(null); for (const m of G.mobs) if (!m.dead && m.state !== 'idle') { m.go?.('leash'); } };
G.toTitle = () => { saveNow(); closeAdmin(); if (G.player) { G.scene.remove(G.player.root); G.player.dispose(); } G.player = null; G.save = null; G.slot = -1; ui.showHud(false); ui.close(); ui.closeDialog(); releasePointer(); enterArea('lanternfall', { title: true }); titleScreen(); };

// ---- starting a character --------------------------------------------------------------------------------
G.startGame = (slot) => {
  const s = loadSlot(slot); if (!s) return; G.save = s; G.slot = slot; hideScreens();
  const go = () => {
    G.camMode = 'play'; G.day.t = 0.32;
    if (G.player) { G.scene.remove(G.player.root); G.player.dispose(); }
    G.player = new Player(s); G.scene.add(G.player.root);
    G.admin.title = true; refreshTitle();
    const where = s.where === 'anvilreach' && s.unlocked.includes('f7') ? 'anvilreach' : 'lanternfall';
    if (G.area?.id !== where || G.area.title) enterArea(where); G.area.title = false;
    placePlayer('gate'); ui.showHud(true); ui.refreshHud(); pickMusic(true);
    ui.banner(G.area.name, s.level === 1 && !s.tutorial ? 'Captain Rusk is in the Training Yard' : '', G.area.color);
    if (s.creator) ui.feed('Welcome back, Creator. Hold the level badge (or press F1) for the Creator\'s Forge.', '#f2b632');
    saveNow();
  };
  if (!s.seenTale) { s.seenTale = true; playTale(s.look, { skippable: false, onDone: go }); } else go();
};
G.playTale = (skippable = true, after) => { const back = G.save ? null : after; if (G.player) ui.showHud(false); playTale(G.save?.look, { skippable, onDone: () => { if (G.player) { ui.showHud(true); pickMusic(true); } else (back || titleScreen)(); } }); };
function refreshTitle() {
  const P = G.player; if (!P) return; if (P.label) { P.root.remove(P.label); P.label = null; }
  if (G.save.creator && G.admin.title) { const s = textSprite(`${G.save.name}, the Creator`, '#f2b632', 48, 0.24); s.position.y = 2.3; P.root.add(s); P.label = s; }
}
G.refreshTitle = refreshTitle;

// ---- music ---------------------------------------------------------------------------------------------
let bossOn = null;
function pickMusic(force) {
  const A = G.area; if (!A || G.inTale) return; const mu = A.music || {};
  let id = mu.field;
  if (A.id === 'lanternfall' && G.isNight()) id = mu.night || id;
  if (curZone?.kind === 'dungeon' && mu.dungeon) id = mu.dungeon;
  if (bossOn && !bossOn.dead && bossOn.state !== 'idle' && mu.boss) id = mu.boss;
  if (G.camMode === 'title') id = 'MU_Title';
  playMusic(id); void force;
}
G.bossNotice = (m) => { bossOn = m; ui.bossBar(m); pickMusic(); };
G.bossReset = (m) => { if (bossOn === m) { bossOn = null; ui.bossBar(null); pickMusic(); } };

// ---- drops (section 9.3): a beam in the tier colour; walk near to take it ------------------------------------
G.dropItem = (id, pos) => {
  const it = D.item[id]; if (!it) return; const tier = tierOf(it); const col = it.kind === 'relic' ? 0xe65cf0 : TIER_COLOR[tier];
  const p = pos.clone(); p.x += (Math.random() - 0.5) * 1.6; p.z += (Math.random() - 0.5) * 1.6; p.y = G.area.W.floorAt(p.x, p.z, pos.y + 2);
  const g = beam(p, col, ['legendary', 'mythic'].includes(tier) ? 12 : tier === 'rare' ? 9 : 6);
  G.drops.push({ id, mesh: g, t: 0, pos: p }); sfx(tier === 'legendary' || tier === 'mythic' ? 'legendary' : 'drop');
  if (tier === 'legendary') { ui.feed(`${G.save.name} found ${it.name}!`, '#f2b632'); stingThenResume('legendary'); }
};
function updateDrops(dt) {
  const P = G.player;
  for (let i = G.drops.length - 1; i >= 0; i--) {
    const d = G.drops[i]; d.t += dt; d.mesh.userData.orb.rotation.y += dt * 3; d.mesh.userData.orb.position.y = 0.6 + Math.sin(d.t * 3) * 0.12;
    const near = P && !P.dead && Math.hypot(P.pos.x - d.pos.x, P.pos.z - d.pos.z) < 3 && Math.abs(P.pos.y - d.pos.y) < 3;
    if (near || d.t > 120) {
      if (near) { const it = D.item[d.id]; I.addItem(d.id, 1); sfx(it.kind === 'crystal' ? 'crystal' : 'pickup'); ui.toast(`You found ${it.name}.`); if (it.kind === 'relic') ui.feed(`A strange relic, faintly warm: ${it.name}.`, '#e65cf0'); saveSoon(); }
      G.scene.remove(d.mesh); d.mesh.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); G.drops.splice(i, 1);
    }
  }
}

// ---- kills (EXP, Gild, loot, bosses) ---------------------------------------------------------------------
G.onKill = (m, o = {}) => {
  if (m.isDummy || m.adminNoLoot) return; const s = G.save; const P = G.player; const def = m.def; const A = G.area;
  if (G.tutorialBoar === m) { G.tutorialBoar = null; tut.event('boarDown'); return; }
  const echo = A.kind === 'echo'; const mul = m.summoned ? 0.25 : 1;
  const ups = I.grantExp(Math.round((def.exp || 0) * mul)); void ups;
  if (!m.summoned) {
    const gold = I.gildRoll(def.gild || [0, 0]); if (gold > 0) { s.gild += gold; dmgNumber(m.pos.clone().setY(m.pos.y + m.height + 0.3), `+${gold} Gild`, 'heal'); sfx('coin', { vol: 0.6 }); }
    const items = I.rollTable(def.loot_table, { echo });
    if (G.admin.rolls) ui.toast(`Rolls: ${def.loot_table} → ${items.length ? items.map((i) => D.item[i]?.name).join(', ') : 'nothing'}`);
    for (const id of items) G.dropItem(id, m.pos);
    if (A.kind === 'floor') {
      const key = A.id; s.lastLeg[key] = (s.lastLeg[key] || 0) + 1;
      if (items.some((id) => tierOf(D.item[id]) === 'legendary')) s.lastLeg[key] = 0;
      else if (s.lastLeg[key] % 100 === 0) ui.feed(`Kills since your last legendary here: ${s.lastLeg[key]}.`);
    }
  }
  if (P.mythic === 'myth_sporeheart') { const c = m.pos.clone(); glow(c, 3, 0xa86ad8, 4); let t = 0; G.fx.push({ update(dt) { t += dt; if (Math.hypot(P.pos.x - c.x, P.pos.z - c.z) < 3) P.buffs.spore = { t: 0.3 }; return t < 4; } }); }
  riteKill(m);
  if (def.kind === 'boss' && !echo) {
    bossOn = null; ui.bossBar(null); stingThenResume('victory'); ui.banner('Victory', def.name, '#f2b632');
    if (!s.beaten.includes(def.id)) s.beaten.push(def.id);
    const fd = A.fd; const next = fd?.unlocks;
    if (next && !s.unlocked.includes(next)) { s.unlocked.push(next); const nf = D.floor[next]; setTimeout(() => ui.feed(`Floor ${nf.floor} is open: ${nf.name}.`, '#ffd9a8'), 1500); if (next === 'f7') { s.unlocked.push('anvilreach'); setTimeout(() => ui.feed('Floor 6 is open: Anvilreach.', '#ffd9a8'), 2500); } }
    // a portal home opens where the king fell
    const gx = m.pos.x, gz = m.pos.z + 4, gy = A.W.floorAt(gx, gz, m.pos.y + 3); const ringM = makeGateRing(0xf2b632); ringM.position.set(gx, gy, gz); ringM.scale.setScalar(0.6); A.root.add(ringM);
    A.interact.push({ x: gx, z: gz, y: gy, r: 3, label: 'Portal home', act: () => G.travel(fd.floor >= 7 ? 'anvilreach' : 'lanternfall') });
  } else if (def.kind === 'boss' && echo) { ui.banner('The echo fades', def.name); A.interact.push({ x: 0, z: 18, y: 0, r: 4, label: 'Back to Anvilreach', act: () => G.travel('anvilreach') }); }
  ui.refreshHud(); saveSoon();
};
G.saveSoon = saveSoon;

// ---- events from the modules ---------------------------------------------------------------------------
let blindEl = null;
G.events = (name, d = {}) => {
  const P = G.player;
  switch (name) {
    case 'fall': {
      if (!P || P.dead) break; const safe = lastSafe || new THREE.Vector3(G.area.spawn.x, G.area.spawn.y, G.area.spawn.z);
      P.pos.copy(safe); P.body.vy = 0; P.knock = null; P.lift = null;
      if (P.mythic !== 'myth_griffins_feather') { const n = Math.round(P.s.maxHp * 0.2); P.hp -= n; dmgNumber(P.pos.clone().setY(P.pos.y + 2), String(n), 'hurt'); ui.hurtFlash(); sfx('hurt'); if (P.hp <= 0) P.die(); }
      ui.toast('You fell.'); break;
    }
    case 'blind': if (P?.mythic === 'myth_last_lamp') break; blindT = 1.6; break;
    case 'snuff': if (P?.mythic === 'myth_last_lamp') break; dark = Math.max(dark, 0.6); setTimeout(() => (dark = Math.max(0, dark - 0.6)), 5000); break;
    case 'darkness': if (P?.mythic === 'myth_last_lamp') { dark = 0; break; } dark = d.on ? 0.7 : 0; break;
    case 'weather': weather = d.on ? d.kind : null; if (d.on && d.kind === 'blizzard') ui.toast('A blizzard howls in!'); if (d.on && d.kind === 'sandstorm') ui.toast('A sandstorm rises!'); break;
    case 'dummyHit': tut.event('hit'); break;
    case 'logRoll': tut.event('logRoll'); break;
    case 'lookout': ui.toast('The Spire climbs into the clouds. Far below, the lanterns of Lanternfall glow.'); break;
  }
  riteEvent(name, d);
};

// ---- Captain Rusk's tutorial (15.3) ---------------------------------------------------------------------
const TUT = ['Move with the stick, or W A S D. Walk to the first dummy.', 'Tap Attack, or click, to swing. Keep going for a four-hit combo.', 'Hold Block, or right click. It takes most of a hit, not all of it.', 'Roll through the swinging log with the Roll button, or F. Nothing hits you mid-roll.', "Sprint with Shift, or push the stick to its edge. Watch your stamina.", "Run out of stamina and you're winded: no blocks, rolls or skills. Back off and breathe.", 'This dummy boar chases where you *were*. Walk circles round it and its charge misses.', "That's it. The Spire Gate is in the plaza. Floor 1 is open."];
const tut = {
  on: false, step: 0, n: 0, t: 0,
  start() { if (G.area?.id !== 'lanternfall') return; this.on = true; this.step = 0; this.n = 0; this.t = 0; this.show(); },
  show() { const txt = TUT[this.step].replace(/\*/g, ''); ui.say('Captain Rusk', `${this.step + 1}/8 · ${txt}`, this.step === 7 ? [['Thanks, Captain', () => {}]] : [['Skip training', () => this.end(true)]]); },
  advance() { this.step++; this.n = 0; this.t = 0; sfx('toggle_on'); if (this.step === 6) this.boar(); if (this.step >= 7) { this.step = 7; this.show(); this.end(); return; } this.show(); },
  end(skip) { this.on = false; if (G.tutorialBoar) { G.tutorialBoar.dispose(); G.mobs.splice(G.mobs.indexOf(G.tutorialBoar), 1); G.tutorialBoar = null; } G.save.tutorial = 8; saveSoon(); if (skip) ui.closeDialog(); },
  boar() { const def = D.mob.m_thicket_boar; import('./mobs.js').then(({ Mob }) => { const b = new Mob(def, 40, -9, { awake: true, dmgMul: 0.2 }); b.home = { x: 40, z: -9 }; G.mobs.push(b); G.tutorialBoar = b; b.aggro?.(); }); },
  event(e) { if (!this.on) return; if (this.step === 1 && e === 'hit') { this.n++; if (this.n >= 4) this.advance(); } if (this.step === 3 && e === 'logRoll') this.advance(); if (this.step === 6 && e === 'boarDown') this.advance(); },
  tick(dt) {
    if (!this.on) return; const P = G.player; const ax = moveAxes(); const d = G.area.trainDummies;
    if (this.step === 0 && d && Math.hypot(P.pos.x - d[0].pos.x, P.pos.z - d[0].pos.z) < 3.5) this.advance();
    if (this.step === 2) { if (P.blocking) this.t += dt; if (this.t > 1) this.advance(); }
    if (this.step === 4) { if (ax.sprint && P.body.moved > 0.05) this.t += dt; if (this.t > 1.5) this.advance(); }
    if (this.step === 5) { this.t += dt; if (P.winded || this.t > 8) this.advance(); }
  },
};
G.tutorial = tut;

// ---- the loop ---------------------------------------------------------------------------------------------
let last = performance.now(); let titleA = 0;
const _cv = new THREE.Vector3();
function loop(now) {
  requestAnimationFrame(loop);
  if (G.inTale) { last = now; return; }
  let dt = Math.min(0.05, (now - last) / 1000); last = now; G.realDt = dt;
  statsFrames++; statsT += dt; if (statsT > 0.5) { fps = Math.round(statsFrames / statsT); statsFrames = 0; statsT = 0; }
  dt *= G.admin.slow || 1;
  if (G.stepPause) { if (G.stepOnce) { G.stepOnce = false; dt = 1 / 60; } else dt = 0; }
  G.dt = dt; G.time += dt;
  const P = G.player, A = G.area;
  if (P && A && G.camMode === 'play') {
    // keys that open things
    if (wasPressed('menu')) { if (ui.isOpen()) ui.close(); else if (ui.dialogOpen()) ui.closeDialog(); else if (adminOpen()) closeAdmin(); else ui.open('menu'); }
    if (wasPressed('admin')) { if (isCreator()) openAdmin(); }
    if (!ui.isOpen()) { if (wasPressed('bag')) ui.open('bag'); if (wasPressed('map')) ui.open('map'); if (wasPressed('skills')) ui.open('bag', 'Skills'); if (wasPressed('gear')) ui.open('bag', 'Gear'); }
    updateDay(dt);
    if (G.admin.freecam) freecam(dt); else P.update(dt);
    if (G.admin.overview) { G.camera.position.set(P.pos.x, P.pos.y + 230, P.pos.z + 1); G.camera.lookAt(P.pos.x, P.pos.y, P.pos.z); }
    const px = P.pos.x, pz = P.pos.z;
    for (const m of G.mobs) { if (m.dead || m.state !== 'idle' || Math.hypot(m.pos.x - px, m.pos.z - pz) < 150) m.update(dt); }
    updateProjectiles(dt); A.update(dt); updateDrops(dt);
    interactions(); zones(dt); hazards(dt); safeSpot(dt); riteTick(dt); tut.tick(dt);
    if (blindT > 0) { blindT -= dt; if (!blindEl) { blindEl = document.createElement('div'); blindEl.style.cssText = 'position:fixed;inset:0;background:#fffbe8;pointer-events:none;z-index:3;transition:opacity .3s'; document.body.append(blindEl); } blindEl.style.opacity = clamp(blindT / 1.2, 0, 0.92); } else if (blindEl) { blindEl.remove(); blindEl = null; }
    if (P.buffs) { if (weather === 'blizzard' && A.id === 'f3') P.buffs.blizzard = { t: 0.3 }; }
    ui.frame(G.realDt); adminFrame(G.realDt); saveTick(G.realDt);
  } else {
    // title and customizer: the plaza at dusk
    G.day.t = 0.72; updateDay(0); titleA += dt * 0.06; if (A) A.update(dt);
    const cam = G.camera;
    // portrait phones: a wider lens with the wayfarer in the top half, above the card
    const portrait = innerHeight > innerWidth, custom = G.camMode === 'custom' && G.previewModel;
    if (custom) { G.previewModel.rotation.y += dt * 0.8; if (portrait) { cam.position.set(0, 1.1, 14.8); cam.lookAt(0, -0.3, 10); } else { cam.position.set(0, 1.5, 13.6); cam.lookAt(-1.1, 1.05, 10); } }
    else { cam.position.set(Math.sin(titleA) * 34, 13, Math.cos(titleA) * 34); _cv.set(0, 6, 0); cam.lookAt(_cv); }
    const fov = custom && portrait ? 66 : 55;
    if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
  }
  fxUpdate(dt); endFrame();
  G.renderer.render(G.scene, G.camera);
}
function freecam(dt) {
  const cam = G.camera; const P = G.player; const ax = moveAxes(); P.camYaw -= In.lookX * 0.004 * G.settings.camSpeed; P.camPitch = clamp(P.camPitch + In.lookY * 0.003, -1.4, 1.4);
  const f = new THREE.Vector3(Math.sin(P.camYaw) * Math.cos(P.camPitch), -Math.sin(P.camPitch), Math.cos(P.camYaw) * Math.cos(P.camPitch)); const r = new THREE.Vector3(-Math.cos(P.camYaw), 0, Math.sin(P.camYaw));
  const sp = (ax.sprint ? 40 : 14) * dt; cam.position.addScaledVector(f, -ax.y * sp).addScaledVector(r, ax.x * sp); if (ax.up) cam.position.y += sp; if (In.keys.has('ControlLeft')) cam.position.y -= sp;
  cam.lookAt(cam.position.clone().add(f));
}

// The nearest thing to use, and the use key
function interactions() {
  const P = G.player, A = G.area; if (P.dead || ui.isOpen()) { ui.prompt(null); return; }
  let best = null, bd = 1e9;
  for (const it of A.interact) { const d = Math.hypot(P.pos.x - it.x, P.pos.z - it.z); if (d < it.r && d < bd && Math.abs(P.pos.y - (it.y ?? P.pos.y)) < 3.5) { bd = d; best = it; } }
  ui.prompt(best);
  if (best && wasPressed('interact')) { sfx('ui'); best.act(); }
}
// Zone banners and music
function zones(dt) {
  zoneT -= dt; if (zoneT > 0) return; zoneT = 0.3;
  const A = G.area, P = G.player; const z = A.zoneAt?.(P.pos.x, P.pos.z) || null;
  if (z !== curZone) { const prev = curZone; curZone = z; if (z && (!prev || prev.name !== z.name)) ui.banner(z.name, A.kind === 'floor' ? A.name : '', A.color); pickMusic(); }
  else if (G.area.id === 'lanternfall') pickMusic();
}
// The bog (3% a second), lava streams, deep falls
function hazards(dt) {
  const A = G.area, P = G.player; if (P.dead || G.admin.god) return;
  let dps = 0;
  if (A.bog && P.body.onGround && P.body.floorTag !== 'safe' && P.pos.y < A.W.waterY + 0.2) for (const z of A.bog) if (z.sdf(P.pos.x, P.pos.z) < 0) { dps = 0.03; break; }
  for (const h of A.hazards || []) if (P.pos.x > h.x0 && P.pos.x < h.x1 && P.pos.z > h.z0 && P.pos.z < h.z1 && P.body.onGround) dps = Math.max(dps, h.dps);
  if (dps > 0) { bogT += dt; if (bogT >= 0.5) { bogT = 0; P.takeHit(P.s.maxHp * dps * 0.5, null, { unblockable: true }); } } else bogT = 0;
}
function safeSpot(dt) {
  safeT -= dt; if (safeT > 0) return; safeT = 0.5; const P = G.player, A = G.area;
  if (!P.body.onGround || P.dead || P.lift) return; if (A.W.inVoid(P.pos.x, P.pos.z) && !P.body.floorObj) return;
  if (P.body.floorObj && !P.body.floorObj.active) return; if (P.body.floorTag === 'icebridge') return;
  if (A.bog && P.body.floorTag !== 'safe') for (const z of A.bog) if (z.sdf(P.pos.x, P.pos.z) < 0) return;
  (lastSafe ||= new THREE.Vector3()).copy(P.pos);
}
G.placeChestHere = (tier) => { const P = G.player, A = G.area; const x = P.pos.x + Math.sin(P.yaw) * 3, z = P.pos.z + Math.cos(P.yaw) * 3; placeChests({ chestDefs: [{ tier, x, z, y: A.W.floorAt(x, z, P.pos.y + 2) }], root: A.root, W: A.W, dyn: A.dyn }); };
G.statsText = () => { const r = G.renderer.info.render; const P = G.player; return `${fps} fps\ndraws ${r.calls}  tris ${(r.triangles / 1000).toFixed(0)}k\nmobs ${G.mobs.filter((m) => !m.dead).length}  fx ${G.fx.length}\nx ${P.pos.x.toFixed(1)} y ${P.pos.y.toFixed(1)} z ${P.pos.z.toFixed(1)}\n${G.area?.id} ${G.dayName()}`; };

boot();
void spawnGroup; void isGear; void TIER_NAME; void pct; void smooth; void ring; void burst; void audioUnlock;

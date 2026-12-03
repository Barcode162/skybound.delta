// 3.1 The opening film: eight shots, played in the game's own engine with its own models. "The Tale".
import * as THREE from 'three';
import { G } from './state.js';
import { D } from './data.js';
import { sfx, playMusic } from './audio.js';
import { el } from './util.js';
import { makeHumanoid, makeWeapon, makeMob, makeGateRing, mat, GEO } from './models.js';

const SHOTS = [
  { t: 5, say: 'Before the Spire had floors, before Lanternfall had lanterns, there was a blade.' },
  { t: 7, say: 'It was bound to one bearer, and it became every sword its bearer found.' },
  { t: 8, say: 'With it, the first climber carved the Spire: floor by floor, king by king.' },
  { t: 7, say: 'At the top he made a promise. The blade would pass only to his line.' },
  { t: 7, say: 'It passes still. Only one holds it now: the Creator.' },
  { t: 6, say: 'The rest of us were given the Spire.' },
  { t: 7, say: 'Every story begins here: at the bottom, with a plain sword and a long way up.' },
  { t: 6, say: 'Climb.' },
];

export function playTale(look, { skippable = true, onDone } = {}) {
  const prevScene = G.scene, prevCam = G.camera;
  const scene = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 2000);
  const hemi = new THREE.HemisphereLight(0xbfd0ff, 0x302018, 0.95); scene.add(hemi);
  const rim = new THREE.DirectionalLight(0x9fb4ff, 0.7); rim.position.set(-20, 18, -30); scene.add(rim); // moonlight so the dark shots still read
  const sun = new THREE.DirectionalLight(0xffe0b0, 1.4); sun.position.set(20, 40, 10); scene.add(sun);
  scene.background = new THREE.Color(0x000000); scene.fog = new THREE.Fog(0x000000, 30, 300);
  G.scene = scene; G.camera = cam; G.inTale = true;
  playMusic('MU_TheTale');
  // ---- the set pieces
  const groups = SHOTS.map(() => { const g = new THREE.Group(); g.visible = false; scene.add(g); return g; });
  // 2: a sword on a stone becomes another sword, and another
  const stone = new THREE.Mesh(GEO.box(1.6, 0.8, 1.1), mat(0x6a645a)); stone.position.y = 0.4; groups[1].add(stone);
  const swords = D.items.filter((i) => i.kind === 'weapon').filter((_, i) => i % 9 === 0).slice(0, 7); let swordMesh = null; let swordI = 0;
  const putSword = () => { if (swordMesh) groups[1].remove(swordMesh); swordMesh = makeWeapon(swords[swordI % swords.length], null, { cls: swords[swordI % swords.length].class }); swordMesh.rotation.z = Math.PI / 2; swordMesh.position.set(-0.6, 0.86, 0); groups[1].add(swordMesh); swordI++; };
  putSword();
  // 3: a cloaked climber fights shadow beasts up a dark tower
  const tower = new THREE.Group(); for (let i = 0; i < 12; i++) { const c = new THREE.Mesh(GEO.cyl(9 - i * 0.4, 9.4 - i * 0.4, 4, 10), mat(i % 2 ? 0x2a2630 : 0x34303a)); c.position.y = i * 4 + 2; tower.add(c); } groups[2].add(tower);
  const climber = makeHumanoid({ main: 0x2a2a34, second: 0x1a1a22, trim: 0xd8b060, hair: 1, hairColor: 0x2a1a10, cape: 0x2a2a34, scarf: [0x2a2a34, 0xd8b060] });
  const cw = makeWeapon(null, null, { cls: 'longsword' }); cw.rotation.x = Math.PI / 2; climber.j.wR.add(cw); groups[2].add(climber.root);
  const shadows = []; for (let i = 0; i < 4; i++) { const m = makeMob(D.mobs[[2, 9, 17, 24][i] % D.mobs.length]); m.root.traverse((o) => { if (o.isMesh) o.material = new THREE.MeshBasicMaterial({ color: 0x0a0812 }); }); groups[2].add(m.root); shadows.push(m); }
  // 4: at the summit he plants the blade; light pours down the tower
  const summit = new THREE.Mesh(GEO.cyl(5, 6, 2, 10), mat(0x4a4450)); summit.position.y = 1; groups[3].add(summit);
  const planter = makeHumanoid({ main: 0x2a2a34, second: 0x1a1a22, trim: 0xd8b060, hair: 1, hairColor: 0x2a1a10, cape: 0x2a2a34 }); planter.root.position.set(0, 2, 0.8); groups[3].add(planter.root);
  const planted = makeWeapon(null, null, { cls: 'greatsword' }); planted.position.set(0, 2.9, -0.3); planted.rotation.x = Math.PI; groups[3].add(planted);
  const pour = new THREE.Mesh(new THREE.CylinderGeometry(1, 7, 80, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe0a0, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); pour.position.y = -38; groups[3].add(pour);
  // 5: hands passing the blade down the years
  const line = []; for (let i = 0; i < 5; i++) { const h = makeHumanoid({ main: [0x5a4a6a, 0x4a5a6a, 0x6a4a3a, 0x3a5a4a, 0x2a2a34][i], second: 0x3a2a1c, trim: 0xd8b060, hair: i, hairColor: [0xb8b8b8, 0x6a4a2a, 0x3a2a1c, 0x1a1410, 0x2a1a10][i] }); h.root.position.set(-8 + i * 4, 0, 0); h.root.rotation.y = Math.PI / 2; h.j.sR.rotation.x = -1.2; groups[4].add(h.root); line.push(h); }
  const passed = makeWeapon(null, null, { cls: 'longsword' }); const edge = new THREE.Mesh(GEO.box(0.012, 1.0, 0.05), new THREE.MeshBasicMaterial({ color: 0xffe08a })); edge.position.set(-0.045, 0.6, 0); edge.visible = false; passed.add(edge); passed.rotation.z = -Math.PI / 2; groups[4].add(passed);
  const ground5 = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), mat(0x2a2422)); ground5.rotation.x = -Math.PI / 2; groups[4].add(ground5);
  // 6: the Spire over a valley at night, Lanternfall's lights at its foot
  const spire = new THREE.Group(); for (let i = 0; i < 20; i++) { const c = new THREE.Mesh(GEO.cyl(18 - i * 0.8, 19 - i * 0.8, 14, 10), mat(0x24202c)); c.position.y = i * 14 + 7; spire.add(c); } spire.position.set(0, 0, -60); groups[5].add(spire);
  const valley = new THREE.Mesh(new THREE.PlaneGeometry(800, 800, 40, 40), new THREE.MeshLambertMaterial({ color: 0x1a2a1c, flatShading: true })); valley.rotation.x = -Math.PI / 2; const vp = valley.geometry.attributes.position; for (let i = 0; i < vp.count; i++) { const x = vp.getX(i), y = vp.getY(i); const r = Math.hypot(x, y + 60); vp.setZ(i, r > 120 ? (r - 120) * 0.25 + Math.sin(x * 0.05) * 6 : 0); } valley.geometry.computeVertexNormals(); groups[5].add(valley);
  const lights = new THREE.BufferGeometry(); const lp = []; for (let i = 0; i < 90; i++) { const a = Math.random() * Math.PI * 2, r = 24 + Math.random() * 18; lp.push(Math.cos(a) * r, 0.6, -20 + Math.sin(a) * r * 0.6); } lights.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); groups[5].add(new THREE.Points(lights, new THREE.PointsMaterial({ color: 0xffc070, size: 1.4 })));
  const stars = new THREE.BufferGeometry(); const sp = []; for (let i = 0; i < 500; i++) { const a = Math.random() * Math.PI * 2, e = Math.random() * 1.2 + 0.1; sp.push(Math.cos(a) * Math.cos(e) * 900, Math.sin(e) * 900, Math.sin(a) * Math.cos(e) * 900); } stars.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); groups[5].add(new THREE.Points(stars, new THREE.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false })));
  // 7–8: dawn; your Wayfarer wakes beside the Spire Gate with a plain sword in the grass
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), mat(0x5c9a46)); grass.rotation.x = -Math.PI / 2; groups[6].add(grass);
  const lk = look || { skin: 0xe8b88e, hair: 0, hairColor: 0x3a2a1c, face: 0, eye: 0x2a2a2a, dyes: [0x4a6a8a, 0x7a5432, 0xd8b060] };
  const me = makeHumanoid({ skin: lk.skin, main: lk.dyes[0], second: lk.dyes[1], trim: lk.dyes[2], hair: lk.hair, hairColor: lk.hairColor, eyeColor: lk.eye, face: lk.face, scarf: [lk.dyes[0], lk.dyes[2]], sheath: true });
  me.root.position.set(0, 0.2, 2); me.root.rotation.x = -Math.PI / 2; groups[6].add(me.root);
  const plain = makeWeapon(D.item.w_iron_longsword, null, { cls: 'longsword' }); plain.rotation.z = Math.PI / 2; plain.position.set(1.1, 0.05, 2.2); groups[6].add(plain);
  const gate = makeGateRing(0xe2742c); gate.position.set(0, 0, -4); groups[6].add(gate);
  for (let i = 0; i < 30; i++) { const t = new THREE.Mesh(GEO.cone(0.8 + Math.random(), 3 + Math.random() * 3, 6), mat(0x2f6a32)); const a = Math.random() * Math.PI * 2, r = 14 + Math.random() * 20; t.position.set(Math.cos(a) * r, 1.5, Math.sin(a) * r); groups[6].add(t); }

  // ---- the overlay
  const ov = el('div', 'tale'); const lineEl = el('div', 'line'); const card = el('div', 'title-card', 'SWORDBOUND'); ov.append(lineEl, card);
  const fade = el('div', 'fade'); document.body.append(fade);
  if (skippable) { const sk = el('button', 'skip', 'Skip'); sk.onclick = () => finish(); ov.append(sk); }
  document.getElementById('ui').append(ov);
  let shot = -1, t = 0, done = false; let raf = 0; let last = performance.now();
  const next = () => {
    shot++; t = 0; if (shot >= SHOTS.length) return finish();
    groups.forEach((g, i) => (g.visible = i === shot || (shot === 7 && i === 6)));
    lineEl.style.opacity = 0; setTimeout(() => { lineEl.textContent = SHOTS[shot].say; lineEl.style.opacity = 1; }, 400);
    fade.style.opacity = 1; setTimeout(() => (fade.style.opacity = 0), 350);
    const bg = [0x000000, 0x120e16, 0x0e0c16, 0x1a1420, 0x16121a, 0x0a0e1e, 0xf0b888, 0xf0c898][shot]; scene.background.setHex(bg); scene.fog.color.setHex(bg);
    hemi.intensity = [0, 0.5, 0.35, 0.7, 0.55, 0.3, 0.9, 1][shot]; sun.intensity = [0, 1.2, 0.5, 1.4, 1, 0.2, 1.6, 1.8][shot];
    if (shot === 0) sfx('bell', { pitch: 0.5 });
    if (shot === 7) { sfx('gate'); setTimeout(() => (card.style.opacity = 1), 600); }
  };
  const frame = (now) => {
    if (done) return; raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
    const k = t / SHOTS[shot].t;
    switch (shot) {
      case 1: cam.position.set(Math.cos(t * 0.3) * 3.2, 1.6, Math.sin(t * 0.3) * 3.2); cam.lookAt(0, 0.8, 0); if (Math.floor(t / 1.1) + 1 > swordI) { putSword(); sfx('crystal', { pitch: 0.6 + swordI * 0.05 }); } break;
      case 2: { const y = 2 + k * 40; const a = t * 0.9; climber.root.position.set(Math.cos(a) * 10.5, y, Math.sin(a) * 10.5); climber.root.rotation.y = -a; climber.j.sR.rotation.x = -1.5 + Math.sin(t * 9) * 1.3;
        shadows.forEach((m, i) => { const b = a + 0.5 + i * 0.25; m.root.position.set(Math.cos(b) * 10.8, y + 0.2 - i * 0.6, Math.sin(b) * 10.8); m.root.rotation.y = -b + Math.PI; });
        cam.position.set(Math.cos(a - 0.6) * 22, y + 4, Math.sin(a - 0.6) * 22); cam.lookAt(climber.root.position); if (Math.floor(t * 1.6) !== Math.floor((t - dt) * 1.6)) sfx('swing'); break; }
      case 3: cam.position.set(Math.sin(t * 0.2) * 9, 4 + k * 2, 9); cam.lookAt(0, 2.6, 0); planted.position.y = Math.max(2.4, 3.4 - k * 3); pour.material.opacity = Math.min(0.6, Math.max(0, (k - 0.35) * 1.4)); break;
      case 4: { const seg = Math.min(3.99, k * 4.4); const i = Math.floor(seg), f = seg - i; const ax = -8 + i * 4, bx = -8 + (i + 1) * 4; passed.position.set(ax + (bx - ax) * f + 0.6, 1.2, 0.4); edge.visible = i >= 3; cam.position.set(-6 + k * 12, 2.2, 7); cam.lookAt(passed.position); break; }
      case 5: cam.position.set(0, 40 + k * 30, 150 + k * 80); cam.lookAt(0, 80, -60); break;
      case 6: { const wake = Math.min(1, Math.max(0, (k - 0.35) * 2)); me.root.rotation.x = -Math.PI / 2 * (1 - wake); me.root.position.y = 0.2 * (1 - wake); cam.position.set(3.4 - k, 1.4 + k, 5.5); cam.lookAt(0, 0.6, 1); break; }
      case 7: cam.position.set(0, 2 + k, 8 + k * 4); cam.lookAt(0, 2.6, -4); gate.userData.disc.material.opacity = 0.3 + Math.sin(t * 6) * 0.15 + k * 0.3; gate.userData.glow.rotation.z = t; break;
      default: cam.position.set(0, 2, 6); cam.lookAt(0, 1, 0);
    }
    cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix();
    if (t >= SHOTS[shot].t) next();
    G.renderer.render(scene, cam);
  };
  function finish() {
    if (done) return; done = true; cancelAnimationFrame(raf); fade.style.opacity = 1;
    setTimeout(() => { ov.remove(); scene.traverse((o) => { if (o.geometry && !o.geometry.userData?.cached) o.geometry.dispose?.(); }); G.scene = prevScene; G.camera = prevCam; G.inTale = false; fade.style.opacity = 0; setTimeout(() => fade.remove(), 600); onDone?.(); }, 450);
  }
  next(); raf = requestAnimationFrame(frame);
}

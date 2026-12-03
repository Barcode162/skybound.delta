// Visual feedback: damage numbers, sparks, telegraphs on the ground, rings, loot beams, the swing trail.
import * as THREE from 'three';
import { G } from './state.js';
import { el } from './util.js';

const _v = new THREE.Vector3();
let numRoot; const nums = [];
export function fxInit(uiRoot) {
  numRoot = el('div'); numRoot.style.cssText = 'position:absolute;inset:0;overflow:hidden;pointer-events:none'; uiRoot.appendChild(numRoot);
  // One particle system for every spark (one draw call)
  const N = 600; const geo = new THREE.BufferGeometry();
  P.pos = new Float32Array(N * 3); P.col = new Float32Array(N * 3); P.vel = new Float32Array(N * 3); P.life = new Float32Array(N); P.n = N;
  geo.setAttribute('position', new THREE.BufferAttribute(P.pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(P.col, 3));
  P.pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.22, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending }));
  P.pts.frustumCulled = false; G.scene.add(P.pts);
}
export function fxReattach() { if (P.pts && P.pts.parent !== G.scene) G.scene.add(P.pts); }
const P = { i: 0 };

export function dmgNumber(pos, text, cls = '') {
  let d = nums.find((n) => !n.alive);
  if (!d) { if (nums.length > 40) d = nums[0]; else { d = { e: el('div', 'dmg') }; numRoot.appendChild(d.e); nums.push(d); } }
  d.alive = true; d.t = 0; d.p = pos.clone(); d.p.y += 0.3; d.jx = (Math.random() - 0.5) * 30; d.e.className = 'dmg ' + cls; d.e.textContent = text; d.e.style.display = 'block';
}
export function burst(pos, color = 0xffd27a, n = 12, speed = 4, up = 2) {
  const c = new THREE.Color(color);
  for (let k = 0; k < n; k++) {
    const i = P.i = (P.i + 1) % P.n;
    P.pos[i * 3] = pos.x; P.pos[i * 3 + 1] = pos.y; P.pos[i * 3 + 2] = pos.z;
    P.vel[i * 3] = (Math.random() - 0.5) * speed; P.vel[i * 3 + 1] = Math.random() * up + 0.5; P.vel[i * 3 + 2] = (Math.random() - 0.5) * speed;
    P.col[i * 3] = c.r; P.col[i * 3 + 1] = c.g; P.col[i * 3 + 2] = c.b; P.life[i] = 0.4 + Math.random() * 0.4;
  }
}
// Expanding ring on the ground
export function ring(pos, r0, r1, color = 0xffffff, dur = 0.5, y = 0.1) {
  const m = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 40), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(pos.x, pos.y + y, pos.z); G.scene.add(m);
  G.fx.push({ t: 0, dur, update(dt) { this.t += dt; const k = this.t / dur; const r = r0 + (r1 - r0) * k; m.scale.setScalar(r); m.material.opacity = 0.8 * (1 - k); return this.t < dur; }, dispose() { G.scene.remove(m); m.geometry.dispose(); m.material.dispose(); } });
}
// A flash of light on the ground (healing, skills)
export function glow(pos, r, color, dur = 0.6) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(1, 28), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending }));
  m.rotation.x = -Math.PI / 2; m.position.set(pos.x, pos.y + 0.08, pos.z); m.scale.setScalar(r); G.scene.add(m);
  G.fx.push({ t: 0, update(dt) { this.t += dt; m.material.opacity = 0.6 * (1 - this.t / dur); return this.t < dur; }, dispose() { G.scene.remove(m); m.geometry.dispose(); m.material.dispose(); } });
}

// Telegraphs (section 5.6: every attack tells you first). shape: {type:'circle'|'sector'|'rect'|'ring', ...}
const teleMat = () => new THREE.MeshBasicMaterial({ color: 0xff3a20, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false });
export function telegraph(shape, dur) {
  const group = new THREE.Group(); let edge, fill;
  if (shape.type === 'circle' || shape.type === 'ring') {
    edge = new THREE.Mesh(new THREE.RingGeometry(shape.r * 0.94, shape.r, 40), teleMat()); edge.material.opacity = 0.7;
    fill = new THREE.Mesh(shape.type === 'ring' ? new THREE.RingGeometry(shape.inner || 0.01, shape.r, 40) : new THREE.CircleGeometry(shape.r, 40), teleMat());
  } else if (shape.type === 'sector') {
    const a = shape.arc; const start = Math.PI / 2 - a / 2;
    edge = new THREE.Mesh(new THREE.RingGeometry(shape.r * 0.94, shape.r, 32, 1, start, a), teleMat()); edge.material.opacity = 0.7;
    fill = new THREE.Mesh(new THREE.CircleGeometry(shape.r, 32, start, a), teleMat());
  } else { // rect from the origin forward (+z local) length l, width w
    const g = new THREE.PlaneGeometry(shape.w, shape.l); g.translate(0, shape.l / 2, 0);
    fill = new THREE.Mesh(g, teleMat()); const ge = new THREE.EdgesGeometry(g); edge = new THREE.LineSegments(ge, new THREE.LineBasicMaterial({ color: 0xff5a30 }));
  }
  // Flat on the ground: the shape's local +Y becomes the group's forward (+Z), then the group turns to the attacker's yaw
  for (const m of [edge, fill]) { m.rotation.x = Math.PI / 2; group.add(m); }
  group.position.set(shape.x, shape.y + 0.12, shape.z); group.rotation.y = shape.yaw || 0;
  fill.scale.setScalar(shape.type === 'rect' ? 1 : 0.05);
  G.scene.add(group);
  const h = { t: 0, dur, group, done: false, update(dt) {
    this.t += dt; const k = Math.min(1, this.t / dur);
    if (shape.type === 'rect') { fill.scale.set(1, Math.max(0.02, k), 1); } else fill.scale.setScalar(Math.max(0.05, k));
    fill.material.opacity = 0.18 + 0.25 * k; return !this.done && this.t < dur + 0.15; },
    dispose() { G.scene.remove(group); group.traverse((m) => { if (m.geometry) m.geometry.dispose(); if (m.material) m.material.dispose(); }); } };
  G.fx.push(h); return h;
}

// Loot beam: a tall column of light in the tier colour
export function beam(pos, color, tall = 7) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.45, tall, 8, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  m.position.y = tall / 2; g.add(m);
  const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), new THREE.MeshBasicMaterial({ color })); orb.position.y = 0.6; g.add(orb);
  g.position.copy(pos); G.scene.add(g); g.userData.orb = orb; g.userData.col = m; return g;
}

// Swing trail (a ribbon behind the blade tip while it can hurt)
export class Trail {
  constructor(color = 0xffffff, n = 14) {
    this.n = n; this.pts = []; this.geo = new THREE.BufferGeometry();
    this.pos = new Float32Array(n * 2 * 3); this.alpha = new Float32Array(n * 2);
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    const idx = []; for (let i = 0; i < n - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } this.geo.setIndex(idx);
    this.mesh = new THREE.Mesh(this.geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.mesh.frustumCulled = false; G.scene.add(this.mesh); this.active = false;
  }
  setColor(c) { this.mesh.material.color.set(c); }
  push(a, b) { this.pts.unshift([a.clone(), b.clone()]); if (this.pts.length > this.n) this.pts.pop(); this.write(); }
  fade() { if (this.pts.length) { this.pts.pop(); this.write(); } }
  write() {
    const p = this.pos; for (let i = 0; i < this.n; i++) { const q = this.pts[Math.min(i, this.pts.length - 1)]; if (!q) { p.fill(0); break; } const [a, b] = q; p.set([a.x, a.y, a.z], i * 6); p.set([b.x, b.y, b.z], i * 6 + 3); }
    this.geo.attributes.position.needsUpdate = true; this.mesh.visible = this.pts.length > 1;
  }
  reattach() { if (this.mesh.parent !== G.scene) G.scene.add(this.mesh); }
}

export function fxUpdate(dt) {
  // damage numbers
  const cam = G.camera, w = innerWidth, h = innerHeight;
  for (const d of nums) {
    if (!d.alive) continue; d.t += dt; if (d.t > 0.9) { d.alive = false; d.e.style.display = 'none'; continue; }
    _v.copy(d.p); _v.y += d.t * 1.4; _v.project(cam);
    if (_v.z > 1) { d.e.style.display = 'none'; continue; }
    d.e.style.display = 'block';
    const x = (_v.x * 0.5 + 0.5) * w + d.jx * d.t, y = (-_v.y * 0.5 + 0.5) * h; const s = d.t < 0.1 ? 1 + (0.1 - d.t) * 5 : 1;
    d.e.style.transform = `translate(${x}px, ${y}px) translate(-50%,-50%) scale(${s})`; d.e.style.opacity = d.t > 0.6 ? (0.9 - d.t) / 0.3 : 1;
  }
  // particles
  if (P.pts) {
    for (let i = 0; i < P.n; i++) {
      if (P.life[i] <= 0) continue; P.life[i] -= dt;
      if (P.life[i] <= 0) { P.pos[i * 3 + 1] = -999; continue; }
      P.vel[i * 3 + 1] -= 9 * dt; P.pos[i * 3] += P.vel[i * 3] * dt; P.pos[i * 3 + 1] += P.vel[i * 3 + 1] * dt; P.pos[i * 3 + 2] += P.vel[i * 3 + 2] * dt;
    }
    P.pts.geometry.attributes.position.needsUpdate = true;
  }
  for (let i = G.fx.length - 1; i >= 0; i--) { const f = G.fx[i]; if (!f.update(dt)) { f.dispose?.(); G.fx.splice(i, 1); } }
}
export function fxClear() { for (const f of G.fx) f.dispose?.(); G.fx.length = 0; for (const d of nums) { d.alive = false; d.e.style.display = 'none'; } if (P.life) P.life.fill(0); }

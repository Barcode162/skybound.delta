// The world (sections 12–14): every floor laid out from its zone table, the two towns, the Echo Hall.
// Each floor is one push from its Spire Gate to its boss, ringed by cliffs, sea or chasm; each has its trick.
import * as THREE from 'three';
import { G } from './state.js';
import { D } from './data.js';
import { PhysWorld, VOID_H, moveBody } from './physics.js';
import { GEO, mat, bake, vcMat, PROPS, makeGateRing, makeTorch, makeLamp, makeBell, makeStatue, makeDummy, makeChest, makeNPC } from './models.js';
import { mulberry, hashStr, makeNoise, segDist, clamp, lerp, smooth, TAU, rand } from './util.js';
import { Mob } from './mobs.js';
import { sfx } from './audio.js';
import { burst, ring, dmgNumber, glow } from './fx.js';
import { rollTable, gildRoll, addItem } from './items.js';
import { ui } from './ui.js';

// ---- looks per floor (section 12.2 palettes) -------------------------------------------------------------
const T = (o) => ({ cliffH: 16, rimProps: [], fieldProps: [], small: [], surface: 'grass', waterY: -1000, water: 0x3a86b8, wall: 0x8a857d, wall2: 0x6f6a62, floorC: 0x7a756d, ...o });
export const THEMES = {
  f1: T({ grass: [0x5c9a46, 0x7aad4f], path: 0xb09a72, cliff: [0x8a857d, 0x6f6a62], sand: 0xdcc994, sky: 0x8fc4ea, fog: 0xbcd8ea, waterY: -0.4,
    fieldProps: [['oak', 3, 0.5], ['birch', 3, 0.35], ['bush', 3], ['rock', 1, 0.8], ['pine', 1, 0.4]], rimProps: [['pine', 3], ['oak', 2], ['birch', 2]], small: [['grass', 6], ['fern', 3], ['flower', 2, 0xe8d040], ['flower', 1, 0xe46aa0]],
    wall: 0x8a857d, wall2: 0x6a7a5a, floorC: 0x7a7562 }),
  f2: T({ grass: [0xa8502c, 0xc8742c], path: 0x9a7a52, cliff: [0x8a6a52, 0x6a5242], sky: 0xe8b888, fog: 0xe8c8a0, cliffH: 26, waterY: -0.5,
    fieldProps: [['maple', 4, 0.5], ['oak', 2, 0.5, 0xd8a030], ['bush', 2, 0, 0xa8402c], ['rock', 1, 0.8]], rimProps: [['maple', 3], ['oak', 1, 0, 0xc88a2c]], small: [['grass', 4, 0, 0xc88a3a], ['fern', 2, 0, 0xb8582c], ['flower', 1, 0xf0d060]],
    wall: 0x9a8a72, wall2: 0x7a6a52, floorC: 0x8a7a62 }),
  f3: T({ grass: [0xe8f0f6, 0xd4e2ee], path: 0xc0ccd8, cliff: [0xa8b8c8, 0x8898a8], sky: 0xc8d8e8, fog: 0xdfe9f2, surface: 'snow',
    fieldProps: [['snowpine', 4, 0.5], ['ice_spike', 1, 0.5], ['rock', 1, 0.8, 0xc8d4e0]], rimProps: [['snowpine', 4]], small: [['rock', 1, 0, 0xdde6ee]],
    wall: 0x5a7aa8, wall2: 0x4a6a98, floorC: 0x8aa0c0 }),
  f4: T({ grass: [0x2f7a3f, 0x3f8a47], path: 0x8a7a52, cliff: [0x5a6a4a, 0x4a5a3a], sand: 0xe0d0a0, sky: 0x9ad0c8, fog: 0xa8d0b8, waterY: -0.4, water: 0x2a8a98,
    fieldProps: [['jungle', 4, 0.6], ['palm', 1, 0.3], ['fern', 3], ['bush', 2, 0, 0x2f7a3a], ['rock', 1, 0.8, 0x6a7a5a]], rimProps: [['jungle', 4], ['palm', 1]], small: [['fern', 5, 0, 0x3f9a4a], ['grass', 3, 0, 0x4f9a45]],
    wall: 0x7a8a6a, wall2: 0x5a6a4a, floorC: 0x6a7a5a }),
  f5: T({ grass: [0xdcbf86, 0xe6cc96], path: 0xc8a870, cliff: [0xb8643a, 0x9a5432], sand: 0xdcbf86, sky: 0xf0d8a8, fog: 0xf0dcb0, surface: 'sand', waterY: -0.5, water: 0x3aa0b0,
    fieldProps: [['cactus', 3, 0.45], ['rock', 2, 0.8, 0xb8743a], ['dune', 2], ['bones', 1]], rimProps: [['rock', 3, 0, 0xa85a32], ['boulder', 2, 0, 0xb8643a]], small: [['rock', 1, 0, 0xc8a070], ['bones', 1]],
    wall: 0xd8b880, wall2: 0xc8a070, floorC: 0xc8aa78 }),
  f7: T({ grass: [0x4a3f5a, 0x3f4a3a], path: 0x5a4a3a, cliff: [0x3a3448, 0x2e2a3a], sky: 0x4a3a5e, fog: 0x5a4a6a, surface: 'mud', waterY: 0, water: 0x4a5a3a,
    fieldProps: [['mushroom', 3, 0.5], ['mushroom', 2, 0.5, 0x4f8abf], ['dead', 2, 0.35, 0x3a3a2a], ['rock', 1, 0.8, 0x4a4a5a]], rimProps: [['mushroom', 3, 0, 0x6a3f9f], ['dead', 2, 0, 0x2a2a22]], small: [['spore', 3], ['grass', 3, 0, 0x5a6a3a]],
    wall: 0x5a5a4a, wall2: 0x3f4a3a, floorC: 0x4a4a42 }),
  f8: T({ grass: [0x6aae58, 0x8abf5a], path: 0xc8b48a, cliff: [0x9a958a, 0x7a756a], sky: 0xa8d8f8, fog: 0xd8e8f0,
    fieldProps: [['blossom', 4, 0.45], ['bush', 2, 0, 0x5a9a4a], ['rock', 1, 0.8]], rimProps: [['blossom', 3], ['pine', 1]], small: [['flower', 4, 0xf0a8c8], ['flower', 3, 0xfff0a0], ['flower', 2, 0xffffff], ['grass', 4]],
    wall: 0xc8bca8, wall2: 0xa89a88, floorC: 0xb8ac98 }),
  f9: T({ grass: [0x3a3436, 0x2a2628], path: 0x4a4240, cliff: [0x2a2224, 0x1e1a1c], sky: 0x5a2a22, fog: 0x6a3a30, surface: 'stone', cliffH: 22, ambient: 0.16,
    fieldProps: [['dead', 3, 0.35, 0x1e1a1a], ['lava_rock', 2, 0.9], ['rock', 2, 0.8, 0x3a3436]], rimProps: [['lava_rock', 2], ['boulder', 2, 0, 0x2a2426]], small: [['rock', 1, 0, 0x2a2426], ['bones', 1]],
    wall: 0x4a4246, wall2: 0x3a3236, floorC: 0x3a3436 }),
  f10: T({ grass: [0x3a4a3a, 0x2f3a35], path: 0x5a5a62, cliff: [0x4a4f6a, 0x3a3f55], sky: 0x1e2238, fog: 0x2a2e48, surface: 'stone',
    fieldProps: [['gothic', 3, 0.35], ['gravestone', 3, 0.5], ['dead', 1, 0.35, 0x2a2630]], rimProps: [['gothic', 3], ['dead', 2, 0, 0x2a2630]], small: [['grass', 2, 0, 0x3a4a3a], ['bones', 1]],
    wall: 0x4a4f6a, wall2: 0x3a3f55, floorC: 0x44485e }),
};

// ---- the area object ------------------------------------------------------------------------------------
function newArea(id, kind, name, x0, z0, x1, z1) {
  const root = new THREE.Group(); root.name = 'area:' + id;
  const a = { id, kind, name, root, W: new PhysWorld(x0, z0, x1, z1), zones: [], corridors: [], groups: [], chestDefs: [], dyn: [], interact: [], dummies: [], npcs: [],
    surface: 'grass', gate: { x: 0, y: 0, z: 0, yaw: 0 }, spawn: { x: 0, y: 0, z: 0, yaw: 0 }, music: {}, waters: [], bounds: { x0, z0, x1, z1 }, hazards: [], safe: null };
  a.update = (dt) => { for (let i = a.dyn.length - 1; i >= 0; i--) if (a.dyn[i].update(dt) === false) a.dyn.splice(i, 1); updateSpawns(a, dt); };
  a.dispose = () => { G.scene.remove(root); root.traverse((o) => { if (o.geometry && !o.geometry.userData?.cached) o.geometry.dispose?.(); }); for (const n of a.npcs) G.scene.remove(n.root); };
  return a;
}

// ---- building helpers --------------------------------------------------------------------------------------
class Build {
  constructor(area) { this.a = area; this.W = area.W; this.stat = new THREE.Group(); this.glow = new THREE.Group(); }
  box(x0, z0, x1, z1, y0, y1, color, o = {}) {
    let b = null; if (!o.noPhys) b = this.W.addBox(x0, z0, x1, z1, y0, y1, o);
    if (!o.invisible) {
      const m = new THREE.Mesh(GEO.box(1, 1, 1), typeof color === 'object' ? color : mat(color));
      m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.scale.set(Math.abs(x1 - x0) || 0.02, Math.abs(y1 - y0) || 0.02, Math.abs(z1 - z0) || 0.02);
      if (o.dynamic) { m.castShadow = true; m.receiveShadow = true; this.a.root.add(m); } else (o.glow ? this.glow : this.stat).add(m);
      if (b) b.mesh = m; else if (o.dynamic) return { mesh: m };
    }
    return b;
  }
  // a walkable slope; axis says which way it rises
  ramp(x0, z0, x1, z1, axis, h0, h1, color, o = {}) {
    const r = this.W.addRamp(x0, z0, x1, z1, axis, h0, h1, o);
    const ax = axis.includes('x'); const L = ax ? Math.abs(x1 - x0) : Math.abs(z1 - z0), w = ax ? Math.abs(z1 - z0) : Math.abs(x1 - x0);
    const rise = h1 - h0, len = Math.hypot(L, rise), ang = Math.atan2(rise, L), th = 0.5;
    const m = new THREE.Mesh(GEO.box(1, 1, 1), mat(color)); m.position.set((x0 + x1) / 2, (h0 + h1) / 2 - th / 2, (z0 + z1) / 2);
    if (ax) { m.scale.set(len, th, w); m.rotation.z = axis === 'x' ? ang : -ang; } else { m.scale.set(w, th, len); m.rotation.x = axis === 'z' ? -ang : ang; }
    this.stat.add(m); return r;
  }
  prop(name, x, z, o = {}) {
    const g = PROPS[name](o.color); const y = o.y ?? this.W.terrain(x, z);
    g.position.set(x, y, z); g.rotation.y = o.rot ?? 0; g.scale.setScalar(o.s ?? 1); (o.glow ? this.glow : this.stat).add(g);
    if (o.r) this.W.addCircle(x, z, o.r * (o.s ?? 1), y - 3, y + (o.h ?? 5) * (o.s ?? 1));
    return g;
  }
  add(obj, glow) { (glow ? this.glow : this.stat).add(obj); return obj; }
  finish() {
    const chunks = new Map(); const S = 72;
    for (const c of [...this.stat.children]) { const k = Math.floor(c.position.x / S) + ',' + Math.floor(c.position.z / S); let g = chunks.get(k); if (!g) chunks.set(k, (g = new THREE.Group())); g.add(c); }
    const m = vcMat();
    for (const g of chunks.values()) { const mesh = new THREE.Mesh(bake(g), m); mesh.castShadow = true; mesh.receiveShadow = true; this.a.root.add(mesh); }
    if (this.glow.children.length) { const gm = new THREE.Mesh(bake(this.glow), new THREE.MeshBasicMaterial({ vertexColors: true })); this.a.root.add(gm); }
  }
}

// ---- zone shapes -----------------------------------------------------------------------------------------------
function sdfOf(s) {
  if (s.t === 'circle') return (x, z) => Math.hypot(x - s.x, z - s.z) - s.r;
  if (s.t === 'ellipse') return (x, z) => (Math.hypot((x - s.x) / s.rx, (z - s.z) / s.rz) - 1) * Math.min(s.rx, s.rz);
  if (s.t === 'rect') return (x, z) => { const dx = Math.max(s.x0 - x, 0, x - s.x1), dz = Math.max(s.z0 - z, 0, z - s.z1); if (dx > 0 || dz > 0) return Math.hypot(dx, dz); return -Math.min(x - s.x0, s.x1 - x, z - s.z0, s.z1 - z); };
  if (s.t === 'multi') return (x, z) => { let m = 1e9; for (const c of s.list) m = Math.min(m, Math.hypot(x - c.x, z - c.z) - c.r); return m; };
  if (s.t === 'seg') return (x, z) => segDist(x, z, s.ax, s.az, s.bx, s.bz).d - s.w;
  return () => 1e9;
}
function centerOf(s) { if (s.t === 'rect') return [(s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2]; if (s.t === 'multi') return [s.list[0].x, s.list[0].z]; if (s.t === 'seg') return [(s.ax + s.bx) / 2, (s.az + s.bz) / 2]; return [s.x, s.z]; }
function makeZone(z, toW, Wd, Hd, S) {
  const c = z.coords; let s;
  if (z.shape === 'pt') { const [x, zz] = toW(c[0], c[1]); s = { t: 'circle', x, z: zz, r: 15 }; }
  else if (z.shape === 'oval') { const [x, zz] = toW(c[0], c[1]); s = { t: 'ellipse', x, z: zz, rx: c[2] * Wd, rz: c[3] * Hd }; }
  else if (z.shape === 'box') { const [x0, z0] = toW(c[0], c[2]), [x1, z1] = toW(c[1], c[3]); s = { t: 'rect', x0, z0, x1, z1 }; }
  else if (z.shape === 'pts') { s = { t: 'multi', list: c[0].map(([a, b]) => { const [x, zz] = toW(a, b); return { x, z: zz, r: S.ptsR || 12 }; }) }; }
  else if (z.shape === 'line') { const [ax, az] = toW(c[1], c[0]), [bx] = toW(c[2], c[0]); s = { t: 'seg', ax, az, bx, bz: az, w: 12, gap: [toW(c[3], 0)[0], toW(c[4], 0)[0]] }; }
  const [cx, cz] = centerOf(s);
  return { id: z.id, key: z.id.replace(/^z_f\d+_/, ''), name: z.name, levels: z.levels, inside: z.inside, notes: z.notes, raw: z, shape: s, sdf: sdfOf(s), cx, cz, y: 0, kind: 'field' };
}
// "Gate (0.44, 0.90) → (0.33, 0.75) → …" into points, naming zones where no numbers are given
function parsePath(str, zones, toW) {
  const out = [];
  for (const tok of String(str || '').split('→').map((t) => t.trim()).filter(Boolean)) {
    const m = /\(([\d.]+),\s*([\d.]+)\)/.exec(tok);
    if (m) { const [x, z] = toW(+m[1], +m[2]); out.push({ x, z }); continue; }
    const t = tok.toLowerCase().replace(/^the (three )?/, '');
    const zn = zones.find((zz) => zz.name.toLowerCase() === t) || zones.find((zz) => zz.name.toLowerCase().includes(t) || t.includes(zz.name.toLowerCase()));
    if (!zn) continue;
    if (zn.shape.t === 'multi') for (const c of zn.shape.list) out.push({ x: c.x, z: c.z, zone: zn }); else out.push({ x: zn.cx, z: zn.cz, zone: zn });
  }
  return out;
}

// ---- floor-specific layouts and tricks -----------------------------------------------------------------------------
// pre(ctx): before the ground is shaped (heights, drops). build(ctx): after (walls, tricks, set pieces).
const SPECIAL = {};

SPECIAL.f1 = {
  sea: (nx, ny) => nx > 0.63, shallow: ['islets', 'fang_isle'], zoneY: {},
  pre(c) {
    // Barrow Maze: a perfect maze; the true path climbs, every dead end sinks (section 13.1)
    const z = c.Z('barrow_maze').shape; const cols = 21, rows = 5, cw = (z.x1 - z.x0) / cols, ch = (z.z1 - z.z0) / rows;
    const R = mulberry(77); const N = cols * rows; const walls = new Set(); const idx = (i, j) => j * cols + i;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { if (i < cols - 1) walls.add(idx(i, j) + '>' + idx(i + 1, j)); if (j < rows - 1) walls.add(idx(i, j) + 'v' + idx(i, j + 1)); }
    const [ex] = c.toW(0.34, 0); const ei = clamp(Math.floor((ex - z.x0) / cw), 0, cols - 1); const entry = idx(ei, rows - 1); const exit = idx(cols - 1, 3);
    const seen = new Uint8Array(N), stack = [entry], parent = new Int32Array(N).fill(-1); seen[entry] = 1;
    while (stack.length) {
      const cur = stack[stack.length - 1]; const i = cur % cols, j = (cur / cols) | 0; const nb = [];
      if (i > 0 && !seen[cur - 1]) nb.push(cur - 1); if (i < cols - 1 && !seen[cur + 1]) nb.push(cur + 1); if (j > 0 && !seen[cur - cols]) nb.push(cur - cols); if (j < rows - 1 && !seen[cur + cols]) nb.push(cur + cols);
      if (!nb.length) { stack.pop(); continue; }
      const n = nb[Math.floor(R() * nb.length)]; seen[n] = 1; parent[n] = cur; const a = Math.min(cur, n), b = Math.max(cur, n);
      walls.delete(b - a === 1 ? a + '>' + b : a + 'v' + b); stack.push(n);
    }
    const path = []; for (let k = exit; k !== -1; k = parent[k]) path.unshift(k);
    const h = new Float32Array(N).fill(-1); path.forEach((k, n) => (h[k] = n * 0.24));
    const q = [...path]; const adj = (k) => { const i = k % cols, j = (k / cols) | 0, o = []; const open = (a, b) => { const lo = Math.min(a, b), hi = Math.max(a, b); return !walls.has(hi - lo === 1 ? lo + '>' + hi : lo + 'v' + hi); }; if (i > 0 && open(k, k - 1)) o.push(k - 1); if (i < cols - 1 && open(k, k + 1)) o.push(k + 1); if (j > 0 && open(k, k - cols)) o.push(k - cols); if (j < rows - 1 && open(k, k + cols)) o.push(k + cols); return o; };
    while (q.length) { const k = q.shift(); for (const n of adj(k)) if (h[n] < 0) { h[n] = Math.max(0, h[k] - 0.18); q.push(n); } }
    const rise = (path.length - 1) * 0.24;
    c.maze = { z, cols, rows, cw, ch, walls, h, rise, entry, exit, path };
    c.Z('bandit_kings_hall').y = 6 + rise;
    c.elev = (nx, ny, y) => (nx > 0.481 && ny < 0.205 && nx < 0.7 ? 6 + rise : nx < 0.70 && ny < 0.28 ? 6 : y);
  },
  build(c) {
    const { b, toW } = c; const T = c.T; const [, wz] = toW(0, 0.28); const [g0] = toW(0.31, 0), [g1] = toW(0.37, 0); const [x0] = toW(0.03, 0), [x1] = toW(0.67, 0);
    // The Old Wall along the cliff; the gap holds the broken stair (one step is missing: jump it)
    const R = mulberry(5);
    for (let x = x0; x < x1; x += 8) { const a = x, e = Math.min(x + 8, x1); if (e > g0 && a < g1) { if (a < g0) b.box(a, wz - 2.2, g0, wz, -1, 6 + 2 + R() * 2, T.wall); if (e > g1) b.box(g1, wz - 2.2, e, wz, -1, 6 + 2 + R() * 2, T.wall); continue; } b.box(a, wz - 2.2, e, wz, -1, 6 + 1.5 + R() * 3, R() < 0.3 ? T.wall2 : T.wall); }
    const sx = (g0 + g1) / 2;
    for (let i = 0; i < 12; i++) { if (i === 6) continue; b.box(sx - 3, wz + 11 - i, sx + 3, wz + 12 - i, -0.5, 0.5 * (i + 1), i % 2 ? 0x9a958a : 0x8a857d); }
    b.box(sx - 3.6, wz + 5.5, sx - 3, wz + 12, -0.5, 1, 0x6f6a62); b.box(sx + 3, wz + 5.5, sx + 3.6, wz + 12, -0.5, 1, 0x6f6a62);
    for (let i = 0; i < 8; i++) b.prop('boulder', g0 + 1 + R() * (g1 - g0 - 2), wz + 2 + R() * 6, { s: 0.6 + R() * 0.5, r: 1.6, color: 0x7a756d });
    c.inscribe(sx + 5, wz + 6, 0);
    // The maze
    const M = c.maze, z = M.z; const base = 6, top = base + M.rise + 3.6;
    for (let j = 0; j < M.rows; j++) for (let i = 0; i < M.cols; i++) {
      const k = j * M.cols + i, h = M.h[k]; const cx0 = z.x0 + i * M.cw, cz0 = z.z0 + j * M.ch;
      if (h > 0.03) b.box(cx0, cz0, cx0 + M.cw, cz0 + M.ch, base - 0.6, base + h, M.path.includes(k) ? 0x8a8572 : 0x6f6a5a);
      if (i < M.cols - 1 && M.walls.has(k + '>' + (k + 1))) b.box(cx0 + M.cw - 0.45, cz0, cx0 + M.cw + 0.45, cz0 + M.ch, base - 1, top, T.wall2);
      if (j < M.rows - 1 && M.walls.has(k + 'v' + (k + M.cols))) b.box(cx0, cz0 + M.ch - 0.45, cx0 + M.cw, cz0 + M.ch + 0.45, base - 1, top, T.wall2);
    }
    const [ex] = toW(0.34, 0); const ei = Math.floor((ex - z.x0) / M.cw); const exz = z.z0 + 3.5 * M.ch;
    c.encl(c.Z('barrow_maze'), { h: M.rise + 3.6, color: T.wall, doors: [{ side: 's', at: z.x0 + (ei + 0.5) * M.cw, w: M.cw - 1.5 }, { side: 'e', at: exz, w: M.ch - 1.5 }] });
    c.encl(c.Z('bandit_kings_hall'), { h: 8, color: T.wall, doors: [{ side: 'w', at: exz, w: M.ch - 1.5 }], decor: 'hall' });
    // the walk between maze and hall
    // Fang Isle: arena of standing stones
    const fi = c.Z('fang_isle').shape; for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; b.prop('standing_stone', fi.x + Math.cos(a) * fi.rx * 0.82, fi.z + Math.sin(a) * fi.rz * 0.82, { rot: -a, s: 1.3, r: 0.6 }); }
  },
};

SPECIAL.f2 = {
  zoneY: { hive_crown: 24 },
  height(c, x, z, h) { const d = c.Z('pearl_dell'); const r = Math.hypot(x - d.cx, z - d.cz); if (r < 13) return Math.min(h, lerp(-1.8, h, smooth(clamp((r - 6) / 7, 0, 1)))); return h; },
  build(c) {
    const { b } = c; const T = c.T; const tw = c.Z('ember_tower').shape;
    // Ember Tower: rows of ramps; white torches mark the true way, orange ones lead to dead ends
    const climb = c.climb(tw, 24, { marker: 'torch', wall: 0x8a6a52, deck: 0x9a7a5a, chestAt: 2 });
    c.encl(c.Z('ember_tower'), { h: 34, color: 0x7a5a42, doors: [{ side: 's', at: 0, w: 8 }, { side: 'n', at: climb.exitX, w: 7, y0: 24, y1: 29 }] });
    c.inscribe(climb.firstLanding.x, climb.firstLanding.z, climb.firstLanding.y);
    // Hive Crown: honeycomb walls
    const hc = c.Z('hive_crown').shape; for (let x = hc.x0; x < hc.x1; x += 3.2) { b.box(x, hc.z0, x + 2.6, hc.z0 + 1.5, 23, 28 + Math.sin(x) * 1.5, 0xe0a030); }
    for (let z = hc.z0; z < hc.z1 - 6; z += 3.2) { b.box(hc.x0, z, hc.x0 + 1.5, z + 2.6, 23, 28, 0xd89028); b.box(hc.x1 - 1.5, z, hc.x1, z + 2.6, 23, 28, 0xd89028); }
    c.topTorch = climb.topTorch;
    // Pearl Dell: giant shells round a pool
    const pd = c.Z('pearl_dell'); for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; const g = b.prop('rock', pd.cx + Math.cos(a) * 16, pd.cz + Math.sin(a) * 16, { s: 2.2, color: 0xf0e0e8, r: 1 }); g.scale.set(2.4, 3.2, 1.2); g.rotation.y = -a; }
    c.water(pd.cx, pd.cz, 14, 0x7ad0e0);
    // Hollow Grotto: rock walls and a waterfall at its mouth
    const hg = c.Z('hollow_grotto').shape; for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; if (Math.abs(Math.cos(a - 0.3)) > 0.93) continue; b.prop('boulder', hg.x + Math.cos(a) * hg.rx, hg.z + Math.sin(a) * hg.rz, { s: 2.2, color: 0x6a5242, r: 1.4 }); }
    const wf = new THREE.Mesh(new THREE.PlaneGeometry(10, 14), new THREE.MeshBasicMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false }));
    wf.position.set(hg.x + hg.rx * 0.95, 7, hg.z); wf.rotation.y = Math.PI / 2; c.area.root.add(wf);
    c.dyn({ update: (dt) => { wf.material.opacity = 0.35 + Math.sin(G.time * 6) * 0.05; } });
  },
};

SPECIAL.f3 = {
  pre(c) {
    const bx = c.Z('crevasse_bridges').shape; c.crev = [];
    for (const [a, z0] of [[0, 0.33], [1, 0.37], [2, 0.41]]) { const [, za] = c.toW(0, z0), [, zb] = c.toW(0, z0 + 0.016); c.crev.push({ x0: bx.x0 - 2, x1: bx.x1 + 2, z0: za, z1: zb }); }
  },
  height(c, x, z, h) { for (const r of c.crev) if (x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1) return VOID_H; return h; },
  speed(c, x, z) { return c.Z('drift_fields').sdf(x, z) < 0 ? 0.9 : 1; },
  build(c) {
    const { b } = c; const T = c.T;
    // Ice bridges: crack 3 s after you step on one, reform after 10 s; cross without stopping (13.3)
    const route = c.route; const xs = [];
    for (const r of c.crev) { const zm = (r.z0 + r.z1) / 2; let best = null; for (let i = 0; i < route.length - 1; i++) { const A = route[i], B = route[i + 1]; if ((A.z - zm) * (B.z - zm) <= 0 && A.z !== B.z) { const t = (zm - A.z) / (B.z - A.z); best = A.x + (B.x - A.x) * t; } } xs.push([r, best ?? (r.x0 + r.x1) / 2]); }
    for (const [r, x] of xs) for (const off of [0, 22]) {
      const bx0 = x - 1.8 + off, bx1 = x + 1.8 + off; const br = b.box(bx0, r.z0 - 0.6, bx1, r.z1 + 0.6, -0.5, 0.15, mat(0xbfe3f5, { transparent: true, opacity: 0.85, unique: true }), { dynamic: true, tag: 'icebridge' });
      const st = { t: 0, down: 0 };
      c.dyn({ update(dt) {
        const P = G.player; if (!P) return;
        if (st.down > 0) { st.down -= dt; if (st.down <= 0) { br.active = true; br.mesh.visible = true; br.mesh.material.opacity = 0.85; st.t = 0; sfx('freeze', { vol: 0.3 }); } return; }
        if (P.body.floorObj === br || st.t > 0) st.t += dt;
        if (st.t > 0) br.mesh.material.color.setRGB(0.75 + Math.sin(st.t * 30) * 0.05 * st.t, 0.89, 0.96);
        if (st.t >= 3) { br.active = false; br.mesh.visible = false; st.down = 10; sfx('crack'); burst(new THREE.Vector3((bx0 + bx1) / 2, 0, (r.z0 + r.z1) / 2), 0xdff4ff, 26, 5, 3); }
      } });
    }
    c.encl(c.Z('glacier_keep'), { h: 8, color: T.wall, decor: 'keep' });
    const rt = c.Z('rime_throne').shape; for (let i = 0; i < 12; i++) { const x = lerp(rt.x0, rt.x1, (i % 6) / 5), z = i < 6 ? rt.z0 + 2 : rt.z1 - 2; if (i >= 6 && Math.abs(x - (rt.x0 + rt.x1) / 2) < 14) continue; b.prop('ice_spike', x, z, { s: 1.6, r: 0.7, glow: false }); }
    b.box((rt.x0 + rt.x1) / 2 - 6, rt.z0 + 3, (rt.x0 + rt.x1) / 2 + 6, rt.z0 + 9, -0.5, 0.6, 0xbfe3f5);
    c.inscribe((rt.x0 + rt.x1) / 2 + 16, rt.z1 - 1, null);
    const fl = c.Z('frozen_lake').shape; const ice = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshLambertMaterial({ color: 0xbfe3f5, transparent: true, opacity: 0.75 }));
    ice.scale.set(fl.rx * 0.9, fl.rz * 0.9, 1); ice.rotation.x = -Math.PI / 2; ice.position.set(fl.x, c.area.W.terrain(fl.x, fl.z) + 0.06, fl.z); ice.receiveShadow = true; c.area.root.add(ice);
  },
};

SPECIAL.f4 = {
  sea: (nx, ny) => ny > 0.9,
  pre(c) {
    const cat = c.Z('winding_catacombs').shape; c.cat = cat;
    const P = [[0.756, 0.226], [0.73, 0.2], [0.73, 0.176], [0.905, 0.166], [0.91, 0.132], [0.752, 0.12], [0.74, 0.092], [0.86, 0.086], [0.868, 0.052]].map(([a, bb]) => c.toW(a, bb));
    c.ledge = P; const [lx0] = c.toW(0.705, 0), [lx1] = c.toW(0.725, 0), [, lz0] = c.toW(0, 0.225), [, lz1] = c.toW(0, 0.3); c.ravine = { x0: lx0, x1: lx1, z0: lz0, z1: lz1 };
  },
  height(c, x, z, h) { const k = c.cat; if (x > k.x0 && x < k.x1 && z > k.z0 + 1 && z < k.z1 - 1) return VOID_H; const r = c.ravine; if (x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1) return VOID_H; return h; },
  build(c) {
    const { b } = c; const T = c.T;
    // Winding Catacombs: thin ledges over a drop; the narrow stretches have barriers only big beasts feel (13.4)
    const P = c.ledge;
    for (let i = 0; i < P.length - 1; i++) {
      const [ax, az] = P[i], [bx, bz] = P[i + 1]; const narrow = i % 2 === 1; const w = narrow ? 1.7 : 4.4; const L = Math.hypot(bx - ax, bz - az); const n = Math.ceil(L / 1.1);
      for (let k = 0; k <= n; k++) { const t = k / n; const x = lerp(ax, bx, t), z = lerp(az, bz, t); b.box(x - w / 2, z - w / 2, x + w / 2, z + w / 2, -2.6, 0, k % 3 ? 0x6a6a52 : 0x5a5a48); }
      if (narrow) for (const t of [0.12, 0.88]) { const x = lerp(ax, bx, t), z = lerp(az, bz, t); b.box(x - 1.2, z - 1.2, x + 1.2, z + 1.2, 0, 4, 0, { solid: false, big: true, walk: false, invisible: true }); }
      if (!narrow) { const x = lerp(ax, bx, 0.5), z = lerp(az, bz, 0.5); b.prop('bones', x + 1, z, { y: 0 }); }
    }
    for (let i = 0; i < 18; i++) { const t = i / 18; b.prop('stone_pillar', lerp(c.cat.x0, c.cat.x1, t), c.cat.z0 - 1, { y: -6, s: 1.6, color: 0x5a6a4a }); }
    // the log bridge over the ravine
    const r = c.ravine; const zc = c.routeZAt((r.x0 + r.x1) / 2) ?? (r.z0 + r.z1) / 2;
    b.box(r.x0 - 3, zc - 1.1, r.x1 + 3, zc + 1.1, -1.2, 0.3, 0x6a4a2a);
    for (const s of [-1, 1]) for (let x = r.x0 - 2; x < r.x1 + 2; x += 3) b.box(x, zc + s * 1.15 - 0.1, x + 0.2, zc + s * 1.15 + 0.1, 0.3, 1.1, 0x5a3a22, { noPhys: true });
    c.encl(c.Z('rotted_ruins'), { h: 3, color: T.wall, style: 'ruin' });
    c.encl(c.Z('rot_guardhouse'), { h: 5, color: T.wall2, style: 'ruin', towers: true });
    const lt = c.encl(c.Z('lions_throne'), { h: 9, color: 0x9a8a5a, decor: 'hall' });
    const sh = c.Z('lions_throne').shape; const disc = new THREE.Mesh(new THREE.CircleGeometry(3.2, 24), new THREE.MeshBasicMaterial({ color: 0xffd060 })); disc.position.set((sh.x0 + sh.x1) / 2, 7, sh.z0 + 1.6); c.area.root.add(disc);
    const d = lt.doors[0]; if (d) c.inscribe(d.x + 5, d.z + (d.side === 's' ? 3 : 0), null);
  },
};

SPECIAL.f5 = {
  height(c, x, z, h) { const o = c.Z('oasis_valley'); const r = Math.hypot(x - o.cx, z - o.cz); if (r < 16) return Math.min(h, lerp(-1.8, h, smooth(clamp((r - 9) / 7, 0, 1)))); return h; },
  build(c) {
    const { b } = c; const T = c.T; const o = c.Z('oasis_valley'); c.water(o.cx, o.cz, 17, 0x3aa0b0);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.2; b.prop('palm', o.cx + Math.cos(a) * 19, o.cz + Math.sin(a) * 19, { r: 0.4, rot: a }); }
    c.inscribe(o.cx + 20, o.cz + 6, null);
    c.encl(c.Z('hollow_cave'), { h: 6, color: 0x9a5432, style: 'ruin' });
    const hc = c.Z('hollow_cave').shape; for (let i = 0; i < 10; i++) b.prop('crystal', lerp(hc.x0 + 3, hc.x1 - 3, (i % 5) / 4), i < 5 ? hc.z0 + 2 : hc.z1 - 2, { glow: true, s: 1.4 });
    const ls = c.Z('lancer_steppe').shape; for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; const x = ls.x + Math.cos(a) * ls.rx * 0.7, z = ls.z + Math.sin(a) * ls.rz * 0.7; b.prop('rock', x, z, { s: 0.01 }); const tent = new THREE.Mesh(GEO.cone(3, 3.4, 6), mat(i % 2 ? 0xc84a2a : 0xe8d8b0)); tent.position.set(x, c.area.W.terrain(x, z) + 1.7, z); b.add(tent); c.area.W.addCircle(x, z, 2.6, -2, 6); }
    // Sandcastle Palace and the plate door (13.5)
    const pal = c.Z('sandcastle_palace'); const pe = c.encl(pal, { h: 9, color: T.wall, towers: true });
    const ps = pal.shape; const [dx] = c.toW(0.70, 0); const dz = ps.z0;
    const door = b.box(dx - 4, dz - 1.2, dx + 4, dz + 1.2, -1, 8, 0xb88a50, { dynamic: true });
    const plates = [{ x: dx - 9, z: dz + 7 }, { x: dx + 9, z: dz + 7 }].map((p) => ({ ...p, mesh: b.box(p.x - 1.3, p.z - 1.3, p.x + 1.3, p.z + 1.3, -0.2, 0.12, 0xc8a050, { dynamic: true, noPhys: true }).mesh }));
    const statue = makeStatue(0.85, false); const st = { x: dx - 16, z: dz + 13 }; statue.position.set(st.x, 0, st.z); c.area.root.add(statue);
    c.walls.push({ side: 'n', zone: pal, gap: [dx - 4, dx + 4] });
    let open = false;
    c.dyn({ update(dt) {
      const P = G.player; if (!P) return; const pp = P.pos;
      // push the statue
      const dxp = st.x - pp.x, dzp = st.z - pp.z, d = Math.hypot(dxp, dzp), R = 1.35;
      if (d < R && d > 1e-3 && Math.abs(pp.y - statue.position.y) < 2) { const nx = dxp / d, nz = dzp / d; const sp = { x: st.x + nx * (R - d), y: statue.position.y, z: st.z + nz * (R - d) }; c.area.W.resolve(sp, 0.9, 2); st.x = sp.x; st.z = sp.z; const d2 = Math.hypot(st.x - pp.x, st.z - pp.z); if (d2 < R) { pp.x = st.x - nx * R; pp.z = st.z - nz * R; } }
      statue.position.set(st.x, c.area.W.floorAt(st.x, st.z, statue.position.y + 1), st.z);
      let n = 0; for (const p of plates) { const on = (Math.hypot(pp.x - p.x, pp.z - p.z) < 1.4 && P.body.onGround) || Math.hypot(st.x - p.x, st.z - p.z) < 1.5; p.mesh.position.y = on ? -0.1 : -0.04; if (on) n++; if (on !== p.on) { p.on = on; sfx('plate', { pitch: on ? 1 : 0.8 }); } }
      if (!open && n >= 2) { open = true; door.active = false; sfx('gate'); ui.toast?.('The throne door grinds open.'); G.shake = 0.2; }
      if (open && door.mesh.position.y > -5) door.mesh.position.y -= dt * 3;
    } });
    c.encl(c.Z('throne_of_sand'), { h: 10, color: T.wall2, decor: 'hall' });
    const dr = c.Z('dune_ruins').shape; for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; b.prop('stone_pillar', dr.x + Math.cos(a) * dr.rx * 0.6, dr.z + Math.sin(a) * dr.rz * 0.6, { s: 0.6 + (i % 3) * 0.25, color: 0xd8b880, r: 0.45 }); }
  },
};

SPECIAL.f7 = {
  zoneY: { spore_flats: 0.5, knights_rot: 0.5, sporeheart_cavern: 0.5, colossus_hollow: 0.5, spire_gate: 0.6, glowcap_marsh: -0.7, lurker_pools: -0.8, toad_throne_pond: -0.7 },
  bog: ['glowcap_marsh', 'lurker_pools', 'toad_throne_pond'],
  build(c) {
    const { b } = c; const T = c.T;
    // The bog hurts 3% of health a second; only the glowing stones are safe (13.7)
    const stones = [];
    for (const key of this.bog) {
      const z = c.Z(key); const s = z.shape; c.water(s.x, s.z, Math.max(s.rx, s.rz) + 4, key === 'lurker_pools' ? 0x1a1e22 : 0x4a5a3a, s);
      const R = mulberry(hashStr(key)); const n = Math.round((s.rx * s.rz) / 30);
      for (let i = 0; i < n; i++) { const a = R() * TAU, rr = Math.sqrt(R()) * 0.92; const x = s.x + Math.cos(a) * s.rx * rr, zz = s.z + Math.sin(a) * s.rz * rr; stones.push([x, zz]); }
    }
    for (const p of c.routePts(2.6)) { if (this.bog.some((k) => c.Z(k).sdf(p.x, p.z) < 1)) stones.push([p.x + rand(-0.6, 0.6), p.z + rand(-0.6, 0.6)]); }
    for (const [x, z] of stones) { const s = 0.8 + Math.random() * 0.4; b.box(x - s, z - s, x + s, z + s, -1.2, 0.3, 0x5ad0b0, { tag: 'safe', glow: true }); }
    c.bogZones = this.bog.map((k) => c.Z(k));
    c.encl(c.Z('knights_rot'), { h: 5, color: T.wall, style: 'ruin', towers: true });
    c.encl(c.Z('sporeheart_cavern'), { h: 9, color: 0x3a3448 });
    const sc = c.Z('sporeheart_cavern').shape; for (let i = 0; i < 16; i++) b.prop('spore', lerp(sc.x0 + 2, sc.x1 - 2, Math.random()), lerp(sc.z0 + 2, sc.z1 - 2, Math.random()), { y: 2 + Math.random() * 5, glow: true, s: 2 });
    const cd = c.encl(c.Z('sporeheart_cavern'), { onlyDoors: true }); if (cd.doors[0]) c.inscribe(cd.doors[0].x + 5, cd.doors[0].z + 3, null);
    const ch = c.Z('colossus_hollow').shape; c.encl(c.Z('colossus_hollow'), { h: 10, color: 0x6a4a8a });
    for (let i = 0; i < 10; i++) b.box(lerp(ch.x0 + 3, ch.x1 - 3, i / 9) - 0.3, ch.z0 + 1, lerp(ch.x0 + 3, ch.x1 - 3, i / 9) + 0.3, ch.z0 + 6, 0, 9, 0x8a5aa8, { noPhys: true });
    const tp = c.Z('toad_throne_pond'); b.box(tp.cx - 4, tp.cz - 4, tp.cx + 4, tp.cz + 4, -1, 0.25, 0x3f8a3a); b.box(tp.cx - 1.2, tp.cz - 3.6, tp.cx + 1.2, tp.cz - 2.4, 0.25, 3, 0x5aa04a);
  },
};

SPECIAL.f8 = {
  ptsR: 15, zoneY: { golem_terraces: 5, skywing_roost: 35 }, noCorridor: ['wind_lifts', 'skywing_roost'],
  pre(c) {
    const L = c.Z('wind_lifts').shape.list; c.lifts = L; const ys = [5, 15, 25]; c.liftY = ys;
    c.liftDist = (x, z) => { let m = 1e9; for (const p of L) m = Math.min(m, Math.hypot(x - p.x, z - p.z)); const r = c.Z('skywing_roost'); return Math.min(m, Math.hypot(x - r.cx, z - r.cz)); };
    c.extraCorr.push({ a: c.Z('golem_terraces'), b: { x: L[0].x, z: L[0].z } });
    c.elev = (nx, ny, y, x, z) => { for (let i = 0; i < L.length; i++) if (Math.hypot(x - L[i].x, z - L[i].z) < 15.5) return ys[i]; return y; };
  },
  height(c, x, z, h, d) { if (d > 0 && c.liftDist(x, z) < 60 && c.Z('golem_terraces').sdf(x, z) > 6) return VOID_H; return h; },
  build(c) {
    const { b } = c; const L = c.lifts; const roost = c.Z('skywing_roost'); const nexts = [L[1], L[2], { x: roost.cx, z: roost.cz }]; const tops = [15, 25, 35];
    // Wind lifts carry you up between the ledges (13.8)
    L.forEach((p, i) => {
      const n = nexts[i]; const dx = n.x - p.x, dz = n.z - p.z, dl = Math.hypot(dx, dz); const dir = { x: dx / dl, z: dz / dl };
      const col = { x: p.x + dir.x * 10, z: p.z + dir.z * 10 }; const y0 = c.liftY[i];
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 26, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff0f8, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }));
      cyl.position.set(col.x, y0 + 13, col.z); c.area.root.add(cyl);
      const petals = []; for (let k = 0; k < 14; k++) { const m = new THREE.Mesh(GEO.box(0.18, 0.04, 0.12), mat(k % 2 ? 0xf0a8c8 : 0xffffff)); c.area.root.add(m); petals.push({ m, a: Math.random() * TAU, h: Math.random() * 24 }); }
      b.box(col.x - 2.4, col.z - 2.4, col.x + 2.4, col.z + 2.4, y0 - 0.4, y0 + 0.12, 0xd8c8b8, { noPhys: true });
      if (i === 0) c.inscribe(p.x - 6, p.z + 4, y0);
      c.dyn({ update(dt) {
        for (const q of petals) { q.a += dt * 2.5; q.h = (q.h + dt * 6) % 26; q.m.position.set(col.x + Math.cos(q.a) * 2, y0 + q.h, col.z + Math.sin(q.a) * 2); q.m.rotation.y = q.a; }
        const P = G.player; if (!P || P.dead) return; const pp = P.pos;
        if (Math.hypot(pp.x - col.x, pp.z - col.z) < 3 && pp.y < tops[i] + 4 && pp.y > y0 - 2) { P.body.vy = Math.max(P.body.vy, 11); P.body.onGround = false; P.lift = { dir, t: 3.2, top: tops[i] + 5, idx: i }; if (!P.liftSfx || G.time - P.liftSfx > 1) { sfx('wind'); P.liftSfx = G.time; } G.events?.('lift', { idx: i, last: i === L.length - 1 }); }
        if (P.lift && P.lift.dir === dir) {
          P.lift.t -= dt; if (pp.y > P.lift.top) P.body.vy = Math.min(P.body.vy, 1.5);
          pp.x += dir.x * 7.5 * dt; pp.z += dir.z * 7.5 * dt; c.area.W.resolve(pp, 0.38, 1.75);
          if (P.lift.t <= 0 || (P.body.onGround && P.lift.t < 2.6)) P.lift = null;
        }
      } });
    });
    const ro = roost.shape; const nest = new THREE.Group(); for (let k = 0; k < 18; k++) { const a = (k / 18) * TAU; const m = new THREE.Mesh(GEO.box(2.4, 0.6, 0.5), mat(0x8a6a42)); m.position.set(Math.cos(a) * 4, 0.4, Math.sin(a) * 4); m.rotation.y = -a + 0.4; nest.add(m); }
    nest.position.set(ro.x, 35, ro.z); b.add(nest); c.nest = { x: ro.x, z: ro.z, y: 35 };
    const at = c.Z('amphitheatre_steps').shape; for (let i = 0; i < 6; i++) { b.box(at.x0, at.z0 + i * 6, at.x0 + 4 + i * 1.5, at.z0 + i * 6 + 5, -0.5, 0.8 + i * 0.7, 0xc8bca8); b.box(at.x1 - 4 - i * 1.5, at.z0 + i * 6, at.x1, at.z0 + i * 6 + 5, -0.5, 0.8 + i * 0.7, 0xb8ac98); }
    const am = c.Z('amphitheatre_of_thorns').shape; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; if (Math.sin(a) > 0.8) continue; b.prop('stone_pillar', am.x + Math.cos(a) * am.rx * 0.92, am.z + Math.sin(a) * am.rz * 0.92, { s: 1.3, r: 0.5, color: 0xc8bca8 }); }
    b.box(am.x - 10, am.z - 6, am.x + 10, am.z + 2, -0.5, 0.5, 0xb8ac98);
    const gt = c.Z('golem_terraces').shape; for (let i = 0; i < 5; i++) b.box(gt.x0 + i * 10, gt.z0 - 0.5, gt.x0 + i * 10 + 9, gt.z0 + 3, 4, 6 + i * 1.2, 0x9a958a);
  },
};

SPECIAL.f9 = {
  pre(c) {
    const ab = c.Z('ember_abyss').shape; c.abyss = ab;
    c.bridgePts = [[0.645, 0.478], [0.70, 0.495], [0.75, 0.52], [0.76, 0.49], [0.742, 0.47], [0.738, 0.445]].map(([a, bb]) => c.toW(a, bb));
  },
  height(c, x, z, h) { const k = c.abyss; if (x > k.x0 + 1 && x < k.x1 - 1 && z > k.z0 + 1 && z < k.z1 - 1) return VOID_H; return h; },
  build(c) {
    const { b } = c; const T = c.T; const ab = c.abyss;
    const lava = new THREE.Mesh(new THREE.PlaneGeometry(ab.x1 - ab.x0, ab.z1 - ab.z0), new THREE.MeshBasicMaterial({ color: 0xff5a1a })); lava.rotation.x = -Math.PI / 2; lava.position.set((ab.x0 + ab.x1) / 2, -7, (ab.z0 + ab.z1) / 2); c.area.root.add(lava);
    c.dyn({ update() { lava.material.color.setHSL(0.04, 1, 0.45 + Math.sin(G.time * 2) * 0.05); } });
    // stone bridges over lava, and a platform under every beast's spawn point
    const BP = c.bridgePts; const path = [];
    for (let i = 0; i < BP.length - 1; i++) { const [ax, az] = BP[i], [bx, bz] = BP[i + 1]; const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 1.2); for (let k = 0; k <= n; k++) { const x = lerp(ax, bx, k / n), z = lerp(az, bz, k / n); path.push([x, z]); b.box(x - 2.4, z - 2.4, x + 2.4, z + 2.4, -6, 0, k % 4 ? 0x4a4246 : 0x3a3236); } }
    for (const z of c.zones.filter((zz) => zz.key === 'ember_abyss')) for (const s of z.raw.spawns) for (const [nx, ny] of s.points) {
      const [x, zz] = c.toW(nx, ny); b.box(x - 4, zz - 4, x + 4, zz + 4, -6, 0, 0x3a3236);
      let best = path[0], bd = 1e9; for (const p of path) { const d = Math.hypot(p[0] - x, p[1] - zz); if (d < bd) { bd = d; best = p; } }
      const n = Math.ceil(bd / 1.2); for (let k = 1; k < n; k++) { const px = lerp(x, best[0], k / n), pz = lerp(zz, best[1], k / n); b.box(px - 1.1, pz - 1.1, px + 1.1, pz + 1.1, -5, 0, 0x4a4246); }
    }
    // lava streams across the Cinder Slopes (they burn)
    const cs = c.Z('cinder_slopes').shape; for (let i = 0; i < 3; i++) { const z = cs.z - cs.rz * 0.5 + i * cs.rz * 0.5; const x0 = cs.x - cs.rx, x1 = cs.x + cs.rx; const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, 2.6), new THREE.MeshBasicMaterial({ color: 0xff6a1a })); m.rotation.x = -Math.PI / 2; m.position.set(cs.x, c.area.W.terrain(cs.x, z) + 0.08, z); c.area.root.add(m); c.area.hazards.push({ x0, x1, z0: z - 1.3, z1: z + 1.3, dps: 0.04, color: 'lava' }); }
    c.encl(c.Z('hollow_chapel'), { h: 7, color: T.wall, style: 'ruin', decor: 'pews' });
    // Dusk Cathedral: three bells; ring them in order to open the lair (13.9)
    const cat = c.Z('dusk_cathedral'); const ce = c.encl(cat, { h: 14, color: 0x3a3236, decor: 'nave' }); const s = cat.shape;
    const dx = c.routeXAtZ(s.z0) ?? (s.x0 + s.x1) / 2; c.walls.push({ zone: cat, side: 'n', gap: [dx - 4, dx + 4] });
    const door = b.box(dx - 4, s.z0 - 1, dx + 4, s.z0 + 1, -1, 12, 0x2a2226, { dynamic: true });
    const sd = ce.doors.find((d) => d.side === 's'); if (sd) c.inscribe(sd.x + 6, sd.z + 2, null);
    const bells = []; const order = []; let open = false;
    ['I', 'II', 'III'].forEach((num, i) => {
      const x = lerp(s.x0 + 10, s.x1 - 10, i / 2), z = s.z0 + 10; const bell = makeBell(0xb8903a); bell.position.set(x, c.area.W.terrain(x, z), z); c.area.root.add(bell);
      const tab = new THREE.Mesh(GEO.box(1.2, 0.8, 0.2), mat(0x6a6a72)); tab.position.set(x, bell.position.y + 0.8, z + 1.6); c.area.root.add(tab);
      c.label(x, bell.position.y + 1.6, z + 1.6, num);
      bells.push({ bell, swing: 0 });
      c.interact({ x, z, r: 3, label: `Ring bell ${num}`, act: () => {
        bells[i].swing = 1.2; sfx('bell', { pitch: [1.2, 1, 0.8][i] }); order.push(i); if (order.length > 3) order.shift();
        G.events?.('bell', { i, order: [...order] });
        const fw = order.join() === '0,1,2', bw = order.join() === '2,1,0';
        if (!open && (fw || bw)) { open = true; door.active = false; sfx('gate'); ui.toast?.('Somewhere below, a door opens.'); G.shake = 0.25; }
      } });
    });
    c.dyn({ update(dt) { for (const q of bells) { if (q.swing > 0) { q.swing = Math.max(0, q.swing - dt * 0.6); q.bell.userData.bell.rotation.x = Math.sin(G.time * 9) * q.swing * 0.4; } } if (open && door.mesh.position.y > -8) door.mesh.position.y -= dt * 3; } });
    const lr = c.encl(c.Z('the_ash_lair'), { h: 10, color: 0x2a2224, decor: 'hall' });
    const ls = c.Z('the_ash_lair').shape; b.box((ls.x0 + ls.x1) / 2 - 4, ls.z0 + 3, (ls.x0 + ls.x1) / 2 + 4, ls.z0 + 7, -0.5, 1.4, 0x5a5052);
    const su = c.Z('howling_summit').shape; for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; b.prop('boulder', su.x + Math.cos(a) * su.rx * 0.85, su.z + Math.sin(a) * su.rz * 0.85, { s: 1.5, r: 1.6, color: 0x2a2224 }); }
  },
};

SPECIAL.f10 = {
  zoneY: { hall_of_the_bellwarden: 24 },
  pre(c) { const s = c.Z('the_long_stair').shape; c.elev = (nx, ny, y, x) => (ny < 0.121 && x > s.x0 && x < s.x1 ? 24 : y); },
  build(c) {
    const { b } = c; const T = c.T;
    const gg = c.Z('grave_gardens').shape; for (let x = gg.x - gg.rx * 0.9; x < gg.x + gg.rx * 0.9; x += 2.2) for (const s of [-1, 1]) { const z = gg.z + s * gg.rz * 0.8; if (Math.abs(x - gg.x) < 10) continue; b.box(x, z - 0.05, x + 0.08, z + 0.05, -0.2, 1.6, 0x2a2a30, { noPhys: true }); }
    b.box(gg.x - gg.rx * 0.9, gg.z - gg.rz * 0.8 - 0.05, gg.x + gg.rx * 0.9, gg.z - gg.rz * 0.8 + 0.05, 1.4, 1.5, 0x2a2a30, { noPhys: true });
    c.encl(c.Z('outer_bailey'), { h: 9, color: T.wall, towers: true });
    c.encl(c.Z('lamplit_halls'), { h: 8, color: T.wall2, decor: 'columns' });
    const lh = c.Z('lamplit_halls').shape; for (let i = 0; i < 8; i++) { const lp = makeLamp(true); const x = lerp(lh.x0 + 4, lh.x1 - 4, i / 7), z = (lh.z0 + lh.z1) / 2 + (i % 2 ? 6 : -6); lp.position.set(x, c.area.W.terrain(x, z), z); c.area.root.add(lp); }
    c.encl(c.Z('bell_tower'), { h: 14, color: T.wall });
    const bt = c.Z('bell_tower').shape; for (let i = 0; i < 3; i++) { const bl = makeBell(0x8a7a5a); const x = lerp(bt.x0 + 8, bt.x1 - 8, i / 2), z = (bt.z0 + bt.z1) / 2; bl.position.set(x, c.area.W.terrain(x, z) + 6, z); c.area.root.add(bl); }
    // The Long Stair: follow the lamps that stay lit (13.10)
    const ls = c.Z('the_long_stair'); const climb = c.climb(ls.shape, 24, { marker: 'lamp', wall: 0x4a4f6a, deck: 0x5a5f7a });
    c.encl(ls, { h: 32, color: 0x3a3f55, doors: [{ side: 's', at: c.routeXAtZ(ls.shape.z1) ?? 0, w: 8 }, { side: 'n', at: climb.exitX, w: 7, y0: 24, y1: 29 }] });
    c.inscribe(climb.foot.x, climb.foot.z, 0); c.lampPath = climb.lamps;
    // lamps on the false branches go out as you come near; the true ones stay lit
    c.dyn({ update(dt) {
      const P = G.player; if (!P) return; const keeper = P.mythic === 'myth_last_lamp';
      for (const l of climb.lamps) {
        const d = Math.hypot(P.pos.x - l.x, P.pos.z - l.z);
        if (l.lit && !l.good && !keeper && d < 8 && Math.abs(P.pos.y - l.y) < 4) { l.lit = false; l.out = 20; l.mesh.userData.light.material.color.setHex(0x2a2a30); sfx('lamp', { pitch: 0.7 }); G.events?.('lampOut', { lamp: l }); }
        if (!l.lit) { l.out -= dt; if (l.out <= 0 || (keeper && d < 6)) { l.lit = true; l.mesh.userData.light.material.color.setHex(0xffd27a); } }
      }
    } });
    const hall = c.Z('hall_of_the_bellwarden'); c.encl(hall, { h: 12, color: 0x3a3f55, decor: 'hall' });
    const hs = hall.shape; const big = makeBell(0x6a6a72); big.scale.setScalar(3); big.position.set((hs.x0 + hs.x1) / 2, 24 + 2, (hs.z0 + hs.z1) / 2); c.area.root.add(big);
    c.hallLamps = []; for (let i = 0; i < 6; i++) { const lp = makeLamp(true); const x = lerp(hs.x0 + 4, hs.x1 - 4, (i % 3) / 2), z = i < 3 ? hs.z0 + 4 : hs.z1 - 6; lp.position.set(x, 24, z); c.area.root.add(lp); c.hallLamps.push({ x, z }); }
  },
};

// ---- the floor builder --------------------------------------------------------------------------------------------
export function buildFloor(fd) {
  const TH = THEMES[fd.id]; const [Wd, Hd] = fd.size_m; const seed = hashStr(fd.id); const rng = mulberry(seed); const noise = makeNoise(seed);
  const toW = (nx, ny) => [(nx - 0.5) * Wd, (ny - 0.5) * Hd];
  const area = newArea(fd.id, 'floor', fd.name, -Wd / 2 - 20, -Hd / 2 - 20, Wd / 2 + 20, Hd / 2 + 20);
  Object.assign(area, { fd, floorNum: fd.floor, theme: TH, surface: TH.surface, color: fd.color, toN: (x, z) => [x / Wd + 0.5, z / Hd + 0.5], toW, size: [Wd, Hd] });
  area.W.waterY = TH.waterY;
  const S = SPECIAL[fd.id] || {};
  const zones = fd.zones.map((z) => makeZone(z, toW, Wd, Hd, S)); area.zones = zones;
  const bossIdx = zones.findIndex((z) => z.raw.spawns.some((s) => s.kind === 'boss'));
  zones.forEach((z, i) => {
    if (z.raw.shape === 'pt') z.kind = 'start';
    else if (i === bossIdx) z.kind = 'boss';
    else if (z.raw.spawns.some((s) => s.kind === 'mini')) z.kind = 'mini';
    else if (i === bossIdx - 1) z.kind = 'dungeon';
    z.y = S.zoneY?.[z.key] ?? 0;
  });
  const ctx = { area, fd, T: TH, toW, zones, rng, noise, extraCorr: [], walls: [], Z: (k) => zones.find((z) => z.key === k || z.id === k) };
  // corridors: the route and the side paths
  const corr = []; const skip = (p) => p.zone && (S.noCorridor || []).includes(p.zone.key);
  const addPath = (str, w, main) => { const pts = parsePath(str, zones, toW); for (let i = 0; i < pts.length - 1; i++) { if (skip(pts[i]) || skip(pts[i + 1])) continue; corr.push({ ax: pts[i].x, az: pts[i].z, bx: pts[i + 1].x, bz: pts[i + 1].z, w, main, shallow: (S.shallow || []).some((k) => [pts[i].zone?.key, pts[i + 1].zone?.key].includes(k) || ctx.Z(k).sdf(pts[i].x, pts[i].z) < 0 || ctx.Z(k).sdf(pts[i + 1].x, pts[i + 1].z) < 0) }); } return pts; };
  ctx.route = addPath(fd.route, 9, true);
  for (const sp of String(fd.side_paths || '').split(';')) addPath(sp, 7, false);
  S.pre?.(ctx);
  for (const e of ctx.extraCorr) corr.push({ ax: e.a.cx ?? e.a.x, az: e.a.cz ?? e.a.z, bx: e.b.x, bz: e.b.z, w: 8 });
  const zoneAtPt = (x, z) => { let best = null, bd = 0; for (const zz of zones) { const d = zz.sdf(x, z); if (d < bd) { bd = d; best = zz; } } return best; };
  for (const c of corr) { const za = zoneAtPt(c.ax, c.az), zb = zoneAtPt(c.bx, c.bz); c.y0 = za ? za.y : 0; c.y1 = zb ? zb.y : 0; c.sdf = (x, z) => { const r = segDist(x, z, c.ax, c.az, c.bx, c.bz); c._t = r.t; return r.d - c.w; }; }
  area.corridors = corr; ctx.corr = corr;
  ctx.routeZAt = (x) => { const R = ctx.route; for (let i = 0; i < R.length - 1; i++) { const A = R[i], B = R[i + 1]; if ((A.x - x) * (B.x - x) <= 0 && A.x !== B.x) return A.z + (B.z - A.z) * (x - A.x) / (B.x - A.x); } return null; };
  ctx.routeXAtZ = (z) => { const R = ctx.route; for (let i = 0; i < R.length - 1; i++) { const A = R[i], B = R[i + 1]; if ((A.z - z) * (B.z - z) <= 0 && A.z !== B.z) return A.x + (B.x - A.x) * (z - A.z) / (B.z - A.z); } return null; };
  ctx.routePts = (step) => { const out = []; const R = ctx.route; for (let i = 0; i < R.length - 1; i++) { const A = R[i], B = R[i + 1]; const n = Math.ceil(Math.hypot(B.x - A.x, B.z - A.z) / step); for (let k = 0; k < n; k++) out.push({ x: lerp(A.x, B.x, k / n), z: lerp(A.z, B.z, k / n) }); } return out; };

  // ---- the ground
  const probe = (x, z) => {
    let zd = 1e9, zone = null; for (const zz of zones) { const d = zz.sdf(x, z); if (d < zd) { zd = d; zone = zz; } }
    let cd = 1e9, cc = null, ct = 0; for (const c of corr) { const d = c.sdf(x, z); if (d < cd) { cd = d; cc = c; ct = c._t; } }
    return { zd, zone, cd, corr: cc, t: ct };
  };
  ctx.probe = probe;
  const sea = S.sea; const wy = TH.waterY;
  const heightAt = (x, z) => {
    const p = probe(x, z); const d = Math.min(p.zd, p.cd); const [nx, ny] = area.toN(x, z);
    let y = p.zd <= 0 ? p.zone.y : p.cd <= 0 ? lerp(p.corr.y0, p.corr.y1, p.t) : p.zd < p.cd ? p.zone.y : lerp(p.corr.y0, p.corr.y1, p.t);
    if (ctx.elev) y = ctx.elev(nx, ny, y, x, z);
    let h;
    if (d <= 0) { h = y + noise.fbm(x * 0.03, z * 0.03, 3) * 0.35 + 0.1; if (p.zd > 0 && p.corr?.shallow) h = Math.min(h, wy - 0.75); }
    else if (sea && sea(nx, ny)) h = lerp(y + 0.15, wy - 4.5, smooth(clamp(d / 10, 0, 1)));
    else { const k = smooth(clamp(d / 6, 0, 1)); h = y + k * (TH.cliffH + noise.fbm(x * 0.02, z * 0.02, 3) * 9) + noise(x * 0.15, z * 0.15) * 0.6 * k; }
    if (S.height) h = S.height(ctx, x, z, h, d);
    return h;
  };
  area.W.setHeightFn(heightAt);
  area.speedAt = S.speed ? (x, z) => S.speed(ctx, x, z) : null;
  buildTerrainMesh(area, ctx, probe);
  if (wy > -100) {
    if (sea) { const wm = waterMesh(Wd + 400, Hd + 400, TH.water); wm.position.set(0, wy, 0); area.root.add(wm); }
    area.waters.push(wy);
  }
  const b = new Build(area); ctx.b = b;
  // helpers for the specials
  ctx.dyn = (o) => area.dyn.push(o);
  ctx.interact = (o) => { o.y ??= area.W.terrain(o.x, o.z); area.interact.push(o); return o; };
  ctx.label = (x, y, z, text) => { const s = textSprite(text, '#ffe3bf', 64, 0.6); s.position.set(x, y, z); area.root.add(s); return s; };
  ctx.water = (x, z, r, color, shape) => { const m = waterMesh(1, 1, color); if (shape?.t === 'ellipse') m.scale.set(shape.rx * 2.1, 1, shape.rz * 2.1); else m.scale.set(r * 2, 1, r * 2); m.position.set(x, wy + (shape ? 0.02 : 0), z); area.root.add(m); };
  ctx.inscribe = (x, z, y) => {
    y ??= area.W.floorAt(x, z, 80); const g = new THREE.Group(); const st = new THREE.Mesh(GEO.box(1.6, 2.2, 0.4), mat(0x8a857d)); st.position.y = 1.1; g.add(st);
    const ins = new THREE.Mesh(GEO.box(1.2, 1.4, 0.05), new THREE.MeshBasicMaterial({ color: 0xffd890 })); ins.position.set(0, 1.2, 0.22); g.add(ins); g.position.set(x, y, z); area.root.add(g);
    area.W.addCircle(x, z, 0.8, y - 1, y + 2.4);
    ctx.interact({ x, z, y, r: 3, label: 'Read the inscription', act: () => ui.inscription?.(fd.inscription.text) });
  };
  ctx.encl = (zone, o) => enclosure(ctx, zone, o);
  ctx.climb = (rect, top, o) => buildClimb(ctx, rect, top, o);
  S.build?.(ctx);
  // dungeon and boss walls the specials didn't place
  for (const z of zones) {
    if (z.built || z.shape.t !== 'rect') continue;
    if (z.kind === 'boss') enclosure(ctx, z, { h: 8, color: TH.wall, decor: 'hall' });
    else if (z.kind === 'dungeon') enclosure(ctx, z, { h: 7, color: TH.wall });
    else if (z.kind !== 'start') enclosure(ctx, z, { h: 3, color: TH.wall, style: 'ruin' });
  }
  for (const z of zones) if ((z.kind === 'mini' || z.kind === 'boss') && z.shape.t === 'ellipse' && !z.built) { const s = z.shape; for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; b.prop(fd.id === 'f1' ? 'standing_stone' : fd.id === 'f3' ? 'ice_spike' : 'stone_pillar', s.x + Math.cos(a) * s.rx * 0.9, s.z + Math.sin(a) * s.rz * 0.9, { s: 1.2, r: 0.6, color: TH.wall }); } z.built = true; }
  scatterProps(ctx, probe);
  // the Spire Gate
  const gz = zones.find((z) => z.kind === 'start'); const next = ctx.route[1] || { x: gz.cx, z: gz.cz - 10 };
  const gy = area.W.terrain(gz.cx, gz.cz); const gyaw = Math.atan2(next.x - gz.cx, next.z - gz.cz);
  placeGate(area, gz.cx, gy, gz.cz, gyaw, fd.color);
  area.spawn = { x: gz.cx + Math.sin(gyaw) * 5, z: gz.cz + Math.cos(gyaw) * 5, yaw: gyaw }; area.spawn.y = area.W.floorAt(area.spawn.x, area.spawn.z, gy + 3);
  // chests and spawn groups
  for (const ch of fd.chests || []) { const [x, z] = toW(ch.at[0], ch.at[1]); area.chestDefs.push({ tier: ch.tier, x, z }); }
  for (const z of zones) for (const s of z.raw.spawns) { const def = D.mob[s.enemy]; if (!def) continue; for (const [nx, ny] of s.points) { const [x, zz] = toW(nx, ny); area.groups.push({ def, x, z: zz, size: s.group_size || 1, respawn: z.key === 'sandcastle_palace' ? D.settings.respawn_s.palace_mob : s.respawn_s || def.respawn_s || 30, zone: z, mobs: [], deadAt: -1e9, active: false }); } }
  area.music = fd.music; area.ctx = ctx;
  area.fog = TH.fog; area.sky = TH.sky;
  b.finish(); G.scene.add(area.root);
  area.zoneAt = (x, z) => { let best = null, bd = 0; for (const zz of zones) { if (zz.kind === 'start' && best) continue; const d = zz.sdf(x, z); if (d < bd || (d < 0 && zz.kind !== 'start' && best?.kind === 'start')) { bd = d; best = zz; } } return best; };
  area.bog = ctx.bogZones || null;
  return area;
}

// Walls round a box zone, with doors wherever a path crosses (or where told)
function enclosure(ctx, zone, o = {}) {
  const s = zone.shape; const { b, area } = ctx; const W = area.W;
  if (s.t !== 'rect') { zone.built = true; return { doors: [] }; }
  let doors = o.doors ? o.doors.map((d) => ({ ...d })) : [];
  if (!o.doors) {
    for (const c of ctx.corr) {
      let prev = null; const L = Math.hypot(c.bx - c.ax, c.bz - c.az); const n = Math.ceil(L / 0.5);
      for (let k = 0; k <= n; k++) { const x = lerp(c.ax, c.bx, k / n), z = lerp(c.az, c.bz, k / n); const ins = x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1; if (prev !== null && ins !== prev) { const dd = [['w', Math.abs(x - s.x0), z], ['e', Math.abs(x - s.x1), z], ['n', Math.abs(z - s.z0), x], ['s', Math.abs(z - s.z1), x]].sort((p, q) => p[1] - q[1])[0]; if (!doors.some((d) => d.side === dd[0] && Math.abs(d.at - dd[2]) < 6)) doors.push({ side: dd[0], at: dd[2], w: 8 }); } prev = ins; }
    }
  }
  for (const d of doors) { d.x = d.side === 'w' ? s.x0 : d.side === 'e' ? s.x1 : d.at; d.z = d.side === 'n' ? s.z0 : d.side === 's' ? s.z1 : d.at; }
  zone.built = true; zone.doors = doors;
  if (o.onlyDoors) return { doors };
  const th = o.thick ?? 1.4, R = mulberry(hashStr(zone.id));
  const sides = { n: [s.x0, s.x1, s.z0, 'x'], s: [s.x0, s.x1, s.z1, 'x'], w: [s.z0, s.z1, s.x0, 'z'], e: [s.z0, s.z1, s.x1, 'z'] };
  const extraGaps = ctx.walls.filter((w) => w.zone === zone);
  for (const [side, [a0, a1, c, ax]] of Object.entries(sides)) {
    const gaps = doors.filter((d) => d.side === side).map((d) => ({ g0: d.at - d.w / 2, g1: d.at + d.w / 2, y0: d.y0, y1: d.y1 })).concat(extraGaps.filter((w) => w.side === side).map((w) => ({ g0: w.gap[0], g1: w.gap[1], fill: true })));
    const step = o.style === 'ruin' ? 6 : 10;
    for (let a = a0; a < a1; a += step) {
      const e = Math.min(a + step, a1); let pieces = [[a, e]];
      for (const g of gaps) { const np = []; for (const [p, q] of pieces) { if (q <= g.g0 || p >= g.g1) { np.push([p, q]); continue; } if (p < g.g0) np.push([p, g.g0]); if (q > g.g1) np.push([g.g1, q]); if (g.y0 != null) np.push([Math.max(p, g.g0), Math.min(q, g.g1), g]); } pieces = np; }
      for (const [p, q, g] of pieces) {
        if (q - p < 0.3) continue; if (o.style === 'ruin' && !g && R() < 0.18) continue;
        const mx = ax === 'x' ? (p + q) / 2 : c, mz = ax === 'x' ? c : (p + q) / 2; const base = W.terrain(mx, mz);
        const h = o.style === 'ruin' ? (o.h ?? 3) * (0.5 + R() * 0.7) : o.h ?? 7; const col = R() < 0.25 ? ctx.T.wall2 : o.color ?? ctx.T.wall;
        const box = (y0, y1) => ax === 'x' ? b.box(p, c - th / 2, q, c + th / 2, y0, y1, col) : b.box(c - th / 2, p, c + th / 2, q, y0, y1, col);
        if (g) { box(base - 2, g.y0); box(g.y1, Math.max(g.y1 + 1, base + h)); } else box(base - 2, base + h);
      }
    }
  }
  if (o.towers) for (const [x, z] of [[s.x0, s.z0], [s.x1, s.z0], [s.x0, s.z1], [s.x1, s.z1]]) { const base = W.terrain(x, z); b.box(x - 2.4, z - 2.4, x + 2.4, z + 2.4, base - 2, base + (o.h ?? 6) + 4, ctx.T.wall2); }
  // inside: torches along the walls; halls get pillars, braziers and a throne
  if (o.style !== 'ruin') for (let a = s.x0 + 6; a < s.x1 - 4; a += 14) for (const z of [s.z0 + 1.2, s.z1 - 1.2]) { const t = makeTorch(false); t.position.set(a, W.terrain(a, z) + 0.6, z); b.add(t); }
  if (o.decor === 'hall' || o.decor === 'nave' || o.decor === 'columns') {
    const cx = (s.x0 + s.x1) / 2; const rows = o.decor === 'hall' ? 3 : 5;
    for (let i = 0; i < rows; i++) for (const sd of [-1, 1]) { const x = cx + sd * (s.x1 - s.x0) * 0.32, z = lerp(s.z0 + 6, s.z1 - 6, rows === 1 ? 0.5 : i / (rows - 1)); b.prop('stone_pillar', x, z, { s: 1.2, r: 0.5, color: ctx.T.wall }); }
    if (o.decor === 'hall') { const y = W.terrain(cx, s.z0 + 4); b.box(cx - 3, s.z0 + 2, cx + 3, s.z0 + 6, y - 0.5, y + 0.8, ctx.T.wall2); b.box(cx - 1, s.z0 + 2.4, cx + 1, s.z0 + 3.4, y + 0.8, y + 3.4, 0x8a2a2a); for (const sd of [-1, 1]) { const bz = new THREE.Mesh(GEO.cyl(0.6, 0.4, 0.6, 8), new THREE.MeshBasicMaterial({ color: 0xff8a2a })); bz.position.set(cx + sd * 5, y + 1.6, s.z0 + 5); b.add(bz, true); b.box(cx + sd * 5 - 0.4, s.z0 + 4.6, cx + sd * 5 + 0.4, s.z0 + 5.4, y - 0.5, y + 1.3, 0x3a3a3a); } }
  }
  if (o.decor === 'pews') for (let i = 0; i < 6; i++) { const z = lerp(s.z0 + 6, s.z1 - 4, i / 5); for (const sd of [-1, 1]) { const x = (s.x0 + s.x1) / 2 + sd * 5; const y = W.terrain(x, z); b.box(x - 3, z - 0.4, x + 3, z + 0.4, y - 0.5, y + 0.7, 0x4a3226); } }
  return { doors };
}

// Rows of ramps climbing a box (Ember Tower, the Long Stair). The true way is marked; each landing also
// offers a false plank to a dead end.
function buildClimb(ctx, r, top, o) {
  const { b, area } = ctx; const n = 6, rise = top / n; const land = 9, margin = 3.5;
  const xa = r.x0 + margin + land, xb = r.x1 - margin - land; const span = r.z1 - r.z0; const step = (span - 22) / (n - 1);
  const zc = (k) => r.z1 - 10 - k * step; const half = 3; const lamps = []; let topTorch = null;
  const marker = (x, z, y, good, important) => {
    if (o.marker === 'lamp') { const l = makeLamp(true); l.position.set(x, y, z); area.root.add(l); lamps.push({ x, z, y, good, mesh: l, lit: true }); }
    else { const t = makeTorch(good); t.position.set(x, y, z); area.root.add(t); if (important) topTorch = { x, z, y, mesh: t }; }
  };
  for (let k = 0; k < n; k++) {
    const z = zc(k); const y0 = k * rise, y1 = (k + 1) * rise; const east = k % 2 === 0;
    b.ramp(xa, z - half, xb, z + half, east ? 'x' : '-x', y0, y1, o.deck);
    for (let x = xa + 4; x < xb; x += 12) b.box(x - 0.4, z - 0.4, x + 0.4, z + 0.4, -1, lerp(y0, y1, east ? (x - xa) / (xb - xa) : (xb - x) / (xb - xa)) - 0.5, o.wall, { noPhys: true });
    const sx = east ? xa : xb; marker(sx + (east ? 1 : -1), z - half - 0.3, y0 + (k === 0 ? 0 : 0), true);
    // landing at the far end, joining this row to the next
    const lx0 = east ? xb : xa - land, lx1 = east ? xb + land : xa;
    const zN = k < n - 1 ? zc(k + 1) - half : r.z0 + 0.6;
    b.box(lx0, zN, lx1, z + half, y1 - 1.2, y1, o.wall);
    if (k === 0) ctx.firstLanding = { x: (lx0 + lx1) / 2, z: z + half - 2, y: y1 };
    if (k < n - 1) {
      // the false plank: rises into the gap between rows and stops
      const zg = (z - half + zc(k + 1) + half) / 2; const px0 = east ? xb - 20 : xa, px1 = east ? xb : xa + 20;
      b.ramp(px0, zg - 1.5, px1, zg + 1.5, east ? '-x' : 'x', y1, y1 + 2.5, o.deck);
      const ex = east ? xb - 22 : xa + 22; b.box(ex - 2.5, zg - 2.5, ex + 2.5, zg + 2.5, y1 + 1.5, y1 + 2.5, o.wall);
      marker(east ? xb - 1 : xa + 1, zg - 1.9, y1, false);
      if (k === (o.chestAt ?? -1)) ctx.area.chestDefs.push({ tier: 'iron', x: ex, z: zg, y: y1 + 2.5 });
    }
  }
  // the top: a walkway to the door in the north wall
  const kTop = n - 1; const endEast = kTop % 2 === 0; const lx0 = endEast ? xb : xa - land, lx1 = endEast ? xb + land : xa; const wx0 = Math.min(lx0, -6), wx1 = Math.max(lx1, 6);
  const walkX0 = endEast ? -6 : lx0, walkX1 = endEast ? lx1 : 6;
  b.box(walkX0, r.z0 + 0.6, walkX1, r.z0 + 6, top - 1.2, top, o.wall);
  marker(endEast ? lx0 + 2 : lx1 - 2, r.z0 + 3.5, top, true, true);
  return { exitX: 0, lamps, topTorch, firstLanding: ctx.firstLanding, foot: { x: xa - 3, z: zc(0) + 5 } };
}

// ---- the ground mesh ---------------------------------------------------------------------------------------------
function buildTerrainMesh(area, ctx, probe) {
  const W = area.W; const T = ctx.T; const step = 2; const nx = Math.floor((W.maxX - W.minX) / step) + 1, nz = Math.floor((W.maxZ - W.minZ) / step) + 1;
  const pos = new Float32Array(nx * nz * 3), col = new Float32Array(nx * nz * 3); const c = new THREE.Color(), c2 = new THREE.Color(); const n = ctx.noise;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = W.minX + i * step, z = W.minZ + j * step; const y = W.terrain(x, z); const k = (j * nx + i) * 3;
    pos[k] = x; pos[k + 1] = y; pos[k + 2] = z;
    const sl = Math.abs(W.terrain(x + 1, z) - y) + Math.abs(W.terrain(x, z + 1) - y);
    const p = probe(x, z); const v = n(x * 0.08, z * 0.08) * 0.5 + 0.5;
    if (y <= VOID_H + 1) c.set(0x120c0a);
    else if (sl > 1.2) { c.set(T.cliff[0]).lerp(c2.set(T.cliff[1]), v); if (ctx.fd.id === 'f3' || (y > 14 && ctx.fd.id === 'f8')) c.lerp(c2.set(0xf4f8fc), y > 8 ? 0.6 : 0.2); }
    else if (y < T.waterY - 0.2) c.set(T.sand || T.path).multiplyScalar(0.85);
    else {
      c.set(T.grass[0]).lerp(c2.set(T.grass[1]), v);
      if (p.cd < -2 && p.zd > -4) c.lerp(c2.set(T.path), clamp((-p.cd - 2) / 4, 0, 0.8));
      if (p.zone && p.zd < 0 && (p.zone.kind === 'dungeon' || p.zone.kind === 'boss') && p.zone.shape.t === 'rect') c.lerp(c2.set(T.floorC), 0.85);
      if (T.sand && (y < T.waterY + 0.9 || p.zone?.key === 'shoreline' || p.zone?.key === 'sunbleached_cove')) c.lerp(c2.set(T.sand), p.zone?.key === 'shoreline' || p.zone?.key === 'sunbleached_cove' ? 0.8 : 0.6);
      if (p.zd > 0 && p.cd > 0) c.lerp(c2.set(T.cliff[0]), 0.4);
    }
    col[k] = c.r; col[k + 1] = c.g; col[k + 2] = c.b;
  }
  const idx = new Uint32Array((nx - 1) * (nz - 1) * 6); let q = 0;
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, cc = a + nx, d = cc + 1; idx[q++] = a; idx[q++] = cc; idx[q++] = b; idx[q++] = b; idx[q++] = cc; idx[q++] = d; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); m.receiveShadow = true; area.root.add(m); area.terrainMesh = m;
}
function waterMesh(w, h, color) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ color, transparent: true, opacity: 0.78, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.renderOrder = 2; return m;
}
function scatterProps(ctx, probe) {
  const { area, T, b } = ctx; const W = area.W; const [Wd, Hd] = ctx.area.size; const R = mulberry(hashStr(ctx.fd.id + 'props'));
  const pickW = (list) => { const tot = list.reduce((s, p) => s + p[1], 0); let r = R() * tot; for (const p of list) { r -= p[1]; if (r <= 0) return p; } return list[0]; };
  const big = Math.round((Wd * Hd) / 70);
  for (let i = 0; i < big; i++) {
    const x = (R() - 0.5) * (Wd + 30), z = (R() - 0.5) * (Hd + 30); const p = probe(x, z); const d = Math.min(p.zd, p.cd); const y = W.terrain(x, z);
    if (y <= VOID_H + 1 || y < T.waterY + 0.2) continue;
    if (d < 0) {
      if (p.cd < 2.5 || !p.zone || p.zd > 0 || p.zone.kind !== 'field' || R() > 0.32) continue;
      const pr = pickW(T.fieldProps); b.prop(pr[0], x, z, { rot: R() * TAU, s: 0.8 + R() * 0.5, r: pr[2] || 0, color: pr[3] || undefined, h: 6 });
    } else if (d < 26) { if (R() > 0.55 || !T.rimProps.length) continue; const pr = pickW(T.rimProps); b.prop(pr[0], x, z, { rot: R() * TAU, s: 1 + R() * 0.7, color: pr[3] || undefined }); }
  }
  const small = Math.round((Wd * Hd) / 55);
  for (let i = 0; i < small && T.small.length; i++) {
    const x = (R() - 0.5) * Wd, z = (R() - 0.5) * Hd; const p = probe(x, z); if (p.zd > 0 && p.cd > -1) continue; if (p.cd < 1.5 || p.zone?.kind === 'dungeon' || p.zone?.kind === 'boss') continue;
    const y = W.terrain(x, z); if (y < T.waterY + 0.1 || y <= VOID_H + 1) continue;
    const pr = pickW(T.small); b.prop(pr[0], x, z, { rot: R() * TAU, s: 0.8 + R() * 0.6, color: pr[3] ?? (pr[2] || undefined) });
  }
}
// A name floating in the world; height in metres, width follows the text
function textSprite(text, color = '#fff', size = 64, height = 0.42) {
  const cv = document.createElement('canvas'); const g0 = cv.getContext('2d'); const font = `800 ${size}px Trebuchet MS, sans-serif`; g0.font = font;
  const w = Math.ceil(g0.measureText(text).width + size * 0.6); cv.width = w; cv.height = Math.ceil(size * 1.5); const g = cv.getContext('2d');
  g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = size / 7; g.strokeStyle = 'rgba(0,0,0,0.75)'; g.strokeText(text, w / 2, cv.height / 2); g.fillStyle = color; g.fillText(text, w / 2, cv.height / 2);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false, fog: false })); s.scale.set(height * w / cv.height, height, 1); s.userData.fixed = true; return s;
}
export { textSprite };

function placeGate(area, x, y, z, yaw, color) {
  const g = makeGateRing(new THREE.Color(color || '#e2742c').getHex()); g.position.set(x, y, z); g.rotation.y = yaw; area.root.add(g);
  area.W.addCircle(x, z, 0.1, y - 1, y + 0.4); area.W.addBox(x - 3.5, z - 3.5, x + 3.5, z + 3.5, y - 1, y + 0.4, { solid: false });
  area.gate = { x, y: y + 0.4, z, yaw, mesh: g };
  area.dyn.push({ update() { g.userData.disc.material.opacity = 0.2 + Math.sin(G.time * 2) * 0.08; g.userData.glow.rotation.z = G.time * 0.4; } });
  area.interact.push({ x, z, y, r: 4.5, label: 'Spire Gate', act: () => ui.open?.('spire') });
}

// ---- spawning: groups wake when you come near, and come back on their timers (section 12.3) --------------------------------
function updateSpawns(area, dt) {
  const P = G.player; if (!P || !area.groups.length) return; const px = P.pos.x, pz = P.pos.z;
  for (const g of area.groups) {
    const d = Math.hypot(g.x - px, g.z - pz);
    const alive = g.mobs.filter((m) => !m.dead);
    if (g.mobs.length && !alive.length && g.deadAt < 0) { g.deadAt = G.time; if (g.def.kind === 'boss') ui.feed?.(`${g.def.name} returns in ${g.respawn} s.`); }
    if (d < (g.def.kind === 'mob' ? 95 : 120) && !alive.length && G.time - g.deadAt >= (G.admin.respawn ?? g.respawn)) spawnGroup(area, g);
    if (alive.length) {
      const far = d > 150;
      for (const m of alive) { m.root.visible = !m.hidden && !m.dormant && (Math.hypot(m.pos.x - px, m.pos.z - pz) < 110); }
      if (far && alive.every((m) => m.state === 'idle')) { for (const m of g.mobs) { m.dispose(); const i = G.mobs.indexOf(m); if (i >= 0) G.mobs.splice(i, 1); } g.mobs = []; g.deadAt = -1e9; }
    }
  }
  // remove long-dead bodies
  for (let i = G.mobs.length - 1; i >= 0; i--) { const m = G.mobs[i]; if (m.dead && m.deathT > 2.5) { m.dispose(); G.mobs.splice(i, 1); } }
}
export function spawnGroup(area, g, o = {}) {
  for (const m of g.mobs) { m.dispose(); const i = G.mobs.indexOf(m); if (i >= 0) G.mobs.splice(i, 1); }
  g.mobs = []; g.deadAt = -1;
  const boss = g.zone && G.mobs.find((m) => !m.dead && m.kind === 'boss' && m.zoneId === g.zone.id);
  for (let i = 0; i < g.size; i++) {
    const a = (i / g.size) * TAU; const r = g.size > 1 ? 2.5 : 0; const x = g.x + Math.cos(a) * r, z = g.z + Math.sin(a) * r;
    const m = new Mob(g.def, x, z, { group: g.size > 1 ? g : null, echo: area.kind === 'echo' || o.echo });
    m.zoneId = g.zone?.id; m.groupRef = g;
    if (g.zone?.kind === 'boss' && g.def.kind === 'mob') { m.guardOf = boss || null; const bdef = area.groups.find((q) => q.zone === g.zone && q.def.kind === 'boss')?.def; if (bdef && /join at half health|until half health/.test(bdef.guards || '') && !(boss?.phase2)) { m.dormant = true; m.hidden = true; m.root.visible = false; } }
    if (g.def.kind === 'boss') { m.guards = true; for (const q of G.mobs) if (q.zoneId === g.zone?.id && q.kind === 'mob') q.guardOf = m; }
    G.mobs.push(m); g.mobs.push(m);
  }
}

// ---- chests (section 11) ------------------------------------------------------------------------------------
const CHEST_KIND = {};
function chestKind(tier) {
  if (CHEST_KIND[tier]) return CHEST_KIND[tier];
  const row = D.chests.kinds.find((k) => k.Chest.toLowerCase() === tier); const rolls = []; let gild = [100, 150];
  for (const part of row.Drops.split(',')) {
    const m = /([A-Za-z ]+?)\s*([\d.]+)%/.exec(part); const g = /([\d,]+)\s*[–-]\s*([\d,]+)\s*Gild/.exec(part);
    if (g) gild = [+g[1].replace(/,/g, ''), +g[2].replace(/,/g, '')];
    else if (m) { const nm = m[1].trim().toLowerCase(); const id = /scroll/.test(nm) ? 'scroll_protect' : 'crystal_' + nm.replace(/ crystal/, '').trim(); rolls.push({ item: id, p: +m[2] / 100 }); }
  }
  return (CHEST_KIND[tier] = { rolls, gild, respawn: parseFloat(row.Respawn) });
}
export function placeChests(area) {
  for (const cd of area.chestDefs) {
    const mesh = makeChest(cd.tier); const y = cd.y ?? area.W.floorAt(cd.x, cd.z, 80); mesh.position.set(cd.x, y, cd.z); area.root.add(mesh);
    area.W.addCircle(cd.x, cd.z, 0.6, y - 1, y + 1);
    const k = chestKind(cd.tier);
    const ch = { isChest: true, tier: cd.tier, pos: mesh.position, radius: 0.6, height: 1, hover: 0, hp: 1, mesh, broken: false, t: 0,
      breakOpen() {
        if (this.broken) return; this.broken = true; this.t = k.respawn; mesh.visible = false; sfx('chest'); burst(mesh.position.clone().setY(y + 0.6), 0xd8b060, 20, 4, 3);
        const items = []; for (const r of k.rolls) if (Math.random() < r.p * G.rates.drop) items.push(r.item);
        const gold = gildRoll(k.gild); G.save.gild += gold; sfx('coin'); dmgNumber(mesh.position.clone().setY(y + 1.4), `+${gold} Gild`, 'heal');
        for (const id of items) G.dropItem?.(id, mesh.position.clone().setY(y));
        ui.refreshHud?.(); G.saveSoon?.();
      } };
    G.chests.push(ch);
    area.dyn.push({ update(dt) { if (ch.broken) { ch.t -= dt; if (ch.t <= 0) { ch.broken = false; mesh.visible = true; } } } });
  }
}

// ---- towns (section 14) ---------------------------------------------------------------------------------------------
function townBase(id, name, w, h, o) {
  const area = newArea(id, 'town', name, -w / 2 - 10, -h / 2 - 10, w / 2 + 10, h / 2 + 10);
  area.surface = 'stone'; area.color = o.color; area.fog = o.fog; area.sky = o.sky; area.size = [w, h]; area.toN = (x, z) => [x / w + 0.5, z / h + 0.5]; area.toW = (nx, ny) => [(nx - 0.5) * w, (ny - 0.5) * h];
  const noise = makeNoise(hashStr(id));
  area.W.setHeightFn((x, z) => { const out = Math.max(Math.abs(x) - w / 2, Math.abs(z) - h / 2); return out > 0 ? Math.min(14, out * 3) : noise(x * 0.1, z * 0.1) * 0.05; });
  const ctx = { area, T: { grass: o.ground, path: o.path, cliff: [o.wall, o.wall], waterY: -1000, floorC: o.path, wall: o.wall, wall2: o.wall }, noise, fd: { id }, zones: [] };
  buildTerrainMesh(area, ctx, () => ({ zd: -1, cd: 9, zone: null }));
  return area;
}
function shop(b, x, z, w, d, yaw, roof, walls, sign) {
  // a building with an open front counter facing yaw (0 = +z)
  const g = new THREE.Group(); const P = (geo, c, px, py, pz, s) => { const m = new THREE.Mesh(geo, mat(c)); m.position.set(px, py, pz); if (s) m.scale.set(...s); g.add(m); return m; };
  P(GEO.box(1, 1, 1), walls, 0, 2.2, -d / 2 + 0.5, [w, 4.4, 1]); P(GEO.box(1, 1, 1), walls, -w / 2 + 0.4, 2.2, 0, [0.8, 4.4, d]); P(GEO.box(1, 1, 1), walls, w / 2 - 0.4, 2.2, 0, [0.8, 4.4, d]);
  P(GEO.box(1, 1, 1), 0x6a4a2a, 0, 0.55, d / 2 - 1.8, [w - 2, 1.1, 0.8]);
  const rf = P(GEO.box(1, 1, 1), roof, 0, 4.9, 0, [w + 1, 0.4, d + 1]); P(GEO.cone(Math.max(w, d) * 0.72, 2.6, 4), roof, 0, 6.4, 0).rotation.y = Math.PI / 4;
  const win = new THREE.Mesh(GEO.box(1.2, 1, 0.1), new THREE.MeshBasicMaterial({ color: 0xffd890 })); win.position.set(-w / 4, 3, -d / 2 + 0.02); g.add(win);
  if (sign) { const s = new THREE.Mesh(GEO.box(2.6, 0.7, 0.12), mat(sign)); s.position.set(0, 4.2, d / 2 + 0.1); g.add(s); }
  g.position.set(x, 0, z); g.rotation.y = yaw; b.add(g);
  // collision: back and sides; the counter stops you walking in
  const c = Math.cos(yaw), s = Math.sin(yaw); const pt = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
  const [ax, az] = pt(-w / 2, -d / 2), [bx, bz] = pt(w / 2, d / 2 - 1.4); b.box(Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz), -1, 5, 0, { invisible: true });
  const [fx, fz] = pt(0, d / 2 + 1.2); return { x: fx, z: fz };
}
function house(b, x, z, w, d, rot, c1, c2) {
  const g = new THREE.Group(); const m = new THREE.Mesh(GEO.box(w, 4, d), mat(c1)); m.position.y = 2; g.add(m);
  const r = new THREE.Mesh(GEO.cone(Math.max(w, d) * 0.75, 3, 4), mat(c2)); r.position.y = 5.5; r.rotation.y = Math.PI / 4; g.add(r);
  const beams = new THREE.Mesh(GEO.box(w + 0.1, 0.25, d + 0.1), mat(0x4a3020)); beams.position.y = 2.8; g.add(beams);
  for (const sx of [-1, 1]) { const win = new THREE.Mesh(GEO.box(0.9, 0.9, 0.08), new THREE.MeshBasicMaterial({ color: 0xffd27a })); win.position.set(sx * w * 0.25, 2.2, d / 2 + 0.03); g.add(win); }
  g.position.set(x, 0, z); g.rotation.y = rot; b.add(g); b.box(x - w / 2, z - d / 2, x + w / 2, z + d / 2, -1, 4, 0, { invisible: true });
}
function addNPC(area, npcId, x, z, yaw, acts) {
  const n = D.npc[npcId]; if (!n) return; const h = makeNPC(n); h.root.position.set(x, area.W.terrain(x, z), z); h.root.rotation.y = yaw; area.root.add(h.root);
  area.W.addCircle(x, z, 0.45, -1, 2.2);
  const tag = textSprite(n.name, '#ffd9a8', 48, 0.3); tag.position.set(x, h.root.position.y + 2.3, z); area.root.add(tag);
  const o = { npc: n, h, x, z, t: Math.random() * 9 }; area.npcs.push(o);
  area.interact.push({ x, z, y: h.root.position.y, r: 3.2, label: `Talk to ${n.name.split(' and ')[0]}`, act: () => ui.talk?.(npcId, acts) });
  area.dyn.push({ update(dt) { o.t += dt; const P = G.player; h.j.chest.rotation.z = Math.sin(o.t * 1.3) * 0.03; if (P && Math.hypot(P.pos.x - x, P.pos.z - z) < 7) { const want = Math.atan2(P.pos.x - x, P.pos.z - z); h.root.rotation.y += Math.sin(want - h.root.rotation.y) * dt * 3; } } });
  return o;
}
function dummy(area, x, z) {
  const m = makeDummy(); m.position.set(x, 0, z); area.root.add(m); area.W.addCircle(x, z, 0.4, -1, 2.4);
  const hits = []; const d = { isDummy: true, kind: 'mob', pos: m.position, radius: 0.45, height: 2.2, hover: 0, hp: 1e12, dead: false, mesh: m, wob: 0,
    hurt(dmg, o = {}) { hits.push([G.time, dmg]); this.wob = 0.35; dmgNumber(m.position.clone().setY(2.3), String(dmg), o.crit ? 'crit' : ''); burst(m.position.clone().setY(1.5), 0xc8a878, 6, 3); sfx('hit', { vol: 0.5 }); G.events?.('dummyHit', { dmg }); return dmg; },
    dps() { const t = G.time; while (hits.length && t - hits[0][0] > 5) hits.shift(); if (!hits.length) return 0; const span = Math.max(1, t - hits[0][0]); return Math.round(hits.reduce((s, h) => s + h[1], 0) / span); },
    freezeFor() {}, dots: [] };
  area.dummies.push(d); area.dyn.push({ update(dt) { d.wob = Math.max(0, d.wob - dt); m.rotation.x = Math.sin(G.time * 30) * d.wob * 0.3; } });
  return d;
}

export function buildLanternfall() {
  const area = townBase('lanternfall', 'Lanternfall', 120, 90, { ground: [0x8a8478, 0x7e786c], path: 0x9a9284, wall: 0x6a645a, sky: 0xf0b888, fog: 0xe8c8a8, color: '#e2742c' });
  const b = new Build(area); const W = area.W;
  // town wall
  for (const [x0, z0, x1, z1] of [[-61, -46, 61, -45], [-61, 45, 61, 46], [-61, -46, -60, 46], [60, -46, 61, 46]]) b.box(x0, z0, x1, z1, -1, 5, 0x6a645a);
  // paths
  const road = (x0, z0, x1, z1) => b.box(x0, z0, x1, z1, -0.2, 0.03, 0xa89e8e, { noPhys: true });
  road(-60, -2, 60, 2); road(-2, -45, 2, 45); road(-60, -26, 60, -22);
  // Market Row (north-west): Novice Outfitter, Journeyman Armory
  const nov = shop(b, -40, -36, 12, 8, 0, 0xb84a2a, 0xd8c8a8, 0xe2742c); addNPC(area, 'npc_mabel_and_pip_coyle', nov.x - 1, nov.z - 2.2, Math.PI, { shop: 'shop_novice_outfitter' });
  const jou = shop(b, -12, -36, 12, 8, 0, 0x4a5a7a, 0xc8bca8, 0x7a8aa8); addNPC(area, 'npc_hesketh', jou.x, jou.z - 2.2, Math.PI, { shop: 'shop_journeyman_armory' });
  // Hill Road (north-east): Veteran Arsenal on a rise
  b.box(26, -45, 60, -30, -1, 1.5, 0x7e786c); b.ramp(26, -30, 40, -26, '-z', 0, 1.5, 0x8a8478);
  const vet = shop(b, 44, -40, 12, 8, 0, 0x3a3a4a, 0xd8d0c0, 0xc8a040); addNPC(area, 'npc_dame_ilsabet', vet.x, vet.z - 2.2 + 0, Math.PI, { shop: 'shop_veteran_arsenal' });
  for (const n of area.npcs) if (n.npc.id === 'npc_dame_ilsabet') n.h.root.position.y = 1.5;
  // Forge District (west): the walk-in forge, the anvil, the quench pool
  b.box(-58, -16, -30, -14, -1, 6, 0x5a4a3a); b.box(-58, -16, -56, 14, -1, 6, 0x5a4a3a); b.box(-58, -16, -30, -15.5, 6, 6.5, 0x3a2a22, { noPhys: true });
  const furnace = new THREE.Mesh(GEO.box(4, 4, 3), mat(0x4a3a32)); furnace.position.set(-52, 2, -12); b.add(furnace); W.addBox(-54, -13.5, -50, -10.5, -1, 4);
  const fire = new THREE.Mesh(GEO.box(2.4, 1.4, 0.2), new THREE.MeshBasicMaterial({ color: 0xff7a1a })); fire.position.set(-52, 1.2, -10.4); area.root.add(fire);
  area.dyn.push({ update() { fire.material.color.setHSL(0.06, 1, 0.5 + Math.sin(G.time * 13) * 0.06); } });
  const anvil = new THREE.Group(); const am = mat(0x3a3a40); for (const [w, h, d, y] of [[1.4, 0.4, 0.7, 0.2], [0.6, 0.6, 0.5, 0.7], [1.8, 0.4, 0.7, 1.2]]) { const m = new THREE.Mesh(GEO.box(w, h, d), am); m.position.y = y; anvil.add(m); }
  anvil.position.set(-44, 0, -8); b.add(anvil); W.addCircle(-44, -8, 0.9, -1, 1.4);
  addNPC(area, 'npc_brannoc_ashby', -44, -5.5, 0, { forge: 'lanternfall' });
  b.box(-38, 4, -34, 6, -1, 1, 0x6a4a2a); addNPC(area, 'npc_wren', -36, 7.6, 0, { dismantle: true });
  // the quench pool
  const pool = new THREE.Mesh(new THREE.CircleGeometry(1.8, 20), new THREE.MeshBasicMaterial({ color: 0x3a7ab0 })); pool.rotation.x = -Math.PI / 2; pool.position.set(-50, 0.62, 4); area.root.add(pool);
  const rim = new THREE.Mesh(GEO.cyl(2.2, 2.3, 0.6, 16), mat(0x5a5a5e)); rim.position.set(-50, 0.3, 4); b.add(rim); W.addCircle(-50, 4, 2.2, -1, 0.6);
  area.interact.push({ x: -50, z: 4, y: 0, r: 3.4, label: 'The quench pool', act: () => G.events?.('quench') });
  // Spire Gate Plaza
  placeGate(area, 0, 0.05, -6, 0, '#e2742c');
  b.box(-18, -18, 18, 18, -0.2, 0.05, 0xb0a696, { noPhys: true });
  addNPC(area, 'npc_gatewarden_oro', 6, -4, -0.6, { spire: true, tale: true });
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; const l = makeLamp(true); l.position.set(Math.cos(a) * 16, 0, Math.sin(a) * 16); area.root.add(l); W.addCircle(Math.cos(a) * 16, Math.sin(a) * 16, 0.2, -1, 3); }
  // Training Yard (east, north half): dummies, the swinging log, Captain Rusk
  for (const [x0, z0, x1, z1] of [[22, -21, 58, -20], [22, -21, 23, -4], [57, -21, 58, -4]]) b.box(x0, z0, x1, z1, -1, 1.1, 0x7a5a3a);
  const dms = [dummy(area, 32, -14), dummy(area, 38, -14), dummy(area, 44, -14)]; area.trainDummies = dms;
  addNPC(area, 'npc_captain_rusk', 28, -8, Math.PI / 2, { tutorial: true });
  const log = new THREE.Group(); const lm = new THREE.Mesh(GEO.cyl(0.35, 0.35, 3, 8), mat(0x6a4a2a)); lm.rotation.z = Math.PI / 2; lm.position.y = -3; log.add(lm);
  const post = new THREE.Mesh(GEO.box(0.3, 5.5, 0.3), mat(0x5a3a22)); b.box(49.5, -16, 50.5, -15, -1, 5.5, 0x5a3a22); b.box(49.5, -7, 50.5, -6, -1, 5.5, 0x5a3a22); b.box(49.5, -16, 50.5, -6, 5.3, 5.6, 0x5a3a22, { noPhys: true });
  log.position.set(50, 5.3, -11); area.root.add(log); void post;
  area.dyn.push({ update() { const a = Math.sin(G.time * 2.2) * 1.0; log.rotation.z = a; const lx = 50 + Math.sin(a) * 3, ly = 5.3 - Math.cos(a) * 3; const P = G.player; if (P && !P.dead && Math.abs(P.pos.z - -11) < 1.8 && Math.abs(P.pos.x - lx) < 1 && Math.abs(P.pos.y + 1 - ly) < 1.4 && !P.invulnerable()) { if (!P.logT || G.time - P.logT > 1) { P.logT = G.time; P.takeHit(Math.round(P.s.maxHp * 0.05), { pos: { x: lx, z: -11 } }, { knock: 4, unblockable: true }); } } else if (P && Math.abs(P.pos.z + 11) < 1.8 && Math.abs(P.pos.x - lx) < 1.2 && P.state === 'roll') G.events?.('logRoll'); } });
  area.dummiesLabel = { x: 38, z: -16, y: 3.2 };
  // Ashring Arena (east, south half): opens in Phase 9
  for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; if (Math.abs(a - Math.PI) < 0.3) continue; const x = 42 + Math.cos(a) * 15, z = 24 + Math.sin(a) * 15; b.box(x - 1.4, z - 1.4, x + 1.4, z + 1.4, -1, 3.2, 0x7a6a5a); }
  b.box(25.5, 20, 27, 28, -1, 4, 0x4a3a2a); area.interact.push({ x: 25, z: 24, y: 0, r: 3, label: 'Ashring Arena', act: () => ui.toast?.('The Ring opens soon. Practise on the dummies, champion.') });
  addNPC(area, 'npc_herald_vash', 24, 30, -Math.PI / 2, {});
  // Lantern Alley (south-west): Glint's hidden stall
  house(b, -50, 30, 10, 8, 0, 0xd8c8a8, 0x6a3a2a); house(b, -26, 38, 8, 8, 0, 0xc8b898, 0x5a3a2a); house(b, -50, 41, 10, 4, 0, 0xd0c0a0, 0x6a3a2a);
  b.box(-40, 33, -36, 35, -1, 1, 0x3a2a3a); addNPC(area, 'npc_glint', -38, 36.4, Math.PI, { shop: 'shop_glint' });
  for (let i = 0; i < 4; i++) { const l = makeLamp(true); l.position.set(-56 + i * 9, 0, 24); area.root.add(l); }
  // Lantern Inn (south): stash and party board
  const inn = shop(b, 0, 38, 16, 10, Math.PI, 0x6a3a22, 0xd8c8a8, 0xe2a040); addNPC(area, 'npc_tamsin', inn.x, inn.z + 2.2, 0, { stash: true, party: true });
  // houses with lit windows
  for (const [x, z, r] of [[-28, -12, 0], [-24, 14, Math.PI / 2], [18, 34, 0], [52, 40, Math.PI], [-30, 26, 0.3]]) house(b, x, z, 7, 6, r, 0xd8c8a8, 0x7a3a22);
  b.finish(); G.scene.add(area.root);
  area.spawn = { x: 0, z: 0, y: 0.05, yaw: Math.PI }; area.music = { field: 'MU_LanternfallByDay', night: 'MU_LanternfallByNight' };
  area.zones = [
    { key: 'market', name: 'Market Row', shape: { t: 'rect', x0: -60, x1: 20, z0: -45, z1: -22 } }, { key: 'hill', name: 'Hill Road', shape: { t: 'rect', x0: 20, x1: 60, z0: -45, z1: -22 } },
    { key: 'forge', name: 'Forge District', shape: { t: 'rect', x0: -60, x1: -20, z0: -22, z1: 22 } }, { key: 'plaza', name: 'Spire Gate Plaza', shape: { t: 'rect', x0: -20, x1: 20, z0: -22, z1: 22 } },
    { key: 'yard', name: 'Training Yard', shape: { t: 'rect', x0: 20, x1: 60, z0: -22, z1: 0 } }, { key: 'arena', name: 'Ashring Arena', shape: { t: 'rect', x0: 20, x1: 60, z0: 0, z1: 45 } },
    { key: 'alley', name: 'Lantern Alley', shape: { t: 'rect', x0: -60, x1: -20, z0: 22, z1: 45 } }, { key: 'inn', name: 'Lantern Inn', shape: { t: 'rect', x0: -20, x1: 20, z0: 22, z1: 45 } },
  ].map((z) => ({ ...z, sdf: sdfOf(z.shape), kind: 'town' }));
  area.zoneAt = (x, z) => area.zones.find((q) => q.sdf(x, z) < 0) || null;
  return area;
}

export function buildAnvilreach() {
  const area = townBase('anvilreach', 'Anvilreach', 160, 120, { ground: [0x6a625a, 0x5e564e], path: 0x7a7066, wall: 0x4a423c, sky: 0xc89878, fog: 0xb89880, color: '#c8703a' });
  const b = new Build(area); const W = area.W;
  for (const [x0, z0, x1, z1] of [[-81, -61, 81, -60], [-81, 60, 81, 61], [-81, -61, -80, 61], [80, -61, 81, 61]]) b.box(x0, z0, x1, z1, -1, 5, 0x4a423c);
  b.box(-81, -70, 81, -61, -1, 60, 0x5a524a); // the Spire's wall behind the city
  for (let i = 0; i < 14; i++) { const x = -75 + i * 11; b.box(x - 1.2, -64, x + 1.2, -61.5, 0, 20 + (i % 3) * 6, 0x3a322c, { noPhys: true }); }
  const road = (x0, z0, x1, z1) => b.box(x0, z0, x1, z1, -0.2, 0.03, 0x8a8076, { noPhys: true }); road(-80, -3, 80, 3); road(-3, -60, 3, 60);
  const wh = shop(b, -53, -48, 16, 10, 0, 0x3a3a42, 0x6a625a, 0xc8703a); addNPC(area, 'npc_kade', wh.x, wh.z - 2.2, Math.PI, { shop: 'shop_weapon_hall' });
  const ah = shop(b, 53, -48, 16, 10, 0, 0x3a3a42, 0x6a625a, 0x7a8aa8); addNPC(area, 'npc_marrow', ah.x, ah.z - 2.2, Math.PI, { shop: 'shop_armor_hall' });
  // Grand Forge and the Crystal Crucible
  b.box(-24, -58, 24, -56, -1, 9, 0x3a322c);
  const fur = new THREE.Mesh(GEO.box(8, 6, 4), mat(0x3a2a22)); fur.position.set(-10, 3, -53); b.add(fur); W.addBox(-14, -55, -6, -51, -1, 6);
  const fire = new THREE.Mesh(GEO.box(5, 2, 0.2), new THREE.MeshBasicMaterial({ color: 0xff7a1a })); fire.position.set(-10, 1.6, -50.9); area.root.add(fire);
  const cru = new THREE.Mesh(GEO.cyl(1.6, 1.2, 1.6, 12), mat(0x5a5a6a)); cru.position.set(12, 0.8, -50); b.add(cru); W.addCircle(12, -50, 1.7, -1, 1.6);
  const glowc = new THREE.Mesh(new THREE.CircleGeometry(1.4, 16), new THREE.MeshBasicMaterial({ color: 0x9ad8ff })); glowc.rotation.x = -Math.PI / 2; glowc.position.set(12, 1.62, -50); area.root.add(glowc);
  area.dyn.push({ update() { fire.material.color.setHSL(0.06, 1, 0.5 + Math.sin(G.time * 11) * 0.06); glowc.material.color.setHSL(0.55 + Math.sin(G.time) * 0.05, 0.8, 0.7); } });
  addNPC(area, 'npc_forgemother_hale', -10, -46, 0, { forge: 'grand_forge' });
  addNPC(area, 'npc_ossian', 12, -46, 0, { crucible: true });
  // Spire Gate Plaza (west)
  placeGate(area, -53, 0.05, -4, Math.PI / 2, '#c8703a'); addNPC(area, 'npc_gatewarden_ilya', -47, 3, -Math.PI / 2, { spire: true });
  // Duel Ring round the statue of the first climber holding the Bound Blade
  const st = makeStatue(3.2, true); st.position.set(0, 1.2, 0); b.add(st); b.box(-3, -3, 3, 3, -1, 1.2, 0x7a7266); W.addCircle(0, 0, 3.2, -1, 12);
  for (let i = 0; i < 30; i++) { const a = (i / 30) * TAU; if (Math.abs(Math.sin(a)) > 0.95) continue; const x = Math.cos(a) * 18, z = Math.sin(a) * 15; b.box(x - 1.4, z - 1.4, x + 1.4, z + 1.4, -1, 0.9 + (i % 2) * 0.5, 0x6a625a); }
  addNPC(area, 'npc_duelmaster_sera', 9, 12, Math.PI, {});
  // Anvil Inn (east)
  const inn = shop(b, 58, 0, 14, 10, -Math.PI / 2, 0x6a3a22, 0x8a7a6a, 0xe2a040); addNPC(area, 'npc_brom', inn.x - 2.2, inn.z, Math.PI / 2, { stash: true });
  // Chimney Row (south-west), Undercroft stairs (south), Lookout (south-east)
  for (let i = 0; i < 5; i++) { house(b, -70 + i * 11, 44, 8, 7, 0, 0x7a6a5a, 0x3a322c); b.box(-70 + i * 11 + 2, 42, -70 + i * 11 + 3.2, 43.2, 3, 10, 0x3a322c, { noPhys: true }); }
  b.box(-6, 26, 6, 40, -1, 0.06, 0x3a342e, { noPhys: true }); b.box(-7, 25, -6, 41, -1, 2.5, 0x4a423c); b.box(6, 25, 7, 41, -1, 2.5, 0x4a423c);
  for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(GEO.box(2.2, 2.6, 0.3), mat(0x8a8276)); t.position.set(-6.6 + 0.2, 1.4, 28 + i * 3.4); t.rotation.y = Math.PI / 2; b.add(t); }
  addNPC(area, 'npc_the_keeper_below', 0, 36, Math.PI, { echo: true, carvings: true });
  b.box(56, 56, 80, 57, 0, 1.4, 0x3a322c); area.interact.push({ x: 68, z: 54, y: 0, r: 4, label: 'Look down the Spire', act: () => G.events?.('lookout') });
  for (let i = 0; i < 10; i++) { const l = makeLamp(true); l.position.set(-70 + i * 16, 0, 8); area.root.add(l); }
  b.finish(); G.scene.add(area.root);
  area.spawn = { x: -46, z: -4, y: 0.05, yaw: Math.PI / 2 }; area.music = { field: 'MU_Anvilreach' };
  const R = (key, name, x0, x1, z0, z1) => ({ key, name, shape: { t: 'rect', x0, x1, z0, z1 }, kind: 'town' });
  area.zones = [R('wh', 'Weapon Hall', -80, -27, -60, -20), R('gf', 'Grand Forge', -27, 27, -60, -20), R('ah', 'Armor Hall', 27, 80, -60, -20), R('gp', 'Spire Gate Plaza', -80, -27, -20, 20), R('dr', 'Duel Ring', -27, 27, -20, 20), R('inn', 'Anvil Inn', 27, 80, -20, 20), R('cr', 'Chimney Row', -80, -27, 20, 60), R('uc', 'The Undercroft', -27, 27, 20, 60), R('lo', 'Lookout', 27, 80, 20, 60)].map((z) => ({ ...z, sdf: sdfOf(z.shape) }));
  area.zoneAt = (x, z) => area.zones.find((q) => q.sdf(x, z) < 0) || null;
  return area;
}

// The Echo Hall under Anvilreach: refight a beaten boss; echoes drop only materials and catalysts (14.2)
export function buildEcho(bossId) {
  const def = D.mob[bossId]; const fd = D.floorByNum[def.floor];
  const area = townBase('echo', 'Echo Hall', 70, 70, { ground: [0x3a3644, 0x34303c], path: 0x4a4656, wall: 0x2a2632, sky: 0x1a1824, fog: 0x2a2632, color: fd?.color || '#9a8ad8' });
  area.kind = 'echo'; area.echoOf = bossId; area.surface = 'stone';
  const b = new Build(area);
  for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU; const x = Math.cos(a) * 30, z = Math.sin(a) * 30; b.box(x - 2.2, z - 2.2, x + 2.2, z + 2.2, -1, 9, 0x2e2a38); const g = new THREE.Mesh(GEO.box(0.3, 1.4, 0.3), new THREE.MeshBasicMaterial({ color: 0x9a8ad8 })); g.position.set(x * 0.92, 4, z * 0.92); b.add(g, true); }
  b.finish(); G.scene.add(area.root);
  placeGate(area, 0, 0.05, 24, Math.PI, fd?.color || '#9a8ad8');
  area.spawn = { x: 0, z: 18, y: 0.05, yaw: Math.PI };
  area.groups.push({ def, x: 0, z: -10, size: 1, respawn: 1e9, zone: { id: 'echo_hall', kind: 'boss' }, mobs: [], deadAt: -1e9, echo: true });
  const bossZone = fd?.zones.find((z) => z.spawns.some((s) => s.enemy === bossId));
  for (const s of bossZone?.spawns || []) if (s.kind === 'mob') { const md = D.mob[s.enemy]; s.points.forEach((_, i) => area.groups.push({ def: md, x: -8 + i * 5, z: -14, size: 1, respawn: 1e9, zone: { id: 'echo_hall', kind: 'boss' }, mobs: [], deadAt: -1e9 })); }
  area.groups.sort((a, q) => (q.def.kind === 'boss') - (a.def.kind === 'boss'));
  area.music = { field: 'MU_EchoHall', boss: fd?.music?.boss || 'MU_EchoHall' };
  area.zones = [{ key: 'echo', name: `Echo of ${def.name}`, shape: { t: 'circle', x: 0, z: 0, r: 30 }, kind: 'boss', id: 'echo_hall' }].map((z) => ({ ...z, sdf: sdfOf(z.shape) }));
  area.zoneAt = (x, z) => area.zones[0];
  area.portalHome = true;
  return area;
}

export function buildArea(id, o = {}) {
  G.chests.length = 0;
  let a;
  if (id === 'lanternfall') a = buildLanternfall();
  else if (id === 'anvilreach') a = buildAnvilreach();
  else if (id === 'echo') a = buildEcho(o.boss);
  else a = buildFloor(D.floor[id]);
  placeChests(a);
  return a;
}

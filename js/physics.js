// The collision world: a height grid for the ground, boxes (walls, buildings, platforms), ramps (stairs),
// circles (trees, rocks, pillars) and water. Everything that walks uses it.
import { clamp } from './util.js';

const CELL = 8;
export const VOID_H = -25;
export class PhysWorld {
  constructor(minX, minZ, maxX, maxZ) {
    this.minX = minX; this.minZ = minZ; this.maxX = maxX; this.maxZ = maxZ;
    this.res = 1; this.nx = Math.ceil((maxX - minX) / this.res) + 1; this.nz = Math.ceil((maxZ - minZ) / this.res) + 1;
    this.h = new Float32Array(this.nx * this.nz); this.vmask = new Uint8Array(this.nx * this.nz); // vmask: 1 where the ground falls away (chasms, lava, crevasses)
    this.boxes = []; this.ramps = []; this.circles = []; this.grid = new Map();
    this.waterY = -1000; this.deep = 1.3; this.killY = -30; this.voids = []; // voids: {x0,x1,z0,z1} where the ground falls away
  }
  // fn returns the ground height; VOID_H (or lower) marks a drop that bodies fall through
  setHeightFn(fn) { for (let j = 0; j < this.nz; j++) for (let i = 0; i < this.nx; i++) { const h = fn(this.minX + i * this.res, this.minZ + j * this.res); const k = j * this.nx + i; this.h[k] = h; this.vmask[k] = h <= VOID_H + 0.01 ? 1 : 0; } }
  terrain(x, z) {
    const fx = clamp((x - this.minX) / this.res, 0, this.nx - 1.001), fz = clamp((z - this.minZ) / this.res, 0, this.nz - 1.001);
    const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, n = this.nx, H = this.h;
    const a = H[j * n + i], b = H[j * n + i + 1], c = H[(j + 1) * n + i], d = H[(j + 1) * n + i + 1];
    return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
  }
  inVoid(x, z) {
    const i = Math.round((x - this.minX) / this.res), j = Math.round((z - this.minZ) / this.res);
    if (i >= 0 && j >= 0 && i < this.nx && j < this.nz && this.vmask[j * this.nx + i]) return true;
    for (const v of this.voids) if (x > v.x0 && x < v.x1 && z > v.z0 && z < v.z1) return true; return false;
  }
  ground(x, z) { return this.inVoid(x, z) ? -60 : this.terrain(x, z); }
  _cells(x0, z0, x1, z1, cb) {
    const i0 = Math.floor(x0 / CELL), i1 = Math.floor(x1 / CELL), j0 = Math.floor(z0 / CELL), j1 = Math.floor(z1 / CELL);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) cb(i + ',' + j);
  }
  _add(obj, x0, z0, x1, z1) { this._cells(x0, z0, x1, z1, (k) => { let c = this.grid.get(k); if (!c) this.grid.set(k, (c = [])); c.push(obj); }); }
  // A solid box. top: walkable top surface (y1). solid: blocks sideways when its top is above step height.
  addBox(x0, z0, x1, z1, y0, y1, o = {}) {
    const b = { t: 'box', x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), y0, y1, active: true, walk: o.walk !== false, solid: o.solid !== false, tag: o.tag || '', big: o.big || false, data: o.data };
    this.boxes.push(b); this._add(b, b.x0, b.z0, b.x1, b.z1); return b;
  }
  // A ramp: walkable slope from h0 at the low edge to h1 at the high edge along an axis
  addRamp(x0, z0, x1, z1, axis, h0, h1, o = {}) {
    const r = { t: 'ramp', x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), axis, h0, h1, active: true, tag: o.tag || '', data: o.data };
    this.ramps.push(r); this._add(r, r.x0, r.z0, r.x1, r.z1); return r;
  }
  addCircle(x, z, r, y0, y1, o = {}) { const c = { t: 'circ', x, z, r, y0, y1, active: true, tag: o.tag || '', data: o.data }; this.circles.push(c); this._add(c, x - r, z - r, x + r, z + r); return c; }
  near(x, z, r, cb) {
    const seen = new Set();
    this._cells(x - r, z - r, x + r, z + r, (k) => { const c = this.grid.get(k); if (c) for (const o of c) if (!seen.has(o)) { seen.add(o); cb(o); } });
  }
  rampHeight(r, x, z) {
    const t = r.axis === 'x' ? (x - r.x0) / (r.x1 - r.x0) : r.axis === '-x' ? (r.x1 - x) / (r.x1 - r.x0) : r.axis === 'z' ? (z - r.z0) / (r.z1 - r.z0) : (r.z1 - z) / (r.z1 - r.z0);
    return r.h0 + (r.h1 - r.h0) * clamp(t, 0, 1);
  }
  // Highest walkable height at (x,z) that is no higher than y + step
  floorAt(x, z, y, step = 0.6, out) {
    let best = this.ground(x, z), tag = 'ground', obj = null;
    this.near(x, z, 0.1, (o) => {
      if (!o.active) return;
      if (o.t === 'box') { if (o.walk && x >= o.x0 && x <= o.x1 && z >= o.z0 && z <= o.z1 && o.y1 <= y + step && o.y1 > best) { best = o.y1; tag = o.tag; obj = o; } }
      else if (o.t === 'ramp') { if (x >= o.x0 && x <= o.x1 && z >= o.z0 && z <= o.z1) { const h = this.rampHeight(o, x, z); if (h <= y + step && h > best) { best = h; tag = o.tag; obj = o; } } }
    });
    if (out) { out.tag = tag; out.obj = obj; }
    return best;
  }
  // Push a circle (x,z,r) at height y..y+height out of solids. Returns the corrected position.
  resolve(p, r, height, step = 0.6, big = false) {
    for (let iter = 0; iter < 2; iter++) {
      this.near(p.x, p.z, r + 0.5, (o) => {
        if (!o.active) return;
        if (o.t === 'box') {
          if (!o.solid && !(big && o.big)) return;
          if (o.big && !big) return; // a "big" barrier only stops large mobs
          if (o.y1 <= p.y + step || o.y0 >= p.y + height) return;
          const cx = clamp(p.x, o.x0, o.x1), cz = clamp(p.z, o.z0, o.z1);
          let dx = p.x - cx, dz = p.z - cz; const d2 = dx * dx + dz * dz;
          if (d2 > r * r) return;
          if (d2 < 1e-8) { // centre inside the box: push out on the nearest side
            const l = p.x - o.x0, rr = o.x1 - p.x, t = p.z - o.z0, b = o.z1 - p.z; const m = Math.min(l, rr, t, b);
            if (m === l) p.x = o.x0 - r; else if (m === rr) p.x = o.x1 + r; else if (m === t) p.z = o.z0 - r; else p.z = o.z1 + r;
          } else { const d = Math.sqrt(d2); p.x = cx + (dx / d) * r; p.z = cz + (dz / d) * r; }
        } else if (o.t === 'circ') {
          if (o.y1 <= p.y + step || o.y0 >= p.y + height) return;
          const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz), m = r + o.r;
          if (d < m && d > 1e-6) { p.x = o.x + (dx / d) * m; p.z = o.z + (dz / d) * m; }
        }
      });
    }
    p.x = clamp(p.x, this.minX + 1, this.maxX - 1); p.z = clamp(p.z, this.minZ + 1, this.maxZ - 1);
  }
  isDeep(x, z) { return this.terrain(x, z) < this.waterY - this.deep && !this.inVoid(x, z); }
  // Step along a ray; returns the free distance (used by the camera)
  ray(ox, oy, oz, dx, dy, dz, maxD) {
    const step = 0.35;
    for (let d = 0.3; d < maxD; d += step) {
      const x = ox + dx * d, y = oy + dy * d, z = oz + dz * d;
      if (y < this.terrain(x, z) + 0.2 && !this.inVoid(x, z)) return Math.max(0.3, d - step);
      let hit = false;
      this.near(x, z, 0.1, (o) => { if (hit || !o.active || o.t !== 'box' || !o.solid || o.big) return; if (x > o.x0 && x < o.x1 && z > o.z0 && z < o.z1 && y > o.y0 && y < o.y1) hit = true; });
      if (hit) return Math.max(0.3, d - step);
    }
    return maxD;
  }
}

// Move a body with gravity, steps, ramps and water. body: {pos:{x,y,z}, vy, r, h, onGround, big}
export function moveBody(W, b, dx, dz, dt, o = {}) {
  const grav = o.gravity ?? 22;
  const p = b.pos; const ox = p.x, oz = p.z;
  if (o.noclip) { p.x += dx; p.z += dz; p.y += (b.vy || 0) * dt; b.onGround = false; return; }
  // Sub-steps for fast movement
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.5));
  for (let i = 0; i < n; i++) {
    const px = p.x, pz = p.z;
    p.x += dx / n; p.z += dz / n;
    W.resolve(p, b.r, b.h, 0.6, b.big);
    // Deep water is a wall for walkers
    if (!o.fly && W.isDeep(p.x, p.z) && !W.isDeep(px, pz)) { p.x = px; p.z = pz; }
    // Can't walk up a sheer step
    const fl = W.floorAt(p.x, p.z, p.y, 0.6);
    if (fl > p.y + 0.6 && b.onGround) { p.x = px; p.z = pz; }
  }
  if (o.fly) { p.y += (b.vy || 0) * dt; const g = W.floorAt(p.x, p.z, p.y, 0.3); if (p.y < g) p.y = g; b.onGround = false; return; }
  const info = {};
  const floor = W.floorAt(p.x, p.z, p.y, b.onGround ? 0.6 : 0.15, info);
  b.vy = (b.vy || 0) - grav * dt;
  p.y += b.vy * dt;
  if (p.y <= floor) {
    if (!b.onGround && b.vy < -6 && o.onLand) o.onLand(-b.vy);
    p.y = floor; b.vy = 0; b.onGround = true; b.floorTag = info.tag; b.floorObj = info.obj;
  } else if (b.onGround && p.y - floor < 0.6 && b.vy <= 0) { p.y = floor; b.vy = 0; b.floorTag = info.tag; b.floorObj = info.obj; } // stick to slopes going down
  else { b.onGround = false; b.floorTag = null; b.floorObj = null; }
  b.inWater = p.y < W.waterY - 0.3;
  b.moved = Math.hypot(p.x - ox, p.z - oz);
}

// Small shared helpers: maths, seeded randomness, noise, colours from words, formatting.

export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => t * t * (3 - 2 * t);
export const rand = (a = 0, b = 1) => a + Math.random() * (b - a);
export const randInt = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const dist2 = (ax, az, bx, bz) => { const dx = ax - bx, dz = az - bz; return Math.sqrt(dx * dx + dz * dz); };
export function angDiff(a, b) { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; }
export function approachAngle(a, b, maxStep) { const d = angDiff(a, b); return a + clamp(d, -maxStep, maxStep); }

// Seeded random (mulberry32)
export function mulberry(seed) {
  let a = seed >>> 0;
  const f = () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.range = (lo, hi) => lo + f() * (hi - lo);
  f.int = (lo, hi) => Math.floor(lo + f() * (hi - lo + 1));
  f.pick = (arr) => arr[Math.floor(f() * arr.length)];
  return f;
}
export function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

// Value noise 2D (smooth), seeded
export function makeNoise(seed) {
  const r = mulberry(seed); const P = new Float32Array(512);
  for (let i = 0; i < 512; i++) P[i] = r();
  const h = (x, y) => P[((x * 73856093) ^ (y * 19349663)) & 511];
  const n = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = smooth(xf), v = smooth(yf);
    const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
    return lerp(lerp(a, b, u), lerp(c, d, u), v) * 2 - 1;
  };
  n.fbm = (x, y, oct = 4) => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < oct; i++) { s += n(x * f, y * f) * a; a *= 0.5; f *= 2.03; } return s; };
  return n;
}

// Distance from point to segment
export function segDist(px, pz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az; const l2 = dx * dx + dz * dz || 1;
  const t = clamp(((px - ax) * dx + (pz - az) * dz) / l2, 0, 1);
  const x = ax + dx * t, z = az + dz * t; return { d: Math.hypot(px - x, pz - z), t };
}

// Colours named in the plan's look briefs, so each model takes its colours from its own description.
const WORDS = [
  ['moss-green', 0x5f8a3a], ['moss', 0x5f8a3a], ['green', 0x4f9a45], ['emerald', 0x2e9a6a], ['birch', 0xe8e2d0], ['white', 0xe9e9e4],
  ['snow', 0xf0f4f8], ['ice', 0xa8d8f0], ['frost', 0xbfe3f5], ['icy', 0xbfe3f5], ['pale', 0xd9d2c2], ['grey', 0x8c8f93], ['gray', 0x8c8f93],
  ['silver', 0xc7ccd3], ['iron', 0x6b6f75], ['dark-iron', 0x3c3f45], ['dark iron', 0x3c3f45], ['steel', 0x9aa3ad], ['stone', 0x8e877c],
  ['granite', 0x8a857d], ['sand', 0xd8bf8a], ['sandy', 0xd8bf8a], ['tan', 0xc9a76f], ['gold', 0xe0b040], ['golden', 0xe0b040],
  ['amber', 0xe39a2c], ['honey', 0xe8a83a], ['orange', 0xe0782c], ['rust', 0xa8502c], ['rust-red', 0xa8402c], ['red', 0xb83a2e],
  ['crimson', 0xa01e2a], ['ember', 0xe2542c], ['fire', 0xf06a20], ['lava', 0xff5a1a], ['brown', 0x7a5232], ['bark', 0x6b4a2e],
  ['wood', 0x8a6a42], ['leather', 0x7a5432], ['black', 0x2a2a2e], ['charcoal', 0x35343a], ['ash', 0x6e6a66], ['purple', 0x7a4aa8],
  ['violet', 0x8a5ac8], ['lilac', 0xb59ad8], ['pink', 0xe07aa8], ['rose', 0xd86a8a], ['blossom', 0xf0a8c8], ['blue', 0x3f72c8],
  ['teal', 0x2a9a98], ['cyan', 0x5ad0e0], ['sea', 0x3a7aa8], ['bone', 0xe6dcc2], ['ivory', 0xf0e8d0], ['cream', 0xf0e2c0],
  ['yellow', 0xe8d040], ['olive', 0x7a7a3a], ['jade', 0x4aa078], ['copper', 0xb8703a], ['bronze', 0xa8783a], ['brass', 0xc8a040],
  ['shadow', 0x2a2630], ['dusk', 0x4a4f6a], ['night', 0x2a2e48], ['ghost', 0xc8d8e8], ['spectral', 0x9ad8e8], ['glowing', 0xfff0a0],
  ['mushroom', 0x9a6ab8], ['fungal', 0x8a6aa0], ['toxic', 0x8ad04a], ['bog', 0x4a5a3a], ['mud', 0x5a4a32], ['thorn', 0x4a5a2a],
];
export function colorsFromText(text, fallback = [0x8a7a6a, 0x5a4a3a]) {
  const t = (text || '').toLowerCase(); const found = [];
  for (const [w, c] of WORDS) { const i = t.indexOf(w); if (i >= 0) found.push([i, c, w.length]); }
  found.sort((a, b) => a[0] - b[0]);
  const out = []; let lastEnd = -1;
  for (const [i, c, l] of found) { if (i >= lastEnd) { out.push(c); lastEnd = i + l; } }
  while (out.length < 2) out.push(fallback[out.length] ?? fallback[0]);
  return out;
}
export const has = (text, ...words) => { const t = (text || '').toLowerCase(); return words.some((w) => t.includes(w)); };

export function fmt(n) {
  if (n == null) return '—';
  if (Math.abs(n) >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 1 : 2).replace(/\.0+$/, '') + 'M';
  return Math.round(n).toLocaleString('en-US');
}
export function pct(p) { if (p >= 0.01) return (p * 100).toFixed(p >= 0.1 ? 0 : 1).replace(/\.0$/, '') + '%'; return (p * 100).toFixed(p >= 0.001 ? 2 : 3) + '%'; }
export const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

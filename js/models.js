// Procedural models: the hero, every enemy (by rig family), every person, every weapon and the world's props.
// Shapes and colours come from each thing's written look brief in the data pack.
import * as THREE from 'three';
import { colorsFromText, has, hashStr, mulberry } from './util.js';
import { TIER_COLOR, tierOf } from './data.js';

const geoCache = new Map();
const G = {
  box: (w, h, d) => key('b', w, h, d, () => new THREE.BoxGeometry(w, h, d)),
  cyl: (rt, rb, h, s = 7) => key('c', rt, rb, h, s, () => new THREE.CylinderGeometry(rt, rb, h, s)),
  sph: (r, ws = 8, hs = 6) => key('s', r, ws, hs, () => new THREE.SphereGeometry(r, ws, hs)),
  cone: (r, h, s = 7) => key('k', r, h, s, () => new THREE.ConeGeometry(r, h, s)),
  ico: (r, d = 0) => key('i', r, d, () => new THREE.IcosahedronGeometry(r, d)),
  tor: (r, t, rs = 6, ts = 14, arc = Math.PI * 2) => key('t', r, t, rs, ts, arc, () => new THREE.TorusGeometry(r, t, rs, ts, arc)),
  dod: (r) => key('d', r, () => new THREE.DodecahedronGeometry(r, 0)),
};
function key(...a) { const f = a.pop(); const k = a.join('|'); let g = geoCache.get(k); if (!g) { g = f(); g.userData.cached = true; geoCache.set(k, g); } return g; }
export { G as GEO };

const matCache = new Map();
export function mat(color, o = {}) {
  const k = color + '|' + (o.emissive || 0) + '|' + (o.transparent ? o.opacity : 1) + (o.unique ? Math.random() : '');
  if (!o.unique && matCache.has(k)) return matCache.get(k);
  const m = new THREE.MeshLambertMaterial({ color, flatShading: true, emissive: o.emissive || 0, transparent: !!o.transparent, opacity: o.opacity ?? 1, depthWrite: o.depthWrite ?? !o.transparent, side: o.side ?? THREE.FrontSide });
  if (!o.unique) matCache.set(k, m); return m;
}
export const VC = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
export function vcMat() { return new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }); }

function P(parent, geom, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = null) {
  const m = new THREE.Mesh(geom, typeof color === 'object' ? color : mat(color));
  m.position.set(x, y, z); m.rotation.set(rx, ry, rz); if (s) { if (typeof s === 'number') m.scale.setScalar(s); else m.scale.set(s[0], s[1], s[2]); }
  m.castShadow = true; parent.add(m); return m;
}
const J = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

// ---- Baking: many coloured parts into one geometry with vertex colours (one draw call) -------
const _c = new THREE.Color();
export function bake(group, { keepRoot = false } = {}) {
  group.updateMatrixWorld(true);
  const inv = keepRoot ? new THREE.Matrix4().copy(group.matrixWorld).invert() : new THREE.Matrix4();
  const pos = [], nor = [], col = [];
  group.traverse((o) => {
    if (!o.isMesh) return;
    let g = o.geometry; g = g.index ? g.toNonIndexed() : g.clone();
    const m = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld); g.applyMatrix4(m);
    const p = g.attributes.position.array, n = g.attributes.normal.array;
    _c.copy(o.material.color);
    const vc = g.attributes.color?.array;
    for (let i = 0; i < p.length; i += 3) { pos.push(p[i], p[i + 1], p[i + 2]); nor.push(n[i], n[i + 1], n[i + 2]); if (vc) col.push(vc[i], vc[i + 1], vc[i + 2]); else col.push(_c.r, _c.g, _c.b); }
    g.dispose();
  });
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  out.computeBoundingSphere();
  return out;
}
// Bake each joint's own meshes into one mesh per joint (keeps the joints animatable)
export function bakeJoints(root, material) {
  const joints = []; root.traverse((o) => { if (o.isGroup || o === root) joints.push(o); });
  for (const j of joints) {
    const meshes = j.children.filter((c) => c.isMesh && !c.userData.keep);
    if (!meshes.length) continue;
    const tmp = new THREE.Group(); for (const m of meshes) { j.remove(m); tmp.add(m); }
    const mm = new THREE.Mesh(bake(tmp), material); mm.castShadow = true; j.add(mm);
  }
}

// ---- Humanoid (hero, people, humanoid enemies) -------------------------------------------------
// Rest pose: arms down, facing +Z. Joints: hips, chest, neck, head, sL/sR (shoulders), eL/eR (elbows), hL/hR (hands), wR (wrist), lL/lR (hips), kL/kR (knees)
export function makeHumanoid(o = {}) {
  const s = o.scale || 1;
  const skin = o.skin ?? 0xe0b48c, main = o.main ?? 0x4a6a8a, second = o.second ?? 0x7a5432, trim = o.trim ?? 0xd8b060, hair = o.hairColor ?? 0x3a2a1c;
  const root = new THREE.Group(); const j = {};
  const bulk = o.bulk || 1;
  j.hips = J(root, 0, 0.95, 0);
  P(j.hips, G.box(0.36 * bulk, 0.2, 0.22), second, 0, 0, 0);
  j.chest = J(j.hips, 0, 0.12, 0);
  P(j.chest, G.box(0.42 * bulk, 0.5, 0.26 * bulk), main, 0, 0.27, 0);
  P(j.chest, G.box(0.44 * bulk, 0.06, 0.28 * bulk), trim, 0, 0.03, 0);
  if (o.apron) P(j.chest, G.box(0.36, 0.62, 0.04), o.apron, 0, 0.12, 0.15);
  j.neck = J(j.chest, 0, 0.55, 0);
  j.head = J(j.neck, 0, 0.04, 0);
  P(j.head, G.box(0.26, 0.28, 0.26), skin, 0, 0.14, 0);
  // face
  const eye = o.eyeColor ?? 0x2a2a2a; const face = o.face ?? 0;
  const ey = 0.16 + (face === 2 ? 0.02 : 0), ew = face === 3 ? 0.06 : 0.045;
  P(j.head, G.box(ew, 0.04, 0.02), eye, -0.06, ey, 0.13); P(j.head, G.box(ew, 0.04, 0.02), eye, 0.06, ey, 0.13);
  if (face === 1) P(j.head, G.box(0.16, 0.025, 0.02), 0x6a3a2a, 0, 0.06, 0.13);
  if (face === 2) P(j.head, G.box(0.05, 0.07, 0.05), skin, 0, 0.11, 0.15);
  if (o.beard) P(j.head, G.box(0.24, 0.16, 0.08), o.beard, 0, 0.02, 0.12);
  addHair(j.head, o.hair ?? 0, hair);
  if (o.hat) addHat(j.head, o.hat, o.hatColor ?? second);
  // arms
  const armL = 0.3, foreL = 0.28;
  for (const side of ['L', 'R']) {
    const sx = side === 'L' ? 1 : -1;
    const sh = J(j.chest, sx * (0.25 * bulk), 0.47, 0); j['s' + side] = sh;
    P(sh, G.box(0.13 * bulk, armL, 0.13 * bulk), main, 0, -armL / 2, 0);
    const el = J(sh, 0, -armL, 0); j['e' + side] = el;
    P(el, G.box(0.11 * bulk, foreL, 0.11 * bulk), skin, 0, -foreL / 2, 0);
    P(el, G.box(0.13 * bulk, 0.08, 0.13 * bulk), second, 0, -0.04, 0);
    const hand = J(el, 0, -foreL, 0); j['h' + side] = hand;
    P(hand, G.box(0.11 * bulk, 0.11, 0.11 * bulk), skin, 0, -0.05, 0);
  }
  j.wR = J(j.hR, 0, -0.06, 0.02);
  j.wL = J(j.hL, 0, -0.06, 0.02);
  if (o.pauldron !== false) P(j.sL, G.box(0.2 * bulk, 0.1, 0.22 * bulk), trim, 0.03, 0.02, 0, 0, 0, 0.25);
  // legs
  for (const side of ['L', 'R']) {
    const sx = side === 'L' ? 1 : -1;
    const hp = J(j.hips, sx * 0.1 * bulk, -0.05, 0); j['l' + side] = hp;
    P(hp, G.box(0.15 * bulk, 0.45, 0.16 * bulk), second, 0, -0.22, 0);
    const kn = J(hp, 0, -0.45, 0); j['k' + side] = kn;
    P(kn, G.box(0.13 * bulk, 0.42, 0.14 * bulk), o.legs ?? 0x3a3028, 0, -0.2, 0);
    P(kn, G.box(0.15 * bulk, 0.1, 0.24 * bulk), o.boots ?? 0x2a2018, 0, -0.42, 0.04);
  }
  if (o.scarf) { // two-tone scarf with a tail (springs in the update)
    P(j.chest, G.box(0.34, 0.1, 0.3), o.scarf[0], 0, 0.52, 0);
    j.scarf = J(j.chest, 0.08, 0.5, -0.15);
    P(j.scarf, G.box(0.09, 0.42, 0.04), o.scarf[1], 0, -0.2, 0);
  }
  if (o.sheath) { const sh = J(j.chest, 0, 0.28, -0.16); sh.rotation.z = 0.8; P(sh, G.box(0.08, 0.8, 0.06), 0x3a2a1c, 0, 0, 0); j.sheath = sh; }
  if (o.cape) { j.cape = J(j.chest, 0, 0.5, -0.15); P(j.cape, G.box(0.46, 0.9, 0.04), o.cape, 0, -0.45, 0); }
  if (o.robe) P(j.hips, G.cyl(0.24, 0.34, 0.8, 8), o.robe, 0, -0.42, 0);
  root.scale.setScalar(s);
  const material = o.material || vcMat();
  if (o.bake !== false) bakeJoints(root, material);
  return { root, j, material, height: 1.8 * s, kind: 'H' };
}
function addHair(head, style, c) {
  switch (style % 8) {
    case 0: P(head, G.box(0.28, 0.08, 0.28), c, 0, 0.3, 0); P(head, G.box(0.28, 0.16, 0.06), c, 0, 0.22, -0.12); break; // short
    case 1: P(head, G.box(0.29, 0.1, 0.29), c, 0, 0.3, 0); P(head, G.box(0.3, 0.32, 0.08), c, 0, 0.12, -0.13); break; // long
    case 2: P(head, G.cone(0.08, 0.2, 5), c, 0, 0.38, 0); P(head, G.box(0.28, 0.06, 0.28), c, 0, 0.29, 0); break; // spike
    case 3: P(head, G.box(0.28, 0.08, 0.28), c, 0, 0.3, 0); P(head, G.sph(0.08), c, 0, 0.3, -0.18); break; // bun
    case 4: P(head, G.box(0.08, 0.14, 0.3), c, 0, 0.34, 0); break; // crest
    case 5: P(head, G.box(0.3, 0.12, 0.3), c, 0, 0.29, 0); P(head, G.box(0.06, 0.3, 0.06), c, 0.08, 0.1, -0.16); P(head, G.box(0.06, 0.3, 0.06), c, -0.08, 0.1, -0.16); break; // braids
    case 6: P(head, G.box(0.27, 0.04, 0.27), c, 0, 0.29, 0); break; // shaved
    default: P(head, G.sph(0.17, 8, 5), c, 0, 0.26, -0.02, 0, 0, 0, [1, 0.7, 1]); break; // curly
  }
}
function addHat(head, kind, c) {
  if (kind === 'hood') { P(head, G.box(0.32, 0.34, 0.32), c, 0, 0.17, -0.02); P(head, G.cone(0.14, 0.18, 4), c, 0, 0.4, -0.06, -0.3, Math.PI / 4); }
  else if (kind === 'feather') { P(head, G.cyl(0.22, 0.22, 0.04, 10), c, 0, 0.3, 0); P(head, G.cyl(0.13, 0.15, 0.12, 8), c, 0, 0.37, 0); P(head, G.box(0.03, 0.3, 0.08), 0xe04a4a, 0.12, 0.48, -0.05, 0.3); }
  else if (kind === 'crown') { for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; P(head, G.box(0.03, 0.1, 0.03), c, Math.sin(a) * 0.12, 0.34, Math.cos(a) * 0.12); } P(head, G.cyl(0.15, 0.15, 0.04, 8), c, 0, 0.3, 0); }
  else if (kind === 'helm') { P(head, G.box(0.3, 0.3, 0.3), c, 0, 0.16, 0); P(head, G.box(0.22, 0.03, 0.02), 0x88e0ff, 0, 0.16, 0.155); }
  else if (kind === 'mask') { P(head, G.box(0.27, 0.2, 0.04), c, 0, 0.14, 0.13); }
  else if (kind === 'goggles') { P(head, G.box(0.28, 0.06, 0.06), 0x4a3a2a, 0, 0.2, 0.12); P(head, G.cyl(0.04, 0.04, 0.03, 8), 0x9ad8e8, -0.06, 0.2, 0.15, Math.PI / 2); P(head, G.cyl(0.04, 0.04, 0.03, 8), 0x9ad8e8, 0.06, 0.2, 0.15, Math.PI / 2); }
}

// ---- Weapons ---------------------------------------------------------------------------------
// Grip at the origin, blade along +Y. userData.tip = local tip point.
export function makeWeapon(item, inst, o = {}) {
  const cls = o.cls || item?.class || inst?.shapeClass || 'longsword';
  const tier = item ? tierOf(item) : 'common';
  const seed = hashStr(item?.id || cls); const r = mulberry(seed);
  const look = (item?.brief || '') + ' ' + (item?.name || '');
  const [c1, c2] = colorsFromText(look, [0xb8c0c8, 0x5a4030]);
  const steel = has(look, 'amber', 'crystal', 'ice', 'frost', 'gold', 'bone', 'vine', 'ember', 'obsidian', 'glass') ? c1 : (tier === 'common' ? 0xb8c0c8 : 0xc8d0d8);
  const g = new THREE.Group();
  const glow = item && (tier === 'legendary' || tier === 'mythic' || item.kind === 'unique');
  const bladeMat = mat(steel, { emissive: glow ? new THREE.Color(TIER_COLOR[tier]).multiplyScalar(0.25).getHex() : 0 });
  const trimC = tier === 'common' ? 0x6a5a48 : TIER_COLOR[tier];
  let len = 1;
  P(g, G.box(0.05, 0.22, 0.05), c2 === steel ? 0x4a3020 : c2, 0, -0.06, 0); // grip
  P(g, G.box(0.07, 0.06, 0.07), trimC, 0, -0.2, 0); // pommel
  if (cls === 'greatsword') {
    len = 1.45 + r() * 0.2; const w = 0.16 + r() * 0.06;
    P(g, G.box(0.06, 0.34, 0.06), 0x4a3020, 0, -0.18, 0);
    P(g, G.box(0.42 + r() * 0.1, 0.08, 0.1), trimC, 0, 0.08, 0);
    P(g, G.box(w, len, 0.05), bladeMat, 0, 0.12 + len / 2, 0);
    P(g, G.cone(w * 0.72, 0.22, 4), bladeMat, 0, 0.12 + len + 0.1, 0, 0, Math.PI / 4, 0, [1, 1, 0.33]);
    if (has(look, 'axe', 'cleaver', 'maul')) P(g, G.box(0.36, 0.34, 0.06), bladeMat, 0.14, 0.12 + len * 0.8, 0);
  } else if (cls === 'katana') {
    len = 1.0 + r() * 0.1;
    P(g, G.cyl(0.07, 0.07, 0.03, 10), trimC, 0, 0.06, 0);
    const segs = 5; let y = 0.08, x = 0;
    for (let i = 0; i < segs; i++) { const l = len / segs; const m = P(g, G.box(0.045, l * 1.05, 0.025), bladeMat, x, y + l / 2, 0, 0, 0, -0.06 * i); y += l * Math.cos(0.06 * i); x -= l * Math.sin(0.06 * i) * 0.6; m.position.x = x; }
    len = y;
  } else if (cls === 'rapier') {
    len = 1.05 + r() * 0.1;
    P(g, G.tor(0.08, 0.012, 4, 10, Math.PI * 1.3), trimC, 0, 0.02, 0, 0, Math.PI / 2, 0);
    P(g, G.box(0.16, 0.03, 0.03), trimC, 0, 0.06, 0);
    P(g, G.box(0.025, len, 0.02), bladeMat, 0, 0.08 + len / 2, 0);
  } else { // longsword
    len = 0.95 + r() * 0.15; const w = 0.08 + r() * 0.03;
    P(g, G.box(0.28 + r() * 0.08, 0.05, 0.07), trimC, 0, 0.06, 0);
    P(g, G.box(w, len, 0.035), bladeMat, 0, 0.08 + len / 2, 0);
    P(g, G.cone(w * 0.7, 0.14, 4), bladeMat, 0, 0.08 + len + 0.06, 0, 0, Math.PI / 4, 0, [1, 1, 0.4]);
  }
  if (glow) { // a glowing edge line
    const edge = new THREE.Mesh(G.box(0.012, len * 0.95, 0.04), new THREE.MeshBasicMaterial({ color: item.kind === 'unique' ? 0xffd86a : TIER_COLOR[tier] }));
    edge.position.set(cls === 'greatsword' ? 0.09 : 0.05, 0.1 + len / 2, 0); g.add(edge);
  }
  if (item?.kind === 'unique') { // The Bound Blade: a thin gold line of light along its edge that never changes
    const line = new THREE.Mesh(G.box(0.008, len, 0.05), new THREE.MeshBasicMaterial({ color: 0xffe08a })); line.position.set(-0.045, 0.1 + len / 2, 0); g.add(line);
  }
  g.userData.tip = new THREE.Vector3(0, 0.1 + len, 0); g.userData.len = len; g.userData.cls = cls;
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return g;
}
export function makeShield(item) {
  const g = new THREE.Group(); const [c1, c2] = colorsFromText(item?.brief || '', [0x7a5432, 0x9aa3ad]);
  const t = item ? tierOf(item) : 'common';
  P(g, G.cyl(0.26, 0.26, 0.05, 10), c1, 0, 0, 0, Math.PI / 2);
  P(g, G.cyl(0.08, 0.08, 0.07, 8), t === 'common' ? c2 : TIER_COLOR[t], 0, 0, 0.03, Math.PI / 2);
  return g;
}

// ---- Enemies -------------------------------------------------------------------------------------
export function makeMob(m) {
  const look = (m.look || '') + ' ' + m.name;
  const [c1, c2, c3] = colorsFromText(look, [0x7a6a5a, 0x4a3a2a]).concat(colorsFromText(look.split(' ').reverse().join(' '), [0x3a3a3a]));
  const material = vcMat();
  const isBoss = m.kind === 'boss', isMini = m.kind === 'mini';
  let size = isBoss ? 2.6 : isMini ? 1.9 : 1;
  if (has(look, 'giant', 'huge', 'hulking', 'massive', 'colossus', 'titan')) size *= 1.35;
  if (has(look, 'fist-sized', 'tiny', 'small')) size *= 0.65;
  if (has(look, 'dog-sized')) size *= 0.8;
  if (m.mind?.type === 'tank') size *= 1.25;
  if (m.mind?.type === 'swarm') size *= 0.75;
  if (m.id === 'b_bellwarden' || m.id === 'b_old_thornback' || m.id === 'b_sporegut') size *= 1.2;
  let model;
  switch (m.rig) {
    case 'H': model = mobHumanoid(m, look, c1, c2, c3, material, size); break;
    case 'Q': model = mobQuad(m, look, c1, c2, c3, material, size); break;
    case 'I': model = mobInsect(m, look, c1, c2, c3, material, size); break;
    case 'F': model = mobFlyer(m, look, c1, c2, c3, material, size); break;
    case 'S': model = mobSerpent(m, look, c1, c2, c3, material, size); break;
    default: model = mobPlant(m, look, c1, c2, c3, material, size);
  }
  model.size = size; model.material = material;
  return model;
}
function mobHumanoid(m, look, c1, c2, c3, material, size) {
  const armor = has(look, 'armor', 'knight', 'plate', 'sentry', 'guard', 'iron', 'stone');
  const o = { scale: size, skin: has(look, 'stone', 'mossy stone') ? 0x7f8a70 : has(look, 'bark', 'ogre') ? 0x7a5a3a : has(look, 'ghost', 'wraith', 'spectral') ? 0xb8c8d8 : has(look, 'imp', 'ash', 'ember') ? 0xa8402c : has(look, 'ape') ? 0x6a5a4a : 0xc89a7a,
    main: c1, second: c2, trim: armor ? 0x9aa3ad : c3, hair: 6, hairColor: c2, bulk: has(look, 'ogre', 'brute', 'hulking', 'big', 'massive', 'golem') ? 1.5 : 1.05,
    pauldron: armor, cape: has(look, 'cape', 'cloak') ? c2 : null, robe: has(look, 'robe', 'monk', 'abbot', 'chorister') ? c1 : null, material };
  if (has(look, 'visor', 'helm', 'knight', 'sentry')) { o.hat = 'helm'; o.hatColor = armor ? 0x5a5f66 : c1; }
  if (has(look, 'crown')) { o.hat = 'crown'; o.hatColor = 0xd8b060; }
  if (has(look, 'hood', 'hooded')) { o.hat = 'hood'; o.hatColor = c2; }
  if (has(look, 'mask', 'masked')) { o.hat = 'mask'; o.hatColor = 0xd8d0c0; }
  if (has(look, 'beard')) o.beard = has(look, 'moss') ? 0x5f8a3a : 0x6a5040;
  const h = makeHumanoid({ ...o, bake: false });
  // weapon by look
  const w = new THREE.Group(); h.j.wR.add(w); w.rotation.x = Math.PI / 2;
  if (has(look, 'spear', 'lance', 'glaive', 'staff')) { P(w, G.box(0.06, 2.0, 0.06), 0x6a4a2a, 0, 0.5, 0); P(w, G.cone(0.08, 0.3, 4), 0xc0c8d0, 0, 1.6, 0); }
  else if (has(look, 'axe')) { P(w, G.box(0.06, 1.1, 0.06), 0x6a4a2a, 0, 0.4, 0); P(w, G.box(0.36, 0.3, 0.05), 0x8a8a8a, 0.15, 0.85, 0); }
  else if (has(look, 'club', 'log', 'maul', 'mace', 'hammer')) { P(w, G.cyl(0.12, 0.07, 1.2, 6), has(look, 'log', 'club') ? 0x6a4a2a : 0x5a5a60, 0, 0.5, 0); }
  else if (has(look, 'chain')) { for (let i = 0; i < 6; i++) P(w, G.tor(0.06, 0.02, 4, 6), 0x6a6a70, 0, 0.15 + i * 0.13, 0, 0, i % 2 ? Math.PI / 2 : 0); P(w, G.sph(0.18, 6, 5), 0x4a4a50, 0, 0.95, 0); }
  else if (has(look, 'fruit', 'ape')) { /* bare hands */ }
  else if (!has(look, 'lantern', 'bell')) { P(w, G.box(0.06, 0.9, 0.04), 0xb0b8c0, 0, 0.5, 0); P(w, G.box(0.22, 0.04, 0.06), 0x6a5a48, 0, 0.06, 0); }
  if (has(look, 'lantern', 'lamp')) { P(w, G.box(0.04, 0.6, 0.04), 0x3a3a3a, 0, 0.2, 0); P(w, new THREE.SphereGeometry(0.1, 6, 5), mat(0xffd27a, { emissive: 0xffa040 }), 0, 0.5, 0).userData.keep = true; }
  if (has(look, 'bell')) P(w, G.cone(0.2, 0.3, 8), 0xb8903a, 0, 0.3, 0);
  if (has(look, 'shield', 'buckler')) { const s = new THREE.Group(); h.j.eL.add(s); s.position.set(0.08, -0.18, 0.05); s.rotation.y = Math.PI / 2; P(s, has(look, 'tower') ? G.box(0.06, 0.7, 0.45) : G.cyl(0.25, 0.25, 0.05, 8), has(look, 'tower') ? 0x6a7060 : c2, 0, 0, 0, has(look, 'tower') ? 0 : Math.PI / 2); }
  if (has(look, 'horn')) { P(h.j.head, G.cone(0.05, 0.2, 5), 0xe6dcc2, 0.1, 0.34, 0, 0, 0, -0.4); P(h.j.head, G.cone(0.05, 0.2, 5), 0xe6dcc2, -0.1, 0.34, 0, 0, 0, 0.4); }
  if (has(look, 'wing')) { P(h.j.chest, G.box(0.8, 0.5, 0.03), c2, 0.45, 0.4, -0.18, 0, -0.4, 0.3); P(h.j.chest, G.box(0.8, 0.5, 0.03), c2, -0.45, 0.4, -0.18, 0, 0.4, -0.3); }
  if (has(look, 'glow', 'visor slit', 'eyes')) P(h.j.head, G.box(0.18, 0.03, 0.02), mat(has(look, 'red eyes') ? 0xff4030 : 0x9af0ff, { emissive: has(look, 'red eyes') ? 0xff2010 : 0x60d0ff }), 0, 0.16, 0.145).userData.keep = true;
  bakeJoints(h.root, material);
  h.material = material; h.rig = 'H'; h.height = 1.85 * size; h.radius = 0.45 * size * (o.bulk > 1.2 ? 1.25 : 1);
  return h;
}
function mobQuad(m, look, c1, c2, c3, material, size) {
  const root = new THREE.Group(); const j = {};
  const long = has(look, 'wolf', 'hound', 'jackal', 'lion', 'cub', 'griffin', 'crocodile', 'lizard', 'stalker') ? 1.3 : 1;
  const tall = has(look, 'lion', 'wolf', 'hound', 'griffin', 'centaur', 'elk', 'horn', 'ram') ? 1.15 : 0.85;
  const heavy = has(look, 'bear', 'boar', 'tortoise', 'toad', 'rimehorn', 'brute', 'crawler') ? 1.35 : 1;
  const L = 0.8 * long, W = 0.45 * heavy, H = 0.42 * heavy, legH = 0.45 * tall;
  j.body = J(root, 0, legH + H / 2, 0);
  P(j.body, G.box(W, H, L), c1, 0, 0, 0);
  if (has(look, 'shell')) { P(j.body, G.sph(L * 0.62, 9, 6), c2, 0, H * 0.35, 0, 0, 0, 0, [W / L * 1.25, 0.65, 1]); if (has(look, 'fern', 'briar', 'thorn')) for (let i = 0; i < 7; i++) P(j.body, G.cone(0.05, 0.25, 4), 0x9a2a2a, (i % 3 - 1) * 0.18, H * 0.75, (i / 7 - 0.5) * L, 0, 0, (i % 3 - 1) * 0.4); }
  if (has(look, 'plates', 'plate', 'armored')) P(j.body, G.box(W * 1.1, 0.12, L * 0.5), 0x7a7f86, 0, H * 0.55, L * 0.2);
  if (has(look, 'bristly', 'mane', 'fur', 'mossy')) P(j.body, G.box(W * 0.6, 0.12, L * 0.8), c2, 0, H * 0.55, 0);
  if (has(look, 'spine', 'spines', 'spiked', 'spike')) for (let i = 0; i < 5; i++) P(j.body, G.cone(0.06, 0.25, 4), c3, 0, H * 0.6, (i / 5 - 0.4) * L);
  if (has(look, 'wing')) { j.wingL = J(j.body, W / 2, H * 0.3, 0); P(j.wingL, G.box(1.1, 0.04, 0.5), c2, 0.55, 0, 0); j.wingR = J(j.body, -W / 2, H * 0.3, 0); P(j.wingR, G.box(1.1, 0.04, 0.5), c2, -0.55, 0, 0); }
  j.neck = J(j.body, 0, H * 0.2, L / 2);
  j.head = J(j.neck, 0, 0, 0.05);
  const hs = has(look, 'toad') ? 1.4 : has(look, 'crocodile') ? 1.1 : 1;
  P(j.head, G.box(0.3 * heavy * hs, 0.26 * heavy, 0.32 * (has(look, 'crocodile') ? 2 : 1)), c1, 0, 0.05, 0.12 * (has(look, 'crocodile') ? 2 : 1));
  P(j.head, G.box(0.18 * hs, 0.14, 0.18), c2, 0, 0, 0.32 * (has(look, 'crocodile') ? 2 : 1));
  const eyeC = has(look, 'red eyes') ? 0xff3020 : has(look, 'amber eyes') ? 0xffb020 : has(look, 'glow', 'ember', 'fire') ? 0xffd040 : 0x1a1a1a;
  P(j.head, G.box(0.05, 0.05, 0.03), mat(eyeC, { emissive: eyeC !== 0x1a1a1a ? eyeC : 0 }), 0.1, 0.12, 0.28).userData.keep = eyeC !== 0x1a1a1a;
  P(j.head, G.box(0.05, 0.05, 0.03), mat(eyeC, { emissive: eyeC !== 0x1a1a1a ? eyeC : 0 }), -0.1, 0.12, 0.28).userData.keep = eyeC !== 0x1a1a1a;
  if (has(look, 'tusk')) { P(j.head, G.cone(0.03, 0.14, 4), 0xf0e8d0, 0.08, -0.04, 0.4, -1.2); P(j.head, G.cone(0.03, 0.14, 4), 0xf0e8d0, -0.08, -0.04, 0.4, -1.2); }
  if (has(look, 'horn', 'antler')) { P(j.head, G.cone(0.05, 0.35, 5), 0xe6dcc2, 0.12, 0.28, 0.05, -0.4, 0, -0.5); P(j.head, G.cone(0.05, 0.35, 5), 0xe6dcc2, -0.12, 0.28, 0.05, -0.4, 0, 0.5); }
  if (has(look, 'ears', 'wolf', 'hound', 'jackal', 'lion', 'cub')) { P(j.head, G.cone(0.05, 0.12, 4), c1, 0.1, 0.24, 0.0); P(j.head, G.cone(0.05, 0.12, 4), c1, -0.1, 0.24, 0.0); }
  if (has(look, 'mane', 'lion')) P(j.head, G.box(0.46, 0.46, 0.14), c2, 0, 0.05, -0.02);
  if (has(look, 'beak', 'griffin')) P(j.head, G.cone(0.07, 0.2, 4), 0xe0b040, 0, 0, 0.38, Math.PI / 2);
  if (has(look, 'necklace', 'stones')) P(j.neck, G.tor(0.2, 0.03, 4, 10), 0x8a857d, 0, -0.05, 0.05, Math.PI / 2.5);
  if (has(look, 'fire', 'flame', 'ember', 'lava', 'molten')) P(j.body, G.box(W * 0.5, 0.1, L * 0.6), mat(0xff7020, { emissive: 0xff5010 }), 0, H * 0.52, 0).userData.keep = true;
  for (const [k, x, z] of [['fl', 1, 1], ['fr', -1, 1], ['bl', 1, -1], ['br', -1, -1]]) {
    const leg = J(j.body, x * W * 0.38, -H / 2, z * L * 0.38); j[k] = leg;
    P(leg, G.box(0.13 * heavy, legH, 0.14 * heavy), c2 === c1 ? 0x3a3028 : c1, 0, -legH / 2, 0);
    P(leg, G.box(0.15 * heavy, 0.07, 0.17 * heavy), 0x2a2420, 0, -legH + 0.03, 0.02);
  }
  j.tail = J(j.body, 0, H * 0.2, -L / 2);
  P(j.tail, G.box(0.08, 0.08, 0.35 * (has(look, 'crocodile', 'lizard') ? 3 : 1)), c1, 0, 0, -0.17 * (has(look, 'crocodile', 'lizard') ? 3 : 1), 0.4);
  root.scale.setScalar(size);
  bakeJoints(root, material);
  return { root, j, rig: 'Q', height: (legH + H + 0.3) * size, radius: Math.max(W, L * 0.6) * 0.75 * size, material };
}
function mobInsect(m, look, c1, c2, c3, material, size) {
  const root = new THREE.Group(); const j = {};
  const crab = has(look, 'crab', 'claw', 'clam', 'pincer', 'scorpion', 'stinger');
  j.body = J(root, 0, 0.35, 0);
  P(j.body, G.sph(0.42, 9, 6), c1, 0, 0, 0, 0, 0, 0, [1.1, 0.55, 0.9]);
  if (has(look, 'spiral shell', 'shell on its back')) P(j.body, G.tor(0.18, 0.11, 5, 10), c2, 0, 0.3, -0.05, 0.2);
  if (has(look, 'clam', 'shelled')) { P(j.body, G.sph(0.7, 10, 6, 0), c2, 0, 0.25, 0, 0, 0, 0, [1, 0.5, 1]); P(j.body, G.sph(0.18), mat(0xf8f0ff, { emissive: 0x8070a0 }), 0, 0.45, 0.25).userData.keep = true; }
  if (has(look, 'leaf')) P(j.body, G.box(0.6, 0.05, 0.75), c1, 0, 0.18, 0, 0.1);
  j.head = J(j.body, 0, 0.05, 0.4);
  P(j.head, G.box(0.25, 0.16, 0.18), c2 === c1 ? 0x3a3028 : c2, 0, 0, 0.05);
  P(j.head, G.box(0.04, 0.04, 0.03), 0x111111, 0.07, 0.07, 0.15); P(j.head, G.box(0.04, 0.04, 0.03), 0x111111, -0.07, 0.07, 0.15);
  if (crab) {
    j.clawL = J(j.body, 0.4, 0, 0.3); P(j.clawL, G.box(0.14, 0.12, 0.35), c1, 0, 0, 0.18); P(j.clawL, G.box(0.22, 0.16, 0.2), c2, 0, 0, 0.42, 0, 0.3);
    j.clawR = J(j.body, -0.4, 0, 0.3); P(j.clawR, G.box(0.14, 0.12, 0.3), c1, 0, 0, 0.15); P(j.clawR, G.box(has(look, 'one big claw') ? 0.34 : 0.2, 0.2, 0.26), c2, 0, 0, 0.38, 0, -0.3);
  }
  if (has(look, 'stinger', 'scorpion', 'tail')) { j.tail = J(j.body, 0, 0.1, -0.35); for (let i = 0; i < 4; i++) P(j.tail, G.sph(0.1 - i * 0.012, 6, 5), c1, 0, 0.1 + i * 0.15, -0.1 + i * 0.05 - (i > 2 ? 0.15 : 0)); P(j.tail, G.cone(0.05, 0.2, 4), 0x2a2a2a, 0, 0.7, 0.1, 1.2); }
  j.legs = [];
  for (let i = 0; i < 6; i++) { const s = i < 3 ? 1 : -1, k = i % 3; const leg = J(j.body, s * 0.32, -0.05, (k - 1) * 0.25); P(leg, G.box(0.38, 0.05, 0.05), c2 === c1 ? 0x3a3028 : c2, s * 0.18, -0.08, 0, 0, 0, -s * 0.6); j.legs.push(leg); }
  root.scale.setScalar(size);
  bakeJoints(root, material);
  return { root, j, rig: 'I', height: 0.8 * size, radius: 0.55 * size, material };
}
function mobFlyer(m, look, c1, c2, c3, material, size) {
  const root = new THREE.Group(); const j = {};
  const wisp = has(look, 'wisp', 'orb', 'spirit', 'wraith', 'ghost', 'flame');
  const bird = has(look, 'griffin', 'bird', 'feather', 'owl', 'raven');
  const bat = has(look, 'bat', 'gargoyle');
  const bug = has(look, 'wasp', 'bee', 'moth', 'sprite', 'fly');
  j.body = J(root, 0, 1.6, 0);
  if (wisp) {
    const glowC = c1; P(j.body, G.ico(0.32, 1), mat(glowC, { emissive: new THREE.Color(glowC).multiplyScalar(0.7).getHex() }), 0, 0, 0).userData.keep = true;
    P(j.body, G.ico(0.18, 0), mat(0xffffff, { emissive: 0xffffff }), 0, 0, 0.1).userData.keep = true;
    if (has(look, 'robe', 'wraith', 'chorister', 'cloth')) P(j.body, G.cone(0.35, 1.1, 7), c2, 0, -0.5, 0, Math.PI);
    if (has(look, 'lantern')) P(j.body, G.box(0.14, 0.2, 0.14), mat(0xffd27a, { emissive: 0xffa040 }), 0.35, -0.3, 0.2).userData.keep = true;
  } else {
    P(j.body, G.sph(0.3, 8, 6), c1, 0, 0, 0, 0, 0, 0, [0.9, 0.8, bug ? 1.6 : 1.3]);
    if (bug && has(look, 'stripe', 'striped')) for (let i = 0; i < 3; i++) P(j.body, G.tor(0.24 - i * 0.03, 0.03, 4, 10), 0x2a2420, 0, 0, -0.1 - i * 0.12);
    if (bug) P(j.body, G.cone(0.05, 0.2, 4), 0x2a2420, 0, 0, -0.55, -Math.PI / 2);
    j.head = J(j.body, 0, 0.08, 0.36);
    P(j.head, G.box(bird ? 0.24 : 0.2, 0.2, 0.2), bird ? (has(look, 'white') ? 0xf0f0e8 : c2) : c2 === c1 ? 0x2a2420 : c2, 0, 0, 0.05);
    if (bird) P(j.head, G.cone(0.06, 0.18, 4), 0xe0b040, 0, -0.02, 0.22, Math.PI / 2);
    if (bat || has(look, 'gargoyle')) { P(j.head, G.cone(0.05, 0.15, 4), c1, 0.08, 0.15, 0); P(j.head, G.cone(0.05, 0.15, 4), c1, -0.08, 0.15, 0); }
    P(j.head, G.box(0.05, 0.05, 0.03), mat(0xffe060, { emissive: 0xc08020 }), 0.06, 0.04, 0.15).userData.keep = true;
    P(j.head, G.box(0.05, 0.05, 0.03), mat(0xffe060, { emissive: 0xc08020 }), -0.06, 0.04, 0.15).userData.keep = true;
    if (bird || has(look, 'griffin')) { for (const [k, x] of [['legL', 0.12], ['legR', -0.12]]) { const lg = J(j.body, x, -0.2, 0.05); P(lg, G.box(0.06, 0.35, 0.06), 0xe0b040, 0, -0.18, 0); j[k] = lg; } }
  }
  if (!wisp || has(look, 'wing')) {
    const wingC = has(look, 'glass', 'amber glass') ? mat(0xffd080, { transparent: true, opacity: 0.55 }) : (bug ? mat(0xe8f0f0, { transparent: true, opacity: 0.6 }) : c2);
    const span = bird ? 1.4 : bat ? 1.1 : bug ? 0.7 : 0.9;
    j.wingL = J(j.body, 0.2, 0.12, 0); P(j.wingL, G.box(span, 0.03, bird ? 0.55 : 0.4), wingC, span / 2, 0, 0).userData.keep = typeof wingC === 'object';
    j.wingR = J(j.body, -0.2, 0.12, 0); P(j.wingR, G.box(span, 0.03, bird ? 0.55 : 0.4), wingC, -span / 2, 0, 0).userData.keep = typeof wingC === 'object';
  }
  root.scale.setScalar(size);
  bakeJoints(root, material);
  return { root, j, rig: 'F', height: 2.0 * size, radius: 0.5 * size, hover: 1.6 * size, material };
}
function mobSerpent(m, look, c1, c2, c3, material, size) {
  const root = new THREE.Group(); const j = { segs: [] };
  const n = 7; let prev = root;
  for (let i = 0; i < n; i++) {
    const s = J(i === 0 ? root : prev, 0, i === 0 ? 0.35 : 0, i === 0 ? 0 : -0.42);
    P(s, G.sph(0.32 - i * 0.025, 7, 5), i % 2 ? c2 : c1, 0, 0, 0, 0, 0, 0, [1, 0.85, 1.25]);
    if (has(look, 'spike', 'ridge', 'grub')) P(s, G.cone(0.05, 0.16, 4), c3, 0, 0.25, 0);
    j.segs.push(s); prev = s;
  }
  j.head = J(j.segs[0], 0, 0.05, 0.3);
  P(j.head, G.box(0.36, 0.26, 0.4), c1, 0, 0, 0.1);
  P(j.head, G.box(0.05, 0.05, 0.03), mat(0xffe040, { emissive: 0xa08010 }), 0.1, 0.1, 0.3).userData.keep = true;
  P(j.head, G.box(0.05, 0.05, 0.03), mat(0xffe040, { emissive: 0xa08010 }), -0.1, 0.1, 0.3).userData.keep = true;
  if (has(look, 'grub', 'maw', 'mouth')) P(j.head, G.tor(0.12, 0.04, 4, 8), 0x8a2a2a, 0, 0, 0.32);
  root.scale.setScalar(size);
  bakeJoints(root, material);
  return { root, j, rig: 'S', height: 0.8 * size, radius: 0.55 * size, material };
}
function mobPlant(m, look, c1, c2, c3, material, size) {
  const root = new THREE.Group(); const j = {};
  const mush = has(look, 'mushroom', 'cap', 'spore', 'toadstool', 'fung');
  const cactus = has(look, 'cactus');
  const tree = has(look, 'tree', 'titan', 'bark', 'thornback', 'trunk');
  j.body = J(root, 0, 0, 0);
  if (mush) {
    P(j.body, G.cyl(0.22, 0.3, 0.8, 8), 0xe8dcc8, 0, 0.4, 0);
    j.head = J(j.body, 0, 0.8, 0); P(j.head, G.sph(0.55, 10, 6), c1, 0, 0.1, 0, 0, 0, 0, [1, 0.55, 1]);
    for (let i = 0; i < 5; i++) P(j.head, G.sph(0.08, 5, 4), mat(0xf0f0d0, { emissive: has(look, 'glow') ? 0x8080a0 : 0 }), Math.cos(i * 1.3) * 0.35, 0.3, Math.sin(i * 1.3) * 0.35).userData.keep = has(look, 'glow');
    P(j.body, G.box(0.05, 0.05, 0.03), 0x1a1a1a, 0.08, 0.6, 0.27); P(j.body, G.box(0.05, 0.05, 0.03), 0x1a1a1a, -0.08, 0.6, 0.27);
  } else if (cactus) {
    P(j.body, G.cyl(0.32, 0.36, 1.6, 8), c1, 0, 0.8, 0);
    j.head = J(j.body, 0, 1.6, 0); P(j.head, G.sph(0.32, 8, 5), c1, 0, 0, 0); P(j.head, G.sph(0.12, 6, 4), 0xe07aa8, 0, 0.3, 0);
    for (let i = 0; i < 12; i++) P(j.body, G.cone(0.02, 0.12, 3), 0xf0e8c0, Math.cos(i) * 0.34, 0.3 + (i % 6) * 0.22, Math.sin(i) * 0.34, 0, 0, Math.PI / 2);
  } else if (tree) {
    P(j.body, G.cyl(0.35, 0.5, 1.8, 7), 0x6b4a2e, 0, 0.9, 0);
    j.head = J(j.body, 0, 1.8, 0); P(j.head, G.ico(0.9, 0), c1 === 0x6b4a2e ? 0x4f8a3a : c1, 0, 0.4, 0); P(j.head, G.ico(0.6, 0), has(look, 'blossom', 'flower') ? 0xf0a8c8 : c2, 0.3, 0.8, 0.2);
    P(j.body, G.box(0.08, 0.06, 0.04), mat(0xffd040, { emissive: 0xc09020 }), 0.12, 1.3, 0.36).userData.keep = true; P(j.body, G.box(0.08, 0.06, 0.04), mat(0xffd040, { emissive: 0xc09020 }), -0.12, 1.3, 0.36).userData.keep = true;
  } else { // vine, bulb
    P(j.body, G.sph(0.45, 8, 6), c1, 0, 0.45, 0, 0, 0, 0, [1, 0.8, 1]);
    j.head = J(j.body, 0, 0.9, 0); P(j.head, G.sph(0.3, 8, 6), has(look, 'flower', 'bloom', 'petal') ? 0xe07aa8 : c2, 0, 0.1, 0, 0, 0, 0, [1.2, 0.7, 1.2]);
    P(j.head, G.box(0.3, 0.08, 0.05), 0x2a1a1a, 0, 0.05, 0.3);
  }
  j.armL = J(j.body, 0.4, tree ? 1.2 : 0.7, 0); P(j.armL, G.box(0.12, tree ? 1.1 : 0.7, 0.12), tree ? 0x6b4a2e : 0x4f7a2e, 0, -0.3, 0.15, 0.6);
  j.armR = J(j.body, -0.4, tree ? 1.2 : 0.7, 0); P(j.armR, G.box(0.12, tree ? 1.1 : 0.7, 0.12), tree ? 0x6b4a2e : 0x4f7a2e, 0, -0.3, 0.15, 0.6);
  root.scale.setScalar(size);
  bakeJoints(root, material);
  return { root, j, rig: 'P', height: (tree ? 2.8 : cactus ? 1.9 : 1.3) * size, radius: 0.6 * size, material };
}

// ---- People ----------------------------------------------------------------------------------------
export function makeNPC(n) {
  const look = n.look; const r = mulberry(hashStr(n.id));
  const [c1, c2, c3] = colorsFromText(look, [0x6a5a8a, 0x7a5432]).concat([0xd8b060]);
  const o = { skin: [0xf0c8a0, 0xe0b48c, 0xc89a6a, 0x9a6a4a, 0x6a4a32][Math.floor(r() * 5)], main: c1, second: c2, trim: c3, hair: Math.floor(r() * 8), hairColor: has(look, 'grey', 'silver') ? 0xb8b8b8 : [0x3a2a1c, 0x6a4a2a, 0x1a1a1a, 0xa8783a][Math.floor(r() * 4)], pauldron: false };
  if (has(look, 'beard')) o.beard = has(look, 'grey') ? 0xa8a8a8 : 0x5a3a2a;
  if (has(look, 'apron')) o.apron = has(look, 'flour') ? 0xf0ece0 : 0x6a4a2a;
  if (has(look, 'hood')) { o.hat = 'hood'; o.hatColor = c1; }
  if (has(look, 'feathered hat')) { o.hat = 'feather'; o.hatColor = 0x8a2a4a; }
  if (has(look, 'goggles')) o.hat = 'goggles';
  if (has(look, 'masked', 'mask')) { o.hat = 'mask'; o.hatColor = 0xd8d0c0; }
  if (has(look, 'robe')) o.robe = c1;
  if (has(look, 'massive', 'broad', 'burly', 'hulking', 'round')) o.bulk = 1.3;
  if (has(look, 'lanky', 'wiry', 'lean')) o.bulk = 0.85;
  if (has(look, 'shaved')) o.hair = 6;
  if (has(look, 'one-eyed')) o.face = 3;
  const h = makeHumanoid({ ...o, bake: false, scale: has(look, 'tall') ? 1.08 : has(look, 'young') ? 0.95 : 1 });
  const w = new THREE.Group(); h.j.wR.add(w); w.rotation.x = Math.PI / 2;
  if (has(look, 'staff')) { P(w, G.box(0.06, 1.8, 0.06), 0x6a4a2a, 0, 0.3, 0); if (has(look, 'lantern')) P(w, G.box(0.16, 0.2, 0.16), mat(0xffd27a, { emissive: 0xffa040 }), 0, 1.25, 0).userData.keep = true; }
  if (has(look, 'cane')) P(w, G.box(0.04, 0.9, 0.04), 0x2a1a10, 0, -0.3, 0);
  if (has(look, 'hammer')) { const b = new THREE.Group(); h.j.chest.add(b); b.position.set(0, 0.3, -0.18); b.rotation.z = 0.6; P(b, G.box(0.05, 0.7, 0.05), 0x6a4a2a, 0, 0, 0); P(b, G.box(0.2, 0.12, 0.12), 0x5a5a60, 0, 0.35, 0); }
  if (has(look, 'practice sword', 'wooden practice')) P(w, G.box(0.06, 0.9, 0.03), 0xa8784a, 0, 0.45, 0);
  if (has(look, 'horn', 'brass horn')) P(w, G.cone(0.08, 0.35, 8), 0xc8a040, 0, 0.2, 0);
  if (has(look, 'twin longswords')) { P(h.j.hips, G.box(0.04, 0.8, 0.03), 0xb0b8c0, 0.22, -0.3, 0); P(h.j.hips, G.box(0.04, 0.8, 0.03), 0xb0b8c0, -0.22, -0.3, 0); }
  if (has(look, 'keys')) P(h.j.hips, G.tor(0.06, 0.015, 4, 8), 0xc8a040, 0.2, -0.05, 0.1);
  if (has(look, 'copper forearm')) { P(h.j.eL, G.box(0.14, 0.18, 0.14), 0xb8703a, 0, -0.12, 0); P(h.j.eR, G.box(0.14, 0.18, 0.14), 0xb8703a, 0, -0.12, 0); }
  if (has(look, 'spectacles', 'crystal-lensed')) P(h.j.head, G.box(0.22, 0.05, 0.03), 0x9ad8e8, 0, 0.17, 0.14);
  if (has(look, 'chainmail scarf')) P(h.j.chest, G.box(0.36, 0.12, 0.3), 0x9aa3ad, 0, 0.52, 0);
  if (has(look, 'crystal earrings')) { P(h.j.head, G.box(0.03, 0.06, 0.03), 0x9ad8ff, 0.14, 0.08, 0); P(h.j.head, G.box(0.03, 0.06, 0.03), 0x9ad8ff, -0.14, 0.08, 0); }
  if (has(look, 'tattoo')) P(h.j.head, G.box(0.27, 0.04, 0.27), 0x3a4a8a, 0, 0.27, 0);
  bakeJoints(h.root, h.material);
  return h;
}

// ---- Props -------------------------------------------------------------------------------------------
// Each returns a Group; world.js bakes them into instanced or merged meshes.
export const PROPS = {
  pine(c = 0x2f6a3a) { const g = new THREE.Group(); P(g, G.cyl(0.18, 0.28, 2, 6), 0x5a3a22, 0, 1, 0); P(g, G.cone(1.6, 2.6, 7), c, 0, 2.6, 0); P(g, G.cone(1.2, 2.2, 7), c, 0, 3.8, 0); P(g, G.cone(0.75, 1.6, 7), c, 0, 4.8, 0); return g; },
  oak(c = 0x4f8a3a) { const g = new THREE.Group(); P(g, G.cyl(0.22, 0.34, 2.4, 6), 0x5a3a22, 0, 1.2, 0); P(g, G.ico(1.7, 0), c, 0, 3.4, 0); P(g, G.ico(1.2, 0), c, 0.9, 3, 0.5); P(g, G.ico(1.1, 0), c, -0.8, 3.6, -0.4); return g; },
  birch(c = 0x7ab04a) { const g = new THREE.Group(); P(g, G.cyl(0.14, 0.2, 4, 6), 0xe8e2d0, 0, 2, 0); P(g, G.box(0.3, 0.06, 0.3), 0x2a2a2a, 0, 1.4, 0); P(g, G.ico(1.3, 0), c, 0, 4.3, 0); P(g, G.ico(0.9, 0), c, 0.6, 3.7, 0); return g; },
  maple(c = 0xd2691e) { const g = new THREE.Group(); P(g, G.cyl(0.25, 0.38, 3, 6), 0x5a3a22, 0, 1.5, 0); P(g, G.ico(2.0, 0), c, 0, 4.2, 0); P(g, G.ico(1.3, 0), 0xe0a030, 1.1, 3.8, 0.4); P(g, G.ico(1.3, 0), 0xa8402c, -1, 4.4, -0.6); return g; },
  snowpine() { const g = PROPS.pine(0x2a5a4a); P(g, G.cone(1.0, 0.6, 7), 0xf4f8fc, 0, 4.0, 0); P(g, G.cone(0.6, 0.6, 7), 0xf4f8fc, 0, 5.4, 0); return g; },
  palm() { const g = new THREE.Group(); for (let i = 0; i < 5; i++) P(g, G.cyl(0.16, 0.2, 1, 6), 0x8a6a42, i * 0.12, 0.5 + i * 0.95, 0, 0, 0, -0.12); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; P(g, G.box(2.2, 0.05, 0.5), 0x3f8a3a, 0.6 + Math.cos(a) * 1, 4.8, Math.sin(a) * 1, 0, -a, -0.35); } return g; },
  jungle() { const g = new THREE.Group(); P(g, G.cyl(0.3, 0.5, 5, 6), 0x5a4a2a, 0, 2.5, 0); P(g, G.ico(2.2, 0), 0x1f7a4b, 0, 5.6, 0); P(g, G.ico(1.5, 0), 0x2f9a5b, 1.3, 5, 0.6); for (let i = 0; i < 3; i++) P(g, G.box(0.06, 3, 0.06), 0x3a6a2a, Math.cos(i * 2) * 1.2, 3.6, Math.sin(i * 2) * 1.2); return g; },
  mushroom(c = 0x8a4fbf) { const g = new THREE.Group(); P(g, G.cyl(0.3, 0.45, 3, 7), 0xe8dcc8, 0, 1.5, 0); P(g, G.sph(2, 10, 6), c, 0, 3.2, 0, 0, 0, 0, [1, 0.45, 1]); for (let i = 0; i < 6; i++) P(g, G.sph(0.18, 5, 4), mat(0xc8f0a0, { emissive: 0x405020 }), Math.cos(i) * 1.3, 3.75, Math.sin(i) * 1.3); return g; },
  blossom() { const g = new THREE.Group(); P(g, G.cyl(0.2, 0.32, 2.4, 6), 0x6a4a3a, 0, 1.2, 0); P(g, G.ico(1.7, 0), 0xf0a8c8, 0, 3.3, 0); P(g, G.ico(1.1, 0), 0xf8d0e0, 0.9, 3.0, 0.5); P(g, G.ico(1.0, 0), 0xe46aa0, -0.8, 3.6, -0.3); return g; },
  dead(c = 0x3a2a24) { const g = new THREE.Group(); P(g, G.cyl(0.18, 0.3, 3.6, 5), c, 0, 1.8, 0); P(g, G.box(0.12, 1.6, 0.12), c, 0.5, 2.8, 0, 0, 0, -0.8); P(g, G.box(0.1, 1.2, 0.1), c, -0.4, 3.0, 0.2, 0.3, 0, 0.7); return g; },
  cactus() { const g = new THREE.Group(); P(g, G.cyl(0.35, 0.4, 3, 8), 0x4f8a3a, 0, 1.5, 0); P(g, G.cyl(0.2, 0.2, 1, 7), 0x4f8a3a, 0.55, 1.6, 0, 0, 0, Math.PI / 2); P(g, G.cyl(0.2, 0.2, 1, 7), 0x4f8a3a, 0.95, 2.1, 0); return g; },
  gothic() { const g = PROPS.dead(0x2a2630); P(g, G.ico(0.5, 0), 0x3a3448, 0.6, 3.6, 0); return g; },
  rock(c = 0x8a857d) { const g = new THREE.Group(); P(g, G.dod(1), c, 0, 0.4, 0, 0.3, 0.5, 0, [1.3, 0.8, 1]); return g; },
  boulder(c = 0x7a756d) { const g = new THREE.Group(); P(g, G.dod(1.6), c, 0, 0.9, 0, 0.2, 0.4, 0.1, [1.2, 0.9, 1.1]); P(g, G.dod(0.9), c, 1.3, 0.4, 0.6); return g; },
  crystal(c = 0x9ad8ff) { const g = new THREE.Group(); for (let i = 0; i < 4; i++) P(g, G.cone(0.25, 1.4 + i * 0.3, 5), mat(c, { emissive: new THREE.Color(c).multiplyScalar(0.3).getHex() }), Math.cos(i * 1.7) * 0.4, 0.6, Math.sin(i * 1.7) * 0.4, Math.cos(i) * 0.3, 0, Math.sin(i) * 0.3); return g; },
  bush(c = 0x3f7a3a) { const g = new THREE.Group(); P(g, G.ico(0.8, 0), c, 0, 0.5, 0); P(g, G.ico(0.6, 0), c, 0.6, 0.4, 0.2); return g; },
  fern(c = 0x4f9a45) { const g = new THREE.Group(); for (let i = 0; i < 5; i++) { const a = i * 1.25; P(g, G.box(0.18, 0.04, 0.9), c, Math.cos(a) * 0.35, 0.25, Math.sin(a) * 0.35, 0.5, -a + Math.PI / 2, 0); } return g; },
  grass(c = 0x6aa848) { const g = new THREE.Group(); for (let i = 0; i < 4; i++) P(g, G.box(0.04, 0.4, 0.12), c, (i - 1.5) * 0.12, 0.2, 0, 0.1 * i - 0.15, i, 0); return g; },
  stone_pillar(c = 0x8e877c) { const g = new THREE.Group(); P(g, G.box(1, 0.4, 1), c, 0, 0.2, 0); P(g, G.cyl(0.38, 0.42, 4, 8), c, 0, 2.4, 0); P(g, G.box(1, 0.4, 1), c, 0, 4.5, 0); return g; },
  standing_stone(c = 0x8a857d) { const g = new THREE.Group(); P(g, G.box(0.9, 3.2, 0.6), c, 0, 1.6, 0, 0, 0, 0.05); P(g, G.box(0.4, 0.4, 0.62), 0x5f8a3a, 0.1, 2.2, 0); return g; },
  bones() { const g = new THREE.Group(); P(g, G.box(0.8, 0.12, 0.12), 0xe6dcc2, 0, 0.06, 0, 0, 0.5); P(g, G.sph(0.2, 6, 5), 0xe6dcc2, 0.4, 0.15, 0.2); return g; },
  spore() { const g = new THREE.Group(); P(g, G.sph(0.25, 6, 4), mat(0xb08af0, { emissive: 0x6040a0 }), 0, 0.3, 0); return g; },
  flower(c = 0xe46aa0) { const g = new THREE.Group(); P(g, G.box(0.03, 0.4, 0.03), 0x4f8a3a, 0, 0.2, 0); P(g, G.ico(0.12, 0), c, 0, 0.42, 0); return g; },
  ice_spike() { const g = new THREE.Group(); P(g, G.cone(0.6, 3, 5), mat(0xbfe3f5, { emissive: 0x204050 }), 0, 1.5, 0); return g; },
  dune() { const g = new THREE.Group(); P(g, G.sph(3, 8, 4), 0xd8bf8a, 0, -0.6, 0, 0, 0, 0, [1.6, 0.5, 1]); return g; },
  lava_rock() { const g = new THREE.Group(); P(g, G.dod(1.1), 0x2a2224, 0, 0.5, 0); P(g, G.box(0.6, 0.05, 0.1), mat(0xff5a1a, { emissive: 0xff3a00 }), 0, 0.95, 0.3); return g; },
  gravestone() { const g = new THREE.Group(); P(g, G.box(0.7, 1.1, 0.2), 0x6a6a72, 0, 0.55, 0); P(g, G.cyl(0.35, 0.35, 0.2, 8, 1), 0x6a6a72, 0, 1.1, 0, Math.PI / 2); return g; },
};

export function makeChest(tier) {
  const g = new THREE.Group();
  const c = tier === 'gold' ? 0xd8a830 : tier === 'iron' ? 0x6a6f78 : 0x8a5a32, band = tier === 'gold' ? 0xfff0a0 : tier === 'iron' ? 0x3a3f45 : 0x4a3020;
  P(g, G.box(1.0, 0.6, 0.7), c, 0, 0.3, 0); P(g, G.box(1.02, 0.3, 0.72), c, 0, 0.72, 0);
  P(g, G.box(1.06, 0.08, 0.76), band, 0, 0.6, 0); P(g, G.box(0.12, 0.92, 0.76), band, 0.32, 0.46, 0); P(g, G.box(0.12, 0.92, 0.76), band, -0.32, 0.46, 0);
  P(g, G.box(0.14, 0.16, 0.06), tier === 'gold' ? 0xffffff : 0xd8b060, 0, 0.55, 0.38);
  return g;
}
export function makeGateRing(color = 0xe2742c) {
  const g = new THREE.Group();
  P(g, G.cyl(3.4, 3.6, 0.4, 16), 0x6a625a, 0, 0.2, 0);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.22, 6, 24), mat(0x8a8278)); ring.position.y = 3.0; ring.castShadow = true; g.add(ring);
  const glow = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.06, 4, 28), new THREE.MeshBasicMaterial({ color })); glow.position.y = 3.0; g.add(glow);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(2.2, 24), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false })); disc.position.y = 3.0; g.add(disc);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; P(g, G.box(0.3, 0.3, 0.3), 0x8a8278, Math.cos(a) * 2.9, 3.0 + Math.sin(a) * 2.9, 0); }
  g.userData.disc = disc; g.userData.glow = glow;
  return g;
}
export function makeTorch(white = false) {
  const g = new THREE.Group(); P(g, G.cyl(0.07, 0.09, 1.6, 5), 0x4a3020, 0, 0.8, 0); P(g, G.cyl(0.16, 0.1, 0.2, 6), 0x3a3a3a, 0, 1.65, 0);
  const f = new THREE.Mesh(G.cone(0.14, 0.4, 5), new THREE.MeshBasicMaterial({ color: white ? 0xf4f8ff : 0xffa030 })); f.position.y = 1.9; g.add(f); g.userData.flame = f;
  return g;
}
export function makeLamp(lit = true) {
  const g = new THREE.Group(); P(g, G.cyl(0.06, 0.09, 2.6, 5), 0x2a2a2e, 0, 1.3, 0); P(g, G.box(0.5, 0.05, 0.05), 0x2a2a2e, 0.2, 2.55, 0);
  const cage = new THREE.Mesh(G.box(0.24, 0.32, 0.24), new THREE.MeshBasicMaterial({ color: lit ? 0xffd27a : 0x2a2a30 })); cage.position.set(0.42, 2.35, 0); g.add(cage); g.userData.light = cage;
  return g;
}
export function makeBell(c = 0xb8903a) {
  const g = new THREE.Group(); P(g, G.box(0.2, 4, 0.2), 0x3a2a22, -1.2, 2, 0); P(g, G.box(0.2, 4, 0.2), 0x3a2a22, 1.2, 2, 0); P(g, G.box(2.8, 0.25, 0.25), 0x3a2a22, 0, 3.9, 0);
  const b = new THREE.Group(); b.position.y = 3.7; g.add(b); P(b, G.cyl(0.35, 0.9, 1.3, 10), c, 0, -0.7, 0); P(b, G.sph(0.15, 6, 4), 0x5a4a3a, 0, -1.35, 0);
  g.userData.bell = b; return g;
}
export function makeStatue(scale = 1, withBlade = true) {
  const h = makeHumanoid({ skin: 0x9a958c, main: 0x8e897f, second: 0x7e796f, trim: 0xa8a398, hair: 1, hairColor: 0x8e897f, legs: 0x8e897f, boots: 0x7e796f, cape: 0x8e897f, scarf: [0x8e897f, 0x8e897f], scale, bake: false });
  if (withBlade) { const w = makeWeapon(null, null, { cls: 'longsword' }); w.traverse((m) => { if (m.isMesh) m.material = mat(0xb0aba2); }); const line = new THREE.Mesh(G.box(0.01, 1.0, 0.05), new THREE.MeshBasicMaterial({ color: 0xffe08a })); line.position.set(-0.045, 0.6, 0); w.add(line); h.j.wR.add(w); w.rotation.x = Math.PI / 2; }
  h.j.sR.rotation.set(-2.9, 0, 0.1); h.j.eR.rotation.x = -0.2;
  bakeJoints(h.root, vcMat());
  return h.root;
}
export function makeDummy() {
  const g = new THREE.Group(); P(g, G.cyl(0.08, 0.08, 1.2, 5), 0x6a4a2a, 0, 0.6, 0); P(g, G.cyl(0.28, 0.32, 0.9, 8), 0xc8a878, 0, 1.45, 0); P(g, G.sph(0.22, 7, 5), 0xc8a878, 0, 2.1, 0); P(g, G.box(1.1, 0.12, 0.12), 0x6a4a2a, 0, 1.6, 0);
  P(g, G.box(0.2, 0.2, 0.05), 0xb83a2e, 0, 1.5, 0.3); return g;
}

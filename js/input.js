// Input for both ways of playing (section 4): mouse and keyboard, and touch.
import { el, clamp } from './util.js';

export const In = {
  enabled: true, touch: false, locked: false,
  mx: 0, my: 0, sprint: false, lookX: 0, lookY: 0,
  attack: false, block: false,
  pressed: new Set(), // one-frame presses: attack, roll, jump, skill1..4, interact, lock, draw, bag, menu, admin, up, down
  held: new Set(),
  tap: null, // {x,y} a tap on the world (touch lock-on)
  keys: new Set(),
};
const press = (k) => In.pressed.add(k);
export const wasPressed = (k) => In.pressed.has(k);
export function endFrame() { In.pressed.clear(); In.lookX = 0; In.lookY = 0; In.tap = null; }

let canvas, touchRoot, stick, stickKnob;
let camSpeed = 1;
export const setCamSpeed = (v) => { camSpeed = v; };

export function initInput(cv, uiRoot) {
  canvas = cv;
  // ---- keyboard
  const KEYMAP = { Space: 'jump', KeyF: 'roll', KeyE: 'interact', KeyQ: 'draw', Tab: 'lock', KeyI: 'bag', Escape: 'menu', F1: 'admin', Backquote: 'admin', Digit1: 'skill1', Digit2: 'skill2', Digit3: 'skill3', Digit4: 'skill4', KeyM: 'map', KeyK: 'skills', KeyC: 'gear' };
  addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) { if (e.code === 'Escape') { e.target.blur(); press('menu'); } return; }
    if (['Tab', 'F1', 'Space', 'Backquote'].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    In.keys.add(e.code);
    const k = KEYMAP[e.code]; if (k) press(k);
  });
  addEventListener('keyup', (e) => { In.keys.delete(e.code); });
  addEventListener('blur', () => { In.keys.clear(); In.attack = false; In.block = false; });

  // ---- mouse: pointer lock when it is allowed, otherwise drag to look
  let down = null; let lockFailed = false;
  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || !In.enabled) return;
    canvas.focus();
    if (e.button === 2) { In.block = true; return; }
    if (e.button === 1) { press('lock'); e.preventDefault(); return; }
    if (e.button === 0) {
      if (!In.locked && !lockFailed && canvas.requestPointerLock) {
        try { const p = canvas.requestPointerLock(); if (p && p.catch) p.catch(() => { lockFailed = true; }); } catch { lockFailed = true; }
      }
      down = { x: e.clientX, y: e.clientY, moved: 0 };
      if (In.locked) { In.attack = true; press('attack'); }
    }
  });
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (In.locked) { In.lookX += e.movementX * camSpeed; In.lookY += e.movementY * camSpeed; return; }
    if (down && In.enabled) { const dx = e.movementX, dy = e.movementY; down.moved += Math.abs(dx) + Math.abs(dy); In.lookX += dx * camSpeed * 1.4; In.lookY += dy * camSpeed * 1.4; }
  });
  addEventListener('pointerup', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (e.button === 2) In.block = false;
    if (e.button === 0) {
      if (!In.locked && down && down.moved < 8 && In.enabled) { press('attack'); In.attack = false; }
      In.attack = false; down = null;
    }
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('pointerlockchange', () => { In.locked = document.pointerLockElement === canvas; if (!In.locked) In.attack = false; });
  document.addEventListener('pointerlockerror', () => { lockFailed = true; });

  // ---- touch
  touchRoot = el('div', 'touch');
  const zone = el('div', 'stick-zone'); stick = el('div', 'stick'); stickKnob = el('i'); stick.appendChild(stickKnob);
  touchRoot.append(zone, stick);
  const btns = el('div', 'tbtns');
  const mk = (cls, label, key, hold) => {
    const b = el('div', 'tb ' + cls, label); b.dataset.key = key;
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); b.setPointerCapture(e.pointerId); b.classList.add('held'); press(key); if (hold) { In.held.add(key); if (key === 'attack') In.attack = true; if (key === 'block') In.block = true; } });
    const up = (e) => { b.classList.remove('held'); if (hold) { In.held.delete(key); if (key === 'attack') In.attack = false; if (key === 'block') In.block = false; } };
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
    btns.appendChild(b); return b;
  };
  In.tb = {
    attack: mk('atk', 'Attack', 'attack', true), block: mk('blk', 'Block', 'block', true), roll: mk('roll', 'Roll', 'roll'),
    jump: mk('jump', 'Jump', 'jump'), skill1: mk('sk1', 'Skill', 'skill1'), skill2: mk('sk2', '2', 'skill2'), skill3: mk('sk3', '3', 'skill3'),
    skill4: mk('sk4', '4', 'skill4'), act: mk('act', 'Use', 'interact'), up: mk('updown up', '▲', 'up', true), down: mk('updown down', '▼', 'down', true),
  };
  touchRoot.appendChild(btns);
  uiRoot.appendChild(touchRoot);

  let stickId = null, sx = 0, sy = 0;
  zone.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return; e.preventDefault(); setTouch(true);
    stickId = e.pointerId; zone.setPointerCapture(e.pointerId); sx = e.clientX; sy = e.clientY;
    stick.style.display = 'block'; stick.style.left = sx + 'px'; stick.style.top = sy + 'px'; stickKnob.style.transform = '';
  });
  zone.addEventListener('pointermove', (e) => {
    if (e.pointerId !== stickId) return;
    const dx = e.clientX - sx, dy = e.clientY - sy, r = 55; const len = Math.hypot(dx, dy);
    const k = len > r ? r / len : 1; In.mx = (dx * k) / r; In.my = (dy * k) / r; In.sprint = len > r * 1.05;
    stickKnob.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
  });
  const stickUp = (e) => { if (e.pointerId !== stickId) return; stickId = null; In.mx = 0; In.my = 0; In.sprint = false; stick.style.display = 'none'; };
  zone.addEventListener('pointerup', stickUp); zone.addEventListener('pointercancel', stickUp);

  // Right side of the screen (the canvas itself) drags the camera; a quick tap locks on
  const looks = new Map();
  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return; setTouch(true);
    looks.set(e.pointerId, { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 });
  });
  canvas.addEventListener('pointermove', (e) => {
    const l = looks.get(e.pointerId); if (!l) return;
    const dx = e.clientX - l.x, dy = e.clientY - l.y; l.x = e.clientX; l.y = e.clientY; l.moved += Math.abs(dx) + Math.abs(dy);
    In.lookX += dx * 2.2 * camSpeed; In.lookY += dy * 2.2 * camSpeed;
  });
  const lookUp = (e) => { const l = looks.get(e.pointerId); if (!l) return; looks.delete(e.pointerId); if (l.moved < 10 && performance.now() - l.t < 300) In.tap = { x: e.clientX, y: e.clientY }; };
  canvas.addEventListener('pointerup', lookUp); canvas.addEventListener('pointercancel', lookUp);
  if (matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window) setTouch(true);
}
export function setTouch(on) { if (In.touch === on) return; In.touch = on; touchRoot?.classList.toggle('on', on); document.body.classList.toggle('is-touch', on); }
export function releasePointer() { if (document.pointerLockElement) document.exitPointerLock(); }

// Movement from keys and stick combined
export function moveAxes() {
  if (!In.enabled) return { x: 0, y: 0, sprint: false, turn: 0, pitch: 0, up: false, down: false };
  let x = In.mx, y = In.my;
  const K = In.keys;
  if (K.has('KeyW')) y -= 1; if (K.has('KeyS')) y += 1; if (K.has('KeyA')) x -= 1; if (K.has('KeyD')) x += 1;
  const len = Math.hypot(x, y); if (len > 1) { x /= len; y /= len; }
  const sprint = In.sprint || K.has('ShiftLeft') || K.has('ShiftRight');
  let turn = 0; if (K.has('ArrowLeft')) turn -= 1; if (K.has('ArrowRight')) turn += 1;
  let pitch = 0; if (K.has('ArrowUp')) pitch -= 1; if (K.has('ArrowDown')) pitch += 1;
  return { x: clamp(x, -1, 1), y: clamp(y, -1, 1), sprint, turn, pitch, up: K.has('Space') || In.held.has('up'), down: K.has('ShiftLeft') || K.has('ControlLeft') || In.held.has('down') };
}

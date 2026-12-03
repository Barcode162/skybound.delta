// Every sound in Swordbound is made here, live, by a small synthesizer: no recordings, nothing copied.
// Music: each track in data/music.json is turned into a looping piece from its written brief
// (its instruments, mood and pace), seeded by its id, so each floor has its own tune.
import { mulberry, hashStr, clamp } from './util.js';

let ctx = null, master, musicBus, sfxBus, noiseBuf, reverb;
const vol = { master: 0.9, music: 0.55, sfx: 0.9 };
let current = null; // current music player
let unlocked = false;

export function audioInit() {
  if (ctx) return;
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = vol.master; master.connect(ctx.destination);
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(master);
  musicBus = ctx.createGain(); musicBus.gain.value = vol.music; musicBus.connect(comp);
  sfxBus = ctx.createGain(); sfxBus.gain.value = vol.sfx; sfxBus.connect(comp);
  // Noise
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  // Simple reverb from decaying noise
  reverb = ctx.createConvolver();
  const len = ctx.sampleRate * 2.2, ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const ch = ir.getChannelData(c); for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
  reverb.buffer = ir; const rg = ctx.createGain(); rg.gain.value = 0.22; reverb.connect(rg); rg.connect(comp);
}
export function audioUnlock() {
  audioInit(); if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume();
  if (!unlocked) { const b = ctx.createBuffer(1, 1, 22050); const s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0); unlocked = true; }
}
export function setVolume(kind, v) { vol[kind] = v; if (!ctx) return; ({ master, music: musicBus, sfx: sfxBus })[kind].gain.value = v; }
export const getVolume = (k) => vol[k];

// ---- building blocks -------------------------------------------------------------------------
function env(g, t, a, peak, d, sustain = 0, rel = 0.05) {
  g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0001, sustain || 0.0001), t + a + d);
  if (sustain) g.gain.exponentialRampToValueAtTime(0.0001, t + a + d + rel);
}
function tone(freq, t, { type = 'sine', a = 0.005, d = 0.2, peak = 0.3, out = sfxBus, slide = 0, detune = 0, wet = 0 } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + a + d);
  o.detune.value = detune; env(g, t, a, peak, d); o.connect(g); g.connect(out); if (wet) { const w = ctx.createGain(); w.gain.value = wet; g.connect(w); w.connect(reverb); }
  o.start(t); o.stop(t + a + d + 0.05);
}
function noise(t, { d = 0.2, peak = 0.3, type = 'bandpass', f = 1000, f2 = 0, q = 1, out = sfxBus, a = 0.003, wet = 0 } = {}) {
  const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
  const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + d); fl.Q.value = q;
  const g = ctx.createGain(); env(g, t, a, peak, d); s.connect(fl); fl.connect(g); g.connect(out);
  if (wet) { const w = ctx.createGain(); w.gain.value = wet; g.connect(w); w.connect(reverb); }
  s.start(t, Math.random()); s.stop(t + a + d + 0.05);
}

// ---- sound effects ---------------------------------------------------------------------------
const last = {};
export function sfx(name, o = {}) {
  if (!ctx || ctx.state !== 'running') return;
  const now = ctx.currentTime;
  if (last[name] && now - last[name] < (o.gap ?? 0.03)) return; last[name] = now;
  const t = now + 0.005, p = o.pitch || 1, v = o.vol ?? 1;
  switch (name) {
    case 'swing': noise(t, { d: 0.16, peak: 0.22 * v, f: 900 * p, f2: 2600 * p, q: 1.2 }); break;
    case 'swing_heavy': noise(t, { d: 0.3, peak: 0.28 * v, f: 400 * p, f2: 1400 * p, q: 1.5 }); break;
    case 'hit': noise(t, { d: 0.09, peak: 0.45 * v, type: 'lowpass', f: 3000 * p }); tone(140 * p, t, { type: 'sine', d: 0.12, peak: 0.45 * v, slide: 0.5 }); break;
    case 'crit': noise(t, { d: 0.14, peak: 0.5 * v, type: 'highpass', f: 1800 }); tone(220 * p, t, { type: 'triangle', d: 0.18, peak: 0.4 * v, slide: 0.4 }); tone(1300, t, { type: 'sine', d: 0.3, peak: 0.12 * v, wet: 0.5 }); break;
    case 'block': tone(820 * p, t, { type: 'square', d: 0.12, peak: 0.12 * v, slide: 0.7 }); tone(1640 * p, t, { type: 'sine', d: 0.25, peak: 0.1 * v, wet: 0.4 }); noise(t, { d: 0.05, peak: 0.25 * v, type: 'highpass', f: 2500 }); break;
    case 'block_raise': noise(t, { d: 0.08, peak: 0.12 * v, f: 1500, q: 2 }); break;
    case 'roll': noise(t, { d: 0.35, peak: 0.18 * v, type: 'lowpass', f: 600, f2: 200 }); break;
    case 'jump': noise(t, { d: 0.12, peak: 0.1 * v, f: 700, f2: 1400 }); break;
    case 'land': noise(t, { d: 0.1, peak: 0.2 * v, type: 'lowpass', f: 400 }); break;
    case 'step': noise(t, { d: 0.05, peak: 0.06 * v, type: 'lowpass', f: (o.surface === 'stone' ? 1400 : o.surface === 'snow' ? 2200 : 700) * p, a: 0.002 }); break;
    case 'hurt': tone(200 * p, t, { type: 'sawtooth', d: 0.18, peak: 0.16 * v, slide: 0.6 }); noise(t, { d: 0.08, peak: 0.3 * v, type: 'lowpass', f: 1200 }); break;
    case 'death': tone(180, t, { type: 'sawtooth', d: 0.9, peak: 0.2, slide: 0.3 }); tone(90, t + 0.1, { type: 'sine', d: 1.2, peak: 0.3, slide: 0.5, wet: 0.6 }); break;
    case 'respawn': [523, 659, 784, 1046].forEach((f, i) => tone(f, t + i * 0.08, { type: 'sine', d: 0.5, peak: 0.12, wet: 0.7 })); break;
    case 'winded': noise(t, { d: 0.5, peak: 0.12, type: 'bandpass', f: 500, q: 0.7 }); break;
    case 'mob_hurt': tone((o.f || 260) * p, t, { type: 'square', d: 0.1, peak: 0.08 * v, slide: 0.7 }); break;
    case 'mob_death': tone((o.f || 200) * p, t, { type: 'sawtooth', d: 0.5, peak: 0.14 * v, slide: 0.35 }); noise(t, { d: 0.3, peak: 0.15 * v, type: 'lowpass', f: 900 }); break;
    case 'notice': tone(660 * p, t, { type: 'triangle', d: 0.12, peak: 0.1 * v }); tone(990 * p, t + 0.07, { type: 'triangle', d: 0.15, peak: 0.1 * v }); break;
    case 'windup': tone((o.f || 300) * p, t, { type: 'sawtooth', a: (o.d || 0.5) * 0.8, d: 0.12, peak: 0.07 * v, slide: 1.6 }); noise(t, { a: (o.d || 0.5) * 0.7, d: 0.1, peak: 0.08 * v, f: 600, f2: 2000, q: 3 }); break;
    case 'glint': tone(2400, t, { type: 'sine', d: 0.25, peak: 0.08 * v, wet: 0.8 }); tone(3600, t + 0.04, { type: 'sine', d: 0.2, peak: 0.05 * v, wet: 0.8 }); break;
    case 'impact': noise(t, { d: 0.3, peak: 0.4 * v, type: 'lowpass', f: 700 }); tone(70, t, { type: 'sine', d: 0.35, peak: 0.5 * v, slide: 0.5 }); break;
    case 'boom': noise(t, { d: 0.7, peak: 0.5 * v, type: 'lowpass', f: 500, f2: 120, wet: 0.5 }); tone(55, t, { type: 'sine', d: 0.8, peak: 0.6 * v, slide: 0.4 }); break;
    case 'beam': noise(t, { d: 0.6, peak: 0.12 * v, f: 1500, f2: 4000, q: 5 }); tone(440, t, { type: 'sawtooth', a: 0.3, d: 0.4, peak: 0.06 * v, slide: 2 }); break;
    case 'projectile': noise(t, { d: 0.2, peak: 0.1 * v, f: 2000, f2: 900, q: 4 }); break;
    case 'skill': tone(330 * p, t, { type: 'sawtooth', d: 0.25, peak: 0.12 * v, slide: 2.2 }); noise(t, { d: 0.35, peak: 0.3 * v, f: 700, f2: 3000, q: 1 }); break;
    case 'heal': [392, 523, 659, 784].forEach((f, i) => tone(f, t + i * 0.06, { type: 'sine', d: 0.5, peak: 0.1, wet: 0.8 })); break;
    case 'freeze': tone(1800, t, { type: 'sine', d: 0.5, peak: 0.1, slide: 0.5, wet: 0.7 }); noise(t, { d: 0.4, peak: 0.2, type: 'highpass', f: 4000 }); break;
    case 'coin': tone(1320, t, { type: 'square', d: 0.06, peak: 0.06 }); tone(1760, t + 0.06, { type: 'square', d: 0.12, peak: 0.06 }); break;
    case 'pickup': tone(880, t, { type: 'triangle', d: 0.1, peak: 0.1 }); tone(1320, t + 0.05, { type: 'triangle', d: 0.15, peak: 0.08 }); break;
    case 'crystal': [1568, 2093, 2637].forEach((f, i) => tone(f, t + i * 0.05, { type: 'sine', d: 0.35, peak: 0.07, wet: 0.8 })); break;
    case 'drop': { const tier = o.tier || 0; const base = [523, 587, 659, 784, 880][tier]; for (let i = 0; i <= tier; i++) tone(base * Math.pow(1.26, i), t + i * 0.07, { type: 'triangle', d: 0.3, peak: 0.1, wet: 0.5 }); break; }
    case 'legendary': [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, t + i * 0.09, { type: 'triangle', d: 0.9, peak: 0.14, wet: 0.9 })); tone(130, t, { type: 'sine', d: 2, peak: 0.25, wet: 0.6 }); break;
    case 'mythic': [440, 554, 659, 880, 1108, 1318, 1760].forEach((f, i) => tone(f, t + i * 0.11, { type: 'sawtooth', d: 1.2, peak: 0.07, wet: 1 })); tone(110, t, { type: 'sine', d: 3, peak: 0.3, wet: 0.8 }); break;
    case 'levelup': [392, 494, 587, 784].forEach((f, i) => tone(f, t + i * 0.1, { type: 'triangle', d: 0.6, peak: 0.13, wet: 0.7 })); break;
    case 'victory': [262, 330, 392, 523, 392, 523, 659].forEach((f, i) => tone(f, t + i * 0.14, { type: 'sawtooth', d: 0.5, peak: 0.07, wet: 0.7 })); tone(65, t, { type: 'sine', d: 2.5, peak: 0.3 }); break;
    case 'ui': tone(700, t, { type: 'triangle', d: 0.05, peak: 0.06 }); break;
    case 'open': tone(520, t, { type: 'triangle', d: 0.08, peak: 0.06 }); tone(780, t + 0.04, { type: 'triangle', d: 0.08, peak: 0.05 }); break;
    case 'close': tone(780, t, { type: 'triangle', d: 0.08, peak: 0.05 }); tone(520, t + 0.04, { type: 'triangle', d: 0.08, peak: 0.05 }); break;
    case 'equip': noise(t, { d: 0.12, peak: 0.15, f: 3000, q: 3 }); tone(600, t, { type: 'square', d: 0.06, peak: 0.04 }); break;
    case 'error': tone(180, t, { type: 'square', d: 0.15, peak: 0.07 }); break;
    case 'hammer': tone(180, t, { type: 'square', d: 0.08, peak: 0.12 }); tone(1900, t, { type: 'sine', d: 0.5, peak: 0.12, wet: 0.7 }); noise(t, { d: 0.08, peak: 0.4, type: 'highpass', f: 2000 }); break;
    case 'forge_ok': [659, 880, 1318].forEach((f, i) => tone(f, t + i * 0.07, { type: 'sine', d: 0.6, peak: 0.12, wet: 0.9 })); noise(t, { d: 0.6, peak: 0.15, type: 'highpass', f: 5000 }); break;
    case 'forge_fail': noise(t, { d: 0.4, peak: 0.4, type: 'lowpass', f: 1200, f2: 300 }); tone(110, t, { type: 'sawtooth', d: 0.5, peak: 0.12, slide: 0.6 }); break;
    case 'scroll_burn': noise(t, { d: 0.8, peak: 0.2, f: 800, f2: 3000, q: 0.6 }); break;
    case 'dismantle': noise(t, { d: 0.2, peak: 0.3, type: 'highpass', f: 2500 }); [1568, 2093].forEach((f, i) => tone(f, t + 0.1 + i * 0.05, { type: 'sine', d: 0.3, peak: 0.07, wet: 0.8 })); break;
    case 'chest': noise(t, { d: 0.25, peak: 0.4, type: 'lowpass', f: 1500 }); tone(260, t, { type: 'square', d: 0.1, peak: 0.06, slide: 0.6 }); break;
    case 'gate': tone(110, t, { type: 'sine', a: 0.3, d: 1.6, peak: 0.25, wet: 0.9 }); tone(165, t, { type: 'sine', a: 0.3, d: 1.6, peak: 0.15, wet: 0.9 }); noise(t, { a: 0.5, d: 1.2, peak: 0.12, f: 400, f2: 3000, q: 2, wet: 0.8 }); break;
    case 'bell': [1, 2.4, 3.9, 5.4].forEach((m, i) => tone(196 * (o.pitch || 1) * m, t, { type: 'sine', d: 3 - i * 0.6, peak: 0.18 / (i + 1), wet: 1 })); break;
    case 'plate': tone(90, t, { type: 'square', d: 0.25, peak: 0.12, slide: 0.7 }); noise(t, { d: 0.2, peak: 0.25, type: 'lowpass', f: 600 }); break;
    case 'crack': noise(t, { d: 0.25, peak: 0.35, type: 'highpass', f: 3000 }); noise(t + 0.08, { d: 0.2, peak: 0.25, type: 'highpass', f: 2200 }); break;
    case 'wind': noise(t, { a: 0.3, d: 1.2, peak: 0.2, f: 500, f2: 1800, q: 0.8 }); break;
    case 'lamp': tone(o.on ? 900 : 300, t, { type: 'sine', d: 0.25, peak: 0.08, slide: o.on ? 1.5 : 0.5, wet: 0.6 }); break;
    case 'splash': noise(t, { d: 0.3, peak: 0.25, type: 'bandpass', f: 1200, q: 0.7 }); break;
    case 'toggle_on': tone(880, t, { type: 'sine', d: 0.1, peak: 0.08 }); tone(1320, t + 0.05, { type: 'sine', d: 0.12, peak: 0.08 }); break;
    case 'toggle_off': tone(1320, t, { type: 'sine', d: 0.1, peak: 0.07 }); tone(880, t + 0.05, { type: 'sine', d: 0.12, peak: 0.07 }); break;
    case 'admin': [220, 330, 440].forEach((f, i) => tone(f, t + i * 0.05, { type: 'sawtooth', d: 0.3, peak: 0.05, wet: 0.8 })); break;
    case 'roar': tone(90, t, { type: 'sawtooth', a: 0.1, d: 0.9, peak: 0.25, slide: 0.7 }); noise(t, { a: 0.1, d: 0.9, peak: 0.25, type: 'lowpass', f: 700 }); break;
    default: tone(440, t, { d: 0.1, peak: 0.05 });
  }
}

// ---- music -----------------------------------------------------------------------------------
const NOTE = (n) => 440 * Math.pow(2, (n - 69) / 12);
const MODES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 4, 5, 7, 8, 10], harm: [0, 2, 3, 5, 7, 8, 11], lydian: [0, 2, 4, 6, 7, 9, 11] };
const PROG = { major: [[0, 4, 5, 3], [0, 5, 3, 4], [0, 3, 0, 4], [5, 3, 0, 4]], minor: [[0, 5, 2, 6], [0, 3, 4, 0], [0, 6, 5, 4], [0, 5, 3, 4]] };

function planTrack(id, brief) {
  const b = (brief || '').toLowerCase(); const r = mulberry(hashStr(id));
  const has = (...w) => w.some((x) => b.includes(x));
  let mode = has('dark', 'sacred', 'gothic', 'tense', 'abyss', 'heartbeat', 'drones', 'echo', 'ghostly', 'dripping') ? 'minor' : has('wistful', 'warm', 'humid', 'damp') ? 'dorian' : has('hot', 'oud', 'duduk') ? 'phrygian' : has('cold', 'icy', 'glass') ? 'lydian' : 'major';
  if (has('boss', 'war drums', 'taiko', 'pounding', 'fanfare', 'tubas') && mode === 'major') mode = r() < 0.5 ? 'minor' : 'dorian';
  if (has('harpsichord', 'gothic', 'choir and organ')) mode = 'harm';
  let tempo = has('slow', 'lumbering', 'ghostly') ? 72 : has('cosy', 'wistful', 'dreamy', 'spacious', 'music box') ? 88 : has('driving', 'pounding', 'war', 'taiko', 'big drums', 'boss', 'fanfare') ? 132 : has('bright', 'playful', 'bold', 'soaring', 'curious') ? 112 : 100;
  if (/_boss/i.test(id)) tempo = Math.max(tempo, 128);
  const lead = has('flute', 'recorder', 'wooden flute') ? 'flute' : has('violin', 'cello', 'strings') ? 'strings' : has('oud', 'harp', 'plucked', 'guitar', 'marimba', 'vibraphone') ? 'pluck' : has('piano', 'music box', 'harpsichord', 'glass harmonica') ? 'keys' : has('brass', 'horns', 'tubas') ? 'brass' : has('organ') ? 'organ' : has('voice', 'choir') ? 'choir' : 'pluck';
  const pad = has('choir', 'pads') ? 'choir' : has('organ', 'drones') ? 'organ' : has('strings', 'cello') ? 'strings' : 'soft';
  const drums = has('war drums', 'taiko', 'big drums', 'pounding', 'driving', 'rumbling', 'heartbeat', 'frame drums', 'steady drums', 'log drums') ? 'big' : has('hand drums', 'light percussion', 'ticking', 'claps', 'frog-like', 'percussion') ? 'light' : 'none';
  const bells = has('bell', 'chimes', 'anvil', 'hammer');
  const root = 48 + Math.floor(r() * 7);
  const prog = (mode === 'major' || mode === 'lydian' ? PROG.major : PROG.minor)[Math.floor(r() * 4)];
  // A melody: 8 bars × 8 eighths, a seeded walk over the scale that leans on chord tones
  const mel = []; let deg = 7 + Math.floor(r() * 3);
  for (let bar = 0; bar < 8; bar++) for (let s = 0; s < 8; s++) {
    const rest = r() < (tempo > 120 ? 0.28 : 0.38) || (s % 2 === 1 && r() < 0.4);
    if (rest) { mel.push(null); continue; }
    deg += Math.floor(r() * 5) - 2; if (s === 0) deg = prog[bar % 4] + 7 + (r() < 0.5 ? 2 : 0);
    deg = clamp(deg, 4, 14); mel.push(deg);
  }
  return { mode, tempo, lead, pad, drums, bells, root, prog, mel };
}

function degToMidi(p, deg) { const sc = MODES[p.mode]; const o = Math.floor(deg / 7); return p.root + sc[((deg % 7) + 7) % 7] + 12 * o; }

function voice(kind, f, t, dur, out, v = 1) {
  switch (kind) {
    case 'flute': { const o = ctx.createOscillator(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain(); o.type = 'sine'; o.frequency.value = f; lfo.frequency.value = 5; lg.gain.value = f * 0.006; lfo.connect(lg); lg.connect(o.frequency); env(g, t, 0.05, 0.11 * v, dur, 0.06 * v, 0.12); o.connect(g); g.connect(out); o.start(t); lfo.start(t); o.stop(t + dur + 0.3); lfo.stop(t + dur + 0.3); break; }
    case 'strings': case 'brass': { const o = ctx.createOscillator(), o2 = ctx.createOscillator(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o2.type = 'sawtooth'; o.frequency.value = f; o2.frequency.value = f; o2.detune.value = 9; fl.type = 'lowpass'; fl.frequency.value = kind === 'brass' ? f * 4 : f * 3; env(g, t, kind === 'brass' ? 0.04 : 0.09, 0.06 * v, dur, 0.04 * v, 0.2); o.connect(fl); o2.connect(fl); fl.connect(g); g.connect(out); o.start(t); o2.start(t); o.stop(t + dur + 0.4); o2.stop(t + dur + 0.4); break; }
    case 'keys': tone(f, t, { type: 'triangle', d: dur * 1.6, peak: 0.12 * v, out }); tone(f * 2, t, { type: 'sine', d: dur * 0.8, peak: 0.04 * v, out }); break;
    case 'pluck': tone(f, t, { type: 'triangle', d: Math.min(0.6, dur * 1.2), peak: 0.13 * v, out }); tone(f * 2.01, t, { type: 'sine', d: 0.15, peak: 0.04 * v, out }); break;
    case 'organ': { [1, 2, 3].forEach((m, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = i ? 'sine' : 'square'; o.frequency.value = f * m; env(g, t, 0.03, (i ? 0.03 : 0.025) * v, dur, 0.02 * v, 0.15); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.3); }); break; }
    case 'choir': { const o = ctx.createOscillator(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = f; fl.type = 'bandpass'; fl.frequency.value = 800; fl.Q.value = 2; env(g, t, 0.25, 0.09 * v, dur, 0.06 * v, 0.4); o.connect(fl); fl.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.6); break; }
    default: { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f; env(g, t, 0.2, 0.05 * v, dur, 0.035 * v, 0.4); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.6); }
  }
}

class MusicPlayer {
  constructor(id, brief) {
    this.id = id; this.p = planTrack(id, brief); this.gain = ctx.createGain(); this.gain.gain.value = 0.0001; this.gain.connect(musicBus);
    const w = ctx.createGain(); w.gain.value = 0.35; this.gain.connect(w); w.connect(reverb);
    this.step = 0; this.next = ctx.currentTime + 0.1; this.timer = setInterval(() => this.tick(), 60);
  }
  fadeTo(v, s = 2) { const t = ctx.currentTime; this.gain.gain.cancelScheduledValues(t); this.gain.gain.setValueAtTime(Math.max(0.0001, this.gain.gain.value), t); this.gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, v), t + s); }
  stop(s = 2) { this.fadeTo(0.0001, s); setTimeout(() => { clearInterval(this.timer); this.gain.disconnect(); }, s * 1000 + 200); }
  tick() {
    const p = this.p, e = 60 / p.tempo / 2; // eighth note
    while (this.next < ctx.currentTime + 0.35) {
      const t = this.next, s = this.step % 64, bar = Math.floor(s / 8), beat = s % 8;
      const chordDeg = p.prog[bar % 4];
      if (beat === 0) {
        [0, 2, 4].forEach((k) => voice(p.pad, NOTE(degToMidi(p, chordDeg + k)), t, e * 8, this.gain, 0.8));
        voice('pluck', NOTE(degToMidi(p, chordDeg) - 12), t, e * 3, this.gain, 1.3);
      }
      if (beat === 4) voice('pluck', NOTE(degToMidi(p, chordDeg + 4) - 12), t, e * 2, this.gain, 0.9);
      const m = p.mel[s]; if (m != null) voice(p.lead, NOTE(degToMidi(p, m)), t, e * (p.mel[s + 1] == null ? 1.8 : 0.9), this.gain, 1);
      if (p.drums === 'big') {
        if (beat === 0 || beat === 3 || (beat === 6 && bar % 2)) { tone(70, t, { type: 'sine', d: 0.25, peak: 0.3, slide: 0.5, out: this.gain }); noise(t, { d: 0.12, peak: 0.12, type: 'lowpass', f: 300, out: this.gain }); }
        if (beat === 4) noise(t, { d: 0.15, peak: 0.12, f: 1500, q: 0.6, out: this.gain });
      } else if (p.drums === 'light') {
        if (beat % 2 === 0) noise(t, { d: 0.04, peak: beat % 4 === 0 ? 0.08 : 0.04, type: 'highpass', f: 5000, out: this.gain });
        if (beat === 0 || beat === 5) tone(180, t, { type: 'sine', d: 0.1, peak: 0.12, slide: 0.6, out: this.gain });
      }
      if (p.bells && beat === 0 && bar % 2 === 0) tone(NOTE(degToMidi(p, chordDeg + 14)), t, { type: 'sine', d: 1.8, peak: 0.05, out: this.gain });
      this.step++; this.next += e;
    }
  }
}

export function playMusic(id) {
  if (!ctx) return; if (current && current.id === id) return;
  const tr = (window.__SB_MUSIC__ || []).find((m) => m.id === id);
  if (current) current.stop(2);
  if (!id) { current = null; return; }
  current = new MusicPlayer(id, tr ? tr.brief : id); current.fadeTo(0.9, 2);
}
export const musicId = () => current?.id;
export function stingThenResume(name) { sfx(name); if (current) { current.fadeTo(0.15, 0.3); setTimeout(() => current && current.fadeTo(0.9, 1.5), 3000); } }

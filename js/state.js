// The one shared game context. Every module reads and writes the running game through G.
export const G = {
  three: null, scene: null, camera: null, renderer: null, sun: null, hemi: null,
  time: 0, dt: 0, realDt: 0, timeScale: 1, paused: false,
  area: null,          // the built area (town or floor): { id, kind, floor, W (physics), spawns, ... }
  player: null,        // the Player
  save: null,          // the character's save (see save.js)
  slot: -1,
  mobs: [], projectiles: [], hazards: [], drops: [], chests: [], npcs: [], interact: [], fx: [], triggers: [],
  day: { t: 0.3, frozen: false, lengthMin: 48 },
  rates: { drop: 1, exp: 1, gild: 1 },
  admin: { on: false, god: false, stamina: false, cooldowns: false, onehit: false, dmg: 1, fly: false, noclip: false, speed: 1, jump: 1, unseen: false,
    size: 1, title: true, gravity: 1, freeze: false, aggro: 'normal', hitboxes: false, minds: false, stats: false, slow: 1, photo: false, respawn: null, fog: 1, light: null, overview: false, freecam: false },
  settings: { music: 0.55, sfx: 0.9, camSpeed: 1, shiftLock: true, reducedMotion: false, graphics: 'auto' },
  hitstop: 0,
  shake: 0,
  bossMusic: false,
  messages: [],
};
export const isCreator = () => !!G.save?.creator;

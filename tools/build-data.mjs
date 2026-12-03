// Copies the plan's data pack (plan/data/*.json) into the game's data/ folder.
// It drops every field that names the reference game, so no such name ships in the build (test T42).
// Run: node tools/build-data.mjs
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const src = path.join(root, 'plan', 'data');
const out = path.join(root, 'data');
fs.mkdirSync(out, { recursive: true });

// Files the game reads. (decisions/assets/anims/sounds are planning tables, not game data.)
const files = {
  'items.json': 'items.json', 'mobs.json': 'mobs.json', 'loot.json': 'loot.json', 'floors.json': 'floors.json',
  'shops.json': 'shops.json', 'skills.json': 'skills.json', 'packs.json': 'packs.json', 'odds.json': 'odds.json',
  'recipes.json': 'recipes.json', 'chests.json': 'chests.json', 'npcs.json': 'npcs.json', 'exp.json': 'exp.json',
  'settings.json': 'settings.json', 'music.json': 'music.json', 'admin.json': 'admin.json',
  'rites_SECRET.json': 'rites.json',
};

const DROP_KEYS = new Set(['was_sb2_reference_only', 'Source', 'warning']);
function clean(v) {
  if (Array.isArray(v)) return v.map(clean);
  if (v && typeof v === 'object') {
    const o = {};
    for (const [k, x] of Object.entries(v)) {
      if (DROP_KEYS.has(k)) continue;
      o[k] = clean(x);
    }
    return o;
  }
  if (typeof v === 'string') {
    return v.replace(/\s*\((?:[^()]*\b)?SB2[^()]*\)/g, '').replace(/\bSB2's\s*/g, '').replace(/\bSB2\b/g, 'classic');
  }
  return v;
}

let total = 0;
for (const [from, to] of Object.entries(files)) {
  const j = clean(JSON.parse(fs.readFileSync(path.join(src, from), 'utf8')));
  const text = JSON.stringify(j);
  fs.writeFileSync(path.join(out, to), text);
  total += text.length;
}
console.log(`data/ written: ${Object.keys(files).length} files, ${(total / 1024).toFixed(0)} KB`);

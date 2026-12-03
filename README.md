# SWORDBOUND

*The Tale of the Bound Blade.* A 3D sword-fighting climb through ten floors of the Spire. It runs in the browser on PC and on phones.

By J Production.

## Play

Open `index.html` from any static web host, such as GitHub Pages. Opening the file straight from disk won't work, because the game loads its data files.

The game has no build step. It is plain JavaScript modules, three.js is in `vendor/`, and the game data is in `data/`.

## Controls

| | PC | Phone |
|---|---|---|
| Move | WASD | Left thumb stick |
| Look | Mouse (click to lock) | Drag the right side |
| Attack | Left click | Attack |
| Block | Right click (hold) | Block |
| Roll | F | Roll |
| Jump | Space | Jump |
| Sprint | Shift | Push the stick past its edge |
| Skills | 1–4 | 1–4 |
| Lock on | Tab | Tap an enemy |
| Draw / sheathe | Q | Draws on attack |
| Talk / use | E | The button that pops up |
| Bag, gear, skills, map, menu | I, C, K, M, Esc | Top-right buttons |

## What's in it

- **Towns:** Lanternfall and Anvilreach. They have shops, forges, the inn stash, a training yard with Rusk's tutorial, and the Spire Gate.
- **Floors 1–10:** each has its own zones, tricks, mini-bosses and boss, plus chests, inscriptions and riddles.
- **Combat:** five weapon classes, skills and stamina, block and roll. Mob AI is built so you can outmanoeuvre attacks by looping around enemies.
- **Gear:** loot, an upgrade forge with crystals and Protection Scrolls, dismantling, fusion, catalysts, and crafting.
- **Characters:** a character creator and the opening tale.
- **Time:** a 48-minute day and night cycle.
- **Saves:** three character slots, saved on the device.
- **The Creator's Forge:** an admin menu for the owner's character only, guarded by a passcode.

## Not yet built

Online play needs the game server: accounts, co-op, trading, chat and the Players and Server admin tabs. Until it exists, saves stay on the device you play on.

## Tests

```
node --test tests/rules.test.mjs
```

The tests check the plan's rules: health, levels, drop rates, upgrade odds, scrolls, caps, recipes and shops. They also check that every link in the data pack resolves.

## Layout

| Path | What |
|---|---|
| `js/main.js` | Start-up, the game loop, travel, kills and drops |
| `js/world.js` | Towns and floors |
| `js/player.js`, `js/mobs.js` | The hero, enemies and bosses |
| `js/items.js` | The bag, gear, loot, shops and forge rules |
| `js/ui.js`, `js/screens.js` | HUD, panels, the title screen and the character creator |
| `js/admin.js` | The Creator's Forge |
| `data/` | The game's data pack, built from `plan/data` by `tools/build-data.mjs` |
| `plan/` | The full game plan |

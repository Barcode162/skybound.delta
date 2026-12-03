# Swordbound: the complete game plan, A to Z

Version 2.0, 2 December 2026. Owner: J Production. Admin account: **Barcode**.
This one file is the whole game: the vision, every rule and number, every floor, enemy, item, line of dialogue, model, animation, sound, screen, the online side, the admin menu, the build order, the tests and the launch. A data pack (`data/*.json`) ships beside it with every table ready to load.
Status: every decision signed off on 2 December 2026 (section 28). Work starts at Phase 1, Goal 1 (section 26).

---

## 0. Read this first (every builder, human or AI)

1. **The goal.** Build Swordbound until it is finished as section 2 defines it: the owner opens one link, signs in as Barcode and plays the whole game.
2. **Engine: Loop3D** (decided, D29). Inside its repo (`Barcode162/LOOP3D`), its `CLAUDE.md` says *how* to work (claims, branches, checks, phone first, live light only, from scratch, free services only); this file says *what* to build. Don't switch engines.
3. **Use the data pack.** Every number, name and list here is also in `data/*.json`. Load those files; never retype them; never hard-code a number.
4. **Floor 1 is the model.** Whatever isn't spelled out, do it the way Floor 1 does it.
5. **Original only.** Swordbound copies how Swordburst 2 *plays* (rules and numbers). It never uses SB2's names, models, textures, music, interface art or text. Every asset is made for Swordbound (section 17.5).
6. **Decided means decided.** Anything with a decision ID (section 28) changes only with the owner's OK.
7. **Both inputs.** Everything works with mouse and keyboard and with touch. The game is judged on an iPhone 15 Pro Max in Safari.
8. **Safety is part of the game.** 13+ only. Teens and adults never share a room, party, chat, trade or match. Nothing random is ever sold for money.
9. **Secrets.** Never put a password, key or token in the repo, a commit, a log or a message. Appendix S holds *game* secrets (the mythic rites): build them, but keep them out of anything players can read.
10. **The owner** works from an iPhone and is new to code. Report in two or three plain lines: what changed, what to look at on the phone, what's next. Never ask the owner to run a command; the only owner steps are in section 27.
11. **Pace.** One goal at a time, each with the owner's go, unless the owner hands over the reins for a whole phase; then build it in checked steps and report at the end.

---

## 1. The vision

Swordbound is a sword-fighting adventure up a tower of worlds. You start at the bottom with a plain sword in a lantern-lit town, and every floor above is a new land with its own beasts, its own maze and its own king. Beat the king and the next floor opens. Fall for a floor's music, farm its king for the one-in-a-thousand blade, argue with the forge until your gear is +20, and keep climbing.

It is a faithful rebuild of how Swordburst 2 felt in 2017–2019: the push from town to boss you can't put down, enemies you beat by reading their wind-ups and circling them, loot so rare that a legendary is a story, and a forge that rewards persistence. Everything you see and hear is new.

**Core loop.** Town (shops, forge) → floor field → side mini-boss → dungeon → guarded boss → next floor unlocks → farm the boss and mini-boss for rare drops → dismantle and upgrade at the forge → push the next floor.

**Pillars**
- **An adventure you can't put down:** each floor is one push from its gate to its boss.
- **Enemies that are fun to fight:** every attack has a readable wind-up, and mobs chase where you *were*, so circling them ("looping") is a real skill.
- **Gear worth chasing:** low odds (legendary 1 in 1,000, mythic relic 1 in 10,000) and a forge where maxing gear takes real persistence.
- **A town that feels like home:** shops by level, a walk-in forge, NPCs with a voice.

| Kept 1:1 from SB2 | Improved | Ours from scratch |
|---|---|---|
| Floor-by-floor unlocks | Every mob animated, with wind-ups | The hero (the Wayfarer), modelled in Blender |
| Town hub: level-banded shops, forge, dummies | Bosses with move-sets, guards, a half-health phase | Every model, texture, sound and music track |
| Click combos, crits, one stamina bar, Block, Sprint, Roll | A walk-in forge district | All names: floors, mobs, bosses, items, NPCs |
| Weapon = class; one Level-21 skill per class | Clean UI, saving, touch controls | Map shapes (same routes and beats as SB2) |
| Common→Legendary loot at classic odds | Every number in data tables | The lore: the Tale of the Bound Blade |
| Forge: matching crystals, caps, downgrade risk | Protection Scrolls used only on a fail | Materials, catalysts, mythic relics and rites |
| Respawns 30/45/90 s, parties of four, arena PvP | | |

---

## 2. What "finished" means

The game is finished when every line below is true and every test in section 26.3 passes.
- The owner opens one link (Safari on the iPhone, or any desktop browser), signs in as **Barcode**, and plays. Nothing to install.
- New players can sign up, make a character, watch the opening tale and start in Lanternfall.
- All ten floors and both towns are built as sections 13 and 14 describe, with every enemy, boss, drop, chest, trick and secret in place.
- Combat, skills, loot, the forge, fusion, materials, shops, levels 1–100, saving, parties of four, towns with other players, the arena and trading all work.
- Barcode's admin menu (section 23) works, and only for Barcode.
- Every model, texture, animation, sound and track in sections 17–20 and Appendix I exists and is original.
- It runs at the speeds in section 24 on an iPhone 15 Pro Max.
- The safety rules hold everywhere (section 22.8).

---

## 3. Story and lore

**Title:** Swordbound (D03). Check the name for conflicts before release; it sits close to "Swordburst".

**The Tale of the Bound Blade** (the owner's words): an old legend of one blade, bound to its bearer, that takes the shape of every sword they find. Only one exists, and only **the Creator** holds it, handed down from his ancestor. Every player's story starts from this tale.

- **The Creator is Barcode's character** (the owner's admin account, N03). The Bound Blade exists once in the whole game, on that character. It can't drop, be traded or be crafted. It can take the look of any sword in the game (Appendix I), with a thin gold line of light along its edge that never changes.
- **The first climber**, the Creator's ancestor, carved the Spire floor by floor with the blade. His statue stands in Anvilreach's duel ring.
- **The Spire** is the tower of floors. Lanternfall sits at its foot. Each floor is a world reached through a Spire Gate.
- **Players** are Wayfarers who start at the bottom with a plain sword and climb.
- **Tone:** hopeful adventure, a little mysterious, warm humour in town; 13+.

### 3.1 The opening film (about 75 s; Loop3D film shots; music "The Tale")
| Shot | Picture | Narration |
|---|---|---|
| 1 | Black. One low bell. | "Before the Spire had floors, before Lanternfall had lanterns, there was a blade." |
| 2 | A sword on a stone ripples and becomes another sword, then another. | "It was bound to one bearer, and it became every sword its bearer found." |
| 3 | A cloaked climber fights shadow beasts up a dark tower; the blade changes shape with each swing. | "With it, the first climber carved the Spire: floor by floor, king by king." |
| 4 | At the summit he plants the blade; light pours down the tower. | "At the top he made a promise. The blade would pass only to his line." |
| 5 | Hands passing the blade down the years; the last pair belongs to a figure whose blade has a gold edge. | "It passes still. Only one holds it now: the Creator." |
| 6 | Pull back: the Spire over a valley at night, the small lights of Lanternfall at its foot. | "The rest of us were given the Spire." |
| 7 | Dawn. The player's own Wayfarer wakes beside the Spire Gate, a plain sword in the grass. | "Every story begins here: at the bottom, with a plain sword and a long way up." |
| 8 | The Spire Gate ring hums awake. Title: SWORDBOUND. | "Climb." |
It can be skipped after the first viewing.

### 3.2 The world
Lanternfall (town) → Floors 1–5 → Anvilreach (Floor 6, the second town) → Floors 7–10. Section 12 has the slate, section 13 every floor in full, section 14 the towns.

---

## 4. Controls and camera (D04)

| Action | PC | Touch |
|---|---|---|
| Move | W A S D | Left stick |
| Look | Mouse (shift-lock on by default) | Drag on the right half |
| Attack, combo | Left click | Attack button (hold to keep the combo going) |
| Class skill | 1 | Skill button |
| Other skills | 2, 3, 4 | Three small buttons |
| Block | Right click, hold | Block button, hold |
| Roll | F | Roll button |
| Sprint | Left Shift, hold | Push the stick to its edge |
| Jump | Space | Jump button |
| Draw / sheathe | Q (as in SB2) | Automatic on attack |
| Lock on | Tab or middle click | Tap a target |
| Interact | E | Context button |
| Inventory / menu | I / Esc | Bag / menu buttons |

**Camera:** over the shoulder; with a weapon drawn the hero faces where the camera looks (shift-lock style). Optional soft lock-on keeps the target framed. On a phone held upright use Loop3D's portrait-wide lens (`cam.portraitWide`).

---

## 5. Combat (D04, D05, D09)

### 5.1 Formulas
```
hit        = floor(base × (1 + k × upgrade)) × (2 on a crit)
             k = 0.04 Common–Rare, 0.05 Legendary, 0.06 Mythic           (SB2; Mythic ours)
skill hit  = hit × skill multiplier                  (crits still double)  (SB2)
dual base  = (blade A + blade B) ÷ 2                                       (SB2)
taken      = mob damage × 0.25 while blocking, else full                   (SB2)
health     = 100 + 10 × level + defense of armor and accessories           (ours; defense = extra health, as in SB2)
regen      = base × (1 + sum of regen bonuses), bonuses capped at +200%    (cap SB2)
             base health regen 1% of max a second; base stamina regen 12% of max a second after 0.8 s without spending (ours)
```
Armor does **not** reduce damage; it adds health. Block is the only damage reduction.

### 5.2 Stamina and movement (ours unless marked)
| Thing | Value |
|---|---|
| Stamina | 100 |
| Weapon skill | 35% (SB2) |
| Block | 5% to raise (SB2); −75% damage while held (SB2); 1 s cooldown after lowering (SB2) |
| Roll | 15%, 0.6 s, 4 m, invulnerable for 0.25 s; cancels recovery after the hit window |
| Sprint | 8% a second, ×1.5 speed |
| Speeds | walk 2 m/s, run 6 m/s, sprint 9 m/s; jump 1.2 m |
| Winded | at 0 stamina: no skills, block, roll or sprint until it refills to 20% |

### 5.3 How a hit works
- Each attack clip has `hit_on` and `hit_off` markers (set in Blender, section 17). The blade can only hurt between them.
- **Hit test:** a target counts if it is inside the class's reach and arc (table 5.4), measured from the hero's facing at `hit_on`. Each target is hit at most once per swing.
- **Combo:** the next click during recovery (or up to 150 ms before it) continues the combo; 0.8 s without attacking resets it.
- **Feedback:** hit-stop 60 ms (100 ms on a crit); a damage number (white; gold and larger on a crit); a small camera shake on crits; a hit sound by weapon class; the target flashes. Normal hits don't stagger mobs; heavy skill hits stagger normal mobs for 0.3 s (ours).

### 5.4 Weapon classes (D06): classic five
| Class | Combo | Frames at 30 fps (wind-up, hit, recovery) | Reach | Arc | Swings/s | Crit | Notes |
|---|---|---|---|---|---|---|---|
| Longsword | 4 hits | 5, 3, 8 | 2.2 m | 110° | 1.3 | 12% | Pair two for dual wielding |
| Dual longswords | 4 hits, 8 strikes | 4, 3, 6 | 2.0 m | 140° | 1.6 | 12% | Base = average of both blades (SB2) |
| Greatsword | 3 hits | 9, 4, 12 | 2.8 m | 150° | 0.8 | 18% | Two-handed; strongest in PvE |
| Katana | 4 hits | 6, 3, 8 | 2.4 m | 120° | 1.2 | 15% | Strong rising arcs |
| Rapier | 5 hits (hit 4 is a double thrust) | 3, 2, 5 | 2.6 m | 30° thrust | 1.6 (SB2) | 11% | The looping weapon |
Frames, reach and arcs are ours; swing speed of the rapier and all crit chances are SB2. Dual wielding: longswords only (not rapier, greatsword or katana), as in SB2.

### 5.5 Damage and defense by level (ours, fitted to SB2's shop items)
```
base(L)        = 5 + 0.17 × L²        (SB2 shop rapiers: Lv 1 = 5, Lv 9 = 19, Lv 36 = 225, Lv 43 = 324; formula gives 5, 19, 225, 319)
class factor   rapier 1.00, longsword 1.22, katana 1.29, greatsword 1.88   (equal damage per second at table 5.4's speeds and crits)
rarity factor  Common 1.0, Uncommon 1.2, Rare 1.5, Legendary 2.0, Mythic 2.6
weapon damage  = round(base(L) × class × rarity)
armor defense  = round((10 + 0.7 × L²) × rarity)        (SB2: Lv 12 uncommon coat 124; Lv 21 shop armor 339)
shield         = round(0.6 × armor defense at its level × rarity) plus perks
charm          = round(0.3 × armor defense at its level × rarity) plus perks
upgrades       raise armor, shield and charm defense by the same % a level as weapon damage (9.2)
```
Tuning rule (P2): no class more than 10% above another in single-target damage per second. Dual longswords swing faster; tune so they don't simply beat one longsword.

### 5.6 Mob minds (D05)
States: `idle → notice → chase → wind-up → strike → recover → chase …`, and `leash → walk home → heal to full`.
- **Target point** = where the player was `chase_delay` seconds ago (default 0.4 s). This is what makes looping work; keep it.
- A mob **commits** to its strike direction when the wind-up starts.
- **Every attack has a readable wind-up:** a pose plus a glint or sound; 0.4–0.8 s for normal mobs, 0.6–1.2 s for bosses.
- **Leash:** past 35 m from its spawn, or 8 s without reaching the player, the mob walks home and heals fully (SB2).
- Packs: only marked packs share aggro (wolves come in pairs).
- Settings per mob (data): notice radius, chase delay, speed, attacks (each: reach, arc, wind-up, active time, recovery, damage factor), leash radius, give-up time.

### 5.7 Death
At 0 health: death clip, then respawn after 3 s at the floor's Spire Gate with full health and stamina. Nothing is lost (ours).

### 5.8 PvP (P9)
Arena only. Party members can never hurt each other (SB2). Same formulas.

---

## 6. Skills (D07, C07)

| Skill | Who | How you get it | Effect | Stamina | Cooldown | Source |
|---|---|---|---|---|---|---|
| Block | Any | Level 1 | −75% damage while held | 5% | 1 s | SB2 |
| Sweeping Strike | Longsword | Level 21 | 300%, a slash wave forward | 35% | 2 s | SB2 |
| Whirlwind Spin | Dual longswords | Level 21 | 330%, hits all around | 35% | 2 s | SB2 (classic value) |
| Downward Smash | Greatsword | Level 21 | 275%, ground slam, easy to chain after | 35% | 2 s | SB2 |
| Leaping Slash | Katana | Level 21 | 330%, leap and cut down, long wind-up | 35% | 2 s | SB2 |
| Piercing Dash | Rapier | Level 21 | 320%, gap-closing charge that knocks down | 35% | 2 s | SB2 |
| Heal | Any | Level 50 | Heals 30% of max health | 40% | 25 s | SB2 |
| Thousand Cuts | Dual longswords | Rare drop, Floor 5 | 500% over a multi-hit combo | 45% | 5 s | SB2's numbers |
| Rime Lance | Any | Rare drop, Floor 3 | 200% and freezes a mob 1 s | 40% | 8 s | Ours |
| Verdant Ward | Any | Rare drop, Floor 8 | Allies within 8 m regain +6% stamina a second for 10 s | 45% | 30 s | SB2's numbers, timings ours |
| Mending Glow | Any | Rare drop, Floor 8 (Skywing Griffin; Grove Wanderer) | Heals 4% every 0.3 s for 3 s | 50% | 30 s | SB2's numbers, timings ours |

**Rules**
- Level-21 skills unlock together; the Skill button uses the one for the class you're holding.
- Rare skills drop as skill tomes, learned on use: **1 in 1,204 (0.083%) from that floor's mobs, 1 in 400 (0.25%) from the named boss or mini-boss** (SB2's skill odds). Skills can't be traded (SB2).
- Slot 1 is the class skill; slots 2–4 hold Heal and rare skills.
- Support effects don't stack: a target under Verdant Ward or Mending Glow can't receive another until it ends.

---

## 7. Animation packs (D08)

Uncommon drops (2%) that replace a class's basic combo. Two per class; each is a trade-off, never strictly stronger. Each pack drops from one named mob on Floors 2–5 (section 13 names each one).

| Class | Pack | Change |
|---|---|---|
| Longsword | Duelist | Arcs 80°, +10% swing speed |
| Longsword | Brawler | Arcs 140°, −10% speed, last hit knocks back |
| Dual longswords | Tempest | 6-strike flurry, reach 1.8 m |
| Dual longswords | Twin Fang | 3 cross-slashes, reach 2.3 m, −15% speed |
| Greatsword | Juggernaut | 2-hit combo, +25% damage a hit, slower |
| Greatsword | Pendulum | 4 sweeps of 180°, −15% damage a hit |
| Katana | Crescent | Arcs 60°, 180°, 60°; −10% speed |
| Katana | Iai | 3 fast draws; first hit +50% if the blade was sheathed |
| Rapier | Fencer | 5 thrusts, +0.3 m reach |
| Rapier | Viper | 4 thrusts, side-step on the fourth |

---

## 8. Levels and stats (D09)

- **Level cap** = the top of the level band of the highest floor in the build: 12 while Floor 1 is the top floor (P4), 50 after P6, 100 after P8.
- **EXP to the next level** = round(20 × L^1.7) (ours; table below). Mob EXP follows 12.3 and the tables in section 13.
- **Unlocks:** Block Lv 1; class skills Lv 21; Heal Lv 50 (SB2).
- **Gear** needs its level to equip.
- **Party:** EXP isn't shared (SB2).

**EXP and health by level** (`data/exp.json` has all 100 levels). "Total" is the EXP needed from Level 1 to reach the level. Health is a well-geared player's (12.3).
| Level | EXP to the next level | Total | Well-geared health |
|---|---|---|---|
| 1 | 20 | 0 | 138 |
| 2 | 65 | 20 | 154 |
| 3 | 129 | 85 | 173 |
| 4 | 211 | 214 | 196 |
| 5 | 309 | 425 | 223 |
| 6 | 421 | 734 | 253 |
| 8 | 686 | 1,702 | 325 |
| 10 | 1,002 | 3,226 | 411 |
| 12 | 1,367 | 5,407 | 513 |
| 15 | 1,997 | 10,116 | 692 |
| 18 | 2,723 | 16,813 | 905 |
| 20 | 3,257 | 22,521 | 1,066 |
| 22 | 3,830 | 29,316 | 1,241 |
| 25 | 4,759 | 41,716 | 1,531 |
| 28 | 5,770 | 56,986 | 1,855 |
| 30 | 6,488 | 68,881 | 2,090 |
| 35 | 8,432 | 105,127 | 2,740 |
| 40 | 10,581 | 151,506 | 3,483 |
| 45 | 12,927 | 209,025 | 4,319 |
| 50 | 15,462 | 278,656 | 5,246 |
| 55 | 18,182 | 361,336 | 6,267 |
| 60 | 21,081 | 457,973 | 7,379 |
| 62 | 22,289 | 500,736 | 7,850 |
| 65 | 24,154 | 569,454 | 8,584 |
| 70 | 27,397 | 696,642 | 9,882 |
| 75 | 30,806 | 840,378 | 11,271 |
| 80 | 34,378 | 1,001,487 | 12,754 |
| 85 | 38,110 | 1,180,778 | 14,328 |
| 88 | 40,425 | 1,297,411 | 15,317 |
| 90 | 41,999 | 1,379,045 | 15,995 |
| 95 | 46,043 | 1,597,067 | 17,755 |
| 99 | 49,387 | 1,786,225 | 19,229 |
| 100 | — (cap) | 1,835,612 | 19,606 |

---

## 9. Items, rarity and loot (D10, D11, C06)

### 9.1 Kinds
Weapons (5 classes), armor (1 slot), accessories (2 slots: shields, charms), materials, catalysts, crystals (5 tiers), Protection Scrolls, relics (dormant mythics), skill tomes, animation packs.

### 9.2 Rarity
| Tier | Colour | Drop chance | Upgrade cap | Per level | Bonus at cap |
|---|---|---|---|---|---|
| Common | grey | 4% | +10 | 4% | +40% |
| Uncommon | green | 2% | +10 | 4% | +40% |
| Rare | blue | 1% | +15 | 4% | +60% |
| Legendary | gold | 0.1% (1 in 1,000) | +20 | 5% | +100% |
| Mythic | magenta | 0.01% as a dormant relic | +25 | 6% | +150% |
Common to Legendary values are SB2's; Mythic is ours.

### 9.3 Drops (D11)
- On every kill, **each contributor** (dealt damage, or healed someone who did, during that fight) rolls every entry of the mob's loot table on their own.
- Tier chances above are defaults; a table may set its own per item (bosses: 6% / 3% / 1% / 0.1%).
- **No pity timer** (SB2). Party members don't share drops (SB2).
- A drop appears only for its owner, as a light beam in the tier colour. Legendary and Mythic add a sound and a server-wide message.
- Each boss shows **"kills since your last legendary"**.

### 9.4 Mythics (D10, C06)
- One mythic per floor (not the town floors). Its **relic** drops at 0.01% from any mob or boss on that floor. A relic is dormant and can't be equipped.
- Only that floor's **hidden rite** (Appendix S, secret) awakens it into the weapon.
- Mythic weapons **match the bearer's level** (up to the cap), so an early mythic stays useful (ours).
- Awakening sends a server message and gives the blade its own visual effect.
- Mythics and relics can't be traded unless the owner decides otherwise.

### 9.5 Trading (P9)
Weapons, armor, accessories, materials, crystals and scrolls can be traded. Skills, relics, mythics and the Bound Blade can't.

---

## 10. The forge (D12, D13, D14, C02, C03, C04, C05, D21)

### 10.1 Dismantle
Any gear → one crystal of its rarity (upgrade level doesn't matter). Bench on the left of the forge.

### 10.2 Upgrade
- Each attempt uses **one crystal of the item's rarity**.
- **+1 never fails.** A fail drops the item one level.
- **Protection Scroll (C02):** while active, a fail keeps the item's level and uses up the scroll; **on a success the scroll stays** (SB2 used it either way).
- The forge shows the success chance before every attempt.

**Persistence odds (C03), success % for each step from +1 to the cap**
```
Common, Uncommon (+10): 100 90 80 70 60 50 42 35 28 22
Rare (+15):             100 92 84 76 68 60 52 45 39 33 28 23 19 15 12
Legendary (+20):        100 92 85 78 71 64 57 51 45 40 35 30 26 22 18 15 12 10 8 6
Mythic (+25):           100 90 80 70 62 55 48 42 37 32 28 24 21 18 15 13 11 9 8 7 6 5 4 3 2
```

**What maxing costs on average**
| Tier | With scrolls (no downgrades) | Without scrolls |
|---|---|---|
| Common/Uncommon to +10 | ~22 crystals and ~12 scrolls | ~301 crystals |
| Rare to +15 | ~46 crystals and ~31 scrolls | ~65,000 crystals |
| Legendary to +20 | ~90 crystals and ~70 scrolls | over a million |
| Mythic to +25 | ~243 crystals and ~218 scrolls | out of reach |
Maths: with scrolls, crystals = Σ 1/p, scrolls = crystals − steps. Without: T₀ = 1/p₀; Tₖ = (1 + (1 − pₖ) Tₖ₋₁) / pₖ; total = Σ Tₖ. The owner's intent: only players who really persist reach max.

### 10.3 Where crystals and scrolls come from
- **Crystals:** dismantling; Glint sells common crystals (60 Gild each); The Rotgrub (Floor 4 mini-boss) drops rare crystals at 10% (SB2 had a rare-crystal mini-boss there); gold chests drop legendary crystals at 0.33%; fusion (10.4).
- **Scrolls:** bosses 3%, mini-bosses 1.5% (ours); chests 2–4% (SB2). Scrolls are never sold.

### 10.4 Fusion at Anvilreach's Grand Forge (D14, C04)
| In | Out |
|---|---|
| 5 Common crystals | 1 Uncommon crystal |
| 5 Uncommon crystals | 1 Rare crystal |
| 5 Rare crystals **+ 1 catalyst** | 1 Legendary crystal |
| No listed recipe | Mythic crystal: hidden process only (Appendix S) |

### 10.5 Materials and catalysts (C05)
- Each floor has 2–3 **materials** that its mobs drop often (8–15%), and one **catalyst** made from them plus its boss's token. Bosses also drop their catalyst at 2%.
- Any floor's catalyst works for Legendary fusion. Other recipes reuse materials, so old drops keep their value.
- Example (Floor 1): **Ember Catalyst** = 3 Wolf Fang + 2 Ruin Shard + 1 Bandit King's Seal. **Hunter's Charm** (common charm, Lv 10, +5% stamina regen) = 6 Boar Tusk + 2 Wolf Fang.

### 10.6 The forge as a place (D21)
Stations you walk up to: dismantle bench, upgrade anvil, scroll lectern, quench pool, gear rack showing your best pieces. An upgrade plays a three-strike hammer scene: sparks and a glow on success; a crack and smoke on a downgrade; the scroll burns away on a saved fail. Brannoc (forge master) comments on the odds.

---

## 11. Chests (D15)

| Chest | Respawn | Floors | Drops |
|---|---|---|---|
| Wood | 45 s | 1–5 | Common crystal 8%, Uncommon crystal 4%, Protection Scroll 2%, 100–150 Gild |
| Iron | 90 s | 1–10 | Uncommon 6%, Rare 3%, Scroll 3%, 150–375 Gild |
| Gold | 180 s | 5 and up | Rare 4%, Legendary crystal 0.33%, Scroll 4%, 375–1,500 Gild |
Odds and timers are SB2's (Gild amounts too). Chests break in one hit. Floors 1–5 have wood chests, every floor has iron chests, and gold chests start on Floor 5; section 13 places each one.

---

## 12. The world (D16, D17, D19)

### 12.1 Every floor is one push (D17)
Spire Gate → open field (3–5 mob types, chests) → side mini-boss arena → dungeon with one readable trick → guarded boss hall → the next floor unlocks and a portal home opens.
- Respawns: mobs 30 s, mini-bosses 45 s, bosses 90 s (SB2).
- No teleports inside a floor. Beating a boss unlocks the next floor for every contributor.
- **Day and night (ours):** one in-game day lasts 48 real minutes; dawn, noon, dusk and midnight each last 3 real minutes (the rites in Appendix S use them). Light is live (Loop3D rule).

### 12.2 The floor slate (D16)
| Floor | Ours | Was (SB2) | Theme | Signature beat | Dungeon trick | Levels |
|---|---|---|---|---|---|---|
| Town | Lanternfall | Arcadia | Starting town | Shops, forge, yard, arena | — | Hub |
| 1 | Greenhollow Wilds | Virhst Woodlands | Forest, beach, ruined wall | Island mini-boss, maze, three knights guard the boss | A broken stair is the only way up; the true maze path slopes upward | 1–12 |
| 2 | Emberleaf Vale | Redveil Grove | Autumn grove under tall cliffs | Tower maze | Follow the white torches | 12–22 |
| 3 | Frostmantle Reach | Avalanche Expanse | Snowfields, frozen tundra | The first wall: a 33,000 HP boss | Ice bridges crack; cross without stopping | 20–30 |
| 4 | Verdant Deep | Hidden Wilds | Jungle, beach, rotted ruins | Guardhouse mini-boss for rare crystals; four lion guards | Thin winding catacomb ledges big mobs can't follow onto | 28–40 |
| 5 | Sunscar Dunes | Desolate Dunes | Desert canyon, oasis | Sandcastle palace; the best EXP dungeon (20 s respawns) | Two pressure plates held at once open the throne door (push a statue onto one when solo) | 38–50 |
| 6 | Anvilreach | Helmfirth | Second town, no mobs | Shops Lv 50–65, Grand Forge, duel ring, undercroft | — | Hub |
| 7 | Murkcap Mire | Entoloma Gloomlands | Purple mushroom swamp | Toxic bog | Only the glowing stones are safe from the toxic bog | 48–62 |
| 8 | Bloomcrest Highlands | Blooming Plateau | Flowering highlands | Griffin roost on a cliff; a giant in a ruined amphitheatre | Wind lifts carry you between ledges | 60–75 |
| 9 | Cinderwrath | Va' Rok | Burning ruins, church, cathedral | Seven areas from mountain passes to the lair | Ring three bells in the order on the inscription | 72–88 |
| 10 | Duskveil Citadel | Transylvania | Gothic citadel | The longest walk to any boss; four servants guard it | Follow the lamps that stay lit | 85–100 |

### 12.3 Scaling (every number in section 13 comes from these rules)
| Floor | Levels | Mob HP | Mob hit | Mob EXP | Mini-boss HP | Boss HP | Boss hit | Boss EXP | Boss Gild | Well-geared health at the top level |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 1–12 | 50–450 | 10–40 | 4–30 | 1,500* | 3,500* | 60* | 170* | 75–105* | 513 |
| 2 | 12–22 | 300–1,000 | 38–151 | 18–52 | 5,000*, 4,000 | 7,000* | 225* | 290* | 200–300* | 1,241 |
| 3 | 20–30 | 800–3,000 | 47–184 | 42–140 | 12,000, 12,000 | 33,000* | 275* | 500* | 300–450* | 2,090 |
| 4 | 28–40 | 1,500–5,000 | 89–350 | 71–214 | 20,000 | 45,000 | 522 | 800 | 400–600 | 3,483 |
| 5 | 38–50 | 3,000–9,000 | 149–586 | 129–359 | 35,000 | 80,000 | 874 | 1,300 | 500–800 | 5,246 |
| 7 | 48–62 | 6,000–18,000 | 267–1,052 | 241–673 | 70,000 | 150,000 | 1,570 | 2,100 | 600–1,000 | 7,850 |
| 8 | 60–75 | 12,000–35,000 | 415–1,636 | 451–1,235 | 140,000 | 300,000 | 2,442 | 3,400 | 700–1,200 | 11,271 |
| 9 | 72–88 | 25,000–70,000 | 608–2,395 | 890–2,354 | 280,000, 280,000 | 600,000 | 3,574 | 5,800 | 800–1,400 | 15,317 |
| 10 | 85–100 | 50,000–140,000 | 833–3,284 | 1,693–4,528 | — | 1,175,000* | 4,902 | 10,320* | 300–1,500* | 19,606 |
\* = SB2's number. All of Floor 1 is SB2's (Barrow Knight's hit is ours).

**Rules (ours, fitted so Floor 1's SB2 numbers come out of them):**
- Each normal enemy has a **rank** from 0 (weakest) to 1 (strongest) on its floor (section 13).
- **Mob HP** runs from the floor's weakest to strongest value in this table on a log scale by rank (rounded).
- **Mob level** = the floor's lowest level + (top − 1 − lowest) × rank. Its drops are one level above it (at most the floor's top).
- **Mob EXP** = HP × 0.075 × (level ÷ 6)^−0.3. This matches SB2's Floor 1 to within a point or two, and keeps the time per level steady as damage grows.
- **Mob hit** = boss hit × 0.17 × (0.67 ÷ 0.17)^rank. **Mob Gild** averages boss Gild × (0.06 + 0.09 × rank), ±40%.
- **Mini-bosses:** level = lowest + 0.75 × (top − lowest); EXP half the boss's unless set; hit 0.8 × the boss's; Gild half the boss's. Their drops are at their level.
- **Bosses:** level = the floor's top. Uncommon drops at that level; rare and legendary drops 3 levels above it (at most 100).
- **Boss hit from Floor 4** = 15% of a well-geared player's health at the floor's top level, rising evenly to 25% on Floor 10. A well-geared player wears an uncommon armor, shield and charm of that level, each at +4: health = 100 + 10 × level + 2.2 × 1.2 × (10 + 0.7 × level²). Floors 1–3 use SB2's hits.
- Mob HP for Floors 2–10 and every boss and mini-boss number not marked * are ours; tune them in the balance pass (section 26) without breaking these shapes.

### 12.4 Bosses (D19)
Bosses keep their floor's HP and EXP, and gain 2–4 telegraphed attacks, a change at half health, and guards where listed. Every boss can drop a shield (SB2).
**Boss loot template (ours, from SB2's odds):** 2 uncommons at 6% each, a rare shield at 3%, a rare weapon at 1%, a legendary at 0.1%, its token at 25%, its catalyst at 2%, a Protection Scroll at 3%, its floor's relic at 0.01%, and its rare skill at 0.25% where section 6 lists one. Mini-bosses: one rare at 3%, one uncommon at 3%, scroll 1.5%.

---

## 13. Every floor in full

How to read these: coordinates run 0–1 across each floor, x from west to east and y from north to south. Levels are the band players are expected to be in. Stats follow the scaling rules in 12.3; Floor 1's numbers and the marked anchors are SB2's. Respawn is per spawn point. Item numbers are in Appendix I; packs and tomes are explained in sections 6 and 7.

### 13.0 How enemies think
Every normal enemy uses its type's settings (section 5.6): chase delay 0.4 s, leash 35 m, give up after 8 s. A second attack, where an enemy has one, winds up and recovers 0.2 s slower, hits 1.4× harder and is picked one time in three. Mini-bosses and bosses notice at 20 m and use the wind-ups listed with their moves. Rigs: quadruped (Q), humanoid (H), crab/insect (I), flyer (F), serpent (S), plant/fungus (P).
| Type | Notice (m) | Speed (m/s) | Wind-up (s) | Reach (m) | Arc (°) | Active (s) | Recovery (s) | How it plays |
|---|---|---|---|---|---|---|---|---|
| charger | 14 | 7 | 0.6 | 3 | 40 | 0.3 | 0.8 | Long straight charges; roll or step sideways |
| pack | 16 | 7.5 | 0.5 | 2.2 | 60 | 0.2 | 0.6 | Comes in pairs or threes and shares aggro; pull one at a time |
| tank | 10 | 4.5 | 0.8 | 3 | 120 | 0.3 | 1.0 | Slow, wide, heavy hits; walk circles round it |
| guard | 12 | 5 | 0.7 | 2.6 | 90 | 0.25 | 0.8 | Blocks the front; punish after it swings |
| shell | 8 | 4 | 0.6 | 1.8 | 70 | 0.2 | 0.7 | Shell guard after two hits; wait it out or hit from behind |
| flyer | 18 | 6 | 0.6 | 2.5 | 50 | 0.25 | 0.8 | Swoops in and out; hit it as it lands its attack |
| swarm | 12 | 6.5 | 0.4 | 1.5 | 60 | 0.15 | 0.5 | Weak alone, in groups; wide swings and skills clear them |
| ambush | 8 | 8 | 0.5 | 3 | 60 | 0.25 | 0.9 | Hides until close, then lunges; watch the ground and water |
| ranged | 20 | 4 | 0.8 | 14 | 20 | 0.3 | 1.0 | Attacks from range; close the gap between shots |
| caster | 16 | 4 | 0.9 | 12 | 30 | 0.3 | 1.1 | Slow spells with clear wind-ups; side-step, then rush |
| support | 16 | 4 | 0.9 | 8 | 360 | 0.3 | 1.2 | Helps other enemies; kill it first |
| leaper | 14 | 6.5 | 0.6 | 5 | 50 | 0.25 | 0.9 | Leaps in from far away; roll as it lands |

---

### 13.1 Floor 1: Greenhollow Wilds

*Reference only: rebuilds SB2's Virhst Woodlands (its routes and beats, never its names or art).*

**Theme:** Forest, beach and a ruined wall · **Size:** about 400 × 260 m · **Levels:** 1–12 · **Spire colour:** #3f9b4f

**Look:** palette moss green, birch white, sea blue, warm granite; built from birch, mossy granite, driftwood and dark iron; motif: leaves and wolf fangs.

**Dungeon trick:** A broken stair in the Old Wall is the only way up; in the maze the true path always slopes upward.

| Zone | Where (x, y) | Levels | Inside | Notes |
|---|---|---|---|---|
| Spire Gate | point (0.44, 0.90) | Start | Portal home; respawn point | On a rise: the wall and the island are visible from the first step |
| Thicket Meadow | oval (0.30, 0.72), 0.20 × 0.11 | 1–4 | 8 Thicket Boars | Tutorial field: boars charge in straight lines, teaching the roll |
| Shoreline | oval (0.76, 0.80), 0.15 × 0.13 | 1–5 | 6 Shore Crabs | Best first farm: more EXP than boars, two uncommon drops |
| Islets | (0.86, 0.64), (0.88, 0.53), (0.89, 0.43) | — | — | Three stepping islands to Fang Isle |
| Fang Isle | oval (0.885, 0.24), 0.085 × 0.10 | 6–10 | Alpha Fangmaw | Arena ringed by standing stones |
| Wolfrun Woods | oval (0.30, 0.47), 0.24 × 0.14 | 4–9 | 4 Glade Wolf pairs, 3 Ironhide Bears | First place where looping matters |
| Old Wall | line at y 0.28 from x 0.03 to 0.67, gap x 0.31–0.37 | 8+ | 3 Ruin Sentries | The collapsed stair in the gap is the only way up |
| Barrow Maze | box x 0.06–0.48, y 0.04–0.19 | 9–12 | 6 Ruin Sentries, 4 Barrow Knights | Winding halls; dead ends hold chests; the true path slopes upward |
| Bandit King's Hall | box x 0.50–0.68, y 0.04–0.19 | 10–12 | Gorran and 3 Barrow Knights | Beating Gorran opens Floor 2 and a portal home |

**Main route:** Gate (0.44, 0.90) → (0.33, 0.75) → (0.30, 0.52) → stair (0.34, 0.28) → maze entry (0.34, 0.16) → hall (0.50, 0.12).
**Side paths:** Gate → (0.62, 0.94) → (0.90, 0.86) → the three islets → Fang Isle.

**Chests:** wood at (0.40, 0.63) and (0.18, 0.42); iron at (0.10, 0.12).

**Enemies** (respawn 30 s unless the zone says otherwise; minds from 13.0)
| Enemy | Was (SB2) | Rig | Type | Rank | Lv | HP | Hit | EXP | Gild | Attacks | Plays like |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Thicket Boar | Frenzy Boar | quadruped | charger | — | 2 | 50 | 10 | 4 | 1–5 | charge | Charges in straight lines; teaches the roll |
| Shore Crab | Hermit Crab | crab/insect | shell | — | 3 | 65 | 10 | 6 | 1–5 | pinch | Pinch and shell guard; the best first farm |
| Glade Wolf | Wolf | quadruped | pack | — | 5 | 120 | 20 | 10 | 3–5 | lunging bite | Hunts in pairs |
| Ironhide Bear | Bear | quadruped | tank | — | 7 | 200 | 35 | 16 | 5–10 | swipe, slam | Two attacks: swipe and slam |
| Ruin Sentry | Ruin Knight | humanoid | guard | — | 9 | 275 | 25 | 20 | 10–15 | shield slam, sword cut | Raises its shield; punish after it swings |
| Barrow Knight | Ruin Kobold Knight | humanoid | guard | — | 11 | 450 | 40 | 30 | 10–20 | spear thrust, sweep | Spear thrusts; three guard the hall |

| Enemy | Look (model brief) |
|---|---|
| Thicket Boar | Small round boar with a bristly moss-green back and stubby tusks |
| Shore Crab | Sand-coloured crab with a spiral shell on its back and one big claw |
| Glade Wolf | Lean grey wolf with green-tipped fur and amber eyes |
| Ironhide Bear | Brown bear with iron-grey plates of hardened hide on its shoulders and red eyes |
| Ruin Sentry | Walking suit of mossy stone armor with a tower shield and a short sword |
| Barrow Knight | Tall dark-iron knight with a spear, a tattered green cape and a glowing visor slit |

**Mini-boss: Alpha Fangmaw** (rebuilds SB2's Dire Wolf) · Lv 10 · 1,500 HP · hit 25 · 70 EXP · 20–46 Gild · respawn 45 s · quadruped rig
*Look:* Huge white wolf with a scarred muzzle and a necklace of fang-shaped stones
*Moves:* **Leaping Bite**: a leap of 6 m, 0.7 s wind-up · **Howl**: calls two Glade Wolves, once every 30 s

**Boss: Gorran the Bandit King** (rebuilds SB2's Rahjin the Thief King) · Lv 12 · 3,500 HP · hit 60 · 170 EXP · 75–105 Gild · respawn 90 s · humanoid rig · guards: 3 Barrow Knights
*Look:* Hulking bandit in a patched red tunic with a crown of bent nails, a rusted axe and a round shield
*Moves* (the first hits for the boss's hit; later damaging moves 1.25× and 1.5×; half-health changes are part of the fight):
1. **Axe Sweep**: a 140° arc, 0.9 s wind-up
2. **Shield Bash**: 2.5 m, stuns 0.5 s, 0.7 s wind-up
3. **War Cry**: at half health his knights deal +20% and a fourth joins

**Drops** (each contributor rolls every line on their own; 9.3)
| From | Drops |
|---|---|
| Thicket Boar | Bramble Greatsword (C greatsword, Lv 3) 4%, Meadow Vest (C armor, Lv 3) 4%, Boar Tusk 12% |
| Shore Crab | Tidepin Rapier (U rapier, Lv 4) 2%, Shellbreaker Katana (U katana, Lv 4) 2% |
| Glade Wolf | Grassfang Longsword (C longsword, Lv 6) 4%, Wolfhide Coat (C armor, Lv 6) 4%, Wolf Fang 12% |
| Ironhide Bear | Ironpaw Greatsword (C greatsword, Lv 8) 4%, Ursine Katana (U katana, Lv 8) 2%, Boar Tusk 12% |
| Ruin Sentry | Barrow Rapier (U rapier, Lv 10) 2%, Sentry Plate (C armor, Lv 10) 4%, Ruin Shard 10% |
| Barrow Knight | Barrow Longsword (U longsword, Lv 11) 2%, Knight's Mantle (U armor, Lv 11) 2%, Ruin Shard 10% |
| Alpha Fangmaw | Skyfang (R longsword, Lv 10) 3%, Novice Buckler (U shield, Lv 8) 3%, Fangmaw Pelt 2%, Wolf Fang 50%, Protection Scroll 1.5% |
| Gorran the Bandit King | Bandit's Cleaver (U greatsword, Lv 12) 6%, Coat of Dusk (U armor, Lv 12) 6%, Bandit King's Buckler (R shield, Lv 15, +2% health regen, −1% stamina regen) 3%, Silverbrook Katana (R katana, Lv 15) 1%, Kingsplitter (L greatsword, Lv 15, +3% health regen) 0.1%, Bandit King's Seal 25%, Ember Catalyst 2%, Protection Scroll 3% |
| Every enemy on Floor 1 | Greenhollow Relic 0.01% (dormant; Appendix S) |

**Materials:** Boar Tusk, Wolf Fang, Ruin Shard. **Catalyst:** Ember Catalyst = 3 Wolf Fang + 2 Ruin Shard + 1 Bandit King's Seal (Grand Forge, Anvilreach; the boss also drops it at 2%). **Recipe:** Hunter's Charm (Common charm, Lv 10, +5% stamina regen) = 6 Boar Tusk + 2 Wolf Fang (any forge).

**Inscription:** carved at the Old Wall, beside the broken stair (text in 15.4). **Music:** section 20. **Kit:** section 19.

---

### 13.2 Floor 2: Emberleaf Vale

*Reference only: rebuilds SB2's Redveil Grove (its routes and beats, never its names or art).*

**Theme:** Autumn grove under tall cliffs · **Size:** about 420 × 300 m · **Levels:** 12–22 · **Spire colour:** #d2691e

**Look:** palette rust red, gold, deep brown, cream; built from maple and ash wood, red sandstone cliffs, white-flame torches; motif: falling leaves and honeycomb.

**Dungeon trick:** Inside Ember Tower, white-flame torches mark the only way up.

| Zone | Where (x, y) | Levels | Inside | Notes |
|---|---|---|---|---|
| Spire Gate | point (0.50, 0.92) | Start | Portal home | Between two ruined arches |
| Gate Ruins | box x 0.38–0.62, y 0.80–0.95 | 12–14 | 8 Rustleaf Beetles | Fallen columns in red leaves |
| Copper Plains | oval (0.30, 0.66), 0.22 × 0.12 | 13–16 | 4 Bark Ogres, 5 Gliderleafs | Open meadow under the cliffs |
| Old Grove | oval (0.70, 0.60), 0.20 × 0.14 | 14–18 | 4 Thicket Tortoises, 4 Gliderleafs | Huge maples; gliders drop from above |
| Hollow Grotto | oval (0.15, 0.38), 0.11 × 0.10 | 15–18 | 6 Rustleaf Beetles, 2 Bark Ogres, Briarshell | A cave behind a waterfall |
| Pearl Dell | oval (0.85, 0.30), 0.09 × 0.10 | 16–20 | Pearlback Sentinel | A pool ringed by giant shells |
| Ember Tower | box x 0.40–0.60, y 0.10–0.40 | 18–22 | 10 Amber Wasps, 3 Bark Ogres | A maze of floors; white torches mark the way |
| Hive Crown | box x 0.44–0.56, y 0.02–0.10 | 20–22 | Mother Thistle and 2 Amber Wasps | The tower top, walled in honeycomb |

**Main route:** Gate (0.50, 0.92) → ruins (0.50, 0.86) → plains (0.32, 0.66) → grove (0.66, 0.58) → tower base (0.50, 0.40) → up the tower → Hive Crown (0.50, 0.06).
**Side paths:** Plains → Hollow Grotto (0.17, 0.40); grove → Pearl Dell (0.83, 0.32).

**Chests:** wood at (0.30, 0.70) and (0.72, 0.62); iron at (0.15, 0.40) and (0.50, 0.22).

**Enemies** (respawn 30 s unless the zone says otherwise; minds from 13.0)
| Enemy | Rig | Type | Rank | Lv | HP | Hit | EXP | Gild | Attacks | Plays like |
|---|---|---|---|---|---|---|---|---|---|---|
| Rustleaf Beetle | crab/insect | swarm | 0.0 | 12 | 300 | 38 | 18 | 9–21 | bite | Comes in threes |
| Gliderleaf | flyer | flyer | 0.3 | 15 | 430 | 58 | 24 | 13–30 | swoop | Glides down from the trees |
| Thicket Tortoise | quadruped | shell | 0.5 | 17 | 550 | 76 | 30 | 16–37 | snap, shell roll | Shell guard after two hits |
| Bark Ogre | humanoid | tank | 0.75 | 19 | 740 | 107 | 39 | 19–45 | log slam, club sweep | Slow and hits hard |
| Amber Wasp | flyer | flyer | 1.0 | 21 | 1,000 | 151 | 52 | 23–53 | sting dash | Fast; nests in the tower |

| Enemy | Look (model brief) |
|---|---|
| Rustleaf Beetle | Fist-sized beetle with a shell like a rust-red leaf |
| Gliderleaf | Flying-squirrel-like creature with leaf-shaped wing skin |
| Thicket Tortoise | Tortoise with a shell overgrown with red ferns |
| Bark Ogre | Big ogre with bark-like skin, a moss beard and a log club |
| Amber Wasp | Dog-sized wasp with amber glass wings and an orange-striped body |

**Mini-boss: Pearlback Sentinel** (rebuilds SB2's Pearl Guardian) · Lv 20 · 5,000 HP · hit 180 · 180 EXP · 100–150 Gild · respawn 45 s · crab/insect rig · Spawns at one of three points in the dell
*Look:* Giant clam-shelled guardian on four stone legs, a glowing pearl in its open shell
*Moves:* **Pearl Beam**: a straight beam, 1.0 s wind-up · **Shell Quake**: a ring around it, 1.2 s

**Mini-boss: Briarshell** (rebuilds SB2's Redthorn Tortoise) · Lv 20 · 4,000 HP · hit 180 · 145 EXP · 100–150 Gild · respawn 45 s · quadruped rig
*Look:* Huge tortoise whose shell bristles with thorny red briars
*Moves:* **Thorn Spikes**: hits from the front take 10% back · **Roll Charge**: a rolling line, 0.9 s

**Boss: Mother Thistle, the Hive Warden** (rebuilds SB2's Borik the BeeKeeper) · Lv 22 · 7,000 HP · hit 225 · 290 EXP · 200–300 Gild · respawn 90 s · flyer rig · guards: 2 Amber Wasps
*Look:* A giant queen bee draped in thistle-down, honey dripping from her armored body
*Moves* (the first hits for the boss's hit; later damaging moves 1.25× and 1.5×; half-health changes are part of the fight):
1. **Stinger Volley**: five darts in a fan, 0.8 s
2. **Honey Pool**: a pool that slows by 40% for 6 s
3. **Swarm Call**: at half health, 3 Amber Wasps join

**Drops** (each contributor rolls every line on their own; 9.3)
| From | Drops |
|---|---|
| Rustleaf Beetle | Rustleaf Edge (C longsword, Lv 13) 4%, Rustleaf Vest (C armor, Lv 13) 4%, Amber Resin 10% |
| Gliderleaf | Gliderleaf Needle (C rapier, Lv 16) 4%, Leafwing Charm (U charm, Lv 16, +3% stamina regen) 2%, Crescent Technique 2% |
| Thicket Tortoise | Tortoise Plate (C armor, Lv 18) 4%, Shellguard Ward (U shield, Lv 18, +2% health regen) 2%, Bark Chip 10% |
| Bark Ogre | Ogre's Maul (C greatsword, Lv 20) 4%, Barkhide Harness (U armor, Lv 20) 2%, Bark Chip 12%, Duelist Technique 2% |
| Amber Wasp | Waspsting Rapier (U rapier, Lv 22) 2%, Amber Tachi (C katana, Lv 22) 4%, Wasp Stinger 15%, Amber Resin 8%, Fencer Technique 2% |
| Pearlback Sentinel | Pearl Spike (R rapier, Lv 20) 3%, Garnet Guard (U shield, Lv 20, +3% health regen) 3%, Pearl Charm (U charm, Lv 20, +4% health regen) 6%, Protection Scroll 1.5% |
| Briarshell | Briar Greatblade (R greatsword, Lv 20) 3%, Thornhide Coat (U armor, Lv 20) 3%, Protection Scroll 1.5% |
| Mother Thistle, the Hive Warden | Hivecutter Blade (U longsword, Lv 22) 6%, Waxen Mail (U armor, Lv 22) 6%, Honeycomb Aegis (R shield, Lv 25, +3% health regen, −1% stamina regen) 3%, Thistlethorn Rapier (R rapier, Lv 25) 1%, Queenspine (L rapier, Lv 25, +4% stamina regen) 0.1%, Warden's Comb 25%, Amber Catalyst 2%, Protection Scroll 3% |
| Every enemy on Floor 2 | Emberleaf Relic 0.01% (dormant; Appendix S) |

**Materials:** Amber Resin, Bark Chip, Wasp Stinger. **Catalyst:** Amber Catalyst = 4 Amber Resin + 2 Bark Chip + 1 Warden's Comb (Grand Forge, Anvilreach; the boss also drops it at 2%).

**Inscription:** carved at the tower's first landing (text in 15.4). **Music:** section 20. **Kit:** section 19.

---

### 13.3 Floor 3: Frostmantle Reach

*Reference only: rebuilds SB2's Avalanche Expanse (its routes and beats, never its names or art).*

**Theme:** Snowfields and frozen tundra · **Size:** about 480 × 320 m · **Levels:** 20–30 · **Spire colour:** #6fb3d9

**Look:** palette ice blue, snow white, slate, pale gold; built from packed snow, clear ice, blue stone; motif: icicles and crowns.

**Dungeon trick:** Ice bridges over the crevasses crack 3 s after you step on them and reform after 10 s: cross without stopping.

| Zone | Where (x, y) | Levels | Inside | Notes |
|---|---|---|---|---|
| Spire Gate | point (0.10, 0.85) | Start | Portal home | A frosted ring on a windswept rise |
| Drift Fields | oval (0.25, 0.75), 0.20 × 0.14 | 20–23 | 4 Rime Wolf pairs | Deep snow slows you 10% |
| Frozen Lake | oval (0.62, 0.80), 0.16 × 0.12 | 22–25 | 6 Glacier Crabs, Rimehorn | Rimehorn charges across the ice |
| Pinewhite Slope | oval (0.45, 0.55), 0.18 × 0.14 | 22–26 | 3 Snowhide Brutes, 4 Frost Wisps | Snow-heavy pines |
| Stalker's Hollow | oval (0.18, 0.35), 0.10 × 0.10 | 24–27 | Frost Stalker, 3 Frost Wisps | Hidden in a ring of drifts |
| Crevasse Bridges | box x 0.50–0.80, y 0.30–0.45 | 25–28 | 5 Icebound Sentries | Ice bridges crack after 3 s |
| Glacier Keep | box x 0.78–0.95, y 0.12–0.30 | 26–30 | 4 Icebound Sentries, 2 Snowhide Brutes | Blue-stone walls half buried in ice |
| Rime Throne | box x 0.80–0.96, y 0.02–0.12 | 28–30 | Kyrr and 2 Icebound Sentries | Open tundra arena behind the keep |

**Main route:** Gate (0.10, 0.85) → fields (0.25, 0.75) → slope (0.45, 0.55) → bridges (0.62, 0.38) → keep (0.86, 0.22) → throne (0.88, 0.07).
**Side paths:** Fields → Frozen Lake (0.60, 0.80); slope → Stalker's Hollow (0.20, 0.36).

**Chests:** wood at (0.27, 0.78) and (0.47, 0.52); iron at (0.66, 0.38) and (0.88, 0.20).

**Enemies** (respawn 30 s unless the zone says otherwise; minds from 13.0)
| Enemy | Rig | Type | Rank | Lv | HP | Hit | EXP | Gild | Attacks | Plays like |
|---|---|---|---|---|---|---|---|---|---|---|
| Rime Wolf | quadruped | pack | 0.0 | 20 | 800 | 47 | 42 | 14–31 | bite, pack howl | Pairs; the howl speeds up its pack |
| Frost Wisp | flyer | caster | 0.3 | 23 | 1,200 | 71 | 60 | 20–46 | chill bolt | Its bolt slows by 30% for 2 s |
| Glacier Crab | crab/insect | shell | 0.5 | 25 | 1,550 | 93 | 76 | 24–55 | claw crush | Shell guard after two hits |
| Snowhide Brute | humanoid | tank | 0.75 | 27 | 2,150 | 131 | 103 | 29–67 | ground pound, ice club | The pound is a ring; roll out of it |
| Icebound Sentry | humanoid | guard | 1.0 | 29 | 3,000 | 184 | 140 | 34–79 | glaive sweep, shield wall | Blocks the front while its shield is up |

| Enemy | Look (model brief) |
|---|---|
| Rime Wolf | White wolf with frost-crusted fur and icy blue eyes |
| Frost Wisp | Floating blue flame made of snowflakes, with a faint face |
| Glacier Crab | Crab with a shell of clear blue ice and frosted claws |
| Snowhide Brute | Shaggy white brute with an ice-chunk club |
| Icebound Sentry | Knight frozen inside a shell of ice, glaive in hand |

**Mini-boss: Frost Stalker** · Lv 28 · 12,000 HP · hit 220 · 250 EXP · 150–225 Gild · respawn 45 s · quadruped rig
*Look:* Thin white cat that vanishes into snow until 6 m away, with long ice claws
*Moves:* **Pounce**: from hiding, 0.6 s · **Ice Claws**: a three-hit combo

**Mini-boss: Rimehorn** · Lv 28 · 12,000 HP · hit 220 · 250 EXP · 150–225 Gild · respawn 45 s · quadruped rig
*Look:* Massive ram with spiralling ice horns and a frosted fleece
*Moves:* **Ram Charge**: a long line, 1.0 s wind-up · **Crack Stomp**: cracks the lake ice in a ring

**Boss: Kyrr, the Rime Sovereign** (rebuilds SB2's Ra'thae the Ice King) · Lv 30 · 33,000 HP · hit 275 · 500 EXP · 300–450 Gild · respawn 90 s · humanoid rig · guards: 2 Icebound Sentries
*Look:* Tall regal figure in ice armor with a flowing frost cloak, a crown of icicles and a frozen staff
*Moves* (the first hits for the boss's hit; later damaging moves 1.25× and 1.5×; half-health changes are part of the fight):
1. **Ice Spike Line**: spikes burst along a line, 1.0 s
2. **Frost Nova**: a ring that freezes for 1 s unless you roll, 1.2 s
3. **Blizzard**: at half health: fog and −50% stamina regen for 20 s, repeating every 60 s

**Drops** (each contributor rolls every line on their own; 9.3)
| From | Drops |
|---|---|
| Rime Wolf | Rimebite Blade (C longsword, Lv 21) 4%, Frostfur Coat (C armor, Lv 21) 4%, Frost Pelt 12% |
| Frost Wisp | Wisplight Needle (C rapier, Lv 24) 4%, Glimmer Charm (U charm, Lv 24, +4% stamina regen) 2%, Rime Shard 8% |
| Glacier Crab | Glacier Tachi (U katana, Lv 26) 2%, Crabshell Ward (C shield, Lv 26) 4%, Rime Shard 10% |
| Snowhide Brute | Snowhide Maul (C greatsword, Lv 28) 4%, Brute's Hauberk (U armor, Lv 28) 2%, Frost Pelt 10%, Brawler Technique 2% |
| Icebound Sentry | Icebound Edge (U longsword, Lv 30) 2%, Sentinel Plate (C armor, Lv 30) 4%, Rime Shard 12%, Juggernaut Technique 2% |
| Frost Stalker | Stalker's Fang (R katana, Lv 28) 3%, Whiteout Cloak (U armor, Lv 28) 3%, Protection Scroll 1.5% |
| Rimehorn | Rimehorn Greatblade (R greatsword, Lv 28) 3%, Horn Charm (U charm, Lv 28, +5% health regen) 3%, Protection Scroll 1.5% |
| Kyrr, the Rime Sovereign | Sovereign's Edge (U longsword, Lv 30) 6%, Rimeplate Mail (U armor, Lv 30) 6%, Glacier Aegis (R shield, Lv 33, +3% health regen, −1% stamina regen) 3%, Frostsong Katana (R katana, Lv 33) 1%, Winter's Crown (L longsword, Lv 33, +5% health regen, +2% stamina regen) 0.1%, Sovereign's Shard 25%, Rime Catalyst 2%, Protection Scroll 3%, Tome of Rime Lance 0.25% |
| Every enemy on Floor 3 | Frostmantle Relic 0.01% (dormant; Appendix S) |
| Every normal enemy on Floor 3 | Tome of Rime Lance 0.083% (1 in 1,204) |

**Materials:** Frost Pelt, Rime Shard. **Catalyst:** Rime Catalyst = 4 Frost Pelt + 3 Rime Shard + 1 Sovereign's Shard (Grand Forge, Anvilreach; the boss also drops it at 2%).

**Inscription:** carved at the rim of the tundra arena (text in 15.4). **Music:** section 20. **Kit:** section 19.

---

### 13.4 Floor 4: Verdant Deep

*Reference only: rebuilds SB2's Hidden Wilds (its routes and beats, never its names or art).*

**Theme:** Jungle, beach and rotted ruins · **Size:** about 500 × 340 m · **Levels:** 28–40 · **Spire colour:** #1f8a6b

**Look:** palette jungle green, teal, sunlit gold, mossy stone; built from palm and kapok wood, green-stained temple stone, bone; motif: lion manes and sun discs.

**Dungeon trick:** The catacombs are thin winding ledges; big mobs can't follow you onto the narrowest ones.

| Zone | Where (x, y) | Levels | Inside | Notes |
|---|---|---|---|---|
| Spire Gate | point (0.50, 0.93) | Start | Portal home | On the beach |
| Sunbleached Cove | oval (0.50, 0.85), 0.25 × 0.09 | 28–31 | 6 Tide Crocodiles | Palms and shallows |
| Pale Thicket | oval (0.38, 0.66), 0.20 × 0.12 | 29–33 | 5 Vine Stranglers, 3 Canopy Apes | White-barked trees |
| Long Canopy | oval (0.58, 0.48), 0.20 × 0.12 | 31–35 | 4 Canopy Apes, 4 Ruin Cubs | A path under giant leaves |
| Rotted Ruins | box x 0.30–0.70, y 0.26–0.38 | 33–37 | 4 Vine Stranglers, 4 Ruin Cubs | Two ways out: the guardhouse (top left) and the log bridge (top right) |
| Rot Guardhouse | box x 0.08–0.24, y 0.10–0.22 | 34–38 | The Rotgrub | A small ruined fort |
| Winding Catacombs | box x 0.70–0.94, y 0.06–0.22 | 36–40 | 6 Ruin Cubs, 2 Canopy Apes | Thin ledges over a drop |
| Lion's Throne | box x 0.80–0.96, y 0.01–0.06 | 38–40 | Saberjaw and 4 Lion Guards | A sun disc above the throne |

**Main route:** Gate (0.50, 0.93) → cove (0.50, 0.85) → thicket (0.40, 0.66) → canopy (0.56, 0.48) → ruins (0.50, 0.32) → log bridge (0.74, 0.24) → catacombs (0.82, 0.14) → throne (0.88, 0.04).
**Side paths:** Ruins → Rot Guardhouse (0.16, 0.16).

**Chests:** wood at (0.45, 0.86) and (0.38, 0.64); iron at (0.50, 0.30) and (0.17, 0.15).

**Enemies** (respawn 30 s unless the zone says otherwise; minds from 13.0)
| Enemy | Rig | Type | Rank | Lv | HP | Hit | EXP | Gild | Attacks | Plays like |
|---|---|---|---|---|---|---|---|---|---|---|
| Tide Crocodile | quadruped | ambush | 0.0 | 28 | 1,500 | 89 | 71 | 18–42 | snap lunge, tail swipe | Waits in the shallows |
| Vine Strangler | plant/fungus | caster | 0.3 | 31 | 2,150 | 134 | 99 | 26–61 | root grab, thorn whip | Roots you in place for 1 s |
| Canopy Ape | humanoid | leaper | 0.55 | 34 | 2,900 | 189 | 129 | 33–77 | leap smash, fruit throw | Drops from the canopy |
| Ruin Cub | quadruped | pack | 0.8 | 37 | 3,950 | 266 | 172 | 40–92 | pounce, claw flurry | Fast; comes in threes |
| Lion Guard | humanoid | guard | 1.0 | 39 | 5,000 | 350 | 214 | 45–105 | maul, roar | Four guard the throne |

| Enemy | Look (model brief) |
|---|---|
| Tide Crocodile | Teal-scaled crocodile with barnacles on its back |
| Vine Strangler | Walking knot of vines with a flower for a mouth |
| Canopy Ape | Long-armed green-furred ape with a mane of leaves |
| Ruin Cub | Young lion with a stone mane, cracks glowing gold |
| Lion Guard | Stone-maned lion warrior with a curved blade |

**Mini-boss: The Rotgrub** (rebuilds SB2's Rotling) · Lv 37 · 20,000 HP · hit 418 · 400 EXP · 200–300 Gild · respawn 45 s · serpent rig · The rare-crystal farm
*Look:* Giant pale grub covered in mushrooms and glittering blue crystal shards
*Moves:* **Burrow Burst**: erupts under you, 0.9 s · **Spore Spit**: a cloud that hurts over time

**Boss: Saberjaw, the Ruin Lion** (rebuilds SB2's Irath the Lion) · Lv 40 · 45,000 HP · hit 522 · 800 EXP · 400–600 Gild · respawn 90 s · quadruped rig · guards: 4 Lion Guards (join at half health)
*Look:* Huge lion with a stone-plated mane, saber fangs and golden eyes
*Moves* (the first hits for the boss's hit; later damaging moves 1.25× and 1.5×; half-health changes are part of the fight):
1. **Pounce**: a long leap, 1.0 s
2. **Knockback Roar**: a ring, 1.1 s
3. **Rake Combo**: three claws, 0.6 s each

**Drops** (each contributor rolls every line on their own; 9.3)
| From | Drops |
|---|---|
| Tide Crocodile | Tidejaw Blade (C longsword, Lv 29) 4%, Crocscale Vest (C armor, Lv 29) 4%, Croc Scale 12% |
| Vine Strangler | Strangler's Needle (C rapier, Lv 32) 4%, Vinewrap Charm (U charm, Lv 32, +4% health regen) 2%, Jungle Vine 12%, Rot Spore 5% |
| Canopy Ape | Canopy Cleaver (C greatsword, Lv 35) 4%, Ape-hide Harness (U armor, Lv 35) 2%, Tempest Technique 2% |
| Ruin Cub | Cubclaw Katana (U katana, Lv 38) 2%, Ruinstone Ward (C shield, Lv 38) 4%, Jungle Vine 6%, Iai Technique 2% |
| Lion Guard | Pridefang Edge (C longsword, Lv 40) 4%, Lionguard Mail (U armor, Lv 40) 2% |
| The Rotgrub | Grubtooth Rapier (R rapier, Lv 37) 3%, Rotguard Buckler (U shield, Lv 37) 3%, Rare Crystal 10%, Rot Spore 40%, Protection Scroll 1.5% |
| Saberjaw, the Ruin Lion | Saberclaw Katana (U katana, Lv 40) 6%, Pridemane Plate (U armor, Lv 40) 6%, Lionheart Aegis (R shield, Lv 43, +4% health regen, −2% stamina regen) 3%, Throneguard Blade (R longsword, Lv 43) 1%, Sunmane (L greatsword, Lv 43, +6% health regen) 0.1%, Lion's Seal 25%, Verdant Catalyst 2%, Protection Scroll 3% |
| Every enemy on Floor 4 | Verdant Deep Relic 0.01% (dormant; Appendix S) |

**Materials:** Croc Scale, Jungle Vine, Rot Spore. **Catalyst:** Verdant Catalyst = 4 Croc Scale + 3 Jungle Vine + 2 Rot Spore + 1 Lion's Seal (Grand Forge, Anvilreach; the boss also drops it at 2%).

**Inscription:** carved at the door of the Lion's Throne (text in 15.4). **Music:** section 20. **Kit:** section 19.

---

### 13.5 Floor 5: Sunscar Dunes

*Reference only: rebuilds SB2's Desolate Dunes (its routes and beats, never its names or art).*

**Theme:** Desert canyon and oasis · **Size:** about 520 × 360 m · **Levels:** 38–50 · **Spire colour:** #d9a441

**Look:** palette sand gold, canyon red, oasis teal, bleached white; built from layered red sandstone, sun-baked brick, bronze; motif: suns and scorpion tails.

**Dungeon trick:** In the palace, two pressure plates held at once open the throne door; alone, push a statue onto one.

| Zone | Where (x, y) | Levels | Inside | Notes |
|---|---|---|---|---|
| Spire Gate | point (0.15, 0.85) | Start | Portal home | Half buried in sand |
| Dune Ruins | oval (0.25, 0.70), 0.17 × 0.12 | 38–41 | 4 Dune Jackal pairs | Broken columns in the dunes |
| Oasis Valley | oval (0.50, 0.72), 0.16 × 0.12 | 39–43 | 4 Mirage Wisps, 3 Cactus Brutes | Palms and a still pool |
| Stinger's Den | oval (0.78, 0.78), 0.12 × 0.10 | 41–45 | 4 Sand Wyrmlings, Dune Stinger | A pit of bones |
| Hollow Cave | box x 0.40–0.55, y 0.40–0.52 | 42–46 | 5 Sand Wyrmlings, 2 Cactus Brutes | Glowing crystals in the walls |
| Lancer Steppe | oval (0.70, 0.40), 0.18 × 0.12 | 44–48 | 5 Centaur Lancers, 2 Dune Jackal pairs | Tents of the centaur camp |
| Sandcastle Palace | box x 0.55–0.85, y 0.10–0.28 | 46–50 | 6 Centaur Lancers, 4 Mirage Wisps, 3 Cactus Brutes | The best EXP dungeon: respawns every 20 s; two pressure plates |
| Throne of Sand | box x 0.64–0.76, y 0.02–0.09 | 48–50 | Khaztar and 2 Centaur Lancers | Behind the plate door |

**Main route:** Gate (0.15, 0.85) → ruins (0.25, 0.70) → oasis (0.50, 0.72) → cave (0.47, 0.46) → steppe (0.70, 0.40) → palace (0.70, 0.20) → throne (0.70, 0.05).
**Side paths:** Oasis → Stinger's Den (0.78, 0.78).

**Chests:** wood at (0.27, 0.72) and (0.48, 0.70); iron at (0.47, 0.46) and (0.72, 0.38); gold at (0.80, 0.15).

**Enemies** (respawn 30 s unless the zone says otherwise; minds from 13.0)
| Enemy | Rig | Type | Rank | Lv | HP | Hit | EXP | Gild | Attacks | Plays like |
|---|---|---|---|---|---|---|---|---|---|---|
| Dune Jackal | quadruped | pack | 0.0 | 38 | 3,000 | 149 | 129 | 23–55 | bite combo, howl | Pairs |
| Mirage Wisp | flyer | caster | 0.25 | 41 | 3,950 | 209 | 166 | 32–75 | sun bolt, mirror | Makes two fake copies that vanish when hit |
| Sand Wyrmling | serpent | ambush | 0.5 | 44 | 5,200 | 295 | 215 | 41–96 | burrow bite, sand spit | Burrows and bites up from below |
| Cactus Brute | plant/fungus | tank | 0.75 | 46 | 6,850 | 416 | 279 | 50–116 | spine burst, arm slam | Thorns: attackers take 5% of their own hit |
| Centaur Lancer | humanoid | charger | 1.0 | 49 | 9,000 | 586 | 359 | 59–137 | lance charge, spear thrust | Long charges across open ground |

| Enemy | Look (model brief) |
|---|---|
| Dune Jackal | Lean sand-coloured jackal with dark stripes |
| Mirage Wisp | Shimmering heat-haze spirit shaped like a robed figure |
| Sand Wyrmling | Small burrowing sand serpent with a shovel snout |
| Cactus Brute | Hulking cactus creature with spines and a crown of flowers |
| Centaur Lancer | Desert centaur with a long lance, a turban and bronze armor |

**Mini-boss: Dune Stinger** (rebuilds SB2's Sand Scorpion) · Lv 47 · 35,000 HP · hit 699 · 650 EXP · 250–400 Gild · respawn 45 s · crab/insect rig
*Look:* Giant sand-gold scorpion with a glowing poison tail
*Moves:* **Poison Tail**: 3% health a second for 4 s, 0.8 s wind-up · **Pincer Combo**: two snaps · **Burrow**: resurfaces under you

**Boss: Khaztar, the Dune Centurion** (rebuilds SB2's Sa'jun the Centurian Chieftain) · Lv 50 · 80,000 HP · hit 874 · 1,300 EXP · 500–800 Gild · respawn 90 s · humanoid rig · guards: 2 Centaur Lancers
*Look:* Towering centaur chieftain in bronze sun armor, with a great lance and a plumed helm
*Moves* (the first hits for the boss's hit; later damaging moves 1.25× and 1.5×; half-health changes are part of the fight):
1. **Lance Charge**: a long line, 1.1 s
2. **Spear Volley**: an arc of five spears, 0.9 s
3. **Sandstorm**: at half health: fog, and 3 Centaur Lancers join

**Drops** (each contributor rolls every line on their own; 9.3)
| From | Drops |
|---|---|
| Dune Jackal | Jackal's Edge (C longsword, Lv 39) 4%, Dunehide Vest (C armor, Lv 39) 4%, Jackal Hide 12%, Twin Fang Technique 2% |
| Mirage Wisp | Mirage Needle (C rapier, Lv 42) 4%, Heatshimmer Charm (U charm, Lv 42, +5% stamina regen) 2%, Sand Glass 8%, Viper Technique 2% |
| Sand Wyrmling | Wyrmscale Tachi (U katana, Lv 45) 2%, Burrower's Ward (C shield, Lv 45) 4%, Sand Glass 10% |
| Cactus Brute | Spinebreaker Maul (C greatsword, Lv 47) 4%, Thornbark Plate (U armor, Lv 47) 2%, Sand Glass 6%, Pendulum Technique 2% |
| Centaur Lancer | Lancer's Blade (U longsword, Lv 50) 2%, Steppe Harness (C armor, Lv 50) 4% |
| Dune Stinger | Stinger's Needle (R rapier, Lv 47) 3%, Sunscale Buckler (U shield, Lv 47) 3%, Scorpion Barb 40%, Protection Scroll 1.5% |
| Khaztar, the Dune Centurion | Centurion's Cleaver (U greatsword, Lv 50) 6%, Sun-King's Mail (U armor, Lv 50) 6%, Dune Aegis (R shield, Lv 53, +4% health regen, −2% stamina regen) 3%, Sandsong Katana (R katana, Lv 53) 1%, Horizon (L longsword, Lv 53, +5% health regen, +3% stamina regen) 0.1%, Centurion's Seal 25%, Sun Catalyst 2%, Protection Scroll 3%, Tome of Thousand Cuts 0.25% |
| Every enemy on Floor 5 | Sunscar Relic 0.01% (dormant; Appendix S) |
| Every normal enemy on Floor 5 | Tome of Thousand Cuts 0.083% (1 in 1,204) |

**Materials:** Jackal Hide, Sand Glass, Scorpion Barb. **Catalyst:** Sun Catalyst = 4 Jackal Hide + 3 Sand Glass + 2 Scorpion Barb + 1 Centurion's Seal (Grand Forge, Anvilreach; the boss also drops it at 2%).

**Inscription:** carved at a stone beside the oasis (text in 15.4). **Music:** section 20. **Kit:** section 19.

---

### 13.6 Floor 6: Anvilreach
A town with no enemies: section 14.2.

---

### 13.7 Floor 7: Murkcap Mire

*Reference only: rebuilds SB2's Entoloma Gloomlands (its routes and beats, never its names or art).*

**Theme:** Purple mushroom swamp · **Size:** about 520 × 360 m · **Levels:** 48–62 · **Spire colour:** #8a4fbf

**Look:** palette violet, toxic green, black water, glowing cyan; built from mud, giant mushroom flesh, rotted wood; motif: mushroom gills and spores.

**Dungeon trick:** The bog hurts 3% of health a second; only the glowing stones are safe.

| Zone | Where (x, y) | Levels | Inside | Notes |
|---|---|---|---|---|
| Spire Gate | point (0.50, 0.92) | Start | Portal home | On a raised root |
| Spore Flats | oval (0.42, 0.80), 0.20 × 0.10 | 48–51 | 10 Sporelings | Low mushrooms everywhere |
| Glowcap Marsh | oval (0.66, 0.62), 0.20 × 0.12 | 50–54 | 5 Glowcap Moths, 4 Mire Toads | Toxic bog; glowing stones are safe |
| Lurker Pools | oval (0.25, 0.56), 0.15 × 0.12 | 51–55 | 5 Bog Lurkers | Black water |
| Toad Throne Pond | oval (0.12, 0.30), 0.09 × 0.09 | 53–57 | Bog Toad King | A giant lily throne |
| Knight's Rot | box x 0.40–0.65, y 0.28–0.42 | 55–59 | 6 Fungal Knights | An overgrown keep |
| Sporeheart Cavern | box x 0.45–0.75, y 0.08–0.26 | 57–62 | 3 Fungal Knights, 8 Sporelings, 3 Glowcap Moths | Glowing spore light |
| Colossus Hollow | box x 0.55–0.70, y 0.02–0.08 | 60–62 | Sporegut | A round hollow of giant gills |

**Main route:** Gate (0.50, 0.92) → flats (0.45, 0.80) → marsh (0.62, 0.62) → Knight's Rot (0.52, 0.36) → cavern (0.60, 0.18) → hollow (0.62, 0.05).
**Side paths:** Flats → Lurker Pools (0.27, 0.58) → Toad Throne Pond (0.14, 0.32).

**Chests:** iron at (0.27, 0.58), (0.60, 0.36) and (0.62, 0.15); gold at (0.12, 0.34).

**Enemies** (respawn 30 s unless the zone says otherwise; minds from 13.0)
| Enemy | Rig | Type | Rank | Lv | HP | Hit | EXP | Gild | Attacks | Plays like |
|---|---|---|---|---|---|---|---|---|---|---|
| Sporeling | plant/fungus | swarm | 0.0 | 48 | 6,000 | 267 | 241 | 29–67 | headbutt, spore pop | On death it puffs spores that slow 20% for 2 s |
| Glowcap Moth | flyer | flyer | 0.3 | 52 | 8,350 | 403 | 328 | 42–97 | blinding dust, wing slash | Its dust dims your view for 1.5 s |
| Mire Toad | quadruped | ranged | 0.5 | 55 | 10,500 | 530 | 405 | 50–118 | tongue pull, belly flop | Pulls you 4 m toward it |
| Bog Lurker | serpent | ambush | 0.75 | 58 | 13,500 | 747 | 513 | 61–143 | surge, drag | Rises from the water |
| Fungal Knight | humanoid | guard | 1.0 | 61 | 18,000 | 1,052 | 673 | 72–168 | mace sweep, spore shield | Its spore shield blocks the front for 2 s |

| Enemy | Look (model brief) |
|---|---|
| Sporeling | Waddling mushroom child with a purple cap |
| Glowcap Moth | Large moth with glowing violet eye-spots on its wings |
| Mire Toad | Fat swamp toad with mossy warts and a long tongue |
| Bog Lurker | Slimy swamp creature with eyes on stalks |
| Fungal Knight | Armor overgrown with mushrooms, a mace, glowing gills under the helm |

**Mini-boss: Bog Toad King** (rebuilds SB2's Frogazoid) · Lv 59 · 70,000 HP · hit 1256 · 1,050 EXP · 300–500 Gild · respawn 45 s · quadruped rig
*Look:* Gigantic toad with a crown of lily pads and a jewelled belly
*Moves:* **Swallow**: grabs and swallows you; hit 5 times to escape · **Royal Belly Flop**: a big ring, 1.2 s

**Boss: Sporegut, the Toadstool Colossus** (rebuilds SB2's Smashroom the Mushroom Behemoth) · Lv 62 · 150,000 HP · hit 1,570 · 2,100 EXP · 600–1,000 Gild · respawn 90 s · plant/fungus rig · guards: none
*Look:* Colossal walking toadstool with a gaping belly mouth and drifting spore clouds
*Moves* (the first hits for the boss's hit; later damaging moves 1.25× and 1.5×; half-health changes are part of the fight):
1. **Spore Cloud**: zones that hurt over time, 1.0 s
2. **Belly Slam**: a ring, 1.2 s
3. **Endless Split**: at half health he splits off 4 Sporelings every 20 s

**Drops** (each contributor rolls every line on their own; 9.3)
| From | Drops |
|---|---|
| Sporeling | Sporecap Edge (C longsword, Lv 49) 4%, Mosscloth Vest (C armor, Lv 49) 4%, Glowcap 10% |
| Glowcap Moth | Mothwing Needle (C rapier, Lv 53) 4%, Dustveil Charm (U charm, Lv 53, +5% health regen) 2%, Glowcap 12% |
| Mire Toad | Toadtongue Tachi (U katana, Lv 56) 2%, Bogleather Harness (C armor, Lv 56) 4%, Bog Silk 8% |
| Bog Lurker | Lurker's Cleaver (C greatsword, Lv 59) 4%, Mirewall Ward (U shield, Lv 59, +3% health regen) 2%, Bog Silk 12% |
| Fungal Knight | Mycelium Blade (U longsword, Lv 62) 2%, Capplate Mail (U armor, Lv 62) 2%, Glowcap 8% |
| Bog Toad King | Kingtongue Rapier (R rapier, Lv 59) 3%, Crowned Toad Charm (U charm, Lv 59, +6% health regen) 3%, Bog Silk 40%, Protection Scroll 1.5% |
| Sporegut, the Toadstool Colossus | Rotcap Greatblade (U greatsword, Lv 62) 6%, Gillweave Robe (U armor, Lv 62) 6%, Mushroom Aegis (R shield, Lv 65, +5% health regen, −2% stamina regen) 3%, Gloomspore Katana (R katana, Lv 65) 1%, Myceliar (L rapier, Lv 65, +5% stamina regen, +3% health regen) 0.1%, Colossus Spore 25%, Spore Catalyst 2%, Protection Scroll 3% |
| Every enemy on Floor 7 | Murkcap Relic 0.01% (dormant; Appendix S) |

**Materials:** Glowcap, Bog Silk. **Catalyst:** Spore Catalyst = 5 Glowcap + 3 Bog Silk + 1 Colossus Spore (Grand Forge, Anvilreach; the boss also drops it at 2%).

**Inscription:** carved at the mouth of Sporeheart Cavern (text in 15.4). **Music:** section 20. **Kit:** section 19.

---

### 13.8 Floor 8: Bloomcrest Highlands

*Reference only: rebuilds SB2's Blooming Plateau (its routes and beats, never its names or art).*

**Theme:** Flowering highlands · **Size:** about 540 × 380 m · **Levels:** 60–75 · **Spire colour:** #e46aa0

**Look:** palette blossom pink, white, sky blue, fresh green; built from blossom wood, pale limestone, living roots; motif: petals and feathers.

**Dungeon trick:** Wind lifts carry you up between the cliff ledges.

| Zone | Where (x, y) | Levels | Inside | Notes |
|---|---|---|---|---|
| Spire Gate | point (0.12, 0.90) | Start | Portal home | In a ring of blossom trees |
| Petal Meadows | oval (0.28, 0.78), 0.20 × 0.12 | 60–63 | 6 Petal Sprites, 4 Bramble Boars | Petals drifting everywhere |
| Wanderer's Road | oval (0.50, 0.62), 0.20 × 0.10 | 62–66 | 4 Grove Wanderers, 3 Featherless Griffin pairs | A pilgrim road with shrines |
| Golem Terraces | box x 0.62–0.85, y 0.50–0.64 | 64–68 | 4 Briar Golems | Stepped cliffs |
| Wind Lifts | (0.70, 0.45), (0.75, 0.32), (0.80, 0.20) | — | — | Updrafts that lift you to the next ledge |
| Skywing Roost | oval (0.88, 0.12), 0.08 × 0.08 | 68–72 | Skywing Griffin | A nest on the highest cliff |
| Amphitheatre Steps | box x 0.30–0.55, y 0.20–0.38 | 70–75 | 2 Briar Golems, 3 Grove Wanderers, 4 Bramble Boars | Ruined tiers |
| Amphitheatre of Thorns | oval (0.42, 0.10), 0.10 × 0.08 | 72–75 | Old Thornback | The ruined stage |

**Main route:** Gate (0.12, 0.90) → meadows (0.28, 0.78) → road (0.50, 0.62) → steps (0.42, 0.30) → amphitheatre (0.42, 0.10).
**Side paths:** Road → Golem Terraces (0.72, 0.57) → the wind lifts → Skywing Roost (0.88, 0.12).

**Chests:** iron at (0.52, 0.60), (0.72, 0.57) and (0.40, 0.30); gold at (0.86, 0.16).

**Enemies** (respawn 30 s unless the zone says otherwise; minds from 13.0)
| Enemy | Rig | Type | Rank | Lv | HP | Hit | EXP | Gild | Attacks | Plays like |
|---|---|---|---|---|---|---|---|---|---|---|
| Petal Sprite | flyer | flyer | 0.0 | 60 | 12,000 | 415 | 451 | 34–80 | petal dart, blink | Blinks away when hit twice |
| Bramble Boar | quadruped | charger | 0.3 | 64 | 16,500 | 626 | 608 | 50–116 | thorn charge, gore | Long charges |
| Grove Wanderer | humanoid | support | 0.5 | 67 | 20,500 | 824 | 745 | 60–140 | staff strike, mend | Heals nearby mobs 5% every 2 s: kill it first |
| Featherless Griffin | quadruped | pack | 0.75 | 71 | 27,000 | 1,161 | 965 | 73–170 | beak lunge, wing buffet | Young griffins that run in pairs |
| Briar Golem | humanoid | tank | 1.0 | 74 | 35,000 | 1,636 | 1,235 | 86–200 | root slam, boulder throw | Slow; throws boulders at range |

| Enemy | Look (model brief) |
|---|---|
| Petal Sprite | Tiny winged sprite wrapped in pink petals |
| Bramble Boar | Boar with a back of flowering brambles |
| Grove Wanderer | Robed tree-spirit pilgrim with a lantern staff |
| Featherless Griffin | Young griffin with patchy down and no flight feathers yet |
| Briar Golem | Golem of stone and thorny vines with flowers growing from its cracks |

**Mini-boss: Skywing Griffin** (rebuilds SB2's Hippogriff) · Lv 71 · 140,000 HP · hit 1954 · 1,700 EXP · 350–600 Gild · respawn 45 s · flyer rig
*Look:* Majestic white griffin with gold-tipped wings
*Moves:* **Dive Bomb**: from the sky, 1.0 s · **Gust**: knocks you back · **Feather Storm**: a cone of feathers

**Boss: Old Thornback, the Grove Titan** (rebuilds SB2's Formaug the Jungle Giant) · Lv 75 · 300,000 HP · hit 2,442 · 3,400 EXP · 700–1,200 Gild · respawn 90 s · plant/fungus rig · guards: none
*Look:* Giant ancient tree-titan with a thorny back and blossoms in its branches
*Moves* (the first hits for the boss's hit; later damaging moves 1.25× and 1.5×; half-health changes are part of the fight):
1. **Root Eruption**: roots burst along lines, 1.1 s
2. **Tree Throw**: a thrown tree, 1.3 s
3. **Bark Armor**: at half health front hits deal only 20%: hit him from behind

**Drops** (each contributor rolls every line on their own; 9.3)
| From | Drops |
|---|---|
| Petal Sprite | Petalwing Needle (C rapier, Lv 61) 4%, Blossom Charm (U charm, Lv 61, +5% stamina regen) 2%, Bloom Petal 12% |
| Bramble Boar | Brambletusk Maul (C greatsword, Lv 65) 4%, Thornweave Vest (C armor, Lv 65) 4%, Bloom Petal 6% |
| Grove Wanderer | Wanderer's Tachi (U katana, Lv 68) 2%, Pilgrim's Robe (U armor, Lv 68) 2%, Tome of Mending Glow 0.083% |
| Featherless Griffin | Griffinclaw Blade (C longsword, Lv 72) 4%, Plumed Ward (U shield, Lv 72, +3% stamina regen) 2%, Griffin Down 12% |
| Briar Golem | Golemheart Greatblade (U greatsword, Lv 75) 2%, Briarstone Plate (C armor, Lv 75) 4%, Bloom Petal 8% |
| Skywing Griffin | Skywing Rapier (R rapier, Lv 71) 3%, Windcrest Charm (U charm, Lv 71, +6% stamina regen) 3%, Griffin Down 40%, Protection Scroll 1.5%, Tome of Mending Glow 0.25% |
| Old Thornback, the Grove Titan | Titanwood Blade (U longsword, Lv 75) 6%, Barkbound Mail (U armor, Lv 75) 6%, Grovekeeper's Aegis (R shield, Lv 78, +5% health regen, −2% stamina regen) 3%, Thornblossom Katana (R katana, Lv 78) 1%, Elderwood (L greatsword, Lv 78, +6% health regen, +4% stamina regen) 0.1%, Titan's Heartwood 25%, Bloom Catalyst 2%, Protection Scroll 3%, Tome of Verdant Ward 0.25% |
| Every enemy on Floor 8 | Bloomcrest Relic 0.01% (dormant; Appendix S) |
| Every normal enemy on Floor 8 | Tome of Verdant Ward 0.083% (1 in 1,204) |

**Materials:** Bloom Petal, Griffin Down. **Catalyst:** Bloom Catalyst = 5 Bloom Petal + 3 Griffin Down + 1 Titan's Heartwood (Grand Forge, Anvilreach; the boss also drops it at 2%).

**Inscription:** carved at a wayside shrine at the first wind lift (text in 15.4). **Music:** section 20. **Kit:** section 19.

---

### 13.9 Floor 9: Cinderwrath

*Reference only: rebuilds SB2's Va' Rok (its routes and beats, never its names or art).*

**Theme:** Burning ruins, a church and a cathedral · **Size:** about 560 × 400 m · **Levels:** 72–88 · **Spire colour:** #9c2323

**Look:** palette ember red, ash grey, obsidian black, bell bronze; built from black rock, obsidian, scorched stone, bronze; motif: bells and flames.

**Dungeon trick:** Ring the cathedral's three bells in the order of its inscription to open the lair.

| Zone | Where (x, y) | Levels | Inside | Notes |
|---|---|---|---|---|
| Spire Gate | point (0.08, 0.88) | Start | Portal home | A scorched ring on a mountain path |
| Ashpeak Pass | oval (0.20, 0.75), 0.15 × 0.10 | 72–75 | 10 Ash Imps | Falling ash |
| Cinder Slopes | oval (0.38, 0.62), 0.18 × 0.12 | 74–78 | 3 Ember Hound packs, 3 Lava Crawlers | Lava streams cross the slope |
| Hollow Chapel | box x 0.12–0.30, y 0.35–0.48 | 76–80 | 5 Fallen Choristers, the Choir Wraith | A roofless church |
| Howling Summit | oval (0.56, 0.44), 0.12 × 0.10 | 78–82 | Cinder Hound and 4 Ember Hounds | Wind howls through the rocks |
| Ember Abyss | box x 0.65–0.86, y 0.45–0.62 | 80–84 | 6 Lava Crawlers, 6 Ash Imps | Stone bridges over lava |
| Dusk Cathedral | box x 0.55–0.86, y 0.12–0.32 | 82–86 | 6 Bell Gargoyles, 4 Fallen Choristers | Three bells open the lair |
| The Ash Lair | box x 0.62–0.78, y 0.02–0.10 | 84–88 | The Ashen Abbot | An altar of ash |

**Main route:** Gate (0.08, 0.88) → pass (0.20, 0.75) → slopes (0.38, 0.62) → summit (0.56, 0.44) → abyss (0.75, 0.52) → cathedral (0.70, 0.22) → lair (0.70, 0.06).
**Side paths:** Slopes → Hollow Chapel (0.21, 0.42).

**Chests:** iron at (0.22, 0.40), (0.40, 0.60) and (0.75, 0.55); gold at (0.70, 0.20).

**Enemies** (respawn 30 s unless the zone says otherwise; minds from 13.0)
| Enemy | Rig | Type | Rank | Lv | HP | Hit | EXP | Gild | Attacks | Plays like |
|---|---|---|---|---|---|---|---|---|---|---|
| Ash Imp | humanoid | swarm | 0.0 | 72 | 25,000 | 608 | 890 | 40–92 | firebrand poke, blink | Swarms of five |
| Ember Hound | quadruped | pack | 0.3 | 77 | 34,000 | 917 | 1,186 | 57–134 | fire bite, flame dash | Packs of three |
| Lava Crawler | quadruped | tank | 0.5 | 80 | 42,000 | 1,206 | 1,448 | 69–162 | shell slam, burning trail | Leaves a trail of fire |
| Fallen Chorister | flyer | ranged | 0.75 | 83 | 54,000 | 1,700 | 1,842 | 84–196 | wailing note, dirge bolt | Its note is an expanding ring |
| Bell Gargoyle | flyer | flyer | 1.0 | 87 | 70,000 | 2,395 | 2,354 | 99–231 | perch dive, stone wing sweep | Dives from the cathedral's ledges |

| Enemy | Look (model brief) |
|---|---|
| Ash Imp | Small ash-grey imp with ember eyes and a burning stick |
| Ember Hound | Hound with cracked obsidian skin glowing with lava |
| Lava Crawler | Turtle-like crawler with a molten shell |
| Fallen Chorister | Hovering hooded wraith in tattered choir robes, mouth open in song |
| Bell Gargoyle | Stone gargoyle with a small bronze bell hanging from its neck |

**Mini-boss: Cinder Hound** · Lv 84 · 280,000 HP · hit 2859 · 2,900 EXP · 400–700 Gild · respawn 45 s · quadruped rig
*Look:* Massive three-eyed hound wreathed in fire
*Moves:* **Fire Breath**: a cone, 1.0 s · **Lava Leap**: leaves a burning crater

**Mini-boss: The Choir Wraith** · Lv 84 · 280,000 HP · hit 2859 · 2,900 EXP · 400–700 Gild · respawn 45 s · flyer rig
*Look:* Tall wraith with many faces in its robe and a conductor's baton
*Moves:* **Silencing Scream**: blocks your skills for 2 s, 1.2 s wind-up · **Spectral Chorus**: slow orbs that chase you

**Boss: The Ashen Abbot** (rebuilds SB2's the Lair of Doom boss) · Lv 88 · 600,000 HP · hit 3,574 · 5,800 EXP · 800–1,400 Gild · respawn 90 s · humanoid rig · guards: none until half health
*Look:* Giant robed abbot of ash and cinders, swinging a censer of fire, a cracked halo above him
*Moves* (the first hits for the boss's hit; later damaging moves 1.25× and 1.5×; half-health changes are part of the fight):
1. **Tolling Ring**: an expanding ring: roll through it, 1.0 s
2. **Cinder Rain**: burning zones, 1.2 s
3. **Choir Summons**: at half health, 4 Fallen Choristers join

**Drops** (each contributor rolls every line on their own; 9.3)
| From | Drops |
|---|---|
| Ash Imp | Imp's Brand (C longsword, Lv 73) 4%, Ashcloth Vest (C armor, Lv 73) 4%, Cinder Ash 12% |
| Ember Hound | Houndfire Tachi (C katana, Lv 78) 4%, Scorchhide Harness (U armor, Lv 78) 2%, Cinder Ash 8% |
| Lava Crawler | Magmashell Ward (C shield, Lv 81) 4%, Crawler's Cleaver (U greatsword, Lv 81) 2%, Cinder Ash 10% |
| Fallen Chorister | Choirbone Needle (U rapier, Lv 84) 2%, Requiem Charm (C charm, Lv 84, +5% health regen) 4%, Wraith Cloth 12% |
| Bell Gargoyle | Gargoyle's Edge (U longsword, Lv 88) 2%, Bellstone Plate (C armor, Lv 88) 4%, Bell Bronze 12% |
| Cinder Hound | Hellhound Katana (R katana, Lv 84) 3%, Ember Collar Charm (U charm, Lv 84, +7% health regen) 3%, Cinder Ash 40%, Protection Scroll 1.5% |
| The Choir Wraith | Choirmaster's Rapier (R rapier, Lv 84) 3%, Shroud of Hymns (U armor, Lv 84) 3%, Wraith Cloth 40%, Protection Scroll 1.5% |
| The Ashen Abbot | Censerblade (U longsword, Lv 88) 6%, Cinderplate Mail (U armor, Lv 88) 6%, Cathedral Aegis (R shield, Lv 91, +6% health regen, −3% stamina regen) 3%, Vespers Greatblade (R greatsword, Lv 91) 1%, Last Rites (L katana, Lv 91, +6% health regen, +4% stamina regen) 0.1%, Abbot's Ember 25%, Cinder Catalyst 2%, Protection Scroll 3% |
| Every enemy on Floor 9 | Cinderwrath Relic 0.01% (dormant; Appendix S) |

**Materials:** Cinder Ash, Bell Bronze, Wraith Cloth. **Catalyst:** Cinder Catalyst = 5 Cinder Ash + 3 Bell Bronze + 3 Wraith Cloth + 1 Abbot's Ember (Grand Forge, Anvilreach; the boss also drops it at 2%).

**Inscription:** carved at the cathedral doors (text in 15.4). **Music:** section 20. **Kit:** section 19.

---

### 13.10 Floor 10: Duskveil Citadel

*Reference only: rebuilds SB2's Transylvania (its routes and beats, never its names or art).*

**Theme:** Gothic citadel · **Size:** about 480 × 480 m · **Levels:** 85–100 · **Spire colour:** #4a4f6a

**Look:** palette dusk blue, slate, candle gold, grave green; built from dark blue-grey stone, black iron, old wax; motif: lamps and bells.

**Dungeon trick:** The longest walk to any boss: follow the lamps that stay lit up the Long Stair.

| Zone | Where (x, y) | Levels | Inside | Notes |
|---|---|---|---|---|
| Spire Gate | point (0.50, 0.95) | Start | Portal home | Before the graveyard gate |
| Grave Gardens | oval (0.50, 0.84), 0.25 × 0.08 | 85–88 | 6 Crypt Bat swarms, 3 Bell Ringers | Headstones and iron fences |
| Outer Bailey | box x 0.20–0.80, y 0.64–0.74 | 86–90 | 6 Dusk Knights | Walls, towers and a portcullis |
| Lamplit Halls | box x 0.12–0.45, y 0.36–0.58 | 88–92 | 5 Lamplighter Wraiths, 3 Dusk Knights | Columns, chandeliers and standing lamps |
| Bell Tower | box x 0.55–0.88, y 0.36–0.58 | 90–94 | 4 Bell Ringers, 4 Crypt Bat swarms | Ropes and bells |
| The Long Stair | box x 0.35–0.65, y 0.12–0.32 | 94–98 | 4 Dusk Knights, 4 Lamplighter Wraiths, 2 Undying Servants | A spiral; follow the lamps that stay lit |
| Hall of the Bellwarden | box x 0.40–0.60, y 0.02–0.10 | 98–100 | The Bellwarden and 4 Undying Servants | A giant bell hangs above |

**Main route:** Gate (0.50, 0.95) → gardens (0.50, 0.84) → bailey (0.50, 0.69) → halls (0.30, 0.47) → bell tower (0.72, 0.47) → Long Stair (0.50, 0.22) → hall (0.50, 0.06).
**Side paths:** None: the citadel is one long climb.

**Chests:** iron at (0.30, 0.66), (0.28, 0.45) and (0.72, 0.45); gold at (0.50, 0.20).

**Enemies** (respawn 30 s unless the zone says otherwise; minds from 13.0)
| Enemy | Rig | Type | Rank | Lv | HP | Hit | EXP | Gild | Attacks | Plays like |
|---|---|---|---|---|---|---|---|---|---|---|
| Crypt Bat | flyer | swarm | 0.0 | 85 | 50,000 | 833 | 1,693 | 32–76 | screech dive | Swarms of six |
| Bell Ringer | humanoid | support | 0.3 | 89 | 68,000 | 1,258 | 2,271 | 47–110 | hook swing, alarm bell | Its bell calls every mob within 20 m: kill it first |
| Lamplighter Wraith | flyer | caster | 0.5 | 92 | 83,500 | 1,654 | 2,761 | 57–132 | soul lantern bolt, snuff | Snuffs nearby lamps, halving how far you can see |
| Dusk Knight | humanoid | guard | 0.75 | 96 | 108,000 | 2,331 | 3,526 | 69–161 | greatsword cleave, shield charge | Heavy and patient |
| Undying Servant | humanoid | guard | 1.0 | 99 | 140,000 | 3,284 | 4,528 | 81–189 | chain whip, rise again | Rises once more at 20% health; four guard the boss |

| Enemy | Look (model brief) |
|---|---|
| Crypt Bat | Swarm of dark bats with glowing blue eyes |
| Bell Ringer | Hunched ghoul in a bell-ringer's hood with a hand bell and a hook |
| Lamplighter Wraith | Thin wraith with a long snuffer pole and a soul lantern |
| Dusk Knight | Black-armored knight with a dusk-blue cape and a greatsword |
| Undying Servant | Chained undead servant in tattered livery, chains as weapons |

**Boss: The Bellwarden** (rebuilds SB2's Grim the Overseer) · Lv 100 · 1,175,000 HP · hit 4,902 · 10,320 EXP · 300–1,500 Gild · respawn 90 s · humanoid rig · guards: 4 Undying Servants
*Look:* Huge armored jailer with a giant bell for a helm and chains for arms
*Moves* (the first hits for the boss's hit; later damaging moves 1.25× and 1.5×; half-health changes are part of the fight):
1. **Chain Sweep**: a wide sweep, 1.0 s
2. **Bell Drop**: a huge circle telegraph, 1.6 s
3. **Darkness**: at half health only the lamps light the hall: fight beside them
4. **Final Toll**: at 10% health a ring across the whole hall: roll through it

**Drops** (each contributor rolls every line on their own; 9.3)
| From | Drops |
|---|---|
| Crypt Bat | Batwing Needle (C rapier, Lv 86) 4%, Nightcloth Vest (C armor, Lv 86) 4%, Grave Wax 8% |
| Bell Ringer | Hookbell Blade (C longsword, Lv 90) 4%, Belfry Charm (U charm, Lv 90, +6% stamina regen) 2%, Dusk Iron 8% |
| Lamplighter Wraith | Lanternlight Tachi (U katana, Lv 93) 2%, Wraithweave Robe (U armor, Lv 93) 2%, Grave Wax 12% |
| Dusk Knight | Duskguard Greatblade (C greatsword, Lv 97) 4%, Duskforged Plate (U armor, Lv 97) 2%, Dusk Iron 12% |
| Undying Servant | Evensong (L longsword, Lv 100, +8% health regen, +5% stamina regen) 0.025%, Chainwarden Blade (U longsword, Lv 100) 2%, Undying Ward (U shield, Lv 100, +4% health regen) 2%, Dusk Iron 10% |
| The Bellwarden | Wardenchain Blade (U longsword, Lv 100) 6%, Bellwarden's Plate (U armor, Lv 100) 6%, Citadel Aegis (R shield, Lv 100, +6% health regen, −3% stamina regen) 3%, Nightfall Katana (R katana, Lv 100) 1%, Evensong (L longsword, Lv 100, +8% health regen, +5% stamina regen) 0.1%, Warden's Bell-shard 25%, Dusk Catalyst 2%, Protection Scroll 3% |
| Every enemy on Floor 10 | Duskveil Relic 0.01% (dormant; Appendix S) |

**Materials:** Dusk Iron, Grave Wax. **Catalyst:** Dusk Catalyst = 5 Dusk Iron + 4 Grave Wax + 1 Warden's Bell-shard (Grand Forge, Anvilreach; the boss also drops it at 2%).

**Inscription:** carved at the foot of the Long Stair (text in 15.4). **Music:** section 20. **Kit:** section 19.

---

## 14. The towns

### 14.1 Lanternfall (the first town)
About 120 × 90 m, laid out as districts (north at top):
```
| Market Row (Novice Outfitter, Journeyman Armory)   | Hill Road (Veteran Arsenal)   |
| Forge District   | Spire Gate Plaza                | Training Yard                 |
| Forge District   | Spire Gate Plaza                | Ashring Arena                 |
| Lantern Alley    | Lantern Inn                     | Ashring Arena                 |
```
- **Spire Gate Plaza:** teleport to any unlocked floor; respawn point.
- **Market Row:** Novice Outfitter (Lv 1–12) and Journeyman Armory (Lv 12–22).
- **Hill Road:** Veteran Arsenal (Lv 35–45).
- **Forge District:** the walk-in forge (10.6).
- **Training Yard:** dummies that show live damage per second.
- **Ashring Arena:** free-for-all PvP, duels and a trading floor (opens in P9; until then the gate shows "Opens soon").
- **Lantern Alley:** Glint's hidden crystal stall.
- **Lantern Inn (new):** stash and party board.

### 14.2 Anvilreach (Floor 6, the second town)
About 160 × 120 m, a stone forge-city built into the Spire's side, chimneys everywhere (north at top):
```
| Weapon Hall       | Grand Forge and Crystal Crucible     | Armor Hall    |
| Spire Gate Plaza  | Duel Ring around the statue          | Anvil Inn     |
| Chimney Row       | Undercroft stairs, under the statue  | Lookout       |
```
- **Weapon Hall** and **Armor Hall:** Lv 50–65 shop gear (section 16).
- **Grand Forge:** upgrades like Lanternfall's forge, plus the **Crystal Crucible** for fusion and the catalyst bench (10.4, 10.5).
- **Duel Ring:** stone seats around a giant statue of the first climber holding the Bound Blade; duels open in Phase 9.
- **The Undercroft:** stairs behind the statue lead down to carvings that tell the whole tale, and to the **Echo Hall**, where you refight any boss you've beaten; echoes drop only materials and catalysts (no gear, relics or skills).
- **Anvil Inn:** the same stash as Lantern Inn.
- **Lookout:** a balcony with a view down the Spire to Lanternfall.
- No mobs, no mythic.

---

## 15. People and words

### 15.1 The cast
Eighteen people, each with their own model. Shopkeepers react to the gear tier the player wears. A person speaks the first line on the first visit, then the others in turn.
| Name | Role | Town | Where | Does | Look (model brief) |
|---|---|---|---|---|---|
| Brannoc Ashby | Forge master | Lanternfall | Forge District | Upgrades gear and explains the odds | Broad, soot-streaked smith with a braided grey beard and a leather apron |
| Wren | Apprentice | Lanternfall | Forge District | Dismantles gear into crystals | Wiry young apprentice with goggles and burn-marked gloves |
| Mabel and Pip Coyle | Shopkeepers | Lanternfall | Novice Outfitter | Starter weapons and armor, Lv 1–12 | Cheerful round shopkeeper in a flour-dusted apron, and her lanky son who never stops sweeping |
| Hesketh | Armorer | Lanternfall | Journeyman Armory | Lv 12–22 gear and shields | Gruff one-eyed armorer with a chainmail scarf |
| Dame Ilsabet | Veteran trader | Lanternfall | Veteran Arsenal | Lv 35–45 gear | Elegant retired knight with silver hair and a cane |
| Glint | Crystal trader | Lanternfall | Lantern Alley | Sells common crystals | Hooded figure with crystal earrings and quick hands |
| Gatewarden Oro | Keeper of the Spire Gate | Lanternfall | Spire Gate Plaza | Teleports to unlocked floors; tells the tale; riddles | Ancient keeper in a long robe stitched with floor numbers, a lantern on top of his staff |
| Captain Rusk | Trainer | Lanternfall | Training Yard | The tutorial and the damage dummies | Scarred veteran with a wooden practice sword |
| Herald Vash | Arena herald | Lanternfall | Ashring Arena | Duels and the trading floor | Flamboyant herald with a feathered hat and a brass horn |
| Tamsin | Innkeeper | Lanternfall | Lantern Inn | Stash and party board | Warm innkeeper with rolled sleeves and a ring of keys |
| Forgemother Hale | Grand forge master | Anvilreach | Grand Forge | Upgrades gear | Tall forgemistress with copper forearm guards and a hammer on her back |
| Ossian | Crucible keeper | Anvilreach | Crystal Crucible | Fusion and catalysts | Quiet alchemist with crystal-lensed spectacles |
| Kade | Weaponsmith | Anvilreach | Weapon Hall | Lv 50–65 weapons | Young weaponsmith with rolled sleeves in front of a wall of blades |
| Marrow | Armorer | Anvilreach | Armor Hall | Lv 50–65 armor, shields and charms | Massive armorer with a shaved head and tattoos of shields |
| Duelmaster Sera | Duel master | Anvilreach | Duel Ring | Duels (Phase 9) | Lean duelist with twin longswords at her hips |
| The Keeper Below | Keeper of the Echo Hall | Anvilreach | Undercroft | Opens boss echoes | Masked figure in grey with a voice like an echo |
| Brom | Innkeeper | Anvilreach | Anvil Inn | Stash | Burly innkeeper with a forge burn on his cheek |
| Gatewarden Ilya | Keeper of the Spire Gate | Anvilreach | Spire Gate Plaza | Teleports to unlocked floors | Young keeper, Oro's student, eager to help |

### 15.2 What they say
Lines in brackets are conditions, not speech.

**Brannoc Ashby** (Lanternfall, Forge District)
- "Steel remembers every strike. Bring me a crystal that matches the blade."
- "The first touch of the hammer never fails. After that, the odds get honest."
- "A scroll saves your blade from a bad strike. Lose the strike, lose the scroll. Win it, keep it."
- "Some steel only listens at midnight."
- (seeing +10 or more) "Now that is a blade that has been argued with."

**Wren** (Lanternfall, Forge District)
- "Scrap it? I'll find the crystal inside."
- "Every piece gives one crystal, the same colour as the piece. Rules of the forge."
- "Cheap swords from the Outfitter make cheap crystals. Brannoc pretends he didn't teach me that."
- "Careful, that one's still warm."

**Mabel and Pip Coyle** (Lanternfall, Novice Outfitter)
- "First blade's on the wall, love. Mind the boars."
- "Swords for every hand: long, great, curved or thin. Pick what feels like yours."
- (Pip) "Two longswords at once? Mum says that's how you lose a thumb. I say it looks brilliant."
- (seeing Rare or better) "Oh, you've outgrown my wall. Come back and tell us stories."

**Hesketh** (Lanternfall, Journeyman Armory)
- "Floor 2 bites. Buy the coat."
- "Armor won't stop a hit. It just gives you more to lose before you drop."
- "A buckler with a bit of regen on it? That's how you outlast a wasp nest."
- (seeing Rare or better) "Hm. Somebody's been farming. Good."

**Dame Ilsabet** (Lanternfall, Veteran Arsenal)
- "Come back when the ice king knows your name."
- "Shop steel is honest steel. The great blades you'll have to take from someone who won't give them up."
- "One in a thousand, they say, for a legendary. I say one in a thousand kills you didn't give up on."
- (seeing a Legendary) "Now there is a story. Sit down and tell it properly."

**Glint** (Lanternfall, Lantern Alley)
- "Crystals, cheap. Don't ask where from."
- "Grey ones only. The colourful ones? Go break things."
- "Sixty a crystal. Seventy if you keep staring."

**Gatewarden Oro** (Lanternfall, Spire Gate Plaza)
- "The Spire opens one floor for every king that falls."
- "Step into the ring and think of where you've been. It remembers."
- "You know the tale. Only one blade, only one bearer. The rest of us climb with what we find."
- (after each boss) [that floor's riddle, from 15.4]

**Captain Rusk** (Lanternfall, Training Yard)
- "Don't trade blows with a bear. Walk circles round it."
- "Watch the wind-up. Everything that wants to hurt you tells you first."
- "Hit the dummy. Numbers don't lie. Neither do I."

**Herald Vash** (Lanternfall, Ashring Arena)
- "Steel or silver, the Ring takes both."
- "Duels at the bell! Bow first, no excuses after."
- (before Phase 9) "The Ring opens soon. Practise on the dummies, champion."

**Tamsin** (Lanternfall, Lantern Inn)
- "Leave your spares. I've seen worse hoards."
- "Party board's by the hearth. Pin your name and someone'll find you."
- "Long climb? Sit. Nobody's chasing you in here."

**Forgemother Hale** (Anvilreach, Grand Forge)
- "The Grand Forge doesn't do small talk. Show me the crystals."
- "Five rares and a catalyst make a legendary crystal. Five. And. A catalyst."
- "Mythic crystals? Never heard of them. (she smiles)"

**Ossian** (Anvilreach, Crystal Crucible)
- "Five greys become a green. Five greens become a blue. The crucible is patient."
- "Catalysts come from the floors: their beasts and their kings. Bring the pieces, I'll do the binding."

**Kade** (Anvilreach, Weapon Hall)
- "Anvilborn steel, fresh off the line. Fifty and up only."
- "If it's not swinging fast enough for you, it's your arms, not my blades."

**Marrow** (Anvilreach, Armor Hall)
- "More plate, more health, more time to fix your mistakes."
- "Charms on the left wall. Little things that keep you breathing."

**Duelmaster Sera** (Anvilreach, Duel Ring)
- "The Ring here is for the bold. Bow first, then try not to fall."
- "That statue? The first climber. The same blade the Creator carries now."

**The Keeper Below** (Anvilreach, Undercroft)
- "Down here the kings fight again. Their echoes drop only what the floors leave behind: materials and catalysts."
- "Read the walls. The tale is older than the town."

**Brom** (Anvilreach, Anvil Inn)
- "Same stash as Tamsin's. Don't ask how."
- "Eat, sleep, upgrade. In that order."

**Gatewarden Ilya** (Anvilreach, Spire Gate Plaza)
- "Master Oro says hello. Well, he says 'climb'. Same thing."

### 15.3 The training yard (Captain Rusk's tutorial)
1. "Move with the stick, or W A S D. Walk to the first dummy."
2. "Tap Attack, or click, to swing. Keep going for a four-hit combo."
3. "Hold Block, or right click. It takes most of a hit, not all of it."
4. "Roll through the swinging log with the Roll button, or F. Nothing hits you mid-roll."
5. "Sprint with Shift, or push the stick to its edge. Watch your stamina."
6. "Run out of stamina and you're winded: no blocks, rolls or skills. Back off and breathe."
7. "This dummy boar chases where you *were*. Walk circles round it and its charge misses."
8. "That's it. The Spire Gate is in the plaza. Floor 1 is open."

### 15.4 Inscriptions and riddles
Each floor has one inscription carved where the table says (a hint to its mythic rite), and Gatewarden Oro gives its riddle after the floor's boss falls.
| Floor | Name | Inscription carved at | Inscription | Oro's riddle (after the boss falls) |
|---|---|---|---|---|
| 1 | Greenhollow Wilds | the Old Wall, beside the broken stair | "Where the fang sleeps, the green wakes at first light." | "A king with no crown sits where the wall runs out. Did you see the stones on the water? Something green sleeps there till the sun stands up." |
| 2 | Emberleaf Vale | the tower's first landing | "The hive keeps the highest flame. Bring her daughters' stings when the sun goes down." | "Torches the colour of milk lead home. One burns above them all." |
| 3 | Frostmantle Reach | the rim of the tundra arena | "Only the storm's last breath can free the frost." | "When the white wind blinds you, the king is weakest. Strike last, and keep something cold in your pack." |
| 4 | Verdant Deep | the door of the Lion's Throne | "The pride stands together. Strike the king while all four still stand." | "A king who falls before his guards is only half a king." |
| 5 | Sunscar Dunes | a stone beside the oasis | "Walk the burning path at the sun's height. The one who runs stays a mirage." | "From the den of the stinger to the water's edge, under the highest sun. Don't tumble." |
| 7 | Murkcap Mire | the mouth of Sporeheart Cavern | "The giant breaks into children. Breathe what he breathes and do not flinch." | "When the big one splits, stand in his breath. Ten heartbeats. Count them." |
| 8 | Bloomcrest Highlands | a wayside shrine at the first wind lift | "At first light the wind climbs highest. Give the griffins back what the sky dropped." | "The highest wind at dawn ends at a nest. Drop the sleeping thing inside." |
| 9 | Cinderwrath | the cathedral doors | "Ring them as the dead do: from the last to the first." | "Three bells. The living ring them forward. The dead ring them back." |
| 10 | Duskveil Citadel | the foot of the Long Stair | "Midnight walks the stair with a lamp in hand. Let no light die behind you." | "At the dead of night, carry the sleeping light up the long stair. If one lamp goes out, it wakes for nothing." |

### 15.5 Messages
| When | Text |
|---|---|
| Legendary drop (everyone sees) | "{player} found {item}!" |
| Mythic awakened (everyone sees) | "{player} awakened {mythic}!" |
| Floor unlocked | "Floor {n} is open: {floor}." |
| Level up | "Level {n}!" |
| Skill learned | "You learned {skill}." |
| Upgrade success | "{item} is now +{n}." |
| Upgrade fail | "The upgrade failed. {item} dropped to +{n}." |
| Saved by a scroll | "Your Protection Scroll saved {item}." |
| Boss timer | "{boss} returns in {s} s." |
| Legendary counter | "Kills since your last legendary here: {n}." |
| Defeat | "You were defeated. Back at the Spire Gate." |
| Party invite | "{player} invited you to a party." |
| Trade request | "{player} wants to trade." |
| Trade done | "Trade complete." |
| Can't trade | "{item} can't be traded." |
| Admin broadcast | "From the Creator: {text}" |
| Maintenance | "The Spire closes for upkeep in {m} minutes." |

### 15.6 Item text
Every item gets a one-line description in the game's voice, written from its model brief in Appendix I: what it looks like and where it's from; Rare and above add a hint of story. No numbers in the text (the tooltip shows them). Legendaries and mythics get two lines.

---

## 16. Shops and the economy
### 16.1 Gild
- **Gild** is the only currency: from kills (each enemy's range in section 13), chests (section 11) and selling. No cap (SB2). Every contributor gets their own Gild roll from a kill, like loot (SB2: currency isn't shared).
- Gild is never sold for money, and nothing random is ever sold for money.
- Gild buys shop gear and Glint's crystals, and changes hands in trades (Phase 9).

### 16.2 The price ladder (SB2's prices)
Anchors: Lv 1 = 100, Lv 5 = 255, Lv 9 = 450, Lv 21 = 2,750, Lv 36 = 9,000, Lv 43 = 18,000. Between anchors interpolate on a log scale; above Lv 43, ×1.13 a level up to Lv 65 (the last shop level); above Lv 65 it stays at Lv 65's price (used only for selling). Round to 5 below 1,000, else to 50. Weapons, armor, shields and charms of one level cost the same. One exception: the Iron Buckler costs 400 (SB2's).
| Level | 1 | 5 | 8 | 9 | 12 | 15 | 18 | 21 | 36 | 43 | 50 | 55 | 60 | 65 | 75 | 88 | 100 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Price | 100 | 255 | 390 | 450 | 710 | 1,100 | 1,750 | 2,750 | 9,000 | 18,000 | 42,350 | 78,000 | 143,750 | 264,850 | 264,850 | 264,850 | 264,850 |

### 16.3 Shops
Shop gear is always Common; better tiers only drop (SB2). Stock never runs out.

**Novice Outfitter** (Lanternfall; Mabel and Pip Coyle)
| Item | Kind | Lv | Damage / defense | Crit | Perk | Price |
|---|---|---|---|---|---|---|
| Iron Longsword | longsword | 1 | 6 dmg | 12% | — | 100 |
| Iron Greatsword | greatsword | 1 | 10 dmg | 18% | — | 100 |
| Iron Katana | katana | 1 | 7 dmg | 15% | — | 100 |
| Iron Rapier | rapier | 1 | 5 dmg | 11% | — | 100 |
| Bronze Longsword | longsword | 5 | 11 dmg | 12% | — | 255 |
| Bronze Greatsword | greatsword | 5 | 17 dmg | 18% | — | 255 |
| Bronze Katana | katana | 5 | 12 dmg | 15% | — | 255 |
| Bronze Rapier | rapier | 5 | 9 dmg | 11% | — | 255 |
| Steel Longsword | longsword | 9 | 23 dmg | 12% | — | 450 |
| Steel Greatsword | greatsword | 9 | 35 dmg | 18% | — | 450 |
| Steel Katana | katana | 9 | 24 dmg | 15% | — | 450 |
| Steel Rapier | rapier | 9 | 19 dmg | 11% | — | 450 |
| Iron Armor | armor | 1 | 11 def | — | — | 100 |
| Bronze Armor | armor | 5 | 28 def | — | — | 255 |
| Steel Armor | armor | 9 | 67 def | — | — | 450 |
| Iron Buckler | shield | 8 | 33 def | — | — | 400 |

**Journeyman Armory** (Lanternfall; Hesketh)
| Item | Kind | Lv | Damage / defense | Crit | Perk | Price |
|---|---|---|---|---|---|---|
| Ashen Longsword | longsword | 12 | 36 dmg | 12% | — | 710 |
| Ashen Greatsword | greatsword | 12 | 55 dmg | 18% | — | 710 |
| Ashen Katana | katana | 12 | 38 dmg | 15% | — | 710 |
| Ashen Rapier | rapier | 12 | 29 dmg | 11% | — | 710 |
| Silver Longsword | longsword | 15 | 53 dmg | 12% | — | 1,100 |
| Silver Greatsword | greatsword | 15 | 81 dmg | 18% | — | 1,100 |
| Silver Katana | katana | 15 | 56 dmg | 15% | — | 1,100 |
| Silver Rapier | rapier | 15 | 43 dmg | 11% | — | 1,100 |
| Cobalt Longsword | longsword | 18 | 73 dmg | 12% | — | 1,750 |
| Cobalt Greatsword | greatsword | 18 | 113 dmg | 18% | — | 1,750 |
| Cobalt Katana | katana | 18 | 78 dmg | 15% | — | 1,750 |
| Cobalt Rapier | rapier | 18 | 60 dmg | 11% | — | 1,750 |
| Blacksteel Longsword | longsword | 21 | 98 dmg | 12% | — | 2,750 |
| Blacksteel Greatsword | greatsword | 21 | 150 dmg | 18% | — | 2,750 |
| Blacksteel Katana | katana | 21 | 103 dmg | 15% | — | 2,750 |
| Blacksteel Rapier | rapier | 21 | 80 dmg | 11% | — | 2,750 |
| Ashen Armor | armor | 12 | 111 def | — | — | 710 |
| Silver Armor | armor | 15 | 168 def | — | — | 1,100 |
| Cobalt Armor | armor | 18 | 237 def | — | — | 1,750 |
| Blacksteel Armor | armor | 21 | 319 def | — | — | 2,750 |
| Silver Shield | shield | 15 | 101 def | — | — | 1,100 |
| Blacksteel Shield | shield | 21 | 191 def | — | — | 2,750 |

**Veteran Arsenal** (Lanternfall; Dame Ilsabet)
| Item | Kind | Lv | Damage / defense | Crit | Perk | Price |
|---|---|---|---|---|---|---|
| Moonsteel Longsword | longsword | 36 | 275 dmg | 12% | — | 9,000 |
| Moonsteel Greatsword | greatsword | 36 | 424 dmg | 18% | — | 9,000 |
| Moonsteel Katana | katana | 36 | 291 dmg | 15% | — | 9,000 |
| Moonsteel Rapier | rapier | 36 | 225 dmg | 11% | — | 9,000 |
| Starforged Longsword | longsword | 43 | 390 dmg | 12% | — | 18,000 |
| Starforged Greatsword | greatsword | 43 | 600 dmg | 18% | — | 18,000 |
| Starforged Katana | katana | 43 | 412 dmg | 15% | — | 18,000 |
| Starforged Rapier | rapier | 43 | 319 dmg | 11% | — | 18,000 |
| Moonsteel Armor | armor | 36 | 917 def | — | — | 9,000 |
| Starforged Armor | armor | 43 | 1,304 def | — | — | 18,000 |
| Starforged Shield | shield | 43 | 783 def | — | — | 18,000 |

**Weapon Hall** (Anvilreach; Kade)
| Item | Kind | Lv | Damage / defense | Crit | Perk | Price |
|---|---|---|---|---|---|---|
| Anvilborn Longsword | longsword | 50 | 525 dmg | 12% | — | 42,350 |
| Anvilborn Greatsword | greatsword | 50 | 808 dmg | 18% | — | 42,350 |
| Anvilborn Katana | katana | 50 | 555 dmg | 15% | — | 42,350 |
| Anvilborn Rapier | rapier | 50 | 430 dmg | 11% | — | 42,350 |
| Emberforged Longsword | longsword | 55 | 633 dmg | 12% | — | 78,000 |
| Emberforged Greatsword | greatsword | 55 | 976 dmg | 18% | — | 78,000 |
| Emberforged Katana | katana | 55 | 670 dmg | 15% | — | 78,000 |
| Emberforged Rapier | rapier | 55 | 519 dmg | 11% | — | 78,000 |
| Runed Longsword | longsword | 60 | 753 dmg | 12% | — | 143,750 |
| Runed Greatsword | greatsword | 60 | 1,160 dmg | 18% | — | 143,750 |
| Runed Katana | katana | 60 | 796 dmg | 15% | — | 143,750 |
| Runed Rapier | rapier | 60 | 617 dmg | 11% | — | 143,750 |
| Crowned Longsword | longsword | 65 | 882 dmg | 12% | — | 264,850 |
| Crowned Greatsword | greatsword | 65 | 1,360 dmg | 18% | — | 264,850 |
| Crowned Katana | katana | 65 | 933 dmg | 15% | — | 264,850 |
| Crowned Rapier | rapier | 65 | 723 dmg | 11% | — | 264,850 |

**Armor Hall** (Anvilreach; Marrow)
| Item | Kind | Lv | Damage / defense | Crit | Perk | Price |
|---|---|---|---|---|---|---|
| Anvilborn Armor | armor | 50 | 1,760 def | — | — | 42,350 |
| Emberforged Armor | armor | 55 | 2,128 def | — | — | 78,000 |
| Runed Armor | armor | 60 | 2,530 def | — | — | 143,750 |
| Crowned Armor | armor | 65 | 2,968 def | — | — | 264,850 |
| Emberforged Shield | shield | 55 | 1,277 def | — | — | 78,000 |
| Crowned Shield | shield | 65 | 1,781 def | — | — | 264,850 |
| Anvilborn Charm | charm | 50 | 528 def | — | +3% health regen | 42,350 |
| Runed Charm | charm | 60 | 759 def | — | +3% stamina regen | 143,750 |

**Glint's stall** (Lanternfall; Glint)
| Item | Kind | Lv | Damage / defense | Crit | Perk | Price |
|---|---|---|---|---|---|---|
| Common Crystal | crystal | — | — | — | — | 60 |

### 16.4 Selling
- Any shop keeper buys. Gear: 20% of a common's price at the item's level, ×1.5 Uncommon, ×2.5 Rare, ×5 Legendary.
- Materials: 1% of a common's price at their floor's top level; catalysts 10%; techniques (animation packs) as an uncommon of that level; crystals 12 / 30 / 150 / 3,000 Gild (Common to Legendary).
- Never sold: Protection Scrolls, mythic crystals, relics, mythics, skill tomes, tokens and the Bound Blade.
- Selling asks to confirm for Rare and better. Appendix I lists every sell value.

---

## 17. The hero, art and Blender
### 17.1 The Wayfarer (D25)
- Stylized, about 6 heads tall, 1.75 m in game; big readable hands, boots and blades.
- Silhouette hooks: a two-tone scarf on spring bones, one heavy pauldron (left shoulder), a sheath across the back (hilt over the right shoulder).
- Three dye zones (main, second, trim) on every armor piece.
- Armor visibly swaps torso, arms and legs; helmets can be hidden.
- **Customizer:** 4 faces, 8 hairstyles, skin and eye colours, 3 dyes. The player names their character.
- 18k triangles with LODs of 9k and 4k; 2K textures; a ~60-bone humanoid rig shared with human NPCs and enemies.

### 17.2 Art direction (D26)
Stylized, hand-painted low-poly that reads on a phone and keeps SB2's chunky charm. The hand-painted look comes from colour, shape and brush texture; **no light or shadow painted into textures** (Loop3D is live light only; the engine lights everything). Each floor owns a palette (Spire colours: town ember #e2742c, F1 #3f9b4f, F2 #d2691e, F3 #6fb3d9, F4 #1f8a6b, F5 #d9a441, F6 #9aa0a8, F7 #8a4fbf, F8 #e46aa0, F9 #9c2323, F10 #4a4f6a). Silhouettes must read at 20 m.

### 17.3 Blender standards (D27)
| Topic | Standard |
|---|---|
| Scale | 1 Blender unit = 1 m; hero 1.75 m; apply transforms before export |
| Export | glTF 2.0 binary (.glb), one file per asset; one named action per clip |
| Naming | `SK_` rigged, `SM_` static, `A_` animation, `T_` texture, `M_` material (e.g. `SK_Hero_Wayfarer`, `A_Hero_Katana_Skill`) |
| Triangles | Hero 18k / 9k / 4k; mobs 3–8k; bosses 15–25k; props 0.2–3k; kit pieces under 2k |
| Textures | Hero 2048², mobs 1024², props atlased; 512 px per metre on the world; one trim sheet per biome |
| Rigs | Families share skeletons (each enemy still gets its own clips, section 18): humanoid (hero, NPCs, knights, bosses), quadruped (boar, wolf, bear, lion, jackal), crab/insect, flyer, serpent and plant/fungus; bosses may add bones |
| Sockets | `hand_R`, `hand_L`, `back_sheath`, `hip_sheath`, `shield_L`, `fx_head`, `fx_chest` |
| Hit frames | Timeline markers `hit_on`, `hit_off`, `step_L`, `step_R`, `fx_*`, exported to a JSON sidecar that drives hitboxes and sounds |
| Collision | Simple `_col` meshes per kit piece; navmesh built in the engine |
| Animation | 30 fps; root motion for rolls, dashes and skills; locomotion in place |
| Folders | `art/hero`, `art/mobs`, `art/bosses`, `art/env/<biome>`, `art/weapons`, `art/armor`, `art/fx`; each `.blend` beside its `.glb` |
| Library | In Loop3D, every reusable asset gets a library entry and card (what it is, how to place it, credit, licence: original work, J Production) |

**Floor 1 kit (P4):** grass and dirt ground pieces, beach sand and rock, 3 tree types, bushes, standing stones, ruined wall straight/corner/broken/stair pieces, maze wall/floor/arch pieces, the hall (throne, banners, braziers), wood and iron chests, Spire Gate ring. Every other floor's kit is in section 19.

### 17.4 How every asset is made
- **Recipes first.** Each model is a Blender Python script (`art/<kind>/<name>/make.py`) that builds the mesh, UVs, materials and rig binding, so the script is the source and the `.glb` its output (Loop3D's "text is the source"). Hand modelling and sculpting in Blender are fine too; keep the `.blend` and note what was done by hand.
- **Run it headless:** `blender -b -P make.py -- --out art/<kind>/<name>/` writes the `.glb`, its textures and a check report.
- **Textures:** paint colour only. Procedural shader nodes may be turned into colour textures, but never bake light, shadow or ambient occlusion into them (live light only).
- **Animations:** keyframed in Blender on the shared rigs, by hand or by script. Plain walking and running may use Loop3D's procedural walking; attacks, skills and reactions are keyframed clips with their markers.
- **Icons:** each item's icon is a render of its own model on a plain ground at 256², framed the same way for every item.
- **Library:** every reusable asset gets a Loop3D library entry and card: what it is, how to place it, credit ("made for Swordbound by J Production"), licence (original work).

### 17.5 Every piece is unique
Every enemy, boss, NPC, weapon, armor set, shield, charm, pickup and floor kit is made for Swordbound and nowhere else. No asset stores, no downloaded models, textures or sounds, nothing copied from SB2's look. Inside one floor, kit pieces repeat (walls, trees, rocks); across floors they don't. Two items never share a model, and a colour swap is not a new item.

### 17.6 Asset checks (automatic, every asset)
Transforms applied; triangle budget kept; texture sizes kept; names follow 17.3; rig from the right family; every attack clip has `hit_on` and `hit_off`; collision on every kit piece; no lighting in textures (the lit and shadowed sides of a colour map stay within 10% brightness); icon present; library card present.

---

## 18. Animation list
**Hero, 62 clips**
- Movement and utility (17): idle, idle_break, walk, jog, sprint, roll, jump_start, jump_air, jump_land, draw, sheathe, interact, talk, forge_strike, sit, wave, cheer.
- Reactions (10): block_in, block_hold, block_hit, block_out, hit_light, hit_heavy, knockdown, get_up, death, respawn.
- Per class × 5 (30): combat_idle, combo_1, combo_2, combo_3, combo_4, skill. Classes: longsword, dual, greatsword, katana, rapier.
- Extra skills (5): heal, thousand_cuts, rime_lance, verdant_ward, mending_glow.
- Name as `A_Hero_<Class>_<Clip>`; combo clip length = the frame data in 5.4.

**Enemies:** every mob gets idle, walk, run, attack_a, attack_b, hit, death, notice (howl or roar), made on its rig family's skeleton; each enemy has its own clips (18.3). Humanoid enemies reuse hero movement and add guard, shield_bash, spear_thrust, war_cry. Bosses get about 10: idle, walk, 3–4 attacks with wind-ups, phase roar, stagger, death.
**Animation packs (P6):** 4 combo clips each, 10 packs = 40 clips.

### 18.1 The Creator (Barcode's character)
All 62 hero clips, plus: blade_shift, fly_idle, fly_forward, fly_up, fly_down, title_flourish. `blade_shift` plays while the Bound Blade changes look; the fly clips drive the admin fly power (23.4).

### 18.2 Rig families
| Rig | Who |
|---|---|
| humanoid (people) | the Wayfarer, the Creator, all 18 people |
| quadruped (Q) | Thicket Boar, Glade Wolf, Ironhide Bear, Alpha Fangmaw, Thicket Tortoise, Briarshell, Rime Wolf, Frost Stalker, Rimehorn, Tide Crocodile, Ruin Cub, Saberjaw, Dune Jackal, Mire Toad, Bog Toad King, Bramble Boar, Featherless Griffin, Ember Hound, Lava Crawler, Cinder Hound |
| crab/insect (I) | Shore Crab, Rustleaf Beetle, Pearlback Sentinel, Glacier Crab, Dune Stinger |
| humanoid (H) | Ruin Sentry, Barrow Knight, Gorran, Bark Ogre, Snowhide Brute, Icebound Sentry, Kyrr, Canopy Ape, Lion Guard, Centaur Lancer, Khaztar, Fungal Knight, Grove Wanderer, Briar Golem, Ash Imp, Ashen Abbot, Bell Ringer, Dusk Knight, Undying Servant, Bellwarden |
| flyer (F) | Gliderleaf, Amber Wasp, Mother Thistle, Frost Wisp, Mirage Wisp, Glowcap Moth, Petal Sprite, Skywing Griffin, Fallen Chorister, Bell Gargoyle, The Choir Wraith, Crypt Bat, Lamplighter Wraith |
| plant/fungus (P) | Vine Strangler, Cactus Brute, Sporeling, Sporegut, Old Thornback |
| serpent (S) | The Rotgrub, Sand Wyrmling, Bog Lurker |

### 18.3 Every enemy's clips
Each clip is its own (made for that enemy on its family's skeleton). Attack clips carry `hit_on`/`hit_off` and a wind-up `fx_*` marker for the glint or glow.
| Enemy | Floor | Rig | Clips |
|---|---|---|---|
| Thicket Boar | 1 | quadruped | idle, walk, run, notice, attack_charge, hit, death |
| Shore Crab | 1 | crab/insect | idle, walk, scuttle, notice, attack_pinch, hit, death |
| Glade Wolf | 1 | quadruped | idle, walk, run, notice, attack_lunging_bite, hit, death |
| Ironhide Bear | 1 | quadruped | idle, walk, run, notice, attack_swipe, attack_slam, hit, death |
| Ruin Sentry | 1 | humanoid | idle, walk, run, notice, attack_shield_slam, attack_sword_cut, hit, death |
| Barrow Knight | 1 | humanoid | idle, walk, run, notice, attack_spear_thrust, attack_sweep, hit, death |
| Rustleaf Beetle | 2 | crab/insect | idle, walk, scuttle, notice, attack_bite, hit, death |
| Gliderleaf | 2 | flyer | hover, fly, dive, notice, attack_swoop, hit, death |
| Thicket Tortoise | 2 | quadruped | idle, walk, run, notice, attack_snap, attack_shell_roll, hit, death |
| Bark Ogre | 2 | humanoid | idle, walk, run, notice, attack_log_slam, attack_club_sweep, hit, death |
| Amber Wasp | 2 | flyer | hover, fly, dive, notice, attack_sting_dash, hit, death |
| Rime Wolf | 3 | quadruped | idle, walk, run, notice, attack_bite, attack_pack_howl, hit, death |
| Frost Wisp | 3 | flyer | hover, fly, dive, notice, attack_chill_bolt, hit, death |
| Glacier Crab | 3 | crab/insect | idle, walk, scuttle, notice, attack_claw_crush, hit, death |
| Snowhide Brute | 3 | humanoid | idle, walk, run, notice, attack_ground_pound, attack_ice_club, hit, death |
| Icebound Sentry | 3 | humanoid | idle, walk, run, notice, attack_glaive_sweep, attack_shield_wall, hit, death |
| Tide Crocodile | 4 | quadruped | idle, walk, run, notice, attack_snap_lunge, attack_tail_swipe, hit, death |
| Vine Strangler | 4 | plant/fungus | idle, shamble, lurch, notice, attack_root_grab, attack_thorn_whip, hit, death |
| Canopy Ape | 4 | humanoid | idle, walk, run, notice, attack_leap_smash, attack_fruit_throw, hit, death |
| Ruin Cub | 4 | quadruped | idle, walk, run, notice, attack_pounce, attack_claw_flurry, hit, death |
| Lion Guard | 4 | humanoid | idle, walk, run, notice, attack_maul, attack_roar, hit, death |
| Dune Jackal | 5 | quadruped | idle, walk, run, notice, attack_bite_combo, attack_howl, hit, death |
| Mirage Wisp | 5 | flyer | hover, fly, dive, notice, attack_sun_bolt, attack_mirror, hit, death |
| Sand Wyrmling | 5 | serpent | idle, slither, burrow, notice, attack_burrow_bite, attack_sand_spit, hit, death |
| Cactus Brute | 5 | plant/fungus | idle, shamble, lurch, notice, attack_spine_burst, attack_arm_slam, hit, death |
| Centaur Lancer | 5 | humanoid | idle, walk, run, notice, attack_lance_charge, attack_spear_thrust, hit, death |
| Sporeling | 7 | plant/fungus | idle, shamble, lurch, notice, attack_headbutt, attack_spore_pop, hit, death |
| Glowcap Moth | 7 | flyer | hover, fly, dive, notice, attack_blinding_dust, attack_wing_slash, hit, death |
| Mire Toad | 7 | quadruped | idle, walk, run, notice, attack_tongue_pull, attack_belly_flop, hit, death |
| Bog Lurker | 7 | serpent | idle, slither, burrow, notice, attack_surge, attack_drag, hit, death |
| Fungal Knight | 7 | humanoid | idle, walk, run, notice, attack_mace_sweep, attack_spore_shield, hit, death |
| Petal Sprite | 8 | flyer | hover, fly, dive, notice, attack_petal_dart, attack_blink, hit, death |
| Bramble Boar | 8 | quadruped | idle, walk, run, notice, attack_thorn_charge, attack_gore, hit, death |
| Grove Wanderer | 8 | humanoid | idle, walk, run, notice, attack_staff_strike, attack_mend, hit, death |
| Featherless Griffin | 8 | quadruped | idle, walk, run, notice, attack_beak_lunge, attack_wing_buffet, hit, death |
| Briar Golem | 8 | humanoid | idle, walk, run, notice, attack_root_slam, attack_boulder_throw, hit, death |
| Ash Imp | 9 | humanoid | idle, walk, run, notice, attack_firebrand_poke, attack_blink, hit, death |
| Ember Hound | 9 | quadruped | idle, walk, run, notice, attack_fire_bite, attack_flame_dash, hit, death |
| Lava Crawler | 9 | quadruped | idle, walk, run, notice, attack_shell_slam, attack_burning_trail, hit, death |
| Fallen Chorister | 9 | flyer | hover, fly, dive, notice, attack_wailing_note, attack_dirge_bolt, hit, death |
| Bell Gargoyle | 9 | flyer | hover, fly, dive, notice, attack_perch_dive, attack_stone_wing_sweep, hit, death |
| Crypt Bat | 10 | flyer | hover, fly, dive, notice, attack_screech_dive, hit, death |
| Bell Ringer | 10 | humanoid | idle, walk, run, notice, attack_hook_swing, attack_alarm_bell, hit, death |
| Lamplighter Wraith | 10 | flyer | hover, fly, dive, notice, attack_soul_lantern_bolt, attack_snuff, hit, death |
| Dusk Knight | 10 | humanoid | idle, walk, run, notice, attack_greatsword_cleave, attack_shield_charge, hit, death |
| Undying Servant | 10 | humanoid | idle, walk, run, notice, attack_chain_whip, attack_rise_again, hit, death |

### 18.4 Mini-bosses and bosses
One clip per move (wind-up, strike and recovery in one clip with markers).
| Boss | Floor | Kind | Clips |
|---|---|---|---|
| Alpha Fangmaw | 1 | mini-boss | idle, walk, run, notice, move_leaping_bite, move_howl, hit, death |
| Gorran the Bandit King | 1 | boss | idle, walk, intro, move_axe_sweep, move_shield_bash, move_war_cry, phase_roar, stagger, death |
| Pearlback Sentinel | 2 | mini-boss | idle, walk, scuttle, notice, move_pearl_beam, move_shell_quake, hit, death |
| Briarshell | 2 | mini-boss | idle, walk, run, notice, move_thorn_spikes, move_roll_charge, hit, death |
| Mother Thistle, the Hive Warden | 2 | boss | hover, fly, intro, move_stinger_volley, move_honey_pool, move_swarm_call, phase_roar, stagger, death |
| Frost Stalker | 3 | mini-boss | idle, walk, run, notice, move_pounce, move_ice_claws, hit, death |
| Rimehorn | 3 | mini-boss | idle, walk, run, notice, move_ram_charge, move_crack_stomp, hit, death |
| Kyrr, the Rime Sovereign | 3 | boss | idle, walk, intro, move_ice_spike_line, move_frost_nova, move_blizzard, phase_roar, stagger, death |
| The Rotgrub | 4 | mini-boss | idle, slither, burrow, notice, move_burrow_burst, move_spore_spit, hit, death |
| Saberjaw, the Ruin Lion | 4 | boss | idle, walk, intro, move_pounce, move_knockback_roar, move_rake_combo, phase_roar, stagger, death |
| Dune Stinger | 5 | mini-boss | idle, walk, scuttle, notice, move_poison_tail, move_pincer_combo, move_burrow, hit, death |
| Khaztar, the Dune Centurion | 5 | boss | idle, walk, intro, move_lance_charge, move_spear_volley, move_sandstorm, phase_roar, stagger, death |
| Bog Toad King | 7 | mini-boss | idle, walk, run, notice, move_swallow, move_royal_belly_flop, hit, death |
| Sporegut, the Toadstool Colossus | 7 | boss | idle, shamble, intro, move_spore_cloud, move_belly_slam, move_endless_split, phase_roar, stagger, death |
| Skywing Griffin | 8 | mini-boss | hover, fly, dive, notice, move_dive_bomb, move_gust, move_feather_storm, hit, death |
| Old Thornback, the Grove Titan | 8 | boss | idle, shamble, intro, move_root_eruption, move_tree_throw, move_bark_armor, phase_roar, stagger, death |
| Cinder Hound | 9 | mini-boss | idle, walk, run, notice, move_fire_breath, move_lava_leap, hit, death |
| The Choir Wraith | 9 | mini-boss | hover, fly, dive, notice, move_silencing_scream, move_spectral_chorus, hit, death |
| The Ashen Abbot | 9 | boss | idle, walk, intro, move_tolling_ring, move_cinder_rain, move_choir_summons, phase_roar, stagger, death |
| The Bellwarden | 10 | boss | idle, walk, intro, move_chain_sweep, move_bell_drop, move_darkness, move_final_toll, phase_roar, stagger, death |

### 18.5 People
| Person | Clips |
|---|---|
| Brannoc Ashby | idle, talk, wave, hammer_strike, inspect_blade |
| Wren | idle, talk, wave, tinker, pry_crystal |
| Mabel and Pip Coyle | idle, talk, wave, wipe_counter, sweep |
| Hesketh | idle, talk, wave, polish, fit_strap |
| Dame Ilsabet | idle, talk, wave, cane_lean, appraise |
| Glint | idle, talk, wave, shuffle_crystals, glance_around |
| Gatewarden Oro | idle, talk, wave, staff_raise, tell_tale |
| Captain Rusk | idle, talk, wave, demo_swing, point |
| Herald Vash | idle, talk, wave, horn_blow, flourish |
| Tamsin | idle, talk, wave, pour, wipe_mug |
| Forgemother Hale | idle, talk, wave, hammer_strike, arms_crossed |
| Ossian | idle, talk, wave, stir_crucible, adjust_lenses |
| Kade | idle, talk, wave, sharpen, test_balance |
| Marrow | idle, talk, wave, polish, fit_strap |
| Duelmaster Sera | idle, talk, wave, twin_draw, salute |
| The Keeper Below | idle, talk, wave, beckon, touch_wall |
| Brom | idle, talk, wave, pour, wipe_mug |
| Gatewarden Ilya | idle, talk, wave, staff_raise, tell_tale |

### 18.6 Totals
Hero 62 + Creator 6 + packs 40 + enemies and bosses 531 + people 90 = **729 clips**.

---

## 19. Asset manifest
Every item in Appendix I has its own model (its `model` column) and its own icon. This section lists everything else.
### 19.1 People
| ID | What |
|---|---|
| SK_Hero_Wayfarer | the hero: base body, skin and eyes (17.1) |
| SK_Hero_Face_01–04 | four faces |
| SK_Hero_Hair_01–08 | eight hairstyles |
| SK_Hero_Scarf | the two-tone scarf on spring bones |
| SM_Hero_Sheath_Back | back sheath (hilt over the right shoulder) |
| SM_Hero_Sheath_Hip | hip sheath for the second longsword |
| SK_Creator_Mantle | the Creator's long dark coat with gold trim and the Bound Blade's sigil; only on Barcode's character; can be hidden |
| SM_W_BoundBlade_Edge | the gold line of light that sits on whatever sword the Bound Blade looks like |
| SK_NPC_BrannocAshby | Brannoc Ashby, Forge master (Lanternfall): Broad, soot-streaked smith with a braided grey beard and a leather apron |
| SK_NPC_Wren | Wren, Apprentice (Lanternfall): Wiry young apprentice with goggles and burn-marked gloves |
| SK_NPC_MabelAndPipCoyle | Mabel and Pip Coyle, Shopkeepers (Lanternfall): Cheerful round shopkeeper in a flour-dusted apron, and her lanky son who never stops sweeping |
| SK_NPC_Hesketh | Hesketh, Armorer (Lanternfall): Gruff one-eyed armorer with a chainmail scarf |
| SK_NPC_DameIlsabet | Dame Ilsabet, Veteran trader (Lanternfall): Elegant retired knight with silver hair and a cane |
| SK_NPC_Glint | Glint, Crystal trader (Lanternfall): Hooded figure with crystal earrings and quick hands |
| SK_NPC_GatewardenOro | Gatewarden Oro, Keeper of the Spire Gate (Lanternfall): Ancient keeper in a long robe stitched with floor numbers, a lantern on top of his staff |
| SK_NPC_CaptainRusk | Captain Rusk, Trainer (Lanternfall): Scarred veteran with a wooden practice sword |
| SK_NPC_HeraldVash | Herald Vash, Arena herald (Lanternfall): Flamboyant herald with a feathered hat and a brass horn |
| SK_NPC_Tamsin | Tamsin, Innkeeper (Lanternfall): Warm innkeeper with rolled sleeves and a ring of keys |
| SK_NPC_ForgemotherHale | Forgemother Hale, Grand forge master (Anvilreach): Tall forgemistress with copper forearm guards and a hammer on her back |
| SK_NPC_Ossian | Ossian, Crucible keeper (Anvilreach): Quiet alchemist with crystal-lensed spectacles |
| SK_NPC_Kade | Kade, Weaponsmith (Anvilreach): Young weaponsmith with rolled sleeves in front of a wall of blades |
| SK_NPC_Marrow | Marrow, Armorer (Anvilreach): Massive armorer with a shaved head and tattoos of shields |
| SK_NPC_DuelmasterSera | Duelmaster Sera, Duel master (Anvilreach): Lean duelist with twin longswords at her hips |
| SK_NPC_TheKeeperBelow | The Keeper Below, Keeper of the Echo Hall (Anvilreach): Masked figure in grey with a voice like an echo |
| SK_NPC_Brom | Brom, Innkeeper (Anvilreach): Burly innkeeper with a forge burn on his cheek |
| SK_NPC_GatewardenIlya | Gatewarden Ilya, Keeper of the Spire Gate (Anvilreach): Young keeper, Oro's student, eager to help |

### 19.2 Enemies, mini-bosses and bosses
Enemies 3–8k triangles, bosses 15–25k, 1024² textures (bosses 2048²). Every one is its own model.
| ID | Enemy | Floor | Rig | Brief |
|---|---|---|---|---|
| SK_M_ThicketBoar | Thicket Boar | 1 | quadruped | Small round boar with a bristly moss-green back and stubby tusks |
| SK_M_ShoreCrab | Shore Crab | 1 | crab/insect | Sand-coloured crab with a spiral shell on its back and one big claw |
| SK_M_GladeWolf | Glade Wolf | 1 | quadruped | Lean grey wolf with green-tipped fur and amber eyes |
| SK_M_IronhideBear | Ironhide Bear | 1 | quadruped | Brown bear with iron-grey plates of hardened hide on its shoulders and red eyes |
| SK_M_RuinSentry | Ruin Sentry | 1 | humanoid | Walking suit of mossy stone armor with a tower shield and a short sword |
| SK_M_BarrowKnight | Barrow Knight | 1 | humanoid | Tall dark-iron knight with a spear, a tattered green cape and a glowing visor slit |
| SK_M_AlphaFangmaw | Alpha Fangmaw | 1 | quadruped | Huge white wolf with a scarred muzzle and a necklace of fang-shaped stones |
| SK_B_Gorran | Gorran the Bandit King | 1 | humanoid | Hulking bandit in a patched red tunic with a crown of bent nails, a rusted axe and a round shield |
| SK_M_RustleafBeetle | Rustleaf Beetle | 2 | crab/insect | Fist-sized beetle with a shell like a rust-red leaf |
| SK_M_Gliderleaf | Gliderleaf | 2 | flyer | Flying-squirrel-like creature with leaf-shaped wing skin |
| SK_M_ThicketTortoise | Thicket Tortoise | 2 | quadruped | Tortoise with a shell overgrown with red ferns |
| SK_M_BarkOgre | Bark Ogre | 2 | humanoid | Big ogre with bark-like skin, a moss beard and a log club |
| SK_M_AmberWasp | Amber Wasp | 2 | flyer | Dog-sized wasp with amber glass wings and an orange-striped body |
| SK_M_PearlbackSentinel | Pearlback Sentinel | 2 | crab/insect | Giant clam-shelled guardian on four stone legs, a glowing pearl in its open shell |
| SK_M_Briarshell | Briarshell | 2 | quadruped | Huge tortoise whose shell bristles with thorny red briars |
| SK_B_MotherThistle | Mother Thistle, the Hive Warden | 2 | flyer | A giant queen bee draped in thistle-down, honey dripping from her armored body |
| SK_M_RimeWolf | Rime Wolf | 3 | quadruped | White wolf with frost-crusted fur and icy blue eyes |
| SK_M_FrostWisp | Frost Wisp | 3 | flyer | Floating blue flame made of snowflakes, with a faint face |
| SK_M_GlacierCrab | Glacier Crab | 3 | crab/insect | Crab with a shell of clear blue ice and frosted claws |
| SK_M_SnowhideBrute | Snowhide Brute | 3 | humanoid | Shaggy white brute with an ice-chunk club |
| SK_M_IceboundSentry | Icebound Sentry | 3 | humanoid | Knight frozen inside a shell of ice, glaive in hand |
| SK_M_FrostStalker | Frost Stalker | 3 | quadruped | Thin white cat that vanishes into snow until 6 m away, with long ice claws |
| SK_M_Rimehorn | Rimehorn | 3 | quadruped | Massive ram with spiralling ice horns and a frosted fleece |
| SK_B_Kyrr | Kyrr, the Rime Sovereign | 3 | humanoid | Tall regal figure in ice armor with a flowing frost cloak, a crown of icicles and a frozen staff |
| SK_M_TideCrocodile | Tide Crocodile | 4 | quadruped | Teal-scaled crocodile with barnacles on its back |
| SK_M_VineStrangler | Vine Strangler | 4 | plant/fungus | Walking knot of vines with a flower for a mouth |
| SK_M_CanopyApe | Canopy Ape | 4 | humanoid | Long-armed green-furred ape with a mane of leaves |
| SK_M_RuinCub | Ruin Cub | 4 | quadruped | Young lion with a stone mane, cracks glowing gold |
| SK_M_LionGuard | Lion Guard | 4 | humanoid | Stone-maned lion warrior with a curved blade |
| SK_M_Rotgrub | The Rotgrub | 4 | serpent | Giant pale grub covered in mushrooms and glittering blue crystal shards |
| SK_B_Saberjaw | Saberjaw, the Ruin Lion | 4 | quadruped | Huge lion with a stone-plated mane, saber fangs and golden eyes |
| SK_M_DuneJackal | Dune Jackal | 5 | quadruped | Lean sand-coloured jackal with dark stripes |
| SK_M_MirageWisp | Mirage Wisp | 5 | flyer | Shimmering heat-haze spirit shaped like a robed figure |
| SK_M_SandWyrmling | Sand Wyrmling | 5 | serpent | Small burrowing sand serpent with a shovel snout |
| SK_M_CactusBrute | Cactus Brute | 5 | plant/fungus | Hulking cactus creature with spines and a crown of flowers |
| SK_M_CentaurLancer | Centaur Lancer | 5 | humanoid | Desert centaur with a long lance, a turban and bronze armor |
| SK_M_DuneStinger | Dune Stinger | 5 | crab/insect | Giant sand-gold scorpion with a glowing poison tail |
| SK_B_Khaztar | Khaztar, the Dune Centurion | 5 | humanoid | Towering centaur chieftain in bronze sun armor, with a great lance and a plumed helm |
| SK_M_Sporeling | Sporeling | 7 | plant/fungus | Waddling mushroom child with a purple cap |
| SK_M_GlowcapMoth | Glowcap Moth | 7 | flyer | Large moth with glowing violet eye-spots on its wings |
| SK_M_MireToad | Mire Toad | 7 | quadruped | Fat swamp toad with mossy warts and a long tongue |
| SK_M_BogLurker | Bog Lurker | 7 | serpent | Slimy swamp creature with eyes on stalks |
| SK_M_FungalKnight | Fungal Knight | 7 | humanoid | Armor overgrown with mushrooms, a mace, glowing gills under the helm |
| SK_M_BogToadKing | Bog Toad King | 7 | quadruped | Gigantic toad with a crown of lily pads and a jewelled belly |
| SK_B_Sporegut | Sporegut, the Toadstool Colossus | 7 | plant/fungus | Colossal walking toadstool with a gaping belly mouth and drifting spore clouds |
| SK_M_PetalSprite | Petal Sprite | 8 | flyer | Tiny winged sprite wrapped in pink petals |
| SK_M_BrambleBoar | Bramble Boar | 8 | quadruped | Boar with a back of flowering brambles |
| SK_M_GroveWanderer | Grove Wanderer | 8 | humanoid | Robed tree-spirit pilgrim with a lantern staff |
| SK_M_FeatherlessGriffin | Featherless Griffin | 8 | quadruped | Young griffin with patchy down and no flight feathers yet |
| SK_M_BriarGolem | Briar Golem | 8 | humanoid | Golem of stone and thorny vines with flowers growing from its cracks |
| SK_M_SkywingGriffin | Skywing Griffin | 8 | flyer | Majestic white griffin with gold-tipped wings |
| SK_B_OldThornback | Old Thornback, the Grove Titan | 8 | plant/fungus | Giant ancient tree-titan with a thorny back and blossoms in its branches |
| SK_M_AshImp | Ash Imp | 9 | humanoid | Small ash-grey imp with ember eyes and a burning stick |
| SK_M_EmberHound | Ember Hound | 9 | quadruped | Hound with cracked obsidian skin glowing with lava |
| SK_M_LavaCrawler | Lava Crawler | 9 | quadruped | Turtle-like crawler with a molten shell |
| SK_M_FallenChorister | Fallen Chorister | 9 | flyer | Hovering hooded wraith in tattered choir robes, mouth open in song |
| SK_M_BellGargoyle | Bell Gargoyle | 9 | flyer | Stone gargoyle with a small bronze bell hanging from its neck |
| SK_M_CinderHound | Cinder Hound | 9 | quadruped | Massive three-eyed hound wreathed in fire |
| SK_M_ChoirWraith | The Choir Wraith | 9 | flyer | Tall wraith with many faces in its robe and a conductor's baton |
| SK_B_AshenAbbot | The Ashen Abbot | 9 | humanoid | Giant robed abbot of ash and cinders, swinging a censer of fire, a cracked halo above him |
| SK_M_CryptBat | Crypt Bat | 10 | flyer | Swarm of dark bats with glowing blue eyes |
| SK_M_BellRinger | Bell Ringer | 10 | humanoid | Hunched ghoul in a bell-ringer's hood with a hand bell and a hook |
| SK_M_LamplighterWraith | Lamplighter Wraith | 10 | flyer | Thin wraith with a long snuffer pole and a soul lantern |
| SK_M_DuskKnight | Dusk Knight | 10 | humanoid | Black-armored knight with a dusk-blue cape and a greatsword |
| SK_M_UndyingServant | Undying Servant | 10 | humanoid | Chained undead servant in tattered livery, chains as weapons |
| SK_B_Bellwarden | The Bellwarden | 10 | humanoid | Huge armored jailer with a giant bell for a helm and chains for arms |

### 19.3 Items
Every item in Appendix I (306 items) has its own model (`model` column) and its own icon (`T_Icon_<Name>`); the 9 mythics in Appendix S too. Weapons are static meshes held at `hand_R`; armor is skinned to the hero rig; pickups (materials, tokens, catalysts, crystals, scrolls, relics, tomes, techniques) are small static meshes that sit on the ground with their tier beam.

### 19.4 Floor and town kits
Each line is a set of pieces made for that place only (straight, corner and end pieces where they apply), each under 2k triangles, sharing one trim sheet per place.
| Kit | Where | Pieces |
|---|---|---|
| KIT_F1_GrassAndDirtGround | 1 | grass and dirt ground |
| KIT_F1_BeachSandAndTideRocks | 1 | beach sand and tide rocks |
| KIT_F1_BirchOakAndPineTrees | 1 | birch, oak and pine trees |
| KIT_F1_BushesAndFerns | 1 | bushes and ferns |
| KIT_F1_StandingStones | 1 | standing stones |
| KIT_F1_RuinedWall | 1 | ruined wall: straight, corner, broken and stair pieces |
| KIT_F1_MazeWallFloorArchAndDeadEndPieces | 1 | maze wall, floor, arch and dead-end pieces |
| KIT_F1_HallThroneBannersBraziersAndPillars | 1 | hall throne, banners, braziers and pillars |
| KIT_F1_IsletRocks | 1 | islet rocks |
| KIT_F1_SpireGateRing | 1 | Spire Gate ring (Floor 1 style) |
| KIT_F2_RedLeafLitterAndMossGround | 2 | red leaf-litter and moss ground |
| KIT_F2_MapleAndAshTreesInRedAndGold | 2 | maple and ash trees in red and gold |
| KIT_F2_TallCliffFaces | 2 | tall cliff faces: straight, corner, overhang |
| KIT_F2_RuinedArchesAndColumns | 2 | ruined arches and columns |
| KIT_F2_WaterfallAndGrottoRockWithStalactites | 2 | waterfall and grotto rock with stalactites |
| KIT_F2_TowerWallsStairsLandingsAndWhiteFlameTorches | 2 | tower walls, stairs, landings and white-flame torches |
| KIT_F2_HoneycombWallsAndWaspNests | 2 | honeycomb walls and wasp nests |
| KIT_F2_GiantShellsAndPearlPool | 2 | giant shells and pearl pool |
| KIT_F2_SpireGateRing | 2 | Spire Gate ring (Floor 2 style) |
| KIT_F3_FreshSnowPackedSnowAndIceGround | 3 | fresh snow, packed snow and ice ground |
| KIT_F3_SnowLadenPines | 3 | snow-laden pines |
| KIT_F3_IceCliffs | 3 | ice cliffs |
| KIT_F3_FrozenLakeSheetWithCracks | 3 | frozen lake sheet with cracks |
| KIT_F3_CrevasseWalls | 3 | crevasse walls |
| KIT_F3_BreakableIceBridgeSegments | 3 | breakable ice bridge segments |
| KIT_F3_KeepWallsGatesAndTowersInBlueStone | 3 | keep walls, gates and towers in blue stone |
| KIT_F3_IceThroneDais | 3 | ice throne dais |
| KIT_F3_IciclesAndSnowDrifts | 3 | icicles and snow drifts |
| KIT_F3_SpireGateRing | 3 | Spire Gate ring (Floor 3 style) |
| KIT_F4_BeachSandAndPalms | 4 | beach sand and palms |
| KIT_F4_JungleFloorWithRootsFernsAndGiantLeaves | 4 | jungle floor with roots, ferns and giant leaves |
| KIT_F4_KapokAndBanyanTrees | 4 | kapok and banyan trees |
| KIT_F4_HangingVines | 4 | hanging vines |
| KIT_F4_MossyTempleStones | 4 | mossy temple stones |
| KIT_F4_GuardhouseWalls | 4 | guardhouse walls |
| KIT_F4_LogBridge | 4 | log bridge |
| KIT_F4_CatacombLedgesWallsAndBoneNiches | 4 | catacomb ledges, walls and bone niches |
| KIT_F4_LionStatues | 4 | lion statues |
| KIT_F4_ThroneRoomWithASunDisc | 4 | throne room with a sun disc |
| KIT_F4_SpireGateRing | 4 | Spire Gate ring (Floor 4 style) |
| KIT_F5_RippledDuneSand | 5 | rippled dune sand |
| KIT_F5_LayeredRedSandstoneCanyonCliffs | 5 | layered red sandstone canyon cliffs |
| KIT_F5_OasisWaterPalmsAndReeds | 5 | oasis water, palms and reeds |
| KIT_F5_RuinedDesertColumnsAndArches | 5 | ruined desert columns and arches |
| KIT_F5_CaveWallsWithGlowingCrystals | 5 | cave walls with glowing crystals |
| KIT_F5_CentaurTentsAndBanners | 5 | centaur tents and banners |
| KIT_F5_SandcastlePalaceWallsTowersGatesPressurePlatesAndStatues | 5 | sandcastle palace walls, towers, gates, pressure plates and statues |
| KIT_F5_ThroneOfSand | 5 | throne of sand |
| KIT_F5_SpireGateRing | 5 | Spire Gate ring (Floor 5 style) |
| KIT_F7_MudMossAndShallowWaterGround | 7 | mud, moss and shallow-water ground |
| KIT_F7_GiantGlowingPurpleMushrooms | 7 | giant glowing purple mushrooms |
| KIT_F7_GlowingSafeStones | 7 | glowing safe stones |
| KIT_F7_DeadTreesWithHangingMoss | 7 | dead trees with hanging moss |
| KIT_F7_OvergrownKeepRuins | 7 | overgrown keep ruins |
| KIT_F7_SporeCavernWalls | 7 | spore cavern walls |
| KIT_F7_GiantGillHollow | 7 | giant gill hollow |
| KIT_F7_LilyPadsAndTheLilyThrone | 7 | lily pads and the lily throne |
| KIT_F7_SpireGateRing | 7 | Spire Gate ring (Floor 7 style) |
| KIT_F8_FloweringMeadowGroundInPinkWhiteAndGold | 8 | flowering meadow ground in pink, white and gold |
| KIT_F8_BlossomTrees | 8 | blossom trees |
| KIT_F8_TerracedCliffsAndLedges | 8 | terraced cliffs and ledges |
| KIT_F8_UpdraftVentsWithSwirlingPetals | 8 | updraft vents with swirling petals |
| KIT_F8_RuinedAmphitheatreTiersAndArches | 8 | ruined amphitheatre tiers and arches |
| KIT_F8_GiantRoots | 8 | giant roots |
| KIT_F8_GriffinNest | 8 | griffin nest |
| KIT_F8_BriarWalls | 8 | briar walls |
| KIT_F8_WaysideShrines | 8 | wayside shrines |
| KIT_F8_SpireGateRing | 8 | Spire Gate ring (Floor 8 style) |
| KIT_F9_AshGroundAndObsidian | 9 | ash ground and obsidian |
| KIT_F9_LavaRivers | 9 | lava rivers |
| KIT_F9_CharredTrees | 9 | charred trees |
| KIT_F9_RuinedChurchWithPewsAndBrokenWindows | 9 | ruined church with pews and broken windows |
| KIT_F9_BlackRockMountainCliffs | 9 | black-rock mountain cliffs |
| KIT_F9_SummitRocks | 9 | summit rocks |
| KIT_F9_AbyssStoneBridgesWithChains | 9 | abyss stone bridges with chains |
| KIT_F9_CathedralNaveButtressesRoseWindowFrameAndThreeBells | 9 | cathedral nave, buttresses, rose-window frame and three bells |
| KIT_F9_AshAltar | 9 | ash altar |
| KIT_F9_SpireGateRing | 9 | Spire Gate ring (Floor 9 style) |
| KIT_F10_DarkBlueGreyGothicStone | 10 | dark blue-grey gothic stone |
| KIT_F10_GraveyardHeadstonesIronFencesAndDeadTrees | 10 | graveyard headstones, iron fences and dead trees |
| KIT_F10_BaileyWallsTowersAndPortcullis | 10 | bailey walls, towers and portcullis |
| KIT_F10_HallsWithColumnsChandeliersAndStandingLampsThatCanBeLitOrUnlit | 10 | halls with columns, chandeliers and standing lamps that can be lit or unlit |
| KIT_F10_BellTowerRopesAndBells | 10 | bell tower ropes and bells |
| KIT_F10_SpiralStairSegments | 10 | spiral stair segments |
| KIT_F10_TheHallWithItsGiantBell | 10 | the hall with its giant bell |
| KIT_F10_StainedGlassFrames | 10 | stained-glass frames |
| KIT_F10_SpireGateRing | 10 | Spire Gate ring (Floor 10 style) |
| KIT_Lanternfall_TimberAndPlasterHousesWithLitWindows | Lanternfall | timber-and-plaster houses with lit windows |
| KIT_Lanternfall_MarketStalls | Lanternfall | market stalls |
| KIT_Lanternfall_NoviceOutfitterJourneymanArmoryAndVeteranArsenalBuildings | Lanternfall | Novice Outfitter, Journeyman Armory and Veteran Arsenal buildings |
| KIT_Lanternfall_ForgeDistrict | Lanternfall | forge district: dismantle bench, upgrade anvil, scroll lectern, quench pool, gear rack, chimney |
| KIT_Lanternfall_SpireGatePlazaAndItsRing | Lanternfall | Spire Gate plaza and its ring |
| KIT_Lanternfall_TrainingYardDummies | Lanternfall | training yard dummies (static, moving boar dummy, swinging log) |
| KIT_Lanternfall_AshringArenaGateAndWalls | Lanternfall | Ashring Arena gate and walls |
| KIT_Lanternfall_LanternInnWithItsHearthAndPartyBoard | Lanternfall | Lantern Inn with its hearth and party board |
| KIT_Lanternfall_LanternAlleyWithCrystalStall | Lanternfall | lantern alley with crystal stall |
| KIT_Lanternfall_LanternsOnPolesEverywhere | Lanternfall | lanterns on poles everywhere |
| KIT_Anvilreach_StoneForgeCityBuildingsBuiltIntoTheSpireWall | Anvilreach | stone forge-city buildings built into the Spire wall |
| KIT_Anvilreach_WeaponHallAndArmorHall | Anvilreach | Weapon Hall and Armor Hall |
| KIT_Anvilreach_GrandForgeWithTheCrystalCrucibleAndCatalystBench | Anvilreach | Grand Forge with the Crystal Crucible and catalyst bench |
| KIT_Anvilreach_DuelRingSeats | Anvilreach | duel ring seats |
| KIT_Anvilreach_StatueOfTheFirstClimberHoldingTheBoundBlade | Anvilreach | statue of the first climber holding the Bound Blade |
| KIT_Anvilreach_UndercroftStairsCarvedWallsAndTheEchoHall | Anvilreach | undercroft stairs, carved walls and the Echo Hall |
| KIT_Anvilreach_AnvilInn | Anvilreach | Anvil Inn |
| KIT_Anvilreach_ChimneyRow | Anvilreach | chimney row |
| KIT_Anvilreach_LookoutBalcony | Anvilreach | lookout balcony |
| KIT_Anvilreach_SpireGatePlaza | Anvilreach | Spire Gate plaza (Anvilreach style) |

### 19.5 World pieces
| ID | What |
|---|---|
| SM_Chest_Wood | wood chest and its broken version |
| SM_Chest_Iron | iron chest and its broken version |
| SM_Chest_Gold | gold chest and its broken version |
| SM_Pickup_Gild | a small pile of Gild coins |
| SM_Dummy_Training | damage dummy with a live damage-per-second board |

### 19.6 Effects
| ID | Effect | Notes |
|---|---|---|
| FX_HitSparks | hit sparks | one per weapon class |
| FX_CritBurst | crit burst | gold flash and bigger number |
| FX_LootBeams | loot beams | one per tier, five colours |
| FX_LevelUp | level up | rising ring of light |
| FX_SkillEffects | skill effects | one per skill, eleven in all |
| FX_UpgradeSuccess | upgrade success | sparks and a glow on the anvil |
| FX_UpgradeFail | upgrade fail | a crack and a puff of smoke |
| FX_ScrollBurn | scroll burn | the scroll curls into ember |
| FX_SpireGate | Spire Gate | the ring humming open and the travel flash |
| FX_ChestBreak | chest break | one per tier |
| FX_BossPhaseChange | boss phase change | one per boss |
| FX_RelicAwakening | relic awakening | one per mythic, each different |
| FX_BoundBladeShapeshift | Bound Blade shapeshift | the gold edge flares while the shape changes |
| FX_DeathAndRespawn | death and respawn | fade out, gate flash in |
| FX_BlockHit | block hit | a spark on the guard |
| FX_RollDust | roll dust | by ground type |
| FX_FootstepPuffs | footstep puffs | snow, sand, water, ash |
| FX_WeatherAndAir | weather and air | falling leaves, snow, spores, petals, ash, embers |
| FX_MobTelegraphs | mob telegraphs | the glint or glow on every wind-up |
| FX_GroundTelegraphs | ground telegraphs | circles, lines and rings for boss attacks |
| FX_AdminBadge | admin badge | the gold Creator badge and title glow |

### 19.7 Interface art
| ID | What |
|---|---|
| T_UI_SwordboundLogo | Swordbound logo |
| T_UI_TitleScreenArt | title screen art (the Spire at dusk) |
| T_UI_IconsForEveryItem | icons for every item (Appendix I) |
| T_UI_SkillIcons | skill icons (11) |
| T_UI_TierFrames | tier frames (5) |
| T_UI_HUDBarsBadgeAndButtons | HUD bars, badge and buttons |
| T_UI_TouchControls | touch controls |
| T_UI_SpireGateFloorMap | Spire Gate floor map (the Spire drawn as a menu) |
| T_UI_FloorMapsAndTownMaps | floor maps (10) and town maps (2) |
| T_UI_ForgeScreenPieces | forge screen pieces |
| T_UI_AdminMenuPanelTabsAndToggles | admin menu panel, tabs and toggles |
| T_UI_CursorAndLoadingArt | cursor and loading art |
| T_UI_AppIcon | app icon |

### 19.8 Totals
People 26 · enemies and bosses 66 · items 306 · mythics 9 · kit sets 107 · world 5 · effects 21 · interface 13 · **553 assets** (plus every icon, clip, sound and track).

---

## 20. Sound and music
- **Original only:** composed, performed or generated from a written score for Swordbound; never copied, sampled from other works or downloaded. No copyrighted music.
- **Effects** come from Loop3D's own synth where it can make them (footsteps by surface, knocks by material, fire, wind, water); the rest are made for Swordbound.
- **Music** loops seamlessly and crossfades in 2 s between field, dungeon and boss. Boss music starts when the boss notices you.
- **Mix:** music sits under effects; hits and wind-ups are always audible; every enemy attack has a wind-up sound (it's part of the telegraph).
### 20.1 Music
| ID | Track | Brief |
|---|---|---|
| MU_Title | Title | The Spire at dusk: a slow theme on piano and strings that every floor theme borrows from |
| MU_TheTale | The Tale | The opening film: a lone voice, then full strings and a bell |
| MU_LanternfallByDay | Lanternfall by day | Cosy: acoustic guitar, accordion, light percussion |
| MU_LanternfallByNight | Lanternfall by night | The same tune, slower, on music box and soft strings |
| MU_Anvilreach | Anvilreach | Hammers in the rhythm: low brass, anvils, steady drums |
| MU_TheForge | The Forge | A short loop under the forge screen; hammer hits on the beat |
| MU_AshringArena | Ashring Arena | Bold and playful: brass and claps |
| MU_EchoHall | Echo Hall | Every boss theme, ghostly and slow |
| MU_VictorySting | Victory sting | After a boss falls (3 s) |
| MU_LegendarySting | Legendary sting | When a legendary drops (3 s) |
| MU_MythicSting | Mythic sting | When a mythic awakens (5 s) |
| MU_LevelUpSting | Level-up sting | (1.5 s) |
| MU_F1_Field | Greenhollow Wilds: field | Bright and curious: flute, plucked strings, light hand drums |
| MU_F1_Dungeon | Greenhollow Wilds: dungeon | The maze: low strings and echoing chimes |
| MU_F1_Boss | Greenhollow Wilds: boss | Gorran: brass and war drums |
| MU_F2_Field | Emberleaf Vale: field | Warm and wistful: cello, harp, soft woodwinds |
| MU_F2_Dungeon | Emberleaf Vale: dungeon | Ember Tower: ticking percussion and rising strings |
| MU_F2_Boss | Emberleaf Vale: boss | Mother Thistle: buzzing strings and taiko |
| MU_F3_Field | Frostmantle Reach: field | Cold and spacious: glass harmonica, choir pads, slow bells |
| MU_F3_Dungeon | Frostmantle Reach: dungeon | Glacier Keep: low brass and wind |
| MU_F3_Boss | Frostmantle Reach: boss | Kyrr: icy strings and pounding drums |
| MU_F4_Field | Verdant Deep: field | Humid and rhythmic: marimba, log drums, wooden flutes |
| MU_F4_Dungeon | Verdant Deep: dungeon | The catacombs: dripping echoes and low choir |
| MU_F4_Boss | Verdant Deep: boss | Saberjaw: big drums and horns |
| MU_F5_Field | Sunscar Dunes: field | Hot and open: oud, frame drums, low duduk |
| MU_F5_Dungeon | Sunscar Dunes: dungeon | The palace: driving percussion |
| MU_F5_Boss | Sunscar Dunes: boss | Khaztar: brass fanfares and war drums |
| MU_F7_Field | Murkcap Mire: field | Damp and dreamy: muted vibraphone, bass clarinet, frog-like percussion |
| MU_F7_Dungeon | Murkcap Mire: dungeon | Sporeheart Cavern: wet drones |
| MU_F7_Boss | Murkcap Mire: boss | Sporegut: lumbering tubas and low drums |
| MU_F8_Field | Bloomcrest Highlands: field | Bright and soaring: violin, recorder, harp |
| MU_F8_Dungeon | Bloomcrest Highlands: dungeon | The terraces: wind chimes and strings |
| MU_F8_Boss | Bloomcrest Highlands: boss | Old Thornback: grand orchestra with organ |
| MU_F9_Field | Cinderwrath: field | Dark and sacred: pipe-organ drones, low choir, distant bells |
| MU_F9_Dungeon | Cinderwrath: dungeon | The abyss: rumbling drums |
| MU_F9_Boss | Cinderwrath: boss | The Ashen Abbot: full choir and organ |
| MU_F10_Field | Duskveil Citadel: field | Gothic and tense: harpsichord, low strings, slow bells |
| MU_F10_Dungeon | Duskveil Citadel: dungeon | The Long Stair: heartbeat drums |
| MU_F10_Boss | Duskveil Citadel: boss | The Bellwarden: choir, organ and bells |

### 20.2 Sound effects
- UI: tap, open, close, equip, coin, crystal, error
- forge: hammer strike ×3, success, fail crack, scroll burn, dismantle
- loot: drop sound for each tier (5), legendary and mythic specials
- player: footsteps by surface (Loop3D synth), jump, land, roll, block raise, block hit, hurt, winded breath, death, respawn
- weapons: for each class swing ×3, hit, crit, skill
- skills: Heal, Rime Lance, Thousand Cuts, Verdant Ward, Mending Glow
- world: Spire Gate hum and travel, chest break by tier, ice crack, pressure plate, bell toll, lamp light and snuff, wind lift
- ambience for each floor and town (Loop3D synth: wind, water, birds, insects, fire)
- admin: menu open, toggle on, toggle off
- Every enemy: notice, a wind-up and an impact for each attack, hurt and death. Every mini-boss and boss: intro, a wind-up and an impact for each move, its phase change and death (468 sounds in all).
- Every person: one short greeting bark (18).

**Totals:** 39 music tracks; about 594 effects (`data/sounds.json` lists every set).

---

## 21. Screens and the interface
Clean and readable on a phone: dark translucent panels with the current floor's colour as the accent; no text below 13 px; touch targets at least 44 px.
| Screen | What's on it |
|---|---|
| Title | The Swordbound logo over the Spire at dusk; Sign in, Sign up, Settings |
| Sign up | Name, password twice, birth year, the safety rules in two lines, recovery codes shown once to save |
| Sign in | Name and password; for Barcode, also the 6-digit code |
| Characters | Up to 3 slots; Create, Play, Delete (typed confirm) |
| Customizer | Face, hair, skin, eyes, 3 dyes, name; a turning preview |
| HUD | Health, stamina, EXP bar and level badge (hold it 2 s for the admin menu, Barcode only), Gild, skill buttons with cooldown rings, boss bar (top centre), party panel (top right), area banner, damage numbers, loot beams, touch controls (section 4) |
| Bag | Grid with tier-coloured borders; compare with what's equipped; sort and filter by kind, tier, level |
| Equipment | Weapon, second longsword (dual), armor, two accessories; summary of damage, crit, health and regen |
| Skills | Slot 1 is the class skill; slots 2–4 hold Heal and rare skills |
| Forge | Dismantle (see the crystals you'll get), Upgrade (chance, crystals, scrolls, scroll toggle, the hammer scene), Fusion and catalysts (Anvilreach only) |
| Shop | Stock with level and price; buy, sell; your Gild |
| Spire Gate | The ten floors drawn as the Spire: unlocked ones lit, locked ones dark; tap to travel |
| Map | The current floor's zones and your position; no enemy markers |
| Party | Invite, leave, kick (leader), members' health |
| Trade | Two columns, Ready, a 3 s countdown, Confirm |
| Chat | Room and party tabs; Report, Block and Mute on any name |
| Settings | Sound, music, camera speed, shift-lock, reduced motion, graphics level, log out, log out everywhere, delete account |
| Admin menu | Section 23 |

---

## 22. Online: accounts, saving, co-op, towns, arena, trading, safety

### 22.1 The ground
- **Player:** the Loop3D web player, published at Loop3D's public link with Swordbound as its own scene (for example `https://barcode162.github.io/LOOP3D/#swordbound`).
- **Server:** a Cloudflare Worker for the API, Durable Objects for live rooms and a D1 database, on Cloudflare's free tier: the same ground Loop3D's plan already names for Bar3D's room and accounts. Check the current free-tier limits before building; if anything would cost money, stop and ask the owner.
- **Code:** in `projects/swordbound/server/`, using only Cloudflare's platform, no outside libraries. The engine never knows about it.
- **Keep requests light:** the free tier gives each request only a few milliseconds of CPU, so no request does heavy work (see the password design below).

### 22.2 Accounts
- **Sign up:** name (3–16 letters, digits or underscore; unique ignoring case; filtered), password (at least 10 characters), birth year. Under 13 can't sign up. 13–17 join the **teen** group, 18+ the **adult** group; teens move to adult when they turn 18. Nothing else is collected: no email, no real name.
- **Recovery:** 10 one-time recovery codes, shown once at sign-up; each can reset the password once.
- **Passwords without heavy server work:** the client asks for the account's salt (unknown names get a stable fake salt, so names can't be probed), stretches the password in the browser with PBKDF2-SHA-256 at 310,000 rounds, and sends the result. The server stores only HMAC-SHA-256(server pepper, result). The pepper is a Cloudflare secret, never in the repo.
- **Sessions:** a 32-byte random refresh token (30 days) and a 1-hour access token, sent as bearer tokens (the player and server are on different sites, so no cookies), stored hashed on the server and in IndexedDB on the device. "Log out everywhere" revokes them all.
- **Limits:** 5 sign-in tries per 15 minutes per name and per network; 3 sign-ups per hour per network (networks kept only as salted hashes).
- **Delete account:** removes the account and its characters; the audit log keeps the action with the name replaced.

**Database tables (D1):** `accounts(id, name, name_lower, salt, verifier, birth_year, age_group, role, totp_secret_enc, created_at, last_login, banned_until, muted_until)` · `sessions(token_hash, account_id, kind, expires_at)` · `recovery(account_id, code_hash, used)` · `characters(id, account_id, slot, name, save_json, save_version, updated_at)` · `save_backups(character_id, save_json, saved_at)` (last 5) · `item_origins(item_uid, character_id, origin, ref, at)` · `kills(room, kill_id, mob, seed, at)` · `trades(id, a, b, items_json, at)` · `reports(id, at, reporter, target, reason, context_json, status)` · `audit(id, at, actor, action, target, reason, details_json)` · `unique_items(id, holder_character)` (the Bound Blade) · `tuning(key, value_json, at)` · `flags(key, value)`.

**API (all JSON, bearer token except sign-up and sign-in):** `POST /api/salt`, `POST /api/signup`, `POST /api/signin`, `POST /api/refresh`, `POST /api/signout`, `POST /api/signout-all`, `POST /api/recover`, `GET /api/me`, `GET|POST|DELETE /api/characters`, `GET|PUT /api/characters/:id/save`, `POST /api/rooms/join` (returns a room address and a signed join ticket), `POST /api/report`, `POST /api/admin/:command` (admin only), `POST /api/setup` (works once).

### 22.3 Characters and saves
Up to 3 characters per account. The game saves every 30 s and at key moments (level up, drop, upgrade, trade, floor unlock, quitting). The server checks each save: item ids exist, levels within the cap, upgrades within tier caps, stats recomputed and never trusted, and every new item has a valid origin (a seeded loot roll, a shop purchase, a recipe, a trade or an admin grant). A failed check keeps the last good save and flags it for the admin. Saves are versioned; the last five are kept.

### 22.4 Live rooms
- **Towns:** social rooms of up to 16 players of one age group: movement, emotes, chat, party and trade requests. A full town opens another copy.
- **Floors:** each party plays its own copy of a floor, run by the party leader's game (host-run, D31). Members send inputs; the host runs the mobs, hits and loot rolls; the room relays everything over WebSocket.
- **Arena:** rooms of up to 8 for duels and free-for-all (Phase 9).
- **Messages:** JSON over WebSocket, 20 updates a second, 100 ms interpolation. Types: `join`, `state` (position, facing, animation, health), `input`, `hit`, `spawn`, `despawn`, `kill`, `loot` (only to its owner), `chat`, `emote`, `party_*`, `trade_*`, `admin_*`.
- **Fair loot:** for every kill the room hands the host a seed and logs it, and the host rolls loot from that seed, so the server can re-roll any drop and reject saves with drops that no logged kill made. Kill rates beyond what respawn timers allow are flagged.
- **Host leaves:** the next member becomes host within 5 s; living mobs reset to full health.

### 22.5 Parties
Up to four players, same age group only. Invite from a name in town, the party board or the player list. The leader is the host. The party panel shows health. No friendly fire. Loot is personal; EXP and Gild aren't shared.

### 22.6 Arena (Phase 9)
Free-for-all and one-on-one duels in Ashring Arena and Anvilreach's Duel Ring. Same age group only. No loot; win counts are just for fun.

### 22.7 Trading (Phase 9)
Both players add items and Gild, press Ready, wait through a 3 s countdown, then Confirm. The server swaps everything at once or nothing. Skills, relics, mythics, the Bound Blade and admin-made items (unless the admin allows one) can't be traded. Same age group only. Every trade is logged.

### 22.8 Chat and safety
- Room and party text chat only; no voice, images or links.
- A filter blocks slurs, insults and personal details (phone numbers, emails, street addresses, social handles).
- Every name has Report (sends the last 20 lines for context), Block and Mute.
- **Teens and adults never share a room, party, chat, trade or match.** Every path is tested (T32).
- The safety rules are shown at sign-up in two lines.
- Moderation lives in the admin menu (section 23).

### 22.9 Cheating (by anyone but Barcode)
The server never trusts the game's numbers. Items need a valid origin. Rooms check speed and teleports for everyone but the admin. Impossible damage, drop or kill rates go to the admin's review list; nothing is punished automatically.

---

## 23. The admin account: Barcode and the Creator's Forge

### 23.1 Who
**Barcode is the only admin** (N02). The role exists only on the server and can't be granted from inside the game.
- **First launch:** the server holds a one-time setup code (a Cloudflare secret set at deploy). The owner opens the setup link once, enters the code and sets Barcode's password; after that the setup link stops working.
- **Sign-in:** password plus a 6-digit code from the iPhone's Passwords app (a time-based code, set up at first launch). Admin sessions last 12 hours.
- **Barcode's character is the Creator:** it holds the Bound Blade and shows the title "the Creator" above its name (which can be hidden).

### 23.2 Opening it
PC: F1 or the ` key. Phone: hold the level badge for 2 s. The menu exists only in admin sessions and the server checks every admin command, so no other account can use it, even with a modified game.

### 23.3 The look: the Creator's Forge
A dark glass panel slides in from the left with ember-orange edges. Down its side: Self, Items, World, Spawn, Tuning, Players, Debug, Server. A search bar at the top takes typed commands ("give kingsplitter +20", "tp floor 10 boss", "spawn gorran 3"). A favourites row holds the most-used toggles, which glow ember when on. While any cheat is on, a small gold "Creator" badge shows on the HUD.

### 23.4 Every power
The Creator's Forge has 8 tabs and 84 powers. Every power is a server command (`data/admin.json`), logged with time, target and reason (23.5).

**Self**
| Power | What it does |
|---|---|
| god | Take no damage |
| stamina | Infinite stamina |
| cooldowns | No skill cooldowns |
| onehit | Every hit kills (bosses included) |
| damage × | Damage multiplier from ×0.1 to ×100 |
| fly | Fly freely; Space/Shift or on-screen up and down |
| noclip | Pass through walls, floors and everything else |
| speed × | Move speed from ×0.5 to ×10 |
| jump × | Jump height from ×1 to ×10 |
| unseen | Mobs ignore you |
| stealth | Players can't see you (moderation only; logged; chat off) |
| level | Set your level from 1 to 100 |
| heal | Full health and stamina |
| revive | Revive yourself or a party member |
| size × | Character size from ×0.5 to ×3 |
| blade shape | The Bound Blade takes the look of any sword |
| title | Show or hide "the Creator" above your name |

**Items**
| Power | What it does |
|---|---|
| give | Any item, any count, at any upgrade level (search the whole catalogue) |
| gild | Give yourself any amount of Gild |
| crystals | Crystals of any tier |
| scrolls | Protection Scrolls |
| materials | Every material, any count |
| catalysts | Any catalyst |
| relic | Any floor's relic |
| awaken | Awaken a relic into its mythic at once |
| max | Max the upgrade on the item you hold |
| copy | Copy an item (marked admin-made) |
| allow trade | Let one admin-made item be traded |
| clear bag | Empty your bag (asks to confirm) |

**World**
| Power | What it does |
|---|---|
| tp | Teleport to any floor, zone, boss, coordinates or a tap on the map |
| unlock all | Unlock every floor |
| time | Set the time of day, or freeze it |
| day length | Change how long a day lasts |
| fog | Fog thickness |
| light | Lighting moods: dawn, noon, dusk, night (all live light) |
| gravity × | Gravity from ×0.2 to ×2 |
| respawns | Override respawn timers on this floor |
| reset floor | Respawn everything on this floor |

**Spawn**
| Power | What it does |
|---|---|
| spawn | Any mob, mini-boss or boss, any number, where you point |
| wave | A wave of this floor's mobs |
| boss phase | Push a boss into its half-health phase |
| kill all | Kill everything within a radius |
| freeze minds | Stop every mob in place |
| aggro | Mobs ignore everyone, or chase everyone |
| chest | A chest of any tier |
| beam test | Show every loot beam and sound |

**Tuning**
| Power | What it does |
|---|---|
| edit | Live-edit any data value: odds, HP, damage, prices |
| save tuning | Write your edits to the server for everyone |
| rates | Global drop, EXP and Gild multipliers |
| event | Start or stop a timed event (for example double drops) |
| reload | Reload every data table |

**Players**
| Power | What it does |
|---|---|
| list | Everyone online: age group, floor, party, level |
| goto | Teleport to a player |
| bring | Bring a player to you |
| spectate | Watch a player's camera |
| inspect | See a player's bag and gear |
| grant | Give a player an item (asks for a reason) |
| take | Remove an item from a player (asks for a reason) |
| set level | Set a player's level (asks for a reason) |
| kick | Send a player back to the title screen |
| mute | Mute for 5 minutes to 7 days |
| ban | Ban for 1 day to forever |
| warn | Send a private warning |
| reports | Read and resolve reports |
| audit | Read the admin log |

**Debug**
| Power | What it does |
|---|---|
| hitboxes | Show hitboxes and hit windows |
| minds | Show every mob's state and its 0.4 s chase target |
| nav | Show the navmesh |
| collision | Show collision shapes |
| stats | Frame rate, frame time, memory, draw calls |
| net | Ping, packet loss, who is hosting |
| free camera | Fly the camera on its own |
| photo | Hide the HUD; depth of field; looks |
| slow motion | Game speed from ×0.05 to ×1 |
| step | Advance one frame while paused |
| spawns | Show spawn points and their timers |
| rolls | Show every loot roll as it happens |
| overview | See the whole floor from above |

**Server**
| Power | What it does |
|---|---|
| broadcast | A message to everyone, or to one room |
| message of the day | Shown at sign-in |
| maintenance | Close sign-ins to everyone but Barcode |
| restart room | Restart one live room |
| switches | Turn the arena, trading or chat on and off |
| backup | Snapshot the database now |

### 23.5 Rules for the powers
- Every admin action goes in the audit log: time, what, target, and for anything done to another player, a short reason the menu asks for.
- Admin-made items are marked and can't be traded unless the admin allows that one item.
- Stealth (hidden from players) is for moderation, is logged, and turns chat off while on.
- In teen rooms the admin can moderate (mute, kick, read reports) but doesn't chat or party there; the age rule holds for everyone.
- Cheats change only the admin's own character and the world copy the admin is in, unless a Players command names someone.

---

## 24. Loop3D engine work (D29, C08)
**Swordbound is a Loop3D project:** content in `projects/swordbound/` (a cover page `swordbound.looped` naming it and its first scene); reusable art in `library/` with cards; engine pieces in `engine/` that never mention Swordbound.

**Reuse what exists** (look before adding: one of everything): the walking body (climbs steps, stands on docks and bridges), skeletons with blending and IK, the camera (portrait-wide for phones), the sound synth, glTF (.glb) models, terrain and islands, live light and sky, film shots (for the opening tale), people (for NPCs), script events and timers.

**Add as general engine pieces, Loop3D's role-playing kit** (`docs/MECHANICS_UI.md` lists a role-playing kit among its planned kits):
1. Health and damage, with hit and death events, on any thing.
2. Hit windows from animation markers, and the melee test (reach and arc, once per target per swing).
3. Meters (stamina) and cooldowns.
4. Enemy minds: the data-driven state machine in 5.6.
5. Floating text (damage numbers) and bars (health, stamina, boss).
6. Items, inventory and equipment from data tables.
7. Loot tables with seeded rolls; pickups; tier beams.
8. Shops, crafting recipes and forge rules (odds, dismantle, fusion), all from data.
9. Day and night windows that scripts can ask about (dawn, noon, dusk, midnight).
10. Save and load.
11. Networking (P7): rooms, parties and host hand-over (section 22).

Engine rules that bind every piece: phone first (iPhone 15 Pro Max, Safari; every frame fits its budget), WebGPU only, live light only, from scratch (no outside engines or runtime libraries), free, text is the source.

**Server pieces (not engine):** the Swordbound server (section 22) lives in the project folder, not in `engine/`.

**Speed targets (phone first):** 60 fps on an iPhone 15 Pro Max in Safari in fields with 12 mobs and 4 players; at least 45 fps in the Bellwarden fight with 4 players and full effects; a floor loads in under 8 s on a good phone connection; under 1.2 GB of memory; at most 350k triangles and 24 animated characters in view; kits and plants drawn with instancing; under 30 KB/s of network per player. Loop3D's own phone budget (`perf/`, `docs/PIPELINE.md`) wins wherever it is stricter.

---

## 25. Data tables
Every number above lives in tables like these (JSON shown; in Loop3D use the engine's data format and readers, per `docs/LANGUAGE.md`).
```json
{"id":"w_kingsplitter","name":"Kingsplitter","kind":"weapon","class":"greatsword","rarity":"legendary","level":15,
 "damage":163,"crit":0.18,"perks":[],"tradeable":true,"model":"SM_W_Kingsplitter"}

{"id":"m_thicket_boar","name":"Thicket Boar","floor":1,"hp":50,"exp":4,"damage":10,"gild":[1,5],"respawn_s":30,
 "mind":{"notice_m":14,"chase_delay_s":0.4,"leash_m":35,"give_up_s":8,
         "attacks":[{"id":"charge","reach_m":3,"arc_deg":40,"windup_s":0.6,"active_s":0.3,"recover_s":0.8,"damage_x":1.0}]},
 "loot":"lt_thicket_boar","model":"SK_M_ThicketBoar","rig":"quadruped"}

{"id":"lt_gorran","rolls":[{"item":"w_bandits_cleaver","p":0.06},{"item":"a_coat_of_dusk","p":0.06},
 {"item":"s_bandit_kings_buckler","p":0.03},{"item":"w_silverbrook_katana","p":0.01},{"item":"w_kingsplitter","p":0.001},
 {"item":"mat_bandit_kings_seal","p":0.25},{"item":"cat_ember","p":0.02},{"item":"scroll_protect","p":0.03},
 {"item":"relic_greenhollow","p":0.0001}]}

{"odds":{"common":[100,90,80,70,60,50,42,35,28,22],"uncommon":"common",
 "rare":[100,92,84,76,68,60,52,45,39,33,28,23,19,15,12],
 "legendary":[100,92,85,78,71,64,57,51,45,40,35,30,26,22,18,15,12,10,8,6],
 "mythic":[100,90,80,70,62,55,48,42,37,32,28,24,21,18,15,13,11,9,8,7,6,5,4,3,2]},
 "per_level":{"common":0.04,"uncommon":0.04,"rare":0.04,"legendary":0.05,"mythic":0.06},
 "scroll_used":"on_fail_only","first_upgrade_safe":true}

{"recipes":[{"id":"cat_ember","in":{"mat_wolf_fang":3,"mat_ruin_shard":2,"mat_bandit_kings_seal":1},"out":{"cat_ember":1},"where":"grand_forge"},
 {"id":"fuse_legendary","in":{"crystal_rare":5,"any_catalyst":1},"out":{"crystal_legendary":1},"where":"grand_forge"}]}
```
**Tables:** items, mobs, loot, floors, zones and spawns, chests, skills, packs, odds, recipes, shops, npcs (lines), settings (formula constants from section 5), rites (secret; stored apart from anything players can read).

**The data pack** (`data/`, one JSON file per table; IDs follow the examples above):
| File | Holds | Entries |
|---|---|---|
| `items.json` | every item but the mythics | 306 |
| `floors.json` | floors, towns, zones, spawns (x, y from 0 to 1), chests, routes, music and kit IDs | 11 |
| `mobs.json` | every enemy, mini-boss and boss with mind, attacks, loot table, model and clips | 66 |
| `loot.json` | every loot table | 66 |
| `shops.json` | every shop and its stock | 6 |
| `skills.json` | section 6 | 11 |
| `packs.json` | section 7, with who drops each | 10 |
| `odds.json` | forge odds, caps and rules | 6 |
| `recipes.json` | catalysts, crafted items and fusion | 13 |
| `chests.json` | chest kinds and every placed chest | 3 |
| `npcs.json` | people, lines, models and clips | 18 |
| `exp.json` | EXP and health for levels 1–100 | 100 |
| `assets.json` | the asset manifest (section 19) | 238 |
| `anims.json` | every clip list | 5 |
| `sounds.json` | sound sets | 76 |
| `music.json` | every track | 39 |
| `admin.json` | every admin power | 84 |
| `decisions.json` | the decision log | 45 |
| `settings.json` | every formula constant | 20 |
| `rites_SECRET.json` | mythics and rites: server only | 9 |

---

## 26. Build order, tests and launch

### 26.1 Phases
| Phase | What | Size | Gate (the owner signs before the next) |
|---|---|---|---|
| P0 | Sign-off | XS | Done, 2 December 2026 |
| P1 | Loop3D's role-playing pieces and the combat prototype | M | Fighting a boar feels good |
| P2 | All five classes, the Level-21 skills, the touch layout | M | Each class plays differently |
| P3 | Items, loot, bag, forge, materials, saving on the device | M | The farm-to-forge loop works |
| P4 | Floor 1 and Lanternfall, the Wayfarer, the opening film | L | Town to boss in about 30 minutes, and farming is fun |
| P5 | Accounts, server saves, Barcode and the admin menu (Self, Items, World, Spawn, Tuning, Debug) | M | The owner signs in as Barcode on the phone and flies over Floor 1 |
| P6 | Floors 2–5, level cap 50, Heal, Rime Lance and Thousand Cuts, animation packs, gold chests, relics and rites 1–5, the mythic crystal | XL | Each floor passes the push-to-the-boss test |
| P7 | Live rooms: towns with other players, parties of four, chat and safety | L | Four test players clear Floor 3; teens and adults never meet |
| P8 | Anvilreach, Floors 7–10, level cap 100, fusion and catalysts, Verdant Ward and Mending Glow, relics and rites 7–10, the Echo Hall | XL | The full climb is playable |
| P9 | Arena, trading, the admin Players and Server tabs, every remaining asset, polish, balance, launch | L | Section 2 is true; the owner plays from the link |

### 26.2 Goals inside each phase (one at a time)
**P1** (each goal: show the owner, then wait for the go):
1. **Sword swing:** a grey stand-in hero swings a four-hit longsword combo at a training dummy that shows damage numbers. *Idea: a hit is wind-up, a short window where the blade counts, then recovery.* Done when: on the phone a tap swings (on a computer a click does); each swing's window shows one number; the combo resets after 0.8 s.
2. **Crits and weapon data:** the sword's damage and crit chance come from the item table; crits show as larger gold numbers at double damage. Done when: editing the table changes the numbers with no code change.
3. **Stamina, Block, Roll, Sprint:** a stamina bar; Block cuts damage by 75%; Roll dodges through attacks; Sprint drains stamina. Done when: all four work on touch and keyboard.
4. **The boar:** a Thicket Boar with health, a notice radius, the 0.4 s chase delay, a readable wind-up and a charge; it leashes home and heals. Done when: circling it makes its charges miss.
5. **Health, death, respawn:** the boar can hurt the hero; at 0 health the hero respawns at a Spire Gate stand-in. Done when: dying and coming back takes under 5 s.
6. **Camera:** shift-lock style camera, soft lock-on, portrait framing on the phone. Done when: the fight is easy to follow on the phone held upright.
- **P2:** each class's idle and combo → dual wielding → the five Level-21 skills and the skill bar → hit-stop and effects → the full touch layout → the damage-per-second balance pass.
- **P3:** item tables and equipping → loot rolls and beams → bag and equipment screens → Gild and the Novice Outfitter → dismantle and upgrade (persistence odds, scrolls used only on a fail) → materials and recipes → saving on the device.
- **P4:** the Wayfarer's model and rig → movement and longsword clips → customizer → Floor 1 kit → Floor 1 map → its six mobs, Alpha Fangmaw and Gorran → Lanternfall with its shops, forge, yard, inn and NPCs → the Spire Gate → the opening film → Floor 1 and town sound and music.
- **P5:** server and database → sign up and sign in → characters and server saves → Barcode's setup with the code → the admin tabs Self, Items, World, Spawn, Tuning and Debug.
- **P6:** Floors 2, 3, 4, 5, each in this order: kit, map, mobs, mini-bosses, boss, drops, trick, music; then Heal, Rime Lance, Thousand Cuts, the ten animation packs, gold chests, relics and rites, the mythic crystal.
- **P7:** rooms → towns with others → parties and hosting → chat, filter, Report, Block, Mute → the age-group rule everywhere → host hand-over.
- **P8:** Anvilreach → Floors 7, 8, 9, 10 as in P6 → fusion and catalysts → Verdant Ward and Mending Glow → the Echo Hall.
- **P9:** arena → trading → admin Players and Server tabs → every asset still missing → full balance pass → launch (26.5).

### 26.3 Acceptance tests
Automated wherever possible (the engine's test runner; simulations of thousands of swings, kills and upgrades); the rest by playtest.
| Test | Passes when |
|---|---|
| T01 | A rapier held on attack against the dummy lands 16 hits in 10 s (±1) |
| T02 | A hit counts only between `hit_on` and `hit_off`, and each target at most once per swing |
| T03 | Over 10,000 swings the crit rate is within 1% of the weapon's; a crit is exactly double |
| T04 | Blocking turns a 100-damage hit into 25; raising Block costs 5 stamina; it can't be raised again for 1 s |
| T05 | A hit inside a roll's 0.25 s window does nothing |
| T06 | Stamina refills 12 a second after 0.8 s without spending; at 0 the hero is winded until 20 |
| T07 | Circling a Thicket Boar at run speed makes 9 of 10 charges miss |
| T08 | A mob that leashes walks home and heals to full |
| T09 | Leaping Slash with a 100-damage katana deals 330 (660 on a crit) |
| T10 | Dual wielding uses the average of the two blades |
| T11 | Level-ups happen exactly at the totals in `data/exp.json` |
| T12 | Gear above the player's level can't be equipped |
| T13 | Health = 100 + 10 × level + defense |
| T14 | Over 1,000,000 simulated kills every drop rate is within 5% (relative) of its value |
| T15 | Each contributor rolls on their own; a non-contributor rolls nothing |
| T16 | Legendary and mythic drops show a beam, play their sound and post the server message |
| T17 | The server rejects a save holding an item with no valid origin |
| T18 | +1 never fails |
| T19 | Over 100,000 simulated upgrades each step's success rate is within 1% of the table |
| T20 | A fail without a scroll drops one level; with a scroll keeps the level and uses the scroll; a success keeps the scroll |
| T21 | No item ever passes its tier's cap |
| T22 | Every recipe uses exactly its inputs; Legendary fusion needs a catalyst |
| T23 | The mythic crystal and every rite work only as Appendix S says, and no player-facing text gives them away beyond the listed hints |
| T24 | Each boss unlocks the next floor for every contributor |
| T25 | Respawns: mobs 30 s (20 s in Sunscar's palace), mini-bosses 45 s, bosses 90 s |
| T26 | Every dungeon trick in section 13 works |
| T27 | A new player reaches Gorran in 25–35 minutes (playtest) |
| T28 | Every shop sells its listed stock at its listed price; selling pays the rule |
| T29 | Sign-up refuses under-13s; 13–17 join the teen group, 18+ the adult group |
| T30 | Sign-in limits work; tokens expire as set; "log out everywhere" works |
| T31 | Saves survive logging out, clearing the browser and changing device |
| T32 | A teen and an adult can never share a room, party, chat, trade or match, by any path |
| T33 | Trades are all or nothing; untradeable items can't be added |
| T34 | When the host leaves, another member hosts within 5 s |
| T35 | The chat filter blocks slurs, phone numbers, emails, addresses and handles |
| T36 | The admin menu never appears for other accounts, and the server refuses their admin commands |
| T37 | Admin sign-in needs the password and the 6-digit code; admin sessions end after 12 hours |
| T38 | Every admin action is in the audit log with time, target and reason |
| T39 | Every power in 23.4 works as described |
| T40 | 60 fps in Floor 1's fields and at least 45 fps in the Bellwarden fight with four players, on an iPhone 15 Pro Max |
| T41 | A floor loads in under 8 s on a good phone connection |
| T42 | No SB2 name, model, texture, sound, music or text appears anywhere in the build (search for every name in Appendix R and the "was" columns) |
| T43 | Every asset in section 19 and Appendix I exists, passes 17.6 and has its library card |
| T44 | The Bound Blade exists exactly once, on Barcode's character, and can take every sword's look |

### 26.4 The owner's playtest at each gate
Open the link on the iPhone. Play what the gate names for 15 minutes. Answer three questions: is it fun, is anything confusing, does anything look wrong? Fix what's found before the next phase starts.

### 26.5 Launch: ready to open and play
1. Every test in 26.3 passes.
2. The player is published through Loop3D's publish flow, and Swordbound opens from its link.
3. The server runs on Cloudflare's free tier, limits checked, with a daily backup.
4. The owner does the first-launch steps (section 27) and signs in as Barcode.
5. A last playtest on the iPhone: sign in, watch the tale, reach Gorran, open the admin menu, fly over Floor 10, give the Creator Kingsplitter +20, party with a test account.
6. The owner gets one link and one line: "Open this in Safari and sign in as Barcode."

---

## 27. Owner steps and open choices

**Owner steps** (the only things the owner does; each explained tap by tap when it comes up):
1. **Cloudflare (Phase 5):** use the Cloudflare account from Bar3D's room, or make a free one, and save an access token as a GitHub secret so deploys run on their own. Never paste it into a chat.
2. **First launch (Phase 5):** open the setup link once, set Barcode's password, and add the 6-digit code to the iPhone's Passwords app.
3. **Playtests** at each gate (26.4).

**Open choices** (these defaults hold until the owner says otherwise):
- Mythics and relics stay untradeable.
- Towns show other players (up to 16, same age group).
- No timed events (the admin can start one at any time).

---

## 28. Decision log (signed off 2 December 2026)
| ID | Decision | Where |
|---|---|---|
| D01 | Rebuild the classic era (2017–2019); later additions stay out | 1, Appendix R |
| D02 | Copy systems and numbers; all names and art original | 0, 17.5 |
| D03 | Title: Swordbound | 3 |
| D04 | Classic combat rules | 4, 5 |
| D05 | Mobs you can loop; readable wind-ups | 5.6 |
| D06 | Classic five weapon classes | 5.4 |
| D07 | Classic skills plus Heal at Lv 50 and rare skill drops | 6 |
| D08 | Animation packs | 7, 13 |
| D09 | Levels and stats; the cap reaches 100 at Floor 10 | 8 |
| D10 | Classic drop odds plus one 0.01% mythic per floor | 9 |
| D11 | Personal loot rolls; no pity; legendary counter and beams | 9.3 |
| D12 | Forge rules | 10 |
| D13 | Persistence odds table | 10.2 |
| D14 | Crystal fusion at Anvilreach | 10.4, 14.2 |
| D15 | Chests with SB2's tiers and timers | 11 |
| D16 | The floor slate | 12.2 |
| D17 | Every floor is one push | 12.1 |
| D18 | Floor 1 map | 13.1 |
| D19 | Bosses with move-sets | 12.4, 13 |
| D20 | Lanternfall and its shops | 14.1, 16 |
| D21 | A walk-in forge | 10.6 |
| D22 | The NPC cast | 15 |
| D23 | Anvilreach | 14.2 |
| D24 | Economy: Gild and SB2's price ladder | 16 |
| D25 | The Wayfarer with a customizer | 17.1 |
| D26 | Stylized hand-painted art | 17.2 |
| D27 | Blender standards | 17.3–17.6 |
| D28 | Animation list | 18 |
| D29 | Engine: Loop3D | 24 |
| D30 | PC first, iPhone after the slice; every goal still works on touch | 0, 4 |
| D31 | Co-op parties, host-run | 22.4, 22.5 |
| D32 | Roadmap and gates | 26 |
| C01 | Declined; replaced by the owner's Tale of the Bound Blade | 3 |
| C02 | Protection Scrolls used up only on a fail | 10.2 |
| C03 | Steeper persistence curve | 10.2 |
| C04 | Fusion: simple, then a catalyst, then a secret | 10.4 |
| C05 | Floor materials and catalysts | 10.5, 13 |
| C06 | Mythics: dormant relics awakened by hidden rites | 9.4, Appendix S |
| C07 | Heal and four rare skills | 6 |
| C08 | Swordbound as a Loop3D project; engine pieces as the role-playing kit | 24 |
| N01 | Accounts, server saves, 13+, teens and adults apart | 22 |
| N02 | Barcode is the only admin, with the full admin menu | 23 |
| N03 | The Creator is Barcode's character and holds the Bound Blade | 3, 23.1 |
| N04 | The finished game: all floors, both towns, online play, admin, playable from one link | 2 |
| N05 | Every asset made for Swordbound; nothing reused from elsewhere | 17.5 |

---

## Appendix S. Mythic rites: SECRET (keep out of every player-facing text, menu, hint list and help page)
| Floor | Relic | Awakens into | Rite |
|---|---|---|---|
| 1 | Greenhollow Relic | Verdant Oath (longsword) | Carry it and a Fangmaw Pelt to the standing stones on Fang Isle at dawn; stay in the ring 30 s without being hit |
| 2 | Emberleaf Relic | Hive Queen's Sting (rapier) | Set it in the tower's topmost torch at dusk while carrying 5 Wasp Stingers |
| 3 | Frostmantle Relic | Rimefang (katana) | Have it in your bag when you land the final blow on Kyrr during his blizzard |
| 4 | Verdant Deep Relic | Lion's Mane (greatsword) | Defeat Saberjaw while all four Lion Guards still stand |
| 5 | Sunscar Relic | Mirage Edge (longsword) | Carry it from the scorpion den to the oasis at noon without rolling |
| 7 | Murkcap Relic | Sporeheart (greatsword) | Stand 10 s in one of Sporegut's spore clouds while he splits |
| 8 | Bloomcrest Relic | Griffin's Feather (rapier) | Ride the highest wind lift at dawn and drop it into the griffin roost |
| 9 | Cinderwrath Relic | Toll of Ash (katana) | Ring the three bells in reverse order with it in hand |
| 10 | Duskveil Relic | Last Lamp (longsword) | Walk the lamp path at midnight and keep every lamp lit |
**Mythic crystal (the only source):** at midnight, quench a Legendary crystal in Lanternfall's quench pool while holding an awakened mythic → 1 Mythic crystal (the Legendary crystal is used up).
**Hints only through lore:** one inscription per floor (Floor 1, on the Old Wall: "Where the fang sleeps, the green wakes at first light."), a riddle from Gatewarden Oro after each boss falls, and Brannoc's "Some steel only listens at midnight."

**Every mythic** (Mythic tier: +25 cap, 6% a level; damage matches the bearer's level, shown here at its floor's top level; stored only in `data/rites_SECRET.json`, sent to a player only after their awakening)
| Floor | Relic | Mythic | Class | Effect | Damage | Crit | Look (model brief) |
|---|---|---|---|---|---|---|---|
| 1 | Greenhollow Relic | Verdant Oath | longsword | Every fourth hit bursts into thorns: +40% damage to everything within 2 m | 94 at Lv 12 | 12% | A longsword whose blade is a living vine braided around green crystal; leaves unfurl when it hits; a one-of-a-kind silhouette with an animated glow |
| 2 | Emberleaf Relic | Hive Queen's Sting | rapier | Every crit plants a sting: the target takes 15% of that hit again over 3 s | 227 at Lv 22 | 11% | An amber rapier with a see-through wing guard that buzzes when drawn; a one-of-a-kind silhouette with an animated glow |
| 3 | Frostmantle Relic | Rimefang | katana | Every third hit freezes a normal mob for 0.5 s; bosses are slowed 15% for 2 s | 530 at Lv 30 | 15% | A katana of frozen mist; frost crawls along its edge and your breath fogs around it; a one-of-a-kind silhouette with an animated glow |
| 4 | Verdant Deep Relic | Lion's Mane | greatsword | At half health or below your hits roar: +25% damage and a small knockback | 1,354 at Lv 40 | 18% | A golden greatsword whose mane-shaped guard bristles and glows when you are hurt; a one-of-a-kind silhouette with an animated glow |
| 5 | Sunscar Relic | Mirage Edge | longsword | Rolling leaves a mirage of you for 2 s that mobs attack instead | 1,364 at Lv 50 | 12% | A longsword that shimmers like heat haze; its outline doubles as it moves; a one-of-a-kind silhouette with an animated glow |
| 7 | Murkcap Relic | Sporeheart | greatsword | Kills release a healing cloud: allies inside regain 2% health a second for 4 s | 3,219 at Lv 62 | 18% | A greatsword with a glowing violet fungal core that pulses like a heart; a one-of-a-kind silhouette with an animated glow |
| 8 | Bloomcrest Relic | Griffin's Feather | rapier | Your rolls become short glides: 6 m instead of 4 m, and you take no fall damage | 2,499 at Lv 75 | 11% | A white rapier shaped like a long flight feather, light as air; a one-of-a-kind silhouette with an animated glow |
| 9 | Cinderwrath Relic | Toll of Ash | katana | Every tenth hit tolls: a ring of fire deals 100% damage around you | 4,432 at Lv 88 | 15% | A charcoal katana with an ember-red edge; a bell rings faintly on every tenth swing; a one-of-a-kind silhouette with an animated glow |
| 10 | Duskveil Relic | Last Lamp | longsword | Carries its own light: lamps you pass relight, darkness never blinds you, +10% damage at night | 5,408 at Lv 100 | 12% | A longsword with a small caged flame set in its crossguard that lights the dark around you; a one-of-a-kind silhouette with an animated glow |

---

## Appendix R. Reference: how classic SB2 worked (for understanding only, never content)
- **Hub:** players spawn in a town with three level-banded shops (Lv 1–12, 15–21, 36–43), a common-crystal trader in an alley, a forge and damage dummies.
- **Progress:** beat a floor's boss to unlock the next floor; teleport between unlocked floors. Level cap 35 in Early Access (3 floors), 85 when Floor 9 shipped (April 2018).
- **Floor shape:** open field → side mini-boss area → dungeon → boss room with guards. Floor 1: a wolf mini-boss on an island off the beach; a maze leads to a hall where three knights guard the boss. Floor 2: follow white torches through a tower maze.
- **Respawns:** mobs ~30 s, mini-bosses 45 s, bosses 90 s.
- **Combat:** click attacks with per-class speed (rapier: 16 hits per 10 s); crits double damage; skills spend a share of one stamina bar; Block −75% damage; Sprint and Roll. Mobs move to where you were a moment ago, so circling beats them; a mob you flee from heals.
- **Classes:** the weapon is the class: longsword (two can be dual-wielded; damage averages), greatsword, katana, rapier.
- **Skills:** Block at Lv 1; one weapon skill at Lv 21 per class (multipliers 275–330%), each 35% stamina, 2 s cooldown.
- **Gear:** weapons have level, damage, crit. Armor and shields add "defense", which works as extra health; some carry regen perks or penalties.
- **Loot:** Common, Uncommon, Rare, Legendary; legendaries about 1 in 1,000; each boss item had its own odds (6% / 3% / 1%). Every boss can drop a shield.
- **Forge:** dismantle gear into a crystal of its rarity; upgrade with matching crystals; caps +10 / +15 / +20; first upgrade never fails; a fail drops one level; Protection Scrolls prevent it but were used up either way. Odds originally ran from 100% down to 10%.
- **Social:** parties of up to four show each other's health and can't hurt each other; EXP, currency and drops aren't shared. An arena hosted PvP and trading. Currency had no cap.
- **Later additions we leave out (D01):** Burst/Tribute tiers, burst crafting, auras, blessings and curses, daily quests, boss damage caps, wave mode, uniform 2023 drop tables, Floor 1 remasters, currency cap, paid shops. (We *do* take Heal and rare skill drops, D07, and crystal fusion, D14.)

---

## Appendix I. Item catalogue
Every item in the game with its numbers and its model. Damage and defense follow 5.5; buy prices come from section 16; sell values are 20% of a common's price at that level, ×1.5 Uncommon, ×2.5 Rare, ×5 Legendary (other sell values: 16.4). Mythic weapons are listed only in Appendix S, because they are secret.
**306 items.**

### I.1 Shop gear (73)
| ID | Name | Kind | Tier | Lv | Damage / defense | Crit | Perk | From | Buy | Sell | Model | Brief |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| a_iron_armor | Iron Armor | armor | Common | 1 | 11 def | — | — | Novice Outfitter, 100 Gild | 100 | 20 | SK_A_IronArmor | a body armor set (chest, shoulders, arms, legs) with three dye zones: dull grey iron, plain leather grip; plain shop steel |
| a_bronze_armor | Bronze Armor | armor | Common | 5 | 28 def | — | — | Novice Outfitter, 255 Gild | 255 | 50 | SK_A_BronzeArmor | a body armor set (chest, shoulders, arms, legs) with three dye zones: warm bronze, cord-wrapped grip; plain shop steel |
| a_steel_armor | Steel Armor | armor | Common | 9 | 67 def | — | — | Novice Outfitter, 450 Gild | 450 | 90 | SK_A_SteelArmor | a body armor set (chest, shoulders, arms, legs) with three dye zones: bright steel with a fuller; plain shop steel |
| a_ashen_armor | Ashen Armor | armor | Common | 12 | 111 def | — | — | Journeyman Armory, 710 Gild | 710 | 140 | SK_A_AshenArmor | a body armor set (chest, shoulders, arms, legs) with three dye zones: pale grey steel with an ash-wood grip; plain shop steel |
| a_silver_armor | Silver Armor | armor | Common | 15 | 168 def | — | — | Journeyman Armory, 1,100 Gild | 1,100 | 220 | SK_A_SilverArmor | a body armor set (chest, shoulders, arms, legs) with three dye zones: polished, lightly engraved; plain shop steel |
| a_cobalt_armor | Cobalt Armor | armor | Common | 18 | 237 def | — | — | Journeyman Armory, 1,750 Gild | 1,750 | 350 | SK_A_CobaltArmor | a body armor set (chest, shoulders, arms, legs) with three dye zones: blue-tinted steel; plain shop steel |
| a_blacksteel_armor | Blacksteel Armor | armor | Common | 21 | 319 def | — | — | Journeyman Armory, 2,750 Gild | 2,750 | 550 | SK_A_BlacksteelArmor | a body armor set (chest, shoulders, arms, legs) with three dye zones: black steel with a red edge; plain shop steel |
| a_moonsteel_armor | Moonsteel Armor | armor | Common | 36 | 917 def | — | — | Veteran Arsenal, 9,000 Gild | 9,000 | 1,800 | SK_A_MoonsteelArmor | a body armor set (chest, shoulders, arms, legs) with three dye zones: pale blue-white steel with a crescent motif; plain shop steel |
| a_starforged_armor | Starforged Armor | armor | Common | 43 | 1,304 def | — | — | Veteran Arsenal, 18,000 Gild | 18,000 | 3,600 | SK_A_StarforgedArmor | a body armor set (chest, shoulders, arms, legs) with three dye zones: dark steel flecked with tiny stars; plain shop steel |
| a_anvilborn_armor | Anvilborn Armor | armor | Common | 50 | 1,760 def | — | — | Armor Hall, 42,350 Gild | 42,350 | 8,470 | SK_A_AnvilbornArmor | a body armor set (chest, shoulders, arms, legs) with three dye zones: hammered steel with rivets; plain shop steel |
| a_emberforged_armor | Emberforged Armor | armor | Common | 55 | 2,128 def | — | — | Armor Hall, 78,000 Gild | 78,000 | 15,600 | SK_A_EmberforgedArmor | a body armor set (chest, shoulders, arms, legs) with three dye zones: steel with glowing seams; plain shop steel |
| a_runed_armor | Runed Armor | armor | Common | 60 | 2,530 def | — | — | Armor Hall, 143,750 Gild | 143,750 | 28,750 | SK_A_RunedArmor | a body armor set (chest, shoulders, arms, legs) with three dye zones: steel with inlaid runes; plain shop steel |
| a_crowned_armor | Crowned Armor | armor | Common | 65 | 2,968 def | — | — | Armor Hall, 264,850 Gild | 264,850 | 52,970 | SK_A_CrownedArmor | a body armor set (chest, shoulders, arms, legs) with three dye zones: a crown-shaped guard and gold trim; plain shop steel |
| c_anvilborn_charm | Anvilborn Charm | charm | Common | 50 | 528 def | — | +3% health regen | Armor Hall, 42,350 Gild | 42,350 | 8,470 | SM_C_AnvilbornCharm | a charm about 8 cm across, hung from the belt: hammered steel with rivets; plain shop steel |
| c_runed_charm | Runed Charm | charm | Common | 60 | 759 def | — | +3% stamina regen | Armor Hall, 143,750 Gild | 143,750 | 28,750 | SM_C_RunedCharm | a charm about 8 cm across, hung from the belt: steel with inlaid runes; plain shop steel |
| s_iron_buckler | Iron Buckler | shield | Common | 8 | 33 def | — | — | Novice Outfitter, 400 Gild | 400 | 80 | SM_S_IronBuckler | a small shield worn on the off arm: dull grey iron, riveted rim; plain shop steel |
| s_silver_shield | Silver Shield | shield | Common | 15 | 101 def | — | — | Journeyman Armory, 1,100 Gild | 1,100 | 220 | SM_S_SilverShield | a small shield worn on the off arm: polished, lightly engraved; plain shop steel |
| s_blacksteel_shield | Blacksteel Shield | shield | Common | 21 | 191 def | — | — | Journeyman Armory, 2,750 Gild | 2,750 | 550 | SM_S_BlacksteelShield | a small shield worn on the off arm: black steel with a red edge; plain shop steel |
| s_starforged_shield | Starforged Shield | shield | Common | 43 | 783 def | — | — | Veteran Arsenal, 18,000 Gild | 18,000 | 3,600 | SM_S_StarforgedShield | a small shield worn on the off arm: dark steel flecked with tiny stars; plain shop steel |
| s_emberforged_shield | Emberforged Shield | shield | Common | 55 | 1,277 def | — | — | Armor Hall, 78,000 Gild | 78,000 | 15,600 | SM_S_EmberforgedShield | a small shield worn on the off arm: steel with glowing seams; plain shop steel |
| s_crowned_shield | Crowned Shield | shield | Common | 65 | 1,781 def | — | — | Armor Hall, 264,850 Gild | 264,850 | 52,970 | SM_S_CrownedShield | a small shield worn on the off arm: a crown-shaped guard and gold trim; plain shop steel |
| w_iron_greatsword | Iron Greatsword | greatsword | Common | 1 | 10 dmg | 18% | — | Novice Outfitter, 100 Gild | 100 | 20 | SM_W_IronGreatsword | a broad two-handed greatsword about 1.6 m long: dull grey iron, plain leather grip; plain shop steel |
| w_iron_katana | Iron Katana | katana | Common | 1 | 7 dmg | 15% | — | Novice Outfitter, 100 Gild | 100 | 20 | SM_W_IronKatana | a curved single-edged katana with a round guard: dull grey iron, plain leather grip; plain shop steel |
| w_iron_longsword | Iron Longsword | longsword | Common | 1 | 6 dmg | 12% | — | Novice Outfitter, 100 Gild | 100 | 20 | SM_W_IronLongsword | a straight one-handed longsword about 1 m long: dull grey iron, plain leather grip; plain shop steel |
| w_iron_rapier | Iron Rapier | rapier | Common | 1 | 5 dmg | 11% | — | Novice Outfitter, 100 Gild | 100 | 20 | SM_W_IronRapier | a thin thrusting rapier with a swept hilt: dull grey iron, plain leather grip; plain shop steel |
| w_bronze_greatsword | Bronze Greatsword | greatsword | Common | 5 | 17 dmg | 18% | — | Novice Outfitter, 255 Gild | 255 | 50 | SM_W_BronzeGreatsword | a broad two-handed greatsword about 1.6 m long: warm bronze, cord-wrapped grip; plain shop steel |
| w_bronze_katana | Bronze Katana | katana | Common | 5 | 12 dmg | 15% | — | Novice Outfitter, 255 Gild | 255 | 50 | SM_W_BronzeKatana | a curved single-edged katana with a round guard: warm bronze, cord-wrapped grip; plain shop steel |
| w_bronze_longsword | Bronze Longsword | longsword | Common | 5 | 11 dmg | 12% | — | Novice Outfitter, 255 Gild | 255 | 50 | SM_W_BronzeLongsword | a straight one-handed longsword about 1 m long: warm bronze, cord-wrapped grip; plain shop steel |
| w_bronze_rapier | Bronze Rapier | rapier | Common | 5 | 9 dmg | 11% | — | Novice Outfitter, 255 Gild | 255 | 50 | SM_W_BronzeRapier | a thin thrusting rapier with a swept hilt: warm bronze, cord-wrapped grip; plain shop steel |
| w_steel_greatsword | Steel Greatsword | greatsword | Common | 9 | 35 dmg | 18% | — | Novice Outfitter, 450 Gild | 450 | 90 | SM_W_SteelGreatsword | a broad two-handed greatsword about 1.6 m long: bright steel with a fuller; plain shop steel |
| w_steel_katana | Steel Katana | katana | Common | 9 | 24 dmg | 15% | — | Novice Outfitter, 450 Gild | 450 | 90 | SM_W_SteelKatana | a curved single-edged katana with a round guard: bright steel with a fuller; plain shop steel |
| w_steel_longsword | Steel Longsword | longsword | Common | 9 | 23 dmg | 12% | — | Novice Outfitter, 450 Gild | 450 | 90 | SM_W_SteelLongsword | a straight one-handed longsword about 1 m long: bright steel with a fuller; plain shop steel |
| w_steel_rapier | Steel Rapier | rapier | Common | 9 | 19 dmg | 11% | — | Novice Outfitter, 450 Gild | 450 | 90 | SM_W_SteelRapier | a thin thrusting rapier with a swept hilt: bright steel with a fuller; plain shop steel |
| w_ashen_greatsword | Ashen Greatsword | greatsword | Common | 12 | 55 dmg | 18% | — | Journeyman Armory, 710 Gild | 710 | 140 | SM_W_AshenGreatsword | a broad two-handed greatsword about 1.6 m long: pale grey steel with an ash-wood grip; plain shop steel |
| w_ashen_katana | Ashen Katana | katana | Common | 12 | 38 dmg | 15% | — | Journeyman Armory, 710 Gild | 710 | 140 | SM_W_AshenKatana | a curved single-edged katana with a round guard: pale grey steel with an ash-wood grip; plain shop steel |
| w_ashen_longsword | Ashen Longsword | longsword | Common | 12 | 36 dmg | 12% | — | Journeyman Armory, 710 Gild | 710 | 140 | SM_W_AshenLongsword | a straight one-handed longsword about 1 m long: pale grey steel with an ash-wood grip; plain shop steel |
| w_ashen_rapier | Ashen Rapier | rapier | Common | 12 | 29 dmg | 11% | — | Journeyman Armory, 710 Gild | 710 | 140 | SM_W_AshenRapier | a thin thrusting rapier with a swept hilt: pale grey steel with an ash-wood grip; plain shop steel |
| w_silver_greatsword | Silver Greatsword | greatsword | Common | 15 | 81 dmg | 18% | — | Journeyman Armory, 1,100 Gild | 1,100 | 220 | SM_W_SilverGreatsword | a broad two-handed greatsword about 1.6 m long: polished, lightly engraved; plain shop steel |
| w_silver_katana | Silver Katana | katana | Common | 15 | 56 dmg | 15% | — | Journeyman Armory, 1,100 Gild | 1,100 | 220 | SM_W_SilverKatana | a curved single-edged katana with a round guard: polished, lightly engraved; plain shop steel |
| w_silver_longsword | Silver Longsword | longsword | Common | 15 | 53 dmg | 12% | — | Journeyman Armory, 1,100 Gild | 1,100 | 220 | SM_W_SilverLongsword | a straight one-handed longsword about 1 m long: polished, lightly engraved; plain shop steel |
| w_silver_rapier | Silver Rapier | rapier | Common | 15 | 43 dmg | 11% | — | Journeyman Armory, 1,100 Gild | 1,100 | 220 | SM_W_SilverRapier | a thin thrusting rapier with a swept hilt: polished, lightly engraved; plain shop steel |
| w_cobalt_greatsword | Cobalt Greatsword | greatsword | Common | 18 | 113 dmg | 18% | — | Journeyman Armory, 1,750 Gild | 1,750 | 350 | SM_W_CobaltGreatsword | a broad two-handed greatsword about 1.6 m long: blue-tinted steel; plain shop steel |
| w_cobalt_katana | Cobalt Katana | katana | Common | 18 | 78 dmg | 15% | — | Journeyman Armory, 1,750 Gild | 1,750 | 350 | SM_W_CobaltKatana | a curved single-edged katana with a round guard: blue-tinted steel; plain shop steel |
| w_cobalt_longsword | Cobalt Longsword | longsword | Common | 18 | 73 dmg | 12% | — | Journeyman Armory, 1,750 Gild | 1,750 | 350 | SM_W_CobaltLongsword | a straight one-handed longsword about 1 m long: blue-tinted steel; plain shop steel |
| w_cobalt_rapier | Cobalt Rapier | rapier | Common | 18 | 60 dmg | 11% | — | Journeyman Armory, 1,750 Gild | 1,750 | 350 | SM_W_CobaltRapier | a thin thrusting rapier with a swept hilt: blue-tinted steel; plain shop steel |
| w_blacksteel_greatsword | Blacksteel Greatsword | greatsword | Common | 21 | 150 dmg | 18% | — | Journeyman Armory, 2,750 Gild | 2,750 | 550 | SM_W_BlacksteelGreatsword | a broad two-handed greatsword about 1.6 m long: black steel with a red edge; plain shop steel |
| w_blacksteel_katana | Blacksteel Katana | katana | Common | 21 | 103 dmg | 15% | — | Journeyman Armory, 2,750 Gild | 2,750 | 550 | SM_W_BlacksteelKatana | a curved single-edged katana with a round guard: black steel with a red edge; plain shop steel |
| w_blacksteel_longsword | Blacksteel Longsword | longsword | Common | 21 | 98 dmg | 12% | — | Journeyman Armory, 2,750 Gild | 2,750 | 550 | SM_W_BlacksteelLongsword | a straight one-handed longsword about 1 m long: black steel with a red edge; plain shop steel |
| w_blacksteel_rapier | Blacksteel Rapier | rapier | Common | 21 | 80 dmg | 11% | — | Journeyman Armory, 2,750 Gild | 2,750 | 550 | SM_W_BlacksteelRapier | a thin thrusting rapier with a swept hilt: black steel with a red edge; plain shop steel |
| w_moonsteel_greatsword | Moonsteel Greatsword | greatsword | Common | 36 | 424 dmg | 18% | — | Veteran Arsenal, 9,000 Gild | 9,000 | 1,800 | SM_W_MoonsteelGreatsword | a broad two-handed greatsword about 1.6 m long: pale blue-white steel with a crescent motif; plain shop steel |
| w_moonsteel_katana | Moonsteel Katana | katana | Common | 36 | 291 dmg | 15% | — | Veteran Arsenal, 9,000 Gild | 9,000 | 1,800 | SM_W_MoonsteelKatana | a curved single-edged katana with a round guard: pale blue-white steel with a crescent motif; plain shop steel |
| w_moonsteel_longsword | Moonsteel Longsword | longsword | Common | 36 | 275 dmg | 12% | — | Veteran Arsenal, 9,000 Gild | 9,000 | 1,800 | SM_W_MoonsteelLongsword | a straight one-handed longsword about 1 m long: pale blue-white steel with a crescent motif; plain shop steel |
| w_moonsteel_rapier | Moonsteel Rapier | rapier | Common | 36 | 225 dmg | 11% | — | Veteran Arsenal, 9,000 Gild | 9,000 | 1,800 | SM_W_MoonsteelRapier | a thin thrusting rapier with a swept hilt: pale blue-white steel with a crescent motif; plain shop steel |
| w_starforged_greatsword | Starforged Greatsword | greatsword | Common | 43 | 600 dmg | 18% | — | Veteran Arsenal, 18,000 Gild | 18,000 | 3,600 | SM_W_StarforgedGreatsword | a broad two-handed greatsword about 1.6 m long: dark steel flecked with tiny stars; plain shop steel |
| w_starforged_katana | Starforged Katana | katana | Common | 43 | 412 dmg | 15% | — | Veteran Arsenal, 18,000 Gild | 18,000 | 3,600 | SM_W_StarforgedKatana | a curved single-edged katana with a round guard: dark steel flecked with tiny stars; plain shop steel |
| w_starforged_longsword | Starforged Longsword | longsword | Common | 43 | 390 dmg | 12% | — | Veteran Arsenal, 18,000 Gild | 18,000 | 3,600 | SM_W_StarforgedLongsword | a straight one-handed longsword about 1 m long: dark steel flecked with tiny stars; plain shop steel |
| w_starforged_rapier | Starforged Rapier | rapier | Common | 43 | 319 dmg | 11% | — | Veteran Arsenal, 18,000 Gild | 18,000 | 3,600 | SM_W_StarforgedRapier | a thin thrusting rapier with a swept hilt: dark steel flecked with tiny stars; plain shop steel |
| w_anvilborn_greatsword | Anvilborn Greatsword | greatsword | Common | 50 | 808 dmg | 18% | — | Weapon Hall, 42,350 Gild | 42,350 | 8,470 | SM_W_AnvilbornGreatsword | a broad two-handed greatsword about 1.6 m long: hammered steel with rivets; plain shop steel |
| w_anvilborn_katana | Anvilborn Katana | katana | Common | 50 | 555 dmg | 15% | — | Weapon Hall, 42,350 Gild | 42,350 | 8,470 | SM_W_AnvilbornKatana | a curved single-edged katana with a round guard: hammered steel with rivets; plain shop steel |
| w_anvilborn_longsword | Anvilborn Longsword | longsword | Common | 50 | 525 dmg | 12% | — | Weapon Hall, 42,350 Gild | 42,350 | 8,470 | SM_W_AnvilbornLongsword | a straight one-handed longsword about 1 m long: hammered steel with rivets; plain shop steel |
| w_anvilborn_rapier | Anvilborn Rapier | rapier | Common | 50 | 430 dmg | 11% | — | Weapon Hall, 42,350 Gild | 42,350 | 8,470 | SM_W_AnvilbornRapier | a thin thrusting rapier with a swept hilt: hammered steel with rivets; plain shop steel |
| w_emberforged_greatsword | Emberforged Greatsword | greatsword | Common | 55 | 976 dmg | 18% | — | Weapon Hall, 78,000 Gild | 78,000 | 15,600 | SM_W_EmberforgedGreatsword | a broad two-handed greatsword about 1.6 m long: steel with glowing seams; plain shop steel |
| w_emberforged_katana | Emberforged Katana | katana | Common | 55 | 670 dmg | 15% | — | Weapon Hall, 78,000 Gild | 78,000 | 15,600 | SM_W_EmberforgedKatana | a curved single-edged katana with a round guard: steel with glowing seams; plain shop steel |
| w_emberforged_longsword | Emberforged Longsword | longsword | Common | 55 | 633 dmg | 12% | — | Weapon Hall, 78,000 Gild | 78,000 | 15,600 | SM_W_EmberforgedLongsword | a straight one-handed longsword about 1 m long: steel with glowing seams; plain shop steel |
| w_emberforged_rapier | Emberforged Rapier | rapier | Common | 55 | 519 dmg | 11% | — | Weapon Hall, 78,000 Gild | 78,000 | 15,600 | SM_W_EmberforgedRapier | a thin thrusting rapier with a swept hilt: steel with glowing seams; plain shop steel |
| w_runed_greatsword | Runed Greatsword | greatsword | Common | 60 | 1,160 dmg | 18% | — | Weapon Hall, 143,750 Gild | 143,750 | 28,750 | SM_W_RunedGreatsword | a broad two-handed greatsword about 1.6 m long: steel with inlaid runes; plain shop steel |
| w_runed_katana | Runed Katana | katana | Common | 60 | 796 dmg | 15% | — | Weapon Hall, 143,750 Gild | 143,750 | 28,750 | SM_W_RunedKatana | a curved single-edged katana with a round guard: steel with inlaid runes; plain shop steel |
| w_runed_longsword | Runed Longsword | longsword | Common | 60 | 753 dmg | 12% | — | Weapon Hall, 143,750 Gild | 143,750 | 28,750 | SM_W_RunedLongsword | a straight one-handed longsword about 1 m long: steel with inlaid runes; plain shop steel |
| w_runed_rapier | Runed Rapier | rapier | Common | 60 | 617 dmg | 11% | — | Weapon Hall, 143,750 Gild | 143,750 | 28,750 | SM_W_RunedRapier | a thin thrusting rapier with a swept hilt: steel with inlaid runes; plain shop steel |
| w_crowned_greatsword | Crowned Greatsword | greatsword | Common | 65 | 1,360 dmg | 18% | — | Weapon Hall, 264,850 Gild | 264,850 | 52,970 | SM_W_CrownedGreatsword | a broad two-handed greatsword about 1.6 m long: a crown-shaped guard and gold trim; plain shop steel |
| w_crowned_katana | Crowned Katana | katana | Common | 65 | 933 dmg | 15% | — | Weapon Hall, 264,850 Gild | 264,850 | 52,970 | SM_W_CrownedKatana | a curved single-edged katana with a round guard: a crown-shaped guard and gold trim; plain shop steel |
| w_crowned_longsword | Crowned Longsword | longsword | Common | 65 | 882 dmg | 12% | — | Weapon Hall, 264,850 Gild | 264,850 | 52,970 | SM_W_CrownedLongsword | a straight one-handed longsword about 1 m long: a crown-shaped guard and gold trim; plain shop steel |
| w_crowned_rapier | Crowned Rapier | rapier | Common | 65 | 723 dmg | 11% | — | Weapon Hall, 264,850 Gild | 264,850 | 52,970 | SM_W_CrownedRapier | a thin thrusting rapier with a swept hilt: a crown-shaped guard and gold trim; plain shop steel |

### I.2 Floor 1 gear (Greenhollow Wilds) (20)
| ID | Name | Kind | Tier | Lv | Damage / defense | Crit | Perk | From | Buy | Sell | Model | Brief |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| a_meadow_vest | Meadow Vest | armor | Common | 3 | 16 def | — | — | Thicket Boar 4% | — | 30 | SK_A_MeadowVest | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in birch, mossy granite, driftwood and dark iron with a leaves and wolf fangs motif; plain and worn |
| a_wolfhide_coat | Wolfhide Coat | armor | Common | 6 | 35 def | — | — | Glade Wolf 4% | — | 60 | SK_A_WolfhideCoat | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in birch, mossy granite, driftwood and dark iron with a leaves and wolf fangs motif; plain and worn |
| a_sentry_plate | Sentry Plate | armor | Common | 10 | 80 def | — | — | Ruin Sentry 4% | — | 105 | SK_A_SentryPlate | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in birch, mossy granite, driftwood and dark iron with a leaves and wolf fangs motif; plain and worn |
| a_knights_mantle | Knight's Mantle | armor | Uncommon | 11 | 114 def | — | — | Barrow Knight 2% | — | 185 | SK_A_KnightsMantle | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in birch, mossy granite, driftwood and dark iron with a leaves and wolf fangs motif; cleaner, with one trim colour |
| a_coat_of_dusk | Coat of Dusk | armor | Uncommon | 12 | 133 def | — | — | Gorran the Bandit King 6% | — | 215 | SK_A_CoatOfDusk | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in birch, mossy granite, driftwood and dark iron with a leaves and wolf fangs motif; cleaner, with one trim colour |
| c_hunters_charm | Hunter's Charm | charm | Common | 10 | 24 def | — | +5% stamina regen | recipe at any forge (6 Boar Tusk + 2 Wolf Fang) | — | 105 | SM_C_HuntersCharm | a charm about 8 cm across, hung from the belt, shaped by its name, in birch, mossy granite, driftwood and dark iron with a leaves and wolf fangs motif; plain and worn |
| s_novice_buckler | Novice Buckler | shield | Uncommon | 8 | 39 def | — | — | Alpha Fangmaw 3% | — | 115 | SM_S_NoviceBuckler | a small shield worn on the off arm, shaped by its name, in birch, mossy granite, driftwood and dark iron with a leaves and wolf fangs motif; cleaner, with one trim colour |
| s_bandit_kings_buckler | Bandit King's Buckler | shield | Rare | 15 | 151 def | — | +2% health regen, −1% stamina regen | Gorran the Bandit King 3% | — | 550 | SM_S_BanditKingsBuckler | a small shield worn on the off arm, shaped by its name, in birch, mossy granite, driftwood and dark iron with a leaves and wolf fangs motif; glowing blue inlay |
| w_bramble_greatsword | Bramble Greatsword | greatsword | Common | 3 | 12 dmg | 18% | — | Thicket Boar 4% | — | 30 | SM_W_BrambleGreatsword | a broad two-handed greatsword about 1.6 m long, shaped by its name, in birch, mossy granite, driftwood and dark iron with a leaves and wolf fangs motif; plain and worn |
| w_shellbreaker_katana | Shellbreaker Katana | katana | Uncommon | 4 | 12 dmg | 15% | — | Shore Crab 2% | — | 60 | SM_W_ShellbreakerKatana | a curved single-edged katana with a round guard, shaped by its name, in birch, mossy granite, driftwood and dark iron with a leaves and wolf fangs motif; cleaner, with one trim colour |
| w_tidepin_rapier | Tidepin Rapier | rapier | Uncommon | 4 | 9 dmg | 11% | — | Shore Crab 2% | — | 60 | SM_W_TidepinRapier | a thin thrusting rapier with a swept hilt, shaped by its name, in birch, mossy granite, driftwood and dark iron with a leaves and wolf fangs motif; cleaner, with one trim colour |
| w_grassfang_longsword | Grassfang Longsword | longsword | Common | 6 | 14 dmg | 12% | — | Glade Wolf 4% | — | 60 | SM_W_GrassfangLongsword | a straight one-handed longsword about 1 m long, shaped by its name, in birch, mossy granite, driftwood and dark iron with a leaves and wolf fangs motif; plain and worn |
| w_ironpaw_greatsword | Ironpaw Greatsword | greatsword | Common | 8 | 30 dmg | 18% | — | Ironhide Bear 4% | — | 80 | SM_W_IronpawGreatsword | a broad two-handed greatsword about 1.6 m long, shaped by its name, in birch, mossy granite, driftwood and dark iron with a leaves and wolf fangs motif; plain and worn |
| w_ursine_katana | Ursine Katana | katana | Uncommon | 8 | 25 dmg | 15% | — | Ironhide Bear 2% | — | 115 | SM_W_UrsineKatana | a curved single-edged katana with a round guard, shaped by its name, in birch, mossy granite, driftwood and dark iron with a leaves and wolf fangs motif; cleaner, with one trim colour |
| w_barrow_rapier | Barrow Rapier | rapier | Uncommon | 10 | 26 dmg | 11% | — | Ruin Sentry 2% | — | 160 | SM_W_BarrowRapier | a thin thrusting rapier with a swept hilt, shaped by its name, in birch, mossy granite, driftwood and dark iron with a leaves and wolf fangs motif; cleaner, with one trim colour |
| w_skyfang | Skyfang | longsword | Rare | 10 | 40 dmg | 12% | — | Alpha Fangmaw 3% | — | 265 | SM_W_Skyfang | a straight one-handed longsword about 1 m long, shaped by its name, in birch, mossy granite, driftwood and dark iron with a leaves and wolf fangs motif; glowing blue inlay |
| w_barrow_longsword | Barrow Longsword | longsword | Uncommon | 11 | 37 dmg | 12% | — | Barrow Knight 2% | — | 185 | SM_W_BarrowLongsword | a straight one-handed longsword about 1 m long, shaped by its name, in birch, mossy granite, driftwood and dark iron with a leaves and wolf fangs motif; cleaner, with one trim colour |
| w_bandits_cleaver | Bandit's Cleaver | greatsword | Uncommon | 12 | 67 dmg | 18% | — | Gorran the Bandit King 6% | — | 215 | SM_W_BanditsCleaver | a broad two-handed greatsword about 1.6 m long, shaped by its name, in birch, mossy granite, driftwood and dark iron with a leaves and wolf fangs motif; cleaner, with one trim colour |
| w_kingsplitter | Kingsplitter | greatsword | Legendary | 15 | 163 dmg | 18% | +3% health regen | Gorran the Bandit King 0.1% | — | 1,100 | SM_W_Kingsplitter | A double-bitted axe on a greatsword-length haft; dark iron with a bandit crown cut into the blade; ornate gold with a soft glow |
| w_silverbrook_katana | Silverbrook Katana | katana | Rare | 15 | 84 dmg | 15% | — | Gorran the Bandit King 1% | — | 550 | SM_W_SilverbrookKatana | a curved single-edged katana with a round guard, shaped by its name, in birch, mossy granite, driftwood and dark iron with a leaves and wolf fangs motif; glowing blue inlay |

### I.3 Floor 2 gear (Emberleaf Vale) (20)
| ID | Name | Kind | Tier | Lv | Damage / defense | Crit | Perk | From | Buy | Sell | Model | Brief |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| a_rustleaf_vest | Rustleaf Vest | armor | Common | 13 | 128 def | — | — | Rustleaf Beetle 4% | — | 165 | SK_A_RustleafVest | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in maple and ash wood, red sandstone cliffs, white-flame torches with a falling leaves and honeycomb motif; plain and worn |
| a_tortoise_plate | Tortoise Plate | armor | Common | 18 | 237 def | — | — | Thicket Tortoise 4% | — | 350 | SK_A_TortoisePlate | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in maple and ash wood, red sandstone cliffs, white-flame torches with a falling leaves and honeycomb motif; plain and worn |
| a_barkhide_harness | Barkhide Harness | armor | Uncommon | 20 | 348 def | — | — | Bark Ogre 2% | — | 705 | SK_A_BarkhideHarness | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in maple and ash wood, red sandstone cliffs, white-flame torches with a falling leaves and honeycomb motif; cleaner, with one trim colour |
| a_thornhide_coat | Thornhide Coat | armor | Uncommon | 20 | 348 def | — | — | Briarshell 3% | — | 705 | SK_A_ThornhideCoat | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in maple and ash wood, red sandstone cliffs, white-flame torches with a falling leaves and honeycomb motif; cleaner, with one trim colour |
| a_waxen_mail | Waxen Mail | armor | Uncommon | 22 | 419 def | — | — | Mother Thistle, the Hive Warden 6% | — | 900 | SK_A_WaxenMail | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in maple and ash wood, red sandstone cliffs, white-flame torches with a falling leaves and honeycomb motif; cleaner, with one trim colour |
| c_leafwing_charm | Leafwing Charm | charm | Uncommon | 16 | 68 def | — | +3% stamina regen | Gliderleaf 2% | — | 390 | SM_C_LeafwingCharm | a charm about 8 cm across, hung from the belt, shaped by its name, in maple and ash wood, red sandstone cliffs, white-flame torches with a falling leaves and honeycomb motif; cleaner, with one trim colour |
| c_pearl_charm | Pearl Charm | charm | Uncommon | 20 | 104 def | — | +4% health regen | Pearlback Sentinel 6% | — | 705 | SM_C_PearlCharm | a charm about 8 cm across, hung from the belt, shaped by its name, in maple and ash wood, red sandstone cliffs, white-flame torches with a falling leaves and honeycomb motif; cleaner, with one trim colour |
| s_shellguard_ward | Shellguard Ward | shield | Uncommon | 18 | 170 def | — | +2% health regen | Thicket Tortoise 2% | — | 525 | SM_S_ShellguardWard | a small shield worn on the off arm, shaped by its name, in maple and ash wood, red sandstone cliffs, white-flame torches with a falling leaves and honeycomb motif; cleaner, with one trim colour |
| s_garnet_guard | Garnet Guard | shield | Uncommon | 20 | 209 def | — | +3% health regen | Pearlback Sentinel 3% | — | 705 | SM_S_GarnetGuard | a small shield worn on the off arm, shaped by its name, in maple and ash wood, red sandstone cliffs, white-flame torches with a falling leaves and honeycomb motif; cleaner, with one trim colour |
| s_honeycomb_aegis | Honeycomb Aegis | shield | Rare | 25 | 403 def | — | +3% health regen, −1% stamina regen | Mother Thistle, the Hive Warden 3% | — | 1,875 | SM_S_HoneycombAegis | a small shield worn on the off arm, shaped by its name, in maple and ash wood, red sandstone cliffs, white-flame torches with a falling leaves and honeycomb motif; glowing blue inlay |
| w_rustleaf_edge | Rustleaf Edge | longsword | Common | 13 | 41 dmg | 12% | — | Rustleaf Beetle 4% | — | 165 | SM_W_RustleafEdge | a straight one-handed longsword about 1 m long, shaped by its name, in maple and ash wood, red sandstone cliffs, white-flame torches with a falling leaves and honeycomb motif; plain and worn |
| w_gliderleaf_needle | Gliderleaf Needle | rapier | Common | 16 | 49 dmg | 11% | — | Gliderleaf 4% | — | 260 | SM_W_GliderleafNeedle | a thin thrusting rapier with a swept hilt, shaped by its name, in maple and ash wood, red sandstone cliffs, white-flame torches with a falling leaves and honeycomb motif; plain and worn |
| w_briar_greatblade | Briar Greatblade | greatsword | Rare | 20 | 206 dmg | 18% | — | Briarshell 3% | — | 1,175 | SM_W_BriarGreatblade | a broad two-handed greatsword about 1.6 m long, shaped by its name, in maple and ash wood, red sandstone cliffs, white-flame torches with a falling leaves and honeycomb motif; glowing blue inlay |
| w_ogres_maul | Ogre's Maul | greatsword | Common | 20 | 137 dmg | 18% | — | Bark Ogre 4% | — | 470 | SM_W_OgresMaul | a broad two-handed greatsword about 1.6 m long, shaped by its name, in maple and ash wood, red sandstone cliffs, white-flame torches with a falling leaves and honeycomb motif; plain and worn |
| w_pearl_spike | Pearl Spike | rapier | Rare | 20 | 110 dmg | 11% | — | Pearlback Sentinel 3% | — | 1,175 | SM_W_PearlSpike | a thin thrusting rapier with a swept hilt, shaped by its name, in maple and ash wood, red sandstone cliffs, white-flame torches with a falling leaves and honeycomb motif; glowing blue inlay |
| w_amber_tachi | Amber Tachi | katana | Common | 22 | 113 dmg | 15% | — | Amber Wasp 4% | — | 600 | SM_W_AmberTachi | a curved single-edged katana with a round guard, shaped by its name, in maple and ash wood, red sandstone cliffs, white-flame torches with a falling leaves and honeycomb motif; plain and worn |
| w_hivecutter_blade | Hivecutter Blade | longsword | Uncommon | 22 | 128 dmg | 12% | — | Mother Thistle, the Hive Warden 6% | — | 900 | SM_W_HivecutterBlade | a straight one-handed longsword about 1 m long, shaped by its name, in maple and ash wood, red sandstone cliffs, white-flame torches with a falling leaves and honeycomb motif; cleaner, with one trim colour |
| w_waspsting_rapier | Waspsting Rapier | rapier | Uncommon | 22 | 105 dmg | 11% | — | Amber Wasp 2% | — | 900 | SM_W_WaspstingRapier | a thin thrusting rapier with a swept hilt, shaped by its name, in maple and ash wood, red sandstone cliffs, white-flame torches with a falling leaves and honeycomb motif; cleaner, with one trim colour |
| w_queenspine | Queenspine | rapier | Legendary | 25 | 223 dmg | 11% | +4% stamina regen | Mother Thistle, the Hive Warden 0.1% | — | 3,750 | SM_W_Queenspine | A slender amber rapier like a wasp's stinger, with a honeycomb-cut guard; ornate gold with a soft glow |
| w_thistlethorn_rapier | Thistlethorn Rapier | rapier | Rare | 25 | 167 dmg | 11% | — | Mother Thistle, the Hive Warden 1% | — | 1,875 | SM_W_ThistlethornRapier | a thin thrusting rapier with a swept hilt, shaped by its name, in maple and ash wood, red sandstone cliffs, white-flame torches with a falling leaves and honeycomb motif; glowing blue inlay |

### I.4 Floor 3 gear (Frostmantle Reach) (19)
| ID | Name | Kind | Tier | Lv | Damage / defense | Crit | Perk | From | Buy | Sell | Model | Brief |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| a_frostfur_coat | Frostfur Coat | armor | Common | 21 | 319 def | — | — | Rime Wolf 4% | — | 550 | SK_A_FrostfurCoat | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in packed snow, clear ice, blue stone with a icicles and crowns motif; plain and worn |
| a_brutes_hauberk | Brute's Hauberk | armor | Uncommon | 28 | 671 def | — | — | Snowhide Brute 2% | — | 1,440 | SK_A_BrutesHauberk | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in packed snow, clear ice, blue stone with a icicles and crowns motif; cleaner, with one trim colour |
| a_whiteout_cloak | Whiteout Cloak | armor | Uncommon | 28 | 671 def | — | — | Frost Stalker 3% | — | 1,440 | SK_A_WhiteoutCloak | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in packed snow, clear ice, blue stone with a icicles and crowns motif; cleaner, with one trim colour |
| a_rimeplate_mail | Rimeplate Mail | armor | Uncommon | 30 | 768 def | — | — | Kyrr, the Rime Sovereign 6% | — | 1,680 | SK_A_RimeplateMail | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in packed snow, clear ice, blue stone with a icicles and crowns motif; cleaner, with one trim colour |
| a_sentinel_plate | Sentinel Plate | armor | Common | 30 | 640 def | — | — | Icebound Sentry 4% | — | 1,120 | SK_A_SentinelPlate | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in packed snow, clear ice, blue stone with a icicles and crowns motif; plain and worn |
| c_glimmer_charm | Glimmer Charm | charm | Uncommon | 24 | 149 def | — | +4% stamina regen | Frost Wisp 2% | — | 1,050 | SM_C_GlimmerCharm | a charm about 8 cm across, hung from the belt, shaped by its name, in packed snow, clear ice, blue stone with a icicles and crowns motif; cleaner, with one trim colour |
| c_horn_charm | Horn Charm | charm | Uncommon | 28 | 201 def | — | +5% health regen | Rimehorn 3% | — | 1,440 | SM_C_HornCharm | a charm about 8 cm across, hung from the belt, shaped by its name, in packed snow, clear ice, blue stone with a icicles and crowns motif; cleaner, with one trim colour |
| s_crabshell_ward | Crabshell Ward | shield | Common | 26 | 290 def | — | — | Glacier Crab 4% | — | 820 | SM_S_CrabshellWard | a small shield worn on the off arm, shaped by its name, in packed snow, clear ice, blue stone with a icicles and crowns motif; plain and worn |
| s_glacier_aegis | Glacier Aegis | shield | Rare | 33 | 695 def | — | +3% health regen, −1% stamina regen | Kyrr, the Rime Sovereign 3% | — | 3,550 | SM_S_GlacierAegis | a small shield worn on the off arm, shaped by its name, in packed snow, clear ice, blue stone with a icicles and crowns motif; glowing blue inlay |
| w_rimebite_blade | Rimebite Blade | longsword | Common | 21 | 98 dmg | 12% | — | Rime Wolf 4% | — | 550 | SM_W_RimebiteBlade | a straight one-handed longsword about 1 m long, shaped by its name, in packed snow, clear ice, blue stone with a icicles and crowns motif; plain and worn |
| w_wisplight_needle | Wisplight Needle | rapier | Common | 24 | 103 dmg | 11% | — | Frost Wisp 4% | — | 700 | SM_W_WisplightNeedle | a thin thrusting rapier with a swept hilt, shaped by its name, in packed snow, clear ice, blue stone with a icicles and crowns motif; plain and worn |
| w_glacier_tachi | Glacier Tachi | katana | Uncommon | 26 | 186 dmg | 15% | — | Glacier Crab 2% | — | 1,230 | SM_W_GlacierTachi | a curved single-edged katana with a round guard, shaped by its name, in packed snow, clear ice, blue stone with a icicles and crowns motif; cleaner, with one trim colour |
| w_rimehorn_greatblade | Rimehorn Greatblade | greatsword | Rare | 28 | 390 dmg | 18% | — | Rimehorn 3% | — | 2,400 | SM_W_RimehornGreatblade | a broad two-handed greatsword about 1.6 m long, shaped by its name, in packed snow, clear ice, blue stone with a icicles and crowns motif; glowing blue inlay |
| w_snowhide_maul | Snowhide Maul | greatsword | Common | 28 | 260 dmg | 18% | — | Snowhide Brute 4% | — | 960 | SM_W_SnowhideMaul | a broad two-handed greatsword about 1.6 m long, shaped by its name, in packed snow, clear ice, blue stone with a icicles and crowns motif; plain and worn |
| w_stalkers_fang | Stalker's Fang | katana | Rare | 28 | 268 dmg | 15% | — | Frost Stalker 3% | — | 2,400 | SM_W_StalkersFang | a curved single-edged katana with a round guard, shaped by its name, in packed snow, clear ice, blue stone with a icicles and crowns motif; glowing blue inlay |
| w_icebound_edge | Icebound Edge | longsword | Uncommon | 30 | 231 dmg | 12% | — | Icebound Sentry 2% | — | 1,680 | SM_W_IceboundEdge | a straight one-handed longsword about 1 m long, shaped by its name, in packed snow, clear ice, blue stone with a icicles and crowns motif; cleaner, with one trim colour |
| w_sovereigns_edge | Sovereign's Edge | longsword | Uncommon | 30 | 231 dmg | 12% | — | Kyrr, the Rime Sovereign 6% | — | 1,680 | SM_W_SovereignsEdge | a straight one-handed longsword about 1 m long, shaped by its name, in packed snow, clear ice, blue stone with a icicles and crowns motif; cleaner, with one trim colour |
| w_frostsong_katana | Frostsong Katana | katana | Rare | 33 | 368 dmg | 15% | — | Kyrr, the Rime Sovereign 1% | — | 3,550 | SM_W_FrostsongKatana | a curved single-edged katana with a round guard, shaped by its name, in packed snow, clear ice, blue stone with a icicles and crowns motif; glowing blue inlay |
| w_winters_crown | Winter's Crown | longsword | Legendary | 33 | 464 dmg | 12% | +5% health regen, +2% stamina regen | Kyrr, the Rime Sovereign 0.1% | — | 7,100 | SM_W_WintersCrown | A longsword of clear blue ice-steel with a crossguard of icicles shaped like a crown; ornate gold with a soft glow |

### I.5 Floor 4 gear (Verdant Deep) (17)
| ID | Name | Kind | Tier | Lv | Damage / defense | Crit | Perk | From | Buy | Sell | Model | Brief |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| a_crocscale_vest | Crocscale Vest | armor | Common | 29 | 599 def | — | — | Tide Crocodile 4% | — | 1,040 | SK_A_CrocscaleVest | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in palm and kapok wood, green-stained temple stone, bone with a lion manes and sun discs motif; plain and worn |
| a_ape_hide_harness | Ape-hide Harness | armor | Uncommon | 35 | 1,041 def | — | — | Canopy Ape 2% | — | 2,490 | SK_A_ApeHideHarness | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in palm and kapok wood, green-stained temple stone, bone with a lion manes and sun discs motif; cleaner, with one trim colour |
| a_lionguard_mail | Lionguard Mail | armor | Uncommon | 40 | 1,356 def | — | — | Lion Guard 2% | — | 4,005 | SK_A_LionguardMail | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in palm and kapok wood, green-stained temple stone, bone with a lion manes and sun discs motif; cleaner, with one trim colour |
| a_pridemane_plate | Pridemane Plate | armor | Uncommon | 40 | 1,356 def | — | — | Saberjaw, the Ruin Lion 6% | — | 4,005 | SK_A_PridemanePlate | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in palm and kapok wood, green-stained temple stone, bone with a lion manes and sun discs motif; cleaner, with one trim colour |
| c_vinewrap_charm | Vinewrap Charm | charm | Uncommon | 32 | 262 def | — | +4% health regen | Vine Strangler 2% | — | 1,965 | SM_C_VinewrapCharm | a charm about 8 cm across, hung from the belt, shaped by its name, in palm and kapok wood, green-stained temple stone, bone with a lion manes and sun discs motif; cleaner, with one trim colour |
| s_rotguard_buckler | Rotguard Buckler | shield | Uncommon | 37 | 697 def | — | — | The Rotgrub 3% | — | 2,985 | SM_S_RotguardBuckler | a small shield worn on the off arm, shaped by its name, in palm and kapok wood, green-stained temple stone, bone with a lion manes and sun discs motif; cleaner, with one trim colour |
| s_ruinstone_ward | Ruinstone Ward | shield | Common | 38 | 612 def | — | — | Ruin Cub 4% | — | 2,190 | SM_S_RuinstoneWard | a small shield worn on the off arm, shaped by its name, in palm and kapok wood, green-stained temple stone, bone with a lion manes and sun discs motif; plain and worn |
| s_lionheart_aegis | Lionheart Aegis | shield | Rare | 43 | 1,174 def | — | +4% health regen, −2% stamina regen | Saberjaw, the Ruin Lion 3% | — | 9,000 | SM_S_LionheartAegis | a small shield worn on the off arm, shaped by its name, in palm and kapok wood, green-stained temple stone, bone with a lion manes and sun discs motif; glowing blue inlay |
| w_tidejaw_blade | Tidejaw Blade | longsword | Common | 29 | 181 dmg | 12% | — | Tide Crocodile 4% | — | 1,040 | SM_W_TidejawBlade | a straight one-handed longsword about 1 m long, shaped by its name, in palm and kapok wood, green-stained temple stone, bone with a lion manes and sun discs motif; plain and worn |
| w_stranglers_needle | Strangler's Needle | rapier | Common | 32 | 179 dmg | 11% | — | Vine Strangler 4% | — | 1,310 | SM_W_StranglersNeedle | a thin thrusting rapier with a swept hilt, shaped by its name, in palm and kapok wood, green-stained temple stone, bone with a lion manes and sun discs motif; plain and worn |
| w_canopy_cleaver | Canopy Cleaver | greatsword | Common | 35 | 401 dmg | 18% | — | Canopy Ape 4% | — | 1,660 | SM_W_CanopyCleaver | a broad two-handed greatsword about 1.6 m long, shaped by its name, in palm and kapok wood, green-stained temple stone, bone with a lion manes and sun discs motif; plain and worn |
| w_grubtooth_rapier | Grubtooth Rapier | rapier | Rare | 37 | 357 dmg | 11% | — | The Rotgrub 3% | — | 4,975 | SM_W_GrubtoothRapier | a thin thrusting rapier with a swept hilt, shaped by its name, in palm and kapok wood, green-stained temple stone, bone with a lion manes and sun discs motif; glowing blue inlay |
| w_cubclaw_katana | Cubclaw Katana | katana | Uncommon | 38 | 388 dmg | 15% | — | Ruin Cub 2% | — | 3,285 | SM_W_CubclawKatana | a curved single-edged katana with a round guard, shaped by its name, in palm and kapok wood, green-stained temple stone, bone with a lion manes and sun discs motif; cleaner, with one trim colour |
| w_pridefang_edge | Pridefang Edge | longsword | Common | 40 | 338 dmg | 12% | — | Lion Guard 4% | — | 2,670 | SM_W_PridefangEdge | a straight one-handed longsword about 1 m long, shaped by its name, in palm and kapok wood, green-stained temple stone, bone with a lion manes and sun discs motif; plain and worn |
| w_saberclaw_katana | Saberclaw Katana | katana | Uncommon | 40 | 429 dmg | 15% | — | Saberjaw, the Ruin Lion 6% | — | 4,005 | SM_W_SaberclawKatana | a curved single-edged katana with a round guard, shaped by its name, in palm and kapok wood, green-stained temple stone, bone with a lion manes and sun discs motif; cleaner, with one trim colour |
| w_sunmane | Sunmane | greatsword | Legendary | 43 | 1,201 dmg | 18% | +6% health regen | Saberjaw, the Ruin Lion 0.1% | — | 18,000 | SM_W_Sunmane | A broad greatsword with a lion's mane of gold bristles flaring from the guard; ornate gold with a soft glow |
| w_throneguard_blade | Throneguard Blade | longsword | Rare | 43 | 584 dmg | 12% | — | Saberjaw, the Ruin Lion 1% | — | 9,000 | SM_W_ThroneguardBlade | a straight one-handed longsword about 1 m long, shaped by its name, in palm and kapok wood, green-stained temple stone, bone with a lion manes and sun discs motif; glowing blue inlay |

### I.6 Floor 5 gear (Sunscar Dunes) (17)
| ID | Name | Kind | Tier | Lv | Damage / defense | Crit | Perk | From | Buy | Sell | Model | Brief |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| a_dunehide_vest | Dunehide Vest | armor | Common | 39 | 1,075 def | — | — | Dune Jackal 4% | — | 2,420 | SK_A_DunehideVest | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in layered red sandstone, sun-baked brick, bronze with a suns and scorpion tails motif; plain and worn |
| a_thornbark_plate | Thornbark Plate | armor | Uncommon | 47 | 1,868 def | — | — | Cactus Brute 2% | — | 8,805 | SK_A_ThornbarkPlate | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in layered red sandstone, sun-baked brick, bronze with a suns and scorpion tails motif; cleaner, with one trim colour |
| a_steppe_harness | Steppe Harness | armor | Common | 50 | 1,760 def | — | — | Centaur Lancer 4% | — | 8,470 | SK_A_SteppeHarness | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in layered red sandstone, sun-baked brick, bronze with a suns and scorpion tails motif; plain and worn |
| a_sun_kings_mail | Sun-King's Mail | armor | Uncommon | 50 | 2,112 def | — | — | Khaztar, the Dune Centurion 6% | — | 12,705 | SK_A_SunKingsMail | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in layered red sandstone, sun-baked brick, bronze with a suns and scorpion tails motif; cleaner, with one trim colour |
| c_heatshimmer_charm | Heatshimmer Charm | charm | Uncommon | 42 | 448 def | — | +5% stamina regen | Mirage Wisp 2% | — | 4,890 | SM_C_HeatshimmerCharm | a charm about 8 cm across, hung from the belt, shaped by its name, in layered red sandstone, sun-baked brick, bronze with a suns and scorpion tails motif; cleaner, with one trim colour |
| s_burrowers_ward | Burrower's Ward | shield | Common | 45 | 856 def | — | — | Sand Wyrmling 4% | — | 4,600 | SM_S_BurrowersWard | a small shield worn on the off arm, shaped by its name, in layered red sandstone, sun-baked brick, bronze with a suns and scorpion tails motif; plain and worn |
| s_sunscale_buckler | Sunscale Buckler | shield | Uncommon | 47 | 1,121 def | — | — | Dune Stinger 3% | — | 8,805 | SM_S_SunscaleBuckler | a small shield worn on the off arm, shaped by its name, in layered red sandstone, sun-baked brick, bronze with a suns and scorpion tails motif; cleaner, with one trim colour |
| s_dune_aegis | Dune Aegis | shield | Rare | 53 | 1,779 def | — | +4% health regen, −2% stamina regen | Khaztar, the Dune Centurion 3% | — | 30,550 | SM_S_DuneAegis | a small shield worn on the off arm, shaped by its name, in layered red sandstone, sun-baked brick, bronze with a suns and scorpion tails motif; glowing blue inlay |
| w_jackals_edge | Jackal's Edge | longsword | Common | 39 | 322 dmg | 12% | — | Dune Jackal 4% | — | 2,420 | SM_W_JackalsEdge | a straight one-handed longsword about 1 m long, shaped by its name, in layered red sandstone, sun-baked brick, bronze with a suns and scorpion tails motif; plain and worn |
| w_mirage_needle | Mirage Needle | rapier | Common | 42 | 305 dmg | 11% | — | Mirage Wisp 4% | — | 3,260 | SM_W_MirageNeedle | a thin thrusting rapier with a swept hilt, shaped by its name, in layered red sandstone, sun-baked brick, bronze with a suns and scorpion tails motif; plain and worn |
| w_wyrmscale_tachi | Wyrmscale Tachi | katana | Uncommon | 45 | 541 dmg | 15% | — | Sand Wyrmling 2% | — | 6,900 | SM_W_WyrmscaleTachi | a curved single-edged katana with a round guard, shaped by its name, in layered red sandstone, sun-baked brick, bronze with a suns and scorpion tails motif; cleaner, with one trim colour |
| w_spinebreaker_maul | Spinebreaker Maul | greatsword | Common | 47 | 715 dmg | 18% | — | Cactus Brute 4% | — | 5,870 | SM_W_SpinebreakerMaul | a broad two-handed greatsword about 1.6 m long, shaped by its name, in layered red sandstone, sun-baked brick, bronze with a suns and scorpion tails motif; plain and worn |
| w_stingers_needle | Stinger's Needle | rapier | Rare | 47 | 571 dmg | 11% | — | Dune Stinger 3% | — | 14,675 | SM_W_StingersNeedle | a thin thrusting rapier with a swept hilt, shaped by its name, in layered red sandstone, sun-baked brick, bronze with a suns and scorpion tails motif; glowing blue inlay |
| w_centurions_cleaver | Centurion's Cleaver | greatsword | Uncommon | 50 | 970 dmg | 18% | — | Khaztar, the Dune Centurion 6% | — | 12,705 | SM_W_CenturionsCleaver | a broad two-handed greatsword about 1.6 m long, shaped by its name, in layered red sandstone, sun-baked brick, bronze with a suns and scorpion tails motif; cleaner, with one trim colour |
| w_lancers_blade | Lancer's Blade | longsword | Uncommon | 50 | 630 dmg | 12% | — | Centaur Lancer 2% | — | 12,705 | SM_W_LancersBlade | a straight one-handed longsword about 1 m long, shaped by its name, in layered red sandstone, sun-baked brick, bronze with a suns and scorpion tails motif; cleaner, with one trim colour |
| w_horizon | Horizon | longsword | Legendary | 53 | 1,177 dmg | 12% | +5% health regen, +3% stamina regen | Khaztar, the Dune Centurion 0.1% | — | 61,100 | SM_W_Horizon | A longsword whose blade fades from sand gold to sky blue, with a sun-disc pommel; ornate gold with a soft glow |
| w_sandsong_katana | Sandsong Katana | katana | Rare | 53 | 934 dmg | 15% | — | Khaztar, the Dune Centurion 1% | — | 30,550 | SM_W_SandsongKatana | a curved single-edged katana with a round guard, shaped by its name, in layered red sandstone, sun-baked brick, bronze with a suns and scorpion tails motif; glowing blue inlay |

### I.7 Floor 7 gear (Murkcap Mire) (17)
| ID | Name | Kind | Tier | Lv | Damage / defense | Crit | Perk | From | Buy | Sell | Model | Brief |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| a_mosscloth_vest | Mosscloth Vest | armor | Common | 49 | 1,691 def | — | — | Sporeling 4% | — | 7,500 | SK_A_MossclothVest | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in mud, giant mushroom flesh, rotted wood with a mushroom gills and spores motif; plain and worn |
| a_bogleather_harness | Bogleather Harness | armor | Common | 56 | 2,205 def | — | — | Mire Toad 4% | — | 17,630 | SK_A_BogleatherHarness | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in mud, giant mushroom flesh, rotted wood with a mushroom gills and spores motif; plain and worn |
| a_capplate_mail | Capplate Mail | armor | Uncommon | 62 | 3,241 def | — | — | Fungal Knight 2% | — | 55,065 | SK_A_CapplateMail | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in mud, giant mushroom flesh, rotted wood with a mushroom gills and spores motif; cleaner, with one trim colour |
| a_gillweave_robe | Gillweave Robe | armor | Uncommon | 62 | 3,241 def | — | — | Sporegut, the Toadstool Colossus 6% | — | 55,065 | SK_A_GillweaveRobe | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in mud, giant mushroom flesh, rotted wood with a mushroom gills and spores motif; cleaner, with one trim colour |
| c_dustveil_charm | Dustveil Charm | charm | Uncommon | 53 | 711 def | — | +5% health regen | Glowcap Moth 2% | — | 18,330 | SM_C_DustveilCharm | a charm about 8 cm across, hung from the belt, shaped by its name, in mud, giant mushroom flesh, rotted wood with a mushroom gills and spores motif; cleaner, with one trim colour |
| c_crowned_toad_charm | Crowned Toad Charm | charm | Uncommon | 59 | 881 def | — | +6% health regen | Bog Toad King 3% | — | 38,160 | SM_C_CrownedToadCharm | a charm about 8 cm across, hung from the belt, shaped by its name, in mud, giant mushroom flesh, rotted wood with a mushroom gills and spores motif; cleaner, with one trim colour |
| s_mirewall_ward | Mirewall Ward | shield | Uncommon | 59 | 1,762 def | — | +3% health regen | Bog Lurker 2% | — | 38,160 | SM_S_MirewallWard | a small shield worn on the off arm, shaped by its name, in mud, giant mushroom flesh, rotted wood with a mushroom gills and spores motif; cleaner, with one trim colour |
| s_mushroom_aegis | Mushroom Aegis | shield | Rare | 65 | 2,671 def | — | +5% health regen, −2% stamina regen | Sporegut, the Toadstool Colossus 3% | — | 132,425 | SM_S_MushroomAegis | a small shield worn on the off arm, shaped by its name, in mud, giant mushroom flesh, rotted wood with a mushroom gills and spores motif; glowing blue inlay |
| w_sporecap_edge | Sporecap Edge | longsword | Common | 49 | 504 dmg | 12% | — | Sporeling 4% | — | 7,500 | SM_W_SporecapEdge | a straight one-handed longsword about 1 m long, shaped by its name, in mud, giant mushroom flesh, rotted wood with a mushroom gills and spores motif; plain and worn |
| w_mothwing_needle | Mothwing Needle | rapier | Common | 53 | 483 dmg | 11% | — | Glowcap Moth 4% | — | 12,220 | SM_W_MothwingNeedle | a thin thrusting rapier with a swept hilt, shaped by its name, in mud, giant mushroom flesh, rotted wood with a mushroom gills and spores motif; plain and worn |
| w_toadtongue_tachi | Toadtongue Tachi | katana | Uncommon | 56 | 833 dmg | 15% | — | Mire Toad 2% | — | 26,445 | SM_W_ToadtongueTachi | a curved single-edged katana with a round guard, shaped by its name, in mud, giant mushroom flesh, rotted wood with a mushroom gills and spores motif; cleaner, with one trim colour |
| w_kingtongue_rapier | Kingtongue Rapier | rapier | Rare | 59 | 895 dmg | 11% | — | Bog Toad King 3% | — | 63,600 | SM_W_KingtongueRapier | a thin thrusting rapier with a swept hilt, shaped by its name, in mud, giant mushroom flesh, rotted wood with a mushroom gills and spores motif; glowing blue inlay |
| w_lurkers_cleaver | Lurker's Cleaver | greatsword | Common | 59 | 1,122 dmg | 18% | — | Bog Lurker 4% | — | 25,440 | SM_W_LurkersCleaver | a broad two-handed greatsword about 1.6 m long, shaped by its name, in mud, giant mushroom flesh, rotted wood with a mushroom gills and spores motif; plain and worn |
| w_mycelium_blade | Mycelium Blade | longsword | Uncommon | 62 | 964 dmg | 12% | — | Fungal Knight 2% | — | 55,065 | SM_W_MyceliumBlade | a straight one-handed longsword about 1 m long, shaped by its name, in mud, giant mushroom flesh, rotted wood with a mushroom gills and spores motif; cleaner, with one trim colour |
| w_rotcap_greatblade | Rotcap Greatblade | greatsword | Uncommon | 62 | 1,486 dmg | 18% | — | Sporegut, the Toadstool Colossus 6% | — | 55,065 | SM_W_RotcapGreatblade | a broad two-handed greatsword about 1.6 m long, shaped by its name, in mud, giant mushroom flesh, rotted wood with a mushroom gills and spores motif; cleaner, with one trim colour |
| w_gloomspore_katana | Gloomspore Katana | katana | Rare | 65 | 1,399 dmg | 15% | — | Sporegut, the Toadstool Colossus 1% | — | 132,425 | SM_W_GloomsporeKatana | a curved single-edged katana with a round guard, shaped by its name, in mud, giant mushroom flesh, rotted wood with a mushroom gills and spores motif; glowing blue inlay |
| w_myceliar | Myceliar | rapier | Legendary | 65 | 1,447 dmg | 11% | +5% stamina regen, +3% health regen | Sporegut, the Toadstool Colossus 0.1% | — | 264,850 | SM_W_Myceliar | A pale rapier with a mushroom-gill guard; faint violet spores drift from its tip; ornate gold with a soft glow |

### I.8 Floor 8 gear (Bloomcrest Highlands) (17)
| ID | Name | Kind | Tier | Lv | Damage / defense | Crit | Perk | From | Buy | Sell | Model | Brief |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| a_thornweave_vest | Thornweave Vest | armor | Common | 65 | 2,968 def | — | — | Bramble Boar 4% | — | 52,970 | SK_A_ThornweaveVest | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in blossom wood, pale limestone, living roots with a petals and feathers motif; plain and worn |
| a_pilgrims_robe | Pilgrim's Robe | armor | Uncommon | 68 | 3,896 def | — | — | Grove Wanderer 2% | — | 79,455 | SK_A_PilgrimsRobe | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in blossom wood, pale limestone, living roots with a petals and feathers motif; cleaner, with one trim colour |
| a_barkbound_mail | Barkbound Mail | armor | Uncommon | 75 | 4,737 def | — | — | Old Thornback, the Grove Titan 6% | — | 79,455 | SK_A_BarkboundMail | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in blossom wood, pale limestone, living roots with a petals and feathers motif; cleaner, with one trim colour |
| a_briarstone_plate | Briarstone Plate | armor | Common | 75 | 3,948 def | — | — | Briar Golem 4% | — | 52,970 | SK_A_BriarstonePlate | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in blossom wood, pale limestone, living roots with a petals and feathers motif; plain and worn |
| c_blossom_charm | Blossom Charm | charm | Uncommon | 61 | 941 def | — | +5% stamina regen | Petal Sprite 2% | — | 48,735 | SM_C_BlossomCharm | a charm about 8 cm across, hung from the belt, shaped by its name, in blossom wood, pale limestone, living roots with a petals and feathers motif; cleaner, with one trim colour |
| c_windcrest_charm | Windcrest Charm | charm | Uncommon | 71 | 1,274 def | — | +6% stamina regen | Skywing Griffin 3% | — | 79,455 | SM_C_WindcrestCharm | a charm about 8 cm across, hung from the belt, shaped by its name, in blossom wood, pale limestone, living roots with a petals and feathers motif; cleaner, with one trim colour |
| s_plumed_ward | Plumed Ward | shield | Uncommon | 72 | 2,620 def | — | +3% stamina regen | Featherless Griffin 2% | — | 79,455 | SM_S_PlumedWard | a small shield worn on the off arm, shaped by its name, in blossom wood, pale limestone, living roots with a petals and feathers motif; cleaner, with one trim colour |
| s_grovekeepers_aegis | Grovekeeper's Aegis | shield | Rare | 78 | 3,842 def | — | +5% health regen, −2% stamina regen | Old Thornback, the Grove Titan 3% | — | 132,425 | SM_S_GrovekeepersAegis | a small shield worn on the off arm, shaped by its name, in blossom wood, pale limestone, living roots with a petals and feathers motif; glowing blue inlay |
| w_petalwing_needle | Petalwing Needle | rapier | Common | 61 | 638 dmg | 11% | — | Petal Sprite 4% | — | 32,490 | SM_W_PetalwingNeedle | a thin thrusting rapier with a swept hilt, shaped by its name, in blossom wood, pale limestone, living roots with a petals and feathers motif; plain and worn |
| w_brambletusk_maul | Brambletusk Maul | greatsword | Common | 65 | 1,360 dmg | 18% | — | Bramble Boar 4% | — | 52,970 | SM_W_BrambletuskMaul | a broad two-handed greatsword about 1.6 m long, shaped by its name, in blossom wood, pale limestone, living roots with a petals and feathers motif; plain and worn |
| w_wanderers_tachi | Wanderer's Tachi | katana | Uncommon | 68 | 1,225 dmg | 15% | — | Grove Wanderer 2% | — | 79,455 | SM_W_WanderersTachi | a curved single-edged katana with a round guard, shaped by its name, in blossom wood, pale limestone, living roots with a petals and feathers motif; cleaner, with one trim colour |
| w_skywing_rapier | Skywing Rapier | rapier | Rare | 71 | 1,293 dmg | 11% | — | Skywing Griffin 3% | — | 132,425 | SM_W_SkywingRapier | a thin thrusting rapier with a swept hilt, shaped by its name, in blossom wood, pale limestone, living roots with a petals and feathers motif; glowing blue inlay |
| w_griffinclaw_blade | Griffinclaw Blade | longsword | Common | 72 | 1,081 dmg | 12% | — | Featherless Griffin 4% | — | 52,970 | SM_W_GriffinclawBlade | a straight one-handed longsword about 1 m long, shaped by its name, in blossom wood, pale limestone, living roots with a petals and feathers motif; plain and worn |
| w_golemheart_greatblade | Golemheart Greatblade | greatsword | Uncommon | 75 | 2,169 dmg | 18% | — | Briar Golem 2% | — | 79,455 | SM_W_GolemheartGreatblade | a broad two-handed greatsword about 1.6 m long, shaped by its name, in blossom wood, pale limestone, living roots with a petals and feathers motif; cleaner, with one trim colour |
| w_titanwood_blade | Titanwood Blade | longsword | Uncommon | 75 | 1,407 dmg | 12% | — | Old Thornback, the Grove Titan 6% | — | 79,455 | SM_W_TitanwoodBlade | a straight one-handed longsword about 1 m long, shaped by its name, in blossom wood, pale limestone, living roots with a petals and feathers motif; cleaner, with one trim colour |
| w_elderwood | Elderwood | greatsword | Legendary | 78 | 3,908 dmg | 18% | +6% health regen, +4% stamina regen | Old Thornback, the Grove Titan 0.1% | — | 264,850 | SM_W_Elderwood | A greatsword grown from living wood, blossoms along the fuller; ornate gold with a soft glow |
| w_thornblossom_katana | Thornblossom Katana | katana | Rare | 78 | 2,011 dmg | 15% | — | Old Thornback, the Grove Titan 1% | — | 132,425 | SM_W_ThornblossomKatana | a curved single-edged katana with a round guard, shaped by its name, in blossom wood, pale limestone, living roots with a petals and feathers motif; glowing blue inlay |

### I.9 Floor 9 gear (Cinderwrath) (19)
| ID | Name | Kind | Tier | Lv | Damage / defense | Crit | Perk | From | Buy | Sell | Model | Brief |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| a_ashcloth_vest | Ashcloth Vest | armor | Common | 73 | 3,740 def | — | — | Ash Imp 4% | — | 52,970 | SK_A_AshclothVest | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in black rock, obsidian, scorched stone, bronze with a bells and flames motif; plain and worn |
| a_scorchhide_harness | Scorchhide Harness | armor | Uncommon | 78 | 5,123 def | — | — | Ember Hound 2% | — | 79,455 | SK_A_ScorchhideHarness | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in black rock, obsidian, scorched stone, bronze with a bells and flames motif; cleaner, with one trim colour |
| a_shroud_of_hymns | Shroud of Hymns | armor | Uncommon | 84 | 5,939 def | — | — | The Choir Wraith 3% | — | 79,455 | SK_A_ShroudOfHymns | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in black rock, obsidian, scorched stone, bronze with a bells and flames motif; cleaner, with one trim colour |
| a_bellstone_plate | Bellstone Plate | armor | Common | 88 | 5,431 def | — | — | Bell Gargoyle 4% | — | 52,970 | SK_A_BellstonePlate | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in black rock, obsidian, scorched stone, bronze with a bells and flames motif; plain and worn |
| a_cinderplate_mail | Cinderplate Mail | armor | Uncommon | 88 | 6,517 def | — | — | The Ashen Abbot 6% | — | 79,455 | SK_A_CinderplateMail | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in black rock, obsidian, scorched stone, bronze with a bells and flames motif; cleaner, with one trim colour |
| c_ember_collar_charm | Ember Collar Charm | charm | Uncommon | 84 | 1,782 def | — | +7% health regen | Cinder Hound 3% | — | 79,455 | SM_C_EmberCollarCharm | a charm about 8 cm across, hung from the belt, shaped by its name, in black rock, obsidian, scorched stone, bronze with a bells and flames motif; cleaner, with one trim colour |
| c_requiem_charm | Requiem Charm | charm | Common | 84 | 1,485 def | — | +5% health regen | Fallen Chorister 4% | — | 52,970 | SM_C_RequiemCharm | a charm about 8 cm across, hung from the belt, shaped by its name, in black rock, obsidian, scorched stone, bronze with a bells and flames motif; plain and worn |
| s_magmashell_ward | Magmashell Ward | shield | Common | 81 | 2,762 def | — | — | Lava Crawler 4% | — | 52,970 | SM_S_MagmashellWard | a small shield worn on the off arm, shaped by its name, in black rock, obsidian, scorched stone, bronze with a bells and flames motif; plain and worn |
| s_cathedral_aegis | Cathedral Aegis | shield | Rare | 91 | 5,226 def | — | +6% health regen, −3% stamina regen | The Ashen Abbot 3% | — | 132,425 | SM_S_CathedralAegis | a small shield worn on the off arm, shaped by its name, in black rock, obsidian, scorched stone, bronze with a bells and flames motif; glowing blue inlay |
| w_imps_brand | Imp's Brand | longsword | Common | 73 | 1,111 dmg | 12% | — | Ash Imp 4% | — | 52,970 | SM_W_ImpsBrand | a straight one-handed longsword about 1 m long, shaped by its name, in black rock, obsidian, scorched stone, bronze with a bells and flames motif; plain and worn |
| w_houndfire_tachi | Houndfire Tachi | katana | Common | 78 | 1,341 dmg | 15% | — | Ember Hound 4% | — | 52,970 | SM_W_HoundfireTachi | a curved single-edged katana with a round guard, shaped by its name, in black rock, obsidian, scorched stone, bronze with a bells and flames motif; plain and worn |
| w_crawlers_cleaver | Crawler's Cleaver | greatsword | Uncommon | 81 | 2,528 dmg | 18% | — | Lava Crawler 2% | — | 79,455 | SM_W_CrawlersCleaver | a broad two-handed greatsword about 1.6 m long, shaped by its name, in black rock, obsidian, scorched stone, bronze with a bells and flames motif; cleaner, with one trim colour |
| w_choirbone_needle | Choirbone Needle | rapier | Uncommon | 84 | 1,445 dmg | 11% | — | Fallen Chorister 2% | — | 79,455 | SM_W_ChoirboneNeedle | a thin thrusting rapier with a swept hilt, shaped by its name, in black rock, obsidian, scorched stone, bronze with a bells and flames motif; cleaner, with one trim colour |
| w_choirmasters_rapier | Choirmaster's Rapier | rapier | Rare | 84 | 1,807 dmg | 11% | — | The Choir Wraith 3% | — | 132,425 | SM_W_ChoirmastersRapier | a thin thrusting rapier with a swept hilt, shaped by its name, in black rock, obsidian, scorched stone, bronze with a bells and flames motif; glowing blue inlay |
| w_hellhound_katana | Hellhound Katana | katana | Rare | 84 | 2,331 dmg | 15% | — | Cinder Hound 3% | — | 132,425 | SM_W_HellhoundKatana | a curved single-edged katana with a round guard, shaped by its name, in black rock, obsidian, scorched stone, bronze with a bells and flames motif; glowing blue inlay |
| w_censerblade | Censerblade | longsword | Uncommon | 88 | 1,935 dmg | 12% | — | The Ashen Abbot 6% | — | 79,455 | SM_W_Censerblade | a straight one-handed longsword about 1 m long, shaped by its name, in black rock, obsidian, scorched stone, bronze with a bells and flames motif; cleaner, with one trim colour |
| w_gargoyles_edge | Gargoyle's Edge | longsword | Uncommon | 88 | 1,935 dmg | 12% | — | Bell Gargoyle 2% | — | 79,455 | SM_W_GargoylesEdge | a straight one-handed longsword about 1 m long, shaped by its name, in black rock, obsidian, scorched stone, bronze with a bells and flames motif; cleaner, with one trim colour |
| w_last_rites | Last Rites | katana | Legendary | 91 | 3,645 dmg | 15% | +6% health regen, +4% stamina regen | The Ashen Abbot 0.1% | — | 264,850 | SM_W_LastRites | A black katana with a bronze bell for a pommel; ash flakes trail every swing; ornate gold with a soft glow |
| w_vespers_greatblade | Vespers Greatblade | greatsword | Rare | 91 | 3,984 dmg | 18% | — | The Ashen Abbot 1% | — | 132,425 | SM_W_VespersGreatblade | a broad two-handed greatsword about 1.6 m long, shaped by its name, in black rock, obsidian, scorched stone, bronze with a bells and flames motif; glowing blue inlay |

### I.10 Floor 10 gear (Duskveil Citadel) (15)
| ID | Name | Kind | Tier | Lv | Damage / defense | Crit | Perk | From | Buy | Sell | Model | Brief |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| a_nightcloth_vest | Nightcloth Vest | armor | Common | 86 | 5,187 def | — | — | Crypt Bat 4% | — | 52,970 | SK_A_NightclothVest | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in dark blue-grey stone, black iron, old wax with a lamps and bells motif; plain and worn |
| a_wraithweave_robe | Wraithweave Robe | armor | Uncommon | 93 | 7,277 def | — | — | Lamplighter Wraith 2% | — | 79,455 | SK_A_WraithweaveRobe | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in dark blue-grey stone, black iron, old wax with a lamps and bells motif; cleaner, with one trim colour |
| a_duskforged_plate | Duskforged Plate | armor | Uncommon | 97 | 7,916 def | — | — | Dusk Knight 2% | — | 79,455 | SK_A_DuskforgedPlate | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in dark blue-grey stone, black iron, old wax with a lamps and bells motif; cleaner, with one trim colour |
| a_bellwardens_plate | Bellwarden's Plate | armor | Uncommon | 100 | 8,412 def | — | — | The Bellwarden 6% | — | 79,455 | SK_A_BellwardensPlate | a body armor set (chest, shoulders, arms, legs) with three dye zones, shaped by its name, in dark blue-grey stone, black iron, old wax with a lamps and bells motif; cleaner, with one trim colour |
| c_belfry_charm | Belfry Charm | charm | Uncommon | 90 | 2,045 def | — | +6% stamina regen | Bell Ringer 2% | — | 79,455 | SM_C_BelfryCharm | a charm about 8 cm across, hung from the belt, shaped by its name, in dark blue-grey stone, black iron, old wax with a lamps and bells motif; cleaner, with one trim colour |
| s_citadel_aegis | Citadel Aegis | shield | Rare | 100 | 6,309 def | — | +6% health regen, −3% stamina regen | The Bellwarden 3% | — | 132,425 | SM_S_CitadelAegis | a small shield worn on the off arm, shaped by its name, in dark blue-grey stone, black iron, old wax with a lamps and bells motif; glowing blue inlay |
| s_undying_ward | Undying Ward | shield | Uncommon | 100 | 5,047 def | — | +4% health regen | Undying Servant 2% | — | 79,455 | SM_S_UndyingWard | a small shield worn on the off arm, shaped by its name, in dark blue-grey stone, black iron, old wax with a lamps and bells motif; cleaner, with one trim colour |
| w_batwing_needle | Batwing Needle | rapier | Common | 86 | 1,262 dmg | 11% | — | Crypt Bat 4% | — | 52,970 | SM_W_BatwingNeedle | a thin thrusting rapier with a swept hilt, shaped by its name, in dark blue-grey stone, black iron, old wax with a lamps and bells motif; plain and worn |
| w_hookbell_blade | Hookbell Blade | longsword | Common | 90 | 1,686 dmg | 12% | — | Bell Ringer 4% | — | 52,970 | SM_W_HookbellBlade | a straight one-handed longsword about 1 m long, shaped by its name, in dark blue-grey stone, black iron, old wax with a lamps and bells motif; plain and worn |
| w_lanternlight_tachi | Lanternlight Tachi | katana | Uncommon | 93 | 2,284 dmg | 15% | — | Lamplighter Wraith 2% | — | 79,455 | SM_W_LanternlightTachi | a curved single-edged katana with a round guard, shaped by its name, in dark blue-grey stone, black iron, old wax with a lamps and bells motif; cleaner, with one trim colour |
| w_duskguard_greatblade | Duskguard Greatblade | greatsword | Common | 97 | 3,017 dmg | 18% | — | Dusk Knight 4% | — | 52,970 | SM_W_DuskguardGreatblade | a broad two-handed greatsword about 1.6 m long, shaped by its name, in dark blue-grey stone, black iron, old wax with a lamps and bells motif; plain and worn |
| w_chainwarden_blade | Chainwarden Blade | longsword | Uncommon | 100 | 2,496 dmg | 12% | — | Undying Servant 2% | — | 79,455 | SM_W_ChainwardenBlade | a straight one-handed longsword about 1 m long, shaped by its name, in dark blue-grey stone, black iron, old wax with a lamps and bells motif; cleaner, with one trim colour |
| w_evensong | Evensong | longsword | Legendary | 100 | 4,160 dmg | 12% | +8% health regen, +5% stamina regen | The Bellwarden 0.1%; Undying Servant 0.025% | — | 264,850 | SM_W_Evensong | A tall dusk-blue longsword engraved with lines like sheet music; it hums faintly; ornate gold with a soft glow |
| w_nightfall_katana | Nightfall Katana | katana | Rare | 100 | 3,299 dmg | 15% | — | The Bellwarden 1% | — | 132,425 | SM_W_NightfallKatana | a curved single-edged katana with a round guard, shaped by its name, in dark blue-grey stone, black iron, old wax with a lamps and bells motif; glowing blue inlay |
| w_wardenchain_blade | Wardenchain Blade | longsword | Uncommon | 100 | 2,496 dmg | 12% | — | The Bellwarden 6% | — | 79,455 | SM_W_WardenchainBlade | a straight one-handed longsword about 1 m long, shaped by its name, in dark blue-grey stone, black iron, old wax with a lamps and bells motif; cleaner, with one trim colour |

### I.11 Materials, tokens and catalysts (42)
| ID | Name | Kind | Tier | Lv | Damage / defense | Crit | Perk | From | Buy | Sell | Model | Brief |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| cat_ember | Ember Catalyst | catalyst | — | — | — | — | — | Gorran the Bandit King 2%; recipe at the Grand Forge (3 Wolf Fang + 2 Ruin Shard + 1 Bandit King's Seal) | — | 70 | SM_I_EmberCatalyst | a glowing catalyst stone bound from Wolf Fang, Ruin Shard, Bandit King's Seal |
| mat_boar_tusk | Boar Tusk | material | — | — | — | — | — | Thicket Boar 12%; Ironhide Bear 12% | — | 5 | SM_I_BoarTusk | a small pickup: boar tusk, as its name says, in moss green, birch white, sea blue, warm granite |
| mat_ruin_shard | Ruin Shard | material | — | — | — | — | — | Ruin Sentry 10%; Barrow Knight 10% | — | 5 | SM_I_RuinShard | a small pickup: ruin shard, as its name says, in moss green, birch white, sea blue, warm granite |
| mat_wolf_fang | Wolf Fang | material | — | — | — | — | — | Glade Wolf 12%; Alpha Fangmaw 50% | — | 5 | SM_I_WolfFang | a small pickup: wolf fang, as its name says, in moss green, birch white, sea blue, warm granite |
| mat_bandit_kings_seal | Bandit King's Seal | token | — | — | — | — | — | Gorran the Bandit King 25% | — | — | SM_I_BanditKingsSeal | Gorran the Bandit King's token: a small keepsake that clearly belongs to them |
| mat_fangmaw_pelt | Fangmaw Pelt | token | — | — | — | — | — | Alpha Fangmaw 2% | — | — | SM_I_FangmawPelt | Alpha Fangmaw's keepsake: fangmaw pelt, as its name says |
| cat_amber | Amber Catalyst | catalyst | — | — | — | — | — | Mother Thistle, the Hive Warden 2%; recipe at the Grand Forge (4 Amber Resin + 2 Bark Chip + 1 Warden's Comb) | — | 300 | SM_I_AmberCatalyst | a glowing catalyst stone bound from Amber Resin, Bark Chip, Warden's Comb |
| mat_amber_resin | Amber Resin | material | — | — | — | — | — | Rustleaf Beetle 10%; Amber Wasp 8% | — | 30 | SM_I_AmberResin | a small pickup: amber resin, as its name says, in rust red, gold, deep brown, cream |
| mat_bark_chip | Bark Chip | material | — | — | — | — | — | Thicket Tortoise 10%; Bark Ogre 12% | — | 30 | SM_I_BarkChip | a small pickup: bark chip, as its name says, in rust red, gold, deep brown, cream |
| mat_wasp_stinger | Wasp Stinger | material | — | — | — | — | — | Amber Wasp 15% | — | 30 | SM_I_WaspStinger | a small pickup: wasp stinger, as its name says, in rust red, gold, deep brown, cream |
| mat_wardens_comb | Warden's Comb | token | — | — | — | — | — | Mother Thistle, the Hive Warden 25% | — | — | SM_I_WardensComb | Mother Thistle, the Hive Warden's token: a small keepsake that clearly belongs to them |
| cat_rime | Rime Catalyst | catalyst | — | — | — | — | — | Kyrr, the Rime Sovereign 2%; recipe at the Grand Forge (4 Frost Pelt + 3 Rime Shard + 1 Sovereign's Shard) | — | 560 | SM_I_RimeCatalyst | a glowing catalyst stone bound from Frost Pelt, Rime Shard, Sovereign's Shard |
| mat_frost_pelt | Frost Pelt | material | — | — | — | — | — | Rime Wolf 12%; Snowhide Brute 10% | — | 55 | SM_I_FrostPelt | a small pickup: frost pelt, as its name says, in ice blue, snow white, slate, pale gold |
| mat_rime_shard | Rime Shard | material | — | — | — | — | — | Frost Wisp 8%; Glacier Crab 10%; Icebound Sentry 12% | — | 55 | SM_I_RimeShard | a small pickup: rime shard, as its name says, in ice blue, snow white, slate, pale gold |
| mat_sovereigns_shard | Sovereign's Shard | token | — | — | — | — | — | Kyrr, the Rime Sovereign 25% | — | — | SM_I_SovereignsShard | Kyrr, the Rime Sovereign's token: a small keepsake that clearly belongs to them |
| cat_verdant | Verdant Catalyst | catalyst | — | — | — | — | — | Saberjaw, the Ruin Lion 2%; recipe at the Grand Forge (4 Croc Scale + 3 Jungle Vine + 2 Rot Spore + 1 Lion's Seal) | — | 1,335 | SM_I_VerdantCatalyst | a glowing catalyst stone bound from Croc Scale, Jungle Vine, Rot Spore, Lion's Seal |
| mat_croc_scale | Croc Scale | material | — | — | — | — | — | Tide Crocodile 12% | — | 135 | SM_I_CrocScale | a small pickup: croc scale, as its name says, in jungle green, teal, sunlit gold, mossy stone |
| mat_jungle_vine | Jungle Vine | material | — | — | — | — | — | Vine Strangler 12%; Ruin Cub 6% | — | 135 | SM_I_JungleVine | a small pickup: jungle vine, as its name says, in jungle green, teal, sunlit gold, mossy stone |
| mat_rot_spore | Rot Spore | material | — | — | — | — | — | Vine Strangler 5%; The Rotgrub 40% | — | 135 | SM_I_RotSpore | a small pickup: rot spore, as its name says, in jungle green, teal, sunlit gold, mossy stone |
| mat_lions_seal | Lion's Seal | token | — | — | — | — | — | Saberjaw, the Ruin Lion 25% | — | — | SM_I_LionsSeal | Saberjaw, the Ruin Lion's token: a small keepsake that clearly belongs to them |
| cat_sun | Sun Catalyst | catalyst | — | — | — | — | — | Khaztar, the Dune Centurion 2%; recipe at the Grand Forge (4 Jackal Hide + 3 Sand Glass + 2 Scorpion Barb + 1 Centurion's Seal) | — | 4,235 | SM_I_SunCatalyst | a glowing catalyst stone bound from Jackal Hide, Sand Glass, Scorpion Barb, Centurion's Seal |
| mat_jackal_hide | Jackal Hide | material | — | — | — | — | — | Dune Jackal 12% | — | 425 | SM_I_JackalHide | a small pickup: jackal hide, as its name says, in sand gold, canyon red, oasis teal, bleached white |
| mat_sand_glass | Sand Glass | material | — | — | — | — | — | Mirage Wisp 8%; Sand Wyrmling 10%; Cactus Brute 6% | — | 425 | SM_I_SandGlass | a small pickup: sand glass, as its name says, in sand gold, canyon red, oasis teal, bleached white |
| mat_scorpion_barb | Scorpion Barb | material | — | — | — | — | — | Dune Stinger 40% | — | 425 | SM_I_ScorpionBarb | a small pickup: scorpion barb, as its name says, in sand gold, canyon red, oasis teal, bleached white |
| mat_centurions_seal | Centurion's Seal | token | — | — | — | — | — | Khaztar, the Dune Centurion 25% | — | — | SM_I_CenturionsSeal | Khaztar, the Dune Centurion's token: a small keepsake that clearly belongs to them |
| cat_spore | Spore Catalyst | catalyst | — | — | — | — | — | Sporegut, the Toadstool Colossus 2%; recipe at the Grand Forge (5 Glowcap + 3 Bog Silk + 1 Colossus Spore) | — | 18,355 | SM_I_SporeCatalyst | a glowing catalyst stone bound from Glowcap, Bog Silk, Colossus Spore |
| mat_bog_silk | Bog Silk | material | — | — | — | — | — | Mire Toad 8%; Bog Lurker 12%; Bog Toad King 40% | — | 1,835 | SM_I_BogSilk | a small pickup: bog silk, as its name says, in violet, toxic green, black water, glowing cyan |
| mat_glowcap | Glowcap | material | — | — | — | — | — | Sporeling 10%; Glowcap Moth 12%; Fungal Knight 8% | — | 1,835 | SM_I_Glowcap | a small pickup: glowcap, as its name says, in violet, toxic green, black water, glowing cyan |
| mat_colossus_spore | Colossus Spore | token | — | — | — | — | — | Sporegut, the Toadstool Colossus 25% | — | — | SM_I_ColossusSpore | Sporegut, the Toadstool Colossus's token: a small keepsake that clearly belongs to them |
| cat_bloom | Bloom Catalyst | catalyst | — | — | — | — | — | Old Thornback, the Grove Titan 2%; recipe at the Grand Forge (5 Bloom Petal + 3 Griffin Down + 1 Titan's Heartwood) | — | 26,485 | SM_I_BloomCatalyst | a glowing catalyst stone bound from Bloom Petal, Griffin Down, Titan's Heartwood |
| mat_bloom_petal | Bloom Petal | material | — | — | — | — | — | Petal Sprite 12%; Bramble Boar 6%; Briar Golem 8% | — | 2,650 | SM_I_BloomPetal | a small pickup: bloom petal, as its name says, in blossom pink, white, sky blue, fresh green |
| mat_griffin_down | Griffin Down | material | — | — | — | — | — | Featherless Griffin 12%; Skywing Griffin 40% | — | 2,650 | SM_I_GriffinDown | a small pickup: griffin down, as its name says, in blossom pink, white, sky blue, fresh green |
| mat_titans_heartwood | Titan's Heartwood | token | — | — | — | — | — | Old Thornback, the Grove Titan 25% | — | — | SM_I_TitansHeartwood | Old Thornback, the Grove Titan's token: a small keepsake that clearly belongs to them |
| cat_cinder | Cinder Catalyst | catalyst | — | — | — | — | — | The Ashen Abbot 2%; recipe at the Grand Forge (5 Cinder Ash + 3 Bell Bronze + 3 Wraith Cloth + 1 Abbot's Ember) | — | 26,485 | SM_I_CinderCatalyst | a glowing catalyst stone bound from Cinder Ash, Bell Bronze, Wraith Cloth, Abbot's Ember |
| mat_bell_bronze | Bell Bronze | material | — | — | — | — | — | Bell Gargoyle 12% | — | 2,650 | SM_I_BellBronze | a small pickup: bell bronze, as its name says, in ember red, ash grey, obsidian black, bell bronze |
| mat_cinder_ash | Cinder Ash | material | — | — | — | — | — | Ash Imp 12%; Ember Hound 8%; Lava Crawler 10%; Cinder Hound 40% | — | 2,650 | SM_I_CinderAsh | a small pickup: cinder ash, as its name says, in ember red, ash grey, obsidian black, bell bronze |
| mat_wraith_cloth | Wraith Cloth | material | — | — | — | — | — | Fallen Chorister 12%; The Choir Wraith 40% | — | 2,650 | SM_I_WraithCloth | a small pickup: wraith cloth, as its name says, in ember red, ash grey, obsidian black, bell bronze |
| mat_abbots_ember | Abbot's Ember | token | — | — | — | — | — | The Ashen Abbot 25% | — | — | SM_I_AbbotsEmber | The Ashen Abbot's token: a small keepsake that clearly belongs to them |
| cat_dusk | Dusk Catalyst | catalyst | — | — | — | — | — | The Bellwarden 2%; recipe at the Grand Forge (5 Dusk Iron + 4 Grave Wax + 1 Warden's Bell-shard) | — | 26,485 | SM_I_DuskCatalyst | a glowing catalyst stone bound from Dusk Iron, Grave Wax, Warden's Bell-shard |
| mat_dusk_iron | Dusk Iron | material | — | — | — | — | — | Bell Ringer 8%; Dusk Knight 12%; Undying Servant 10% | — | 2,650 | SM_I_DuskIron | a small pickup: dusk iron, as its name says, in dusk blue, slate, candle gold, grave green |
| mat_grave_wax | Grave Wax | material | — | — | — | — | — | Crypt Bat 8%; Lamplighter Wraith 12% | — | 2,650 | SM_I_GraveWax | a small pickup: grave wax, as its name says, in dusk blue, slate, candle gold, grave green |
| mat_wardens_bell_shard | Warden's Bell-shard | token | — | — | — | — | — | The Bellwarden 25% | — | — | SM_I_WardensBellShard | The Bellwarden's token: a small keepsake that clearly belongs to them |

### I.12 Crystals and scrolls (6)
| ID | Name | Kind | Tier | Lv | Damage / defense | Crit | Perk | From | Buy | Sell | Model | Brief |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| crystal_common | Common Crystal | crystal | — | — | — | — | — | dismantling Common gear; Glint's stall, 60 Gild | — | 12 | SM_I_CommonCrystal | a common crystal shard glowing in its tier colour |
| crystal_legendary | Legendary Crystal | crystal | — | — | — | — | — | dismantling Legendary gear; fusion: 5 Rare Crystals + any catalyst | — | 3,000 | SM_I_LegendaryCrystal | a legendary crystal shard glowing in its tier colour |
| crystal_mythic | Mythic Crystal | crystal | — | — | — | — | — | dismantling a mythic; secret process (Appendix S) | — | — | SM_I_MythicCrystal | a mythic crystal shard glowing in its tier colour |
| crystal_rare | Rare Crystal | crystal | — | — | — | — | — | The Rotgrub 10%; dismantling Rare gear; fusion: 5 Uncommon Crystals | — | 150 | SM_I_RareCrystal | a rare crystal shard glowing in its tier colour |
| crystal_uncommon | Uncommon Crystal | crystal | — | — | — | — | — | dismantling Uncommon gear; fusion: 5 Common Crystals | — | 30 | SM_I_UncommonCrystal | a uncommon crystal shard glowing in its tier colour |
| scroll_protect | Protection Scroll | scroll | — | — | — | — | — | Alpha Fangmaw 1.5%; Gorran the Bandit King 3%; Pearlback Sentinel 1.5%; Briarshell 1.5%; Mother Thistle, the Hive Warden 3%; Frost Stalker 1.5%; Rimehorn 1.5%; Kyrr, the Rime Sovereign 3%; The Rotgrub 1.5%; Saberjaw, the Ruin Lion 3%; Dune Stinger 1.5%; Khaztar, the Dune Centurion 3%; Bog Toad King 1.5%; Sporegut, the Toadstool Colossus 3%; Skywing Griffin 1.5%; Old Thornback, the Grove Titan 3%; Cinder Hound 1.5%; The Choir Wraith 1.5%; The Ashen Abbot 3%; The Bellwarden 3% | — | — | SM_I_ProtectionScroll | a rolled parchment sealed with red wax and a hammer stamp |

### I.13 Relics, skill tomes and techniques (23)
| ID | Name | Kind | Tier | Lv | Damage / defense | Crit | Perk | From | Buy | Sell | Model | Brief |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| relic_greenhollow | Greenhollow Relic | relic | — | — | — | — | — | every enemy on Floor 1 0.01% | — | — | SM_I_GreenhollowRelic | a dormant relic: a small dull stone carving in birch, mossy granite, driftwood and dark iron with a leaves and wolf fangs motif, faintly warm |
| pack_crescent | Crescent Technique | pack | — | — | — | — | — | Gliderleaf 2% | — | 900 | SM_I_CrescentTechnique | a bound sheet of sword diagrams for the katana |
| pack_duelist | Duelist Technique | pack | — | — | — | — | — | Bark Ogre 2% | — | 900 | SM_I_DuelistTechnique | a bound sheet of sword diagrams for the longsword |
| pack_fencer | Fencer Technique | pack | — | — | — | — | — | Amber Wasp 2% | — | 900 | SM_I_FencerTechnique | a bound sheet of sword diagrams for the rapier |
| relic_emberleaf | Emberleaf Relic | relic | — | — | — | — | — | every enemy on Floor 2 0.01% | — | — | SM_I_EmberleafRelic | a dormant relic: a small dull stone carving in maple and ash wood, red sandstone cliffs, white-flame torches with a falling leaves and honeycomb motif, faintly warm |
| pack_brawler | Brawler Technique | pack | — | — | — | — | — | Snowhide Brute 2% | — | 1,680 | SM_I_BrawlerTechnique | a bound sheet of sword diagrams for the longsword |
| pack_juggernaut | Juggernaut Technique | pack | — | — | — | — | — | Icebound Sentry 2% | — | 1,680 | SM_I_JuggernautTechnique | a bound sheet of sword diagrams for the greatsword |
| relic_frostmantle | Frostmantle Relic | relic | — | — | — | — | — | every enemy on Floor 3 0.01% | — | — | SM_I_FrostmantleRelic | a dormant relic: a small dull stone carving in packed snow, clear ice, blue stone with a icicles and crowns motif, faintly warm |
| tome_rime_lance | Tome of Rime Lance | tome | — | — | — | — | — | Rime Wolf 0.083%; Frost Wisp 0.083%; Glacier Crab 0.083%; Snowhide Brute 0.083%; Icebound Sentry 0.083%; Kyrr, the Rime Sovereign 0.25% | — | — | SM_I_TomeOfRimeLance | a thick book with the Rime Lance sigil on its cover, glowing faintly |
| pack_iai | Iai Technique | pack | — | — | — | — | — | Ruin Cub 2% | — | 4,005 | SM_I_IaiTechnique | a bound sheet of sword diagrams for the katana |
| pack_tempest | Tempest Technique | pack | — | — | — | — | — | Canopy Ape 2% | — | 4,005 | SM_I_TempestTechnique | a bound sheet of sword diagrams for the dual longswords |
| relic_verdant_deep | Verdant Deep Relic | relic | — | — | — | — | — | every enemy on Floor 4 0.01% | — | — | SM_I_VerdantDeepRelic | a dormant relic: a small dull stone carving in palm and kapok wood, green-stained temple stone, bone with a lion manes and sun discs motif, faintly warm |
| pack_pendulum | Pendulum Technique | pack | — | — | — | — | — | Cactus Brute 2% | — | 12,705 | SM_I_PendulumTechnique | a bound sheet of sword diagrams for the greatsword |
| pack_twin_fang | Twin Fang Technique | pack | — | — | — | — | — | Dune Jackal 2% | — | 12,705 | SM_I_TwinFangTechnique | a bound sheet of sword diagrams for the dual longswords |
| pack_viper | Viper Technique | pack | — | — | — | — | — | Mirage Wisp 2% | — | 12,705 | SM_I_ViperTechnique | a bound sheet of sword diagrams for the rapier |
| relic_sunscar | Sunscar Relic | relic | — | — | — | — | — | every enemy on Floor 5 0.01% | — | — | SM_I_SunscarRelic | a dormant relic: a small dull stone carving in layered red sandstone, sun-baked brick, bronze with a suns and scorpion tails motif, faintly warm |
| tome_thousand_cuts | Tome of Thousand Cuts | tome | — | — | — | — | — | Dune Jackal 0.083%; Mirage Wisp 0.083%; Sand Wyrmling 0.083%; Cactus Brute 0.083%; Centaur Lancer 0.083%; Khaztar, the Dune Centurion 0.25% | — | — | SM_I_TomeOfThousandCuts | a thick book with the Thousand Cuts sigil on its cover, glowing faintly |
| relic_murkcap | Murkcap Relic | relic | — | — | — | — | — | every enemy on Floor 7 0.01% | — | — | SM_I_MurkcapRelic | a dormant relic: a small dull stone carving in mud, giant mushroom flesh, rotted wood with a mushroom gills and spores motif, faintly warm |
| relic_bloomcrest | Bloomcrest Relic | relic | — | — | — | — | — | every enemy on Floor 8 0.01% | — | — | SM_I_BloomcrestRelic | a dormant relic: a small dull stone carving in blossom wood, pale limestone, living roots with a petals and feathers motif, faintly warm |
| tome_mending_glow | Tome of Mending Glow | tome | — | — | — | — | — | Grove Wanderer 0.083%; Skywing Griffin 0.25% | — | — | SM_I_TomeOfMendingGlow | a thick book with the Mending Glow sigil on its cover, glowing faintly |
| tome_verdant_ward | Tome of Verdant Ward | tome | — | — | — | — | — | Petal Sprite 0.083%; Bramble Boar 0.083%; Grove Wanderer 0.083%; Featherless Griffin 0.083%; Briar Golem 0.083%; Old Thornback, the Grove Titan 0.25% | — | — | SM_I_TomeOfVerdantWard | a thick book with the Verdant Ward sigil on its cover, glowing faintly |
| relic_cinderwrath | Cinderwrath Relic | relic | — | — | — | — | — | every enemy on Floor 9 0.01% | — | — | SM_I_CinderwrathRelic | a dormant relic: a small dull stone carving in black rock, obsidian, scorched stone, bronze with a bells and flames motif, faintly warm |
| relic_duskveil | Duskveil Relic | relic | — | — | — | — | — | every enemy on Floor 10 0.01% | — | — | SM_I_DuskveilRelic | a dormant relic: a small dull stone carving in dark blue-grey stone, black iron, old wax with a lamps and bells motif, faintly warm |

### I.14 Unique (1)
| ID | Name | Kind | Tier | Lv | Damage / defense | Crit | Perk | From | Buy | Sell | Model | Brief |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| u_the_bound_blade | The Bound Blade | unique | — | — | — | — | — | the Creator only (Barcode's character); can't drop, trade, sell, craft or be dismantled | — | — | SM_W_BoundBlade_Edge | takes the mesh of any sword in the game, plus a thin gold line of light along its edge that never changes (SM_W_BoundBlade_Edge) |

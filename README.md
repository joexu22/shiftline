# Shiftline

Shiftline is a single-player, real-time party RPG. Walk a drowned coast, climb seven terraces, and shift the whole party’s jobs at once. One repository builds the HTML5 game for [patch.gg](https://patch.gg/play/joe-xu/shiftline) and a DOM-free fight adapter for [Spawn 7](https://www.spawn.co/docs/spawn-7).

Open **Shiftline.html** for the standalone game, or **dist/index.html** with its neighboring MP3 and art folder in a recent browser. The game runs offline with original pixel art, no external asset requests and no account. Progress, formations, best times and settings are saved in browser storage where available. File URLs and the local preview have separate storage.

## The journey

**New journey** on the title screen is the walking game: a shore, the town of Saltfoot, a road and a nine-room cistern with the town's bell at the bottom. **Battle climb** holds the older terrace-by-terrace campaign and the Warden trial. Each has its own save. The journey's dialogue is a placeholder.

- Walk with the arrow keys or WASD, hold Shift to run, Space to talk. Click, touch and gamepad also work. Escape opens the menu.
- **1 to 4** use a power in the world, paid for with Grace: Bear pushes and pulls stones, Listen hears what somebody is not saying, Still freezes spouts, Tend grows vines. Lamps refill Grace and HP.
- Creatures can be seen and avoided. Catching one from behind starts the fight with full ATB.
- Gear, vows (one of two at levels 3, 6 and 9) and six **embers** build the party. Embers strengthen their carrier. In a fight **Z X C V B N** lets each out once, and after three **T** sings the Chorus.
- The game saves by itself and resumes at the last door. System > Go back to the door resets a room's stones.

Rules live in src/world: data.js (numbers), maps.js (rooms), room.js (puzzles, no DOM), state.js (save and party), script.js (words). world.js runs it, draw.js and people.js paint it, menu.js is the menus. tests/world.test.js proves every room can be finished, and tests/route.js fights the area in order at four reaction speeds.

## The climb

New climb opens on the gate, then the map. Each terrace has a prologue, two fights and a boss. The prologue brings its person into the party. From Wrath on you choose three of whoever has been met, and that terrace's person must go to their own boss. Winning opens the next stop. Cleared fights stay open and keep a best time. Design notes are in design/zones.md and design/falls.md.

Every terrace boss has a **road**, the step from falls.md that its person would not take. The boss cannot drop below 12% HP until it is done.

| Boss | Road |
| --- | --- |
| The Unfallen Arch | Someone other than Ash takes the marked hit with Sentry |
| The Ledger | Io gives Favor to the fighter marked LEAD |
| The Clean Volley | Cal Breaks a chain before it staggers |
| The Dry Seal | Vex leaves offense for a Sentinel formation during a marked cast, holding a full slot |
| The Keeper of Keys | One person stays down for ten seconds |
| The Locked Pantry | Two attackers stay out for seven seconds of a stagger |
| The Perfect Fourth | Len lands three early hits |

Two verbs are learned on the way. **Focus** (F or tap a party card, from Envy) picks who a Synergist gives Favor, 50% more damage for 12 seconds. **Break** (E, from Wrath) spends an unfinished chain as one blow. A home role is 15% stronger and an unlearned role 25% weaker. Settings hold the volumes and three difficulty levels. **Warden trial** on the title screen is the original fight with Rin, Sol and Tao, unchanged.

## First fight

The climb opens on the gate. Ash is alone against four stair pests: a salt mite, a cinder pup, a lantern thief, and a salt ram. Those beats teach the gauge, the chain, a two-job shift, and Sentry. Then the map opens. Skip the lessons from the footer. The rest of this section describes the Warden trial.

- Start in **1 Assault**. Blue ATB slots charge continuously. At three slots each fighter automatically spends their queue. **Q** commits the available whole slots early.
- The upper gold bar tracks chain percentage and the lower blue bar counts down to a reset. Each Commando strike adds 2.5 seconds of hold time. Every Ravager spark adds eight percentage points. The lower bar turns red with two seconds left. Swap to **2 Overload** with time in reserve to push toward 220%. The chain drops to 100% if the timer runs out.
- At stagger, the lower bar becomes the remaining damage window. Use **3 Execution**. The Warden freezes for nine seconds. Its current cast then resumes with the time it had left.
- During **Core rupture**, press **G** or tap **Sentry** in the last three seconds. A living Sentinel takes the reduced hit alone. You see a blue shield and the boss targets the defender. Sentry uses your current Sentinel or shifts to the first formation with a living one. Stay in that formation through impact. A stagger freezes the countdown. Normal **4 Bulwark** still protects the party without timing a block. Use **5 Recovery** for healing and revives, then get back to Assault.
- Try starting in **6 Disrupt** for one volley. After Haste, Bravery and Faith land, switch to **2 Overload**. Hit **3 Execution** when the Warden staggers. At half HP it raises a 12-second Barrier that halves damage. Return to **6** until the Saboteur casts Dispel.
- Open **Status** to freeze the action and see active modifiers, time remaining, and the current jobs. Party buffs are green on the left. Debuffs in purple sit beneath the Warden’s own gauges.
- The first shift in battle restores full ATB. Further refills are available every 12 seconds on a shift. Changing roles clears queued commands and retains unspent slots. Each shift stops actions for 0.35 seconds and locks new shifts for one second.
- Win before the three-minute meltdown. Only a full party wipe ends the fight early. **Space** starts or pauses. The speed button cycles between normal, double and half speed. The field guide and log pause the fight. **M** toggles the score, which starts with battle and pauses with play.

## Roles

| Role | What to watch for |
| --- | --- |
| COM | Strike holds the chain. Smash finishes a volley during stagger. |
| RAV | Spark adds eight points. Arc adds eleven against Deshell. |
| SYN | Haste speeds up charging. Bravery and Faith strengthen physical and magic hits respectively. With a Sentinel or incoming Core rupture, the Synergist opens with Shell against magic or Protect against physical hits. |
| SAB | Deprotect and Deshell increase damage from physical and magic hits respectively. Slow delays the next attack. Dispel removes Barrier. Debuff casts extend the chain. |
| SEN | Guard protects the Sentinel from Jam and enables a counter after a hit. Provoke adds time to a fading chain. Sentry intercepts the boss’s strongest attack. |
| MED | Raise takes priority over critical healing, then Esuna clears the Jam inflicted by Rail shot. Cure targets the lowest HP fraction. |

Buffs and debuffs survive role changes. Their base duration is 18 seconds. The Warden resists 25% of Slow, so it lasts 13.5 seconds. Each new enemy can define its own stagger threshold, chain resistance, debuff resistance and phase defenses in src/content.js.

### Reference notes

The [WhiteRecomp launcher](https://github.com/ps4star/WhiteRecomp/blob/e211a7be513a653628392c71549945ad31b96a58/launcher_src/rando.odin#L20-L32) documents per-enemy stagger, chain and status parameters. [XRC’s FF13 override](https://github.com/ps4star/XRC/blob/ef19e66f01acd371fd270dd4e93805bf750ec902/overrides/Final%20Fantasy%20XIII/ovr_game.c#L4647-L4674) describes target scoring and calls back into the game. The [battle primers](https://jegged.com/Games/Final-Fantasy-XIII/Datalog/Primers-Battle.html) and [game manual](https://images-na.ssl-images-amazon.com/images/G/15/electronics/FFXIII-Manual-English._V373561155_.pdf#page=17) inform the role choices. Shiftline uses its own actions, priorities, timers and damage formulas. No Steam files are required.

## Development

Use Node 22 or newer. The preview command uses Python 3.

```sh
npm ci --ignore-scripts
npm test
npm run build
npm run preview
```

The preview is at http://127.0.0.1:7634/. Rebuild and refresh after editing. `npm run build` bundles the game into `dist/index.html` and `dist/cinder-rush.mp3`, mirrors that tree to `public/`, and writes a standalone `Shiftline.html` with embedded music. The instrumental score **Cinder Rush** was created with Google Lyria through Gemini. The original direction is in assets/lyria-prompt.txt. Each of the seven has a theme, also made with Lyria, that plays on their terrace, prologue and party screens. The prompts are in music/themes.mjs, every take is in music/takes, and music/listen.html compares them. `npm run themes -- io` makes a new take of one theme and bills the signed-in Google Cloud account.

- **src/content.js** contains the six presets, role descriptions, timing, character stats and Warden attack patterns. Each phase starts on a fractional HP threshold. Its pattern starts after the pending attack.
- **src/combat.js** is the deterministic 20 Hz simulation. Pass a different enemy to createBattle(deck, enemy) to run another encounter. Each role has an action function. Returning false saves the slot when no valid action exists. Add new role metadata and an action together. The event stream is bounded to the last 120 entries.
- **src/campaign.js** holds the cast, stops, enemies, story text, save format and progress rules. It has no DOM. **src/app.js** draws the title, map, story, party, settings and ending screens, and hands one encounter at a time to openBattle in src/ui.js.
- **src/scenes.js** and **src/foes.js** draw the backdrops and terrace enemies with the primitives in src/pixel.js. **src/sfx.js** synthesizes the sound effects.
- **src/ui.js** handles time accumulation, user input, deck persistence, hints and the HUD. **src/arena.js** draws the canvas from the state and events. Swap the renderer without changing combat rules.
- **src/spawn-adapter.js** is the headless session for Spawn 7. It never reads a page shell. **src/battle-engine.js** stays the drop-in barrel around **src/combat.js**.
- **tests/bot.js** plays every campaign fight at several reaction speeds and on every difficulty. The tests also check that no single formation wins by standing still.
- **tests/sim.js** drives automated strategies using the same shift and step functions as the player. The tests include seeded input sequences, timing boundaries, fixed-formation failures and multiple winning decision intervals.

Fights field one to three party members against one enemy. Multiple enemies would need targeting, arena and HUD changes. The rules and numbers are original to this prototype.

## Patch

[Play Shiftline](https://patch.gg/play/joe-xu/shiftline) · [Listing and feedback](https://patch.gg/games/joe-xu/shiftline)

Version 0.5.0 is the RPG and build-systems release, ready to publish on Patch under `joe-xu/shiftline`. A release contains everything in `dist/`: `index.html`, `cinder-rush.mp3`, and the art, letters, themes and voice folders. Listing copy and screenshots for the previous public build are in `listing/0.4.0`.

```sh
npm test
npm run build:patch
npx pch validate
npx pch publish
```

`npm run build:patch` regenerates `dist/` and `public/` from scratch. Keep personal files outside both generated directories. `npm run check:patch` checks `patch.json`, builds the expected files in memory and compares both directories byte for byte against current sources. It also runs `pch validate` when available. The configured release channel is public. Each Patch version publishes once, so bump both `package.json` and `patch.json` before the next upload.

## Spawn 7

Spawn 7 runs on a WebGPU canvas with typed multiplayer fields. It has no page shell. `src/spawn-adapter.js` wraps the pure fight (`src/battle-engine.js`, `src/combat.js`, specs, loot, paradigms) and exposes `createSpawnSession`, `step(dt, inputs)`, and `getRenderState()`. The starter tree is in `spawn/`.

```sh
npm run build:spawn
```

That writes a gitignored `spawn-export/` bundle:

- `spawn-export/source/` — text source, `GAME-SPEC.md`, and `ASSETS.md`
- `spawn-export/spawn/` — the Spawn 7 tree plus a self-contained ESM bundle of the adapter

Follow [Bring a Game You Already Made](https://www.spawn.co/docs/bring-a-game-you-already-made): carry the assets, copy `spawn-export/spawn/` into the world, and push to `main`. Details are in `spawn/DEPLOY.md`. Co-op surge uses a shared charge field so allies can add with `+=`.

## The tales (draft)

Each of the seven has three acted scenes: the fall before their terrace, the shade before its boss, and the return after it. The script is in src/tales.js and the player is src/novel.js. The story is still a draft: set `ACTED` to false in src/app.js to go back to the original prose prologues. Only Virgil's lines in the opening are voiced. `npm run voice` records every line and bills the signed-in Google Cloud account, so leave it until the script is settled.

## Build systems (prototype)

The 2026-12-24 direction is in `design/BUILD-SYSTEMS.md`. Spec trees live in `src/specs.js`, rolled loot and the forge in `src/loot.js`, and the computed sheet in `src/build.js`. `src/combat.js` stays deterministic and only reads optional roster fields. Depth 0, empty specs and empty loot slots leave the original fights unchanged. Journey menus add Specs, Forge and Sheet. The climb party page and the prepare screen expose the same ladder.

## Levels and slots

Curves and perks are in src/growth.js. Each fight has a level, and foes grow on the same curves as fighters. Those who fight earn full experience, others who have been met earn 70%, and a repeated fight pays half. As in Final Fantasy XIII, people begin with two ATB slots, gain a third when shifting opens (the third gate lesson), and a fourth by climbing their own terrace.

## Lettering

Titles, shouts and battle words are pictures made by `npm run letters` from the comic font library on this machine. The fonts are Blambot's. Their licence needs a paid upgrade to embed font files, so only pictures ship, and commercial use of the pictures needs checking at blambot.com/pages/licenses. Run `npm run letters` after changing a chapter title or a shouted line.

## Title and fitting

src/title.js draws the pixel title at 320×180. The entry page starts its music at once where the browser allows it. Otherwise the first key or click starts it. src/fit.js scales each screen to the window; phones scroll instead. The title font is Press Start 2P (SIL OFL, licence in assets/fonts).

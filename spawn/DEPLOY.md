# Deploy Shiftline to Spawn 7

Shiftline’s fight is a deterministic 20 Hz simulation. Spawn 7 runs that fight on a WebGPU canvas with typed multiplayer fields. This folder is the starter tree: `arena.yml`, `arena.js`, `hud.js`.

## What Spawn 7 expects

- Game code uses `schema`, `step(t, dt)`, `mesh(m)`, and WGSL `shader`.
- Shared state lives in typed fields. `+=` and `-=` combine contributions from every player.
- There is no page shell. Draw the HUD on the game canvas. An `OffscreenCanvas` can supply a texture.
- Docs: [Spawn 7](https://www.spawn.co/docs/spawn-7), [Bring a Game You Already Made](https://www.spawn.co/docs/bring-a-game-you-already-made).

## Local export

From the repository root:

```sh
npm ci --ignore-scripts
npm run build:spawn
```

That writes a gitignored `spawn-export/` bundle:

- `spawn-export/source/` — Shiftline’s text source, `GAME-SPEC.md`, and `ASSETS.md`
- `spawn-export/spawn/` — this tree plus a self-contained ESM bundle of `src/spawn-adapter.js`

## Bring the game across

1. Read `spawn-export/source/GAME-SPEC.md` and keep `source/` as the original game.
2. Create a Spawn 7 world and carry each asset listed in `ASSETS.md`. Reference carried files as `/cdn/…`.
3. Copy `spawn-export/spawn/` into the world tree. The bundled adapter has zero external imports.
4. `git push` to the world’s `main`. Play URL is on the create receipt; append `@dev` for the console.
5. Publish from the Spawn dashboard when the fight, HUD, and co-op surge feel right.

## Adapter contract

```js
import { createSpawnSession } from './spawn-adapter.js'

const session = createSpawnSession({ boss: 'trial', depth: 0, party: ['ash', 'io', 'cal'], seed: 1 })
session.step(1 / 60, { paradigm: 2, surge: false, pause: false })
const hud = session.getRenderState()
```

`step(dt, inputs)` accepts paradigm keys `1`–`6`, tactical pause, surge overdrive, restart, next boss, and `allySurge` so a second player can add to the shared charge.

## Multiplayer

Every Spawn world is multiplayer. Shiftline’s original game is single-player. On Spawn, one shared arena holds the boss. Each player can shift, pause, and fire surge. Surge charge is a shared field: allies add with `+=`. When the boss falls, the room sees victory together; restart or next boss is a shared input.

## Preview

Install the Spawn CLI, then from a clone of the world:

```sh
spawn preview
```

Open the preview URL in a WebGPU browser. Keys `1`–`6` shift paradigms. Hold the pointer to contribute surge charge.

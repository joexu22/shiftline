# Battle engine

`src/combat.js` is the fight. It is deterministic, runs at 20 Hz (`STEP = 0.05`), and does not roll dice, touch the DOM, or read a save. `src/battle-engine.js` is the drop-in barrel for another game.

## Drop it in

```js
import {
  createBattle,
  step,
  shift,
  STEP,
  roles,
  runHeadlessEncounter,
} from './battle-engine.js'

const roster = [
  { name: 'Pike', max: 900, attack: 1.1, charge: 1.05, color: '#f4d7a1' },
  { name: 'Moth', max: 820, attack: 0.96, charge: 1.18, color: '#9ad7ff' },
  { name: 'Reed', max: 1040, attack: 0.9, charge: 1, color: '#b7f0c8' },
]
const formations = [
  { name: 'Strike', roles: ['COM', 'RAV', 'RAV'] },
  { name: 'Wall', roles: ['SEN', 'MED', 'SYN'] },
]
const boss = {
  name: 'Glass Colossus',
  max: 4200,
  limit: 60,
  threshold: 180,
  stagger: 6,
  chainResistance: 0,
  phases: [{ at: 1, pattern: [0, 1] }],
  moves: [
    { name: 'Shard', kind: 'physical', time: 3.5, power: 90, all: false },
    { name: 'Shatter', kind: 'magic', time: 4.4, power: 160, all: true, danger: true },
  ],
}

const fight = createBattle(formations, boss, { roster })
while (!fight.result) step(fight)

const report = runHeadlessEncounter({ roster, formations, enemy: boss, seconds: 15 })
```

Pass your own roster, paradigm list, and boss record. Role ids stay `COM`, `RAV`, `SEN`, `MED`, `SYN`, and `SAB`. `roles` holds the names and colors.

## What the barrel exports

- Step loop: `STEP`, `createBattle`, `step`, `shift`, `commit`
- Paradigm definitions: `roles`, `defaultDeck`, `statuses`, `rules`
- Stagger and status helpers: `staggerState`, `statusState`, `castTime`, `targets`, `sentry`, `sentryOption`, `partyLean`, `surgeReady`, `fireSurge`
- Headless helper: `runHeadlessEncounter({ roster, formations, enemy, seconds })`

Loot, specs, Depth, Saltfoot, and the seven terraces stay outside this surface. A new game can keep its own progression and still reuse the fight.

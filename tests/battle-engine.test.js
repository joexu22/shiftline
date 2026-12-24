import test from 'node:test'
import assert from 'node:assert/strict'
import {
  STEP,
  createBattle,
  roles,
  runHeadlessEncounter,
  staggerState,
  statusState,
} from '../src/battle-engine.js'

const roster = [
  { name: 'Pike', max: 900, attack: 1.1, charge: 1.05, color: '#f4d7a1' },
  { name: 'Moth', max: 820, attack: 0.96, charge: 1.18, color: '#9ad7ff' },
  { name: 'Reed', max: 1040, attack: 0.9, charge: 1, color: '#b7f0c8' },
]
const formations = [
  { name: 'Strike', roles: ['COM', 'RAV', 'RAV'] },
  { name: 'Wall', roles: ['SEN', 'MED', 'SYN'] },
  { name: 'Mend', roles: ['MED', 'MED', 'SEN'] },
]
const enemy = {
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

test('battle-engine barrel runs a custom roster and boss with full determinism', () => {
  assert.equal(typeof document, 'undefined')
  assert.equal(typeof localStorage, 'undefined')
  assert.equal(STEP, 0.05)
  assert.equal(roles.SEN.name, 'Sentinel')
  const a = runHeadlessEncounter({ roster, formations, enemy, seconds: 12 })
  const b = runHeadlessEncounter({ roster, formations, enemy, seconds: 12 })
  assert.deepEqual(a, b)
  assert.ok(a.damage > 0)
  assert.equal(a.teamHp.length, 3)
  const live = createBattle(formations, enemy, { roster })
  assert.equal(staggerState(live).chain, 100)
  assert.equal(statusState(live).barrier, 0)
})

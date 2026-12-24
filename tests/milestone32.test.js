import test from 'node:test'
import assert from 'node:assert/strict'
import { gearPowerDelta } from '../src/pwr.js'
import { applyPhase2, phase2TickVisible } from '../src/phase2.js'
import { fresh, fighter, stops } from '../src/campaign.js'
import { rollItem } from '../src/loot.js'
import { dummyFromClimb } from '../src/dummy.js'

test('gear power delta reports NEW, equal, and signed power against the worn slot', () => {
  const save = fresh()
  const worn = rollItem({ seed: 3, id: 'loot-1', slot: 'weapon', rarity: 'rare', ilvl: 8 })
  const better = rollItem({ seed: 9, id: 'loot-2', slot: 'weapon', rarity: 'mythic', ilvl: 12 })
  const same = { ...worn, id: 'loot-3' }
  save.loot = [worn, better, same]
  save.wornLoot.ash = { weapon: null, armor: null, relic: null }
  assert.equal(gearPowerDelta(save, 'ash', better, fighter).label, 'NEW')
  save.wornLoot.ash.weapon = worn.id
  assert.equal(gearPowerDelta(save, 'ash', worn, fighter), null)
  const equal = gearPowerDelta(save, 'ash', same, fighter)
  assert.equal(equal.label, '=')
  const up = gearPowerDelta(save, 'ash', better, fighter)
  assert.equal(up.kind, 'up')
  assert.match(up.label, /^\+\d+ PWR$/)
  const down = gearPowerDelta({ ...save, wornLoot: { ...save.wornLoot, ash: { weapon: better.id, armor: null, relic: null } } }, 'ash', worn, fighter)
  assert.equal(down.kind, 'down')
  assert.match(down.label, /^−\d+ PWR$/)
  const bare = fresh()
  bare.party = ['ash', 'io', 'cal']
  bare.at = [3, 1]
  assert.equal(dummyFromClimb(bare, { seconds: 15, depth: 0 }).dps, 599.9)
})

test('Phase 2 tick shows on Depth 1+ bosses and Cinder Sovereign, and stays off at Depth 0', () => {
  const warden = stops.find((stop) => stop.key === 'warden').nodes.find((node) => node.enemy).enemy
  const sovereign = stops.find((stop) => stop.key === 'sovereign').nodes[0].enemy
  assert.equal(phase2TickVisible(warden, 0, { boss: true }), false)
  assert.equal(applyPhase2(warden, 0, { boss: true }).phase2, undefined)
  assert.equal(phase2TickVisible(warden, 1, { boss: true }), true)
  assert.equal(phase2TickVisible(warden, 5, { boss: true }), true)
  assert.equal(phase2TickVisible(sovereign, 0, { boss: true, sovereign: true }), false)
  assert.equal(phase2TickVisible(sovereign, 1, { boss: true, sovereign: true }), true)
  assert.equal(phase2TickVisible(warden, 5, { boss: false }), false)
})

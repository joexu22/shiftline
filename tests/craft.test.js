import test from 'node:test'
import assert from 'node:assert/strict'
import { rollItem, bulkSalvagePlan, salvageValue } from '../src/loot.js'
import { compareLoot, sheetDelta } from '../src/build.js'
import { dummyFromWorld, dummyFromClimb, runDummy } from '../src/dummy.js'
import { defaultDeck } from '../src/campaign.js'
import {
  fresh as freshWorld,
  restore as restoreWorld,
  fighter as worldFighter,
  wearLoot,
  lockLoot,
  bulkSalvage,
  salvageLoot,
  saveLoadout,
  loadLoadout,
  spendSpec,
} from '../src/world/state.js'
import {
  fresh as freshClimb,
  restore as restoreClimb,
  fighter as climbFighter,
  wearLoot as wearClimb,
  lockLoot as lockClimb,
  bulkSalvage as bulkClimb,
  saveLoadout as saveClimbLoadout,
  loadLoadout as loadClimbLoadout,
  spendSpec as spendClimb,
} from '../src/campaign.js'
import { TREES } from '../src/specs.js'

const stout = (id, hp, slot = 'armor') => {
  const item = rollItem({ seed: 3, rarity: 'rare', slot, ilvl: 4, id })
  item.affixes = [{ key: 'hp', value: hp }]
  item.set = null
  item.unique = null
  return item
}

test('gear deltas compare a spare piece against the worn slot', () => {
  const save = freshWorld()
  const worn = stout('loot-worn', 20)
  const spare = stout('loot-spare', 80)
  save.loot.push(worn, spare)
  wearLoot(save, 'ash', 'armor', worn.id)
  const delta = compareLoot(save, 'ash', 'armor', spare.id, worldFighter)
  assert.equal(delta.hp, 60)
  assert.ok(delta.hp > 0)
  const same = compareLoot(save, 'ash', 'armor', worn.id, worldFighter)
  assert.equal(same.hp, 0)
  const climb = freshClimb()
  climb.loot = [stout('c-worn', 10), stout('c-spare', 40)]
  const wornClimb = wearClimb(climb, 'ash', 'armor', 'c-worn')
  const climbDelta = compareLoot(wornClimb, 'ash', 'armor', 'c-spare', climbFighter)
  assert.equal(climbDelta.hp, 30)
  assert.deepEqual(sheetDelta(worldFighter(save, 'ash'), worldFighter(save, 'ash')).hp, 0)
})

test('bulk salvage protects worn, locked, and mythic pieces and reports shards', () => {
  const save = freshWorld()
  const common = rollItem({ seed: 1, rarity: 'common', slot: 'weapon', ilvl: 2, id: 'c1' })
  const locked = rollItem({ seed: 2, rarity: 'common', slot: 'armor', ilvl: 2, id: 'c2' })
  const worn = rollItem({ seed: 4, rarity: 'common', slot: 'relic', ilvl: 2, id: 'c3' })
  const mythic = rollItem({ seed: 8, rarity: 'mythic', slot: 'weapon', ilvl: 6, id: 'm1' })
  save.loot.push(common, locked, worn, mythic)
  wearLoot(save, 'ash', 'relic', worn.id)
  lockLoot(save, locked.id)
  const plan = bulkSalvagePlan(save, 'common')
  assert.equal(plan.count, 1)
  assert.equal(plan.shards, salvageValue(common))
  const got = bulkSalvage(save, 'common')
  assert.equal(got.count, 1)
  assert.equal(got.shards, salvageValue(common))
  assert.deepEqual(
    save.loot.map((x) => x.id).sort(),
    ['c2', 'c3', 'm1'],
  )
  assert.equal(salvageLoot(save, locked.id), false)
  assert.equal(salvageLoot(save, worn.id), false)
  assert.equal(save.wornLoot.ash.relic, worn.id)
  assert.equal(bulkSalvage(save, 'mythic').count, 0)
  assert.ok(save.loot.some((x) => x.id === 'm1'))

  let climb = freshClimb()
  const climbLocked = { ...locked, locked: false }
  climb = { ...climb, loot: [{ ...common }, climbLocked, { ...worn }, { ...mythic }] }
  climb = wearClimb(climb, 'io', 'relic', worn.id)
  climb = lockClimb(climb, climbLocked.id)
  const after = bulkClimb(climb, 'common')
  assert.equal(after.loot.length, 3)
  assert.ok(after.shards >= salvageValue(common))
  assert.ok(after.loot.every((x) => x.id !== 'c1'))
})

test('loadouts round-trip specs and worn loot through save restore', () => {
  const save = freshWorld()
  save.xp.ash = 8000
  const first = TREES.ash.nodes.find((n) => !n.req.length)
  assert.ok(spendSpec(save, 'ash', first.id))
  const blade = stout('loot-blade', 12, 'weapon')
  save.loot.push(blade)
  wearLoot(save, 'ash', 'weapon', blade.id)
  assert.ok(saveLoadout(save, 'ash', 0, 'Virtue kit'))
  save.specs.ash = []
  wearLoot(save, 'ash', 'weapon', null)
  assert.ok(loadLoadout(save, 'ash', 0))
  assert.deepEqual(save.specs.ash, [first.id])
  assert.equal(save.wornLoot.ash.weapon, blade.id)
  const again = restoreWorld(JSON.stringify(save))
  assert.equal(again.loadouts.ash[0].name, 'Virtue kit')
  assert.deepEqual(again.loadouts.ash[0].specs, [first.id])
  assert.equal(again.loadouts.ash[0].wornLoot.weapon, blade.id)

  let climb = freshClimb()
  climb.xp = { ash: 8000, io: 8000, cal: 8000 }
  climb = spendClimb(climb, 'ash', first.id)
  climb = { ...climb, loot: [blade] }
  climb = wearClimb(climb, 'ash', 'weapon', blade.id)
  climb = saveClimbLoadout(climb, 'ash', 1, 'Climb kit')
  climb = { ...climb, specs: { ...climb.specs, ash: [] } }
  climb = wearClimb(climb, 'ash', 'weapon', null)
  climb = loadClimbLoadout(climb, 'ash', 1)
  assert.deepEqual(climb.specs.ash, [first.id])
  assert.equal(climb.wornLoot.ash.weapon, blade.id)
  const restored = restoreClimb(JSON.stringify(climb))
  assert.equal(restored.loadouts.ash[1].name, 'Climb kit')
  assert.equal(restored.wornLoot.ash.weapon, blade.id)
})

test('target dummy is deterministic and sensitive to the build', () => {
  const save = freshWorld()
  save.party = ['ash', 'io', 'cal']
  const a = dummyFromWorld(save, { seconds: 15, depth: 0 })
  const b = dummyFromWorld(save, { seconds: 15, depth: 0 })
  assert.deepEqual(a, b)
  assert.ok(a.damage > 0)
  assert.equal(a.dps, Math.round((a.damage / a.elapsed) * 10) / 10)
  const geared = structuredClone(save)
  const blade = rollItem({ seed: 21, rarity: 'rare', slot: 'weapon', ilvl: 12, id: 'power-blade' })
  blade.affixes = [{ key: 'atk', value: 40 }]
  geared.loot.push(blade)
  wearLoot(geared, 'cal', 'weapon', blade.id)
  const stronger = dummyFromWorld(geared, { seconds: 15, depth: 0 })
  assert.notEqual(stronger.damage, a.damage)
  assert.ok(stronger.damage > a.damage)

  const climb = freshClimb()
  const c1 = dummyFromClimb(climb, { seconds: 15, depth: 1 })
  const c2 = dummyFromClimb(climb, { seconds: 15, depth: 1 })
  assert.deepEqual(c1, c2)
  const roster = ['ash', 'io', 'cal'].map((id) => climbFighter(climb, id))
  const raw = runDummy({ roster, formations: defaultDeck(['ash', 'io', 'cal']), seconds: 15, depth: 1, breakOn: true })
  assert.equal(raw.damage, c1.damage)
})

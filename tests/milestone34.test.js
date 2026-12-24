import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, fighter, restore } from '../src/campaign.js'
import { rollItem } from '../src/loot.js'
import { dummyFromClimb } from '../src/dummy.js'
import { applySalvageDowngrades, isDowngradeForAll, noteBossClear, noteHall, salvageDowngradePlan, validBossBests } from '../src/records.js'

test('boss bests upgrade grade B to S and keep the faster clear', () => {
  let save = fresh()
  save = noteBossClear(save, 'pride', { grade: 'B', time: 50, depth: 1 })
  save = noteBossClear(save, 'pride', { grade: 'S', time: 62, depth: 2 })
  assert.equal(save.bossBests.pride.grade, 'S')
  assert.equal(save.bossBests.pride.time, 50)
  assert.equal(save.bossBests.pride.depth, 2)
  save = noteBossClear(save, 'pride', { grade: 'A', time: 41.2, depth: 1 })
  assert.equal(save.bossBests.pride.grade, 'S')
  assert.equal(save.bossBests.pride.time, 41.2)
  const loaded = restore(JSON.stringify(save))
  assert.equal(loaded.bossBests.pride.grade, 'S')
  assert.equal(loaded.bossBests.pride.time, 41.2)
  assert.deepEqual(validBossBests({ pride: { grade: 'Z', time: -1 } }), {})
})

test('personal bests keep the highest dummy DPS, burst, depth, and fastest sovereign clear', () => {
  let save = fresh()
  save = noteHall(save, { dummyDps: 800, burst: 1200, depth: 2, sovereignTime: 90, gauntletWave: 3 })
  save = noteHall(save, { dummyDps: 700, burst: 1800, depth: 1, sovereignTime: 110, gauntletWave: 2 })
  assert.equal(save.records.dummyDps, 800)
  assert.equal(save.records.burst, 1800)
  assert.equal(save.records.depth, 2)
  assert.equal(save.records.sovereignTime, 90)
  assert.equal(save.records.gauntletWave, 3)
  save = noteHall(save, { sovereignTime: 77.4 })
  assert.equal(save.records.sovereignTime, 77.4)
  const loaded = restore(JSON.stringify(save))
  assert.equal(loaded.records.burst, 1800)
  const bare = fresh()
  bare.party = ['ash', 'io', 'cal']
  bare.at = [3, 1]
  assert.equal(dummyFromClimb(bare, { seconds: 15, depth: 0 }).dps, 599.9)
})

test('salvage downgrades protects Mythics, sets, S-grade, locked items, and bench upgrades', () => {
  const save = fresh()
  const worn = rollItem({ seed: 3, id: 'loot-1', slot: 'weapon', rarity: 'rare', ilvl: 10 })
  const worse = rollItem({ seed: 4, id: 'loot-2', slot: 'weapon', rarity: 'common', ilvl: 1 })
  const mythic = rollItem({ seed: 9, id: 'loot-3', slot: 'weapon', rarity: 'mythic', ilvl: 12 })
  const set = { ...rollItem({ seed: 5, id: 'loot-4', slot: 'armor', rarity: 'rare', ilvl: 4, set: 'watch' }) }
  const locked = { ...worse, id: 'loot-5', locked: true }
  const benchUpgrade = rollItem({ seed: 11, id: 'loot-6', slot: 'armor', rarity: 'rare', ilvl: 12 })
  save.loot = [worn, worse, mythic, set, locked, benchUpgrade]
  for (const id of ['ash', 'io', 'cal', 'vex', 'nia', 'rue', 'len']) {
    save.wornLoot[id] = { weapon: worn.id, armor: null, relic: null }
  }
  save.wornLoot.ash.armor = set.id
  assert.equal(isDowngradeForAll(save, mythic, fighter), false)
  assert.equal(isDowngradeForAll(save, set, fighter), false)
  assert.equal(isDowngradeForAll(save, locked, fighter), false)
  assert.equal(isDowngradeForAll(save, worse, fighter), true)
  assert.equal(isDowngradeForAll(save, benchUpgrade, fighter), false)
  const plan = salvageDowngradePlan(save, fighter)
  assert.deepEqual(plan.items.map((item) => item.id), ['loot-2'])
  const next = applySalvageDowngrades(save, fighter)
  assert.equal(next.loot.some((item) => item.id === 'loot-2'), false)
  assert.equal(next.loot.some((item) => item.id === 'loot-3'), true)
  assert.ok(next.shards > (save.shards ?? 0))
})

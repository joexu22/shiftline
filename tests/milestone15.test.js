import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh as freshClimb, temperLootMax, openSpecs, canAscend, fighter as climbFighter, setup } from '../src/campaign.js'
import { fresh as freshWorld, fighter as worldFighter, battle, temperLootMax as temperWorldMax } from '../src/world/state.js'
import { fuseAllReady, fuseReadyCount, hudBadges, temperPlan } from '../src/forge.js'
import { rollItem } from '../src/loot.js'
import { checkpoints, makeSave, PRESETS, SHOWCASES } from '../src/playtest.js'
import { load } from '../src/world/room.js'
import { maps } from '../src/world/maps.js'

test('fuse all ready cascades matching rune stacks', () => {
  const save = freshClimb()
  save.runes = { 'ashfire:minor': 7, 'aegis:minor': 2 }
  assert.equal(fuseReadyCount(save), 2)
  assert.equal(fuseAllReady(save), 2)
  assert.equal(save.runes['ashfire:minor'], 1)
  assert.equal(save.runes['ashfire:greater'], 2)
  assert.equal(save.runes['ashfire:radiant'], undefined)
  assert.equal(save.runes['aegis:minor'], 2)
  assert.equal(fuseReadyCount(save), 0)
})

test('temper max spends only affordable tiers and stops at +5', () => {
  const save = freshClimb()
  const item = rollItem({ seed: 3, id: 'myth-1', slot: 'weapon', rarity: 'mythic', ilvl: 6 })
  save.loot = [item]
  save.shards = 9
  assert.deepEqual(temperPlan(item, 9), { steps: 3, cost: 9, to: 3 })
  const mid = temperLootMax(save, 'myth-1')
  assert.equal(mid.loot[0].temper, 3)
  assert.equal(mid.shards, 0)
  const world = freshWorld()
  world.loot = [rollItem({ seed: 4, id: 'myth-2', slot: 'armor', rarity: 'mythic', ilvl: 5 })]
  world.shards = 40
  assert.equal(temperWorldMax(world, 'myth-2'), 5)
  assert.equal(world.loot[0].temper, 5)
  assert.equal(temperWorldMax(world, 'myth-2'), 0)
})

test('HUD badges count claimable bounties, open specs, and ready fusions', () => {
  const save = freshClimb()
  save.party = ['ash', 'io', 'cal']
  save.xp = { ash: 400, io: 0, cal: 0 }
  save.bounties = { progress: { dummy: 1 }, claimed: {}, streak: 0 }
  save.runes = { 'fracture:minor': 3 }
  const marks = hudBadges(save, { party: save.party, openSpecs, canAscend })
  assert.equal(marks.bounties, 1)
  assert.ok(marks.specs >= 1)
  assert.equal(marks.fuse, 1)
  save.bounties.progress.dummy = 0
  save.specs.ash = []
  const quiet = hudBadges({ ...save, xp: { ash: 0, io: 0, cal: 0 }, runes: {} }, { party: save.party, openSpecs, canAscend })
  assert.equal(quiet.bounties, 0)
  assert.equal(quiet.fuse, 0)
})

test('every playtest entry boots with valid stats', () => {
  const presets = ['baseline', ...Object.keys(SHOWCASES)]
  for (const point of checkpoints()) {
    for (const preset of point.mode === 'climb' ? ['baseline', 'matched', 'mythic', ...Object.keys(SHOWCASES)] : presets) {
      if (point.mode === 'journey' && PRESETS[preset]?.showcase && point.id !== 'journey:saltfoot') continue
      const save = makeSave(point, { preset, depth: PRESETS[preset]?.depth ?? 0 })
      if (point.mode === 'climb') {
        for (const id of save.party) {
          const person = climbFighter(save, id)
          assert.ok(person.max > 0 && person.attack > 0, point.id + ' ' + preset + ' ' + id)
        }
        if (!point.gauntlet && !point.ember && point.id !== 'climb:gate') {
          const fight = setup(save, point.s, point.n, save.party)
          assert.ok(fight.enemy.max > 0 && fight.team.length === save.party.length, point.id + ' ' + preset)
        }
      } else {
        const room = load(save, point.map)
        assert.equal(room.id, point.map, point.id)
        for (const id of save.party) assert.ok(worldFighter(save, id).max > 0, point.id + ' ' + id)
        const fight = battle(save, 'mite')
        assert.equal(fight.team.length, save.party.length)
      }
    }
  }
})

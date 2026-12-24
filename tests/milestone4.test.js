import test from 'node:test'
import assert from 'node:assert/strict'
import { boss } from '../src/content.js'
import { climb } from './bot.js'
import { scaleEnemy, depthXp, depthShards, depthCoins, dropChance } from '../src/loot.js'
import { affixCount, rollFoeAffixes } from '../src/foeaffix.js'
import { dummyEnemy, dummyFromClimb, dummyFromWorld } from '../src/dummy.js'
import { PRESETS, SHOWCASES, makeClimbSave, makeJourneySave, parsePlaytestQuery } from '../src/playtest.js'
import { setup, field, fighter as climbFighter, met } from '../src/campaign.js'
import { battle, fighter as worldFighter } from '../src/world/state.js'
import { sheetOf } from '../src/build.js'

test('Depth 0 stays vanilla and Depth 2-10 affixes are deterministic', () => {
  assert.equal(scaleEnemy(boss, 0), boss)
  assert.equal(affixCount(0), 0)
  assert.equal(affixCount(1), 0)
  assert.deepEqual(rollFoeAffixes(boss, 0), [])
  assert.deepEqual(rollFoeAffixes(boss, 1), [])
  const a = scaleEnemy({ ...boss, level: 8 }, 5)
  const b = scaleEnemy({ ...boss, level: 8 }, 5)
  assert.deepEqual(a.affixes, b.affixes)
  assert.equal(a.affixes.length, 2)
  assert.ok(scaleEnemy({ ...boss, level: 8 }, 2).affixes.length >= 1)
  assert.equal(scaleEnemy({ ...boss, level: 8 }, 10).affixes.length, 3)
  assert.notDeepEqual(scaleEnemy({ ...boss, name: 'Other', level: 8 }, 5).affixes, a.affixes)
  const plain = scaleEnemy({ ...boss, level: 4 }, 1)
  assert.equal(plain.affixes.length, 0)
})

test('Depth reward scaling raises XP, coins, shards, and drop weight', () => {
  assert.equal(depthXp(100, 0), 100)
  assert.ok(depthXp(100, 5) > depthXp(100, 2))
  assert.ok(depthCoins(20, 5) > depthCoins(20, 0))
  assert.equal(depthShards(0), 0)
  assert.ok(depthShards(6) > depthShards(2))
  assert.ok(dropChance(8, false) > dropChance(1, false))
})

test('every synergy showcase boots and runs a deterministic fight and dummy', () => {
  for (const preset of Object.keys(SHOWCASES)) {
    const climbSave = makeClimbSave('climb:trial', { preset, level: 20, depth: preset === 'ascended' ? 10 : 4 })
    assert.equal(climbSave.playtestAll, true)
    assert.equal(met(climbSave).length, 7)
    assert.equal(climbSave.party.length, 3)
    for (const id of climbSave.party) {
      assert.ok(climbSave.specs[id].length > 0, preset + ' ' + id)
      assert.ok(climbFighter(climbSave, id).max > 0)
      const sheet = sheetOf(climbFighter(climbSave, id))
      assert.ok(sheet.sets.length + sheet.resonance.length + sheet.traits.length > 0, preset)
    assert.ok(climbSave.party.some((id) => sheetOf(climbFighter(climbSave, id)).resonance.length > 0), preset + ' resonance')
    }
    const fight = setup(climbSave, 8, 1, climbSave.party)
    assert.ok(fight.enemy.affixes.length > 0)
    const first = climb(structuredClone(fight), { pace: 1.5 })
    const second = climb(setup(climbSave, 8, 1, climbSave.party), { pace: 1.5 })
    assert.equal(first.result, second.result)
    assert.equal(first.time, second.time)
    const dummyA = dummyFromClimb(climbSave, { seconds: 15, depth: climbSave.depth })
    const dummyB = dummyFromClimb(climbSave, { seconds: 15, depth: climbSave.depth })
    assert.deepEqual(dummyA, dummyB)
    assert.ok(dummyA.damage > 0)
    assert.ok((dummyA.affixes ?? []).length > 0)

    const world = makeJourneySave('journey:saltfoot', { preset, level: 20, depth: 5 })
    assert.equal(world.playtestAll, true)
    assert.ok(world.party.includes('ash'))
    const live = battle(world, 'mite')
    assert.equal(live.team.length, world.party.length)
    assert.ok(live.enemy.affixes.length > 0)
    const dummy = dummyFromWorld(world, { seconds: 15, depth: 5 })
    assert.ok(dummy.damage > 0)
    for (const id of world.party) assert.ok(worldFighter(world, id).attack > 0)
  }
})

test('playtest query accepts showcase presets and party lists', () => {
  const parsed = parsePlaytestQuery('?playtest=climb:trial&preset=virtue&party=ash,io,nia&depth=5')
  assert.equal(parsed.preset, 'virtue')
  assert.deepEqual(parsed.party, ['ash', 'io', 'nia'])
  assert.equal(parsed.depth, 5)
  const ascended = parsePlaytestQuery('?playtest=journey:saltfoot&preset=ascended')
  assert.equal(ascended.preset, 'ascended')
  assert.equal(ascended.depth, 10)
  assert.equal(ascended.ascend, 2)
  assert.ok(PRESETS.virtue.showcase)
})

test('Depth 0 dummy and fights carry no affixes', () => {
  const enemy = dummyEnemy(0)
  assert.equal(enemy.affixes, undefined)
  const save = makeClimbSave('climb:wrath:1', { preset: 'matched', depth: 0, level: 12 })
  const fight = setup(save, save.at[0], save.at[1], field(save, save.at[0], save.at[1]).ids)
  assert.equal(fight.enemy.depth ?? 0, 0)
  assert.equal(fight.enemy.affixes, undefined)
  assert.equal(fight.foe.barrier, 0)
})

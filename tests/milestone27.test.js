import test from 'node:test'
import assert from 'node:assert/strict'
import { tacticalGrade, shardBonus } from '../src/grade.js'
import { mythicSource, targetFarm } from '../src/lore.js'
import { banterReady, markBanter, nextBanter, BANTERS } from '../src/camp.js'
import { fresh, stops } from '../src/campaign.js'
import { UNIQUES } from '../src/loot.js'
import { dummyFromClimb } from '../src/dummy.js'

const fight = (over = {}) => ({
  time: 20,
  team: [{ hp: 10 }, { hp: 8 }, { hp: 4 }],
  stats: { staggers: 2, surges: 1 },
  events: [],
  ...over,
})

test('tactical grades follow S A B C boundaries and shard bonuses', () => {
  assert.equal(tacticalGrade(fight(), { boss: false }).grade, 'S')
  assert.equal(tacticalGrade(fight({ stats: { staggers: 2, surges: 0 } }), {}).grade, 'A')
  assert.equal(tacticalGrade(fight({ time: 90, stats: { staggers: 0, surges: 0 } }), {}).grade, 'C')
  assert.equal(tacticalGrade(fight({ time: 50, stats: { staggers: 1, surges: 0 } }), {}).grade, 'B')
  assert.equal(shardBonus(20, 'S'), 3)
  assert.equal(shardBonus(25, 'A'), 2)
  assert.equal(shardBonus(20, 'B'), 0)
  assert.equal(shardBonus(0, 'S'), 0)
  const bare = fresh()
  bare.party = ['ash', 'io', 'cal']
  bare.at = [3, 1]
  assert.equal(dummyFromClimb(bare, { seconds: 15, depth: 0 }).dps, 599.9)
})

test('mythic sources name a boss terrace and Target Farm follows unlock state', () => {
  for (const id of Object.keys(UNIQUES)) {
    const source = mythicSource(id)
    assert.ok(source?.lore)
    assert.match(source.source, /Forge Undiscovered Mythic/)
    assert.ok(stops[source.stop])
  }
  const locked = fresh()
  assert.equal(targetFarm(locked, 'afterimage').unlocked, false)
  const openSave = fresh()
  openSave.playtestAll = true
  openSave.at = [1, 0]
  const farm = targetFarm(openSave, 'afterimage')
  assert.equal(farm.unlocked, true)
  assert.equal(stops[farm.stop].key, 'pride')
})

test('campfire banter needs both partners and remembers what was seen', () => {
  assert.equal(BANTERS.length, 7)
  const save = fresh()
  save.party = ['ash', 'io', 'cal']
  const ready = banterReady(save).map((row) => row.id)
  assert.deepEqual(ready, ['ash-io', 'io-cal'])
  assert.equal(nextBanter(save).id, 'ash-io')
  markBanter(save, 'ash-io')
  assert.equal(nextBanter(save).id, 'io-cal')
  save.party = ['vex', 'nia', 'rue']
  assert.deepEqual(banterReady(save).map((row) => row.id), ['vex-nia', 'nia-rue'])
})

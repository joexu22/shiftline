import test from 'node:test'
import assert from 'node:assert/strict'
import { stops, restore as restoreClimb, setup, field, met, fighter as climbFighter } from '../src/campaign.js'
import { restore as restoreWorld, fighter as worldFighter, battle } from '../src/world/state.js'
import { load } from '../src/world/room.js'
import { maps } from '../src/world/maps.js'
import {
  climbCheckpoints,
  journeyCheckpoints,
  makeClimbSave,
  makeJourneySave,
  parsePlaytestQuery,
  realSaves,
  realSavesUntouched,
  writeStore,
  REAL_CLIMB_KEY,
  REAL_WORLD_KEY,
  PLAYTEST_CLIMB_KEY,
  PLAYTEST_WORLD_KEY,
  PRESETS,
} from '../src/playtest.js'

const memory = () => {
  const data = new Map()
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
  }
}

test('every climb checkpoint makes a restorable save whose fight can be set up', () => {
  for (const point of climbCheckpoints()) {
    for (const preset of Object.keys(PRESETS)) {
      const save = makeClimbSave(point, { preset, depth: 1, difficulty: 'standard' })
      assert.deepEqual(restoreClimb(JSON.stringify(save)), save, point.id + ' ' + preset)
      assert.deepEqual(save.at, [point.s, point.n])
      assert.equal(save.level, 'standard')
      assert.equal(save.depth, 1)
      const known = met(save)
      assert.ok(known.includes('ash'))
      if (point.trial) {
        assert.equal(stops[point.s].nodes[point.n].title, 'Cinder Warden')
        continue
      }
      if (point.ember) continue
      if (stops[point.s].nodes[point.n].type === 'gate') {
        assert.equal(climbFighter(save, 'ash').level >= 1, true)
        continue
      }
      const ids = field(save, point.s, point.n).ids
      assert.ok(ids.length >= 1 && ids.every((id) => known.includes(id)), point.id)
      const battleState = setup(save, point.s, point.n, ids)
      assert.ok(battleState.team.length === ids.length && battleState.enemy.max > 0)
      for (const id of ids) assert.ok(climbFighter(save, id).max > 0)
      if (preset === 'baseline') assert.equal(save.loot.length, 0)
      if (preset === 'matched') {
        assert.ok(save.loot.length > 0)
        if ((save.xp.ash ?? 0) > 0) assert.ok(Object.values(save.specs).some((taken) => taken.length))
      }
      if (preset === 'mythic') {
        assert.ok(save.loot.every((item) => item.rarity === 'mythic'))
        if ((save.xp.ash ?? 0) > 0) assert.ok(Object.values(save.specs).some((taken) => taken.length > 0))
        assert.ok(save.loot.some((item) => (item.runes ?? []).includes('ashfire:radiant')))
        assert.ok(save.coins > 400 && save.shards > 20)
      }
    }
  }
})

test('every journey checkpoint makes a playable room with the right roster and powers', () => {
  for (const point of journeyCheckpoints()) {
    for (const preset of Object.keys(PRESETS)) {
      const save = makeJourneySave(point, { preset, depth: 2, difficulty: 'gentle' })
      const back = restoreWorld(JSON.stringify(save), maps)
      assert.equal(back.map, point.map, point.id)
      assert.deepEqual(back.party, save.party)
      assert.equal(back.flags.arrived, true)
      assert.equal(back.depth, 2)
      assert.equal(back.level, 'gentle')
      const room = load(back, point.map)
      assert.equal(room.id, point.map)
      assert.ok(worldFighter(back, 'ash').max > 0)
      if (!PRESETS[preset].showcase) {
        if (point.stage === 'shore' || point.stage === 'town') assert.deepEqual(back.party, ['ash'])
        if (point.stage === 'io') {
          assert.deepEqual(back.party, ['ash', 'io'])
          assert.equal(back.flags.key, true)
        }
        if (point.stage === 'cal' || point.stage === 'shrine' || point.stage === 'stair') {
          assert.deepEqual(back.party, ['ash', 'io', 'cal'])
          assert.equal(back.flags.cal, true)
        }
      } else {
        assert.equal(back.party.length, 3)
        assert.ok(back.party.every((id) => ['ash', 'io', 'cal', 'vex', 'nia', 'rue', 'len'].includes(id)))
        assert.equal(back.playtestAll, true)
      }
      if (point.stage === 'shrine' || point.stage === 'stair') assert.equal(back.flags.shrine, true)
      if (point.stage === 'stair') assert.equal(back.flags.stair, true)
      if (point.id === 'journey:matron') assert.ok(room.things.some((t) => t.kind === 'matron' || t.id === 'matron' || t.type === 'foe'))
      if (point.id === 'journey:hermit') assert.ok(!back.flags.bell)
      const fight = battle(back, point.id === 'journey:ram' ? 'ram' : point.id === 'journey:hermit' ? 'hermit' : 'mite')
      assert.ok(fight.team.length === back.party.length)
    }
  }
})

test('query parsing accepts deep links and rejects unknown segments', () => {
  const parsed = parsePlaytestQuery('?playtest=climb:pride:3&preset=mythic&level=7&depth=4&difficulty=harsh')
  assert.equal(parsed.id, 'climb:pride:3')
  assert.equal(parsed.preset, 'mythic')
  assert.equal(parsed.level, 7)
  assert.equal(parsed.depth, 4)
  assert.equal(parsed.difficulty, 'harsh')
  assert.equal(parsePlaytestQuery('playtest=journey.matron').id, 'journey:matron')
  assert.equal(parsePlaytestQuery('?playtest=nope'), null)
  assert.equal(parsePlaytestQuery(''), null)
})

test('playtest writes stay off the real save keys', () => {
  const storage = memory()
  writeStore(storage, REAL_CLIMB_KEY, '{"v":1,"real":"climb"}')
  writeStore(storage, REAL_WORLD_KEY, '{"v":1,"real":"world"}')
  const before = realSaves(storage)
  const climb = makeClimbSave('climb:gate', { preset: 'matched' })
  const world = makeJourneySave('journey:shore', { preset: 'mythic' })
  writeStore(storage, PLAYTEST_CLIMB_KEY, JSON.stringify(climb))
  writeStore(storage, PLAYTEST_WORLD_KEY, JSON.stringify(world))
  assert.ok(realSavesUntouched(storage, before))
  assert.equal(storage.getItem(REAL_CLIMB_KEY), '{"v":1,"real":"climb"}')
  assert.equal(storage.getItem(REAL_WORLD_KEY), '{"v":1,"real":"world"}')
  assert.ok(storage.getItem(PLAYTEST_CLIMB_KEY).includes('"v":1'))
})

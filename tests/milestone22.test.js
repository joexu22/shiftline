import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, restore, harvest, setup, field, stops, met, open } from '../src/campaign.js'
import { fresh as freshWorld, restore as restoreWorld } from '../src/world/state.js'
import { snapshotComp, applyComp, validComps } from '../src/comps.js'
import { rollItem } from '../src/loot.js'
import { bestiaryEntries } from '../src/codex.js'
import { checkpointOf, makeClimbSave, parsePlaytestQuery, PLAYTEST_RPG_KEY, REAL_RPG_KEY, writeStore, beginPlaytest, endPlaytest, rpgSaveKey } from '../src/playtest.js'
import { noteMastery } from '../src/mastery.js'
import { dummyFromClimb } from '../src/dummy.js'
import { shift, step } from '../src/combat.js'
import { climb } from './bot.js'

const PEOPLE = ['ash', 'io', 'cal', 'vex', 'nia', 'rue', 'len']

test('party comps save, load, and skip missing gear or locked climbers', () => {
  const save = fresh()
  save.party = ['ash', 'io', 'cal']
  save.playtestAll = true
  const blade = rollItem({ seed: 3, id: 'blade', slot: 'weapon', rarity: 'rare', ilvl: 4 })
  save.loot = [blade]
  save.wornLoot.ash.weapon = 'blade'
  const pack = snapshotComp(save, 'Boss Killer')
  save.comps = [pack, null, null]
  save.party = ['vex', 'nia', 'rue']
  save.wornLoot.ash.weapon = null
  save.loot = []
  assert.equal(applyComp(save, pack, { known: PEOPLE, levelOf: () => 8, people: PEOPLE }), true)
  assert.deepEqual(save.party, ['ash', 'io', 'cal'])
  assert.equal(save.wornLoot.ash.weapon, null)

  const locked = snapshotComp({ ...fresh(), party: ['ash', 'len', 'rue'], playtestAll: true }, 'Speed Farm')
  const early = fresh()
  early.party = ['ash', 'io', 'cal']
  assert.equal(applyComp(early, locked, { known: ['ash', 'io', 'cal'], levelOf: () => 4, people: PEOPLE }), false)
  assert.deepEqual(early.party, ['ash', 'io', 'cal'])

  const restored = restore(JSON.stringify({ ...fresh(), comps: [pack, null, null] }))
  assert.equal(restored.comps[0].name, 'Boss Killer')
  assert.equal(validComps([{ name: 'x' }, null, 'nope']).length, 3)

  const world = freshWorld()
  world.party = ['ash']
  world.comps = [snapshotComp(world, 'Gauntlet'), null, null]
  assert.equal(restoreWorld(JSON.stringify(world)).comps[0].name, 'Gauntlet')

  const storage = {
    data: {},
    getItem(key) {
      return this.data[key] ?? null
    },
    setItem(key, value) {
      this.data[key] = String(value)
    },
  }
  writeStore(storage, REAL_RPG_KEY, JSON.stringify(freshWorld()))
  beginPlaytest()
  const play = freshWorld()
  play.comps = [snapshotComp(play, 'Playtest comp'), null, null]
  writeStore(storage, rpgSaveKey(), JSON.stringify(play))
  endPlaytest()
  assert.deepEqual(JSON.parse(storage.getItem(REAL_RPG_KEY)).comps, [null, null, null])
  assert.equal(JSON.parse(storage.getItem(PLAYTEST_RPG_KEY)).comps[0].name, 'Playtest comp')
})

test('Cinder Sovereign unlocks after the Warden, pays a pinnacle reward, and boots in Playtest', () => {
  const s = stops.findIndex((stop) => stop.key === 'sovereign')
  assert.ok(s > 0)
  assert.equal(open(fresh(), s, 0), false)
  assert.equal(open({ ...fresh(), done: true }, s, 0), true)
  assert.ok(bestiaryEntries().some((entry) => entry.name === 'Cinder Sovereign'))

  const point = checkpointOf('climb:sovereign')
  assert.equal(point.id, 'climb:sovereign')
  assert.equal(parsePlaytestQuery('?playtest=climb:sovereign').id, 'climb:sovereign')
  const save = makeClimbSave(point, { preset: 'mythic', level: 16, depth: 2, ascend: 2 })
  assert.equal(stops[save.at[0]].key, 'sovereign')
  const battle = setup(save, point.s, point.n, field(save, point.s, point.n).ids)
  assert.equal(battle.enemy.name, 'Cinder Sovereign')
  assert.ok(battle.enemy.max > 64000)

  const haul = harvest({ ...fresh(), done: true, loot: [], shards: 0, runes: {} }, s, 0, ['ash', 'io', 'cal'])
  assert.equal(haul.loot.rarity, 'mythic')
  assert.ok(['ashfire:greater', 'ashfire:radiant'].includes(haul.rune))
  assert.ok(haul.save.shards >= 24)
  assert.equal(haul.save.sovereignClear, true)
  const mastery = { ...haul.save, mastery: { unlocked: [], depth: 0, stagger: false, dummyDps: 0, virtueBoss: false, sinBoss: false, sovereign: false } }
  const unlocked = noteMastery(mastery, { win: true, boss: true, sovereign: true, depth: 0, ids: ['ash', 'io', 'cal'] })
  assert.ok(unlocked.some((row) => row.id === 'sovereign'))

  const geared = makeClimbSave(point, { preset: 'mythic', level: 18, depth: 0, ascend: 3 })
  const ids = field(geared, point.s, point.n).ids
  const won = [1, 1.5, 2].some((pace) => climb(setup(geared, point.s, point.n, ids), { pace }).result === 'victory')
  assert.equal(won, true)
  const idle = setup(geared, point.s, point.n, ids)
  shift(idle, 0)
  for (let i = 0; i < 6000 && !idle.result; i++) step(idle)
  assert.notEqual(idle.result, 'victory')
})

test('Depth 0 bare dummy baseline stays 599.9', () => {
  const bare = fresh()
  bare.party = ['ash', 'io', 'cal']
  bare.at = [3, 1]
  assert.equal(dummyFromClimb(bare, { seconds: 15, depth: 0 }).dps, 599.9)
  assert.ok(met(bare).includes('ash'))
})

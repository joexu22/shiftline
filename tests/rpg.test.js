import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh as freshWorld, restore as restoreWorld, fighter as worldFighter } from '../src/world/state.js'
import { fighter as climbFighter, setup, met } from '../src/campaign.js'
import { maps } from '../src/world/maps.js'
import { freshRpg, restoreRpg, migrateLegacy, asClimb, fromClimb, openStair, loadCampaign, RPG_KEY, LEGACY_WORLD_KEY } from '../src/rpg.js'
import { realSaves, realSavesUntouched, writeStore, PLAYTEST_RPG_KEY, REAL_RPG_KEY } from '../src/playtest.js'
import { total } from '../src/growth.js'
import { rollItem } from '../src/loot.js'

test('old journey saves migrate into the unified RPG schema', () => {
  const old = { ...freshWorld(), v: 1, flags: { stair: true, bell: true, io: true, cal: true }, party: ['ash', 'io', 'cal'], xp: { ash: 900, io: 800, cal: 700 } }
  const rpg = migrateLegacy({ world: old }, maps)
  assert.equal(rpg.v, 2)
  assert.equal(rpg.flags.stair, true)
  assert.deepEqual(rpg.party, ['ash', 'io', 'cal'])
  assert.equal(rpg.xp.ash, 900)
  assert.ok(restoreRpg(JSON.stringify(rpg), maps))
  assert.equal(restoreRpg('{"v":1}', maps), null)
  assert.equal(restoreWorld('nonsense', maps), null)
})

test('opening the stair carries party, levels, specs, gear, coins, ascension and Depth into the climb', () => {
  const rpg = freshRpg()
  rpg.flags = { stair: true, bell: true, io: true, cal: true, shrine: true }
  rpg.party = ['ash', 'io', 'cal']
  rpg.xp = { ash: total(8), io: total(8), cal: total(7) }
  rpg.specs.ash = ['ash-v1']
  rpg.coins = 240
  rpg.shards = 9
  rpg.depth = 3
  rpg.ascend.ash = 1
  const item = rollItem({ seed: 3, id: 'loot-1', rarity: 'rare', slot: 'weapon', ilvl: 6 })
  rpg.loot = [item]
  rpg.wornLoot.ash.weapon = item.id
  const opened = openStair(rpg)
  const climb = asClimb(opened)
  assert.equal(climb.unified, true)
  assert.deepEqual(climb.at, [0, 0])
  assert.equal(climb.coins, 240)
  assert.equal(climb.shards, 9)
  assert.equal(climb.depth, 3)
  assert.equal(climb.ascend.ash, 1)
  assert.deepEqual(climb.specs.ash, ['ash-v1'])
  assert.equal(climb.wornLoot.ash.weapon, item.id)
  assert.ok(met(climb).includes('ash') && met(climb).includes('io') && met(climb).includes('cal'))
  const geared = climbFighter(climb, 'ash')
  const plain = climbFighter({ ...climb, unified: false, worn: undefined }, 'ash')
  assert.ok(geared.max >= plain.max)
  const fight = setup(climb, 1, 1, ['ash'])
  assert.ok(fight.team[0].max > 0)
  const back = fromClimb(opened, { ...climb, xp: { ...climb.xp, ash: total(9) }, at: [1, 1] })
  assert.equal(back.xp.ash, total(9))
  assert.deepEqual(back.climbAt, [1, 1])
  assert.equal(back.coins, 240)
})

test('returning from the climb keeps the shared build and world position can change', () => {
  const rpg = openStair(freshRpg())
  rpg.map = 'town'
  const climb = asClimb(rpg)
  climb.coins = 99
  const back = fromClimb(rpg, climb)
  back.place = 'world'
  back.map = 'town'
  assert.equal(back.coins, 99)
  assert.equal(back.place, 'world')
  assert.equal(worldFighter(back, 'ash').level, climbFighter(asClimb(back), 'ash').level)
})

test('campaign load migrates a legacy world save and playtest writes stay isolated', () => {
  const storage = {
    data: new Map(),
    getItem(k) {
      return this.data.has(k) ? this.data.get(k) : null
    },
    setItem(k, v) {
      this.data.set(k, String(v))
    },
  }
  const old = freshWorld()
  old.v = 1
  old.coins = 77
  storage.setItem(LEGACY_WORLD_KEY, JSON.stringify(old))
  const loaded = loadCampaign(storage, maps)
  assert.equal(loaded.coins, 77)
  writeStore(storage, REAL_RPG_KEY, JSON.stringify(loaded))
  const before = realSaves(storage)
  writeStore(storage, PLAYTEST_RPG_KEY, JSON.stringify(freshRpg()))
  assert.ok(realSavesUntouched(storage, before))
  assert.equal(storage.getItem(LEGACY_WORLD_KEY), JSON.stringify(old))
})

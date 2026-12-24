import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, restore } from '../src/campaign.js'
import { fresh as freshWorld, restore as restoreWorld } from '../src/world/state.js'
import { snapshotComp } from '../src/comps.js'
import { applyComp } from '../src/comps.js'
import { compShootoutRows } from '../src/compare.js'
import { dummyFromClimb } from '../src/dummy.js'
import { buyShop, craftUndiscoveredMythic, undiscoveredUnique } from '../src/shop.js'
import { rollItem, UNIQUES } from '../src/loot.js'
import { saveSummary, saveSummaryHtml } from '../src/summary.js'
import { PLAYTEST_RPG_KEY, REAL_RPG_KEY, writeStore, beginPlaytest, endPlaytest, rpgSaveKey } from '../src/playtest.js'

const PEOPLE = ['ash', 'io', 'cal', 'vex', 'nia', 'rue', 'len']

test('party comp shootout ranks saved comps deterministically', () => {
  const save = fresh()
  save.playtestAll = true
  save.party = ['ash', 'io', 'cal']
  const weak = snapshotComp(save, 'Speed Farm')
  const blade = rollItem({ seed: 8, id: 'comp-blade', slot: 'weapon', rarity: 'mythic', ilvl: 12 })
  save.loot = [blade]
  save.wornLoot.ash.weapon = 'comp-blade'
  const strong = snapshotComp(save, 'Boss Killer')
  save.comps = [strong, weak, null]
  const run = (next, opts) => dummyFromClimb(next, opts)
  const apply = (next, pack) => applyComp(next, pack, { known: PEOPLE, levelOf: () => 8, people: PEOPLE })
  const first = compShootoutRows(save, { seconds: 15, depth: 0, run, applyComp: apply })
  const second = compShootoutRows(save, { seconds: 15, depth: 0, run, applyComp: apply })
  assert.equal(first.length, 2)
  assert.deepEqual(
    first.map((row) => [row.name, row.dps, row.staggers, row.survival]),
    second.map((row) => [row.name, row.dps, row.staggers, row.survival]),
  )
  assert.ok(first[0].dps >= first[1].dps)
  assert.equal(save.party.join(','), 'ash,io,cal')
  assert.equal(save.wornLoot.ash.weapon, 'comp-blade')
})

test('fifth mystery relic is a Mythic and targeted craft prefers an undiscovered unique', () => {
  const save = fresh()
  save.coins = 2000
  save.mythicPity = 4
  const bought = buyShop(save, 'weapon', { depth: 0, terrace: 1, seed: 3 })
  assert.equal(bought.ok, true)
  assert.equal(bought.item.rarity, 'mythic')
  assert.equal(save.mythicPity, 0)

  const owned = rollItem({ seed: 4, id: 'owned', slot: 'weapon', rarity: 'mythic', ilvl: 6, unique: 'lastwatch' })
  save.loot = [owned]
  save.shards = 20
  save.setTokens = 1
  assert.equal(undiscoveredUnique(save) !== 'lastwatch', true)
  const crafted = craftUndiscoveredMythic(save, { seed: 11 })
  assert.equal(crafted.ok, true)
  assert.equal(crafted.item.rarity, 'mythic')
  assert.notEqual(crafted.item.unique, 'lastwatch')
  assert.ok(Object.hasOwn(UNIQUES, crafted.item.unique))
  assert.equal(save.shards, 4)
  assert.equal(save.setTokens, 0)

  const restored = restore(JSON.stringify({ ...fresh(), mythicPity: 3 }))
  assert.equal(restored.mythicPity, 3)
  const world = restoreWorld(JSON.stringify({ ...freshWorld(), mythicPity: 2 }))
  assert.equal(world.mythicPity, 2)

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
  play.mythicPity = 4
  writeStore(storage, rpgSaveKey(), JSON.stringify(play))
  endPlaytest()
  assert.equal(JSON.parse(storage.getItem(REAL_RPG_KEY)).mythicPity, 0)
  assert.equal(JSON.parse(storage.getItem(PLAYTEST_RPG_KEY)).mythicPity, 4)
})

test('title save summary names the party, depth, stars, mythics, and Sovereign badge', () => {
  const save = freshWorld()
  save.party = ['ash', 'io', 'cal']
  save.mastery = { ...save.mastery, depth: 4 }
  save.ascend = { ...save.ascend, ash: 2, io: 1 }
  save.loot = [rollItem({ seed: 2, id: 'm', slot: 'armor', rarity: 'mythic', ilvl: 5, unique: 'overflow' })]
  save.sovereignClear = true
  const summary = saveSummary(save, (id) => ({ ash: 'Ash', io: 'Io', cal: 'Cal' })[id])
  assert.deepEqual(summary.party, ['Ash', 'Io', 'Cal'])
  assert.equal(summary.depth, 4)
  assert.equal(summary.stars, 3)
  assert.equal(summary.mythics, 1)
  assert.equal(summary.mythicTotal, Object.keys(UNIQUES).length)
  assert.equal(summary.sovereign, true)
  const html = saveSummaryHtml(save, (id) => ({ ash: 'Ash', io: 'Io', cal: 'Cal' })[id])
  assert.match(html, /Ash, Io, Cal/)
  assert.match(html, /Depth 4/)
  assert.match(html, /Mythics 1\/13/)
  assert.match(html, /Sovereign Cleared/)
})

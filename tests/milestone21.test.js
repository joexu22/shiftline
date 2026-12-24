import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh as freshClimb, restore as restoreClimb, temperLoot } from '../src/campaign.js'
import { fresh as freshWorld, restore as restoreWorld } from '../src/world/state.js'
import { restoreRpg, fromClimb } from '../src/rpg.js'
import { rollItem } from '../src/loot.js'
import { stashView, matchesStash, itemPower } from '../src/stash.js'
import { briefingCoverage, nodeBriefing, terraceBriefing } from '../src/briefing.js'
import { stops } from '../src/campaign.js'
import { claimRequest, refreshRequests, requestReady, REQUESTS } from '../src/requests.js'
import { noteDummy } from '../src/bounties.js'
import { addRune } from '../src/runes.js'
import { PLAYTEST_RPG_KEY, REAL_RPG_KEY, writeStore, beginPlaytest, endPlaytest, rpgSaveKey } from '../src/playtest.js'

function bag() {
  const weapon = rollItem({ seed: 11, id: 'w1', slot: 'weapon', rarity: 'rare', ilvl: 8 })
  const armor = rollItem({ seed: 12, id: 'a1', slot: 'armor', rarity: 'uncommon', ilvl: 3 })
  const charm = rollItem({ seed: 13, id: 'c1', slot: 'relic', rarity: 'common', ilvl: 2 })
  const mythic = rollItem({ seed: 14, id: 'm1', slot: 'weapon', rarity: 'mythic', ilvl: 10 })
  const set = rollItem({ seed: 15, id: 's1', slot: 'armor', rarity: 'rare', ilvl: 6, set: 'watch' })
  const locked = { ...rollItem({ seed: 16, id: 'l1', slot: 'relic', rarity: 'rare', ilvl: 4 }), locked: true }
  return [weapon, armor, charm, mythic, set, locked]
}

test('stash filters and sorts are deterministic', () => {
  const items = bag()
  const first = stashView(items, 'all', 'power').map((item) => item.id)
  const second = stashView(items, 'all', 'power').map((item) => item.id)
  assert.deepEqual(first, second)
  assert.deepEqual(
    stashView(items, 'weapon', 'newest').map((item) => item.id),
    ['m1', 'w1'],
  )
  assert.ok(stashView(items, 'armor', 'rarity').every((item) => item.slot === 'armor'))
  assert.ok(stashView(items, 'relic', 'grade').every((item) => item.slot === 'relic'))
  assert.deepEqual(
    stashView(items, 'set', 'newest').map((item) => item.id),
    ['s1', 'm1'],
  )
  assert.deepEqual(
    stashView(items, 'mythic', 'newest').map((item) => item.id),
    ['m1'],
  )
  assert.deepEqual(
    stashView(items, 'locked', 'newest').map((item) => item.id),
    ['l1'],
  )
  assert.equal(matchesStash(items[0], 'mythic'), false)
  const byPower = stashView(items, 'all', 'power')
  for (let i = 1; i < byPower.length; i++) assert.ok(itemPower(byPower[i - 1]) >= itemPower(byPower[i]))
  assert.deepEqual(
    stashView(items, 'all', 'newest').map((item) => item.id),
    [...items].reverse().map((item) => item.id),
  )
  const byRarity = stashView(items, 'all', 'rarity')
  assert.equal(byRarity[0].rarity, 'mythic')
})

test('every terrace and boss node has lore and a tactical briefing', () => {
  const coverage = briefingCoverage()
  assert.equal(coverage.length, stops.length)
  for (const [s, stop] of stops.entries()) {
    const terrace = terraceBriefing(s, 0)
    assert.ok(terrace?.lore?.length > 20, stop.key)
    assert.ok(terrace.tell)
    assert.ok(terrace.affixes)
    assert.ok(terrace.tip)
    for (const [n, node] of stop.nodes.entries()) {
      const brief = nodeBriefing(s, n, 2)
      assert.ok(brief?.lore, `${stop.key}:${n}`)
      assert.match(brief.lore, /./)
      assert.ok(brief.tell)
      assert.ok(brief.tip)
      if (node.type === 'boss' || node.enemy) {
        assert.ok(brief.affixes.includes('Depth') || brief.affixes.includes('affix') || brief.affixes.includes('No'), `${stop.key}:${n}`)
        if (node.enemy) assert.ok(brief.tell.startsWith('Danger cast') || brief.tell.startsWith('No marked'))
      }
    }
  }
  const prideBoss = stops[1].nodes.findIndex((node) => node.type === 'boss')
  const deep = nodeBriefing(1, prideBoss, 2)
  assert.match(deep.affixes, /Depth affixes/)
  assert.notEqual(deep.affixes, 'Depth 0 has no enemy affixes.')
})

test('village requests progress, claim once, and stay off the real save in Playtest', () => {
  assert.equal(REQUESTS.length, 4)
  let save = freshClimb()
  save.shards = 40
  save.coins = 80
  const item = rollItem({ seed: 21, id: 'req-1', slot: 'weapon', rarity: 'rare', ilvl: 4 })
  save.loot = [item]
  refreshRequests(save)
  assert.equal(requestReady(save, 'temper'), false)
  save = temperLoot(save, 'req-1')
  refreshRequests(save)
  assert.equal(requestReady(save, 'temper'), true)
  const shards = save.shards
  assert.equal(claimRequest(save, 'temper'), true)
  assert.equal(save.shards, shards + 6)
  assert.equal(claimRequest(save, 'temper'), false)
  assert.match(save.requests.thanks, /Bram/)

  addRune(save, 'ashfire:minor')
  save.loot[0].runes = ['ashfire:minor']
  assert.equal(requestReady(save, 'socket'), true)
  assert.equal(claimRequest(save, 'socket'), true)
  assert.ok((save.runes['ashfire:minor'] ?? 0) >= 1)

  noteDummy(save)
  assert.equal(requestReady(save, 'dummy'), true)
  assert.equal(claimRequest(save, 'dummy'), true)

  save.at = [1, 0]
  assert.equal(requestReady(save, 'terrace'), true)
  const tokens = save.setTokens ?? 0
  assert.equal(claimRequest(save, 'terrace'), true)
  assert.equal(save.setTokens, tokens + 1)
  assert.match(save.requests.thanks, /Dov/)

  const restored = restoreClimb(JSON.stringify(save))
  assert.equal(restored.requests.claimed.temper, true)
  assert.equal(restored.requests.claimed.terrace, true)

  const world = freshWorld()
  world.loot = [{ ...item, temper: 1 }]
  world.shards = 10
  assert.equal(claimRequest(world, 'temper'), true)
  const worldBack = restoreWorld(JSON.stringify(world))
  assert.equal(worldBack.requests.claimed.temper, true)

  const storage = {
    data: {},
    getItem(key) {
      return this.data[key] ?? null
    },
    setItem(key, value) {
      this.data[key] = String(value)
    },
  }
  const real = freshWorld()
  writeStore(storage, REAL_RPG_KEY, JSON.stringify(real))
  beginPlaytest()
  const play = freshWorld()
  play.loot = [{ ...item, temper: 1 }]
  play.shards = 10
  claimRequest(play, 'temper')
  writeStore(storage, rpgSaveKey(), JSON.stringify(play))
  endPlaytest()
  assert.equal(rpgSaveKey(), REAL_RPG_KEY)
  const kept = restoreRpg(storage.getItem(REAL_RPG_KEY))
  assert.equal(kept.requests?.claimed?.temper, undefined)
  const isolated = restoreRpg(storage.getItem(PLAYTEST_RPG_KEY))
  assert.equal(isolated.requests.claimed.temper, true)

  const merged = fromClimb(freshWorld(), save)
  assert.equal(merged.requests.claimed.dummy, true)
})

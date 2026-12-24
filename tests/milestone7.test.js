import test from 'node:test'
import assert from 'node:assert/strict'
import { summarizeFight, recordRun, validRuns, RUN_CAP } from '../src/analytics.js'
import { codexHtml, ownedUniques } from '../src/codex.js'
import { buyShop, shopCost, oddsTip } from '../src/shop.js'
import { UNIQUES, rarityOdds, rollItem } from '../src/loot.js'
import { SETS, RESONANCE } from '../src/sets.js'
import { FOE_AFFIXES } from '../src/foeaffix.js'
import { TREES } from '../src/specs.js'
import { fresh as freshClimb, restore as restoreClimb } from '../src/campaign.js'
import { fresh as freshWorld, restore as restoreWorld } from '../src/world/state.js'
import { realSaves, realSavesUntouched, REAL_RPG_KEY } from '../src/playtest.js'

test('fight breakdown aggregates damage, healing, and stagger share', () => {
  const state = {
    time: 10,
    stats: { staggers: 2, shifts: 3 },
    team: [
      { name: 'Ash', dealt: 400 },
      { name: 'Io', dealt: 250 },
    ],
    events: [
      { type: 'heal', source: 1, heal: 80 },
      { type: 'hit', source: 0, role: 'RAV', damage: 120 },
      { type: 'hit', source: 1, role: 'MED', damage: 40 },
    ],
  }
  const summary = summarizeFight(state, { title: 'Hall Crow', depth: 2, win: true })
  assert.equal(summary.damage, 650)
  assert.equal(summary.dps, 65)
  assert.equal(summary.staggers, 2)
  assert.equal(summary.shifts, 3)
  assert.equal(summary.rows[1].heal, 80)
  assert.equal(summary.rows[0].stagger, 120)
  assert.equal(summary.rows[1].stagger, 0)
})

test('recent runs keep the last 10 and survive restore', () => {
  const save = freshClimb()
  for (let i = 0; i < 12; i++) recordRun(save, summarizeFight({ time: 5, stats: { staggers: i, shifts: 1 }, team: [{ name: 'Ash', dealt: 10 }], events: [] }, { title: 'Run ' + i, depth: 1, win: true }))
  assert.equal(save.runs.length, RUN_CAP)
  assert.equal(save.runs[0].title, 'Run 11')
  assert.equal(save.runs.at(-1).title, 'Run 2')
  const restored = restoreClimb(JSON.stringify(save))
  assert.equal(restored.runs.length, 10)
  assert.equal(validRuns([{ title: 'Bad' }, null]).length, 1)
  const world = freshWorld()
  recordRun(world, save.runs[0])
  assert.equal(restoreWorld(JSON.stringify(world)).runs[0].title, 'Run 11')
})

test('playtest run logs do not touch the real save', () => {
  const storage = new Map()
  storage.getItem = (key) => (storage.has(key) ? storage.get(key) : null)
  storage.setItem = (key, value) => storage.set(key, String(value))
  storage.setItem(REAL_RPG_KEY, JSON.stringify(freshWorld()))
  const before = realSaves(storage)
  const play = freshWorld()
  recordRun(play, summarizeFight({ time: 4, stats: {}, team: [], events: [] }, { title: 'Play', win: false }))
  storage.setItem('shiftline-playtest-rpg-v1', JSON.stringify(play))
  assert.ok(realSavesUntouched(storage, before))
})

test('codex pages come from the live data tables', () => {
  const save = freshClimb()
  save.loot = [rollItem({ seed: 2, id: 'owned-1', rarity: 'mythic', unique: 'barb', slot: 'weapon', ilvl: 4 })]
  assert.ok(ownedUniques(save).has('barb'))
  const uniques = codexHtml(save, 'uniques')
  for (const unique of Object.values(UNIQUES)) assert.match(uniques, new RegExp(unique.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
  assert.match(uniques, /Owned/)
  assert.match(uniques, /Mythic Tempered/)
  const sets = codexHtml(save, 'sets')
  for (const set of Object.values(SETS)) {
    assert.match(sets, new RegExp(set.name))
    assert.match(sets, new RegExp(set.two.tip.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
  }
  const resonance = codexHtml(save, 'resonance')
  for (const rule of Object.values(RESONANCE)) assert.match(resonance, new RegExp(rule.tip.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
  const depth = codexHtml(save, 'depth')
  assert.match(depth, /Depth 10/)
  for (const affix of Object.values(FOE_AFFIXES)) assert.match(depth, new RegExp(affix.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
  const caps = codexHtml(save, 'capstones')
  for (const tree of Object.values(TREES)) {
    const cap = tree.nodes.find((node) => node.id.endsWith('s5'))
    assert.match(caps, new RegExp(cap.name))
  }
})

test('relic shop spends coins and refuses a short purse', () => {
  const save = freshWorld()
  save.coins = 20
  const denied = buyShop(save, 'pouch')
  assert.equal(denied.ok, false)
  assert.equal(save.coins, 20)
  save.coins = 400
  const pouch = buyShop(save, 'pouch')
  assert.equal(pouch.ok, true)
  assert.equal(save.shards, 2)
  const token = buyShop(save, 'token')
  assert.equal(token.ok, true)
  assert.equal(save.setTokens, 1)
  const relic = buyShop(save, 'weapon', { depth: 3, terrace: 2, seed: 9 })
  assert.equal(relic.ok, true)
  assert.equal(relic.item.slot, 'weapon')
  assert.match(relic.text, /% · [SABC]/)
  assert.match(relic.text, /common|uncommon|rare|mythic/)
  assert.equal(save.loot.length, 1)
  const odds = rarityOdds(3, false)
  assert.ok(odds.mythic > 0)
  assert.match(oddsTip(3), /mythic/)
  assert.ok(shopCost('weapon', { depth: 3, terrace: 2 }) > shopCost('weapon', { depth: 0, terrace: 0 }))
})

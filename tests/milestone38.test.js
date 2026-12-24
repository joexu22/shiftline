import test from 'node:test'
import assert from 'node:assert/strict'
import { award, fresh } from '../src/campaign.js'
import { total } from '../src/growth.js'
import { levelUpChips } from '../src/levelup.js'
import { autoSocketBest, autoSocketPlan, socketRune } from '../src/runes.js'
import { hunterLog, noteBossClear } from '../src/records.js'
import { dummyFromClimb } from '../src/dummy.js'
import { fresh as freshWorld } from '../src/world/state.js'

test('Victory level-up chips cover active fighters, bench XP, and Ascension Ready', () => {
  const save = fresh()
  save.playtestAll = true
  save.party = ['ash', 'io', 'cal']
  save.xp.ash = total(13) - 1
  save.xp.cal = total(20) - 1
  const won = award(save, 3, 1, ['ash', 'io', 'cal'])
  const chips = levelUpChips(won.gains, (id) => id, (id) => save.ascend?.[id] ?? 0)
  const ash = chips.find((chip) => chip.id === 'ash')
  const cal = chips.find((chip) => chip.id === 'cal')
  assert.ok(ash)
  assert.equal(ash.label, 'ash Lv 12 → 13 · +1 Spec Pt')
  assert.equal(cal?.label, 'cal Lv 20 · Ascension Ready!')
  const benchSave = fresh()
  benchSave.playtestAll = true
  benchSave.party = ['ash', 'io', 'cal']
  benchSave.xp.vex = total(6) - 1
  const bench = award(benchSave, 3, 1, ['ash', 'io', 'cal'])
  const vex = levelUpChips(bench.gains, (id) => id).find((chip) => chip.id === 'vex')
  assert.ok(vex)
  assert.equal(vex.fought, false)
  const bare = fresh()
  bare.party = ['ash', 'io', 'cal']
  bare.at = [3, 1]
  assert.equal(dummyFromClimb(bare, { seconds: 15, depth: 0 }).dps, 599.9)
})

test('Auto-Socket Best fills empty sockets from loose Runes by tier and never steals worn Runes', () => {
  const save = freshWorld()
  save.loot = [
    { id: 1, slot: 'weapon', rarity: 'mythic', runes: [null, null] },
    { id: 2, slot: 'weapon', rarity: 'rare', runes: ['ashfire:minor'] },
  ]
  save.wornLoot.ash = { weapon: 1, armor: null, charm: null }
  save.wornLoot.io = { weapon: 2, armor: null, charm: null }
  save.runes = { 'ashfire:minor': 1, 'aegis:greater': 1, 'fracture:radiant': 1 }
  const plan = autoSocketPlan(save, 'ash')
  assert.deepEqual(plan.map((row) => row.rune), ['fracture:radiant', 'aegis:greater'])
  assert.equal(autoSocketBest(save, 'ash'), 2)
  assert.deepEqual(save.loot[0].runes, ['fracture:radiant', 'aegis:greater'])
  assert.equal(save.loot[1].runes[0], 'ashfire:minor')
  assert.equal(save.runes['ashfire:minor'], 1)
  assert.equal(socketRune(save, 1, 0, 'ashfire:minor'), false)
})

test('Bestiary hunter log increments boss clear counts and keeps best grade and time', () => {
  let save = fresh()
  save = noteBossClear(save, 'pride', { grade: 'B', time: 40, depth: 1 })
  save = noteBossClear(save, 'pride', { grade: 'A', time: 33.2, depth: 2 })
  const log = hunterLog(save, 'pride')
  assert.equal(log.clears, 2)
  assert.equal(log.grade, 'A')
  assert.equal(log.time, '33.2s')
  assert.equal(log.depth, 2)
  assert.match(log.label, /Clears 2 · Best Grade A · Fastest Clear 33.2s · Best Depth 2/)
  save = noteBossClear(save, 'matron', { grade: 'C', time: 50, depth: 0 })
  assert.equal(hunterLog(save, 'matron').clears, 1)
})

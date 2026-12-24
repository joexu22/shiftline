import test from 'node:test'
import assert from 'node:assert/strict'
import { advanceBattleClock, nextSpeed, validSpeed } from '../src/farm.js'
import { rollTrial, trialScore, noteTrial, applyTrialMod } from '../src/trial.js'
import { fresh as freshClimb, imprintLoot, setup, fighter, temperLoot } from '../src/campaign.js'
import { dummyFromClimb } from '../src/dummy.js'
import { rollItem, itemMods, validItem } from '../src/loot.js'
import { exportBuildCode, parseBuildCode } from '../src/codes.js'
import { PLAYTEST_CLIMB_KEY, REAL_CLIMB_KEY, writeStore, readStore } from '../src/playtest.js'

test('0.5x speed still steps in 0.05s ticks', () => {
  assert.equal(validSpeed(0.5), 0.5)
  assert.equal(nextSpeed(2), 0.5)
  const slow = advanceBattleClock(0, 0.1, 0.5)
  assert.equal(slow.steps, 1)
  const normal = advanceBattleClock(0, 0.1, 1)
  assert.equal(normal.steps, 2)
})

test('seeded trials are deterministic and scores stay on the save', () => {
  const a = rollTrial('EMBER-42')
  const b = rollTrial('ember-42')
  assert.deepEqual(a, b)
  assert.equal(a.bosses.length, 3)
  assert.ok(a.name)
  assert.notDeepEqual(rollTrial('EMBER-42').bosses.map((boss) => boss.title), rollTrial('EMBER-7').bosses.map((boss) => boss.title))
  const save = freshClimb()
  assert.equal(noteTrial(save, 1200), 1200)
  assert.equal(noteTrial(save, 800), 1200)
  assert.equal(trialScore({ seconds: 30, staggers: 2, waves: 3 }), 3000 + 160 - 120)
  const memory = new Map()
  const storage = { getItem: (k) => memory.get(k) ?? null, setItem: (k, v) => memory.set(k, String(v)) }
  writeStore(storage, REAL_CLIMB_KEY, JSON.stringify({ trialBest: 10 }))
  const play = freshClimb()
  noteTrial(play, 500)
  writeStore(storage, PLAYTEST_CLIMB_KEY, JSON.stringify(play))
  assert.equal(JSON.parse(readStore(storage, REAL_CLIMB_KEY)).trialBest, 10)
  assert.equal(JSON.parse(readStore(storage, PLAYTEST_CLIMB_KEY)).trialBest, 500)
  const fight = setup(freshClimb(), 3, 1, ['ash', 'io', 'cal'])
  const before = fight.team[0].charge
  applyTrialMod(fight, 'overclocked')
  assert.ok(fight.team[0].charge > before)
})

test('imprints need +5, change the dummy, and survive old build codes', () => {
  let save = freshClimb()
  save.coins = 200
  save.shards = 40
  const item = rollItem({ seed: 8, id: 'imp-1', slot: 'weapon', rarity: 'rare', ilvl: 6 })
  save.loot = [item]
  assert.equal(imprintLoot(save, 'imp-1', 'relentless'), save)
  for (let n = 0; n < 5; n++) save = temperLoot(save, 'imp-1')
  assert.equal(save.loot[0].temper, 5)
  const plain = dummyFromClimb({ ...save, wornLoot: { ...save.wornLoot, ash: { ...save.wornLoot.ash, weapon: 'imp-1' } } }, { seconds: 15, depth: 0 })
  save = imprintLoot(save, 'imp-1', 'relentless')
  assert.equal(save.loot[0].imprint, 'relentless')
  assert.ok(itemMods(save.loot[0]).atk > itemMods({ ...save.loot[0], imprint: null }).atk)
  save.wornLoot.ash.weapon = 'imp-1'
  const marked = dummyFromClimb(save, { seconds: 15, depth: 0 })
  assert.ok(marked.dps !== plain.dps || marked.damage !== plain.damage)
  save = imprintLoot(save, 'imp-1', 'warded')
  assert.equal(save.loot[0].imprint, 'warded')
  const code = exportBuildCode(save)
  assert.equal(parseBuildCode(code).loot[0].imprint, 'warded')
  const old = parseBuildCode(exportBuildCode({ ...freshClimb(), loot: [rollItem({ seed: 2, id: 'old-1', slot: 'armor', rarity: 'rare', ilvl: 3 })] }))
  assert.equal(old.loot[0].imprint, undefined)
  assert.equal(validItem(old.loot[0]), true)
  assert.ok(fighter(save, 'ash').max > 0)
})

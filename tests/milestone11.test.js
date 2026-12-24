import test from 'node:test'
import assert from 'node:assert/strict'
import { MASTERIES, emptyMastery, noteMastery, masteryBonus, masteryMet } from '../src/mastery.js'
import { templateDeck, DECK_TEMPLATES, availableRoles } from '../src/paradigm.js'
import { campLine, campState } from '../src/camp.js'
import { fresh as freshClimb, restore as restoreClimb, fighter } from '../src/campaign.js'
import { fresh as freshWorld } from '../src/world/state.js'
import { realSaves, realSavesUntouched, REAL_RPG_KEY } from '../src/playtest.js'
import { sheetOf } from '../src/build.js'

test('mastery unlocks, bonuses, and a blank save stays at the baseline', () => {
  assert.equal(MASTERIES.length, 14)
  const save = freshClimb()
  assert.deepEqual(masteryBonus(save), { coins: 0, shards: 0, power: 0, hp: 0, mythic: 0 })
  const before = sheetOf(fighter(save, 'ash'))
  const unlocked = noteMastery(save, { win: true, depth: 3, staggers: 1, boss: false })
  assert.ok(unlocked.some((row) => row.id === 'stagger'))
  assert.ok(unlocked.some((row) => row.id === 'depth3'))
  assert.equal(masteryMet(save, 'depth3'), true)
  const bonus = masteryBonus(save)
  assert.ok(bonus.coins > 0)
  assert.ok(bonus.shards > 0)
  const after = sheetOf(fighter(save, 'ash'))
  assert.equal(after.hp, before.hp)
  const restored = restoreClimb(JSON.stringify(save))
  assert.ok(restored.mastery.unlocked.includes('stagger'))
  assert.equal(emptyMastery().unlocked.length, 0)
})

test('playtest mastery stays off the real save', () => {
  const storage = new Map()
  storage.getItem = (key) => (storage.has(key) ? storage.get(key) : null)
  storage.setItem = (key, value) => storage.set(key, String(value))
  storage.setItem(REAL_RPG_KEY, JSON.stringify(freshWorld()))
  const before = realSaves(storage)
  const play = freshClimb()
  noteMastery(play, { win: true, depth: 5, staggers: 2 })
  storage.setItem('shiftline-playtest-climb-v1', JSON.stringify(play))
  assert.ok(realSavesUntouched(storage, before))
})

test('deck templates stay legal for varied parties', () => {
  const parties = [['ash', 'io', 'cal'], ['vex', 'nia', 'rue'], ['len', 'ash', 'vex']]
  for (const ids of parties) {
    for (const [template] of DECK_TEMPLATES) {
      const deck = templateDeck(ids, () => 1, template)
      assert.equal(deck.length, 6)
      deck.forEach((formation) => {
        assert.equal(formation.roles.length, 3)
        formation.roles.forEach((role, i) => assert.ok(availableRoles(ids[i], 1).includes(role)))
      })
    }
  }
})

test('camp lines follow virtue, sin, balance, and ascension', () => {
  const save = freshClimb()
  assert.equal(campState(save, 'ash'), 'even')
  const even = campLine(save, 'ash')
  save.specs.ash = ['ash-v1']
  assert.equal(campState(save, 'ash'), 'virtue')
  assert.notEqual(campLine(save, 'ash'), even)
  save.specs.ash = ['ash-s1']
  assert.equal(campState(save, 'ash'), 'sin')
  save.ascend.ash = 1
  assert.equal(campState(save, 'ash'), 'ascended')
  assert.match(campLine(save, 'ash'), /Ash/)
})

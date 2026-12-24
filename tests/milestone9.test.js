import test from 'node:test'
import assert from 'node:assert/strict'
import { advanceBattleClock, assistIndex, canAutoSalvage, applyAutoSalvage, nextSpeed, validSpeed } from '../src/farm.js'
import { settings, keep } from '../src/settings.js'
import { rollItem, affixBounds } from '../src/loot.js'
import { fresh as freshClimb } from '../src/campaign.js'
import { defaultDeck } from '../src/campaign.js'

test('battle speed persists and a long frame cannot spiral ticks', () => {
  assert.equal(validSpeed(3), 1)
  assert.equal(nextSpeed(0.5), 1)
  assert.equal(nextSpeed(1), 1.5)
  assert.equal(nextSpeed(1.5), 2)
  assert.equal(nextSpeed(2), 0.5)
  keep('speed', 1.5)
  assert.equal(settings.speed, 1.5)
  if (typeof localStorage !== 'undefined') assert.equal(JSON.parse(localStorage.getItem('shiftline-settings-v1')).speed, 1.5)
  const slow = advanceBattleClock(0, 0.05, 1)
  assert.equal(slow.steps, 1)
  const fast = advanceBattleClock(0, 0.05, 2)
  assert.equal(fast.steps, 2)
  const hidden = advanceBattleClock(0, 8, 2)
  assert.ok(hidden.steps <= 10)
  assert.equal(hidden.acc, 0)
  keep('speed', 1)
})

test('auto-shift picks a formation from the player deck', () => {
  const deck = defaultDeck(['ash', 'io', 'cal'])
  const team = [{ hp: 1, max: 100 }, { hp: 100, max: 100 }, { hp: 100, max: 100 }]
  const heal = assistIndex({ deck, active: 0, team, foe: { stagger: 0, move: { danger: false } } })
  assert.ok(deck[heal].roles.includes('MED'))
  const burst = assistIndex({ deck, active: 0, team: team.map((p) => ({ ...p, hp: 100 })), foe: { stagger: 4, move: { danger: false } } })
  assert.ok(deck[burst].roles.includes('COM') || deck[burst].roles.includes('RAV'))
  const custom = [{ name: 'Mine', roles: ['SEN', 'SEN', 'MED'] }, { name: 'Hit', roles: ['COM', 'COM', 'RAV'] }]
  const picked = assistIndex({ deck: custom, active: 0, team: team.map((p) => ({ ...p, hp: 100 })), foe: { stagger: 0, move: { danger: false } } })
  assert.equal(picked, 1)
})

test('auto-salvage keeps mythics, set pieces, and S-grade rolls', () => {
  const rolled = rollItem({ seed: 2, id: 'c1', rarity: 'common', ilvl: 3, slot: 'weapon' })
  const [floor] = affixBounds(rolled.affixes[0].key, rolled.ilvl, rolled.rarity)
  const common = { ...rolled, affixes: [{ ...rolled.affixes[0], value: floor }] }
  const mythic = rollItem({ seed: 3, id: 'm1', rarity: 'mythic', ilvl: 8 })
  const setPiece = rollItem({ seed: 4, id: 's1', rarity: 'rare', ilvl: 6, set: 'watch' })
  const [min, max] = affixBounds(common.affixes[0].key, common.ilvl, common.rarity)
  const perfect = { ...common, id: 'sgrade', affixes: [{ ...common.affixes[0], value: max }] }
  assert.equal(canAutoSalvage(common, 'common'), true)
  assert.equal(canAutoSalvage(common, 'off'), false)
  assert.equal(canAutoSalvage(mythic, 'rare'), false)
  assert.equal(canAutoSalvage(setPiece, 'rare'), false)
  assert.equal(canAutoSalvage(perfect, 'rare'), false)
  const fixed = { ...common, id: 'calm', affixes: [{ key: 'calm', value: 1 }] }
  assert.equal(canAutoSalvage(fixed, 'rare'), true)
  const save = freshClimb()
  save.loot = [common]
  const done = applyAutoSalvage(save, common, 'common')
  assert.equal(done.kept, null)
  assert.equal(done.save.loot.length, 0)
  assert.ok(done.summary.text.includes('Auto-salvaged 1 Common'))
  assert.ok(done.save.shards > 0)
  const kept = applyAutoSalvage({ ...save, loot: [mythic] }, mythic, 'rare')
  assert.equal(kept.kept.id, 'm1')
  assert.equal(min <= max, true)
})

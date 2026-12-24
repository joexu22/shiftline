import test from 'node:test'
import assert from 'node:assert/strict'
import { rosterAttention } from '../src/attention.js'
import { huntMatch, lockHuntDrop, pinHunt } from '../src/hunt.js'
import { fresh, fighter } from '../src/campaign.js'
import { dummyFromClimb } from '../src/dummy.js'
import { total } from '../src/growth.js'
import { canAutoSalvage } from '../src/farm.js'

test('Roster attention flags unspent spec points, empty sockets with loose Runes, and Ascension Ready', () => {
  const save = fresh()
  save.playtestAll = true
  save.party = ['ash', 'io', 'cal']
  save.xp.ash = total(5)
  save.xp.vex = total(20)
  save.loot = [{ id: 1, slot: 'weapon', rarity: 'rare', runes: [null] }]
  save.wornLoot.ash = { weapon: 1, armor: null, relic: null }
  save.runes = { 'ashfire:minor': 1 }
  const rows = rosterAttention(save, fighter)
  assert.equal(rows.length, 7)
  const ash = rows.find((row) => row.id === 'ash')
  const vex = rows.find((row) => row.id === 'vex')
  assert.ok(ash.flags.includes('Spec'))
  assert.ok(ash.flags.includes('Socket'))
  assert.ok(vex.flags.includes('Ascend'))
  const bare = fresh()
  bare.party = ['ash', 'io', 'cal']
  bare.at = [3, 1]
  assert.equal(dummyFromClimb(bare, { seconds: 15, depth: 0 }).dps, 599.9)
})

test('Pinned Hunt matches a Mythic or Set drop and auto-locks it against salvage', () => {
  let save = fresh()
  save = pinHunt(save, 'mythic', 'afterimage')
  const mythic = { id: 9, unique: 'afterimage', rarity: 'mythic', locked: false }
  save.loot = [mythic]
  assert.equal(huntMatch(save, mythic), true)
  const locked = lockHuntDrop(save, mythic)
  assert.equal(locked.found, true)
  assert.equal(locked.item.locked, true)
  assert.equal(canAutoSalvage(locked.item, 'rare'), false)
  save = pinHunt(save, 'set', 'watch')
  const piece = { id: 10, set: 'watch', rarity: 'rare', locked: false }
  assert.equal(huntMatch(save, piece), true)
  assert.equal(huntMatch(save, { id: 11, set: 'market' }), false)
})

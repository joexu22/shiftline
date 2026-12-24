import test from 'node:test'
import assert from 'node:assert/strict'
import { socketCount, socketRune, unsocketRune, fuseRunes, addRune, runeMods } from '../src/runes.js'
import { rollItem, itemMods } from '../src/loot.js'
import { fresh as freshClimb, restore as restoreClimb, fighter } from '../src/campaign.js'
import { dummyFromClimb } from '../src/dummy.js'
import { exportBuildCode, parseBuildCode } from '../src/codes.js'
import { sheetOf } from '../src/build.js'

test('socket limits follow rarity and socketing round-trips', () => {
  assert.equal(socketCount({ rarity: 'common' }), 0)
  assert.equal(socketCount({ rarity: 'uncommon' }), 0)
  assert.equal(socketCount({ rarity: 'rare' }), 1)
  assert.equal(socketCount({ rarity: 'mythic' }), 2)
  const save = freshClimb()
  const rare = rollItem({ seed: 4, id: 'rare-1', slot: 'weapon', rarity: 'rare', ilvl: 5 })
  const mythic = rollItem({ seed: 5, id: 'myth-1', slot: 'armor', rarity: 'mythic', ilvl: 6 })
  save.loot = [rare, mythic]
  addRune(save, 'ashfire:minor', 2)
  assert.equal(socketRune(save, 'rare-1', 0, 'ashfire:minor'), true)
  assert.equal(save.loot[0].runes[0], 'ashfire:minor')
  assert.equal(save.runes['ashfire:minor'], 1)
  assert.equal(unsocketRune(save, 'rare-1', 0), true)
  assert.equal(save.loot[0].runes[0], null)
  assert.equal(save.runes['ashfire:minor'], 2)
  assert.equal(socketRune(save, 'myth-1', 1, 'ashfire:minor'), true)
  assert.equal(save.loot[1].runes.length, 2)
})

test('three identical runes fuse into the next tier', () => {
  const save = freshClimb()
  addRune(save, 'aegis:minor', 3)
  assert.equal(fuseRunes(save, 'aegis:minor'), 'aegis:greater')
  assert.equal(save.runes['aegis:minor'], undefined)
  assert.equal(save.runes['aegis:greater'], 1)
  addRune(save, 'aegis:greater', 2)
  assert.equal(fuseRunes(save, 'aegis:greater'), 'aegis:radiant')
  assert.equal(fuseRunes(save, 'aegis:radiant'), false)
})

test('socketed runes change the sheet, dummy, saves, and build codes', () => {
  const save = freshClimb()
  save.xp.ash = 400
  const item = rollItem({ seed: 8, id: 'sock-1', slot: 'weapon', rarity: 'mythic', ilvl: 8 })
  save.loot = [item]
  save.wornLoot.ash.weapon = item.id
  const before = sheetOf(fighter(save, 'ash'))
  const dummyBefore = dummyFromClimb(save, { seconds: 15, depth: 0 })
  addRune(save, 'ashfire:radiant')
  item.runes = [null, null]
  assert.equal(socketRune(save, 'sock-1', 0, 'ashfire:radiant'), true)
  const after = sheetOf(fighter(save, 'ash'))
  assert.ok(after.atk > before.atk)
  const dummyAfter = dummyFromClimb(save, { seconds: 15, depth: 0 })
  assert.ok(dummyAfter.damage >= dummyBefore.damage)
  assert.ok(runeMods('ashfire:radiant').atk > runeMods('ashfire:minor').atk)
  const restored = restoreClimb(JSON.stringify(save))
  assert.equal(restored.loot[0].runes[0], 'ashfire:radiant')
  const old = restoreClimb(JSON.stringify({ ...freshClimb(), loot: [rollItem({ seed: 2, id: 'old-1', rarity: 'rare', slot: 'armor', ilvl: 3 })] }))
  assert.equal(old.loot[0].runes.length, 1)
  const code = exportBuildCode(save)
  assert.equal(parseBuildCode(code).loot[0].runes[0], 'ashfire:radiant')
  assert.ok(itemMods(save.loot[0]).atk > 0)
})

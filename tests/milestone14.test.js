import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, fighter, setup, wearLoot } from '../src/campaign.js'
import { dummyFromClimb } from '../src/dummy.js'
import { rollItem, itemMods, scaleEnemy } from '../src/loot.js'
import { addRune, socketRune } from '../src/runes.js'
import { checkpointOf, makeClimbSave } from '../src/playtest.js'
import { bestWearer, lootCardHtml } from '../src/quickloot.js'
import { sheetOf } from '../src/build.js'

const wrath = () => checkpointOf('climb:wrath:1')

test('Depth 0 bare baseline stays on the original fight numbers', () => {
  const save = fresh()
  const ash = fighter(save, 'ash')
  assert.equal(ash.attack, 0.88)
  assert.equal(ash.max, 1480)
  const dummy = dummyFromClimb(save, { seconds: 15, depth: 0 })
  assert.equal(dummy.dps, 741.3)
  assert.equal(dummy.damage, 11120)
  const point = wrath()
  const bare = makeClimbSave(point, { preset: 'baseline', depth: 0 })
  const fight = setup(bare, point.s, point.n)
  assert.equal(fight.enemy.max, 28750)
  assert.equal(fight.team[0].attack, 1.012)
  assert.equal(dummyFromClimb(bare, { seconds: 15, depth: 0 }).dps, 599.9)
  assert.equal(scaleEnemy({ name: 'Gate', max: 1000 }, 0).max, 1000)
})

test('a leveled weapon, a finished set, and Runes move the dummy by more than 1%', () => {
  const point = wrath()
  const bare = makeClimbSave(point, { preset: 'baseline', depth: 0 })
  const before = dummyFromClimb(bare, { seconds: 15, depth: 0 })

  const rare = rollItem({ seed: 21, id: 'cal-rare', slot: 'weapon', rarity: 'rare', ilvl: 8 })
  const rareSave = structuredClone(bare)
  rareSave.loot = [rare]
  rareSave.wornLoot.cal.weapon = rare.id
  const rareRun = dummyFromClimb(rareSave, { seconds: 15, depth: 0 })
  assert.ok((rareRun.dps - before.dps) / before.dps >= 0.08, 'rare weapon ' + rareRun.dps)

  const mythic = rollItem({ seed: 22, id: 'cal-myth', slot: 'weapon', rarity: 'mythic', ilvl: 12 })
  const mythSave = structuredClone(bare)
  mythSave.loot = [mythic]
  mythSave.wornLoot.cal.weapon = mythic.id
  const mythRun = dummyFromClimb(mythSave, { seconds: 15, depth: 0 })
  assert.ok((mythRun.dps - before.dps) / before.dps >= 0.08, 'mythic weapon ' + mythRun.dps)

  const pieces = ['weapon', 'armor', 'relic'].map((slot, i) => rollItem({ seed: 30 + i, id: 'set-' + slot, slot, rarity: 'rare', ilvl: 8, set: 'embercourt' }))
  const setSave = structuredClone(bare)
  setSave.loot = pieces
  setSave.wornLoot.cal.weapon = pieces[0].id
  setSave.wornLoot.cal.armor = pieces[1].id
  const two = dummyFromClimb(setSave, { seconds: 15, depth: 0 })
  setSave.wornLoot.cal.relic = pieces[2].id
  const three = dummyFromClimb(setSave, { seconds: 15, depth: 0 })
  assert.ok((three.dps - two.dps) / two.dps >= 0.08, '3pc ' + two.dps + ' -> ' + three.dps)

  const sock = rollItem({ seed: 40, id: 'sock', slot: 'weapon', rarity: 'mythic', ilvl: 8 })
  sock.runes = [null, null]
  const runeSave = structuredClone(bare)
  runeSave.loot = [sock]
  runeSave.wornLoot.cal.weapon = sock.id
  const plain = dummyFromClimb(runeSave, { seconds: 30, depth: 0 })
  addRune(runeSave, 'ashfire:radiant')
  assert.equal(socketRune(runeSave, 'sock', 0, 'ashfire:radiant'), true)
  const fire = dummyFromClimb(runeSave, { seconds: 30, depth: 0 })
  assert.ok((fire.dps - plain.dps) / plain.dps >= 0.05, 'ashfire ' + fire.dps)
  addRune(runeSave, 'fracture:radiant')
  assert.equal(socketRune(runeSave, 'sock', 1, 'fracture:radiant'), true)
  const frac = dummyFromClimb(runeSave, { seconds: 30, depth: 0 })
  assert.ok(frac.dps > fire.dps || (frac.fastest ?? 99) < (fire.fastest ?? 0), 'fracture')
  assert.ok(itemMods(rare).atk > 0)
})

test('bare, level-matched, and decked dummy DPS climb in order', () => {
  const point = wrath()
  const dps = (preset) => dummyFromClimb(makeClimbSave(point, { preset, depth: 0 }), { seconds: 15, depth: 0 }).dps
  const bare = dps('baseline')
  const matched = dps('matched')
  const decked = dps('mythic')
  assert.ok(bare < matched, bare + ' < ' + matched)
  assert.ok(matched < decked, matched + ' < ' + decked)
  assert.ok(decked / bare >= 2, 'decked ratio ' + decked / bare)
})

test('victory loot card names the best wearer and can equip that piece', () => {
  const save = fresh()
  save.party = ['ash', 'io', 'cal']
  const item = rollItem({ seed: 21, id: 'drop-w', slot: 'weapon', rarity: 'rare', ilvl: 8 })
  save.loot = [item]
  const pick = bestWearer(save, item, fighter)
  assert.ok(save.party.includes(pick.id))
  assert.equal(pick.upgrade, true)
  const html = lootCardHtml(save, item, fighter, (id) => id)
  assert.match(html, /Equip/)
  assert.match(html, /ATK/)
  assert.doesNotMatch(html, /victoryequip[^>]*disabled/)
  const worn = wearLoot(save, pick.id, item.slot, item.id)
  assert.equal(worn.wornLoot[pick.id].weapon, item.id)
  assert.ok(sheetOf(fighter(worn, pick.id)).atk > sheetOf(fighter(save, pick.id)).atk)
  assert.match(lootCardHtml(worn, item, fighter, (id) => id), /disabled/)
})

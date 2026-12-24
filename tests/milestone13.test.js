import test from 'node:test'
import assert from 'node:assert/strict'
import { dummyDelta, shootoutRows } from '../src/compare.js'
import { emptySession, noteSession, resetSession, sessionTotals } from '../src/session.js'
import { bestGrade, lootCardHtml } from '../src/quickloot.js'
import { fresh as freshClimb, lockLoot, salvageLoot, saveLoadout, loadLoadout } from '../src/campaign.js'
import { dummyFromClimb } from '../src/dummy.js'
import { rollItem } from '../src/loot.js'

test('dummy A/B delta reports signed percent changes', () => {
  const delta = dummyDelta(
    { dps: 100, damage: 1000, staggers: 2, fastest: 8, heal: 10, mitigated: 4 },
    { dps: 120, damage: 900, staggers: 3, fastest: 6, heal: 10, mitigated: 8 },
  )
  assert.equal(delta.dps.delta, 20)
  assert.equal(delta.dps.pct, 20)
  assert.equal(delta.dps.up, true)
  assert.equal(delta.damage.up, false)
  assert.equal(delta.fastest.up, true)
  assert.equal(delta.heal.flat, true)
})

test('loadout shootout ranks filled slots deterministically', () => {
  let save = freshClimb()
  save.xp = { ash: 800, io: 800, cal: 800 }
  const weak = rollItem({ seed: 3, id: 'weak', slot: 'weapon', rarity: 'common', ilvl: 2 })
  const strong = rollItem({ seed: 9, id: 'strong', slot: 'weapon', rarity: 'mythic', ilvl: 12 })
  save.loot = [weak, strong]
  save.wornLoot.ash.weapon = weak.id
  save = saveLoadout(save, 'ash', 0, 'Weak')
  save.wornLoot.ash.weapon = strong.id
  save = saveLoadout(save, 'ash', 1, 'Strong')
  const rows = shootoutRows(save, { seconds: 15, depth: 0, run: dummyFromClimb, applySlot: loadLoadout })
  assert.equal(rows.length, 2)
  assert.ok(rows[0].dps >= rows[1].dps)
  const again = shootoutRows(save, { seconds: 15, depth: 0, run: dummyFromClimb, applySlot: loadLoadout })
  assert.deepEqual(again.map((row) => row.slot), rows.map((row) => row.slot))
})

test('session ledger tracks and resets', () => {
  resetSession()
  noteSession({ win: true, coins: 12, shards: 2, rune: true, mythic: true, dps: 40 })
  noteSession({ win: true, coins: 8, dps: 55, bounties: 1, masteries: 2 })
  const row = sessionTotals()
  assert.equal(row.fights, 2)
  assert.equal(row.coins, 20)
  assert.equal(row.bestDps, 55)
  assert.equal(row.runes, 1)
  assert.equal(row.masteries, 2)
  assert.deepEqual(resetSession(), emptySession())
})

test('victory lock and salvage respect locks and worn gear', () => {
  const save = freshClimb()
  const item = rollItem({ seed: 6, id: 'drop-1', slot: 'armor', rarity: 'rare', ilvl: 4 })
  save.loot = [item]
  assert.match(lootCardHtml(save, item), /Salvage/)
  assert.ok(['S', 'A', 'B', 'C'].includes(bestGrade(item)))
  const locked = lockLoot(save, 'drop-1')
  assert.equal(salvageLoot(locked, 'drop-1').loot.length, 1)
  const worn = { ...save, wornLoot: { ...save.wornLoot, ash: { ...save.wornLoot.ash, armor: 'drop-1' } } }
  assert.equal(salvageLoot(worn, 'drop-1').loot.length, 1)
  const gone = salvageLoot(save, 'drop-1')
  assert.equal(gone.loot.length, 0)
  assert.ok(gone.shards > 0)
})

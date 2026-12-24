import test from 'node:test'
import assert from 'node:assert/strict'
import { alignmentMeter } from '../src/profile.js'
import { burstLogLine, burstReadout, emptyBurst, noteBurst } from '../src/burst.js'
import { isUpgradeFor } from '../src/pwr.js'
import { stashView } from '../src/stash.js'
import { fresh, fighter } from '../src/campaign.js'
import { rollItem } from '../src/loot.js'
import { dummyFromClimb } from '../src/dummy.js'
import { settings } from '../src/settings.js'

test('alignment meter follows spent Virtue and Sin points and sits even with none spent', () => {
  assert.deepEqual(
    { spent: alignmentMeter('ash', []).spent, sinPct: alignmentMeter('ash', []).sinPct, lean: alignmentMeter('ash', []).lean },
    { spent: 0, sinPct: 50, lean: 'Even' },
  )
  const virtue = alignmentMeter('ash', ['ash-v1', 'ash-v2'])
  assert.equal(virtue.virtue, 2)
  assert.equal(virtue.sin, 0)
  assert.equal(virtue.sinPct, 0)
  assert.equal(virtue.lean, 'Humility')
  const mixed = alignmentMeter('ash', ['ash-v1', 'ash-s1', 'ash-s5'])
  assert.equal(mixed.virtue, 1)
  assert.equal(mixed.sin, 4)
  assert.equal(mixed.sinPct, 80)
  assert.equal(mixed.lean, 'Pride')
  const feats = alignmentMeter('ash', ['ash-f1'])
  assert.equal(feats.spent, 0)
  assert.equal(feats.sinPct, 50)
})

test('stagger burst accumulates during the window, resets on the next stagger, and keeps the peak', () => {
  let burst = emptyBurst()
  burst = noteBurst(burst, { type: 'hit', damage: 200 })
  assert.equal(burst.damage, 0)
  burst = noteBurst(burst, { type: 'stagger' })
  burst = noteBurst(burst, { type: 'hit', damage: 1200 })
  burst = noteBurst(burst, { type: 'hit', damage: 800, parried: true })
  burst = noteBurst(burst, { type: 'surge', damage: 400 })
  assert.equal(burst.damage, 1600)
  burst = noteBurst(burst, { type: 'recover' })
  assert.equal(burst.open, false)
  assert.equal(burst.damage, 0)
  assert.equal(burst.last, 1600)
  assert.equal(burst.peak, 1600)
  burst = noteBurst(burst, { type: 'stagger' })
  assert.equal(burst.damage, 0)
  burst = noteBurst(burst, { type: 'hit', damage: 900 })
  burst = noteBurst(burst, { type: 'recover' })
  assert.equal(burst.last, 900)
  assert.equal(burst.peak, 1600)
  settings.compactNumbers = 0
  assert.equal(burstReadout(240, 14800), 'STAGGER ×2.40 · 14800 BURST')
  settings.compactNumbers = 1
  assert.equal(burstReadout(240, 14800), 'STAGGER ×2.40 · 14.8k BURST')
  assert.equal(burstLogLine(14800), 'Stagger burst · 14.8k')
  settings.compactNumbers = 0
  const bare = fresh()
  bare.party = ['ash', 'io', 'cal']
  bare.at = [3, 1]
  assert.equal(dummyFromClimb(bare, { seconds: 15, depth: 0 }).dps, 599.9)
})

test('Upgrades Only keeps strictly positive +PWR and NEW empty-slot pieces', () => {
  const save = fresh()
  const worn = rollItem({ seed: 3, id: 'loot-1', slot: 'weapon', rarity: 'rare', ilvl: 8 })
  const better = rollItem({ seed: 9, id: 'loot-2', slot: 'weapon', rarity: 'mythic', ilvl: 12 })
  const same = { ...worn, id: 'loot-3' }
  save.loot = [worn, better, same]
  save.wornLoot.ash = { weapon: worn.id, armor: null, relic: null }
  assert.equal(isUpgradeFor(save, 'ash', worn, fighter), false)
  assert.equal(isUpgradeFor(save, 'ash', same, fighter), false)
  assert.equal(isUpgradeFor(save, 'ash', better, fighter), true)
  const empty = { ...save, wornLoot: { ...save.wornLoot, ash: { weapon: null, armor: null, relic: null } } }
  assert.equal(isUpgradeFor(empty, 'ash', worn, fighter), true)
  const kept = stashView(save.loot, 'all', 'newest', (item) => isUpgradeFor(save, 'ash', item, fighter)).map((item) => item.id)
  assert.deepEqual(kept, ['loot-2'])
})

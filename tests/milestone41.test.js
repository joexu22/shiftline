import test from 'node:test'
import assert from 'node:assert/strict'
import { shopBestUpgrade, shopPullHtml, buyShop } from '../src/shop.js'
import { buildTextSummary, exportBuildCode } from '../src/codes.js'
import { dangerCadence, inspectHtml } from '../src/codex.js'
import { fresh, fighter, wearLoot, stops } from '../src/campaign.js'
import { dummyFromClimb } from '../src/dummy.js'
import { applyPhase2 } from '../src/phase2.js'
import { rollItem } from '../src/loot.js'

test('Relic Shop best-upgrade helper names the wearer and PWR delta', () => {
  const save = fresh()
  save.party = ['ash', 'io', 'cal']
  save.coins = 400
  const bought = buyShop(save, 'weapon', { depth: 0, terrace: 1, seed: 21 })
  assert.equal(bought.ok, true)
  const rec = shopBestUpgrade(save, bought.item, fighter, (id) => id)
  assert.ok(save.party.includes(rec.id))
  assert.match(rec.label, /^Best Upgrade: /)
  const html = shopPullHtml(save, bought.item, fighter, (id) => ({ ash: 'Ash', io: 'Io', cal: 'Cal' }[id]))
  assert.match(html, /Best Upgrade:/)
  assert.match(html, /Equip on /)
  assert.match(html, /Lock/)
  assert.match(html, /Salvage/)
  const worn = wearLoot(save, rec.id, bought.item.slot, bought.item.id)
  assert.match(shopPullHtml(worn, bought.item, fighter, (id) => id), /Equipped/)
  assert.match(shopPullHtml(worn, bought.item, fighter, (id) => id), /disabled/)
  assert.doesNotMatch(shopPullHtml(worn, bought.item, fighter, (id) => id), /Equip on /)
})

test('plain-text Build Summary includes party, power, sets, paradigms, dummy DPS, and the SL1 code', () => {
  const save = fresh()
  save.party = ['ash', 'io', 'cal']
  save.ascend = { ash: 2, io: 0, cal: 1 }
  const item = rollItem({ seed: 9, id: 'sum-w', slot: 'weapon', rarity: 'mythic', ilvl: 8, unique: 'afterimage' })
  save.loot = [item]
  save.wornLoot.ash = { weapon: item.id, armor: null, relic: null }
  const text = buildTextSummary(save, fighter, { dps: 599.9, seconds: 15, depth: 0 }, (id) => ({ ash: 'Ash', io: 'Io', cal: 'Cal' }[id]))
  assert.match(text, /Ash Lv /)
  assert.match(text, /★2/)
  assert.match(text, /Total Power: /)
  assert.match(text, /Mythics: /)
  assert.match(text, /Paradigms: /)
  assert.match(text, /Target Dummy: 599.9 DPS/)
  assert.match(text, new RegExp(exportBuildCode(save).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
  const bare = fresh()
  bare.party = ['ash', 'io', 'cal']
  bare.at = [3, 1]
  assert.equal(dummyFromClimb(bare, { seconds: 15, depth: 0 }).dps, 599.9)
})

test('Inspect formats boss danger-cast cadence and Phase 2 cadence at Depth 1+', () => {
  const sovereign = stops.find((stop) => stop.key === 'sovereign').nodes[0].enemy
  const depth0 = inspectHtml(sovereign, 0)
  assert.match(depth0, /Cinder pyre/)
  assert.match(depth0, /every 5\.2s/)
  assert.doesNotMatch(depth0, /Phase 2 every/)
  assert.match(depth0, /Counter:/)
  const phase2 = applyPhase2(sovereign, 1, { boss: true, sovereign: true })
  const rows = dangerCadence(phase2, 1)
  assert.equal(rows[0].name, 'Cinder pyre')
  assert.equal(rows[0].time, 5.2)
  assert.equal(rows[0].phase2Time, 4.3)
  const depth1 = inspectHtml(phase2, 1)
  assert.match(depth1, /Phase 2 every 4\.3s/)
  assert.match(depth1, /Counter: Stagger, then Surge/)
})

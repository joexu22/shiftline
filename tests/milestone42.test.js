import test from 'node:test'
import assert from 'node:assert/strict'
import { victoryAdvance, nextUnclearedTerrace } from '../src/advance.js'
import { runeSatchel, runeSatchelHtml } from '../src/forge.js'
import { fresh, stops } from '../src/campaign.js'
import { dummyFromClimb } from '../src/dummy.js'

test('Victory quick-advance offers the next uncleared terrace, then Push Depth +1, and hides at max Depth', () => {
  const pride = fresh()
  pride.at = [1, 0]
  const nextPride = victoryAdvance(pride)
  assert.equal(nextPride.kind, 'terrace')
  assert.equal(nextPride.label, 'Next: The Unfallen Arch')
  assert.equal(stops[nextPride.s].key, 'pride')

  const envy = fresh()
  envy.at = [2, 0]
  const nextEnvy = victoryAdvance(envy)
  assert.equal(nextEnvy.kind, 'terrace')
  assert.equal(nextEnvy.label, 'Next: The Ledger')

  const warden = fresh()
  warden.done = true
  warden.sovereignClear = false
  const nextSovereign = victoryAdvance(warden)
  assert.equal(nextSovereign.kind, 'terrace')
  assert.equal(nextSovereign.label, 'Next: Cinder Sovereign')

  const farm = fresh()
  farm.done = true
  farm.sovereignClear = true
  farm.depth = 0
  const push = victoryAdvance(farm)
  assert.equal(push.kind, 'depth')
  assert.equal(push.label, 'Push Depth 1')
  assert.equal(push.depth, 1)

  const capped = fresh()
  capped.done = true
  capped.sovereignClear = true
  capped.depth = 5
  assert.equal(victoryAdvance(capped), null)

  const ascended = fresh()
  ascended.done = true
  ascended.sovereignClear = true
  ascended.ascend.ash = 1
  ascended.depth = 9
  assert.equal(victoryAdvance(ascended).label, 'Push Depth 10')
  ascended.depth = 10
  assert.equal(victoryAdvance(ascended), null)

  const playtest = fresh()
  playtest.done = true
  playtest.sovereignClear = true
  playtest.depth = 5
  assert.equal(victoryAdvance(playtest, { playtest: true }).label, 'Push Depth 6')

  assert.equal(nextUnclearedTerrace(farm), null)
  const bare = fresh()
  bare.party = ['ash', 'io', 'cal']
  bare.at = [3, 1]
  assert.equal(dummyFromClimb(bare, { seconds: 15, depth: 0 }).dps, 599.9)
})

test('Rune Satchel matrix reports loose counts and fuse-ready flags', () => {
  const save = fresh()
  save.runes = { 'ashfire:minor': 3, 'aegis:greater': 2, 'gilded:radiant': 4 }
  const rows = runeSatchel(save)
  assert.equal(rows.length, 7)
  const ashfire = rows.find((row) => row.key === 'ashfire')
  const aegis = rows.find((row) => row.key === 'aegis')
  const gilded = rows.find((row) => row.key === 'gilded')
  assert.equal(ashfire.tiers.find((cell) => cell.tier === 'minor').count, 3)
  assert.equal(ashfire.tiers.find((cell) => cell.tier === 'minor').fuseReady, true)
  assert.equal(aegis.tiers.find((cell) => cell.tier === 'greater').count, 2)
  assert.equal(aegis.tiers.find((cell) => cell.tier === 'greater').fuseReady, false)
  assert.equal(gilded.tiers.find((cell) => cell.tier === 'radiant').count, 4)
  assert.equal(gilded.tiers.find((cell) => cell.tier === 'radiant').fuseReady, false)
  const html = runeSatchelHtml(save, 'ashfire')
  assert.match(html, /Rune Satchel/)
  assert.match(html, /Ashfire/)
  assert.match(html, /Minor/)
  assert.match(html, /Greater/)
  assert.match(html, /Radiant/)
  assert.match(html, /ready/)
  assert.match(html, /aria-pressed="true"/)
})

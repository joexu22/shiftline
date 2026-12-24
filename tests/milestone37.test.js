import test from 'node:test'
import assert from 'node:assert/strict'
import { campaignProgress, campaignProgressHtml } from '../src/progress.js'
import { fresh } from '../src/campaign.js'
import { dummyFromClimb } from '../src/dummy.js'
import { fresh as freshWorld } from '../src/world/state.js'

test('Saltfoot campaign progress counts terraces, best Depth, and Mythics', () => {
  const empty = campaignProgress({})
  assert.equal(empty.terraces, 0)
  assert.equal(empty.terraceTotal, 7)
  assert.match(empty.label, /^Terraces 0\/7 · Best Depth 0 · Mythics 0\//)
  assert.match(campaignProgressHtml({}), /data-campaign-progress/)
  const town = freshWorld()
  town.at = [19, 4]
  town.climbAt = [0, 0]
  assert.equal(campaignProgress(town).terraces, 0)
  const save = fresh()
  save.done = true
  save.depth = 3
  save.records = { dummyDps: 0, burst: 0, depth: 4, sovereignTime: null, gauntletWave: 0 }
  save.loot = [{ unique: 'afterimage' }]
  const progress = campaignProgress(save)
  assert.equal(progress.terraces, 7)
  assert.equal(progress.depth, 4)
  assert.equal(progress.mythics, 1)
  assert.equal(progress.label, `Terraces 7/7 · Best Depth 4 · Mythics 1/${progress.mythicTotal}`)
  const bare = fresh()
  bare.party = ['ash', 'io', 'cal']
  bare.at = [3, 1]
  assert.equal(dummyFromClimb(bare, { seconds: 15, depth: 0 }).dps, 599.9)
})

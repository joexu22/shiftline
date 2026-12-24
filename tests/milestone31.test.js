import test from 'node:test'
import assert from 'node:assert/strict'
import { contributionShares } from '../src/contrib.js'
import { nextMastery, MASTERIES } from '../src/mastery.js'
import { fresh } from '../src/campaign.js'
import { dummyFromClimb as climbDummy } from '../src/dummy.js'

test('contribution shares normalize to percents and stay at zero when the total is zero', () => {
  const rows = [
    { name: 'Ash', damage: 50, stagger: 0, heal: 10 },
    { name: 'Io', damage: 30, stagger: 0, heal: 30 },
    { name: 'Cal', damage: 20, stagger: 0, heal: 0 },
  ]
  assert.deepEqual(
    contributionShares(rows, 'damage').map((row) => row.pct),
    [50, 30, 20],
  )
  assert.deepEqual(
    contributionShares(rows, 'heal').map((row) => row.pct),
    [25, 75, 0],
  )
  assert.deepEqual(
    contributionShares(rows, 'stagger').map((row) => row.pct),
    [0, 0, 0],
  )
  assert.equal(contributionShares([], 'damage').length, 0)
  const bare = fresh()
  bare.party = ['ash', 'io', 'cal']
  bare.at = [3, 1]
  assert.equal(climbDummy(bare, { seconds: 15, depth: 0 }).dps, 599.9)
})

test('next mastery picks the closest unfinished milestone and reports every mastery done', () => {
  assert.ok(MASTERIES.length >= 14)
  const early = fresh()
  const first = nextMastery(early)
  assert.equal(first.done, false)
  assert.equal(first.next.id, 'stagger')
  assert.equal(first.next.have, 0)
  assert.equal(first.next.need, 1)

  const mid = fresh()
  mid.mastery = { unlocked: ['stagger'], depth: 2, stagger: true, dummyDps: 0, virtueBoss: false, sinBoss: false, sovereign: false }
  const next = nextMastery(mid)
  assert.equal(next.next.id, 'depth3')
  assert.equal(next.next.have, 2)
  assert.equal(next.next.need, 3)

  const done = fresh()
  done.mastery = { unlocked: MASTERIES.map((row) => row.id), depth: 10, stagger: true, dummyDps: 400, virtueBoss: true, sinBoss: true, sovereign: true }
  const all = nextMastery(done)
  assert.equal(all.done, true)
  assert.equal(all.unlocked, MASTERIES.length)
  assert.equal(all.total, MASTERIES.length)
})

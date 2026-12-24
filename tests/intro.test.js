import test from 'node:test'
import assert from 'node:assert/strict'
import { createBattle, shift, step, sentry, commit, STEP } from '../src/combat.js'
import { beats, setupBeat, beatStatus } from '../src/intro.js'

function advance(s, seconds) {
  for (let i = 0; i < Math.round(seconds / STEP); i++) step(s)
}

test('the exam battle stays three fighters with one shared gauge', () => {
  const s = createBattle()
  assert.equal(s.team.length, 3)
  assert.equal(s.schemaGauges, false)
  assert.equal(s.team[0].gauges, undefined)
  assert.equal(s.team[0].name, 'Rin')
})

test('the gate fields Ash alone and a standby gauge fills faster', () => {
  const s = setupBeat(2)
  assert.equal(s.team.length, 1)
  assert.equal(s.team[0].name, 'Ash')
  assert.equal(s.team[0].role, 'SEN')
  assert.equal(s.team[0].hp, 1100)
  advance(s, 1)
  const wall = s.team[0].atb
  const hands = s.team[0].gauges.MED
  assert.ok(hands > wall * 2, `hands ${hands} wall ${wall}`)
  shift(s, 1)
  assert.equal(s.stats.refreshes, 1)
  assert.equal(s.team[0].atb, 3)
  assert.equal(s.team[0].gauges.SEN, 3)
  assert.equal(s.team[0].gauges.MED, 3)
})

test('six commando strikes finish the chain lesson while the hold is up', () => {
  const s = setupBeat(1)
  const flags = { auto: false, earlyHit: false }
  advance(s, 12)
  const card = beatStatus(1, s, flags)
  assert.equal(card.done, true)
  assert.ok(s.foe.chain > 100)
  assert.equal(s.result, null)
})

test('the gate fights four pests, one for each lesson', () => {
  assert.deepEqual(
    beats.map((b) => b.enemy.name),
    ['Salt mite', 'Cinder pup', 'Lantern thief', 'Salt ram'],
  )
  assert.deepEqual(
    beats.map((b) => b.enemy.sprite),
    ['mite', 'pup', 'thief', 'ram'],
  )
  for (const beat of beats) assert.ok(beat.enemy.moves[beat.enemy.phases[0].pattern[0]].power > 0)
})

test('sentry on the salt ram counts as the block lesson', () => {
  const s = setupBeat(3)
  while (s.foe.cast > 3 && !s.result) step(s)
  assert.equal(sentry(s), true)
  while (!s.events.some((e) => e.type === 'block') && !s.result) step(s)
  const card = beatStatus(3, s, {})
  assert.equal(card.done, true)
  assert.ok(s.team[0].hp > 0)
  assert.equal(s.events.find((e) => e.type === 'block').name, 'Horn charge')
})

test('mashing Q through the first lesson still finishes it', () => {
  const s = setupBeat(0)
  while (!s.result) {
    commit(s)
    step(s)
  }
  assert.equal(s.result, 'victory')
  assert.equal(beatStatus(0, s, { auto: false, earlyHit: true }).done, true)
})

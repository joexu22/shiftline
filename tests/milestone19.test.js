import test from 'node:test'
import assert from 'node:assert/strict'
import { createBattle, step, fireSurge, partyLean, surgeReady, shift, STEP } from '../src/combat.js'
import { fresh, setup, fighter, spendSpec } from '../src/campaign.js'
import { decide } from '../src/bot.js'
import { dummyFromClimb } from '../src/dummy.js'
import { notableLog } from '../src/roster.js'
import { guideHtml } from '../src/guide.js'

function bareFight() {
  const save = fresh()
  return setup({ ...save, at: [3, 1], party: ['ash', 'io', 'cal'] }, 3, 1)
}

function run(state, seconds) {
  while (!state.result && state.time < seconds) {
    decide(state, { road: false })
    step(state)
  }
  return state
}

test('Depth 0 bare fights stay identical when Surge is never fired', () => {
  const a = run(bareFight(), 12)
  const b = run(bareFight(), 12)
  assert.equal(a.enemy.max, 28750)
  assert.equal(a.team[0].attack, 1.012)
  assert.equal(a.foe.hp, b.foe.hp)
  assert.equal(a.time, b.time)
  assert.equal(a.result, b.result)
  assert.deepEqual(a.team.map((p) => p.hp), b.team.map((p) => p.hp))
  assert.ok(a.surge > 0)
  assert.ok(a.surge <= 100)
  const dummy = dummyFromClimb(fresh(), { seconds: 15, depth: 0 })
  const again = dummyFromClimb(fresh(), { seconds: 15, depth: 0 })
  assert.deepEqual(dummy, again)
})

test('Surge fills from hits, shifts, and staggers and caps at 100', () => {
  const s = bareFight()
  assert.equal(s.surge, 0)
  step(s)
  s.surge = 96
  shift(s, 1)
  assert.equal(s.surge, 100)
  assert.equal(surgeReady(s), true)
  s.surge = 100
  shift(s, 2)
  assert.equal(s.surge, 100)
  const charged = bareFight()
  run(charged, 8)
  assert.ok(charged.surge > 0)
  assert.ok(charged.events.some((event) => event.type === 'hit' || event.type === 'shift' || event.type === 'stagger'))
})

test('Virtue Surge and Sin Break apply, log, and reset the gauge', () => {
  const virtue = bareFight()
  virtue.surge = 100
  virtue.team[0].hp = Math.round(virtue.team[0].max * 0.4)
  assert.equal(partyLean(virtue), 'virtue')
  const before = virtue.team[0].hp
  assert.equal(fireSurge(virtue), true)
  assert.equal(virtue.surge, 0)
  assert.ok(virtue.team[0].hp > before)
  assert.ok(virtue.buffs.protect > 0 && virtue.buffs.haste > 0 && virtue.buffs.shell > 0)
  const virtueEvent = virtue.events.at(-1)
  assert.equal(virtueEvent.name, 'Virtue Surge')
  assert.equal(notableLog(virtueEvent), true)

  let save = fresh()
  save.xp = { ash: 400, io: 400, cal: 400 }
  save = spendSpec(save, 'ash', 'ash-s1')
  save = spendSpec(save, 'io', 'io-s1')
  save = spendSpec(save, 'cal', 'cal-s1')
  const sinFight = setup({ ...save, at: [3, 1], party: ['ash', 'io', 'cal'] }, 3, 1)
  assert.equal(partyLean(sinFight), 'sin')
  sinFight.surge = 100
  sinFight.foe.chain = 220
  const hp = sinFight.foe.hp
  assert.equal(fireSurge(sinFight), true)
  assert.equal(sinFight.surge, 0)
  assert.ok(sinFight.foe.hp < hp)
  assert.equal(sinFight.events.at(-1).name, 'Sin Break')
  assert.ok(sinFight.events.at(-1).damage > 0)
})

test('Surge works for all seven and can fire from a paused-style call', () => {
  const ids = ['ash', 'io', 'cal', 'vex', 'nia', 'rue', 'len']
  for (const leader of ids) {
    const party = [leader, ...ids.filter((id) => id !== leader)].slice(0, 3)
    const save = { ...fresh(), playtestAll: true, party }
    const fight = setup(save, 3, 1, party)
    fight.surge = 100
    assert.equal(fireSurge(fight), true)
    assert.equal(fight.surge, 0)
    assert.equal(fight.team.length, 3)
    assert.ok(fight.team.every((member) => fighter(save, party[member.id]).max > 0))
  }
  assert.match(guideHtml(), /Surge/)
  assert.equal(STEP, 0.05)
  const idle = createBattle()
  assert.equal(fireSurge(idle), false)
})

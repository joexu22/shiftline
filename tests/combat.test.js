import test from 'node:test'
import assert from 'node:assert/strict'
import {
  createBattle,
  step,
  shift,
  commit,
  targets,
  sentry,
  sentryOption,
  castTime,
  STEP,
  validDeck,
} from '../src/combat.js'
import { deck, rules, boss } from '../src/content.js'
import { simulate, tactical } from './sim.js'

function advance(s, seconds) {
  for (let i = 0; i < Math.round(seconds / STEP); i++) step(s)
}
test('independent states and validation of editable decks', () => {
  const a = createBattle(),
    b = createBattle()
  a.deck[0].roles[0] = 'BAD'
  assert.equal(b.deck[0].roles[0], 'COM')
  assert.equal(validDeck(a.deck), false)
  assert.equal(validDeck(null), false)
  assert.throws(() => createBattle([]))
  assert.equal(shift(b, 6), false)
  assert.equal(shift(b, 1), true)
  assert.equal(b.stats.shifts, 0)
  assert.equal(b.team[0].atb, 0)
})
test('partial actions only spend whole slots on impact', () => {
  const s = createBattle()
  assert.equal(commit(s), false)
  advance(s, 1.5)
  const gauge = s.team[0].atb
  assert.equal(commit(s), true)
  assert.equal(commit(s), false)
  step(s)
  assert.equal(s.team[0].atb, gauge - 1)
  assert.equal(s.events.filter((e) => e.type === 'hit').length, 3)
})
test('shift locks, preserves unspent slots, cancels obsolete commands and refreshes after 12 seconds', () => {
  const s = createBattle()
  advance(s, 1)
  shift(s, 2)
  assert.equal(s.stats.refreshes, 1)
  assert.ok(s.team.every((p) => p.atb === 3))
  assert.equal(shift(s, 3), false)
  advance(s, 1)
  const p = s.team[0]
  assert.equal(p.queued, 1)
  assert.ok(shift(s, 3))
  assert.equal(p.queued, 0)
  assert.equal(p.atb, 1)
  advance(s, 11)
  assert.equal(s.refresh, 0)
  assert.ok(shift(s, 5))
  assert.equal(s.stats.refreshes, 2)
})
test('Ravagers need stability and a stagger pauses a cast until the window ends', () => {
  const s = createBattle()
  shift(s, 1)
  advance(s, 5)
  assert.equal(s.foe.chain, 100)
  assert.ok(s.events.some((e) => e.type === 'drop'))
  const a = createBattle()
  for (let i = 0; i < 300 && !a.foe.stagger; i++) step(a)
  assert.equal(a.foe.stagger, boss.stagger)
  const cast = a.foe.cast
  advance(a, boss.stagger)
  assert.equal(a.foe.cast, cast)
  assert.equal(a.foe.stagger, 0)
  step(a)
  assert.ok(a.foe.cast < cast)
})
test('Sentinel intercepts instantly and protects the party from all-target attacks', () => {
  const s = createBattle()
  shift(s, 4)
  assert.equal(targets(s)[0].id, 2)
  s.foe.move = boss.moves.nova
  s.foe.cast = STEP
  step(s)
  assert.ok(s.team.every((p) => p.hp > 0))
  assert.ok(s.team[2].max - s.team[2].hp < s.team[0].max - s.team[0].hp)
})
test('Medics prioritize revival and do not waste slots on a healthy party', () => {
  const s = createBattle()
  shift(s, 4)
  advance(s, 3.2)
  assert.ok(s.team.slice(0, 2).every((p) => p.atb === rules.slots))
  s.team[0].hp = 450
  s.team[2].hp = 0
  step(s)
  assert.equal(s.events.filter((e) => e.type === 'heal')[0].revive, true)
  assert.ok(s.team[2].hp > 0)
})
test('support effects persist across shifts and expire', () => {
  const s = createBattle()
  shift(s, 5)
  advance(s, 4)
  assert.ok(s.buffs.haste && s.buffs.bravery && s.buffs.faith)
  assert.ok(s.foe.ailments.deprotect && s.foe.ailments.deshell && s.foe.ailments.slow)
  assert.ok(s.foe.ailments.slow < s.foe.ailments.deshell)
  assert.ok(s.foe.stability > 0)
  shift(s, 4)
  assert.ok(s.foe.ailments.deprotect && s.buffs.bravery)
  advance(s, rules.duration)
  assert.ok(Object.values({ ...s.buffs, ...s.foe.ailments }).every((t) => !t))
})
test('one encounter can be replaced independently of the party or UI', () => {
  const s = createBattle(deck, { ...boss, max: 1 })
  advance(s, 4)
  assert.equal(s.result, 'victory')
  const end = structuredClone(s)
  step(s)
  assert.equal(shift(s, 1), false)
  assert.equal(commit(s), false)
  assert.deepEqual(s, end)
})
test('fixed decks lose or time out, a tactical player wins reproducibly', () => {
  for (let i = 0; i < deck.length; i++) {
    const s = simulate(() => i)
    assert.ok(['defeat', 'timeout'].includes(s.result), deck[i].name)
  }
  const win = simulate(tactical)
  assert.equal(win.result, 'victory')
  assert.ok(win.foe.phase > 0 && win.stats.staggers >= 2)
  assert.deepEqual(simulate(tactical), win)
})
test('mixed early releases and shifts preserve combat bounds', () => {
  let seed = 2389
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let n = 0; n < 60; n++) {
    const s = createBattle()
    for (let i = 0; i < boss.limit / STEP && !s.result; i++) {
      if (rand() < 0.04) shift(s, Math.floor(rand() * 6))
      if (rand() < 0.07) commit(s)
      step(s)
      for (const p of s.team) {
        assert.ok(p.hp >= 0 && p.hp <= p.max)
        assert.ok(p.atb >= 0 && p.atb <= rules.slots)
        assert.ok(p.queued >= 0 && p.queued <= p.atb)
        if (!p.hp) assert.equal(p.queued, 0)
      }
      assert.ok(s.foe.chain >= 100 && s.foe.chain <= rules.chainCap)
    }
    assert.ok(s.result)
  }
})

test('winning does not require precise reactions or manual ATB releases', () => {
  for (const seconds of [1, 1.5, 2, 2.5, 3]) {
    const s = createBattle()
    const interval = Math.round(seconds / STEP)
    while (!s.result && s.time < boss.limit) {
      if (s.tick % interval === 0) {
        const f = s.foe
        const brace = !f.stagger && f.move.danger && f.cast < 3.5
        const low = s.team.some((p) => p.hp / p.max < (s.active === 4 ? 0.75 : 0.4))
        shift(s, brace ? 3 : low ? 4 : f.stagger ? 2 : 0)
      }
      step(s)
    }
    assert.equal(s.result, 'victory', 'Decision interval ' + seconds)
  }
})

function rupture() {
  const s = createBattle()
  shift(s, 2) // Three Commandos leave the first cast sequence uninterrupted.
  advance(s, 14)
  assert.equal(s.foe.move, boss.moves.nova)
  return s
}
test('Sentry intercepts one rupture and expires on impact', () => {
  const s = rupture()
  assert.equal(sentry(s), false)
  advance(s, 3)
  const before = s.team.map((p) => p.hp)
  assert.ok(sentry(s))
  assert.equal(s.active, 3)
  assert.equal(sentry(s), false)
  assert.deepEqual(
    targets(s).map((p) => p.id),
    [0],
  )
  advance(s, 3)
  assert.equal(s.sentry, null)
  assert.equal(s.stats.blocks, 1)
  const damage = s.events.filter((e) => e.type === 'hurt' && e.name === boss.moves.nova.name)
  assert.equal(damage.length, 1)
  assert.ok(damage[0].damage <= 370)
  assert.ok(s.team.slice(1).every((p) => p.hp >= before[p.id]))
  assert.ok(s.team[0].hp > 0)
})
test('Sentry chooses a living tank and respects shift lock, KO, and edited decks', () => {
  const s = rupture()
  s.foe.cast = 2
  s.team[0].hp = 0
  assert.equal(sentryOption(s).id, 2)
  s.lock = 0.5
  assert.equal(sentry(s), false)
  s.lock = 0
  s.deck[4].roles[2] = 'MED'
  assert.equal(sentryOption(s), null)
  s.deck[4].roles[2] = 'SEN'
  assert.ok(sentry(s))
  assert.equal(s.sentry, 2)
})
test('Sentry stays committed during stagger but a new formation cancels the block', () => {
  const s = rupture()
  s.foe.cast = 2
  s.foe.stagger = 1
  assert.equal(sentry(s), false)
  advance(s, 1)
  assert.ok(sentry(s))
  s.foe.stagger = 2
  advance(s, 1)
  assert.equal(s.sentry, 0)
  assert.equal(s.foe.cast, 2)
  assert.ok(shift(s, 0))
  assert.equal(s.sentry, null)
  assert.equal(targets(s).length, 3)
})

test('COM buys hold time, RAV builds chain, COM exploits stagger', () => {
  const s = createBattle()
  advance(s, 3.9)
  assert.ok(s.foe.stability > 6)
  assert.ok(s.foe.chain >= 150 && !s.foe.stagger)
  shift(s, 1)
  advance(s, 1.15)
  assert.ok(s.foe.stagger > 8)
  const left = s.foe.stagger
  const hp = s.foe.hp
  shift(s, 2)
  advance(s, 4.9)
  assert.ok(s.foe.hp < hp - 2800)
  assert.ok(Math.abs(s.foe.stagger - (left - 4.9)) < 0.01)
})

function castOnce(s, i, role) {
  const p = s.team[i]
  p.role = role
  p.queued = 1
  p.atb = 1
  p.delay = 0
  step(s)
}
test('physical and magic multipliers are separate, and Deshell opens Arc', () => {
  const volley = (role, buff, ailment) => {
    const s = createBattle()
    if (buff) s.buffs[buff] = 10
    if (ailment) s.foe.ailments[ailment] = 10
    castOnce(s, 0, role)
    return { damage: s.enemy.max - s.foe.hp, chain: s.foe.chain, name: s.events.at(-1).name }
  }
  const com = volley('COM'),
    rav = volley('RAV')
  assert.deepEqual(volley('COM', 'faith', 'deshell'), com)
  assert.deepEqual(volley('RAV', 'bravery', 'deprotect'), rav)
  assert.ok(volley('COM', 'bravery', 'deprotect').damage > 1.7 * com.damage)
  const arc = volley('RAV', 'faith', 'deshell')
  assert.ok(arc.damage > rav.damage * 1.7 && arc.chain > rav.chain)
  assert.equal(arc.name, 'Arc')
})
test('Haste accelerates charging and Jam reduces it until a Medic cleanses it', () => {
  const s = createBattle()
  s.buffs.haste = 4
  s.team[1].jam = 8
  advance(s, 1)
  assert.ok(Math.abs(s.team[0].atb - 1.06 * 1.25) < 0.001)
  assert.ok(Math.abs(s.team[1].atb - 1.18) < 0.001)
  castOnce(s, 2, 'MED')
  assert.equal(s.team[1].jam, 0)
  assert.equal(s.events.at(-1).name, 'Esuna')
})
test('Slow shows the true time to impact, including expiry mid-cast', () => {
  const s = createBattle()
  s.foe.ailments.slow = 2
  assert.equal(castTime(s), 4.9)
  advance(s, 4.85)
  assert.equal(s.team[0].hp, s.team[0].max)
  assert.equal(castTime(s), 0.05)
  step(s)
  assert.equal(s.team[0].jam, 8)
})
test('SAB skips immunity and strips the second phase Barrier on the first cast', () => {
  const s = createBattle(deck, { ...boss, resist: { deprotect: 1 } })
  s.foe.hp = 15000
  step(s)
  assert.equal(s.foe.barrier, 12)
  castOnce(s, 1, 'SAB')
  assert.equal(s.foe.barrier, 0)
  assert.equal(s.events.at(-1).name, 'Dispel')
  castOnce(s, 1, 'SAB')
  assert.ok(s.foe.ailments.deshell)
  assert.equal(s.foe.ailments.deprotect, 0)
})
test('a timed defense distinguishes physical from magic and a guarded tank counters', () => {
  function defend(move, buff) {
    const s = createBattle()
    s.foe.move = move
    s.foe.cast = STEP
    s.buffs[buff] = 5
    step(s)
    return s.team[0].max - s.team[0].hp
  }
  assert.ok(defend(boss.moves.shot, 'shell') < defend(boss.moves.shot, 'protect'))
  assert.ok(defend(boss.moves.sweep, 'protect') < defend(boss.moves.sweep, 'shell'))
  const s = createBattle()
  shift(s, 3)
  advance(s, 4.5)
  assert.ok(s.buffs.shell && s.buffs.protect)
  assert.equal(s.team[0].jam, 0)
  assert.equal(s.events.at(-1).name, 'Counter')
})
test('the Warden can resist chain gain independently of its stagger threshold', () => {
  const s = createBattle(deck, { ...boss, chainResistance: 0.5 })
  castOnce(s, 1, 'RAV')
  assert.equal(s.foe.chain, 104)
  assert.equal(s.enemy.threshold, 220)
})

test('Disrupt can set up Arc, remove Barrier and shorten a full encounter', () => {
  const baseline = simulate(tactical)
  const enhanced = simulate((s) => (s.time < 4 || s.foe.barrier ? 5 : tactical(s)))
  assert.equal(enhanced.result, 'victory')
  assert.ok(enhanced.time < baseline.time)
  assert.ok(enhanced.events.some((e) => e.type === 'dispel'))
})

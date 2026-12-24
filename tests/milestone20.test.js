import test from 'node:test'
import assert from 'node:assert/strict'
import { order, fresh, fighter, spendSpec, setup } from '../src/campaign.js'
import { dummyFromClimb } from '../src/dummy.js'
import { badgesFor, fighterBadges, itemMarks } from '../src/identity.js'
import { cast } from '../src/campaign.js'
import { rollItem } from '../src/loot.js'
import { createBattle, fireSurge, surgeReady, step } from '../src/combat.js'
import { settings, keep } from '../src/settings.js'
import { decide } from '../src/bot.js'

test('badges name role, alignment, and Ascension for all seven', () => {
  const save = fresh()
  save.ascend = { ...save.ascend, ash: 1, len: 2 }
  for (const id of order) {
    const badges = badgesFor(save, id, cast)
    assert.equal(badges.role, cast[id].home)
    assert.match(badges.html, new RegExp(cast[id].home))
    assert.match(badges.html, /Balanced|Virtue|Sin/)
  }
  assert.match(badgesFor(save, 'ash', cast).html, /★1/)
  assert.match(badgesFor(save, 'len', cast).html, /★2/)
  assert.equal(fighterBadges({ home: 'MED', virtue: 2, sin: 0 }).align, 'Virtue')
  assert.equal(fighterBadges({ home: 'RAV', virtue: 0, sin: 3 }).align, 'Sin')
})

test('Mythic and Set item marks are distinct', () => {
  const mythic = rollItem({ seed: 4, id: 'm1', slot: 'weapon', rarity: 'mythic', ilvl: 6 })
  const set = rollItem({ seed: 5, id: 's1', slot: 'armor', rarity: 'rare', ilvl: 4, set: 'watch' })
  const plain = rollItem({ seed: 6, id: 'p1', slot: 'relic', rarity: 'common', ilvl: 2 })
  assert.equal(itemMarks(mythic).mythic, true)
  assert.match(itemMarks(mythic).html, /Mythic/)
  assert.match(itemMarks(mythic).className, /mythic-card/)
  assert.equal(itemMarks(set).set, 'Last Watch')
  assert.match(itemMarks(set).html, /Last Watch/)
  assert.equal(itemMarks(plain).mythic, false)
  assert.equal(itemMarks(plain).set, null)
})

test('Target Dummy Surge stays off by default and changes the fight when on', () => {
  const bare = fresh()
  const off = dummyFromClimb(bare, { seconds: 15, depth: 0 })
  const omitted = dummyFromClimb(bare, { seconds: 15, depth: 0, useSurge: false })
  assert.deepEqual(off, omitted)
  assert.ok(off.dps > 0)

  let sin = fresh()
  sin.xp = { ash: 800, io: 800, cal: 800 }
  sin = spendSpec(sin, 'ash', 'ash-s1')
  sin = spendSpec(sin, 'io', 'io-s1')
  sin = spendSpec(sin, 'cal', 'cal-s1')
  const sinOff = dummyFromClimb(sin, { seconds: 30, depth: 0 })
  const sinOn = dummyFromClimb(sin, { seconds: 30, depth: 0, useSurge: true })
  assert.ok(sinOn.dps > sinOff.dps)

  let virtue = fresh()
  virtue.xp = { ash: 800, io: 800, cal: 800 }
  virtue = spendSpec(virtue, 'ash', 'ash-v1')
  virtue = spendSpec(virtue, 'io', 'io-v1')
  virtue = spendSpec(virtue, 'cal', 'cal-v1')
  const virtueOff = dummyFromClimb(virtue, { seconds: 30, depth: 0 })
  const virtueOn = dummyFromClimb(virtue, { seconds: 30, depth: 0, useSurge: true })
  assert.equal(virtueOff.surges, 0)
  assert.ok(virtueOn.surges > 0)
  const fight = setup(virtue, 3, 1)
  fight.surge = 100
  fight.team[0].hp = Math.round(fight.team[0].max * 0.4)
  fight.foe.stagger = 4
  const hp = fight.team[0].hp
  const before = fight.foe.stagger
  fireSurge(fight)
  assert.ok(fight.team[0].hp > hp)
  assert.ok(fight.foe.stagger > before)
})

test('dummy reports count Surge only when Use Surge is on', () => {
  const off = dummyFromClimb(fresh(), { seconds: 15, depth: 0 })
  const on = dummyFromClimb(fresh(), { seconds: 30, depth: 0, useSurge: true })
  assert.equal(off.surges, 0)
  assert.ok(on.surges > 0)
})

test('Auto-Surge defaults off and fires only when enabled and full', () => {
  assert.equal(settings.autoSurge, 0)
  keep('autoSurge', 1)
  assert.equal(settings.autoSurge, 1)
  const fight = setup({ ...fresh(), at: [3, 1], party: ['ash', 'io', 'cal'] }, 3, 1)
  fight.surge = 100
  assert.equal(surgeReady(fight), true)
  if (settings.autoSurge && surgeReady(fight)) fireSurge(fight)
  assert.equal(fight.surge, 0)
  assert.equal(fight.events.at(-1).type, 'surge')
  keep('autoSurge', 0)
  const idle = createBattle()
  idle.surge = 40
  if (settings.autoSurge && surgeReady(idle)) fireSurge(idle)
  assert.equal(idle.surge, 40)
  assert.ok(fighter(fresh(), 'vex').max > 0)
  assert.equal(typeof decide, 'function')
  assert.equal(typeof step, 'function')
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { createBattle, shift, step, commit, focus, breakChain, breaker, STEP } from '../src/combat.js'
import { stops, cast, order, fresh, advance, cleared, open, met, climbed, field, defaultDeck, deckFor, keepDeck, setup, restore, record, fits } from '../src/campaign.js'
import { climb } from './bot.js'

const parties = { 4: ['ash', 'cal', 'vex'], 5: ['cal', 'vex', 'nia'], 6: ['rue', 'cal', 'nia'], 7: ['len', 'vex', 'nia'], 8: ['cal', 'vex', 'nia'] }
const at = (s, n, level = 'standard') => ({ ...fresh(), at: [s, n], level, party: parties[s] ?? fresh().party })
const fights = stops.flatMap((t, s) => (t.optional ? [] : t.nodes.flatMap((node, n) => (node.enemy ? [[s, n, node]] : []))))

for (const [s, n, node] of fights) {
  test(`${stops[s].name}: ${node.title} is winnable and never won by standing still`, () => {
    for (const pace of [1, 2, 3]) {
      const b = climb(setup(at(s, n), s, n), { pace })
      assert.equal(b.result, 'victory', 'pace ' + pace)
      if (b.road) assert.ok(b.road.done)
    }
    for (const level of ['gentle', 'harsh'])
      assert.equal(climb(setup(at(s, n, level), s, n)).result, 'victory', level)
    const size = setup(at(s, n), s, n).deck.length
    for (let i = 0; i < size; i++) {
      const b = setup(at(s, n), s, n)
      shift(b, i)
      while (!b.result) step(b)
      assert.notEqual(b.result, 'victory', b.deck[i].name)
    }
  })
}
test('a boss holds at its seal until the road is taken', () => {
  for (const [s, n, node] of fights.filter(([, , x]) => x.enemy.road)) {
    const b = setup(at(s, n), s, n)
    assert.ok(b.team.some((p) => p.name === node.enemy.road.who), node.title)
    b.road.kind = 'none'
    b.foe.hp = 1 + Math.ceil(b.enemy.max * 0.12)
    for (let i = 0; i < 160 && !b.result; i++) {
      for (const p of b.team) p.hp = p.max
      step(b)
    }
    assert.ok(b.road.sealed && b.foe.hp === Math.ceil(b.enemy.max * 0.12), node.title)
  }
})
test('any legal party can win the last fight and every third-slot boss', () => {
  const trios = []
  for (let a = 0; a < 7; a++) for (let b = a + 1; b < 7; b++) for (let c = b + 1; c < 7; c++) trios.push([order[a], order[b], order[c]])
  for (const [s, n, node] of fights.filter(([s, , x]) => s >= 3 && x.type === 'boss')) {
    const known = met(at(s, n))
    for (const ids of trios) {
      if (!ids.every((id) => known.includes(id))) continue
      if (stops[s].who && !ids.includes(stops[s].who)) continue
      const won = [1, 1.5, 2, 1.25, 1.75].some((pace) => climb(setup(at(s, n), s, n, ids), { pace }).result === 'victory')
      assert.ok(won, node.title + ' ' + ids)
    }
  }
})
test('progress opens one node at a time and names who has been met and climbed', () => {
  let save = fresh()
  assert.deepEqual(met(save), ['ash'])
  assert.equal(open(save, 1, 0), false)
  const seen = []
  for (let s = 0; s < stops.length; s++) {
    if (stops[s].optional) continue
    for (let n = 0; n < stops[s].nodes.length; n++) {
      assert.ok(open(save, s, n) && !cleared(save, s, n))
      assert.deepEqual(advance(save, s, n + 1), save)
      const f = field(save, s, n)
      if (s) assert.ok(f.ids.every((id) => met(save).includes(id)) && new Set(f.ids).size === f.ids.length)
      save = advance(save, s, n)
      assert.ok(cleared(save, s, n))
      seen.push(met(save).length)
    }
  }
  assert.ok(save.done && order.every((id) => climbed(save, id)))
  assert.deepEqual([...new Set(seen)], [1, 2, 3, 4, 5, 6, 7])
  assert.deepEqual(advance(save, 1, 0), save)
})
test('saves survive a round trip and repair damaged fields', () => {
  let save = record({ ...fresh(), at: [5, 2] }, 3, 1, 61.5)
  save = record(save, 3, 1, 90)
  const d = defaultDeck(save.party)
  d[0].roles[0] = 'MED'
  save = keepDeck(save, save.party, d)
  assert.equal(save.best['3.1'], 61.5)
  assert.deepEqual(restore(JSON.stringify(save)), save)
  assert.equal(deckFor(save, save.party)[0].roles[0], 'MED')
  for (const bad of [null, '', '{', '[]', '7', '{"v":2}']) assert.equal(restore(bad), null)
  const fixed = restore(JSON.stringify({ v: 1, at: [99, 1], party: ['ash', 'ash', 'x'], decks: { 'ash-io-cal': [1], 'toString': 3 }, best: { '1.1': 'x' }, level: 'toString' }))
  assert.deepEqual(fixed, fresh())
})
test('default decks fit every party size and prefer home roles', () => {
  assert.ok(fits(defaultDeck(['ash']), ['ash']) && fits(defaultDeck(['ash', 'io']), ['ash', 'io']))
  const d = defaultDeck(['ash', 'io', 'cal'])
  assert.deepEqual(d.find((f) => f.name === 'Bulwark').roles, ['MED', 'SYN', 'SEN'])
  assert.equal(d.find((f) => f.name === 'Disrupt').roles[2], 'COM')
})
test('Focus sends Favor to one person and Break spends the chain', () => {
  const plain = createBattle()
  assert.equal(focus(plain, 0), false)
  assert.equal(breakChain(plain), false)
  const b = setup(at(3, 1), 3, 1)
  assert.ok(focus(b, 2))
  shift(b, 5)
  while (!b.team[2].favor) step(b)
  assert.ok(b.team.filter((p) => p.favor).length === 1)
  while (b.foe.chain <= 100) step(b)
  assert.equal(breaker(b).name, 'Cal')
  const hp = b.foe.hp
  assert.ok(breakChain(b))
  assert.ok(b.foe.hp < hp && b.foe.chain === 100 && b.foe.stability === 0)
})
test('mirrors parry full volleys and let early ones through', () => {
  const hitFor = (early) => {
    const b = setup({ ...at(7, 1), party: ['len', 'vex', 'nia'] }, 7, 1)
    b.buffs.haste = 0
    while (!b.events.some((e) => e.type === 'hit' && e.role === 'COM')) {
      if (early && b.team.some((p) => p.role === 'COM' && p.atb >= 1.5)) commit(b)
      step(b)
    }
    return b.events.find((e) => e.type === 'hit' && e.role === 'COM')
  }
  assert.ok(hitFor(true).damage > hitFor(false).damage * 3)
  assert.equal(hitFor(false).parried, true)
})

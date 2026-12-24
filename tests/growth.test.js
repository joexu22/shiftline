import test from 'node:test'
import assert from 'node:assert/strict'
import { stops, order, fresh, advance, met, field, fighter, award, levelAt, setup, restore, cast, xpOf } from '../src/campaign.js'
import { setupBeat } from '../src/intro.js'
import { step } from '../src/combat.js'
import { CAP, total, levelOf } from '../src/growth.js'
import { climb } from './bot.js'

test('levels and experience agree at every step', () => {
  for (let n = 1; n <= CAP; n++) {
    assert.equal(levelOf(total(n)), n)
    if (n > 1) assert.equal(levelOf(total(n) - 1), n - 1)
  }
  assert.equal(levelOf(1e9), CAP)
})
test('slots open the way the story does: two, then three, then four', () => {
  assert.deepEqual([0, 1, 2, 3].map((i) => setupBeat(i).team[0].slots), [2, 2, 3, 3])
  const s = setupBeat(0)
  while (!s.events.length) step(s)
  assert.ok(s.time < 2.6)
  assert.equal(fighter({ ...fresh(), at: [1, 3] }, 'ash').slots, 3)
  assert.equal(fighter({ ...fresh(), at: [2, 0] }, 'ash').slots, 4)
})
test('a real climb, earning every level, is won fight by fight and never outgrown', () => {
  let save = fresh()
  for (let s = 0; s < stops.length; s++) {
    if (stops[s].optional) continue
    for (let n = 0; n < stops[s].nodes.length; n++) {
      if (stops[s].nodes[n].enemy) {
        const { ids } = field(save, s, n)
        const tries = [1, 1.5, 2].map((pace) => climb(setup(save, s, n, ids), { pace }))
        assert.ok(tries.some((b) => b.result === 'victory'), stops[s].nodes[n].title + ' ' + ids)
        for (const id of ids) assert.ok(Math.abs(fighter(save, id).level - levelAt(s, n)) <= 2, id)
        const won = award(save, s, n, ids)
        assert.deepEqual(won.gains.map((g) => g.id), met(save))
        save = { ...advance(won.save, s, n) }
      } else save = advance(save, s, n)
    }
  }
  for (const id of order) assert.ok(fighter(save, id).level >= 10 && fighter(save, id).level < CAP)
})
test('repeating a fight pays half, and the bench learns less', () => {
  const save = { ...fresh(), at: [4, 0], party: ['ash', 'io', 'cal'] }
  const again = award(save, 3, 1, ['ash', 'io']).gains
  const first = award({ ...save, at: [3, 1] }, 3, 1, ['ash', 'io']).gains
  const got = (g, id) => g.find((x) => x.id === id).after - g.find((x) => x.id === id).before
  assert.ok(got(again, 'ash') < got(first, 'ash') * 0.6)
  assert.ok(got(first, 'cal') < got(first, 'ash') && got(first, 'cal') > 0)
})
test('a climb saved before levels stands level with the stair, and bad numbers are dropped', () => {
  const { xp, ...old } = { ...fresh(), at: [5, 1] }
  const save = restore(JSON.stringify(old))
  assert.deepEqual(save.xp, {})
  assert.equal(fighter(save, 'cal').level, levelAt(5, 1))
  const odd = restore(JSON.stringify({ ...old, xp: { ash: -4, io: 'x', cal: 1e12, nobody: 5 } }))
  assert.deepEqual(odd.xp, { cal: total(CAP) })
  assert.equal(fighter(odd, 'cal').level, CAP)
  assert.ok(xpOf(odd, 'ash') > 0 && cast.ash.max === 1480)
})

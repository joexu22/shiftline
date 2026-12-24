import test from 'node:test'
import assert from 'node:assert/strict'
import { walk } from './route.js'

const bosses = ['matron', 'hermit', 'ram']
for (const pace of [1, 1.6, 2.4, 3.2]) {
  test(`the first area can be won deciding every ${pace} seconds`, () => {
    const log = walk({ pace })
    const lost = log.filter((f) => f.result !== 'victory')
    assert.ok(lost.length <= 1, JSON.stringify(lost))
    assert.ok(lost.every((f) => bosses.includes(f.kind)), 'only a boss may win')
    for (const f of log) if (!bosses.includes(f.kind)) assert.ok(f.time <= 110, `${f.kind} took ${f.time}s`)
  })
}
test('bosses last, and the party has grown by the end', () => {
  const log = walk()
  for (const f of log.filter((f) => bosses.includes(f.kind))) assert.ok(f.time > 70 && f.time < 215, `${f.kind} ${f.time}s`)
  assert.ok(log.at(-1).level >= 7)
})
test('gentle is won outright, even slowly', () => {
  assert.ok(walk({ pace: 3.2, level: 'gentle' }).every((f) => f.result === 'victory'))
})

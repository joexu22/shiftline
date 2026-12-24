import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { tales, players, vows, spoken, takeId } from '../src/tales.js'
import { cast, order } from '../src/campaign.js'
import { voices } from '../voice/cast.js'
const flat = (s) => s.replace(/\s+/g, ' ')
test('every epigraph is verbatim Longfellow, in the canto it cites', async () => {
  const books = {}
  for (const b of ['inferno', 'purgatorio', 'paradiso']) books[b] = await readFile(`design/dante/${b}-longfellow.txt`, 'utf8')
  for (const [id, t] of Object.entries(tales)) {
    if (!t.quote) continue
    const [, book, canto] = t.quote[1].match(/^(\w+), Canto (\w+)$/)
    const parts = books[book.toLowerCase()].split(new RegExp(`${book}: Canto `))
    const text = parts.find((p) => p.match(/^\w+/)?.[0] === canto)
    assert.ok(text, id)
    assert.ok(flat(text).includes(flat(t.quote[0].replaceAll(' / ', ' ').replace(/[“”]/g, (q) => q)).trim()) || flat(text).replace(/[“”]/g, '').includes(flat(t.quote[0].replaceAll(' / ', ' ')).replace(/[“”]/g, '')), id + ': ' + t.quote[0])
  }
})
test('every climber has three chapters, one locked past and one opened return', () => {
  const branch = (t) => t.script.find((x) => x.choose)?.choose
  for (const id of order) {
    const [fall, shade, back] = [1, 2, 3].map((n) => branch(tales[id + n]))
    assert.equal(fall.filter((o) => o.then).length, 1, id)
    assert.equal(fall.filter((o) => o.why).length, 2, id)
    assert.equal(back.filter((o) => o.then).length, 1, id)
    assert.equal(back.filter((o) => o.why).length, 1, id)
    assert.deepEqual(shade.map((o) => o.vow).sort(), Object.keys(vows[id]).sort(), id)
  }
})
test('everyone who speaks is on stage or narrates, has a voice, and has a direction', () => {
  const ids = new Set()
  for (const [key, t] of Object.entries(tales)) {
    const present = new Set(Object.keys(t.stage))
    const walk = (s) => s.forEach((x) => { Object.keys(x.stage ?? {}).forEach((k) => present.add(k)); x.choose?.forEach((o) => walk(o.then ?? [])) })
    walk(t.script)
    for (const [who, words, how] of spoken(t.script)) {
      assert.ok(cast[who] || players[who], who)
      assert.ok(who === 'virgil' || present.has(who), key + ' ' + who)
      assert.ok(words.length < 260 && how?.length > 3, key + ': ' + words)
      assert.ok(voices[who], who)
      ids.add(takeId(who, words))
    }
  }
  const distinct = new Set(Object.values(tales).flatMap((t) => spoken(t.script)).map(([a, b]) => a + b))
  assert.equal(ids.size, distinct.size)
  const names = Object.values(voices).map((v) => v.voice)
  assert.equal(new Set(names).size, names.length, 'no two people share a voice')
})

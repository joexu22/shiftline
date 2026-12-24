import test from 'node:test'
import assert from 'node:assert/strict'
import { maps } from '../src/world/maps.js'
import { fresh, give, wear, fighter, restore, rest, use, spoils, battle, buy, sell, join, prize } from '../src/world/state.js'
import { load, step, power, present, thingsAt, tile, free, dirs } from '../src/world/room.js'
import { items, gear, embers, foes, vows } from '../src/world/data.js'
import { talk, listen, scenes, goal, errands, names } from '../src/world/script.js'

const faces = Object.keys(dirs)
// Everywhere a room lets a party get to, trying every push, pull, freeze and lever.
// Creatures are ignored: a fight can always be won or walked around.
export function explore(save, id, spot, { powers = [], limit = 400000, prep } = {}) {
  const start = load(structuredClone(save), id)
  prep?.(start)
  for (const t of start.things) if (t.type === 'foe') t.gone = true
  const [x, y] = maps[id].spots[spot]
  start.save.at = [x, y]
  const flagNames = [...new Set(start.things.flatMap((t) => [t.type === 'lever' || t.type === 'sprout' || t.type === 'gate' ? t.flag : null]).filter(Boolean))]
  const snap = (r) => ({
    at: [...r.save.at], b: r.things.filter((t) => t.type === 'block').map((t) => [t.x, t.y, !!t.gone]), f: [...r.frozen], g: flagNames.map((k) => !!r.save.flags[k]),
  })
  const put = (s) => {
    start.save.at = [...s.at]
    start.frozen = [...s.f]
    flagNames.forEach((k, i) => (start.save.flags[k] = s.g[i]))
    let i = 0
    for (let v = 0; v < start.h; v++) for (let u = 0; u < start.w; u++) start.grid[v][u] = clean[v][u]
    for (const t of start.things) if (t.type === 'block') {
      const [u, v, gone] = s.b[i++]
      Object.assign(t, { x: u, y: v, gone })
      if (gone) start.grid[v][u] = 'o'
    }
  }
  const clean = start.grid.map((r) => [...r])
  const name = (s) => s.at + '|' + s.b + '|' + s.f + '|' + s.g
  const first = snap(start)
  const seen = new Set([name(first)])
  const queue = [first]
  const reached = { cells: new Set(), warps: new Set(), things: new Set() }
  while (queue.length) {
    assert.ok(seen.size < limit, id + ' search grew too large')
    const s = queue.shift()
    const visit = () => {
      const n = snap(start)
      const k = name(n)
      if (!seen.has(k)) seen.add(k), queue.push(n)
    }
    reached.cells.add(s.at.join())
    for (const face of faces) {
      put(s)
      const [dx, dy] = dirs[face]
      const [u, v] = [s.at[0] + dx, s.at[1] + dy]
      for (const t of thingsAt(start, u, v)) reached.things.add(t.id)
      const lever = thingsAt(start, u, v).find((t) => t.type === 'lever')
      const r = step(start, face)
      if (r.kind === 'warp') reached.warps.add(r.to + ':' + r.spot)
      else if (r.kind !== 'bump' && r.kind !== 'locked' && r.kind !== 'foe') visit()
      if (lever) {
        put(s)
        start.save.flags[lever.flag] = !start.save.flags[lever.flag]
        visit()
      }
      for (const p of powers) {
        put(s)
        start.save.face = face
        const done = power(start, p)
        if (done && !done.stuck) visit()
      }
    }
  }
  return reached
}
const withFlags = (...keys) => {
  const s = fresh()
  for (const k of keys) s.flags[k] = true
  return s
}

test('every map is square, and every door leads somewhere that exists', () => {
  for (const [id, m] of Object.entries(maps)) {
    const widths = new Set(m.rows.map((r) => r.length))
    assert.equal(widths.size, 1, id + ' rows: ' + m.rows.map((r) => r.length))
    const room = load(fresh(), id)
    const ways = [...Object.values(m.edges ?? {}), ...room.things.filter((t) => t.type === 'warp')]
    for (const w of ways) if (w.to !== 'end') assert.ok(maps[w.to]?.spots[w.spot], `${id} -> ${w.to}:${w.spot}`)
    for (const [name, [x, y]] of Object.entries(m.spots)) assert.ok(free(room, x, y), `${id}:${name} is blocked by ${tile(room, x, y)}`)
  }
})
test('everything placed in the world has something behind it', () => {
  const ids = new Set()
  for (const id of Object.keys(maps))
    for (const t of load(fresh(), id).things) {
      if (t.type === 'npc') assert.ok(talk[t.id] && listen[t.id] && names[t.id], t.id)
      if (t.type === 'echo') assert.ok(listen[t.id], t.id)
      if (t.type === 'trigger') assert.ok(scenes[t.id], t.id)
      if (t.type === 'foe') assert.ok(foes[t.kind], t.kind)
      if (t.item) assert.ok(items[t.item] || gear[t.item] || embers[t.item], t.item)
      if (t.type === 'chest' || t.type === 'pot') {
        assert.ok(!ids.has(t.id), 'two of ' + t.id)
        ids.add(t.id)
      }
    }
})
const route = [
  ['shore', 'start', [], [], ['town:south'], ['shore-sail', 'shore-broth', 'herb-shore']],
  ['town', 'south', ['io'], [], ['shore:north', 'road:west', 'chapel:door', 'hospice:door', 'store:door', 'inn:door', 'wenna:door', 'brothers:door'], ['odile', 'wenna', 'pim', 'tobb', 'keypot', 'town-penny', 'herb-town', 'lamp-town']],
  ['road', 'west', ['key'], [], ['mouth:south', 'town:east'], ['edda', 'ram', 'herb-road', 'road-tonic', 'road-candle', 'lamp-road']],
  ['mouth', 'south', ['key'], ['bear'], ['pillars:south'], ['mouth-mail', 'lamp-mouth', 'pot-m', 'pot-m2']],
  ['sluice', 'south', [], ['bear'], ['cell:south'], ['sluice-hymnal', 'ring', 'lever']],
  ['cell', 'south', ['cal', 'drained'], ['still'], ['breath:south'], ['lamp-cell']],
  ['breath', 'south', ['cal'], ['still'], ['garden:south'], ['rime', 'breath-order']],
  ['garden', 'south', ['cal', 'matron', 'shrine'], ['tend', 'still'], ['mouth:east', 'stairwell:south'], ['shrine', 'garden-clock', 'bars']],
  ['stairwell', 'south', ['cal', 'shrine'], ['bear', 'still', 'tend'], ['bell:south'], ['lamp-stair', 'stair-mail', 'jarpot']],
  ['bell', 'south', ['cal', 'shrine'], ['still'], [], ['see-hermit']],
]
for (const [id, spot, flags, powers, exits, things] of route)
  test('a way through: ' + maps[id].name, () => {
    const got = explore(withFlags(...flags), id, spot, { powers })
    for (const e of exits) assert.ok(got.warps.has(e), `${id} never reaches ${e}; got ${[...got.warps]}`)
    for (const t of things) assert.ok(got.things.has(t), `${id} never reaches ${t}`)
  })
test('a way through: Hall of Pillars, one stone at a time', () => {
  // Two loose stones make too many arrangements to search together, and neither is in the other's way.
  for (const n of [0, 1]) {
    const prep = (room) => {
      const plate = room.things.filter((t) => t.type === 'plate')[n]
      const block = room.things.filter((t) => t.type === 'block')[n]
      room.things = room.things.filter((t) => t !== plate && t !== block)
    }
    const got = explore(fresh(), 'pillars', 'south', { prep })
    assert.ok(got.warps.has('sluice:south') && got.things.has('pillars-toll'))
  }
})
test('the powers are needed, not decorative', () => {
  assert.ok(!explore(withFlags('cal'), 'breath', 'south').warps.has('garden:south'))
  assert.ok(!explore(withFlags('cal', 'matron', 'shrine'), 'garden', 'south').warps.has('stairwell:south'))
  assert.ok(!explore(withFlags('cal', 'shrine'), 'stairwell', 'south', { powers: ['still', 'tend'] }).warps.has('bell:south'), 'needs Bear')
  assert.ok(!explore(withFlags(), 'road', 'west').things.has('road-bronze'))
  assert.ok(explore(withFlags('shrine'), 'road', 'west', { powers: ['tend'] }).things.has('road-bronze'))
  assert.ok(!explore(withFlags(), 'road', 'west').warps.has('mouth:south'), 'the cistern is locked')
})
test('interiors can be walked and left', () => {
  for (const id of ['chapel', 'hospice', 'store', 'inn', 'wenna', 'brothers']) assert.ok([...explore(fresh(), id, 'door').warps].some((w) => w.startsWith('town')), id)
})

// Read a scene straight through, answering each question with `pick`.
function read(scene, f, save, { pick = 0, won = 'won' } = {}) {
  const said = []
  const g = scene(f)
  let r = g.next()
  for (let i = 0; !r.done; i++) {
    assert.ok(i < 200)
    const v = r.value
    let back
    if (v.do === 'say') v.lines.forEach((l) => said.push(l)), assert.ok(v.who in names, v.who)
    if (v.do === 'say') for (const l of v.lines) assert.ok(l.length < 260, 'too long for the box: ' + l)
    if (v.do === 'ask') back = Math.min(pick, v.options.length - 1)
    if (v.do === 'give') give(save, v.item, v.n)
    if (v.do === 'join') join(save, v.id)
    if (v.do === 'fight') back = won
    if (v.do === 'pay') back = save.coins >= v.n
    r = g.next(back)
  }
  return said
}
for (const pick of [0, 1])
  test('the story reads from the beach to the bell, answering ' + (pick ? 'second' : 'first'), () => {
    const save = fresh(),
      f = save.flags
    const go = (scene) => (goal(f), errands(f), read(scene, f, save, { pick }))
    go(talk.dov)
    assert.equal(save.embers.cinder, 'ash')
    go(talk.odile)
    go(scenes.keypot)
    assert.ok(!f.key, 'the key cannot be stumbled on')
    go(talk.io)
    assert.deepEqual(save.party, ['ash', 'io'])
    go(listen.odile)
    go(scenes.keypot)
    assert.ok(f.key)
    go(listen.wenna)
    f['got-ring'] = true
    go(talk.wenna)
    assert.ok(save.embers.dew)
    go(scenes['see-cal'])
    assert.equal(save.party.length, 3)
    go(scenes.shrine)
    assert.equal(fighter(save, 'ash').slots, 3)
    go(scenes['see-hermit'])
    assert.ok(f.bell && f.stair)
    for (const id of Object.keys(talk)) go(talk[id]), go(listen[id])
    assert.match(goal(f)[0], /stair is open/)
  })
test('losing or leaving a boss changes nothing', () => {
  const save = fresh()
  read(scenes['see-hermit'], save.flags, save, { won: 'left' })
  read(scenes.shrine, save.flags, save, { won: 'left' })
  read(talk.ram, save.flags, save, { won: 'left' })
  assert.deepEqual(save.flags, {})
})
test('gear changes what a person is worth, and comes off again', () => {
  const save = fresh()
  const was = fighter(save, 'ash')
  give(save, 'bronze')
  assert.ok(wear(save, 'ash', 'hand', 'bronze'))
  assert.ok(fighter(save, 'ash').max > was.max && fighter(save, 'ash').attack > was.attack)
  assert.equal(save.trunk.worn, 1)
  assert.ok(!wear(save, 'ash', 'hand', null), 'nobody goes in empty-handed')
  assert.ok(wear(save, 'ash', 'hand', 'worn'))
  assert.equal(fighter(save, 'ash').max, was.max)
  give(save, 'hymnal')
  assert.ok(!wear(save, 'ash', 'hand', 'hymnal'), 'that is Io’s')
})
test('coins, items and rest', () => {
  const save = fresh()
  save.coins = 100
  assert.ok(buy(save, 'sail') && !buy(save, 'quilt'))
  assert.ok(sell(save, 'sail') && !sell(save, 'sail'))
  assert.ok(!use(save, 'broth'), 'no broth when nobody is hurt')
  save.hp.ash = 100
  assert.ok(use(save, 'broth') && save.hp.ash > 700 && !save.bag.broth)
  save.beaten['x'] = true
  rest(save)
  assert.equal(save.hp.ash, fighter(save, 'ash').max)
  assert.deepEqual(save.beaten, {})
})
test('a save survives being written, read and damaged', () => {
  const save = fresh()
  join(save, 'io')
  give(save, 'dew')
  give(save, 'sail', 2)
  wear(save, 'io', 'coat', 'sail')
  save.xp.ash = 900
  save.vows.ash[0] = 1
  Object.assign(save.flags, { io: true, drained: true })
  const back = restore(JSON.stringify(save), maps)
  assert.deepEqual(back, JSON.parse(JSON.stringify(save)))
  assert.equal(restore('nonsense'), null)
  assert.equal(restore('{"v":2}'), null)
  const odd = restore(JSON.stringify({ v: 1, map: 'nowhere', at: ['a'], party: ['cal', 'zed'], xp: { ash: -5 }, worn: { ash: { hand: 'hymnal', coat: 'constructor' } }, bag: { broth: -2, zed: 4 }, coins: 'lots', flags: { a: 'x' }, embers: { dew: 'zed' } }), maps)
  assert.equal(odd.map, 'shore')
  assert.deepEqual(odd.party, ['ash'])
  assert.equal(odd.worn.ash.hand, 'worn')
  assert.equal(odd.worn.ash.coat, null)
  assert.deepEqual(odd.bag, {})
})
test('every fight pays, and every vow does something', () => {
  for (const kind of Object.keys(foes)) {
    const save = fresh()
    const s = battle(save, kind)
    const won = spoils(save, kind, s.team, 0)
    assert.ok(won.coins > 0 && won.gains[0].after > 0 && prize(kind) > 0)
  }
  for (const id of Object.keys(vows))
    vows[id].forEach((pair, n) => pair.forEach((_, pick) => {
      const save = fresh()
      save.xp[id] = 5000
      const was = JSON.stringify(fighter(save, id))
      save.vows[id][n] = pick
      assert.notEqual(JSON.stringify(fighter(save, id)), was)
    }))
})

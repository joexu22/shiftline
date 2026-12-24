// How a place behaves: walking, pushing, freezing, growing, draining. No DOM and no clock,
// so tests can search every room for a way through.
import { maps } from './maps.js'

export const dirs = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }
export const FROZEN = 2
const solidTiles = new Set([...'#~^TbrFtXR _hW'])
const at = (x, y) => x + ',' + y

export function load(save, id) {
  const m = maps[id]
  const w = Math.max(...m.rows.map((r) => r.length))
  const grid = m.rows.map((r) => [...r.padEnd(w, m.fill ?? '#')])
  const things = []
  const add = (def, x, y) => {
    const t = { solid: true, ...kinds[def.type], ...def, x, y }
    t.id ??= def.type + '_' + x + '_' + y
    t.home = [x, y]
    if (t.type === 'foe') t.uid = id + ':' + x + ':' + y
    things.push(t)
  }
  for (const [i, h] of (m.houses ?? []).entries()) {
    const [x, y, bw, bh] = h.box
    for (let v = y; v < y + bh; v++) for (let u = x; u < x + bw; u++) grid[v][u] = 'X'
    add({ type: 'house', id: 'house' + i, ...h }, x, y)
    if (h.door != null) {
      grid[y + bh - 1][x + h.door] = 'D'
      add({ type: 'warp', to: h.to, spot: h.spot, door: true, lock: h.lock }, x + h.door, y + bh - 1)
    }
  }
  for (let y = 0; y < grid.length; y++)
    for (let x = 0; x < w; x++) {
      const def = m.key?.[grid[y][x]]
      if (!def) continue
      grid[y][x] = def.on ?? m.base ?? '.'
      add(def, x, y)
    }
  for (const def of m.things ?? []) for (const [x, y] of Array.isArray(def.at[0]) ? def.at : [def.at]) add(def, x, y)
  const room = { id, map: m, w, h: grid.length, grid, things, frozen: [], save, vines: {}, moves: 0 }
  // A sprout owns the climbable wall straight above it.
  for (const s of things.filter((t) => t.type === 'sprout'))
    for (let y = s.y - 1; y >= 0 && grid[y][s.x] === 'h'; y--) room.vines[at(s.x, y)] = s.flag
  return room
}
// Defaults per kind of thing.
const kinds = {
  warp: { solid: false },
  plate: { solid: false },
  spot: { solid: false },
  trigger: { solid: false },
  herb: { solid: true },
  spout: { solid: false },
  house: { solid: false },
  decor: { solid: true },
  glow: { solid: false },
}
export const present = (room, t) => {
  const f = room.save.flags
  if (t.gone) return false
  if (t.if && ![].concat(t.if).every((k) => f[k])) return false
  if (t.unless && [].concat(t.unless).some((k) => f[k])) return false
  if (t.type === 'foe' && (room.save.beaten[t.uid] || (t.once && f[t.once]))) return false
  if (t.type === 'gate' && f[t.flag]) return false
  if ((t.type === 'herb' || t.type === 'ember') && f[t.id]) return false
  return true
}
export const thingsAt = (room, x, y) => room.things.filter((t) => t.x === x && t.y === y && present(room, t))
export function tile(room, x, y) {
  const ch = room.grid[y]?.[x]
  if (ch == null) return null
  const f = room.save.flags
  if (ch === 'h') return f[room.vines[at(x, y)]] ? 'H' : 'h'
  if (ch === 'w') return f.drained ? 'd' : '~'
  if (ch === 'l') return f.drained ? 'R' : 'l'
  return ch
}
const low = (ch) => ch === 'd'
const spoutAt = (room, x, y) => room.things.find((t) => t.type === 'spout' && t.x === x && t.y === y)
export const isFrozen = (room, t) => (t.keep && room.save.flags[t.keep]) || room.frozen.includes(t.id)
// Whether a body could stand here at all, whoever it is.
export function free(room, x, y, from = null) {
  const ch = tile(room, x, y)
  if (ch == null || ch === 'v') return false
  const spout = spoutAt(room, x, y)
  if (spout) {
    if (!isFrozen(room, spout)) return false
  } else if (solidTiles.has(ch)) return false
  // Drained floors are a storey down. Only stairs join the two.
  if (from) {
    const a = tile(room, ...from)
    if (low(a) !== low(ch) && a !== 's' && ch !== 's') return false
  }
  return !thingsAt(room, x, y).some((t) => t.solid && !(t.type === 'sprout' && room.save.flags[t.flag]))
}
export const hero = (save, x, y, face) => Object.assign(save, { at: [x, y], face })
// One step. Says what happened, so the picture can follow.
export function step(room, face) {
  const { save } = room
  const [dx, dy] = dirs[face],
    [x, y] = save.at
  save.face = face
  const u = x + dx,
    v = y + dy
  if (v < 0 || u < 0 || v >= room.h || u >= room.w) {
    const e = room.map.edges?.[face]
    return e ? { kind: 'warp', to: e.to, spot: e.spot } : { kind: 'bump' }
  }
  const here = thingsAt(room, u, v)
  const foe = here.find((t) => t.type === 'foe')
  if (foe) return { kind: 'foe', thing: foe }
  const door = here.find((t) => t.type === 'warp')
  if (door) {
    if (door.lock && !save.flags[door.lock]) return { kind: 'locked', thing: door }
    return { kind: 'warp', to: door.to, spot: door.spot, thing: door, x: u, y: v }
  }
  const block = here.find((t) => t.type === 'block')
  if (block) {
    const moved = shove(room, block, dx, dy)
    if (!moved) return { kind: 'bump', heavy: true }
    save.at = [u, v]
    room.moves++
    return { kind: 'push', thing: block, ...moved, opened: settle(room) }
  }
  if (tile(room, u, v) === 'v') {
    if (face !== 'down' || !free(room, u, v + 1)) return { kind: 'bump' }
    save.at = [u, v + 1]
    room.moves++
    return { kind: 'ledge', opened: settle(room) }
  }
  if (!free(room, u, v, [x, y])) return { kind: 'bump', thing: here[0] }
  save.at = [u, v]
  room.moves++
  const hop = [tile(room, u, v), tile(room, x, y)].some((c) => c === 'o' || c === 'l') || spoutAt(room, u, v) || spoutAt(room, x, y)
  return { kind: 'move', hop: !!hop, thing: here[0], opened: settle(room) }
}
// Where a stone goes when it is leaned on. Water and pits swallow it and become a step.
function shove(room, block, dx, dy) {
  const u = block.x + dx,
    v = block.y + dy
  const ch = tile(room, u, v)
  if (ch == null || spoutAt(room, u, v) || spoutAt(room, block.x, block.y)) return null
  if (thingsAt(room, u, v).some((t) => t.solid || t.type === 'warp')) return null
  if (ch === 'v') {
    if (dy !== 1 || !free(room, u, v + 1)) return null
    block.x = u
    block.y = v + 1
    return { fell: true }
  }
  if (ch === '~' || ch === '^') {
    block.gone = true
    block.x = u
    block.y = v
    room.grid[v][u] = 'o'
    return { sank: true }
  }
  if (!free(room, u, v, [block.x, block.y])) return null
  block.x = u
  block.y = v
  return {}
}
// Stone plates want stones. Once every plate for a gate is down, it stays open for good.
function settle(room) {
  const opened = []
  for (const g of room.things.filter((t) => t.type === 'gate' && t.plates && !room.save.flags[t.flag])) {
    const all = room.things.filter((t) => t.type === 'plate' && t.gate === g.flag)
    if (all.length && all.every((p) => pressed(room, p))) {
      room.save.flags[g.flag] = true
      opened.push(g)
    }
  }
  return opened
}
export const pressed = (room, p) =>
  !!room.save.flags[p.gate] || room.things.some((t) => t.type === 'block' && !t.gone && t.x === p.x && t.y === p.y)
export function ahead(room, reach = 1) {
  const [dx, dy] = dirs[room.save.face],
    [x, y] = room.save.at
  return [x + dx * reach, y + dy * reach]
}
// The ways of touching the world. Each returns what it did, or null when there was nothing to do.
export function power(room, name) {
  const { save } = room
  const [dx, dy] = dirs[save.face]
  const [x, y] = save.at
  if (name === 'bear') {
    const [u, v] = ahead(room)
    const block = thingsAt(room, u, v).find((t) => t.type === 'block')
    if (!block) return null
    if (!free(room, x - dx, y - dy, [x, y]) || spoutAt(room, x, y) || tile(room, x, y) === 'v') return { stuck: true }
    save.at = [x - dx, y - dy]
    block.x = x
    block.y = y
    room.moves++
    return { thing: block, opened: settle(room) }
  }
  if (name === 'still') {
    for (let i = 1; i <= 3; i++) {
      const [u, v] = ahead(room, i)
      const spout = spoutAt(room, u, v)
      if (spout && !isFrozen(room, spout)) {
        room.frozen.push(spout.id)
        // The oldest thaws first, but never the one being stood on.
        let thawed = null
        if (room.frozen.length > FROZEN) {
          const under = spoutAt(room, x, y)?.id
          thawed = room.frozen.find((k) => k !== under)
          room.frozen = room.frozen.filter((k) => k !== thawed)
        }
        return { thing: spout, thawed }
      }
      const foe = thingsAt(room, u, v).find((t) => t.type === 'foe')
      if (foe) return { thing: foe, held: true }
      const ch = tile(room, u, v)
      if (ch == null || ch === '#' || thingsAt(room, u, v).some((t) => t.type === 'gate' || t.type === 'block')) return null
    }
    return null
  }
  if (name === 'tend') {
    const [u, v] = ahead(room)
    const s = thingsAt(room, u, v).find((t) => t.type === 'sprout')
    if (!s || save.flags[s.flag]) return null
    save.flags[s.flag] = true
    return { thing: s }
  }
  if (name === 'listen') {
    const [u, v] = ahead(room)
    // Counters are for talking over.
    const over = tile(room, u, v) === 't' ? ahead(room, 2) : [u, v]
    const t = thingsAt(room, ...over).find((q) => q.type === 'npc' || q.type === 'echo')
    return t ? { thing: t } : null
  }
  return null
}
export function facing(room) {
  const [u, v] = ahead(room)
  const near = thingsAt(room, u, v).find((t) => !['house', 'glow', 'trigger', 'plate', 'spot', 'warp'].includes(t.type))
  if (near) return near
  if (tile(room, u, v) !== 't') return null
  const [a, b] = ahead(room, 2)
  return thingsAt(room, a, b).find((t) => t.type === 'npc') ?? null
}

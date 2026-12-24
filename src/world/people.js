// Small people and creatures for walking about. Each is a few rows of letters and a palette,
// baked once into a bitmap. Feet stand on the bottom row.
import { cast } from '../campaign.js'

const heads = {
  down: `
................
.....oooooo.....
....ohhhhhho....
...ohhiihhhho...
...ohhhhhhhho...
...ohHhhhhHho...
...ohssssssho...
...oHsesseSHo...
...oHsesseSHo...
....osSssSso....
.....osmmso.....`,
  up: `
................
.....oooooo.....
....ohhhhhho....
...ohhiihhhho...
...ohhhhhhhho...
...ohhhhhhhho...
...ohhhhhhhho...
...oHhhhhhhHo...
...oHHhhhhHHo...
....oHHHHHHo....
.....oHHHHo.....`,
  right: `
................
.....oooooo.....
....ohhhhhho....
...ohhhiihhho...
...ohhhhhhhho...
...ohhhhhhsso...
...oHhhhsssso...
...oHHhssesso...
...oHHhssesso...
....oHHsssSo....
.....oosmso.....`,
}
const bodies = {
  down: `
....oocaacoo....
...occcaaccco...
..osccccccccso..
..osCccccccCso..
...ooCccccCoo...
....occccc co...`,
  up: `
....oocccc oo...
...occcccccco...
..osccccccccso..
..osCccccccCso..
...ooCccccCoo...
....occccc co...`,
  right: `
.....occaao.....
.....occcco.....
.....ocsCco.....
.....ocsCco.....
.....oCccCo.....
.....occcco.....`,
}
const legs = {
  down: [
    `
....olloollo....
....obboobbo....
.....oo..oo.....`,
    `
....olloollo....
....obboolloo...
.....oo.obbo....`,
    `
....olloollo....
...oolloobbo....
....obbo.oo.....`,
  ],
  right: [
    `
.....ollllo.....
.....obbbbo.....
......oooo......`,
    `
....olloollo....
...obbo.obbo....
....oo...oo.....`,
    `
.....ollllo.....
.....obbbo......
......ooo.......`,
  ],
}
legs.up = legs.down
const robe = {
  down: [`
...occccccccco..
...oCcCccCcCCo..
....oooooooo....`],
  right: [`
....occcccco....
....oCcCccCo....
.....oooooo.....`],
}
robe.up = robe.down
const rows = (s) => s.replaceAll(' ', 'c').split('\n').slice(1)

const person = (hair, hairDark, cloth, clothDark, accent, extra = {}) => ({ hair, hairDark, cloth, clothDark, accent, ...extra })
const dim = (hex, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')
const hero = (id, extra) => person(cast[id].hair, cast[id].shadow, cast[id].cloth, dim(cast[id].cloth, 0.7), cast[id].color, extra)
export const looks = {
  ash: hero('ash', { tool: 'shield' }),
  io: hero('io', { style: 'bun', robe: true }),
  cal: hero('cal', { tool: 'sword' }),
  vex: hero('vex', { tool: 'letter' }),
  nia: hero('nia', { style: 'long', robe: true }),
  rue: hero('rue', { style: 'bun', robe: true }),
  len: hero('len', { tool: 'rapier' }),
  dov: person('#e8e4da', '#a9a396', '#3f6f86', '#2c5064', '#e0c890', { style: 'beard' }),
  odile: person('#b9b4c6', '#7d7690', '#4a3f74', '#342c56', '#ffcf65', { style: 'bun', robe: true }),
  wenna: person('#d9d3cc', '#9a928c', '#6b8f7a', '#4c6a59', '#f4ecd6', { style: 'long', robe: true }),
  pim: person('#c96f3a', '#8d4a27', '#7a8c3f', '#58662b', '#f4ecd6'),
  perrin: person('#5a4a42', '#3a2f2a', '#a35a48', '#763e32', '#f4ecd6', { style: 'beard' }),
  tobb: person('#f0c25a', '#b98a34', '#c74934', '#8f3022', '#7ecbff', { small: true }),
  quill: person('#3a2f3c', '#251d28', '#e8e0cc', '#b8ae96', '#8b2034', { robe: true, style: 'bald' }),
  hask: person('#8a5a3a', '#5e3b26', '#8f6a3a', '#664a27', '#f4ecd6', { style: 'beard' }),
  bram: person('#6b3f2a', '#48291b', '#f4ecd6', '#c4b99a', '#c74934', { style: 'hat' }),
  edda: person('#e0b060', '#a67d3c', '#5a7fa0', '#3f5b75', '#f4ecd6', { style: 'long' }),
}
function paint(c, art, y, colors, flip) {
  rows(art).forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const k = colors[row[flip ? row.length - 1 - i : i]]
      if (k) {
        c.fillStyle = k
        c.fillRect(i, y + j, 1, 1)
      }
    }
  })
}
const px = (c, k, ...boxes) => {
  c.fillStyle = k
  for (const [x, y, w = 1, h = 1] of boxes) c.fillRect(x, y, w, h)
}
const sheet = new Map()
const bitmap = (w, h, make) => {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  make(el.getContext('2d'))
  return el
}
// frame: 0 standing, 1 and 2 stepping.
export function figure(id, face, frame = 0) {
  const name = id + face + frame
  if (sheet.has(name)) return sheet.get(name)
  const p = looks[id] ?? looks.ash
  const side = face === 'left' ? 'right' : face,
    flip = face === 'left'
  const ink = '#1a132e'
  const colors = {
    o: ink, h: p.hair, H: p.hairDark, i: dim(p.hair, 1) === p.hair ? lift(p.hair) : p.hair, s: '#f3c199', S: '#d99a78', e: '#2a2038', m: '#c9826a',
    c: p.cloth, C: p.clothDark, a: p.accent, l: '#3d3558', b: '#5e4234',
  }
  const el = bitmap(16, 22, (c) => {
    const bob = frame ? 1 : 0
    const top = p.small ? 3 : 1
    if (p.style === 'bald') Object.assign(colors, { h: '#f3c199', H: '#d99a78', i: '#ffe0bd' })
    // Legs, then body, then head, so each sits over the last.
    if (p.robe) paint(c, robe[side][0], 18, colors, flip)
    if (!p.robe || frame) paint(c, legs[side][frame], p.robe ? 19 : 18, p.robe ? { ...colors, l: undefined } : colors, flip)
    if (p.robe) paint(c, robe[side][0], 17, colors, flip)
    const put = (x, y, w, h, k) => px(c, k, [flip ? 16 - x - w : x, y, w, h])
    if (p.tool === 'shield' && side === 'right') {
      put(3, 11, 4, 8, ink)
      put(3, 12, 3, 6, p.cloth)
      put(4, 13, 1, 4, p.accent)
    }
    paint(c, bodies[side], (p.small ? 12 : 12) - bob + (p.small ? 1 : 0), colors, flip)
    if (p.tool === 'shield' && side === 'up') {
      put(4, 11, 8, 9, ink)
      put(5, 12, 6, 6, p.cloth)
      put(6, 18, 4, 1, p.cloth)
      put(7, 13, 2, 5, p.accent)
      put(5, 14, 6, 1, p.accent)
    }
    if (p.tool === 'shield' && side === 'down') {
      put(1, 12, 5, 7, ink)
      put(2, 13, 3, 5, p.cloth)
      put(3, 13, 1, 5, p.accent)
    }
    if (p.tool === 'sword') {
      if (side === 'up') {
        for (let i = 0; i < 9; i++) put(4 + i, 19 - i, 2, 1, i < 6 ? '#5e4234' : '#ffbd61')
      } else put(side === 'down' ? 12 : 4, 15, 1, 5, '#a7b9dc')
      put(side === 'down' ? 11 : 4, 14, 2, 1, '#ffbd61')
    }
    paint(c, heads[side], (p.small ? 2 : 1) - bob + (p.small ? 1 : 0), colors, flip)
    const y = top - bob + (p.small ? 0 : 0)
    if (p.style === 'bun') {
      if (side === 'right') px(c, ink, flip ? [11, 1 - bob, 4, 5] : [1, 1 - bob, 4, 5]), put(2, 2 - bob, 2, 3, p.hair)
      else px(c, ink, [6, 0, 4, 3]), px(c, p.hair, [7, 1 - bob + (bob ? 1 : 0), 2, 2])
    }
    if (p.style === 'long') {
      if (side === 'up') px(c, p.hair, [4, 9, 8, 6]), px(c, p.hairDark, [4, 14, 8, 1], [4, 9, 1, 6], [11, 9, 1, 6])
      if (side === 'down') px(c, p.hairDark, [3, 9, 2, 5], [11, 9, 2, 5])
      if (side === 'right') put(3, 9, 4, 6, p.hairDark)
    }
    if (p.style === 'beard') {
      if (side === 'down') px(c, p.hair, [5, 10, 6, 2], [6, 12, 4, 1]), px(c, '#c9826a', [7, 10, 2, 1])
      if (side === 'right') put(8, 10, 4, 3, p.hair)
    }
    if (p.style === 'hat') px(c, ink, [2, 4, 12, 2]), px(c, '#fffaf0', [4, 0, 8, 4]), px(c, '#d8cfb8', [4, 3, 8, 1])
  })
  sheet.set(name, el)
  return el
}
function lift(hex) {
  return '#' + [1, 3, 5].map((i) => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * 1.12 + 12)).toString(16).padStart(2, '0')).join('')
}

// Creatures, drawn live because most of them wobble. (x, y) is the middle of the feet.
export function creature(c, kind, x, y, t, { face = 'down', big = false, held = false } = {}) {
  const ink = '#1a132e'
  const b = (k, ...r) => px(c, k, ...r)
  const bob = held ? 0 : Math.round(Math.sin(t * 5) * 1)
  c.save()
  c.translate(Math.round(x), Math.round(y))
  if (big) c.scale(2, 2)
  if (face === 'left') c.scale(-1, 1)
  if (kind === 'mite' || kind === 'pup') {
    const hot = kind === 'pup'
    const k = Math.floor(t * 8) % 2 && !held ? 1 : 0
    b(ink, [-6, -2 - k, 2, 3 + k], [-2, -2, 2, 3 - k], [2, -2 - k, 2, 3 + k], [5, -2, 2, 3 - k])
    b(ink, [-7, -11 + bob, 14, 9], [-6, -12 + bob, 12, 11])
    b(hot ? '#3a2a44' : '#f7f1e4', [-6, -11 + bob, 12, 8])
    b(hot ? '#ff7a3c' : '#ffffff', [-5, -11 + bob, 8, 3])
    if (hot) b('#ffcf65', [-5, -15 + bob - k, 2, 4], [-1, -17 + bob + k, 2, 6], [3, -14 + bob - k, 2, 3]), b('#ff7a3c', [-6, -13 + bob, 11, 2])
    b(ink, [0, -8 + bob, 2, 3], [4, -8 + bob, 2, 3])
    b(hot ? '#ffcf65' : '#7ecbff', [0, -8 + bob], [4, -8 + bob])
  } else if (kind === 'crab') {
    const k = Math.floor(t * 6) % 2 && !held ? 1 : 0
    b(ink, [-9, -3 + k, 2, 3], [-7, -2, 2, 3], [6, -2, 2, 3], [8, -3 + k, 2, 3])
    b(ink, [-7, -9, 15, 8], [-5, -11, 11, 10])
    b('#d9685a', [-6, -8, 13, 6], [-4, -10, 9, 8])
    b('#f4e9da', [-4, -10, 9, 3], [-6, -8, 3, 2])
    b('#ffffff', [-3, -10, 4, 1])
    const up = held ? 0 : bob
    b(ink, [-12, -10 + up, 5, 6], [8, -10 - up, 5, 6])
    b('#e8806c', [-11, -9 + up, 3, 4], [9, -9 - up, 3, 4])
    b(ink, [-11, -10 + up, 1, 3], [11, -10 - up, 1, 3])
    b(ink, [-3, -14, 2, 5], [3, -14, 2, 5])
    b('#ffe9a8', [-3, -14, 2, 2], [3, -14, 2, 2])
    b(ink, [-2, -13], [3, -13])
  } else if (kind === 'thief') {
    b(ink, [-5, -14 + bob, 10, 14 - bob], [-6, -10 + bob, 12, 9 - bob])
    b('#7a3f64', [-4, -13 + bob, 8, 12 - bob], [-5, -8 + bob, 10, 6])
    b('#a2587f', [-4, -13 + bob, 3, 11 - bob])
    b(ink, [-3, -11 + bob, 6, 4])
    b('#ffe9a8', [-2, -10 + bob, 1, 2], [1, -10 + bob, 1, 2])
    b(ink, [6, -13 - bob, 1, 6], [4, -9 - bob, 6, 7])
    b('#7ecbff', [5, -8 - bob, 4, 5])
    b('#f4fff8', [6, -7 - bob, 2, 3])
  } else if (kind === 'jelly') {
    const s = held ? 0 : Math.round(Math.sin(t * 3))
    c.globalAlpha = 0.94
    b(ink, [-8 - s, -9 + s, 16 + 2 * s, 9 - s], [-6, -13 + s, 12, 12 - s], [-3, -14 + s, 6, 2])
    b('#3f8f93', [-7 - s, -8 + s, 14 + 2 * s, 7 - s], [-5, -12 + s, 10, 10 - s])
    b('#6fc6b8', [-5, -12 + s, 8, 4], [-7 - s, -8 + s, 3, 4])
    b('#d6f7e6', [-4, -11 + s, 3, 2])
    b('#2a5f6a', [2, -5, 3, 2], [-4, -3, 2, 1])
    b(ink, [-2, -7 + s, 2, 3], [3, -7 + s, 2, 3])
  } else if (kind === 'snail') {
    const k = held ? 0 : bob
    b(ink, [-10 + k, -4, 19, 5], [6 + k, -11, 2, 8], [9 + k, -10, 2, 7])
    b('#9fb8c4', [-9 + k, -3, 17, 3], [6 + k, -5, 4, 4])
    b(ink, [-8, -14, 13, 12], [-6, -16, 9, 15])
    b('#3b5f8a', [-7, -13, 11, 10], [-5, -15, 7, 13])
    b('#6d95b8', [-5, -13, 7, 8])
    b('#3b5f8a', [-3, -11, 4, 5])
    b('#a9cbdc', [-2, -10, 2, 2])
    b('#fff7e4', [-3, -17, 6, 4])
    b('#d23c3c', [-1, -16, 2, 2])
  } else if (kind === 'husk') {
    b(ink, [-5, -4, 4, 5], [1, -4, 4, 5], [-7, -13 + bob, 14, 10], [-5, -20 + bob, 10, 9])
    b('#7f9a94', [-6, -12 + bob, 12, 8])
    b('#a9c0b4', [-6, -12 + bob, 5, 7], [-4, -19 + bob, 8, 7])
    b(ink, [-4, -16 + bob, 8, 3])
    b('#7ecbff', [-2, -15 + bob, 2, 1], [2, -15 + bob, 2, 1])
    b('#4f7a4a', [3, -12 + bob, 2, 6], [-6, -8 + bob, 2, 4])
    b(ink, [8, -22 + bob, 2, 23 - bob])
    b('#c89a5a', [8, -16 + bob, 1, 16 - bob])
    b('#dfe7f2', [7, -24 + bob, 4, 6])
  } else if (kind === 'ram' || kind === 'sheep') {
    const old = kind === 'ram'
    const w = old ? 1 : 0
    b(ink, [-6, -4, 3, 5], [3, -4, 3, 5], [-9 - w, -13 - w + bob, 17 + 2 * w, 11 + w], [-7, -15 - w + bob, 13, 14])
    b(old ? '#b8ada0' : '#f4ecdf', [-8 - w, -12 - w + bob, 15 + 2 * w, 9 + w], [-6, -14 - w + bob, 11, 12])
    b(old ? '#d8cfc4' : '#ffffff', [-6, -13 - w + bob, 7, 4])
    b(ink, [4, -13 + bob, 8, 8])
    b(old ? '#4a3c44' : '#5e4a52', [5, -12 + bob, 6, 6])
    b('#ffe9a8', [8, -10 + bob, 1, 2])
    if (old) {
      b(ink, [1, -17 + bob, 8, 7], [0, -15 + bob, 3, 7])
      b('#e8c98a', [2, -16 + bob, 6, 2], [1, -14 + bob, 2, 5], [3, -11 + bob, 3, 1])
    }
  } else if (kind === 'gull') {
    b(ink, [-1, -2, 1, 2], [1, -2, 1, 2], [-5, -7 + bob, 9, 5], [2, -10 + bob, 5, 5])
    b('#ffffff', [-4, -6 + bob, 7, 3], [3, -9 + bob, 3, 3])
    b('#9aa3b8', [-5, -6 + bob, 5, 2])
    b('#ffb347', [6, -8 + bob, 2, 1])
    b(ink, [4, -8 + bob])
  }
  c.restore()
}

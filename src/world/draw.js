// The look of the world: ground, cliffs, water, houses, props and light.
// The still parts are baked once per room. Everything that moves is drawn over them.
import { figure, creature } from './people.js'
import { tile, present, isFrozen, pressed } from './room.js'

export const T = 16
const ink = '#1a132e'
const hash = (x, y, k = 0) => {
  let n = Math.imul(x + 101, 374761393) ^ Math.imul(y + 57, 668265263) ^ Math.imul(k + 7, 2246822519)
  n = Math.imul(n ^ (n >>> 13), 1274126177)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296
}
let c
const b = (k, x, y, w = 1, h = 1) => {
  c.fillStyle = k
  c.fillRect(x, y, w, h)
}
const themes = {
  shore: {
    ground: ['#d8b98c', '#cba97b', '#e6cba2'], path: ['#eadcc0', '#d9c7a4', '#f6ecd6'], tuft: '#8f9a5a',
    top: ['#6a7350', '#5b6446', '#7f8860'], face: ['#a5806a', '#86634f', '#c49d82', '#5f4540'], water: ['#3f7f99', '#35708a', '#6fb0bd', '#e9f4ea'],
    sky: '#ffe6cf', glow: 0.06,
  },
  town: {
    ground: ['#72986a', '#648a5e', '#86aa78'], path: ['#d8c4a0', '#c4ae8a', '#ead9b8'], tuft: '#a9c47c',
    top: ['#59663f', '#4d5937', '#6b7849'], face: ['#957667', '#78594e', '#b39282', '#523c3c'], water: ['#3f7f99', '#35708a', '#6fb0bd', '#e9f4ea'],
    sky: '#d6c0d8', glow: 0.42,
  },
  field: {
    ground: ['#8aa85e', '#7b9a54', '#9dba6e'], path: ['#cdb488', '#b99f74', '#dfc99e'], tuft: '#b9bd72',
    top: ['#647340', '#566537', '#77864d'], face: ['#9c7a66', '#7d5c4d', '#ba9681', '#553d3a'], water: ['#3f7f99', '#35708a', '#6fb0bd', '#e9f4ea'],
    sky: '#ffe2c4', glow: 0.1,
  },
  cistern: {
    ground: ['#5e6478', '#545a6e', '#6d7488'], path: ['#737a8c', '#666d80', '#868ea0'], tuft: '#6d8a78', brick: true,
    top: ['#1c1a2e', '#191729', '#232038'], face: ['#4d4f68', '#3b3c54', '#656984', '#2a2940'], water: ['#1f5064', '#1a4557', '#3c8290', '#a9dcd8'],
    sky: '#7a88b4', glow: 0.8,
  },
  garden: {
    ground: ['#4f6a58', '#46604f', '#5d7a66'], path: ['#737a8c', '#666d80', '#868ea0'], tuft: '#86b07c', brick: false,
    top: ['#1c1a2e', '#191729', '#232038'], face: ['#4d5a62', '#3a454f', '#66767c', '#29303c'], water: ['#1f5064', '#1a4557', '#3c8290', '#a9dcd8'],
    sky: '#8a9cb4', glow: 0.9,
  },
  inside: {
    ground: ['#a87850', '#996c47', '#b98960'], path: ['#b8543f', '#a34736', '#cc6a50'], tuft: '#b98960', wood: true,
    top: ['#2a2036', '#261d32', '#302640'], face: ['#d8c4a0', '#c2ab86', '#e9d9ba', '#7a5a48'], water: ['#1f5064', '#1a4557', '#3c8290', '#a9dcd8'],
    sky: '#e8c4a8', glow: 0.7,
  },
}
export const skyOf = (room) => {
  const t = themes[room.map.theme]
  // After the bell the light over the town changes sides.
  if (room.save.flags.bell && (room.map.theme === 'town' || room.map.theme === 'field' || room.map.theme === 'shore')) return { sky: '#fff1d8', glow: 0.15 }
  return t
}

const wallish = (ch) => ch === '#' || ch === 'h' || ch === 'H' || ch === ' ' || ch === '_' || ch == null
const wet = (ch) => ch === '~' || ch === 'w' || ch === 'o' || ch === 'l'
function groundTile(p, x, y, alt = false) {
  const [base, dark, light] = alt ? p.path : p.ground
  const X = x * T,
    Y = y * T
  b(base, X, Y, T, T)
  if (p.wood && !alt) {
    for (let j = 0; j < 4; j++) {
      b(dark, X, Y + j * 4 + 3, T, 1)
      b(dark, X + Math.floor(hash(x, y * 4 + j) * 15), Y + j * 4, 1, 3)
      if (hash(x, y * 4 + j, 3) > 0.6) b(light, X + Math.floor(hash(x, y + j, 5) * 10), Y + j * 4 + 1, 4, 1)
    }
    return
  }
  if (p.brick || (alt && p === themes.garden)) {
    // Flagstones, laid in courses, with the odd one cracked.
    for (let j = 0; j < 2; j++) {
      const o = (y * 2 + j) % 2 ? 8 : 0
      b(dark, X, Y + j * 8 + 7, T, 1)
      b(dark, X + ((o + 15) % 16), Y + j * 8, 1, 8)
      b(light, X, Y + j * 8, T, 1)
      const k = hash(x, y * 2 + j)
      if (k > 0.8) b(dark, X + 3, Y + j * 8 + 3, 3, 1), b(dark, X + 5, Y + j * 8 + 4, 3, 1)
      if (k < 0.16) b(light, X + 2, Y + j * 8 + 2, 5, 3)
      if (k > 0.55 && k < 0.62) b(p.tuft, X + 9, Y + j * 8 + 6, 4, 2)
    }
    return
  }
  for (let i = 0; i < 7; i++) {
    const u = Math.floor(hash(x, y, i) * 15),
      v = Math.floor(hash(x, y, i + 20) * 15)
    b(i % 3 ? dark : light, X + u, Y + v, i % 2 ? 2 : 1, 1)
  }
  if (alt) {
    if (hash(x, y, 9) > 0.6) b(dark, X + 4, Y + 6, 4, 2), b(light, X + 4, Y + 5, 4, 1)
    if (hash(x, y, 8) > 0.7) b(dark, X + 10, Y + 11, 3, 2), b(light, X + 10, Y + 10, 3, 1)
  }
}
const isPath = (ch) => ch === ':'
export function bake(room) {
  const el = document.createElement('canvas')
  el.width = room.w * T
  el.height = room.h * T
  c = el.getContext('2d')
  const p = themes[room.map.theme]
  const ch = (x, y) => tile(room, x, y)
  for (let y = 0; y < room.h; y++)
    for (let x = 0; x < room.w; x++) {
      const k = ch(x, y),
        X = x * T,
        Y = y * T
      if (k === '_') {
        b('#0e0b18', X, Y, T, T)
        continue
      }
      if (wallish(k)) {
        wall(p, room, x, y, k)
        continue
      }
      if (wet(k)) {
        b(p.water[0], X, Y, T, T)
        continue
      }
      if (k === '^') {
        b('#0e0b18', X, Y, T, T)
        if (!['^'].includes(ch(x, y - 1))) b(p.face[1], X, Y, T, 5), b(p.face[3], X, Y + 5, T, 2)
        continue
      }
      if (k === 'd' || k === 'R') {
        // The floor under the water, once the water has gone.
        const wetFloor = { ...p, ground: ['#3f4a58', '#37414f', '#4b5866'], tuft: '#5d7a5c' }
        groundTile(wetFloor, x, y)
        if (!'dRs'.includes(ch(x, y - 1) ?? ' ')) b('#262b3a', X, Y, T, 6), b('#4d5668', X, Y, T, 1)
        if (hash(x, y, 4) > 0.75) b('#5d8a92', X + 3, Y + 8, 8, 3), b('#8fc0c0', X + 4, Y + 8, 4, 1)
        continue
      }
      groundTile(p, x, y, isPath(k) || k === 'D')
      if (isPath(k) && !p.brick && !p.wood) edge(p, ch, x, y)
      if (p.wood && isPath(k)) for (const [u, v, w, h, s] of [[0, 0, T, 1, [0, -1]], [0, 15, T, 1, [0, 1]]]) if (!isPath(ch(x + s[0], y + s[1]))) b('#ffcf65', X + u, Y + v, w, h)
      if (k === ',') {
        for (let i = 0; i < 3; i++) {
          const u = X + 2 + Math.floor(hash(x, y, i + 30) * 11),
            v = Y + 4 + Math.floor(hash(x, y, i + 40) * 9)
          b(p.tuft, u, v, 1, 3)
          b(p.tuft, u + 2, v + 1, 1, 2)
          b(p.tuft, u - 1, v + 1, 1, 2)
          if (!p.brick && hash(x, y, 60 + i) > 0.5) b(['#f4ecd6', '#f2a6d8', '#ffcf65'][i], u, v - 1, 2, 2)
        }
      }
      if (k === 's') {
        for (let j = 0; j < 4; j++) b(j % 2 ? '#c9b9a6' : '#e9dcc6', X, Y + j * 4, T, 3), b('#7d6a66', X, Y + j * 4 + 3, T, 1)
      }
      if (k === '=') {
        b(p.water[0], X, Y, T, T)
        for (let j = 0; j < 4; j++) b(j % 2 ? '#a87850' : '#b98960', X, Y + j * 4, T, 3), b('#5e4234', X, Y + j * 4 + 3, T, 1)
      }
      if (k === 'v') {
        b(p.top[2], X, Y, T, 3)
        b(p.face[2], X, Y + 3, T, 1)
        b(p.face[0], X, Y + 4, T, 9)
        for (let i = 0; i < 4; i++) b(p.face[1], X + 2 + i * 4, Y + 5, 1, 5 + Math.floor(hash(x, y, i) * 4))
        b(p.face[3], X, Y + 13, T, 3)
        b('#ffffff44', X + 6, Y + 6, 4, 1), b('#ffffff44', X + 7, Y + 7, 2, 1)
      }
      // Shade under anything tall to the north.
      if (wallish(ch(x, y - 1)) && ch(x, y - 1) != null) c.fillStyle = '#1a132e44', c.fillRect(X, Y, T, 4)
    }
  // Shores: a lip and foam wherever land meets water.
  for (let y = 0; y < room.h; y++)
    for (let x = 0; x < room.w; x++) {
      if (!wet(ch(x, y))) continue
      const X = x * T,
        Y = y * T
      const n = ch(x, y - 1)
      if (n != null && !wet(n) && n !== '=') b(p.face[1], X, Y, T, 4), b(p.face[3], X, Y + 4, T, 1), b(p.water[3], X, Y + 5, T, 1)
      if (ch(x, y + 1) != null && !wet(ch(x, y + 1))) b(p.water[2], X, Y + 14, T, 1), b(p.water[3], X, Y + 15, T, 1)
      if (ch(x - 1, y) != null && !wet(ch(x - 1, y))) b(p.water[3], X, Y, 1, T), b(p.water[2], X + 1, Y, 1, T)
      if (ch(x + 1, y) != null && !wet(ch(x + 1, y))) b(p.water[3], X + 15, Y, 1, T), b(p.water[2], X + 14, Y, 1, T)
    }
  return el
}
function edge(p, ch, x, y) {
  const X = x * T,
    Y = y * T,
    g = p.ground[0]
  const soft = (k) => !(isPath(k) || k === 'D' || k === 's' || k === 'G' || k === '=' || k === 'X' || k == null)
  for (let i = 0; i < 8; i++) {
    const d = 1 + Math.floor(hash(x * 8 + i, y, 71) * 3),
      e = 1 + Math.floor(hash(x, y * 8 + i, 72) * 3)
    if (soft(ch(x, y - 1))) b(g, X + i * 2, Y, 2, d)
    if (soft(ch(x, y + 1))) b(g, X + i * 2, Y + T - d, 2, d), b(p.path[1], X + i * 2, Y + T - d - 1, 2, 1)
    if (soft(ch(x - 1, y))) b(g, X, Y + i * 2, e, 2)
    if (soft(ch(x + 1, y))) b(g, X + T - e, Y + i * 2, e, 2)
  }
}
function wall(p, room, x, y, k) {
  const X = x * T,
    Y = y * T
  const below = tile(room, x, y + 1),
    below2 = tile(room, x, y + 2)
  const face1 = below != null && !wallish(below),
    face2 = !face1 && below2 != null && !wallish(below2) && wallish(below) && below !== '_'
  if (face1 || face2) {
    const [base, dark, light, deep] = p.face
    b(base, X, Y, T, T)
    if (p.brick || p.top === themes.cistern.top) {
      for (let j = 0; j < 4; j++) {
        const o = (y * 4 + j) % 2 ? 8 : 0
        b(dark, X, Y + j * 4 + 3, T, 1)
        b(dark, X + o, Y + j * 4, 1, 4)
        const n = hash(x, y * 4 + j, 2)
        if (n > 0.7) b(light, X + o + (o ? -6 : 3), Y + j * 4, 5, 1)
        if (n < 0.15) b('#5d7a5c', X + 3, Y + j * 4 + 1, 6, 2)
      }
    } else if (p.wood) {
      b(light, X, Y, T, 1)
      if (face1) b(deep, X, Y + 8, T, 8), b(dark, X, Y + 7, T, 1), b('#5e4234', X + 7, Y + 8, 1, 8), b('#8d6a54', X, Y + 8, T, 1)
    } else {
      // Rock: uneven columns, lit from the left.
      for (let j = 0; j < 2; j++) {
        // Two courses of rounded boulders, no two rows lined up.
        const o = ((y * 2 + j) % 2) * 8 - 8
        for (let i = 0; i < 3; i++) {
          const u = o + i * 16 + Math.floor(hash(x * 2 + i + ((y * 2 + j) % 2 ? 0 : 1), y * 2 + j, 12) * 3) - 1,
            left = Math.max(0, u),
            right = Math.min(16, u + 14)
          if (right <= left) continue
          const V = Y + j * 8
          b(deep, X + left, V + 7, right - left, 1)
          b(dark, X + left, V + 5, right - left, 2)
          b(light, X + Math.max(0, u + 2), V + 1, Math.max(0, Math.min(16, u + 9) - Math.max(0, u + 2)), 1)
          if (u + 14 < 16 && u + 14 >= 0) b(deep, X + u + 14, V, 1, 8)
          if (u + 13 < 16 && u + 13 >= 0) b(dark, X + u + 13, V + 1, 1, 6)
        }
      }
    }
    if (face2 || (face1 && !wallish(tile(room, x, y - 1)))) b(p.top[2], X, Y, T, 2), b(p.face[2], X, Y + 2, T, 1)
    if (face1) b(deep, X, Y + 14, T, 2)
    if (wallish(tile(room, x - 1, y)) === false) b(light, X, Y, 1, T)
    if (wallish(tile(room, x + 1, y)) === false) b(deep, X + 15, Y, 1, T)
    if (k === 'h') {
      // Old holds in the wall, for something to climb.
      for (let j = 2; j < 16; j += 5) b(deep, X + 4 + ((j * 3) % 5), Y + j, 3, 2)
    }
    if (k === 'H') vine(X, Y, y)
    return
  }
  b(p.top[0], X, Y, T, T)
  for (let i = 0; i < 5; i++) b(i % 2 ? p.top[1] : p.top[2], X + Math.floor(hash(x, y, i) * 14), Y + Math.floor(hash(x, y, i + 9) * 14), 2, 1)
  const rim = p.top[2]
  if (!wallish(tile(room, x, y - 1)) && tile(room, x, y - 1) != null) b(rim, X, Y, T, 2)
  if (!wallish(tile(room, x - 1, y)) && tile(room, x - 1, y) != null) b(rim, X, Y, 2, T)
  if (!wallish(tile(room, x + 1, y)) && tile(room, x + 1, y) != null) b(rim, X + 14, Y, 2, T)
  // Bushy tops outdoors, so cliffs do not read as flat colour.
  if (!p.brick && !p.wood && p !== themes.garden && hash(x, y, 90) > 0.72) {
    b(p.top[1], X + 3, Y + 5, 9, 6), b(p.top[2], X + 4, Y + 4, 6, 3), b(p.tuft, X + 5, Y + 4, 2, 1)
  }
  if (k === 'H') vine(X, Y, y)
}
function vine(X, Y, y) {
  b('#2f5a34', X + 3, Y, 2, T), b('#2f5a34', X + 10, Y, 2, T)
  b('#5fa04e', X + 3, Y, 1, T), b('#5fa04e', X + 10, Y, 1, T)
  for (let j = 1; j < 16; j += 5) {
    b('#7fc45e', X + 3, Y + j, 9, 2), b('#2f5a34', X + 3, Y + j + 2, 9, 1)
    b('#a5e07a', X + ((j + y) % 2 ? 0 : 11), Y + j - 1, 4, 3)
  }
}
// Water moves, so it is drawn each frame over the baked colour.
function water(room, p, x, y, t) {
  const X = x * T,
    Y = y * T
  const f = Math.floor(t * 3)
  for (let i = 0; i < 3; i++) {
    const n = hash(x, y, i + 5)
    const u = Math.floor(n * 16 + f * (i % 2 ? 1 : -1) + 160) % 16
    if ((f + Math.floor(n * 9)) % 5 < 3) b(i ? p.water[2] : p.water[1], X + Math.min(u, 11), Y + 3 + i * 4 + Math.floor(n * 3), 4, 1)
  }
}
const roofs = {
  chapel: ['#6a5a8a', '#544672', '#8474a6', '#efe4cc'], white: ['#7a8fa8', '#60748c', '#9cb0c4', '#f4ecdc'], shop: ['#a5563f', '#863f2e', '#c47256', '#e3cba4'],
  inn: ['#b0683a', '#8f4f2b', '#cf8650', '#ecd4a6'], small: ['#5f8478', '#4a6a60', '#7ea294', '#e8d8b8'], small2: ['#8a5a6e', '#6e4456', '#a87a8c', '#e3cfb0'],
}
function house(t, time) {
  const [x, y, w, h] = t.box
  const X = x * T,
    Y = y * T,
    W = w * T,
    H = h * T
  const [roof, dark, light, plaster] = roofs[t.look]
  const wallY = Y + H - 30
  b('#1a132e55', X + 2, Y + H, W, 4)
  b(ink, X, wallY - 2, W, 32)
  b(plaster, X + 2, wallY, W - 4, 29)
  b('#00000018', X + 2, wallY, W - 4, 6)
  // Timber
  for (let i = X + 2; i < X + W - 4; i += 24) b('#7a5a48', i, wallY, 2, 29)
  b('#7a5a48', X + W - 4, wallY, 2, 29), b('#7a5a48', X + 2, wallY + 13, W - 4, 2), b('#6a625e', X + 2, wallY + 25, W - 4, 4), b('#8a827c', X + 2, wallY + 25, W - 4, 1)
  // Roof
  const top = Y - 10
  b(ink, X - 3, top + 3, W + 6, H - 24), b(ink, X, top, W, 6)
  b(roof, X - 2, top + 4, W + 4, H - 26), b(light, X + 1, top + 1, W - 2, 4)
  for (let j = 0; j * 6 < H - 30; j++) {
    b(dark, X - 2, top + 9 + j * 6, W + 4, 1)
    for (let i = (j % 2) * 5; i < W + 2; i += 10) b(dark, X - 2 + i, top + 4 + j * 6, 1, 5), hash(x + i, y + j) > 0.75 && b(light, X + i, top + 5 + j * 6, 6, 2)
  }
  b(dark, X - 2, top + H - 25, W + 4, 3)
  // Windows
  const door = X + t.door * T
  for (let i = 0; i < w; i++) {
    if (Math.abs(i - t.door) < 1.2 && w > 4) continue
    if (i % 2 === (t.door + 1) % 2 || i === t.door) continue
    const u = X + i * T + 3
    b(ink, u, wallY + 4, 10, 11), b('#ffd98c', u + 1, wallY + 5, 8, 9), b('#fff2c4', u + 1, wallY + 5, 4, 4), b(ink, u + 4, wallY + 5, 1, 9), b(ink, u + 1, wallY + 9, 8, 1), b('#8d6a54', u - 1, wallY + 15, 12, 2)
  }
  b(ink, door + 1, wallY + 8, 14, 22), b('#7a4a34', door + 3, wallY + 10, 10, 20), b('#94604a', door + 3, wallY + 10, 4, 20), b('#ffcf65', door + 11, wallY + 19, 1, 2)
  // Chimney and what each house is
  if (t.look === 'chapel') {
    const m = X + W / 2
    b(ink, m - 12, top - 26, 24, 32), b(plaster, m - 10, top - 24, 20, 30), b(ink, m - 6, top - 19, 12, 17), b('#2a2038', m - 5, top - 18, 10, 15)
    b(ink, m - 14, top - 30, 28, 6), b(roof, m - 12, top - 29, 24, 4), b(light, m - 6, top - 36, 12, 8), b(ink, m - 1, top - 44, 2, 9), b('#ffcf65', m - 3, top - 41, 6, 2)
    if (t.bell) b('#d9a441', m - 3, top - 14, 6, 7), b('#ffdf8a', m - 3, top - 14, 2, 6), b('#8a6224', m - 4, top - 7, 8, 1)
  } else {
    const u = X + W - 18
    b(ink, u - 1, top - 9, 10, 14), b('#8a6a5e', u, top - 8, 8, 12), b('#a98a7c', u, top - 8, 3, 12)
    for (let i = 0; i < 4; i++) {
      const a = (time * 0.5 + i / 4) % 1
      c.globalAlpha = 0.32 * (1 - a)
      b('#fff4e4', Math.round(u + 2 + Math.sin(a * 6 + i) * 3), Math.round(top - 12 - a * 22), 3 + Math.round(a * 4), 3 + Math.round(a * 3))
      c.globalAlpha = 1
    }
  }
  if (t.look === 'inn') hang(door + 18, wallY + 4, '#c74934', (u, v) => (b('#ffe9a8', u + 3, v + 3, 5, 4), b('#ffffff', u + 3, v + 2, 5, 1)))
  if (t.look === 'shop') hang(door + 18, wallY + 4, '#305870', (u, v) => (b('#dfe7f2', u + 5, v + 2, 1, 6), b('#ffcf65', u + 4, v + 6, 3, 1)))
  if (t.look === 'white') hang(door + 18, wallY + 4, '#f4ecd6', (u, v) => (b('#c2466f', u + 5, v + 2, 2, 6), b('#c2466f', u + 3, v + 4, 6, 2)))
}
function hang(x, y, k, mark) {
  b(ink, x, y, 12, 1), b(ink, x, y + 1, 11, 10), b(k, x + 1, y + 2, 9, 8), mark(x, y + 1)
}
function tree(X, Y, seed, pale) {
  const [d, m, l] = pale ? ['#4d5a35', '#6b7a42', '#93a058'] : ['#3b5236', '#54703f', '#7d9450']
  b('#1a132e44', X - 2, Y + 11, 20, 5)
  b(ink, X + 5, Y + 2, 6, 13), b('#6e4d3c', X + 6, Y + 2, 4, 12), b('#8d6a54', X + 6, Y + 2, 1, 12)
  const s = Math.floor(seed * 3)
  b(ink, X - 4, Y - 16, 24, 17), b(ink, X - 1, Y - 21, 18, 26), b(ink, X - 6, Y - 11, 28, 9)
  b(d, X - 3, Y - 15, 22, 15), b(d, X, Y - 20, 16, 24), b(d, X - 5, Y - 10, 26, 7)
  b(m, X - 2, Y - 15, 17, 11), b(m, X + 1, Y - 19, 12, 18), b(m, X - 4, Y - 9, 9, 4)
  b(l, X + 1 + s, Y - 18, 7, 4), b(l, X - 1, Y - 12, 6, 3), b(l, X + 8, Y - 10 - s, 5, 3), b(d, X + 4, Y - 7, 5, 2), b(d, X + 11, Y - 14, 3, 2)
}
const chars = {
  T: (X, Y, x, y, p) => tree(X, Y, hash(x, y), p === themes.shore),
  b(X, Y, x, y, p) {
    b(ink, X, Y + 4, 16, 11), b(ink, X + 2, Y + 2, 12, 14), b('#4d6a3c', X + 1, Y + 5, 14, 9), b('#6b8a4a', X + 2, Y + 3, 11, 7), b(p.tuft, X + 4, Y + 4, 4, 2), b('#c2466f', X + 10, Y + 8, 2, 2), b('#c2466f', X + 5, Y + 10, 2, 2)
  },
  r(X, Y) {
    b('#1a132e44', X, Y + 12, 17, 4), b(ink, X + 1, Y + 4, 14, 11), b(ink, X + 3, Y + 2, 9, 13), b('#8f8088', X + 2, Y + 5, 12, 9), b('#ab9ca0', X + 4, Y + 3, 7, 6), b('#c9bcbc', X + 4, Y + 4, 4, 2), b('#6d5f6c', X + 7, Y + 11, 7, 3)
  },
  F(X, Y, x, y, p, room) {
    const l = tile(room, x - 1, y) === 'F',
      r = tile(room, x + 1, y) === 'F',
      u = tile(room, x, y - 1) === 'F'
    if (u) b(ink, X + 6, Y - 8, 4, 12), b('#8d6a54', X + 7, Y - 8, 2, 12)
    if (l) b(ink, X, Y + 3, 8, 3), b('#a87850', X, Y + 4, 8, 1), b(ink, X, Y + 8, 8, 3), b('#a87850', X, Y + 9, 8, 1)
    if (r) b(ink, X + 8, Y + 3, 8, 3), b('#a87850', X + 8, Y + 4, 8, 1), b(ink, X + 8, Y + 8, 8, 3), b('#a87850', X + 8, Y + 9, 8, 1)
    b(ink, X + 5, Y - 1, 6, 16), b('#b98960', X + 6, Y, 4, 14), b('#d8ab7c', X + 6, Y, 1, 14)
  },
  t(X, Y, x, y, p, room) {
    const same = (u, v) => tile(room, u, v) === 't'
    b(ink, X, Y - 3, T, 19), b('#9a6440', X, Y - 2, T, same(x, y + 1) ? 18 : 12)
    b('#b87c52', X, Y - 2, T, same(x, y - 1) ? 0 : 2)
    if (!same(x, y + 1)) b('#6e4330', X, Y + 10, T, 4), b('#fff4dc', X, Y + 2, T, 3)
    if (!same(x - 1, y)) b(ink, X, Y - 3, 1, 19)
    if (!same(x + 1, y)) b(ink, X + 15, Y - 3, 1, 19)
    if (room.id === 'inn' && !same(x, y - 1) && y > 5) b('#fff4dc', X + 4, Y + 2, 8, 5), b('#d8cfb8', X + 6, Y + 3, 4, 3)
    if (room.id === 'store' && hash(x, y) > 0.4) b(['#7ecbff', '#ffcf65', '#c74934'][x % 3], X + 5, Y - 4, 5, 5), b(ink, X + 5, Y + 1, 5, 1)
  },
  R(X, Y, x, y, p, room) {
    if (room.map.theme !== 'inside') {
      // A raft that has come to rest.
      b(ink, X, Y + 2, 16, 13)
      for (let j = 0; j < 3; j++) b('#8d6a54', X + 1, Y + 3 + j * 4, 14, 3)
      return
    }
    b(ink, X + 1, Y - 1, 14, 16), b('#a87850', X + 2, Y, 12, 14), b('#c79a6a', X + 2, Y, 12, 3), b('#7a5a48', X + 2, Y + 7, 12, 1), b('#7a5a48', X + 7, Y + 3, 1, 11)
  },
  o(X, Y, x, y, p) {
    b(ink, X + 1, Y + 2, 14, 13), b(p.face[1], X + 2, Y + 7, 12, 7), b(p.face[2], X + 2, Y + 3, 12, 8), b('#ffffff33', X + 3, Y + 4, 6, 2)
  },
  l(X, Y, x, y, p, room, t) {
    const v = Math.round(Math.sin(t * 2 + x + y) * 0.6)
    b('#0e2c3a88', X, Y + 12, 16, 4), b(ink, X, Y + 1 + v, 16, 13)
    for (let j = 0; j < 3; j++) b(j % 2 ? '#b98960' : '#a87850', X + 1, Y + 2 + v + j * 4, 14, 3)
    b('#e8dcc0', X + 3, Y + 1 + v, 2, 13), b('#e8dcc0', X + 11, Y + 1 + v, 2, 13)
  },
}
const flame = (x, y, t, k = 0) => {
  const f = Math.floor(t * 8 + k) % 3
  b('#ff9a4a', x - 2, y - 4 - f, 4, 5 + f), b('#ffe08a', x - 1, y - 3 - (f % 2), 2, 4)
}
const props = {
  lamp(t, X, Y, time) {
    b('#1a132e44', X + 2, Y + 12, 12, 4), b(ink, X + 4, Y + 10, 8, 5), b('#8a827c', X + 5, Y + 11, 6, 3), b(ink, X + 6, Y - 6, 4, 17), b('#6a625e', X + 7, Y - 6, 2, 16)
    b(ink, X + 3, Y - 17, 10, 12), b('#ffcf65', X + 4, Y - 16, 8, 10), b('#fff6d2', X + 6, Y - 14, 4, 6), b(ink, X + 4, Y - 19, 8, 3)
    flame(X + 8, Y - 8, time)
  },
  sign(t, X, Y) {
    b(ink, X + 6, Y + 7, 4, 8), b('#8d6a54', X + 7, Y + 7, 2, 7), b(ink, X + 1, Y - 1, 14, 10), b('#c79a6a', X + 2, Y, 12, 8), b('#7a5a48', X + 4, Y + 2, 8, 1), b('#7a5a48', X + 4, Y + 5, 6, 1)
  },
  chest(t, X, Y, time, room) {
    const open = room.save.flags[t.id]
    b('#1a132e44', X, Y + 13, 17, 3), b(ink, X + 1, Y + 2, 14, 13), b('#8f4f2b', X + 2, Y + 7, 12, 7), b('#b0683a', X + 2, Y + 7, 12, 2)
    if (open) b('#2a1a22', X + 2, Y + 3, 12, 4), b('#8f4f2b', X + 2, Y, 12, 3), b(ink, X + 1, Y - 1, 14, 1)
    else b('#b0683a', X + 2, Y + 3, 12, 4), b('#cf8650', X + 2, Y + 3, 12, 1), b('#ffcf65', X + 7, Y + 6, 3, 4), b(ink, X + 8, Y + 8)
    b('#ffcf65', X + 2, Y + 3, 1, 11), b('#ffcf65', X + 13, Y + 3, 1, 11)
  },
  pot(t, X, Y, time, room) {
    if (room.save.flags[t.id + '-done'] && t.foe) return
    b('#1a132e44', X + 2, Y + 13, 13, 3), b(ink, X + 3, Y + 2, 10, 13), b(ink, X + 2, Y + 5, 12, 8), b('#b8674a', X + 3, Y + 6, 10, 6), b('#b8674a', X + 4, Y + 3, 8, 11), b('#d98a66', X + 4, Y + 6, 3, 5), b('#8a4632', X + 4, Y + 3, 8, 1)
    if (t.id === 'keypot') b('#4d6a3c', X + 5, Y - 2, 2, 5), b('#4d6a3c', X + 9, Y - 1, 2, 4), b('#8f6a5a', X + 6, Y - 3, 5, 3)
  },
  block(t, X, Y) {
    b('#1a132e55', X, Y + 13, 17, 4), b(ink, X, Y - 4, 16, 20), b('#9a93a4', X + 1, Y - 3, 14, 11), b('#b9b2c0', X + 1, Y - 3, 14, 2), b('#b9b2c0', X + 1, Y - 3, 2, 11), b('#6b6478', X + 1, Y + 8, 14, 7), b('#585166', X + 1, Y + 13, 14, 2)
    b('#7d7690', X + 5, Y - 1, 6, 6), b('#ffcf65', X + 7, Y, 2, 4), b('#ffcf65', X + 6, Y + 1, 4, 2)
  },
  plate(t, X, Y, time, room) {
    const down = pressed(room, t)
    b(ink, X + 1, Y + 1, 14, 14), b(down ? '#6b6478' : '#8f889c', X + 2, Y + 2 + (down ? 1 : 0), 12, 11), b(down ? '#ffcf65' : '#5d566c', X + 7, Y + 5, 2, 6), b(down ? '#ffcf65' : '#5d566c', X + 5, Y + 7, 6, 2)
  },
  gate(t, X, Y) {
    if (t.look === 'great') {
      b(ink, X, Y - 18, 16, 34), b('#6e5a4a', X + 1, Y - 17, 14, 32), b('#8d7660', X + 1, Y - 17, 14, 3)
      for (let i = 0; i < 3; i++) b('#4a3a34', X + 3 + i * 4, Y - 14, 2, 28)
      b('#ffcf65', X + 1, Y - 6, 14, 2), b('#ffcf65', X + 1, Y + 6, 14, 2)
      return
    }
    b('#0e0b18aa', X, Y, 16, 14)
    for (let i = 0; i < 4; i++) b(ink, X + i * 4, Y - 12, 3, 27), b('#8a93a8', X + i * 4 + 1, Y - 12, 1, 26)
    b(ink, X, Y - 6, 16, 3), b('#6d758a', X, Y - 5, 16, 1), b(ink, X, Y + 6, 16, 3), b('#6d758a', X, Y + 7, 16, 1)
  },
  lever(t, X, Y, time, room) {
    const on = room.save.flags[t.flag]
    b(ink, X + 2, Y + 7, 12, 8), b('#6b6478', X + 3, Y + 8, 10, 6), b('#8f889c', X + 3, Y + 8, 10, 2)
    const u = on ? 11 : 2
    for (let i = 0; i < 6; i++) b(ink, X + 7 + Math.round(((u - 6) * i) / 6), Y + 8 - i * 2, 3, 3)
    b(ink, X + u - 1, Y - 6, 6, 6), b(on ? '#7ecbff' : '#ff7a5a', X + u, Y - 5, 4, 4)
  },
  sprout(t, X, Y, time, room) {
    if (room.save.flags[t.flag]) return vine(X, Y, t.y)
    b('#5a4a3a', X + 3, Y + 11, 10, 4), b('#7a644c', X + 4, Y + 11, 8, 1), b(ink, X + 7, Y + 4, 3, 8), b('#a99a6a', X + 8, Y + 5, 1, 7), b(ink, X + 3, Y + 3, 5, 3), b('#a99a6a', X + 4, Y + 4, 3, 1), b(ink, X + 9, Y + 1, 5, 3), b('#a99a6a', X + 10, Y + 2, 3, 1)
  },
  herb(t, X, Y, time) {
    const s = Math.round(Math.sin(time * 2))
    b('#1a132e44', X + 3, Y + 13, 10, 2)
    for (const [u, h] of [[4, 7], [7, 10], [10, 6]]) b('#2f6a50', X + u, Y + 14 - h, 2, h), b('#7fd0a0', X + u + (h > 8 ? s : 0), Y + 13 - h, 2, 3)
  },
  spout(t, X, Y, time, room) {
    if (isFrozen(room, t)) {
      b(ink, X, Y, 16, 16), b('#a9e4f4', X + 1, Y + 1, 14, 11), b('#e8fbff', X + 2, Y + 2, 7, 3), b('#6fb8d8', X + 1, Y + 11, 14, 4), b('#ffffff', X + 10, Y + 5, 3, 1), b('#7cc8e4', X + 5, Y + 7, 6, 1)
      return
    }
    const k = Math.floor(time * 9 + t.x) % 3
    b('#0e2c3a', X + 3, Y + 9, 10, 4), b('#6fb0bd', X + 1, Y + 11, 14, 2), b('#a9dcd8', X + 5, Y - 7 - k, 6, 18 + k), b('#e9f9f4', X + 6, Y - 9 - k, 3, 18), b('#ffffff', X + 3 - k, Y - 8 + k * 2, 3, 3), b('#ffffff', X + 11 + k, Y - 6 + k, 2, 3), b('#e9f9f4', X + 4, Y - 11 - k, 8, 4)
  },
  ember(t, X, Y, time) {
    const y = Math.round(Math.sin(time * 3) * 2)
    b('#1a132e44', X + 4, Y + 12, 8, 3), b('#c6f1ff', X + 5, Y - 2 + y, 6, 9), b('#ffffff', X + 7, Y + y, 2, 5), b('#c6f1ff', X + 7, Y - 5 + y, 2, 4)
  },
  silt(t, X, Y, time) {
    b('#2c3442', X + 2, Y + 7, 12, 6), b('#1f2632', X + 4, Y + 9, 8, 3)
    if (Math.floor(time * 2) % 3 === 0) b('#fff6d2', X + 7, Y + 6, 2, 4), b('#fff6d2', X + 6, Y + 7, 4, 2)
  },
  echo(t, X, Y, time) {
    b(ink, X + 3, Y - 4, 10, 19), b('#5d5a78', X + 4, Y - 3, 8, 17), b('#7a7796', X + 4, Y - 3, 3, 17)
    const a = Math.floor(time * 2) % 3
    b('#f2a6d8', X + 7, Y + 1, 2, 2), b(a ? '#f2a6d8' : '#a8759a', X + 6, Y + 5, 4, 1), b(a > 1 ? '#f2a6d8' : '#a8759a', X + 5, Y + 8, 6, 1)
  },
  shrine(t, X, Y, time, room) {
    const on = room.save.flags.shrine
    b(ink, X - 6, Y + 2, 28, 13), b('#5d5a50', X - 5, Y + 3, 26, 11), b('#7a766a', X - 5, Y + 3, 26, 3)
    for (const [u, v, w] of [[-4, 0, 6], [2, -8, 5], [8, -14, 5], [6, -5, 6], [13, -3, 6]]) b(ink, X + u - 1, Y + v - 1, w + 2, 9), b(on ? '#6b8a4a' : '#6a5a4a', X + u, Y + v, w, 8), b(on ? '#a5e07a' : '#85745e', X + u, Y + v, 2, 7)
    if (on) for (let i = 0; i < 5; i++) b('#d8ffb0', X + ((i * 7 + Math.floor(time * 3)) % 22) - 3, Y - 10 + ((i * 5 + Math.floor(time * 4)) % 14), 1, 1)
  },
  hermit(t, X, Y, time) {
    if (t.x % 2) return
    const s = Math.round(Math.sin(time * 1.4))
    X += 16
    b('#0e0b1888', X - 26, Y + 10, 52, 8)
    for (const u of [-24, -17, 13, 20]) b(ink, X + u, Y + 4, 5, 12), b('#b8604e', X + u + 1, Y + 5, 3, 10)
    b(ink, X - 10, Y - 38 + s, 20, 8), b(ink, X - 16, Y - 32 + s, 32, 14), b(ink, X - 20, Y - 20 + s, 40, 20), b(ink, X - 24, Y - 4 + s, 48, 10)
    b('#a8792e', X - 8, Y - 36 + s, 16, 6), b('#a8792e', X - 14, Y - 30 + s, 28, 12), b('#a8792e', X - 18, Y - 18 + s, 36, 16), b('#8a5f22', X - 22, Y - 2 + s, 44, 6)
    b('#d9a441', X - 12, Y - 30 + s, 9, 26), b('#ffdf8a', X - 9, Y - 29 + s, 3, 22), b('#5d8a78', X + 6, Y - 22 + s, 7, 12), b('#5d8a78', X - 3, Y - 8 + s, 9, 4), b('#6e4a1a', X - 18, Y - 12 + s, 36, 2)
    b('#ffe9a8', X - 6, Y + 6, 3, 2), b('#ffe9a8', X + 4, Y + 6, 3, 2)
  },
  decor(t, X, Y, time, room) {
    if (t.kind === 'well') {
      const full = room.save.flags.bell
      b('#1a132e44', X - 2, Y + 26, 38, 6), b(ink, X - 1, Y + 6, 34, 25), b('#8f8088', X, Y + 7, 32, 23), b('#ab9ca0', X, Y + 7, 32, 4), b(ink, X + 4, Y + 11, 24, 10), b(full ? '#3f9fb4' : '#241c30', X + 5, Y + 12, 22, 8)
      if (full) b('#bfeef0', X + 7 + (Math.floor(time * 2) % 4), Y + 14, 7, 1), b('#bfeef0', X + 16, Y + 17, 6, 1)
      for (let i = 0; i < 4; i++) b('#6d5f6c', X + 2 + i * 8, Y + 23, 6, 1), b('#6d5f6c', X + 6 + i * 7, Y + 27, 5, 1)
      b(ink, X, Y - 12, 4, 22), b(ink, X + 28, Y - 12, 4, 22), b('#8d6a54', X + 1, Y - 12, 2, 21), b('#8d6a54', X + 29, Y - 12, 2, 21), b(ink, X - 4, Y - 18, 40, 8), b('#a5563f', X - 3, Y - 17, 38, 6), b('#c47256', X - 3, Y - 17, 38, 2), b('#d8cfb8', X + 15, Y - 10, 1, 14), b(ink, X + 12, Y + 3, 8, 6), b('#8d6a54', X + 13, Y + 4, 6, 4)
    } else if (t.kind === 'boat') {
      b('#1a132e44', X - 14, Y + 12, 42, 5), b(ink, X - 14, Y, 42, 14), b('#7a4a34', X - 12, Y + 2, 38, 10), b('#94604a', X - 12, Y + 2, 38, 3), b(ink, X - 6, Y + 5, 9, 5), b('#5e3524', X + 8, Y + 8, 14, 2), b(ink, X + 6, Y - 18, 3, 20), b('#8d6a54', X + 7, Y - 18, 1, 20), b('#f4ecd6', X + 9, Y - 16, 9, 6), b('#d8cfb8', X + 9, Y - 11, 6, 4)
    } else if (t.kind === 'bed') {
      b(ink, X, Y - 4, 16, 20), b('#8d6a54', X + 1, Y - 3, 14, 18), b('#fffaf0', X + 2, Y - 1, 12, 5), b(room.id === 'cell' ? '#6d758a' : t.x % 2 ? '#7a8fa8' : '#a2446a', X + 2, Y + 4, 12, 9), b('#ffffff33', X + 2, Y + 4, 12, 2)
    } else if (t.kind === 'shelf') {
      b(ink, X, Y - 14, 16, 29), b('#7a4a34', X + 1, Y - 13, 14, 27)
      for (let j = 0; j < 3; j++) {
        b(ink, X + 2, Y - 11 + j * 8, 12, 6)
        for (let i = 0; i < 4; i++) b(['#c74934', '#f4ecd6', '#7ecbff', '#ffcf65', '#6b8a4a'][Math.floor(hash(t.x + i, t.y + j) * 5)], X + 2 + i * 3, Y - 9 + j * 8 + (i % 2), 2, 4 - (i % 2))
      }
    } else if (t.kind === 'candles') {
      b(ink, X + 2, Y + 4, 12, 11), b('#8d6a54', X + 3, Y + 5, 10, 9)
      for (const u of [4, 8, 12]) b('#fffaf0', X + u - 1, Y, 2, 5), flame(X + u, Y, time, u)
    } else if (t.kind === 'altar') {
      b(ink, X, Y - 6, 16, 21), b('#fffaf0', X, Y - 5, 16, 12), b('#c74934', X, Y + 7, 16, 6), b('#ffcf65', X, Y + 6, 16, 1)
      if (t.x % 2) b('#d8cfb8', X + 5, Y - 9, 2, 5), b('#a7b9dc', X + 4, Y - 11, 4, 3)
    } else if (t.kind === 'oven') {
      b(ink, X - 1, Y - 14, 18, 29), b('#8f8088', X, Y - 13, 16, 27), b(ink, X + 2, Y, 12, 10), b('#ff7a3c', X + 3, Y + 4, 10, 5), flame(X + 6, Y + 6, time), flame(X + 10, Y + 6, time, 2), b(ink, X + 3, Y - 8, 10, 5), b('#6a625e', X + 4, Y - 7, 8, 3)
    } else if (t.kind === 'helmet') {
      b(ink, X + 3, Y - 4, 10, 18), b('#8a93a8', X + 4, Y - 3, 8, 7), b('#dfe7f2', X + 4, Y - 3, 3, 5), b('#8d6a54', X + 7, Y + 4, 2, 9)
    } else if (t.kind === 'plates') {
      b('#fffaf0', X - 8, Y - 2, 9, 5), b('#fffaf0', X + 5, Y - 2, 9, 5), b('#d8cfb8', X - 6, Y - 1, 5, 3), b('#d8cfb8', X + 7, Y - 1, 5, 3)
    } else if (t.kind === 'bags') {
      b(ink, X + 1, Y + 1, 14, 14), b('#a87850', X + 2, Y + 2, 12, 12), b('#7a5a48', X + 2, Y + 7, 12, 2), b('#ffcf65', X + 7, Y + 7, 2, 3)
    } else if (t.kind === 'bell') {
      b('#0e0b1888', X - 18, Y + 9, 40, 7), b(ink, X - 16, Y - 12, 34, 25), b(ink, X - 20, Y + 4, 42, 10), b('#a8792e', X - 14, Y - 10, 30, 22), b('#d9a441', X - 12, Y - 9, 9, 20), b('#ffdf8a', X - 9, Y - 8, 3, 17), b('#8a5f22', X - 18, Y + 6, 38, 6), b('#5d8a78', X + 4, Y - 4, 8, 7)
    }
  },
}
props.warp = (t, X, Y, time, room) => {
  if (!t.arch) return
  const left = t.x % 2
  b('#6d6478', X, Y - 20, 16, 36), b('#8f889c', X, Y - 20, 16, 3), b(ink, X, Y - 21, 16, 1)
  b('#0e0b18', left ? X + 5 : X, Y - 12, 11, 28), b('#0e0b18', left ? X + 8 : X, Y - 15, 8, 4)
  b('#a9a2b6', left ? X + 1 : X + 12, Y - 10, 3, 5), b('#a9a2b6', left ? X + 1 : X + 12, Y, 3, 5)
  if (!room.save.flags.key) for (let i = 0; i < 3; i++) b('#8a93a8', X + (left ? 7 : 2) + i * 4, Y - 13, 1, 28)
  else b('#3a4a66', X + (left ? 7 : 0), Y + 11, 9, 4)
}
const flat = new Set(['plate', 'silt'])

// view: { cam:[x,y], w, h, t, actors, fx, hero }
export function paint(ctx, room, baked, view) {
  c = ctx
  const { t } = view
  const [cx, cy] = view.cam
  const p = themes[room.map.theme]
  b(p.wood ? '#0e0b18' : p.top[0], 0, 0, view.w, view.h)
  c.save()
  c.translate(-cx, -cy)
  c.drawImage(baked, 0, 0)
  const x0 = Math.max(0, Math.floor(cx / T) - 2),
    x1 = Math.min(room.w - 1, Math.ceil((cx + view.w) / T) + 1),
    y0 = Math.max(0, Math.floor(cy / T) - 1),
    y1 = Math.min(room.h - 1, Math.ceil((cy + view.h) / T) + 3)
  const list = []
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const k = tile(room, x, y)
      if (wet(k)) water(room, p, x, y, t)
      if (k === 'o' || k === 'l') chars[k](x * T, y * T, x, y, p, room, t)
      else if (chars[k]) list.push([y * T + 15, () => chars[k](x * T, y * T, x, y, p, room, t)])
    }
  for (const th of room.things) {
    if (!present(room, th) || th.type === 'npc' || th.type === 'foe') continue
    const [px, py] = view.place(th)
    if (th.type === 'house') {
      th.bell = room.save.flags.bell
      list.push([(th.box[1] + th.box[3]) * T - 1, () => house(th, t)])
    } else if (th.type === 'spout' && isFrozen(room, th)) props.spout(th, px, py, t, room)
    else if (flat.has(th.type)) props[th.type](th, px, py, t, room)
    else if (props[th.type]) list.push([py + 15 + (th.kind === 'well' ? 14 : th.type === 'sprout' && room.save.flags[th.flag] ? -14 : 0), () => props[th.type](th, px, py, t, room)])
  }
  for (const a of view.actors)
    list.push([
      a.y + 15.5,
      () => {
        const lift = a.lift ?? 0
        c.fillStyle = '#1a132e55'
        const s = a.big ? 13 : 6
        c.fillRect(Math.round(a.x) + 8 - s, Math.round(a.y) + 13, s * 2, 3)
        if (a.alpha != null) c.globalAlpha = a.alpha
        if (a.look && a.look in creatures) creature(c, a.look, a.x + 8, a.y + 14 - lift, t + a.x * 0.1, a)
        else c.drawImage(figure(a.look, a.face, a.frame ?? 0), Math.round(a.x), Math.round(a.y) - 7 - Math.round(lift))
        if (a.held) c.globalAlpha = 0.5, b('#a9e4f4', Math.round(a.x) - 2, Math.round(a.y) - 5, 20, 20), c.globalAlpha = 1, b('#ffffff', Math.round(a.x) + 1, Math.round(a.y) - 3, 5, 2)
        if (a.mark) bubble(Math.round(a.x) + 8, Math.round(a.y) - (a.big ? 34 : 10) - Math.round(lift), a.mark, t)
        c.globalAlpha = 1
      },
    ])
  list.sort((a, z) => a[0] - z[0])
  for (const [, draw] of list) draw()
  for (const f of view.fx) spark(f, t)
  c.restore()
  light(ctx, room, view)
}
const creatures = { mite: 1, pup: 1, crab: 1, thief: 1, jelly: 1, snail: 1, husk: 1, ram: 1, sheep: 1, gull: 1, matron: 1 }
function bubble(x, y, mark, t) {
  const v = Math.round(Math.sin(t * 5))
  b(ink, x - 6, y - 14 + v, 12, 11), b(ink, x - 1, y - 4 + v, 3, 3), b('#fffaf0', x - 5, y - 13 + v, 10, 9)
  if (mark === '!') b('#c74934', x - 1, y - 12 + v, 2, 5), b('#c74934', x - 1, y - 6 + v, 2, 1)
  else for (const u of [-3, 0, 3]) b(mark === '...' ? '#305870' : '#c2466f', x + u - 1, y - 9 + v, 2, 2)
}
function spark(f, t) {
  const a = (t - f.start) / f.life
  if (a < 0 || a > 1) return
  c.globalAlpha = 1 - a
  for (let i = 0; i < f.n; i++) {
    const r = hash(i, f.seed) * 6.28,
      d = f.reach * a * (0.5 + hash(i, f.seed, 1) * 0.6)
    b(f.color, Math.round(f.x + Math.cos(r) * d), Math.round(f.y + Math.sin(r) * d * 0.8 - (f.rise ?? 0) * a), f.size ?? 2, f.size ?? 2)
  }
  c.globalAlpha = 1
}
// Dusk and dark are one multiplied layer with holes cut where something is burning.
let dark = null
function light(ctx, room, view) {
  const { sky, glow } = skyOf(room)
  dark ??= document.createElement('canvas')
  if (dark.width !== view.w || dark.height !== view.h) (dark.width = view.w), (dark.height = view.h)
  const d = dark.getContext('2d')
  d.globalCompositeOperation = 'source-over'
  d.fillStyle = sky
  d.fillRect(0, 0, view.w, view.h)
  const lamps = []
  const add = (x, y, r, k, a = 1) => lamps.push([x - view.cam[0], y - view.cam[1], r, k, a])
  for (const t of room.things) {
    if (!present(room, t)) continue
    const X = t.x * T + 8,
      Y = t.y * T
    if (t.type === 'lamp') add(X, Y - 8, 74, '#ffd9a0')
    if (t.type === 'glow') add(X, Y + 4, 40, '#ffcf90', 0.7)
    if (t.type === 'decor' && (t.kind === 'candles' || t.kind === 'oven')) add(X, Y, 48, '#ffcf90')
    if (t.type === 'ember') add(X, Y, 40, '#c6f1ff')
    if (t.type === 'echo') add(X, Y + 4, 22, '#e6a6d8', 0.8)
    if (t.type === 'shrine') add(X, Y, room.save.flags.shrine ? 70 : 30, '#c8f0a0')
    if (t.type === 'foe' && (t.kind === 'pup' || t.kind === 'thief')) add(view.place(t)[0] + 8, view.place(t)[1], 30, t.kind === 'pup' ? '#ffb070' : '#a8dcff')
    if (t.type === 'house') for (let i = 0; i < t.box[2]; i += 2) add((t.box[0] + i) * T + 8, (t.box[1] + t.box[3]) * T - 12, 24, '#ffd98c', 0.55)
  }
  add(view.hero[0] + 8, view.hero[1] + 4, 58, '#ffe6c4', 0.8)
  d.globalCompositeOperation = 'lighter'
  for (const [x, y, r, k, a] of lamps) {
    if (x < -r || y < -r || x > view.w + r || y > view.h + r) continue
    // Three hard rings instead of a smooth fade, in keeping with the hardware.
    for (const [m, s] of [[1, 0.22], [0.74, 0.26], [0.46, 0.34]]) {
      d.globalAlpha = s * glow * a
      d.fillStyle = k
      disc(d, x, y, r * m + Math.sin(view.t * 5 + x) * 0.8)
    }
  }
  d.globalAlpha = 1
  ctx.globalCompositeOperation = 'multiply'
  ctx.drawImage(dark, 0, 0)
  ctx.globalCompositeOperation = 'source-over'
}
function disc(d, x, y, r) {
  r = Math.round(r)
  x = Math.round(x)
  y = Math.round(y)
  for (let j = -r; j <= r; j += 2) {
    const w = Math.round(Math.sqrt(Math.max(0, r * r - j * j)) / 2) * 2
    if (w) d.fillRect(x - w, y + j, w * 2, 2)
  }
}

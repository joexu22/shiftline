import { roles, party } from './content.js'
import { ink, c, use, box, poly, disc, ray } from './pixel.js'
import { foes } from './foes.js'
import { W, H, scenery } from './scenes.js'
import { motionReduced, compactNumber } from './settings.js'
const spots = [
  [170, 165],
  [75, 159],
  [113, 183],
  [410, 131],
]
export const enemyX = (100 * spots[3][0]) / W
const looks = [
  { tool: 'sword', hair: 'spiky', scarf: true },
  { tool: 'staff', hair: 'long', robe: true },
  { tool: 'shield', hair: 'visor' },
]
export function hero(p, i, t, move = 0) {
  const { tool, hair: cut, robe, scarf } = p.look ?? looks[i]
  const a = p.color,
    b = p.cloth || ['#b33854', '#7a56c1', '#238799'][i]
  const hair = p.hair || ['#fff0cf', '#e2b8ff', '#69e7ee'][i],
    shadow = p.shadow || ['#b79189', '#90539d', '#327794'][i]
  const cloth = '#444264',
    steel = '#a7b9dc'
  const leg = (x, y) => {
    box(x - 1, y - 11, 6, 11, ink)
    box(x, y - 11, 4, 5, cloth)
    box(x, y - 5, 4, 3, steel)
    box(x - 1, y - 2, 8, 3, ink)
    box(x, y - 2, 5, 1, b)
  }
  leg(-7, 0)
  leg(3, 0)
  c.translate(Math.round(move * 3), Math.round(Math.sin(t * 4 + i) * 0.8))
  if (robe) {
    poly(ink, -4, -23, -15, -4, 5, -6, 6, -20)
    poly(b, -3, -21, -13, -6, 1, -9, 2, -21)
  }
  if (p.look && robe) {
    poly(ink, -7, -13, 7, -13, 11, 0, -11, 0)
    poly(b, -6, -13, 6, -13, 9, -1, -9, -1)
    box(-1, -12, 2, 11, a)
  }
  if (cut === 'long') box(-9, -29, 8, p.look ? 16 : 13, shadow)
  if (tool === 'staff') {
    box(10, -32, 2, 31, ink)
    box(10, -31, 1, 27, '#fec780')
    disc(11, -32, 5, ink)
    disc(11, -32, 4, b)
    disc(11, -32, 2, a)
    box(11, -33, 1, 2, 'white')
  }
  box(-7, -21, 14, 12, ink)
  box(-5, -20, 10, 9, cloth)
  box(-5, -11, 12, 2, b)
  box(-5, -20, 4, 8, b)
  box(-5, -19, 2, 6, a)
  box(1, -20, 4, 5, steel)
  box(2, -19, 3, 2, '#f5ece4')
  box(-10, -19, 6, 8, ink)
  box(-9, -18, 5, 4, a)
  box(-9, -14, 3, 2, b)
  box(5, -18, 7, 6, ink)
  box(6, -17, 5, 3, steel)
  if (p.look && !robe) {
    // A short travelling cape, so the climbers read apart from the prototypes.
    poly(ink, -5, -21, -12, -18, -15, -4, -7, -5)
    poly(b, -5, -20, -11, -17, -13, -5, -7, -6)
  }
  if (scarf) {
    const d = Math.round(Math.sin(t * 6) * 2)
    poly(a, -3, -21, -13, -24, -28, -21 + d, -21, -20 + d, -25, -18 + d, -12, -21, -4, -17)
    poly(b, -4, -19, -12, -19, -19, -14 + d, -9, -17)
  }
  if (tool === 'sword' || tool === 'rapier') {
    c.save()
    c.translate(10, -15)
    c.rotate(move * 1.6)
    if (tool === 'sword') {
      poly(ink, -4, 6, 12, -18, 18, -21, 16, -13, 0, 6)
      poly(steel, 0, 0, 12, -16, 16, -19, 14, -13, 2, 1)
      ray(1, -1, 15, -18, 1, '#fffcdf')
      ray(0, 1, 14, -14, 1, a)
    } else {
      ray(-1, 1, 20, -21, 3, ink)
      ray(0, 0, 20, -21, 1, '#fffcdf')
    }
    ray(-2, -4, 5, 1, 2, '#ffbd61')
    c.restore()
  }
  if (tool === 'book') {
    box(7, -19, 11, 9, ink)
    box(8, -18, 9, 7, b)
    box(9, -17, 7, 5, '#fff3da')
    box(12, -18, 1, 7, '#8a5a4a')
  }
  if (tool === 'letter') {
    box(8, -20, 12, 9, ink)
    box(9, -19, 10, 7, '#fff7e4')
    ray(9, -19, 13, -16, 1, '#c9b99a')
    ray(18, -19, 14, -16, 1, '#c9b99a')
    box(13, -16, 2, 2, '#d23c3c')
  }
  if (tool === 'vial') {
    ray(11, -20, 11, -17, 2, '#e8d9b8')
    box(8, -17, 8, 9, ink)
    box(9, -16, 6, 7, '#bfe9ff')
    box(9, -13, 6, 4, '#a855e0')
  }
  if (tool === 'keys') {
    disc(12, -16, 4, ink)
    disc(12, -16, 3, '#f0c25a')
    disc(12, -16, 1, ink)
    for (const k of [9, 12, 15]) {
      box(k, -12, 1, 7, '#f0c25a')
      box(k, -6, 2, 1, '#f0c25a')
    }
  }
  if (tool === 'shield') {
    poly(ink, 4, -23, 15, -21, 15, -8, 8, -3, 3, -10)
    poly(b, 5, -21, 13, -20, 13, -9, 8, -5, 5, -10)
    box(6, -19, 7, 3, a)
    box(9, -15, 2, 6, a)
  }
  box(-7, -32, 14, 11, ink)
  box(0, -29, 9, 7, ink)
  box(0, -28, 8, 6, '#f7b683')
  box(2, -27, 6, 4, '#ffdbac')
  box(5, -27, 2, 3, ink)
  box(-6, -32, 11, 8, shadow)
  box(-5, -33, 11, 5, hair)
  box(2, -32, 7, 4, hair)
  if (cut === 'spiky') {
    poly(hair, -6, -29, -10, -35, -4, -33, -4, -37, 1, -34, 7, -36, 5, -32)
    box(-8, -30, 5, 3, hair)
    box(1, -30, 2, 5, hair)
  }
  if (cut === 'bun') {
    disc(-4, -36, 4, ink)
    disc(-4, -36, 3, hair)
    box(-7, -31, 3, 5, hair)
  }
  if (cut === 'short') box(-7, -31, 3, 6, hair)
  if (cut === 'long') {
    box(-9, -32, 5, 6, hair)
    box(-9, -29, 3, 10, shadow)
    box(2, -30, 2, 5, hair)
  }
  if (cut === 'visor') {
    box(-7, -30, 16, 5, ink)
    box(0, -29, 9, 2, a)
    box(-6, -29, 4, 5, steel)
  }
  box(-6, -22, 12, 3, b)
  box(-5, -22, 10, 2, a)
}
export function portrait(canvas, i, person = party[i]) {
  use(canvas.getContext('2d'))
  c.setTransform(1, 0, 0, 1, 17, 40)
  hero(person, i, 0)
}
function mob(kind, t, charge) {
  // The foe spot sits high for the Warden. These four stand on the road.
  c.translate(0, 28)
  const bob = Math.round(Math.sin(t * (kind === 'mite' ? 9 : 4)) * 2)
  c.translate(charge && kind === 'ram' ? 10 : 0, bob)
  if (kind === 'mite') {
    for (const x of [-14, -5, 4, 12]) {
      box(x, -2, 3, 8, '#ffb067')
      box(x - 1, 5, 5, 2, '#e08a3c')
    }
    disc(0, -10, 12, '#1c2a48')
    disc(0, -11, 10, '#f7f1e4')
    disc(-4, -13, 4, '#dff6ff')
    poly('#ffb067', -14, -8, -24, -2, -22, 3, -12, 0)
    poly('#ffb067', 14, -8, 24, -2, 22, 3, 12, 0)
    disc(-4, -11, 2, '#1c2a48')
    disc(4, -11, 2, '#1c2a48')
    disc(-4, -11, 1, '#7ecbff')
    disc(5, -11, 1, '#7ecbff')
  } else if (kind === 'pup') {
    box(-12, 2, 4, 8, '#2a2038')
    box(-2, 2, 4, 8, '#2a2038')
    box(8, 2, 4, 8, '#2a2038')
    poly('#2a2038', -20, 4, -16, -12, 6, -16, 14, -6, 12, 6, -8, 8)
    poly('#ff7a3c', -10, -10, -6, -20, 0, -10, 4, -18, 8, -8)
    poly('#ffcf65', -4, -12, -2, -18, 2, -10)
    disc(14, -8, 7, '#3a2a44')
    disc(14, -8, 5, '#ff7a3c')
    disc(17, -9, 2, '#7ecbff')
    ray(-18, -4, -28, -12 + Math.round(Math.sin(t * 7) * 4), 2, '#ffcf65')
  } else if (kind === 'thief') {
    disc(-16, -24, 6, '#14324a')
    disc(-16, -24, 4, '#7ecbff')
    disc(-16, -24, 2, '#f4fff8')
    ray(-16, -18, -6, -6, 2, '#5a4638')
    poly('#f2a6d8', -8, -30, 10, -32, 14, 8, -10, 8)
    poly('#ffb067', -2, -22, 8, -24, 8, 6, -2, 6)
    box(-2, -28, 12, 7, '#1c2a48')
    box(1, -26, 2, 2, '#7ecbff')
    box(6, -26, 2, 2, '#7ecbff')
  } else {
    poly('#f4ecd6', -6, -18, -22, -32, -26, -16, -8, -10)
    poly('#f4ecd6', 8, -18, 24, -32, 28, -16, 10, -10)
    poly('#1c2a48', -4, -16, -16, -26, -18, -16, -6, -10)
    disc(2, -6, 10, '#e25b3a')
    disc(7, -8, 2, '#ffdb62')
    poly('#c4472e', -18, 0, -10, -14, 16, -10, 22, 8, -14, 10)
    box(-10, 6, 5, 8, '#7a2e28')
    box(8, 6, 5, 8, '#7a2e28')
  }
}
function warden(t, hurt, charge, stagger) {
  const eye = stagger ? '#ffdb62' : '#ff5c42',
    steel = '#51486c',
    edge = '#9185a5'
  const bob = Math.round(Math.sin(t * 3) * 2) + (stagger ? 9 : 0)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    for (const [x, y] of [
      [36, 38],
      [63, 46],
    ]) {
      poly(ink, 5, 6, x - 13, 0, x + 2, 7, x + 13, y, x - 4, y, x - 12, 19, 9, 24)
      poly(steel, 12, 8, x - 13, 3, x, 8, x + 9, y - 3, x + 1, y - 8, x - 5, 14)
      poly(edge, x - 13, 3, x, 8, x + 5, 24, x - 3, 11)
      box(x - 4, y - 4, 17, 4, ink)
      box(x + 1, y - 5, 9, 1, eye)
      ray(x - 9, 9, x - 4, 18, 2, eye)
    }
    c.translate(0, bob)
    poly(ink, 6, 3, 23, -28, 42, -37, 64, -55, 55, -26, 66, -28, 49, -2, 27, 14)
    poly(steel, 14, -1, 25, -26, 44, -35, 60, -49, 51, -24, 60, -25, 47, -6, 25, 10)
    poly(edge, 20, -13, 27, -26, 44, -35, 60, -49, 44, -31)
    poly('#292440', 24, 4, 39, -22, 54, -31, 47, -20, 59, -24, 46, -6)
    for (let j = 0; j < 3; j++) ray(38 + j * 5, -18 - j * 4, 34 + j * 5, -9 - j * 4, 2, eye)
    disc(26, 2, 11, ink)
    disc(26, 2, 8, steel)
    disc(26, 2, 5, ink)
    disc(26, 2, 2, eye)
    c.restore()
  }
  c.translate(0, bob)
  poly(ink, -32, -16, -19, -35, 12, -35, 29, -19, 23, 10, 5, 27, -12, 25, -28, 9)
  poly(steel, -30, -14, -18, -33, 11, -33, 26, -18, 17, 9, 2, 22, -11, 20, -25, 6)
  poly(edge, -29, -14, -17, -33, 11, -33, 19, -24, -11, -28)
  poly('#2c2846', -22, -12, 6, -27, 24, -17, 17, 8, 1, 20, -12, 16)
  poly(ink, -24, -9, -11, -22, 8, -18, 16, -5, 9, 10, -8, 16, -22, 7)
  disc(-6, -3, 14, '#822944')
  disc(-6, -3, 12, eye)
  disc(-6, -3, 9, ink)
  disc(-7, -3, 6, eye)
  disc(-8, -4, 3, '#fff4b9')
  const glow = c.createRadialGradient(-6, -3, 1, -6, -3, 30)
  glow.addColorStop(0, hurt ? '#ffffffee' : charge ? '#ff492ddf' : '#ff513b55')
  glow.addColorStop(1, '#ff542000')
  box(-38, -36, 65, 65, glow)
}
const still = { get matches() { return motionReduced() } }
export function arena(canvas) {
  const bg = document.createElement('canvas')
  bg.width = canvas.width = W
  bg.height = canvas.height = H
  let events = [],
    scene = null
  return function draw(s, t, news, reset, place = scene ?? 'city') {
    if (reset) events = []
    if (place !== scene) {
      scene = place
      use(bg.getContext('2d'))
      scenery(place)
    }
    events = events.filter((e) => t - e.start < 0.85)
    for (const e of news) events.push({ ...e, start: t })
    use(canvas.getContext('2d'))
    c.save()
    // A hard hit moves the frame a pixel or two. Reduced-motion settings skip it.
    const jolt = events.find(
      (e) => t - e.start < 0.22 && (e.type === 'stagger' || e.big || (e.type === 'hurt' && e.damage > 450)),
    )
    c.drawImage(bg, 0, 0)
    if (jolt && !still.matches) {
      const amp = jolt.type === 'stagger' ? 4 : 2
      c.translate(Math.round(Math.sin(t * 90) * amp), Math.round(Math.cos(t * 70) * (amp - 1)))
    }
    if (!still.matches && events.some((e) => e.type === 'stagger' && t - e.start < 0.12)) {
      c.fillStyle = '#fff6c888'
      c.fillRect(0, 0, W, H)
    }
    const f = s.foe
    for (let i = 0; i < 35; i++)
      box((i * 131 + t * 8) % W, 140 - ((i * 19 + t * 5) % 76), 1, 1, '#ffdc99')
    spots.forEach(([x, y], i) => {
      const isFoe = i === 3
      if (!isFoe && !s.team[i]) return
      const hit = events.some(
        (e) =>
          t - e.start < 0.13 && (isFoe ? e.type === 'hit' : e.type === 'hurt' && e.target === i),
      )
      if (isFoe && !f.hp) return
      const attacking = events.find((e) => e.type === 'hit' && e.source === i && t - e.start < 0.31)
      const swing = attacking ? Math.sin((t - attacking.start) * 10) : 0
      c.save()
      const kind = isFoe && s.enemy.sprite
      const small = kind && !foes[kind]
      c.translate(x + Math.round(swing * 12), y)
      box(
        small ? -22 : isFoe ? -78 : -16,
        small ? 34 : isFoe ? 38 : -1,
        small ? 44 : isFoe ? 156 : 32,
        small ? 4 : isFoe ? 7 : 3,
        '#100e21bb',
      )
      if (hit) c.translate(isFoe ? 2 : -3, 0)
      if (isFoe) {
        if (foes[kind]) {
          const big = s.enemy.grown ? 1.2 : 1
          c.translate(0, 38 - Math.round(38 * big))
          c.scale(big, big)
          foes[kind](t, { hit, danger: f.move.danger, down: !!f.stagger, foe: f, road: s.road })
        } else if (kind) mob(kind, t, f.move.danger)
        else warden(t, hit, f.move.danger, !!f.stagger)
        if (f.barrier) {
          c.globalAlpha = 0.65 + 0.13 * Math.sin(t * 6)
          const shell = [
            [-44, -24],
            [-7, -46],
            [30, -28],
            [30, 12],
            [-6, 35],
            [-44, 15],
            [-44, -24],
          ]
          for (let j = 1; j < shell.length; j++) ray(...shell[j - 1], ...shell[j], 2, '#b2faff')
          poly('#65caff30', ...shell.flat())
        }
      } else {
        const p = s.team[i]
        if (!p.hp) {
          c.globalAlpha = 0.55
          c.rotate(-Math.PI / 2)
        }
        hero(p, i, t, swing)
        if (p.hp) box(-8, 3, 16, 1, roles[p.role].color)
        if (p.hp && p.favor) {
          const y = -43 + Math.round(Math.sin(t * 5))
          poly('#ffd1f0', 0, y - 4, 4, y, 0, y + 4, -4, y)
        }
        if (p.hp && p.role === 'SEN') {
          ray(19, -35, 24, -16, 2, '#ffdb87')
          ray(24, -16, 17, -2, 2, '#ffdb87')
        }
      }
      c.restore()
    })
    const block = events.find((e) => e.type === 'block' && t - e.start < 0.48)
    if (s.sentry !== null || block) {
      c.save()
      const flash = block ? 1 - (t - block.start) / 0.48 : 0
      c.globalAlpha = block ? flash : 0.8 + Math.sin(t * 9) * 0.17
      poly('#66eeff55', 198, 95, 220, 113, 227, 137, 219, 167, 199, 186, 205, 138)
      const points = [
        [198, 95],
        [220, 113],
        [227, 137],
        [219, 167],
        [199, 186],
      ]
      for (let i = 1; i < points.length; i++) {
        ray(...points[i - 1], ...points[i], 3, '#52cff5')
        ray(...points[i - 1], ...points[i], 1, '#fffeda')
      }
      if (block) {
        ray(405, 127, 227, 137, 8, '#ff6135')
        ray(405, 129, 227, 139, 4, '#ffedaf')
        for (let i = 0; i < 16; i++) {
          const dx = Math.cos(i * 2.4),
            dy = Math.sin(i * 2.4),
            d = 45 * (1 - flash)
          ray(228 + dx * d, 137 + dy * d, 228 + dx * (d + 9), 137 + dy * (d + 9), 2, '#fff3ac')
        }
      }
      c.restore()
    }
    for (const e of events) {
      const a = (t - e.start) / 0.85
      c.save()
      c.globalAlpha = Math.min(1, 3 * (1 - a))
      if (e.type === 'shift' && a < 0.52) {
        for (let i = 0; i < s.team.length; i++) {
          const [x, y] = spots[i],
            color = roles[s.team[i].role].color
          for (let j = -3; j <= 3; j++) box(x + j * 6, y - 90 * a - ((j * j) % 3) * 8, 1, 12, color)
        }
      }
      if (e.type === 'road' || e.type === 'stagger') {
        const [x, y] = spots[e.type === 'road' ? e.source : 3]
        const shade = e.type === 'road' ? '#ffe9a8' : '#ffcf65'
        for (let j = 0; j < 14; j++) {
          const u = Math.cos(j * 0.449),
            v = Math.sin(j * 0.449),
            d = 14 + 60 * a
          ray(x + u * d, y - 14 + v * d, x + u * (d + 10), y - 14 + v * (d + 10), 2, shade)
        }
      }
      if (e.type === 'favor') {
        const [x, y] = spots[e.target]
        for (let j = 0; j < 8; j++)
          box(x - 14 + j * 4, y - 8 - 40 * a - (j % 3) * 6, 2, 5, '#ffd1f0')
      }
      if (['effect', 'dispel', 'cleanse', 'provoke', 'guard'].includes(e.type)) {
        const [x, y] = spots[e.source]
        const shade =
          e.enemy || e.type === 'dispel'
            ? '#cc98ff'
            : e.type === 'guard' || e.type === 'provoke'
              ? '#ffdc82'
              : '#84ffcb'
        if (e.enemy || e.type === 'dispel') {
          ray(x + 7, y - 18, 403, 127, 1, shade)
          disc(
            403 + Math.round(23 * Math.cos(a * 12)),
            127 + Math.round(23 * Math.sin(a * 12)),
            2,
            shade,
          )
        }
        for (let j = 0; j < 5; j++) box(x - 12 + j * 6, y - 36 * a - (j % 3) * 4, 2, 4, shade)
      }
      if (e.type === 'surge') {
        const [x, y] = e.lean === 'sin' ? spots[3] : spots[0]
        const shade = e.lean === 'sin' ? '#ff8d79' : '#ffe08a'
        for (let j = 0; j < 10; j++) {
          const u = Math.cos(j * 0.628),
            v = Math.sin(j * 0.628)
          ray(x + u * 8, y - 16 + v * 8, x + u * (18 + 28 * a), y - 16 + v * (18 + 28 * a), 2, shade)
        }
      }
      if ((e.damage || e.heal || e.overflow) && e.type !== 'surge') {
        const out = e.type === 'hit'
        const [x, y] = spots[out ? 3 : e.target]
        const staggered = out && s.foe.stagger
        const color = out ? (staggered ? '#ffcf65' : e.big ? '#fff4d6' : roles[e.role].color) : e.heal || e.overflow ? '#77ffac' : e.intercepted ? '#9ad7ff' : '#ff8d79'
        if (a < 0.23 && !e.heal && !e.overflow) {
          if (out) {
            const [u, v] = spots[e.source]
            ray(u + 10, v - 20, x - 6, y - 4, 1, color)
            ray(x - 18, y + 10, x + 7, y - 20, 2, '#fff4d6')
          } else if (!e.intercepted) ray(405, 127, x, y - 16, 3, '#ff6956')
        }
        const x0 = x + (out ? (e.source - 1) * 32 : 0),
          y0 = y - (out ? 41 : 39) - a * 22 + (out ? (e.id % 3) * 6 : 0)
        c.font = (e.big ? 'bold 16px' : staggered ? 'bold 13px' : 'bold 11px') + ' monospace'
        c.textAlign = 'center'
        c.lineWidth = 3
        const value = e.overflow && !e.heal
          ? 'OVER +' + compactNumber(e.overflow)
          : e.heal
            ? '+' + compactNumber(e.heal)
            : e.parried
              ? 'parry ' + compactNumber(e.damage)
              : out
                ? compactNumber(e.damage) + (staggered ? '!' : e.big ? '!' : '')
                : e.intercepted
                  ? 'shield ' + compactNumber(e.damage)
                  : '−' + compactNumber(e.damage)
        c.strokeStyle = ink
        c.strokeText(value, x0, y0)
        c.fillStyle = color
        c.fillText(value, x0, y0)
      }
      if (e.type === 'block' || e.type === 'effect') {
        const [x, y] = spots[e.type === 'block' ? e.source : e.enemy ? 3 : e.source]
        c.font = 'bold 11px monospace'
        c.textAlign = 'center'
        c.lineWidth = 3
        const word = e.type === 'block' ? 'BLOCK' : e.name
        c.strokeStyle = ink
        c.strokeText(word, x, y - 52 - a * 16)
        c.fillStyle = e.type === 'block' ? '#9ad7ff' : e.enemy ? '#cc98ff' : '#84ffcb'
        c.fillText(word, x, y - 52 - a * 16)
      }
      c.restore()
    }
    c.restore()
  }
}

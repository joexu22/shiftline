// Everything that stands on the terraces. The origin is the foe spot; the road is at y = 38.
// state: { hit, danger, down, foe, road }
import { ink, c, box, poly, disc, ray } from './pixel.js'
const bobbing = (t, v = 3, r = 2) => Math.round(Math.sin(t * v) * r)
const eye = ({ danger, down }) => (down ? '#ffdb62' : danger ? '#ff4b3a' : '#7ecbff')

export const foes = {
  watch(t, s) {
    const y = bobbing(t, 2, 1) + (s.down ? 5 : 0)
    for (const x of [-13, 4]) {
      box(x, 16, 10, 22, ink)
      box(x + 2, 16, 6, 19, '#8b8299')
    }
    c.translate(0, y)
    poly(ink, -22, 20, -18, -16, 18, -16, 22, 20)
    poly('#b9ad9c', -19, 18, -15, -13, 15, -13, 19, 18)
    poly('#8f8478', 4, 18, 6, -13, 15, -13, 19, 18)
    box(-15, 0, 30, 3, '#5f5668')
    box(-12, -34, 24, 20, ink)
    box(-10, -32, 20, 16, '#cfc3ae')
    box(-10, -26, 20, 5, ink)
    box(-6, -25, 4, 3, eye(s))
    box(3, -25, 4, 3, eye(s))
    poly('#a34e36', -2, -34, 2, -46, 12, -38, 4, -32)
    const lift = s.danger ? -9 : 0
    ray(-30, 34 + lift, -30, -44 + lift, 3, ink)
    ray(-29, 34 + lift, -29, -44 + lift, 1, '#c89a5a')
    poly('#dfe7f2', -36, -38 + lift, -29, -56 + lift, -23, -38 + lift, -29, -30 + lift)
    box(-32, 2 + lift, 14, 6, ink)
  },
  arch(t, s) {
    const lean = s.down ? 6 : 0
    for (const d of [-1, 1]) {
      const x = d * 42
      box(x - 19, -48 + lean, 38, 86 - lean, ink)
      box(x - 16, -45 + lean, 32, 80 - lean, '#b0a290')
      box(x - 16, -45 + lean, 9, 80 - lean, '#d3c6b0')
      for (let j = -36; j < 34; j += 12) box(x - 16, j + lean, 32, 2, '#6d6375')
    }
    box(-68, -68 + lean, 136, 30, ink)
    box(-65, -65 + lean, 130, 24, '#c2b49f')
    box(-65, -65 + lean, 130, 6, '#e6dac3')
    for (let x = -66; x < 60; x += 22) {
      box(x, -78 + lean, 14, 13, ink)
      box(x + 2, -76 + lean, 10, 11, '#c2b49f')
    }
    const drop = s.danger ? Math.round(6 + 6 * Math.sin(t * 7)) : 0
    box(-24, -38, 48, 76, '#17142a')
    for (let x = -20; x < 24; x += 10) box(x, -38 + drop, 4, 60, '#6b6480')
    for (let y = -30; y < 24; y += 13) box(-22, y + drop, 44, 3, '#8b84a0')
    const e = eye(s)
    disc(0, -10 + lean, 13, ink)
    disc(0, -10 + lean, 10, e)
    disc(0, -10 + lean, 6, ink)
    disc(bobbing(t, 1, 2), -10 + lean, 3, '#fff8d8')
  },
  moth(t, s) {
    c.translate(0, bobbing(t, 4, 4) + (s.down ? 12 : -4))
    const flap = Math.round(Math.sin(t * (s.down ? 3 : 11)) * 7)
    for (const d of [-1, 1]) {
      poly(ink, d * 4, -6, d * 36, -32 + flap, d * 46, -10 + flap, d * 24, 6, d * 32, 24 - flap, d * 8, 16)
      poly('#e58fc0', d * 5, -5, d * 34, -28 + flap, d * 42, -11 + flap, d * 22, 4)
      poly('#a2446a', d * 6, 4, d * 22, 6, d * 28, 21 - flap, d * 9, 13)
      disc(d * 29, -15 + flap, 6, '#fff0d6')
      disc(d * 29, -15 + flap, 3, eye(s))
      ray(d * 3, -20, d * 12, -35, 1, ink)
      disc(d * 12, -35, 2, '#ffd98c')
    }
    disc(0, -12, 9, ink)
    disc(0, -12, 7, '#fff0d6')
    poly(ink, -6, -5, 6, -5, 3, 24, -3, 24)
    poly('#d9a3c4', -4, -4, 4, -4, 2, 21, -2, 21)
    box(-4, -14, 3, 3, ink)
    box(2, -14, 3, 3, ink)
  },
  ledger(t, s) {
    c.translate(0, bobbing(t, 2, 4) + (s.down ? 16 : 0))
    const shut = s.danger ? 14 + bobbing(t, 8, 3) : 0
    for (const d of [-1, 1]) {
      poly(ink, 0, -36, d * (70 - shut), -52 - shut / 2, d * (74 - shut), 22 - shut / 2, 0, 32)
      poly('#a2446a', 0, -33, d * (67 - shut), -48 - shut / 2, d * (70 - shut), 19 - shut / 2, 0, 29)
      poly('#f9edd2', d * 2, -31, d * (61 - shut), -43 - shut / 2, d * (64 - shut), 14 - shut / 2, d * 2, 25)
      for (let j = 0; j < 7; j++) ray(d * 9, -23 + j * 7, d * (53 - shut - ((j * 7) % 15)), -31 + j * 7, 1, j === 3 ? '#d23c3c' : '#8a7a78')
    }
    box(-3, -36, 6, 68, '#6e2947')
    const e = eye(s)
    disc(0, -6, 15, ink)
    disc(0, -6, 12, '#fff8e4')
    disc(bobbing(t, 1, 4), -6, 7, e)
    disc(bobbing(t, 1, 4), -6, 3, ink)
    ray(-46, 34, -24, 14, 2, '#f2b84b')
    poly('#5a3a8a', -26, 16, -6, -2, -18, 20)
  },
  crow(t, s) {
    c.translate(0, bobbing(t, 5, 3) + (s.down ? 12 : 0))
    const flap = Math.round(Math.sin(t * 7) * 11)
    for (const d of [-1, 1]) {
      poly(ink, d * 6, -8, d * 34, -30 + flap, d * 54, -12 + flap, d * 40, -8 + flap, d * 44, 6 + flap / 2, d * 28, 2, d * 22, 14, d * 6, 10)
      poly('#54405f', d * 8, -6, d * 34, -25 + flap, d * 44, -14 + flap, d * 24, -2)
    }
    poly(ink, -14, -14, 10, -18, 16, 10, 6, 24, 22, 36, -4, 28, -14, 12)
    poly('#3a2b45', -10, -11, 8, -14, 12, 9, 2, 20, -10, 10)
    disc(-10, -21, 11, ink)
    disc(-10, -22, 8, '#54405f')
    poly('#f2a13c', -19, -24, -36, -17, -18, -15)
    disc(-13, -24, 3, eye(s))
    box(-14, -25, 1, 1, 'white')
    poly('#e0563a', -4, -10, 6, -13, 10, -4, 0, -2)
    ray(-4, 26, -7, 37, 2, '#f2a13c')
    ray(4, 26, 5, 37, 2, '#f2a13c')
  },
  volley(t, s) {
    const down = s.down ? 6 : 0
    box(-62, 24, 124, 14, ink)
    box(-59, 27, 118, 5, '#8a5434')
    for (const x of [-48, 0, 48]) {
      disc(x, 32, 8, ink)
      disc(x, 32, 5, '#c98a4a')
      disc(x, 32, 2, ink)
    }
    for (let i = 2; i >= 0; i--) {
      const y = -46 + i * 25 + down
      const draw = s.danger ? 7 : 0
      box(-46, y, 100, 17, ink)
      box(-43, y + 3, 94, 10, ['#a34e36', '#8b3f34', '#74352f'][i])
      box(-43, y + 3, 94, 3, '#e08a4a')
      for (let j = 0; j < 4; j++) {
        const x = -32 + j * 22
        poly('#cdd6e6', x - 14 + draw, y + 8, x - 6 + draw, y + 4, x - 6 + draw, y + 12)
        ray(x - 6 + draw, y + 8, x + 7 + draw, y + 8, 2, '#f4e3bd')
        ray(x - 4, y - 5, x + 3 + draw, y + 8, 1, '#ffcf65')
        ray(x + 3 + draw, y + 8, x - 4, y + 21, 1, '#ffcf65')
      }
    }
    box(48, -62 + down, 5, 92, ink)
    poly('#e0563a', 53, -60 + down, 78, -54 + down + bobbing(t, 5), 53, -42 + down)
    disc(4, -56 + down, 11, ink)
    disc(4, -56 + down, 8, eye(s))
    box(3, -62 + down, 2, 7, ink)
    box(3, -57 + down, 6, 2, ink)
  },
  snail(t, s) {
    const crawl = bobbing(t, 3, 2)
    poly(ink, -44 + crawl, 38, -38 + crawl, 20, -20, 14, 44, 24, 54, 38)
    poly('#9fb8c4', -40 + crawl, 35, -35 + crawl, 23, -18, 17, 42, 27, 48, 35)
    if (!s.down)
      for (const x of [-36, -28]) {
        ray(x + crawl, 22, x - 5 + crawl, 1, 3, ink)
        ray(x + 1 + crawl, 22, x - 4 + crawl, 2, 1, '#9fb8c4')
        disc(x - 4 + crawl, -1, 4, ink)
        disc(x - 4 + crawl, -1, 2, eye(s))
      }
    disc(12, -4, 31, ink)
    disc(12, -4, 28, '#3b5f8a')
    disc(14, -3, 22, '#6d95b8')
    disc(15, -2, 16, '#3b5f8a')
    disc(16, -1, 10, '#a9cbdc')
    disc(17, 0, 5, '#3b5f8a')
    box(-10, -36, 28, 17, ink)
    box(-8, -34, 24, 13, '#fff7e4')
    ray(-8, -34, 4, -26, 1, '#b3a48a')
    ray(15, -34, 4, -26, 1, '#b3a48a')
    disc(4, -26, 3, '#d23c3c')
  },
  seal(t, s) {
    c.translate(0, bobbing(t, 1.6, 2) + (s.down ? 8 : 0))
    for (const x of [-46, 34]) {
      box(x, 20, 13, 18, ink)
      box(x + 3, 20, 7, 15, '#8a5434')
    }
    box(-66, -46, 132, 74, ink)
    box(-62, -42, 124, 66, '#f7ecd4')
    poly('#dccba6', -62, 24, -8, -14, 8, -14, 62, 24)
    poly('#fffaf0', -62, -42, 62, -42, 0, 6)
    ray(-62, -42, 0, 6, 2, '#a8946f')
    ray(61, -42, 0, 6, 2, '#a8946f')
    const e = eye(s)
    disc(0, 2, 22, ink)
    disc(0, 2, 19, '#b3262f')
    disc(-2, 0, 14, '#e0484a')
    disc(0, 2, 9, '#8d1c28')
    disc(0, 2, 6, e)
    disc(bobbing(t, 1, 2), 2, 2, ink)
    for (const [x, h] of [[-13, 12], [4, 18], [14, 9]]) {
      const drip = s.danger ? bobbing(t + x, 6, 4) : 0
      box(x, 16, 5, h + drip, '#b3262f')
      disc(x + 2, 16 + h + drip, 3, '#e0484a')
    }
  },
  jar(t, s) {
    c.translate(0, bobbing(t, 3, 1) + (s.down ? 3 : 0))
    for (const x of [-14, 7]) box(x, 30, 8, 8, ink)
    poly(ink, -18, -22, 18, -22, 30, 4, 22, 33, -22, 33, -30, 4)
    poly('#4f9a86', -15, -20, 15, -20, 26, 4, 19, 30, -19, 30, -26, 4)
    poly('#8fd0ae', -13, -19, -4, -19, -12, 26, -18, 26, -24, 4)
    box(-19, -31, 38, 11, ink)
    box(-16, -28, 32, 6, '#e8c56a')
    const open = s.danger || s.down ? 11 : 6
    box(-15, 6, 30, open + 4, ink)
    for (let x = -12; x < 12; x += 6) {
      box(x, 7, 4, 3, '#fff3da')
      box(x + 2, 6 + open, 4, 3, '#fff3da')
    }
    disc(-8, -6, 5, ink)
    disc(9, -6, 5, ink)
    disc(-8, -6, 3, eye(s))
    disc(9, -6, 3, eye(s))
    for (let i = 0; i < 4; i++) {
      const y = -36 - ((t * 14 + i * 9) % 24)
      disc(-12 + i * 8, y, 2, '#ffdf7a')
    }
  },
  keeper(t, s) {
    c.translate(0, bobbing(t, 2, 3) + (s.down ? 10 : 0))
    poly(ink, -34, 38, -22, -34, 22, -34, 34, 38)
    poly('#23564f', -30, 36, -19, -31, 19, -31, 30, 36)
    poly('#2f7a69', -30, 36, -19, -31, -6, -31, -12, 36)
    for (const d of [-1, 1]) {
      const swing = bobbing(t + d, 2.5, 5) - (s.danger || s.foe.move.toll ? 14 : 0)
      ray(d * 18, -20, d * 48, -14 + swing, 7, ink)
      ray(d * 18, -19, d * 48, -13 + swing, 4, '#2f7a69')
      disc(d * 54, -12 + swing, 12, ink)
      disc(d * 54, -12 + swing, 9, '#f0c25a')
      disc(d * 54, -12 + swing, 4, ink)
      box(d * 54 - 3, -2 + swing, 6, 34, ink)
      box(d * 54 - 1, -2 + swing, 3, 31, '#f0c25a')
      box(d * 54, 18 + swing, 10, 4, '#f0c25a')
      box(d * 54, 26 + swing, 8, 4, '#f0c25a')
    }
    disc(0, -43, 17, ink)
    disc(0, -43, 14, '#e8dfc4')
    poly(ink, -4, -49, 4, -49, 2, -40, 5, -31, -5, -31, -2, -40)
    disc(0, -48, 6, ink)
    disc(0, -48, 3, eye(s))
    for (let i = 0; i < 4; i++) {
      box(-20 + i * 11, -4, 7, 13, ink)
      box(-19 + i * 11, -1, 5, 9, i ? '#4b6f77' : '#c06cf0')
    }
  },
  stove(t, s) {
    c.translate(0, bobbing(t, 5, 1) + (s.down ? 3 : 0))
    for (const x of [-22, 14]) box(x, 28, 9, 10, ink)
    box(8, -52, 13, 26, ink)
    box(10, -50, 9, 24, '#6b5a72')
    for (let i = 0; i < 4; i++) disc(15 + bobbing(t + i, 3, 3), -56 - ((t * 16 + i * 8) % 30), 3, '#b8a7b888')
    box(-30, -28, 60, 58, ink)
    box(-27, -25, 54, 52, '#5a4a63')
    box(-27, -25, 54, 6, '#8d7a94')
    const open = s.down
    box(-20, -4, 40, 26, ink)
    if (open) {
      box(-18, -2, 36, 22, '#ff8a3c')
      for (let i = 0; i < 6; i++) poly('#ffe08a', -17 + i * 6, 20, -14 + i * 6, 6 - bobbing(t + i, 9, 4), -11 + i * 6, 20)
    } else {
      box(-18, -2, 36, 22, '#3a2d42')
      for (let i = 0; i < 4; i++) box(-14 + i * 8, 3, 4, 12, s.danger ? '#ff5c42' : '#ff8a3c')
    }
    disc(-12, -13, 5, ink)
    disc(12, -13, 5, ink)
    disc(-12, -13, 3, eye(s))
    disc(12, -13, 3, eye(s))
  },
  pantry(t, s) {
    const wide = s.down ? 20 : 0
    box(-62, -58, 124, 96, ink)
    box(-58, -54, 116, 88, '#ffb84a')
    for (const y of [-26, 2]) {
      box(-58, y, 116, 4, '#7a3f34')
      for (let x = -50; x < 52; x += 15) {
        disc(x, y - 6, 6, ['#c74934', '#f4ecd6', '#a2643a', '#7fa84a'][Math.abs(x + y) % 4])
        disc(x - 2, y - 8, 2, '#ffffffaa')
      }
    }
    box(-58, 28, 116, 6, '#7a3f34')
    for (const d of [-1, 1]) {
      const x = d > 0 ? wide : -58 - wide
      box(x - 1, -55, 60, 90, ink)
      box(x + 2, -52, 54, 84, '#4b3a55')
      box(x + 6, -47, 46, 34, '#6b5677')
      box(x + 6, -7, 46, 34, '#6b5677')
      for (const y of [-49, 27]) for (const u of [4, 50]) box(x + u, y, 3, 3, '#c9a0c0')
    }
    if (!s.down) {
      const e = eye(s)
      ray(-60, -34, 60, 18, 3, ink)
      ray(60, -34, -60, 18, 3, ink)
      for (let i = -5; i <= 5; i++) {
        box(i * 11 - 2, -10 + i * 4.6, 5, 3, '#b9b3c9')
        box(i * 11 - 2, -10 - i * 4.6, 5, 3, '#b9b3c9')
      }
      ray(-9, -22, -9, -10, 4, '#d8d3e4')
      ray(6, -22, 6, -10, 4, '#d8d3e4')
      box(-9, -25, 19, 5, '#d8d3e4')
      box(-18, -13, 36, 30, ink)
      box(-15, -10, 30, 24, '#e8b84a')
      box(-15, -10, 30, 5, '#ffe08a')
      disc(0, 0, 6, ink)
      disc(0, 0, 4, e)
      box(-2, 3, 4, 8, ink)
    }
  },
  mirror(t, s) {
    c.translate(0, bobbing(t, 2, 1) + (s.down ? 5 : 0))
    for (const x of [-10, 4]) {
      box(x, 14, 7, 24, ink)
      box(x + 2, 14, 3, 21, '#aab4dc')
    }
    poly(ink, -20, 20, -13, -18, 13, -18, 20, 20)
    poly('#6c74a6', -16, 18, -10, -15, 10, -15, 16, 18)
    poly('#dfe6ff', -9, 16, -5, -13, 1, -13, -3, 16)
    disc(0, -29, 13, ink)
    disc(0, -29, 10, '#dfe6ff')
    ray(-7, -25, 3, -37, 2, 'white')
    box(-8, -30, 16, 3, eye(s))
    const guard = s.down ? 24 : s.danger ? -8 : 0
    ray(-14, -6, -28, -8 + guard / 2, 4, ink)
    ray(-30, 4 + guard, -34, -52 + guard, 3, ink)
    ray(-29, 4 + guard, -33, -52 + guard, 1, '#ffffff')
    box(-37, -4 + guard, 14, 3, '#ffcf65')
  },
  fourth(t, s) {
    const y = bobbing(t, 1.4, 3) + (s.down ? 12 : 0)
    // Three chances hang behind it. Each dims when Len spends one.
    const spent = s.road?.done ? 3 : (s.road?.value ?? 0)
    for (let i = 0; i < 3; i++) {
      const x = -46 + i * 46,
        top = -66 + (i === 1 ? -9 : 0)
      const k = i < spent ? '#4a4f78' : '#ffe9a8'
      poly(ink, x - 5, top + 30, x, top - 4, x + 6, top + 30, x, top + 36)
      poly(k, x - 3, top + 29, x, top, x + 4, top + 29, x, top + 33)
      box(x - 7, top + 30, 15, 3, k)
    }
    c.translate(0, y)
    poly(ink, -30, 38, -16, -20, 16, -20, 34, 38)
    poly('#f4f0e6', -26, 36, -13, -17, 13, -17, 29, 36)
    poly('#c7c3df', 4, 36, 5, -17, 13, -17, 29, 36)
    box(-3, -16, 5, 50, '#c9b27c')
    poly(ink, -20, -20, 0, -28, 20, -20, 26, -4, 12, -12, -12, -12, -26, -4)
    poly('#c9b27c', -17, -19, 0, -25, 17, -19, 21, -9, 10, -14, -10, -14, -21, -9)
    disc(0, -36, 13, ink)
    disc(0, -36, 10, '#ffffff')
    poly('#dfe6ff', 0, -46, 10, -36, 0, -26)
    box(-7, -37, 5, 2, eye(s))
    box(3, -37, 5, 2, eye(s))
    const r = s.down ? 30 : s.danger ? -26 : 0
    ray(-18, -12, -38, -18 + r / 2, 6, ink)
    ray(-18, -11, -38, -17 + r / 2, 3, '#f4f0e6')
    ray(-38, -14 + r / 2, -80, -32 + r, 4, ink)
    ray(-38, -13 + r / 2, -80, -31 + r, 2, s.danger ? '#ff9a8a' : '#ffffff')
  },
  crab(t, s) {
    const y = bobbing(t, 4, 2) + (s.down ? 6 : 0)
    for (const d of [-1, 1])
      for (const [i, u] of [30, 38, 44].entries()) {
        ray(d * 18, 18 + y, d * u, 12 + i * 5, 4, ink)
        ray(d * u, 12 + i * 5, d * (u + 5), 37, 3, ink)
        ray(d * 18, 18 + y, d * u, 12 + i * 5, 2, '#c45a4c')
      }
    c.translate(0, y)
    const up = s.danger ? -16 : 0
    for (const d of [-1, 1]) {
      ray(d * 24, 4, d * 44, -8 + up, 6, ink)
      ray(d * 24, 4, d * 44, -8 + up, 3, '#d9685a')
      poly(ink, d * 38, -8 + up, d * 42, -30 + up, d * 60, -32 + up, d * 52, -20 + up, d * 64, -18 + up, d * 58, -2 + up)
      poly('#e8806c', d * 41, -9 + up, d * 45, -27 + up, d * 55, -29 + up, d * 48, -17 + up, d * 60, -16 + up, d * 55, -5 + up)
    }
    poly(ink, -34, 18, -30, -8, -14, -20, 14, -20, 30, -8, 34, 18, 18, 28, -18, 28)
    poly('#d9685a', -31, 17, -27, -6, -13, -17, 13, -17, 27, -6, 31, 17, 17, 25, -17, 25)
    // Salt has grown over it like plate.
    poly('#f4e9da', -26, 4, -24, -6, -12, -16, 12, -16, 24, -6, 26, 4, 10, -2, 0, 5, -12, -1)
    poly('#ffffff', -20, -5, -11, -14, 0, -14, -8, -5)
    for (const x of [-9, 6]) {
      box(x, -30, 4, 12, ink)
      disc(x + 1, -31, 4, ink)
      disc(x + 1, -31, 2, eye(s))
    }
    for (let i = 0; i < 5; i++) box(-9 + i * 4, 16, 2, 5, ink)
  },
  jelly(t, s) {
    const q = Math.round(Math.sin(t * 2.6) * 3),
      w = 36 + q,
      h = 44 - q
    c.translate(0, s.down ? 8 : 0)
    poly(ink, -w, 38, -w + 2, 38 - h * 0.6, -w * 0.55, 38 - h, w * 0.55, 38 - h, w - 2, 38 - h * 0.6, w, 38)
    c.globalAlpha *= 0.94
    poly('#3f8f93', -w + 3, 36, -w + 5, 38 - h * 0.58, -w * 0.52, 41 - h, w * 0.52, 41 - h, w - 5, 38 - h * 0.58, w - 3, 36)
    poly('#6fc6b8', -w + 6, 24, -w + 7, 38 - h * 0.58, -w * 0.5, 43 - h, w * 0.2, 43 - h, -w * 0.3, 30 - h * 0.4)
    poly('#d6f7e6', -w * 0.6, 36 - h * 0.55, -w * 0.42, 45 - h, -w * 0.1, 45 - h, -w * 0.38, 38 - h * 0.6)
    c.globalAlpha = 1
    // Things that settled.
    box(12, 20, 9, 5, '#2a5f6a')
    disc(-15, 24, 4, '#2a5f6a')
    ray(4, 28, 16, 31, 2, '#e8dcc0')
    disc(20, 8, 2, '#ffcf65')
    for (const x of [-10, 8]) {
      disc(x, 12 - (h - 44) / 2, 6, ink)
      disc(x, 12 - (h - 44) / 2, 4, eye(s))
      box(x, 9 - Math.round((h - 44) / 2), 2, 3, '#ffffff')
    }
    if (s.danger) for (let i = 0; i < 5; i++) ray(-24 + i * 12, 38 - h, -30 + i * 15, 24 - h - bobbing(t + i, 7, 5), 2, '#6fc6b8')
  },
  hermit(t, s) {
    const out = s.foe.phase > 0
    const y = bobbing(t, 1.8, 2) + (s.down ? 7 : 0) - (s.danger && !out ? 12 : 0)
    for (const d of [-1, 1])
      for (const [i, u] of [34, 46, 56].entries()) {
        ray(d * 22, 20, d * u, 8 + i * 6, 5, ink)
        ray(d * u, 8 + i * 6, d * (u + 6), 37, 4, ink)
        ray(d * 22, 20, d * u, 8 + i * 6, 3, '#b8604e')
      }
    const lift = s.danger && out ? -18 : bobbing(t, 2.4, 3)
    for (const d of [-1, 1]) {
      const reach = out ? 14 : 0
      ray(d * 26, 16, d * (50 + reach), -2 + lift, 8, ink)
      ray(d * 26, 16, d * (50 + reach), -2 + lift, 5, '#b8604e')
      const u = d * (54 + reach)
      poly(ink, u - d * 8, 4 + lift, u - d * 6, -26 + lift, u + d * 14, -30 + lift, u + d * 6, -14 + lift, u + d * 20, -12 + lift, u + d * 14, 8 + lift)
      poly('#d9785e', u - d * 5, 2 + lift, u - d * 3, -23 + lift, u + d * 9, -26 + lift, u + d * 2, -11 + lift, u + d * 16, -9 + lift, u + d * 11, 5 + lift)
    }
    // The soft part, which it would rather nobody saw.
    poly(ink, -26, 32, -22, 8, 22, 8, 26, 32)
    poly('#e39a80', -23, 30, -19, 10, 19, 10, 23, 30)
    for (const x of [-9, 7]) {
      disc(x, 18, 5, ink)
      disc(x, 18, 3, eye(s))
    }
    c.translate(0, y)
    if (out) {
      // Half the bell has gone, and it keeps hold of the rest.
      poly(ink, -30, 6, -22, -48, -8, -62, 4, -58, -2, -40, 8, -28, 0, -14, 10, 6)
      poly('#a8792e', -27, 3, -19, -46, -7, -58, 0, -55, -6, -40, 3, -28, -4, -14, 5, 3)
      poly('#d9a441', -22, 2, -15, -44, -8, -50, -12, 2)
      for (let i = 0; i < 4; i++) box(14 + i * 6, -30 + ((t * 30 + i * 11) % 40), 3, 3, '#d9a441')
      return
    }
    disc(0, -66, 8, ink)
    disc(0, -66, 4, '#d9a441')
    poly(ink, -42, 14, -34, -6, -26, -46, -12, -62, 12, -62, 26, -46, 34, -6, 42, 14)
    poly('#a8792e', -38, 10, -31, -6, -23, -45, -11, -58, 11, -58, 23, -45, 31, -6, 38, 10)
    poly('#d9a441', -29, 6, -24, -8, -18, -43, -10, -54, -3, -54, -9, -42, -14, 6)
    poly('#ffdf8a', -23, 2, -18, -12, -14, -40, -9, -46, -11, -20, -17, 2)
    poly('#5d8a78', 12, -40, 22, -36, 26, -14, 16, -20)
    poly('#5d8a78', -6, -6, 8, -10, 14, 2, -2, 4)
    box(-30, -12, 61, 4, '#6e4a1a')
    box(-24, -38, 49, 3, '#6e4a1a')
    box(-40, 9, 80, 5, '#6e4a1a')
    if (s.foe.move?.name === 'It rings' || s.danger)
      for (let i = 0; i < 3; i++) {
        const r = 50 + ((t * 40 + i * 16) % 48)
        c.globalAlpha = Math.max(0, 1 - (r - 50) / 48) * 0.6
        for (const d of [-1, 1]) ray(d * r, -34, d * (r + 5), -14, 2, '#ffe9a8'), ray(d * (r + 5), -14, d * r, 6, 2, '#ffe9a8')
      }
    c.globalAlpha = 1
  },
}

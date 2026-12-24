// The title: seven small people on a stair, under a mountain.
import { hero } from './arena.js'
import { use, box, poly, disc, c } from './pixel.js'
import { cast, order } from './campaign.js'

const W = 320,
  H = 180
function backdrop() {
  const sky = ['#0d0b1f', '#1a1536', '#2f1f4d', '#5a2f5e', '#96465f', '#d9745a']
  sky.forEach((k, i) => box(0, i * 22, W, 23, k))
  // Dithered bands, the way old hardware faked a gradient.
  sky.slice(1).forEach((k, i) => {
    for (let x = 0; x < W; x += 4) {
      box(x, (i + 1) * 22 - 2, 2, 2, k)
      box(x + 2, (i + 1) * 22 - 6, 2, 2, k)
    }
  })
  disc('#ffe2a0', 226, 34, 11)
  poly('#241a3d', 60, 140, 200, 18, 330, 140)
  poly('#352449', 200, 18, 232, 48, 212, 62, 240, 140, 330, 140)
  poly('#f1dcc6', 200, 18, 216, 33, 206, 38, 198, 32, 190, 40, 184, 32)
  poly('#1a132e', -20, 140, 50, 74, 128, 140)
  // Seven lit terraces on the mountain.
  for (let i = 0; i < 7; i++) {
    const y = 126 - i * 14,
      half = (y - 18) * 0.92
    box(200 - half * 0.72, y, half * 1.5, 2, '#5d3f66')
    box(190 + (i % 2 ? 16 : -10), y - 4, 3, 4, '#ffcf65')
  }
  box(0, 138, W, H - 138, '#120e22')
  for (let i = 0; i < 9; i++) {
    const y = 172 - i * 4
    box(i * 36, y, W, 4, i % 2 ? '#3a2d4b' : '#443556')
    box(i * 36, y, W, 1, '#6b5674')
  }
}
export function titleScene(canvas, up) {
  canvas.width = W
  canvas.height = H
  const back = document.createElement('canvas')
  back.width = W
  back.height = H
  use(back.getContext('2d'))
  backdrop()
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const to = canvas.getContext('2d')
  let last = 0
  const frame = (now) => {
    if (!canvas.isConnected) return
    if (!still) requestAnimationFrame(frame)
    // Twelve frames a second, like the games this one remembers.
    if (now - last < 83) return
    last = now
    const t = still ? 0 : now / 1000
    use(to)
    c.drawImage(back, 0, 0)
    for (let i = 0; i < 34; i++)
      if ((i * 7 + Math.floor(t * 2)) % 9) box((i * 61) % W, (i * 29) % 62, 1, 1, '#fff4d6')
    for (let i = 0; i < 16; i++)
      box((i * 47 + t * 5) % W, 170 - ((i * 19 + t * 9) % 110), 1, 1, '#ff9a5a')
    order.forEach((id, i) => {
      const x = 30 + i * 41,
        rise = Math.min(8, Math.floor((x + 6) / 36))
      c.save()
      c.translate(x, 172 - rise * 4)
      c.scale(up ? 0.9 : 0.85, up ? 0.9 : 0.85)
      if (Math.floor(t * 2 + i * 0.6) % 4 === 0) c.translate(0, -1)
      hero(cast[id], i % 3, t)
      c.restore()
    })
  }
  requestAnimationFrame(frame)
}

export const ink = '#131126'
// The canvas every primitive draws on. Set it with use() before drawing.
export let c
export const use = (ctx) => (c = ctx)
export function box(x, y, w, h, k) {
  c.fillStyle = k
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
}
export function poly(k, ...a) {
  c.fillStyle = k
  c.beginPath()
  for (let i = 0; i < a.length; i += 2) c.lineTo(Math.round(a[i]), Math.round(a[i + 1]))
  c.closePath()
  c.fill()
}
export function disc(x, y, r, k) {
  for (let j = -r; j <= r; j++) {
    const w = Math.round(Math.sqrt(r * r - j * j))
    box(x - w, y + j, 2 * w + 1, 1, k)
  }
}
export function ray(x, y, u, v, w, k) {
  const n = Math.max(Math.abs(u - x), Math.abs(v - y), 1)
  for (let i = 0; i <= n; i++) box(x + ((u - x) * i) / n, y + ((v - y) * i) / n, w, w, k)
}

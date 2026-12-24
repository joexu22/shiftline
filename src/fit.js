// Scales whichever screen is showing so all of it fits the window, larger or smaller.
// Phones keep normal text size and scroll instead.
const SHEET = 1120
export function fit(el) {
  const now = +el.style.zoom || 1
  if (el.hidden) return
  // The world fills the window by itself, a whole number of pixels at a time.
  if (el.classList.contains('world')) return (el.style.zoom = 1)
  el.style.zoom = 1
  const w = el.offsetWidth,
    h = el.offsetHeight
  const full = Math.max(w, Math.min(SHEET, innerWidth * 0.96))
  const z =
    innerWidth <= 700
      ? 1
      : Math.max(0.5, Math.min(1.8, (innerHeight - 20) / h, (innerWidth * 0.98) / full))
  // Ignore tiny changes, so text appearing on screen never makes it shiver.
  el.style.zoom = Math.abs(z - now) < 0.012 && h * now <= innerHeight ? now : z
}
export function keepFitting(...all) {
  const every = () => all.forEach(fit)
  addEventListener('resize', every)
  const watch = new ResizeObserver(every)
  all.forEach((el) => {
    watch.observe(el)
    // Pictures change the height when they arrive.
    el.addEventListener('load', () => fit(el), true)
  })
  document.fonts?.ready.then(every)
}

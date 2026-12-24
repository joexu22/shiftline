// Levels: what a fighter earns, and what each level is worth. No DOM, no campaign.
export const CAP = 20
// Foes of level n are scaled by the same curves, so an even match stays an even match.
export const vigor = (level) => 1 + 0.06 * (level - 1)
export const force = (level) => 1 + 0.05 * (level - 1)
export const need = (level) => 80 + 40 * level
// Experience held on reaching a level. Fractions fall inside that level.
export function total(level) {
  const whole = Math.min(CAP, Math.floor(level))
  let sum = 0
  for (let n = 1; n < whole; n++) sum += need(n)
  return Math.round(sum + (whole < CAP ? (level - whole) * need(whole) : 0))
}
export function levelOf(xp) {
  let level = 1
  while (level < CAP && xp >= total(level + 1)) level++
  return level
}
// The climb expects a little over half a level from each fight.
export const pace = (fight) => 1 + 0.55 * fight
export const foeLevel = (fight) => Math.floor(pace(fight) + 1e-6)
export const worth = (fight, first) =>
  Math.round((total(pace(fight + 1)) - total(pace(fight))) * (first ? 1 : 0.5))
export const BENCH = 0.6
export const perks = [
  { level: 5, key: 'second', name: 'Second nature', tip: (r) => `${r.second} becomes 15% stronger.` },
  { level: 8, key: 'third', name: 'New trick', tip: (r) => `Learns ${r.third}. No more 25% penalty.` },
  { level: 11, key: 'home', name: 'Calling', tip: (r) => `${r.home} rises from 15% to 25% stronger.` },
]
export const has = (key, level) => level >= perks.find((p) => p.key === key).level

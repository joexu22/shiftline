// Deterministic enemy affixes for Depth 2–10. No DOM, no overworld state.
function rng(seed) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const FOE_AFFIXES = {
  armored: { name: 'Armored', tip: 'Takes less damage until it staggers.' },
  frenzy: { name: 'Frenzy', tip: 'Casts faster and hits harder.' },
  volatile: { name: 'Volatile', tip: 'Marked casts deal extra damage.' },
  vampiric: { name: 'Vampiric', tip: 'Heals from the damage it deals.' },
  barrier: { name: "Warden's Barrier", tip: 'Opens the fight behind a Barrier.' },
  quickcast: { name: 'Quickcast', tip: 'Every cast comes sooner.' },
}
const KEYS = Object.keys(FOE_AFFIXES)

export function affixCount(depth = 0) {
  const d = Math.max(0, depth | 0)
  if (d < 2) return 0
  if (d < 4) return 1
  if (d < 7) return 2
  return 3
}

export function foeSeed(enemy, depth = 0) {
  const text = `${enemy?.kind ?? ''}|${enemy?.name ?? ''}|${enemy?.level ?? 0}|${depth | 0}`
  let h = 2166136261
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619)
  return h >>> 0
}

export function rollFoeAffixes(enemy, depth = 0, seed = foeSeed(enemy, depth)) {
  const n = affixCount(depth)
  if (!n) return []
  const rand = rng(seed)
  const pool = [...KEYS]
  const picked = []
  while (picked.length < n && pool.length) {
    const i = Math.floor(rand() * pool.length)
    picked.push(pool.splice(i, 1)[0])
  }
  return picked
}

function cloneMoves(moves) {
  if (Array.isArray(moves)) return moves.map((move) => ({ ...move }))
  return Object.fromEntries(Object.entries(moves ?? {}).map(([k, move]) => [k, { ...move }]))
}

function eachMove(moves, fn) {
  if (Array.isArray(moves)) moves.forEach(fn)
  else Object.values(moves ?? {}).forEach(fn)
}

export function applyFoeAffixes(enemy, depth = 0, seed = foeSeed(enemy, depth)) {
  const keys = rollFoeAffixes(enemy, depth, seed)
  enemy.affixes = keys.map((key) => ({ key, ...FOE_AFFIXES[key] }))
  if (!keys.length) return enemy
  enemy.moves = cloneMoves(enemy.moves)
  if (keys.includes('armored')) enemy.armor = (enemy.armor ?? 1) * 0.82
  if (keys.includes('frenzy')) {
    enemy.castRate = (enemy.castRate ?? 1) * 1.22
    eachMove(enemy.moves, (move) => {
      move.power = Math.round(move.power * 1.12)
    })
  }
  if (keys.includes('volatile')) enemy.volatile = 1.28
  if (keys.includes('vampiric')) enemy.vamp = 0.18
  if (keys.includes('barrier')) enemy.startBarrier = Math.max(enemy.startBarrier ?? 0, 10)
  if (keys.includes('quickcast')) {
    eachMove(enemy.moves, (move) => {
      move.time = Math.max(2.2, Math.round(move.time * 0.82 * 10) / 10)
    })
  }
  return enemy
}

export const affixBadges = (enemy) =>
  (enemy?.affixes ?? [])
    .map((affix) => `<span class="affix" title="${affix.tip}">${affix.name}</span>`)
    .join('')

// Ember Runes: sockets, fusion, and stat mods. No DOM.
export const RUNE_TIERS = ['minor', 'greater', 'radiant']
export const RUNES = {
  ashfire: { name: 'Ashfire', tip: 'Power' },
  quicksilver: { name: 'Quicksilver', tip: 'Speed and ATB' },
  aegis: { name: 'Aegis', tip: 'Max HP' },
  fracture: { name: 'Fracture', tip: 'Stagger and chain' },
  leech: { name: 'Leech', tip: 'Sustain' },
  resonance: { name: 'Resonance', tip: 'Ember synergy' },
  gilded: { name: 'Gilded', tip: 'Coins and shards' },
}
const TIER_SCALE = { minor: 1, greater: 2, radiant: 3 }
const RUNE_KEYS = Object.keys(RUNES)

export const runeId = (key, tier) => `${key}:${tier}`
export function parseRune(id) {
  const [key, tier] = String(id ?? '').split(':')
  if (!RUNES[key] || !RUNE_TIERS.includes(tier)) return null
  return { key, tier, id: runeId(key, tier) }
}
export function runeName(id) {
  const rune = parseRune(id)
  if (!rune) return 'Empty'
  return `${rune.tier[0].toUpperCase()}${rune.tier.slice(1)} ${RUNES[rune.key].name}`
}
export function socketCount(item) {
  if (item?.rarity === 'mythic') return 2
  if (item?.rarity === 'rare') return 1
  return 0
}
export function validRunes(item) {
  if (item?.runes == null) return true
  if (!Array.isArray(item.runes) || item.runes.length > socketCount(item)) return false
  return item.runes.every((id) => id == null || !!parseRune(id))
}
export function normalizeRunes(item) {
  const n = socketCount(item)
  const kept = Array.isArray(item.runes) ? item.runes.filter((id) => id == null || parseRune(id)).slice(0, n) : []
  while (kept.length < n) kept.push(null)
  item.runes = kept
  return item
}
export function runeMods(id) {
  const rune = parseRune(id)
  if (!rune) return null
  const n = TIER_SCALE[rune.tier]
  if (rune.key === 'ashfire') return { atk: 8 * n, name: runeName(id) }
  if (rune.key === 'quicksilver') return { chg: 4 * n, name: runeName(id) }
  if (rune.key === 'aegis') return { hp: 36 * n, name: runeName(id) }
  if (rune.key === 'fracture') return { stagger: 0.8 * n, chain: 0.18 * n, name: runeName(id) }
  if (rune.key === 'leech') return { mend: 2 * n, name: runeName(id) }
  if (rune.key === 'resonance') return { chain: 0.03 * n, name: runeName(id) }
  if (rune.key === 'gilded') return { purse: 0.02 * n, name: runeName(id) }
  return null
}
export function addRune(save, id, n = 1) {
  if (!parseRune(id)) return save
  save.runes ??= {}
  save.runes[id] = (save.runes[id] ?? 0) + n
  return save
}
export function validRuneBag(raw) {
  const bag = {}
  if (!raw || typeof raw !== 'object') return bag
  for (const [id, n] of Object.entries(raw)) {
    if (parseRune(id) && Number.isInteger(n) && n > 0) bag[id] = Math.min(99, n)
  }
  return bag
}
export function rollRune({ seed = 1, depth = 0, boss = false } = {}) {
  const n = (Number(seed) >>> 0) + depth * 17 + (boss ? 9 : 0)
  const key = RUNE_KEYS[n % RUNE_KEYS.length]
  const tier = depth >= 8 || (boss && depth >= 6) ? 'greater' : 'minor'
  return runeId(key, tier)
}
export function socketRune(save, itemId, slot, rune) {
  const item = (save.loot ?? []).find((piece) => piece.id === itemId)
  if (!item || !parseRune(rune) || (save.runes?.[rune] ?? 0) < 1) return false
  normalizeRunes(item)
  if (slot < 0 || slot >= item.runes.length || item.runes[slot]) return false
  item.runes[slot] = rune
  save.runes[rune]--
  if (!save.runes[rune]) delete save.runes[rune]
  return true
}
const TIER_RANK = { radiant: 3, greater: 2, minor: 1 }

function looseRunes(save) {
  return Object.entries(save?.runes ?? {})
    .filter(([id, n]) => parseRune(id) && n > 0)
    .sort((a, b) => (TIER_RANK[parseRune(b[0]).tier] - TIER_RANK[parseRune(a[0]).tier]) || a[0].localeCompare(b[0]))
}

export function autoSocketPlan(save, who) {
  const worn = Object.values(save?.wornLoot?.[who] ?? {})
  const bag = Object.fromEntries(looseRunes(save).map(([id, n]) => [id, n]))
  const fills = []
  for (const itemId of worn) {
    const item = (save.loot ?? []).find((piece) => piece.id === itemId)
    if (!item || !socketCount(item)) continue
    const sockets = Array.from({ length: socketCount(item) }, (_, slot) => item.runes?.[slot] ?? null)
    for (let slot = 0; slot < sockets.length; slot++) {
      if (sockets[slot]) continue
      const pick = Object.entries(bag).find(([, n]) => n > 0)?.[0]
      if (!pick) return fills
      fills.push({ item: itemId, slot, rune: pick, name: runeName(pick) })
      bag[pick]--
    }
  }
  return fills
}

export function autoSocketPreview(save, who) {
  const fills = autoSocketPlan(save, who)
  if (!fills.length) return 'Auto-Socket Best · no empty sockets or loose Runes'
  return `Auto-Socket Best · ${fills.length} socket${fills.length === 1 ? '' : 's'} · ${fills.map((row) => row.name).join(', ')}`
}

export function autoSocketBest(save, who) {
  const fills = autoSocketPlan(save, who)
  let filled = 0
  for (const row of fills) {
    if (socketRune(save, row.item, row.slot, row.rune)) filled++
  }
  return filled
}

export function unsocketRune(save, itemId, slot) {
  const item = (save.loot ?? []).find((piece) => piece.id === itemId)
  if (!item) return false
  normalizeRunes(item)
  const rune = item.runes[slot]
  if (!rune) return false
  item.runes[slot] = null
  addRune(save, rune)
  return true
}
export function fuseRunes(save, id) {
  const rune = parseRune(id)
  if (!rune || rune.tier === 'radiant' || (save.runes?.[id] ?? 0) < 3) return false
  save.runes[id] -= 3
  if (!save.runes[id]) delete save.runes[id]
  const next = runeId(rune.key, rune.tier === 'minor' ? 'greater' : 'radiant')
  addRune(save, next)
  return next
}
export function gildedBonus(save) {
  let bonus = 0
  for (const worn of Object.values(save.wornLoot ?? {})) {
    for (const slot of ['weapon', 'armor', 'relic']) {
      const item = (save.loot ?? []).find((piece) => piece.id === worn?.[slot])
      for (const id of item?.runes ?? []) {
        const rune = parseRune(id)
        if (rune?.key === 'gilded') bonus += 0.02 * TIER_SCALE[rune.tier]
      }
    }
  }
  return bonus
}
export function runeCodexHtml() {
  return Object.entries(RUNES)
    .map(([key, rune]) => `<div class="codex-row"><b>${rune.name}</b><span>${rune.tip}. Minor, Greater, and Radiant. Three identical Runes fuse into the next tier.</span></div>`)
    .join('')
}

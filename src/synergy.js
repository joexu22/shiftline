// Active synergy chips for the Build Sheet and Party Matrix. No DOM.
import { SETS, wornSetPieces } from './sets.js'
import { TREES } from './specs.js'
import { IMPRINTS } from './loot.js'
import { parseRune, runeName } from './runes.js'

export function activeSynergies(save, id) {
  const loot = ['weapon', 'armor', 'relic']
    .map((slot) => (save.loot ?? []).find((item) => item.id === save.wornLoot?.[id]?.[slot]))
    .filter(Boolean)
  const chips = []
  for (const [setId, n] of Object.entries(wornSetPieces(save.worn?.[id] ?? {}, loot))) {
    if (n >= 2) chips.push({ kind: 'set', label: `${n}pc ${SETS[setId]?.name ?? setId}` })
  }
  const taken = new Set(save.specs?.[id] ?? [])
  for (const node of TREES[id]?.nodes ?? []) {
    if (taken.has(node.id) && (node.id.endsWith('v4') || node.id.endsWith('s5') || node.id.endsWith('f4'))) {
      chips.push({ kind: 'capstone', label: node.name })
    }
  }
  for (const item of loot) {
    if ((item.temper | 0) >= 5 && IMPRINTS[item.imprint]) chips.push({ kind: 'imprint', label: `+5 ${IMPRINTS[item.imprint].name}` })
    for (const rune of item.runes ?? []) {
      const parsed = parseRune(rune)
      if (parsed && (parsed.tier === 'greater' || parsed.tier === 'radiant')) chips.push({ kind: 'rune', label: runeName(rune) })
    }
  }
  return chips
}

export function synergyChipsHtml(save, id) {
  const chips = activeSynergies(save, id)
  if (!chips.length) return '<p class="synergy-chips fine">No active synergies yet.</p>'
  return `<div class="synergy-chips" aria-label="Active synergies">${chips.map((chip) => `<span class="synergy-chip ${chip.kind}">${chip.label}</span>`).join('')}</div>`
}

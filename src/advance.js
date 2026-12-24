// Victory quick-advance: next uncleared terrace boss, or Push Depth +1. No DOM.
import { stops, open, cleared, depthCap } from './campaign.js'

const TERRACE_KEYS = ['pride', 'envy', 'wrath', 'sloth', 'greed', 'gluttony', 'lust', 'warden', 'sovereign']

export function terraceBoss(key) {
  const s = stops.findIndex((stop) => stop.key === key)
  if (s < 0) return null
  const n = stops[s].nodes.findIndex((node) => node.type === 'boss')
  if (n < 0) return null
  const node = stops[s].nodes[n]
  return { s, n, key, name: node.enemy?.name ?? node.title }
}

export function nextUnclearedTerrace(save) {
  for (const key of TERRACE_KEYS) {
    const boss = terraceBoss(key)
    if (!boss) continue
    if (!open(save, boss.s, 0)) continue
    if (!cleared(save, boss.s, boss.n)) return boss
  }
  return null
}

export function victoryAdvance(save, { playtest = false } = {}) {
  const next = nextUnclearedTerrace(save)
  if (next) {
    return {
      kind: 'terrace',
      label: `Next: ${next.name}`,
      s: next.s,
      n: next.n,
      name: next.name,
    }
  }
  const depth = save?.depth ?? 0
  const cap = playtest ? 10 : depthCap(save)
  if (depth < cap && depth < 10) {
    return {
      kind: 'depth',
      label: `Push Depth ${depth + 1}`,
      depth: depth + 1,
    }
  }
  return null
}

export function victoryAdvanceHtml(save, opts = {}) {
  const plan = victoryAdvance(save, opts)
  if (!plan) return ''
  return `<button data-do="quickadvance">${plan.label}</button>`
}

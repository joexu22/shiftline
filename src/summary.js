// Title-screen continue summary. No DOM.
import { UNIQUES } from './loot.js'

export function saveSummary(save, nameOf = (id) => id) {
  if (!save) return null
  const party = (save.climbParty ?? save.party ?? []).map((id) => nameOf(id)).filter(Boolean)
  const depth = Math.max(save.mastery?.depth ?? 0, save.depth ?? 0)
  const stars = Object.values(save.ascend ?? {}).reduce((n, value) => n + (Number(value) || 0), 0)
  const owned = new Set((save.loot ?? []).map((item) => item.unique).filter(Boolean))
  const total = Object.keys(UNIQUES).length
  return {
    party,
    depth,
    stars,
    mythics: owned.size,
    mythicTotal: total,
    sovereign: !!(save.sovereignClear || save.mastery?.sovereign),
  }
}

export function saveSummaryHtml(save, nameOf) {
  const summary = saveSummary(save, nameOf)
  if (!summary) return ''
  const names = summary.party.join(', ') || 'No party'
  return `<div class="save-summary"><b>Continue</b><span>${names}</span><span>Depth ${summary.depth} · Ascension ★${summary.stars} · Mythics ${summary.mythics}/${summary.mythicTotal}</span>${summary.sovereign ? '<em>Sovereign Cleared</em>' : ''}</div>`
}

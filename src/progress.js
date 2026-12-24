// Saltfoot campaign progress summary. No DOM.
import { stops, cleared } from './campaign.js'
import { mythicCount, validHall } from './records.js'
import { asClimb } from './rpg.js'

function climbView(save = {}) {
  if (save?.climbAt || save?.map || save?.v === 2) return asClimb(save)
  return save
}

export const TERRACE_KEYS = ['pride', 'envy', 'wrath', 'sloth', 'greed', 'gluttony', 'lust']

export function campaignProgress(save = {}) {
  const climb = climbView(save)
  const terraces = TERRACE_KEYS.filter((key) => {
    const s = stops.findIndex((stop) => stop.key === key)
    if (s < 0) return false
    if (!climb?.done && !Array.isArray(climb?.at)) return false
    return cleared(climb, s, stops[s].nodes.length - 1)
  }).length
  const hall = validHall(save?.records)
  const depth = Math.max(hall.depth, save?.mastery?.depth ?? 0, save?.depth ?? 0)
  const mythics = mythicCount(save)
  return {
    terraces,
    terraceTotal: TERRACE_KEYS.length,
    depth,
    mythics: mythics.have,
    mythicTotal: mythics.need,
    label: `Terraces ${terraces}/${TERRACE_KEYS.length} · Best Depth ${depth} · Mythics ${mythics.have}/${mythics.need}`,
  }
}

export function campaignProgressHtml(save) {
  const progress = campaignProgress(save)
  return `<button type="button" class="campaign-pill" data-campaign-progress>${progress.label}</button>`
}

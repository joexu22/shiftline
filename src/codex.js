// Codex pages built from the live data tables.
import { UNIQUES, MYTHIC_TEMPER, DEPTHS, depthPower, depthRewardTip } from './loot.js'
import { SETS, RESONANCE } from './sets.js'
import { FOE_AFFIXES, affixCount } from './foeaffix.js'
import { TREES } from './specs.js'
import { cast, order } from './campaign.js'

export const CODEX_TABS = [
  ['uniques', 'Mythic Uniques'],
  ['sets', 'Gear Sets'],
  ['resonance', 'Ember Resonance'],
  ['depth', 'Depth & Affixes'],
  ['capstones', 'Spec Capstones'],
]

export function ownedUniques(save) {
  return new Set((save?.loot ?? []).map((item) => item.unique).filter(Boolean))
}

export function codexHtml(save, tab = 'uniques') {
  const owned = ownedUniques(save)
  if (tab === 'sets') {
    return Object.values(SETS)
      .map((set) => `<div class="codex-row"><b>${set.name}</b><span>${set.two.tip}</span><span>${set.three.tip}</span></div>`)
      .join('')
  }
  if (tab === 'resonance') {
    return Object.entries(RESONANCE)
      .map(([id, rule]) => `<div class="codex-row"><b>${id}</b><span>${rule.tip}</span></div>`)
      .join('')
  }
  if (tab === 'depth') {
    const rows = DEPTHS.map((depth) => `<div class="codex-row"><b>Depth ${depth}</b><span>Power ×${depthPower(depth).toFixed(2)} · ${affixCount(depth)} affix${affixCount(depth) === 1 ? '' : 'es'} · ${depthRewardTip(depth)}</span></div>`).join('')
    const affixes = Object.values(FOE_AFFIXES)
      .map((affix) => `<div class="codex-row"><b>${affix.name}</b><span>${affix.tip}</span></div>`)
      .join('')
    return rows + affixes
  }
  if (tab === 'capstones') {
    return order
      .map((id) => {
        const tree = TREES[id]
        const caps = tree.nodes.filter((node) => node.id.endsWith('v4') || node.id.endsWith('s5') || node.id.endsWith('f4'))
        return `<div class="codex-row"><b>${cast[id].name} · ${tree.virtue} / ${tree.sin}</b>${caps.map((node) => `<span>${node.branch}: ${node.name}. ${node.tip}</span>`).join('')}</div>`
      })
      .join('')
  }
  return Object.entries(UNIQUES)
    .map(([id, unique]) => `<div class="codex-row"><b>${unique.name}</b><span>${owned.has(id) ? 'Owned' : 'Not yet found'} · ${unique.tip}</span><span>${MYTHIC_TEMPER.tip}</span></div>`)
    .join('')
}

export function codexTabs(tab) {
  return CODEX_TABS.map(([id, label]) => `<button data-do="codextab" data-tab="${id}" aria-pressed="${tab === id}">${label}</button>`).join('')
}

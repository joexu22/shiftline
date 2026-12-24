// Victory loot card. Lock and salvage stay off equipped or locked pieces.
import { RARITY, rollGrade } from './loot.js'
import { socketCount } from './runes.js'

export function bestGrade(item) {
  const grades = (item?.affixes ?? []).map((affix) => rollGrade(affix, item).grade)
  return ['S', 'A', 'B', 'C'].find((grade) => grades.includes(grade)) ?? 'C'
}
export function lootCardHtml(save, item) {
  if (!item) return ''
  const worn = Object.values(save.wornLoot ?? {}).some((piece) => Object.values(piece ?? {}).includes(item.id))
  const sockets = socketCount(item)
  return `<div class="loot-card"><b style="color:${RARITY[item.rarity].color}">${item.name}</b>
    <span>${RARITY[item.rarity].name} · grade ${bestGrade(item)} · ${sockets} socket${sockets === 1 ? '' : 's'}</span>
    <button data-do="victorylock" data-item="${item.id}">${item.locked ? 'Unlock' : 'Lock'}</button>
    <button data-do="victorysalvage" data-item="${item.id}" ${item.locked || worn ? 'disabled' : ''}>Salvage</button></div>`
}

// Victory loot card. Lock and salvage stay off equipped or locked pieces.
import { compareLoot, deltaHtml } from './build.js'
import { RARITY, rollGrade } from './loot.js'
import { socketCount } from './runes.js'
import { itemMarks } from './identity.js'
import { huntMatch } from './hunt.js'

export function bestGrade(item) {
  const grades = (item?.affixes ?? []).map((affix) => rollGrade(affix, item).grade)
  return ['S', 'A', 'B', 'C'].find((grade) => grades.includes(grade)) ?? 'C'
}

export function bestWearer(save, item, fighterOf) {
  if (!item || !fighterOf) return null
  let best = null
  for (const id of save.party ?? []) {
    const delta = compareLoot(save, id, item.slot, item.id, fighterOf)
    const score =
      (delta.atk ?? 0) * 1000 +
      (delta.hp ?? 0) +
      (delta.charge ?? 0) * 10 +
      (delta.setsGained?.length ?? 0) * 20000 -
      (delta.setsLost?.length ?? 0) * 20000
    if (!best || score > best.score) best = { id, score, delta, upgrade: score > 0 }
  }
  return best
}

export function lootCardHtml(save, item, fighterOf, nameOf = (id) => id) {
  if (!item) return ''
  const worn = Object.values(save.wornLoot ?? {}).some((piece) => Object.values(piece ?? {}).includes(item.id))
  const sockets = socketCount(item)
  const pick = fighterOf ? bestWearer(save, item, fighterOf) : null
  const badge = worn
    ? '<span class="loot-compare">Equipped</span>'
    : pick
      ? `<span class="loot-compare">${nameOf(pick.id)} ${deltaHtml(pick.delta) || 'no sheet change'}${pick.upgrade ? '' : ' · no upgrade'}</span>`
      : ''
  const hunt = huntMatch(save, item) ? '<span class="hunt-found">HUNT TARGET FOUND</span>' : ''
  return `<div class="loot-card ${itemMarks(item).className}">${hunt}${itemMarks(item).html}<b style="color:${RARITY[item.rarity].color}">${item.name}</b>
    <span>${RARITY[item.rarity].name} · grade ${bestGrade(item)} · ${sockets} socket${sockets === 1 ? '' : 's'}</span>
    ${badge}
    <button data-do="victoryequip" data-item="${item.id}" data-who="${pick?.id ?? ''}" ${worn || !pick?.upgrade ? 'disabled' : ''}>Equip</button>
    <button data-do="victorylock" data-item="${item.id}">${item.locked ? 'Unlock' : 'Lock'}</button>
    <button data-do="victorysalvage" data-item="${item.id}" ${item.locked || worn ? 'disabled' : ''}>Salvage</button></div>`
}

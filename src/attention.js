// Seven-character roster attention flags. No DOM beyond the returned markup.
import { cast, order, openSpecs, canAscend } from './campaign.js'
import { badgesFor } from './identity.js'
import { socketCount } from './runes.js'

function emptySockets(save, id) {
  return Object.values(save.wornLoot?.[id] ?? {}).some((itemId) => {
    const item = (save.loot ?? []).find((piece) => piece.id === itemId)
    if (!item || !socketCount(item)) return false
    const runes = item.runes ?? []
    return Array.from({ length: socketCount(item) }, (_, slot) => runes[slot]).some((rune) => !rune)
  })
}

export function rosterAttention(save, fighterOf) {
  const loose = Object.values(save?.runes ?? {}).some((n) => n > 0)
  return order.map((id) => {
    const fighter = fighterOf?.(save, id) ?? { level: 1, attack: 1 }
    const flags = []
    if (openSpecs(save, id) > 0) flags.push('Spec')
    if (loose && emptySockets(save, id)) flags.push('Socket')
    if (canAscend(save, id)) flags.push('Ascend')
    const badges = badgesFor(save, id, cast)
    return {
      id,
      name: cast[id]?.name ?? id,
      level: fighter.level ?? 1,
      ascend: save.ascend?.[id] ?? 0,
      align: badges.align,
      power: Math.round((fighter.attack ?? 1) * 100),
      active: (save.party ?? []).includes(id),
      flags,
    }
  })
}

export function rosterAttentionHtml(save, fighterOf) {
  const rows = rosterAttention(save, fighterOf)
  return `<div class="roster-attention" aria-label="Roster attention">${rows
    .map((row) => {
      const flags = row.flags.map((flag) => `<i>${flag}</i>`).join('')
      return `<button type="button" data-do="who" data-id="${row.id}" class="${row.active ? 'active' : 'bench'}"><b>${row.name}</b><span>Lv ${row.level}${row.ascend ? ' ★' + row.ascend : ''} · ${row.align} · ${row.power}</span>${flags}</button>`
    })
    .join('')}</div>`
}

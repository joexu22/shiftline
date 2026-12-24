// Saltfoot active party bar. No DOM beyond the returned markup.
import { cast } from './campaign.js'

export function partyBarState(save, levelOf = () => 1) {
  return (save.party ?? []).slice(0, 3).map((id) => ({
    id,
    name: cast[id]?.name ?? id,
    level: levelOf(id),
    roles: [cast[id]?.home, cast[id]?.second, cast[id]?.third].filter(Boolean),
    ascend: save.ascend?.[id] ?? 0,
  }))
}

export function partyBarHtml(save, levelOf, art = null) {
  const rows = partyBarState(save, levelOf)
  if (!rows.length) return ''
  return `<nav class="party-bar" aria-label="Active party">${rows
    .map((row) => {
      const face = art ? `<i class="party-face" style="background-image:url(${art(row.id + '-dark')})"></i>` : ''
      return `<button type="button" data-party-build="${row.id}">${face}<b>${row.name}</b><span>Lv ${row.level} · ${row.roles.join(' ')}${row.ascend ? ' · ' + '★'.repeat(row.ascend) : ''}</span></button>`
    })
    .join('')}</nav>`
}

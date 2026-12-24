// Quick-jump destinations and filtering. Routing stays in the screens.
import { cast, order } from './campaign.js'

export const JUMPS = [
  { id: 'party', label: 'Party Sheet', keys: 'party sheet roster' },
  { id: 'forge', label: 'Forge', keys: 'forge temper rune' },
  { id: 'deck', label: 'Paradigm Deck', keys: 'paradigm deck plans' },
  { id: 'dummy', label: 'Target Dummy', keys: 'dummy target practice' },
  { id: 'codex', label: 'Codex', keys: 'codex mythic' },
  { id: 'bestiary', label: 'Bestiary', keys: 'bestiary boss' },
  { id: 'relics', label: 'Relic Shop', keys: 'relic shop' },
  { id: 'bounties', label: 'Bounties', keys: 'bounty request' },
  { id: 'map', label: 'Climb Map', keys: 'climb map stair' },
  { id: 'saltfoot', label: 'Saltfoot', keys: 'saltfoot town camp' },
  { id: 'settings', label: 'Settings', keys: 'settings options' },
  ...order.map((id) => ({ id: 'build:' + id, label: `${cast[id].name} Build Sheet`, keys: `${id} ${cast[id].name} build` })),
]

export function filterJumps(query = '') {
  const needle = String(query).trim().toLowerCase()
  if (!needle) return JUMPS
  return JUMPS.filter((row) => `${row.label} ${row.keys}`.toLowerCase().includes(needle))
}

export function jumpHtml(query = '', index = 0) {
  const rows = filterJumps(query)
  const at = rows.length ? Math.max(0, Math.min(rows.length - 1, index)) : 0
  return `<div class="jump-palette" role="dialog" aria-label="Quick jump">
    <label>Jump <input data-jump-query value="${String(query).replace(/"/g, '&quot;')}" placeholder="forge, dummy, ash" autocomplete="off"></label>
    <div class="jump-list">${
      rows.length
        ? rows.map((row, i) => `<button type="button" data-jump="${row.id}" class="${i === at ? 'on' : ''}">${row.label}</button>`).join('')
        : '<p class="fine">No screens match.</p>'
    }</div>
    <p class="fine">Ctrl+K or Cmd+K · arrows and Enter · Esc closes</p>
  </div>`
}

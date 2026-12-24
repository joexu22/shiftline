// Per-character contribution shares. Zero totals stay at 0%.
import { cast } from './campaign.js'
import { roles } from './content.js'
import { compactNumber } from './settings.js'

export function contributionShares(rows, key) {
  const list = Array.isArray(rows) ? rows : []
  const total = list.reduce((n, row) => n + Math.max(0, Number(row?.[key]) || 0), 0)
  return list.map((row) => {
    const value = Math.max(0, Number(row?.[key]) || 0)
    return { ...row, value, pct: total > 0 ? Math.round((value / total) * 100) : 0 }
  })
}

const roleColor = (name) => {
  const person = Object.values(cast).find((row) => row.name === name)
  return roles[person?.home]?.color ?? '#c9b48a'
}

function bars(rows, key, label) {
  return `<div class="contrib-block"><b>${label}</b>${contributionShares(rows, key)
    .map(
      (row) => `<div class="contrib-row"><span>${row.name}</span><i><u style="width:${row.pct}%;background:${roleColor(row.name)}"></u></i><em>${row.pct}% · ${compactNumber(row.value)}</em></div>`,
    )
    .join('')}</div>`
}

export function contributionHtml(rows) {
  if (!rows?.length) return ''
  return `<div class="contrib">${bars(rows, 'damage', 'Damage')}${bars(rows, 'stagger', 'Stagger')}${bars(rows, 'heal', 'Healing / Shielding')}</div>`
}

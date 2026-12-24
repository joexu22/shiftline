// Role, alignment, Ascension, and item-card marks. No DOM.
import { roles } from './content.js'
import { SETS } from './sets.js'
import { specLean } from './specs.js'

export function alignmentOf(virtue = 0, sin = 0) {
  if (sin > virtue) return 'Sin'
  if (virtue > sin) return 'Virtue'
  return 'Balanced'
}

export function fighterBadges({ id, home, second, third, virtue = 0, sin = 0, ascend = 0 } = {}) {
  const role = home || 'COM'
  const color = roles[role]?.color ?? '#ff956d'
  const align = alignmentOf(virtue, sin)
  const stars = Math.max(0, ascend | 0)
  return {
    id,
    role,
    roles: [home, second, third].filter(Boolean),
    align,
    ascend: stars,
    html: `<span class="id-badges"><span class="role-badge" style="color:${color};border-color:${color}">${role}</span><span class="align-pill ${align.toLowerCase()}">${align}</span>${stars ? `<span class="ascend-badge">★${stars}</span>` : ''}</span>`,
  }
}

export function badgesFor(save, id, cast) {
  const person = cast?.[id] ?? {}
  const lean = specLean(id, save?.specs?.[id] ?? [])
  return fighterBadges({
    id,
    home: person.home,
    second: person.second,
    third: person.third,
    virtue: lean.virtue,
    sin: lean.sin,
    ascend: save?.ascend?.[id] ?? 0,
  })
}

export function itemMarks(item) {
  if (!item) return { mythic: false, set: null, html: '', className: '' }
  const mythic = item.rarity === 'mythic' || !!item.unique
  const set = item.set ? SETS[item.set]?.name ?? item.set : null
  return {
    mythic,
    set,
    className: `${mythic ? 'mythic-card' : ''}${set ? ' set-card' : ''}`.trim(),
    html: `${mythic ? '<span class="mythic-pill">Mythic</span>' : ''}${set ? `<span class="set-pill">${set}</span>` : ''}`,
  }
}

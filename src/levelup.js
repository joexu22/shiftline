// Victory level-up chips. Reads award gains. No DOM beyond the returned markup.
import { CAP } from './growth.js'

export function levelUpChips(gains = [], nameOf = (id) => id, ascendOf = () => 0) {
  return gains
    .filter((gain) => gain && gain.to > gain.from)
    .map((gain) => {
      const name = nameOf(gain.id)
      const ready = gain.to >= CAP && (ascendOf(gain.id) ?? 0) < 5
      const pts = gain.to - gain.from
      const spec = pts === 1 ? '+1 Spec Pt' : `+${pts} Spec Pts`
      return {
        id: gain.id,
        fought: gain.fought !== false,
        from: gain.from,
        to: gain.to,
        ready,
        label: ready ? `${name} Lv 20 · Ascension Ready!` : `${name} Lv ${gain.from} → ${gain.to} · ${spec}`,
      }
    })
}

export function levelUpStripHtml(gains, nameOf, ascendOf) {
  const chips = levelUpChips(gains, nameOf, ascendOf)
  if (!chips.length) return ''
  return `<div class="levelup-strip" aria-label="Level up">${chips
    .map((chip) => `<span class="levelup-chip${chip.fought ? '' : ' bench'}${chip.ready ? ' ready' : ''}">${chip.label}${chip.fought ? '' : ' · Bench'}</span>`)
    .join('')}</div>`
}

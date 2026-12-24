// Inline power delta for unequipped bag rows. No DOM.
import { compareLoot } from './build.js'

export function gearPowerDelta(save, who, item, fighterOf) {
  if (!item?.slot) return null
  const wornId = save.wornLoot?.[who]?.[item.slot] ?? null
  if (wornId === item.id) return null
  if (!wornId) return { kind: 'new', label: 'NEW', delta: null }
  const delta = compareLoot(save, who, item.slot, item.id, fighterOf)
  const pwr = Math.round(delta?.atk ?? 0)
  if (!pwr) return { kind: 'same', label: '=', delta: 0 }
  return { kind: pwr > 0 ? 'up' : 'down', label: `${pwr > 0 ? '+' : '−'}${Math.abs(pwr)} PWR`, delta: pwr }
}

export function gearPowerHtml(save, who, item, fighterOf) {
  const badge = gearPowerDelta(save, who, item, fighterOf)
  if (!badge) return ''
  return `<i class="pwr-pill ${badge.kind}">${badge.label}</i>`
}

export function isUpgradeFor(save, who, item, fighterOf) {
  const badge = gearPowerDelta(save, who, item, fighterOf)
  return !!badge && (badge.kind === 'up' || badge.kind === 'new')
}

// Compare a saved loadout with the gear and specs currently worn. No DOM.
import { applyLoadout } from './loadouts.js'
import { sheetOf } from './build.js'

const critOf = (sheet) => Math.round((0.05 + Math.max(0, (sheet.fit.RAV ?? 1) - 1) * 0.4 + Math.max(0, sheet.chain - 1) * 0.15) * 100)
const signed = (n, digits = 0) => {
  const value = digits ? n.toFixed(digits) : String(Math.round(n))
  return (n > 0 ? '+' : '') + value
}

export function loadoutDelta(save, id, index, fighterOf, { level = 1, stacks = 0, people = [] } = {}) {
  const pack = save.loadouts?.[id]?.[index]
  if (!pack) return null
  const before = sheetOf(fighterOf(save, id))
  const next = structuredClone(save)
  applyLoadout(next, id, pack, { level, stacks, people })
  const after = sheetOf(fighterOf(next, id))
  return {
    atk: after.atk - before.atk,
    hp: after.hp - before.hp,
    speed: after.chargePerSec - before.chargePerSec,
    crit: critOf(after) - critOf(before),
    setsBefore: before.sets ?? [],
    setsAfter: after.sets ?? [],
  }
}

export function loadoutDeltaHtml(delta) {
  if (!delta) return ''
  const sets = delta.setsAfter.join(', ') || 'no set bonus'
  const changed = delta.setsBefore.join('|') !== delta.setsAfter.join('|')
  return `<span class="loadout-delta">ATK ${signed(delta.atk, 2)} · HP ${signed(delta.hp)} · Speed ${signed(delta.speed, 2)} · Crit ${signed(delta.crit)} · ${changed ? 'Sets ' : ''}${sets}</span>`
}

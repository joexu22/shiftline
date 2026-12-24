// Gear advisor. Scores the selected character without taking another member's worn piece.
import { sheetDelta, sheetOf } from './build.js'

export const OPTIMIZE_GOALS = [
  ['power', 'Max Power'],
  ['speed', 'Max Speed / Stagger'],
  ['survival', 'Max Survival'],
  ['sets', 'Best Set Bonus'],
]
const SLOTS = ['weapon', 'armor', 'relic']

export function wornByOther(save, id, itemId) {
  return Object.entries(save.wornLoot ?? {}).some(([who, worn]) => who !== id && Object.values(worn ?? {}).includes(itemId))
}

export function slotChoices(save, id, slot) {
  const mine = save.wornLoot?.[id]?.[slot] ?? null
  const items = (save.loot ?? []).filter((item) => item.slot === slot && (item.id === mine || !wornByOther(save, id, item.id)))
  return [null, ...items.map((item) => item.id)]
}

function withGear(save, id, pick) {
  const next = structuredClone(save)
  next.wornLoot ??= {}
  next.wornLoot[id] = { weapon: pick.weapon ?? null, armor: pick.armor ?? null, relic: pick.relic ?? null }
  return next
}

function setPieces(save, pick) {
  const counts = {}
  for (const slot of SLOTS) {
    const item = (save.loot ?? []).find((piece) => piece.id === pick[slot])
    if (item?.set) counts[item.set] = (counts[item.set] ?? 0) + 1
  }
  return Object.values(counts).reduce((best, n) => Math.max(best, n), 0)
}

export function goalScore(sheet, goal, pieces = 0) {
  if (goal === 'speed') return sheet.charge * 100 + sheet.stagger * 12 + sheet.hold * 8 + sheet.chain * 4
  if (goal === 'survival') return sheet.hp + sheet.regen * 25 + (sheet.calm ? 40 : 0)
  if (goal === 'sets') return pieces * 1000 + (sheet.sets?.length ?? 0) * 400 + sheet.atk * 10
  return sheet.atk * 100 + sheet.chain * 8 + sheet.hp * 0.01
}

export function optimizeGear(save, id, goal, fighterOf) {
  const choices = Object.fromEntries(SLOTS.map((slot) => [slot, slotChoices(save, id, slot)]))
  let best = {
    weapon: save.wornLoot?.[id]?.weapon ?? null,
    armor: save.wornLoot?.[id]?.armor ?? null,
    relic: save.wornLoot?.[id]?.relic ?? null,
  }
  let bestScore = goalScore(sheetOf(fighterOf(withGear(save, id, best), id)), goal, setPieces(save, best))
  for (const weapon of choices.weapon) {
    for (const armor of choices.armor) {
      for (const relic of choices.relic) {
        const pick = { weapon, armor, relic }
        const next = withGear(save, id, pick)
        const sheet = sheetOf(fighterOf(next, id))
        const score = goalScore(sheet, goal, setPieces(save, pick))
        if (score > bestScore) {
          bestScore = score
          best = pick
        }
      }
    }
  }
  return best
}

export function previewOptimize(save, id, goal, fighterOf) {
  const pick = optimizeGear(save, id, goal, fighterOf)
  const next = withGear(save, id, pick)
  const before = fighterOf(save, id)
  const after = fighterOf(next, id)
  const nameOf = (itemId) => (save.loot ?? []).find((item) => item.id === itemId)?.name ?? 'Nothing'
  return {
    goal,
    pick,
    slots: SLOTS.map((slot) => ({
      slot,
      current: nameOf(save.wornLoot?.[id]?.[slot]),
      recommended: nameOf(pick[slot]),
      changed: (save.wornLoot?.[id]?.[slot] ?? null) !== (pick[slot] ?? null),
    })),
    delta: sheetDelta(before, after),
    setsBefore: sheetOf(before).sets,
    setsAfter: sheetOf(after).sets,
    resonanceBefore: sheetOf(before).resonance,
    resonanceAfter: sheetOf(after).resonance,
  }
}

export function applyOptimize(save, id, pick) {
  const next = structuredClone(save)
  next.wornLoot ??= {}
  for (const slot of SLOTS) {
    const itemId = pick?.[slot] ?? null
    if (itemId && wornByOther(next, id, itemId)) return save
    if (itemId && !(next.loot ?? []).some((item) => item.id === itemId && item.slot === slot)) return save
  }
  next.wornLoot[id] = { weapon: pick.weapon ?? null, armor: pick.armor ?? null, relic: pick.relic ?? null }
  return next
}

export function optimizeHtml(preview, deltaHtml) {
  if (!preview) return '<p class="fine"><button data-do="optimize">Optimize Gear</button></p>'
  return `<h3>Optimize Gear</h3>
    <div class="choices">${OPTIMIZE_GOALS.map(([goal, label]) => `<button data-do="optimize" data-goal="${goal}" aria-pressed="${preview.goal === goal}">${label}</button>`).join('')}</div>
    ${preview.slots.map((row) => `<p class="fine">${row.slot}: ${row.current} → ${row.recommended}${row.changed ? '' : ' · same'}</p>`).join('')}
    <p class="fine">${deltaHtml(preview.delta) || 'No stat change.'}</p>
    <p class="fine">Sets: ${(preview.setsBefore.join(', ') || 'none')} → ${(preview.setsAfter.join(', ') || 'none')}</p>
    <p class="fine">Resonance: ${(preview.resonanceBefore.join(', ') || 'none')} → ${(preview.resonanceAfter.join(', ') || 'none')}</p>
    <button data-do="applyoptimize">Apply</button>`
}

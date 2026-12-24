// Farm-mode helpers: battle clock, deck-aware shift assist, and auto-salvage. No DOM.
import { rollGrade, salvageValue, RARITY } from './loot.js'

export const BATTLE_SPEEDS = [0.5, 1, 1.5, 2]
export const BATTLE_DT_CAP = 0.25
export const SALVAGE_FILTERS = ['off', 'common', 'uncommon', 'rare']
const FILTER_RANK = { common: 1, uncommon: 2, rare: 3 }

export function validSpeed(value) {
  return BATTLE_SPEEDS.includes(value) ? value : 1
}
export function nextSpeed(value) {
  const i = BATTLE_SPEEDS.indexOf(validSpeed(value))
  return BATTLE_SPEEDS[(i + 1) % BATTLE_SPEEDS.length]
}
export function clampBattleDt(dt) {
  if (!Number.isFinite(dt) || dt <= 0) return 0
  return Math.min(BATTLE_DT_CAP, dt)
}
export function advanceBattleClock(acc, dt, speed, step = 0.05) {
  let next = (Number.isFinite(acc) ? acc : 0) + clampBattleDt(dt) * validSpeed(speed)
  const cap = Math.ceil((BATTLE_DT_CAP * 2) / step)
  let steps = 0
  while (next >= step && steps < cap) {
    next -= step
    steps++
  }
  if (steps >= cap) next = 0
  return { steps, acc: next }
}

export function assistIndex(state) {
  const deck = state?.deck ?? []
  if (!deck.length) return state?.active ?? 0
  const low = state.team?.some((p) => !p.hp || p.hp / p.max < 0.42)
  const danger = state.foe?.move?.danger && !state.foe?.stagger
  const want = low ? ['MED', 'SEN'] : danger ? ['SEN', 'MED'] : state.foe?.stagger ? ['COM', 'RAV'] : ['COM', 'RAV', 'SAB']
  let best = state.active ?? 0
  let score = -1
  deck.forEach((formation, i) => {
    const n = (formation.roles ?? []).filter((role) => want.includes(role)).length
    if (n > score) {
      score = n
      best = i
    }
  })
  return best
}

export function validSalvageFilter(value) {
  return SALVAGE_FILTERS.includes(value) ? value : 'off'
}
export function hasSGrade(item) {
  return (item?.affixes ?? []).some((affix) => {
    const grade = rollGrade(affix, item)
    return grade.max > grade.min && grade.grade === 'S'
  })
}
export function canAutoSalvage(item, filter) {
  const mode = validSalvageFilter(filter)
  if (mode === 'off' || !item) return false
  if (item.locked || item.rarity === 'mythic' || item.unique || item.set) return false
  if (hasSGrade(item)) return false
  const rank = FILTER_RANK[item.rarity] ?? 99
  return rank <= FILTER_RANK[mode]
}
export function salvageSummary(items) {
  if (!items.length) return null
  const shards = items.reduce((n, item) => n + salvageValue(item), 0)
  const names = [...new Set(items.map((item) => RARITY[item.rarity]?.name ?? item.rarity))]
  return { count: items.length, shards, label: names.join('–'), text: `Auto-salvaged ${items.length} ${names.join('–')} → +${shards} Shards` }
}
export function applyAutoSalvage(save, item, filter) {
  if (!canAutoSalvage(item, filter)) return { save, kept: item ?? null, summary: null }
  const loot = (save.loot ?? []).filter((piece) => piece.id !== item.id)
  const next = { ...save, loot, shards: (save.shards ?? 0) + salvageValue(item) }
  return { save: next, kept: null, summary: salvageSummary([item]) }
}

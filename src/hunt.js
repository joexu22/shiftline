// Pinned Codex hunt target. One active pin per campaign save. No DOM beyond markup.
import { SETS } from './sets.js'
import { mythicSource } from './lore.js'
import { UNIQUES } from './loot.js'

const STOP_INDEX = { gate: 0, pride: 1, envy: 2, wrath: 3, sloth: 4, greed: 5, gluttony: 6, lust: 7, warden: 8, sovereign: 9 }

export const SET_SOURCES = {
  watch: { stop: 'pride', source: 'Pride boss' },
  infirmary: { stop: 'envy', source: 'Envy boss' },
  market: { stop: 'wrath', source: 'Wrath boss' },
  cistern: { stop: 'sloth', source: 'Sloth boss' },
  embercourt: { stop: 'warden', source: 'Cinder Warden' },
}

export function validPinnedHunt(raw) {
  if (!raw || typeof raw !== 'object') return null
  if (raw.kind === 'mythic' && UNIQUES[raw.id]) return { kind: 'mythic', id: raw.id }
  if (raw.kind === 'set' && SETS[raw.id]) return { kind: 'set', id: raw.id }
  return null
}

export function huntTarget(pin) {
  const hunt = validPinnedHunt(pin)
  if (!hunt) return null
  if (hunt.kind === 'mythic') {
    const source = mythicSource(hunt.id)
    if (!source) return null
    return { ...hunt, name: source.name, source: source.source.replace(/ · Relic Shop Forge Undiscovered Mythic$/, ''), stop: source.stop, node: source.node }
  }
  const set = SETS[hunt.id]
  const farm = SET_SOURCES[hunt.id]
  const stop = STOP_INDEX[farm?.stop] ?? -1
  return {
    ...hunt,
    name: set.name,
    source: farm?.source ?? 'Climb boss',
    stop,
    node: 0,
  }
}

export function pinHunt(save, kind, id) {
  const next = validPinnedHunt({ kind, id })
  if (!next) return save
  const current = validPinnedHunt(save.pinnedHunt)
  if (current && current.kind === next.kind && current.id === next.id) return { ...save, pinnedHunt: null }
  return { ...save, pinnedHunt: next }
}

export function clearHunt(save) {
  return { ...save, pinnedHunt: null }
}

export function pinHuntButton(save, kind, id) {
  const pin = validPinnedHunt(save?.pinnedHunt)
  const on = pin && pin.kind === kind && pin.id === id
  return `<button data-do="pinhunt" data-kind="${kind}" data-id="${id}" aria-pressed="${!!on}">${on ? 'Pinned' : 'Pin Hunt'}</button>`
}

export function huntMatch(save, item) {
  const pin = validPinnedHunt(save?.pinnedHunt)
  if (!pin || !item) return false
  if (pin.kind === 'mythic') return item.unique === pin.id
  return item.set === pin.id
}

export function lockHuntDrop(save, item) {
  if (!huntMatch(save, item)) return { save, item, found: false }
  const loot = (save.loot ?? []).map((piece) => (piece.id === item.id ? { ...piece, locked: true } : piece))
  const locked = loot.find((piece) => piece.id === item.id) ?? { ...item, locked: true }
  return { save: { ...save, loot }, item: locked, found: true }
}

export function huntingPillHtml(save) {
  const target = huntTarget(save?.pinnedHunt)
  if (!target) return ''
  return `<div class="hunting-pill"><b>Hunting</b> ${target.name} · ${target.source} <button data-do="huntjump">Jump</button> <button data-do="huntclear">Clear</button></div>`
}

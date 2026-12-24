// Named build presets: spec points, rolled gear, and the socketed keystone.
import { canTake, takeNode, validTaken } from './specs.js'

export const LOADOUT_SLOTS = 3
const SLOTS = ['weapon', 'armor', 'relic']

export const emptyLoadouts = (ids) => Object.fromEntries(ids.map((id) => [id, Array.from({ length: LOADOUT_SLOTS }, () => null)]))

export const cleanName = (name, fallback = 'Build') => {
  const text = String(name ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 24)
  return text || fallback
}

export function snapshotLoadout(save, id, name) {
  return {
    name: cleanName(name, 'Build'),
    specs: [...(save.specs?.[id] ?? [])],
    wornLoot: {
      weapon: save.wornLoot?.[id]?.weapon ?? null,
      armor: save.wornLoot?.[id]?.armor ?? null,
      relic: save.wornLoot?.[id]?.relic ?? null,
    },
    socket: save.sockets?.[id] ?? null,
    deck: Array.isArray(save.decks?.[(save.party ?? []).join('-')]) ? structuredClone(save.decks[(save.party ?? []).join('-')]) : null,
    deckParty: [...(save.party ?? [])],
    deckStart: save.deckStart?.[(save.party ?? []).join('-')] ?? 0,
  }
}

export function validLoadout(raw, id) {
  if (!raw || typeof raw !== 'object') return null
  const worn = raw.wornLoot && typeof raw.wornLoot === 'object' ? raw.wornLoot : {}
  return {
    name: cleanName(raw.name, 'Build'),
    specs: validTaken(id, raw.specs),
    wornLoot: Object.fromEntries(SLOTS.map((slot) => [slot, typeof worn[slot] === 'string' ? worn[slot] : null])),
    socket: typeof raw.socket === 'string' ? raw.socket : null,
    deck: Array.isArray(raw.deck) ? raw.deck : null,
    deckParty: Array.isArray(raw.deckParty) ? raw.deckParty.filter((who) => typeof who === 'string') : [],
    deckStart: Number.isInteger(raw.deckStart) ? raw.deckStart : 0,
  }
}

export function validLoadouts(raw, ids) {
  const out = emptyLoadouts(ids)
  if (!raw || typeof raw !== 'object') return out
  for (const id of ids) {
    const list = Array.isArray(raw[id]) ? raw[id] : []
    for (let i = 0; i < LOADOUT_SLOTS; i++) out[id][i] = validLoadout(list[i], id)
  }
  return out
}

export function applyLoadout(save, id, pack, { level = 1, stacks = 0, people = [] } = {}) {
  if (!pack) return false
  save.specs ??= {}
  save.wornLoot ??= {}
  save.sockets ??= {}
  save.specs[id] = []
  for (const node of pack.specs ?? []) {
    if (canTake(id, node, save.specs[id], level, stacks)) save.specs[id] = takeNode(id, node, save.specs[id], level, stacks)
  }
  save.wornLoot[id] ??= { weapon: null, armor: null, relic: null }
  const bag = new Set((save.loot ?? []).map((item) => item.id))
  for (const slot of SLOTS) {
    const itemId = pack.wornLoot?.[slot]
    const item = (save.loot ?? []).find((x) => x.id === itemId)
    if (itemId && item && item.slot === slot && bag.has(itemId)) {
      for (const who of people) {
        if (save.wornLoot[who]?.[slot] === itemId) save.wornLoot[who][slot] = null
      }
      save.wornLoot[id][slot] = itemId
    } else save.wornLoot[id][slot] = null
  }
  save.sockets[id] = pack.socket && (!save.embers || save.embers[pack.socket] === id) ? pack.socket : null
  const party = save.party ?? []
  if (pack.deck && pack.deckParty?.join('-') === party.join('-')) {
    save.decks ??= {}
    save.deckStart ??= {}
    save.decks[party.join('-')] = structuredClone(pack.deck)
    save.deckStart[party.join('-')] = Number.isInteger(pack.deckStart) ? pack.deckStart : 0
  }
  return true
}

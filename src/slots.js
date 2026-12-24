// Title-screen save slot labels, clone, and delete. Playtest keys stay untouched.
import { PLAYTEST_CLIMB_KEY, PLAYTEST_DECK_KEY, PLAYTEST_RPG_KEY, PLAYTEST_WORLD_KEY, readStore, slotSaveKey, writeStore } from './playtest.js'

export const LABEL_KEY = 'shiftline-rpg-slot-labels'
const PLAYTEST_KEYS = [PLAYTEST_CLIMB_KEY, PLAYTEST_WORLD_KEY, PLAYTEST_RPG_KEY, PLAYTEST_DECK_KEY]

export function slotLabel(slot, storage = globalThis.localStorage) {
  const labels = readLabels(storage)
  const custom = labels[slot]
  return custom || `Slot ${slot}`
}

export function readLabels(storage = globalThis.localStorage) {
  try {
    const raw = JSON.parse(readStore(storage, LABEL_KEY) || '{}')
    const out = {}
    for (const slot of [1, 2, 3]) {
      if (typeof raw?.[slot] === 'string' && raw[slot].trim()) out[slot] = raw[slot].trim().slice(0, 24)
    }
    return out
  } catch {
    return {}
  }
}

export function renameSlot(slot, label, storage = globalThis.localStorage) {
  if (![1, 2, 3].includes(slot)) return slotLabel(slot, storage)
  const labels = readLabels(storage)
  const clean = String(label ?? '').trim().slice(0, 24)
  if (clean) labels[slot] = clean
  else delete labels[slot]
  writeStore(storage, LABEL_KEY, JSON.stringify(labels))
  return slotLabel(slot, storage)
}

export function slotOccupied(slot, storage = globalThis.localStorage) {
  return !!readStore(storage, slotSaveKey(slot))
}

export function firstEmptySlot(storage = globalThis.localStorage) {
  return [1, 2, 3].find((slot) => !slotOccupied(slot, storage)) ?? null
}

export function cloneSlot(from, storage = globalThis.localStorage) {
  if (![1, 2, 3].includes(from) || !slotOccupied(from, storage)) return null
  const to = firstEmptySlot(storage)
  if (!to) return null
  const raw = readStore(storage, slotSaveKey(from))
  writeStore(storage, slotSaveKey(to), raw)
  const labels = readLabels(storage)
  if (labels[from]) {
    labels[to] = `${labels[from]} copy`.slice(0, 24)
    writeStore(storage, LABEL_KEY, JSON.stringify(labels))
  }
  return to
}

export function deleteSlot(slot, storage = globalThis.localStorage) {
  if (![1, 2, 3].includes(slot)) return false
  try {
    storage.removeItem(slotSaveKey(slot))
  } catch {}
  const labels = readLabels(storage)
  delete labels[slot]
  writeStore(storage, LABEL_KEY, JSON.stringify(labels))
  return !slotOccupied(slot, storage)
}

export function playtestKeysUntouched(storage, before) {
  return PLAYTEST_KEYS.every((key) => readStore(storage, key) === before[key])
}

export function snapshotPlaytest(storage) {
  return Object.fromEntries(PLAYTEST_KEYS.map((key) => [key, readStore(storage, key)]))
}

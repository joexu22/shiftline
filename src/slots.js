// Title-screen save slot labels, clone, and delete. Playtest keys stay untouched.
import { PLAYTEST_CLIMB_KEY, PLAYTEST_DECK_KEY, PLAYTEST_RPG_KEY, PLAYTEST_WORLD_KEY, readStore, slotSaveKey, writeStore } from './playtest.js'
import { DELETED_SLOT, LEGACY_WORLD_KEY, LEGACY_CLIMB_KEY, migrateLegacy } from './rpg.js'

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

// A legacy-only campaign is visible on the title screen and must not be overwritten.
function slotData(slot, storage) {
  const raw = storage.getItem(slotSaveKey(slot))
  if (raw === DELETED_SLOT) return null
  if (raw || slot !== 1) return raw
  const world = storage.getItem(LEGACY_WORLD_KEY)
  const climb = storage.getItem(LEGACY_CLIMB_KEY)
  if (!world && !climb) return null
  const migrated = migrateLegacy({ world, climb })
  return migrated && JSON.stringify(migrated)
}

export function slotOccupied(slot, storage = globalThis.localStorage) {
  try {
    return !!slotData(slot, storage)
  } catch {
    return true // An unreadable slot is unsafe as a clone destination.
  }
}

export function firstEmptySlot(storage = globalThis.localStorage) {
  return [1, 2, 3].find((slot) => !slotOccupied(slot, storage)) ?? null
}

export function cloneSlot(from, storage = globalThis.localStorage) {
  if (![1, 2, 3].includes(from)) return null
  const to = firstEmptySlot(storage)
  if (!to || to === from) return null
  try {
    const raw = slotData(from, storage)
    if (!raw) return null
    const key = slotSaveKey(to)
    storage.setItem(key, raw)
    if (storage.getItem(key) !== raw) return null
  } catch {
    return null
  }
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
    const key = slotSaveKey(slot)
    // Keep the old Quick Climb save independent of Slot 1.
    if (slot === 1) storage.setItem(key, DELETED_SLOT)
    else storage.removeItem(key)
    if (storage.getItem(key) !== (slot === 1 ? DELETED_SLOT : null)) return false
  } catch {
    return false
  }
  const labels = readLabels(storage)
  delete labels[slot]
  writeStore(storage, LABEL_KEY, JSON.stringify(labels))
  return true
}

export function playtestKeysUntouched(storage, before) {
  return PLAYTEST_KEYS.every((key) => readStore(storage, key) === before[key])
}

export function snapshotPlaytest(storage) {
  return Object.fromEntries(PLAYTEST_KEYS.map((key) => [key, readStore(storage, key)]))
}

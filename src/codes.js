// Versioned build codes and save backup checks. No DOM.
import { canTake, takeNode } from './specs.js'
import { validItem } from './loot.js'
import { cast, deckFor, fits } from './campaign.js'
import { namedDeck } from './paradigm.js'
import { SETS } from './sets.js'

const PREFIX = 'SL1.'

const pack = (value) => PREFIX + btoa(unescape(encodeURIComponent(JSON.stringify(value))))
const unpack = (code) => JSON.parse(decodeURIComponent(escape(atob(code.slice(PREFIX.length)))))

export function exportBuildCode(save) {
  return pack({
    v: 1,
    party: [...(save.party ?? [])],
    specs: save.specs ?? {},
    wornLoot: save.wornLoot ?? {},
    sockets: save.sockets ?? {},
    decks: save.decks ?? {},
    deckStart: save.deckStart ?? {},
    loot: (save.loot ?? []).filter(validItem),
  })
}

export function parseBuildQuery(search = '') {
  const q = new URLSearchParams(String(search).startsWith('?') ? String(search).slice(1) : String(search))
  const code = q.get('build')
  if (!code) return null
  const raw = parseBuildCode(code)
  return raw ? { code, raw } : { code, raw: null, invalid: true }
}

export function buildShareUrl(code, base = 'https://shiftline.local/') {
  const url = new URL(base, 'https://shiftline.local/')
  url.search = ''
  url.hash = ''
  url.searchParams.set('build', code)
  return url.toString()
}

export function parseBuildCode(code) {
  if (typeof code !== 'string' || !code.startsWith(PREFIX) || code.length > 20000) return null
  try {
    const raw = unpack(code.trim())
    if (!raw || raw.v !== 1 || !Array.isArray(raw.party)) return null
    return raw
  } catch {
    return null
  }
}

export function previewBuildCode(code) {
  const raw = parseBuildCode(code)
  if (!raw) return null
  const specs = Object.values(raw.specs ?? {}).reduce((n, list) => n + (Array.isArray(list) ? list.length : 0), 0)
  return { party: raw.party, specs, loot: Array.isArray(raw.loot) ? raw.loot.length : 0, decks: Object.keys(raw.decks ?? {}).length }
}

export function importBuildCode(save, code, { playtest = false, levelOf, stacksOf } = {}) {
  const raw = parseBuildCode(code)
  if (!raw) return { ok: false, reason: 'That build code is not valid.' }
  if (playtest && Array.isArray(raw.loot)) {
    const have = new Set((save.loot ?? []).map((item) => item.id))
    for (const item of raw.loot) if (validItem(item) && !have.has(item.id)) save.loot = [...(save.loot ?? []), item]
  }
  const owned = new Set((save.loot ?? []).map((item) => item.id))
  for (const id of raw.party) {
    if (!save.specs?.[id] && !raw.specs?.[id]) continue
    const wanted = Array.isArray(raw.specs?.[id]) ? raw.specs[id] : []
    let taken = []
    const level = levelOf?.(id) ?? 1
    const stacks = stacksOf?.(id) ?? 0
    for (const node of wanted) if (canTake(id, node, taken, level, stacks)) taken = takeNode(id, node, taken, level, stacks)
    save.specs ??= {}
    save.specs[id] = taken
    const worn = raw.wornLoot?.[id] ?? {}
    save.wornLoot ??= {}
    save.wornLoot[id] = { weapon: null, armor: null, relic: null }
    for (const slot of ['weapon', 'armor', 'relic']) {
      const itemId = worn[slot]
      const item = (save.loot ?? []).find((piece) => piece.id === itemId)
      if (itemId && owned.has(itemId) && item?.slot === slot) save.wornLoot[id][slot] = itemId
    }
    if (typeof raw.sockets?.[id] === 'string') {
      save.sockets ??= {}
      save.sockets[id] = raw.sockets[id]
    }
  }
  save.decks ??= {}
  for (const [key, deck] of Object.entries(raw.decks ?? {})) {
    const ids = key.split('-')
    if (fits(deck, ids)) save.decks[key] = deck
  }
  save.deckStart ??= {}
  for (const [key, start] of Object.entries(raw.deckStart ?? {})) if (Number.isInteger(start)) save.deckStart[key] = start
  return { ok: true, preview: previewBuildCode(code) }
}

export function buildTextSummary(save, fighterOf, dummyReport = null, nameOf) {
  const ids = save?.party ?? []
  const label = nameOf ?? ((id) => cast[id]?.name ?? id)
  const party = ids
    .map((id) => {
      const fighter = fighterOf?.(save, id) ?? {}
      const stars = save.ascend?.[id] ?? fighter.ascend ?? 0
      return `${label(id)} Lv ${fighter.level ?? 1}${stars ? ' ★' + stars : ''}`
    })
    .join(' · ')
  const power = ids.reduce((n, id) => n + Math.round((fighterOf?.(save, id)?.attack ?? 1) * 100), 0)
  const worn = ids.flatMap((id) =>
    ['weapon', 'armor', 'relic']
      .map((slot) => (save.loot ?? []).find((item) => item.id === save.wornLoot?.[id]?.[slot]))
      .filter(Boolean),
  )
  const sets = [...new Set(worn.map((item) => item.set).filter(Boolean))].map((key) => SETS[key]?.name ?? key)
  const mythics = [...new Set(worn.filter((item) => item.rarity === 'mythic' || item.unique).map((item) => item.name))]
  const paradigms = ids.length === 3 ? namedDeck(deckFor(save, ids)).map((row) => row.name) : []
  const dps = dummyReport?.dps ?? (save.records?.dummyDps || save.mastery?.dummyDps || 0)
  const dummyLine = dps
    ? `Target Dummy: ${dps} DPS${dummyReport ? ` · ${dummyReport.seconds}s · Depth ${dummyReport.depth}` : ''}`
    : ''
  return [
    'Shiftline Build',
    `Party: ${party || 'none'}`,
    `Total Power: ${power}`,
    `Sets: ${sets.join(', ') || 'none'}`,
    `Mythics: ${mythics.join(', ') || 'none'}`,
    `Paradigms: ${paradigms.join(', ') || 'none'}`,
    dummyLine,
    exportBuildCode(save),
  ]
    .filter(Boolean)
    .join('\n')
}

export function exportSaveJson(save) {
  return JSON.stringify(save)
}

export function importSaveJson(text, restore) {
  if (typeof text !== 'string' || !text.trim()) return null
  try {
    JSON.parse(text)
  } catch {
    return null
  }
  return restore(text)
}

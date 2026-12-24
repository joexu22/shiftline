// Full-party comp presets: roster, specs, worn gear, and the paradigm deck. No DOM.
import { applyLoadout, cleanName, snapshotLoadout } from './loadouts.js'
import { canTake, takeNode } from './specs.js'

export const COMP_SLOTS = 3
export const COMP_NAMES = ['Boss Killer', 'Speed Farm', 'Gauntlet']

export const emptyComps = () => Array.from({ length: COMP_SLOTS }, () => null)

export function snapshotComp(save, name) {
  const party = [...(save.party ?? [])]
  return {
    name: cleanName(name, 'Comp'),
    party,
    members: Object.fromEntries(
      party.map((id) => [
        id,
        {
          specs: [...(save.specs?.[id] ?? [])],
          wornLoot: {
            weapon: save.wornLoot?.[id]?.weapon ?? null,
            armor: save.wornLoot?.[id]?.armor ?? null,
            relic: save.wornLoot?.[id]?.relic ?? null,
          },
          socket: save.sockets?.[id] ?? null,
        },
      ]),
    ),
    deck: Array.isArray(save.decks?.[party.join('-')]) ? structuredClone(save.decks[party.join('-')]) : null,
    deckStart: save.deckStart?.[party.join('-')] ?? 0,
  }
}

export function validComp(raw) {
  if (!raw || typeof raw !== 'object') return null
  const party = Array.isArray(raw.party) ? raw.party.filter((id) => typeof id === 'string') : []
  const members = {}
  for (const id of party) {
    const row = raw.members?.[id]
    if (!row || typeof row !== 'object') continue
    const worn = row.wornLoot && typeof row.wornLoot === 'object' ? row.wornLoot : {}
    members[id] = {
      specs: Array.isArray(row.specs) ? row.specs.filter((node) => typeof node === 'string') : [],
      wornLoot: {
        weapon: typeof worn.weapon === 'string' ? worn.weapon : null,
        armor: typeof worn.armor === 'string' ? worn.armor : null,
        relic: typeof worn.relic === 'string' ? worn.relic : null,
      },
      socket: typeof row.socket === 'string' ? row.socket : null,
    }
  }
  return {
    name: cleanName(raw.name, 'Comp'),
    party,
    members,
    deck: Array.isArray(raw.deck) ? raw.deck : null,
    deckStart: Number.isInteger(raw.deckStart) ? raw.deckStart : 0,
  }
}

export function validComps(raw) {
  const out = emptyComps()
  if (!Array.isArray(raw)) return out
  for (let i = 0; i < COMP_SLOTS; i++) out[i] = validComp(raw[i])
  return out
}

export function applyComp(save, pack, { known = [], levelOf = () => 1, people = [] } = {}) {
  if (!pack) return false
  const allowed = new Set(known.length ? known : people)
  const party = (pack.party ?? []).filter((id) => allowed.has(id))
  if (party.length < 1) return false
  if ((save.party ?? []).length === 3 && party.length !== 3) return false
  save.party = party
  for (const id of party) {
    const row = pack.members?.[id]
    if (!row) continue
    const level = levelOf(id)
    const stacks = save.ascend?.[id] ?? 0
    save.specs ??= {}
    save.specs[id] = []
    for (const node of row.specs ?? []) {
      if (canTake(id, node, save.specs[id], level, stacks)) save.specs[id] = takeNode(id, node, save.specs[id], level, stacks)
    }
    applyLoadout(
      save,
      id,
      { specs: save.specs[id], wornLoot: row.wornLoot, socket: row.socket, deck: null, deckParty: [], deckStart: 0 },
      { level, stacks, people },
    )
  }
  const key = party.join('-')
  if (pack.deck) {
    save.decks ??= {}
    save.decks[key] = structuredClone(pack.deck)
    save.deckStart ??= {}
    save.deckStart[key] = pack.deckStart ?? 0
  }
  return true
}

export function compsHtml(save) {
  const comps = validComps(save.comps)
  const rows = comps
    .map((pack, i) => {
      const label = pack ? pack.name : COMP_NAMES[i]
      return `<div class="loot-slot comp-slot"><b>${label}</b>
        <button data-do="savecomp" data-slot="${i}" data-k="save-comp-${i}">Save</button>
        ${pack ? `<button data-do="loadcomp" data-slot="${i}" data-k="load-comp-${i}">Load</button><button data-do="namecomp" data-slot="${i}" data-k="name-comp-${i}">Rename</button>` : ''}
        <span class="fine">${pack ? pack.party.join(', ') : 'Empty party slot'}</span></div>`
    })
    .join('')
  return `<h3>Party comps</h3><p class="fine">Three named slots save the active roster, specs, worn gear, and paradigm deck. Missing gear and locked climbers are skipped.</p>${rows}`
}

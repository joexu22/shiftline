// Unified RPG save: journey world plus climb progress. No DOM.
import { order, stops, fresh as freshClimb, restore as restoreClimb } from './campaign.js'
import { fresh as freshWorld, restore as restoreWorld, people } from './world/state.js'
import { maps } from './world/maps.js'

export const RPG_KEY = 'shiftline-rpg-v1'
// Absence allows legacy migration. An explicit deletion must survive a reload.
export const DELETED_SLOT = 'null'
export const LEGACY_WORLD_KEY = 'shiftline-world-v1'
export const LEGACY_CLIMB_KEY = 'shiftline-climb-v1'

export function freshRpg() {
  return freshWorld()
}

export function restoreRpg(text, mapTable = maps) {
  if (!text) return null
  let raw
  try {
    raw = JSON.parse(text)
  } catch {
    return null
  }
  if (!raw || typeof raw !== 'object') return null
  if (raw.v === 1 && raw.map) return restoreWorld(text, mapTable)
  if (raw.v === 2) return restoreWorld(text, mapTable)
  return null
}

export function migrateLegacy({ world = null, climb = null } = {}, mapTable = maps) {
  const rpg = world ? restoreWorld(typeof world === 'string' ? world : JSON.stringify(world), mapTable) : freshRpg()
  if (!rpg) return null
  if (climb) {
    const old = restoreClimb(typeof climb === 'string' ? climb : JSON.stringify(climb))
    if (old) {
      rpg.climbAt = old.at
      rpg.climbDone = old.done
      rpg.best = old.best ?? {}
      rpg.told = old.told ?? {}
      rpg.climbVows = old.vows ?? {}
      rpg.climbParty = old.party ?? rpg.climbParty
      if (!world) {
        rpg.flags.stair = true
        rpg.flags.bell = true
        rpg.flags.arrived = true
        rpg.party = ['ash', 'io', 'cal']
        rpg.met = [...order]
        rpg.place = 'climb'
        for (const id of order) {
          if (old.xp?.[id] != null) rpg.xp[id] = old.xp[id]
          if (old.specs?.[id]) rpg.specs[id] = old.specs[id]
          if (old.ascend?.[id] != null) rpg.ascend[id] = old.ascend[id]
        }
        rpg.coins = old.coins ?? rpg.coins
        rpg.shards = old.shards ?? rpg.shards
        rpg.depth = old.depth ?? 0
        rpg.loot = old.loot ?? []
        rpg.wornLoot = old.wornLoot ?? rpg.wornLoot
        rpg.lootSeq = old.lootSeq ?? 1
        rpg.level = old.level ?? rpg.level
      }
    }
  }
  if (rpg.flags?.stair) {
    rpg.met = people.filter((id) => rpg.party.includes(id) || (rpg.met ?? []).includes(id) || ['ash', 'io', 'cal'].includes(id))
  }
  rpg.v = 2
  return rpg
}

export function asClimb(rpg) {
  return {
    ...rpg,
    at: rpg.climbAt ?? [0, 0],
    done: !!rpg.climbDone,
    vows: rpg.climbVows ?? {},
    party: rpg.climbParty ?? ['ash', 'io', 'cal'],
    unified: true,
  }
}

export function fromClimb(rpg, climb) {
  const next = {
    ...rpg,
    xp: { ...rpg.xp, ...climb.xp },
    specs: { ...rpg.specs, ...climb.specs },
    ascend: { ...rpg.ascend, ...climb.ascend },
    wornLoot: climb.wornLoot ?? rpg.wornLoot,
    loot: climb.loot ?? rpg.loot,
    lootSeq: climb.lootSeq ?? rpg.lootSeq,
    coins: climb.coins ?? rpg.coins,
    shards: climb.shards ?? rpg.shards,
    depth: climb.depth ?? rpg.depth,
    loadouts: climb.loadouts ?? rpg.loadouts,
    comps: climb.comps ?? rpg.comps,
    sovereignClear: !!(climb.sovereignClear || rpg.sovereignClear),
    mythicPity: climb.mythicPity ?? rpg.mythicPity ?? 0,
    bounties: climb.bounties ?? rpg.bounties,
    requests: climb.requests ?? rpg.requests,
    setTokens: climb.setTokens ?? rpg.setTokens,
    runs: climb.runs ?? rpg.runs,
    gauntletRecords: climb.gauntletRecords ?? rpg.gauntletRecords,
    trialBest: climb.trialBest ?? rpg.trialBest ?? 0,
    trialLog: climb.trialLog ?? rpg.trialLog,
    mastery: climb.mastery ?? rpg.mastery,
    bossBests: climb.bossBests ?? rpg.bossBests,
    bossClears: climb.bossClears ?? rpg.bossClears,
    pinnedHunt: climb.pinnedHunt ?? rpg.pinnedHunt ?? null,
    records: climb.records ?? rpg.records,
    runes: climb.runes ?? rpg.runes,
    level: climb.level ?? rpg.level,
    decks: { ...rpg.decks, ...climb.decks },
    deckStart: { ...(rpg.deckStart ?? {}), ...(climb.deckStart ?? {}) },
    climbAt: climb.at ?? rpg.climbAt,
    climbDone: !!climb.done,
    climbParty: climb.party ?? rpg.climbParty,
    climbVows: climb.vows ?? rpg.climbVows,
    best: climb.best ?? rpg.best,
    told: climb.told ?? rpg.told,
    place: 'climb',
  }
  const met = new Set(next.met ?? next.party)
  for (const id of order) {
    const s = stops.findIndex((t) => t.who === id)
    if (id === 'ash' || next.party.includes(id)) met.add(id)
    if (s >= 0 && (next.climbDone || next.climbAt[0] > s || (next.climbAt[0] === s && next.climbAt[1] > 0))) met.add(id)
  }
  next.met = people.filter((id) => met.has(id))
  return next
}

export function openStair(rpg) {
  const next = { ...rpg, flags: { ...rpg.flags, stair: true, bell: true }, place: 'climb' }
  next.met = people.filter((id) => next.party.includes(id) || ['ash', 'io', 'cal'].includes(id) || (next.met ?? []).includes(id))
  if (!next.climbAt) next.climbAt = [0, 0]
  return next
}

export function climbMet(rpg) {
  const known = new Set(rpg.met ?? rpg.party ?? ['ash'])
  known.add('ash')
  if (rpg.party?.includes('io') || rpg.flags?.io) known.add('io')
  if (rpg.party?.includes('cal') || rpg.flags?.cal) known.add('cal')
  return order.filter((id) => known.has(id))
}

export function loadCampaign(storage, mapTable = maps, key = RPG_KEY) {
  const read = (name) => {
    try {
      return storage.getItem(name)
    } catch {
      return null
    }
  }
  const raw = read(key)
  if (raw === DELETED_SLOT) return null
  const current = restoreRpg(raw, mapTable)
  if (current) return current
  if (key !== RPG_KEY) return null
  const world = read(LEGACY_WORLD_KEY)
  const climb = read(LEGACY_CLIMB_KEY)
  if (!world && !climb) return null
  return migrateLegacy({ world, climb }, mapTable)
}

export { freshClimb }

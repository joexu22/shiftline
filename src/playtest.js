// Playtest checkpoints and loadout presets. No DOM. Real saves are never written here.
import { stops, order, fresh as freshClimb, restore as restoreClimb, met, field, levelAt } from './campaign.js'
import { fresh as freshWorld, restore as restoreWorld, people } from './world/state.js'
import { maps } from './world/maps.js'
import { foes } from './world/data.js'
import { total, CAP, foeLevel, pace } from './growth.js'
import { DEPTHS, emptyWornLoot, rollItem } from './loot.js'
import { TREES, canTake, emptySpecs, emptySockets, specPoints, takeNode } from './specs.js'

export const REAL_CLIMB_KEY = 'shiftline-climb-v1'
export const REAL_WORLD_KEY = 'shiftline-world-v1'
export const REAL_RPG_KEY = 'shiftline-rpg-v1'
export const PLAYTEST_CLIMB_KEY = 'shiftline-playtest-climb-v1'
export const PLAYTEST_WORLD_KEY = 'shiftline-playtest-world-v1'
export const PLAYTEST_RPG_KEY = 'shiftline-playtest-rpg-v1'
export const PLAYTEST_DECK_KEY = 'shiftline-playtest-deck-v1'
export const REAL_DECK_KEY = 'shiftline-deck-v1'
export const PRESETS = {
  baseline: { name: 'Baseline', tip: 'Level-matched, starter kit, no specs spent.' },
  matched: { name: 'Level-Matched', tip: 'Sensible specs, rolled gear, embers, coins and shards.' },
  mythic: { name: 'Decked Out', tip: 'Mythic affixes, extra purse, every spec point left free.' },
}
export const DIFFICULTIES = ['gentle', 'standard', 'harsh']

let playtestOn = false
export const isPlaytest = () => playtestOn
export function beginPlaytest() {
  playtestOn = true
}
export function endPlaytest() {
  playtestOn = false
}
export const climbSaveKey = () => (playtestOn ? PLAYTEST_CLIMB_KEY : REAL_CLIMB_KEY)
export const worldSaveKey = () => (playtestOn ? PLAYTEST_WORLD_KEY : REAL_WORLD_KEY)
export const rpgSaveKey = () => (playtestOn ? PLAYTEST_RPG_KEY : REAL_RPG_KEY)
export const deckSaveKey = () => (playtestOn ? PLAYTEST_DECK_KEY : REAL_DECK_KEY)

const clampLevel = (n) => Math.max(1, Math.min(CAP, Math.round(Number(n) || 1)))
const clampDepth = (n) => (DEPTHS.includes(+n) ? +n : 0)
const clampDiff = (k) => (DIFFICULTIES.includes(k) ? k : 'standard')

export function climbCheckpoints() {
  const list = []
  stops.forEach((stop, s) => {
    stop.nodes.forEach((node, n) => {
      if (node.type !== 'gate' && !node.enemy) return
      list.push({
        id: stop.key === 'warden' ? 'climb:trial' : stop.key === 'gate' ? 'climb:gate' : `climb:${stop.key}:${n}`,
        mode: 'climb',
        group: stop.name,
        label: node.title,
        s,
        n,
        trial: stop.key === 'warden',
        level: node.type === 'gate' ? 1 : levelAt(s, n),
      })
    })
  })
  return list
}

const journeySpot = (map, spot) => {
  const place = maps[map]
  const at = place.spots[spot] ?? place.spots.start ?? Object.values(place.spots)[0]
  return { map, at: [at[0], at[1]], face: at[2] ?? 'down' }
}

export function journeyCheckpoints() {
  return [
    { id: 'journey:shore', mode: 'journey', group: 'Shore', label: 'The Salt Shore', ...journeySpot('shore', 'start'), level: 1, stage: 'shore' },
    { id: 'journey:saltfoot', mode: 'journey', group: 'Saltfoot', label: 'Saltfoot', ...journeySpot('town', 'plaza'), level: 2, stage: 'town' },
    { id: 'journey:mouth', mode: 'journey', group: 'Cistern', label: 'The Mouth', ...journeySpot('mouth', 'south'), level: 3, stage: 'io' },
    { id: 'journey:pillars', mode: 'journey', group: 'Cistern', label: 'Hall of Pillars', ...journeySpot('pillars', 'south'), level: 4, stage: 'io' },
    { id: 'journey:sluice', mode: 'journey', group: 'Cistern', label: 'The Sluice', ...journeySpot('sluice', 'south'), level: 4, stage: 'io' },
    { id: 'journey:cell', mode: 'journey', group: 'Cistern', label: 'The Long Cell', ...journeySpot('cell', 'south'), level: 5, stage: 'cal' },
    { id: 'journey:breath', mode: 'journey', group: 'Cistern', label: 'The Breathing Floor', ...journeySpot('breath', 'south'), level: 5, stage: 'cal' },
    { id: 'journey:garden', mode: 'journey', group: 'Cistern', label: 'The Root Garden', ...journeySpot('garden', 'south'), level: 6, stage: 'cal' },
    { id: 'journey:matron', mode: 'journey', group: 'Boss', label: 'Silt Matron', ...journeySpot('garden', 'south'), level: foes.matron.level, stage: 'cal' },
    { id: 'journey:stairwell', mode: 'journey', group: 'Cistern', label: 'The Bell Stair', ...journeySpot('stairwell', 'south'), level: 7, stage: 'shrine' },
    { id: 'journey:ram', mode: 'journey', group: 'Boss', label: 'The Old Ram', ...journeySpot('road', 'west'), level: foes.ram.level, stage: 'cal' },
    { id: 'journey:hermit', mode: 'journey', group: 'Boss', label: 'Tolling Hermit', ...journeySpot('bell', 'south'), level: foes.hermit.level, stage: 'shrine' },
    { id: 'journey:stair', mode: 'journey', group: 'Climb', label: 'The open stair', ...journeySpot('town', 'plaza'), level: 8, stage: 'stair' },
  ]
}

export const checkpoints = () => [...climbCheckpoints(), ...journeyCheckpoints()]
export const checkpointOf = (id) => checkpoints().find((c) => c.id === id) ?? null

function sensibleSpecs(id, level) {
  const taken = []
  const orderNodes = ['virtue', 'feat', 'sin'].flatMap((branch) => TREES[id].nodes.filter((n) => n.branch === branch))
  let moved = true
  while (moved) {
    moved = false
    for (const node of orderNodes) {
      if (!canTake(id, node.id, taken, level)) continue
      taken.push(...takeNode(id, node.id, taken, level).slice(taken.length))
      moved = true
      break
    }
  }
  return taken
}

function kit(ids, level, rarity, seed0) {
  const loot = []
  const wornLoot = emptyWornLoot(ids)
  let seq = 1
  for (const id of ids) {
    for (const slot of ['weapon', 'armor', 'relic']) {
      const item = rollItem({ seed: seed0 + seq * 17, id: `loot-${seq}`, slot, rarity, ilvl: level })
      loot.push(item)
      wornLoot[id][slot] = item.id
      seq++
    }
  }
  return { loot, wornLoot, lootSeq: seq }
}

function applyPreset(save, ids, preset, level, seed0) {
  save.depth = clampDepth(save.depth)
  if (preset === 'baseline') {
    save.specs = emptySpecs(ids)
    save.loot = []
    save.wornLoot = emptyWornLoot(ids)
    save.sockets = emptySockets(ids)
    return save
  }
  if (preset === 'matched') {
    save.specs = Object.fromEntries(ids.map((id) => [id, sensibleSpecs(id, level)]))
    Object.assign(save, kit(ids, level, level >= 8 ? 'rare' : 'uncommon', seed0))
    save.coins = Math.max(save.coins ?? 0, 80 + level * 18)
    save.shards = 4 + level
    return save
  }
  save.specs = emptySpecs(ids)
  Object.assign(save, kit(ids, Math.min(CAP, level + 2), 'mythic', seed0 + 90))
  save.coins = Math.max(save.coins ?? 0, 400 + level * 30)
  save.shards = 20 + level * 2
  return save
}

function climbParty(save, s) {
  const known = met(save)
  if (s <= 1) return field(save, s, Math.min(save.at[1], stops[s].nodes.length - 1)).ids
  if (s === 2) return ['ash', 'io']
  const need = stops[s].who
  const ids = known.slice(0, 3)
  if (need && !ids.includes(need)) ids[2] = need
  return ids.slice(0, 3)
}

export function makeClimbSave(checkpoint, opts = {}) {
  const point = typeof checkpoint === 'string' ? checkpointOf(checkpoint) : checkpoint
  if (!point || point.mode !== 'climb') throw new Error('Unknown climb checkpoint')
  const level = clampLevel(opts.level ?? point.level)
  const save = freshClimb()
  save.at = [point.s, point.n]
  save.level = clampDiff(opts.difficulty)
  save.depth = clampDepth(opts.depth)
  save.party = climbParty({ ...save, at: [point.s, point.n] }, point.s)
  const known = met(save)
  for (const id of known) save.xp[id] = total(level)
  if (stops[point.s].who && point.n > 0) save.told[stops[point.s].who] = true
  applyPreset(save, order, opts.preset ?? 'baseline', level, 1000 + point.s * 20 + point.n)
  const stacks = Math.max(0, Math.min(5, opts.ascend | 0))
  for (const id of order) save.ascend[id] = stacks
  return restoreClimb(JSON.stringify(save))
}

const journeyFlags = {
  shore: { arrived: true },
  town: { arrived: true, 'met-dov': true, pushed: true, 'met-odile': true },
  io: { arrived: true, 'met-dov': true, pushed: true, 'met-odile': true, io: true, 'heard-odile': true, key: true },
  cal: { arrived: true, 'met-dov': true, pushed: true, 'met-odile': true, io: true, 'heard-odile': true, key: true, cal: true },
    stair: {
      arrived: true,
      'met-dov': true,
      pushed: true,
      'met-odile': true,
      io: true,
      'heard-odile': true,
      key: true,
      cal: true,
      matron: true,
      shrine: true,
      bell: true,
      stair: true,
      finished: true,
    },
    shrine: {
    arrived: true,
    'met-dov': true,
    pushed: true,
    'met-odile': true,
    io: true,
    'heard-odile': true,
    key: true,
    cal: true,
    matron: true,
    shrine: true,
    'vine-garden': true,
    'vine-stair': true,
    pillars: true,
    shortcut: true,
    drained: true,
  },
}

function journeyParty(stage) {
  if (stage === 'shore' || stage === 'town') return ['ash']
  if (stage === 'io') return ['ash', 'io']
  return ['ash', 'io', 'cal']
}

function journeyGear(save, stage, preset) {
  if (preset === 'baseline') return
  const wear = (id, slot, item) => {
    save.worn[id][slot] = item
  }
  if (stage !== 'shore') {
    wear('ash', 'coat', 'sail')
    if (save.party.includes('io')) wear('io', 'hand', 'blank')
  }
  if (stage === 'cal' || stage === 'shrine' || stage === 'stair') {
    wear('ash', 'hand', 'door')
    wear('io', 'hand', 'hymnal')
    wear('cal', 'hand', 'falchion')
    wear('ash', 'coat', 'quilt')
  }
}

function journeyEmbers(save, stage, preset) {
  if (preset === 'baseline' || stage === 'shore') return
  save.embers.cinder = 'ash'
  if (save.party.includes('io')) save.embers.dew = 'io'
  if (stage === 'cal' || stage === 'shrine' || stage === 'stair') {
    save.embers.rime = 'cal'
    save.embers.toll = 'ash'
  }
  if (stage === 'shrine' || stage === 'stair') {
    save.embers.thistle = 'io'
    save.embers.horn = 'cal'
  }
}

export function makeJourneySave(checkpoint, opts = {}) {
  const point = typeof checkpoint === 'string' ? checkpointOf(checkpoint) : checkpoint
  if (!point || point.mode !== 'journey') throw new Error('Unknown journey checkpoint')
  const level = clampLevel(opts.level ?? point.level)
  const save = freshWorld()
  const stage = point.stage
  save.party = journeyParty(stage)
  save.flags = { ...journeyFlags[stage] }
  save.map = point.map
  save.at = [...point.at]
  save.face = point.face
  save.level = clampDiff(opts.difficulty)
  save.depth = clampDepth(opts.depth)
  save.bag = { broth: 2, candle: 1 }
  if (stage !== 'shore' && stage !== 'town') save.bag.key = 1
  for (const id of save.party) {
    save.xp[id] = total(level)
    save.hp[id] = 1
  }
  if (stage === 'shrine' || stage === 'stair') save.grace = 18
  journeyGear(save, stage, opts.preset ?? 'baseline')
  journeyEmbers(save, stage, opts.preset ?? 'baseline')
  applyPreset(save, people, opts.preset ?? 'baseline', level, 2000 + point.level * 11)
  const stacks = Math.max(0, Math.min(5, opts.ascend | 0))
  for (const id of people) save.ascend[id] = stacks
  const ready = restoreWorld(JSON.stringify(save), maps)
  for (const id of ready.party) ready.hp[id] = 99999
  return restoreWorld(JSON.stringify(ready), maps)
}

export function makeSave(checkpoint, opts = {}) {
  const point = typeof checkpoint === 'string' ? checkpointOf(checkpoint) : checkpoint
  if (!point) throw new Error('Unknown checkpoint')
  return point.mode === 'climb' ? makeClimbSave(point, opts) : makeJourneySave(point, opts)
}

export function parsePlaytestQuery(search = '') {
  const q = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
  const raw = q.get('playtest')
  if (!raw) return null
  const id = raw.includes(':') ? raw : raw.replaceAll('.', ':')
  const point = checkpointOf(id) ?? checkpointOf(`climb:${id}`) ?? checkpointOf(`journey:${id}`)
  if (!point) return null
  return {
    id: point.id,
    preset: PRESETS[q.get('preset')] ? q.get('preset') : 'baseline',
    level: q.has('level') ? clampLevel(q.get('level')) : point.level,
    depth: clampDepth(q.get('depth') ?? 0),
    difficulty: clampDiff(q.get('difficulty') ?? 'standard'),
  }
}

export function readStore(storage, key) {
  try {
    return storage.getItem(key)
  } catch {
    return null
  }
}
export function writeStore(storage, key, value) {
  try {
    storage.setItem(key, value)
  } catch {}
}
export function realSaves(storage) {
  return {
    climb: readStore(storage, REAL_CLIMB_KEY),
    world: readStore(storage, REAL_WORLD_KEY),
    rpg: readStore(storage, REAL_RPG_KEY),
    deck: readStore(storage, REAL_DECK_KEY),
  }
}
export function realSavesUntouched(storage, before) {
  const now = realSaves(storage)
  return now.climb === before.climb && now.world === before.world && now.rpg === before.rpg && now.deck === before.deck
}

export const expectedClimbLevel = (s, n) => (stops[s]?.nodes[n]?.type === 'gate' ? 1 : levelAt(s, n))
export const expectedJourneyLevel = (kind) => foes[kind]?.level ?? Math.floor(pace(1))
export { foeLevel, specPoints }

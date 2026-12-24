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
  mythic: { name: 'Decked Out', tip: 'Mythic sets, Radiant Runes, specs, and an extra purse.' },
  virtue: { name: 'Virtue Bastion', tip: 'Ash, Io, Nia. Last Watch and Second Room, Horn and Dew, overheal chain.', party: ['ash', 'io', 'nia'], showcase: true },
  sin: { name: 'Sin Crit-Burst', tip: 'Cal, Vex, Len. Clean Order and Ember Court, Cinder resonance, full-spend burst.', party: ['cal', 'vex', 'len'], showcase: true },
  debuff: { name: 'Debuff-Stagger Engine', tip: 'Rue, Vex, Io. Salt Bell, Rime and Toll, debuffs stretch stagger.', party: ['rue', 'vex', 'io'], showcase: true },
  shift: { name: 'Shift-Strike Chain', tip: 'Ash, Cal, Len. Ember Court 3pc, shift strikes, Cinder chain.', party: ['ash', 'cal', 'len'], showcase: true },
  ascended: { name: 'Ascended Depth 10 Mythic', tip: 'All seven ascended, Depth 10, Mythic sets and sockets.', party: ['ash', 'cal', 'len'], showcase: true, depth: 10, ascend: 2 },
}
export const SHOWCASES = {
  virtue: {
    party: ['ash', 'io', 'nia'],
    specs: {
      ash: ['ash-v1', 'ash-v2', 'ash-v3', 'ash-v4', 'ash-f1', 'ash-f4'],
      io: ['io-v1', 'io-v2', 'io-v3', 'io-v4'],
      nia: ['nia-v1', 'nia-v2', 'nia-v3', 'nia-v4', 'nia-f2', 'nia-f4'],
    },
    sets: { ash: 'watch', io: 'infirmary', nia: 'infirmary' },
    uniques: { ash: 'lastwatch', io: 'overflow', nia: 'secondroom' },
    embers: { horn: 'ash', dew: 'io', thistle: 'nia' },
    sockets: { ash: 'horn', io: 'dew', nia: 'thistle' },
  },
  sin: {
    party: ['cal', 'vex', 'len'],
    specs: {
      cal: ['cal-s1', 'cal-s2', 'cal-s3', 'cal-s4', 'cal-s5'],
      vex: ['vex-v1', 'vex-v2', 'vex-f2', 'vex-f4'],
      len: ['len-s1', 'len-s2', 'len-s3', 'len-s4', 'len-s5'],
    },
    sets: { cal: 'market', vex: 'embercourt', len: 'embercourt' },
    uniques: { cal: 'cleanorder', vex: 'dryletter', len: 'fouropenings' },
    embers: { cinder: 'len', toll: 'vex', rime: 'cal' },
    sockets: { len: 'cinder', vex: 'toll' },
  },
  debuff: {
    party: ['rue', 'vex', 'io'],
    specs: {
      rue: ['rue-s1', 'rue-s2', 'rue-s3', 'rue-s4', 'rue-f1', 'rue-f4'],
      vex: ['vex-s1', 'vex-s2', 'vex-s3', 'vex-s4', 'vex-s5'],
      io: ['io-f1', 'io-f4', 'io-s1', 'io-s2'],
    },
    sets: { rue: 'cistern', vex: 'cistern', io: 'cistern' },
    uniques: { rue: 'rewritten', vex: 'heldbreath', io: 'barb' },
    embers: { rime: 'rue', toll: 'vex', dew: 'io' },
    sockets: { rue: 'rime', vex: 'toll' },
  },
  shift: {
    party: ['ash', 'cal', 'len'],
    specs: {
      ash: ['ash-s1', 'ash-s2', 'ash-s3', 'ash-s4', 'ash-s5'],
      cal: ['cal-s1', 'cal-s2', 'cal-f1', 'cal-f2', 'cal-f4'],
      len: ['len-s1', 'len-s2', 'len-s3', 'len-s4', 'len-s5'],
    },
    sets: { ash: 'embercourt', cal: 'embercourt', len: 'embercourt' },
    uniques: { ash: 'lastwatch', cal: 'firstshift', len: 'fouropenings' },
    embers: { cinder: 'cal', horn: 'ash', rime: 'len' },
    sockets: { cal: 'cinder', ash: 'horn' },
  },
  ascended: {
    party: ['ash', 'cal', 'len'],
    specs: {
      ash: ['ash-v1', 'ash-v2', 'ash-s1', 'ash-s2', 'ash-s3', 'ash-s4', 'ash-s5'],
      cal: ['cal-s1', 'cal-s2', 'cal-s3', 'cal-s4', 'cal-s5', 'cal-f4'],
      len: ['len-s1', 'len-s2', 'len-s3', 'len-s4', 'len-s5', 'len-f4'],
      io: ['io-v1', 'io-v2', 'io-v3', 'io-v4'],
      vex: ['vex-v1', 'vex-v2', 'vex-f4'],
      nia: ['nia-v1', 'nia-v2', 'nia-v3', 'nia-v4'],
      rue: ['rue-s1', 'rue-s2', 'rue-s3', 'rue-f4'],
    },
    sets: { ash: 'watch', io: 'infirmary', cal: 'market', vex: 'cistern', nia: 'infirmary', rue: 'cistern', len: 'embercourt' },
    uniques: { ash: 'lastwatch', io: 'overflow', cal: 'cleanorder', vex: 'dryletter', nia: 'secondroom', rue: 'lockedkitchen', len: 'fouropenings' },
    embers: { cinder: 'len', thistle: 'io', dew: 'nia', toll: 'vex', rime: 'rue', horn: 'ash' },
    sockets: { ash: 'horn', io: 'thistle', cal: 'cinder', vex: 'toll', nia: 'dew', rue: 'rime', len: 'cinder' },
  },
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
export const SLOT_KEY = 'shiftline-rpg-slot'
export const slotSaveKey = (slot = 1) => (slot === 1 ? REAL_RPG_KEY : `shiftline-rpg-v1-${slot}`)
export function activeSlot(storage = globalThis.localStorage) {
  try {
    const n = Number(storage?.getItem(SLOT_KEY))
    return n === 2 || n === 3 ? n : 1
  } catch {
    return 1
  }
}
export function setActiveSlot(slot, storage = globalThis.localStorage) {
  const n = slot === 2 || slot === 3 ? slot : 1
  try {
    storage?.setItem(SLOT_KEY, String(n))
  } catch {}
  return n
}
export const rpgSaveKey = () => (playtestOn ? PLAYTEST_RPG_KEY : slotSaveKey(activeSlot()))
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
        id: stop.key === 'warden' ? 'climb:trial' : stop.key === 'sovereign' ? 'climb:sovereign' : stop.key === 'gate' ? 'climb:gate' : `climb:${stop.key}:${n}`,
        mode: 'climb',
        group: stop.name,
        label: node.title,
        s,
        n,
        trial: stop.key === 'warden',
        sovereign: stop.key === 'sovereign',
        level: node.type === 'gate' ? 1 : levelAt(s, n),
      })
    })
  })
  list.push({ id: 'climb:gauntlet', mode: 'climb', group: 'Gauntlet', label: 'Boss rush', s: 0, n: 0, trial: false, gauntlet: true, level: 8 })
  const warden = stops.findIndex((stop) => stop.key === 'warden')
  const sovereign = stops.findIndex((stop) => stop.key === 'sovereign')
  const wardenBoss = stops[warden].nodes.findIndex((node) => node.enemy)
  const sovereignBoss = stops[sovereign].nodes.findIndex((node) => node.enemy)
  list.push({
    id: 'climb:warden',
    mode: 'climb',
    group: 'Phase 2',
    label: 'Depth 5 Warden',
    s: warden,
    n: wardenBoss,
    trial: true,
    phase2: true,
    level: 16,
    depth: 5,
    preset: 'mythic',
    ascend: 1,
  })
  const crown = list.find((point) => point.id === 'climb:sovereign')
  if (crown) Object.assign(crown, { label: 'Cinder Sovereign', level: 20, depth: 2, preset: 'ascended', ascend: 2, s: sovereign, n: sovereignBoss })
  list.push({ id: 'climb:ember', mode: 'climb', group: 'Trial', label: 'EMBER-42', s: 0, n: 0, ember: true, level: 12, depth: 2, preset: 'matched', ascend: 0 })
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
    { id: 'journey:endgame', mode: 'journey', group: 'Saltfoot', label: 'Endgame Hub', ...journeySpot('town', 'plaza'), level: 16, stage: 'stair', endgame: true, preset: 'mythic', depth: 2, ascend: 1 },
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

function takeList(id, nodes, level, stacks = 0) {
  let taken = []
  for (const node of nodes) taken = takeNode(id, node, taken, level, stacks)
  return taken
}

function showcaseKit(ids, level, seed0, show) {
  const loot = []
  const wornLoot = emptyWornLoot(ids)
  let seq = 1
  for (const id of ids) {
    for (const slot of ['weapon', 'armor', 'relic']) {
      const item = rollItem({
        seed: seed0 + seq * 17,
        id: `loot-${seq}`,
        slot,
        rarity: 'mythic',
        ilvl: Math.min(30, level + 2),
        unique: slot === 'weapon' ? show.uniques?.[id] : undefined,
        set: show.sets?.[id],
      })
      loot.push(item)
      wornLoot[id][slot] = item.id
      seq++
    }
  }
  return { loot, wornLoot, lootSeq: seq }
}

function applyShowcase(save, ids, preset, level, seed0) {
  const show = SHOWCASES[preset]
  const stacks = Math.max(0, save.ascend?.ash ?? 0)
  save.playtestAll = true
  save.specs = emptySpecs(ids)
  for (const id of ids) save.specs[id] = takeList(id, show.specs[id] ?? [], level, stacks)
  Object.assign(save, showcaseKit(ids, level, seed0, show))
  save.sockets = emptySockets(ids)
  save.embers = { ...(save.embers ?? {}), ...show.embers }
  for (const [id, ember] of Object.entries(show.sockets ?? {})) {
    if (ids.includes(id) && save.embers[ember] === id) save.sockets[id] = ember
  }
  save.coins = Math.max(save.coins ?? 0, 500)
  save.shards = Math.max(save.shards ?? 0, 40)
  save.runes = { ...(save.runes ?? {}), 'ashfire:minor': 2, 'aegis:minor': 1 }
  for (const item of save.loot ?? []) {
    if (item.rarity !== 'mythic' || item.slot !== 'weapon') continue
    item.runes = ['ashfire:minor', item.runes?.[1] ?? null]
  }
  return save
}

function applyPreset(save, ids, preset, level, seed0) {
  save.depth = clampDepth(save.depth)
  if (SHOWCASES[preset]) return applyShowcase(save, ids, preset, level, seed0)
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
  save.specs = Object.fromEntries(ids.map((id) => [id, sensibleSpecs(id, level)]))
  Object.assign(save, kit(ids, Math.min(CAP, level + 2), 'mythic', seed0 + 90))
  const sets = ['embercourt', 'market', 'watch', 'cistern', 'infirmary']
  for (const [i, id] of ids.entries()) {
    for (const slot of ['weapon', 'armor', 'relic']) {
      const item = save.loot.find((piece) => piece.id === save.wornLoot[id][slot])
      if (item) item.set = sets[i % sets.length]
    }
  }
  save.runes = { 'ashfire:radiant': 1, 'fracture:radiant': 1 }
  for (const item of save.loot ?? []) {
    if (item.rarity === 'mythic' && item.slot === 'weapon') item.runes = ['ashfire:radiant', 'fracture:radiant']
  }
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
  if (point.sovereign || point.phase2 || point.ember) {
    save.done = true
    save.playtestAll = true
  }
  save.level = clampDiff(opts.difficulty)
  save.depth = clampDepth(opts.depth ?? point.depth ?? 0)
  const preset = PRESETS[opts.preset] ? opts.preset : PRESETS[point.preset] ? point.preset : 'baseline'
  const stacks = Math.max(0, Math.min(5, (opts.ascend ?? point.ascend ?? PRESETS[preset]?.ascend ?? 0) | 0))
  for (const id of order) save.ascend[id] = stacks
  if (opts.depth == null && point.depth == null && PRESETS[preset]?.depth != null) save.depth = clampDepth(PRESETS[preset].depth)
  const picked = Array.isArray(opts.party) ? opts.party.filter((id) => order.includes(id)) : null
  save.party = picked?.length === 3 ? picked : PRESETS[preset]?.showcase ? [...(SHOWCASES[preset].party)] : climbParty({ ...save, at: [point.s, point.n] }, point.s)
  if (PRESETS[preset]?.showcase || picked) save.playtestAll = true
  const known = met(save)
  for (const id of known) save.xp[id] = total(level)
  if (stops[point.s].who && point.n > 0) save.told[stops[point.s].who] = true
  applyPreset(save, order, preset, level, 1000 + point.s * 20 + point.n)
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

function journeyShowcaseParty(preset) {
  const base = SHOWCASES[preset]?.party ?? ['ash', 'io', 'cal']
  return base.slice(0, 3)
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
  const preset = PRESETS[opts.preset] ? opts.preset : PRESETS[point.preset] ? point.preset : 'baseline'
  const picked = Array.isArray(opts.party) ? [...new Set(opts.party)].filter((id) => people.includes(id)) : null
  save.party = picked?.length ? picked.slice(0, 3) : PRESETS[preset]?.showcase ? journeyShowcaseParty(preset) : journeyParty(stage)
  if (PRESETS[preset]?.showcase || picked) {
    save.playtestAll = true
    save.met = [...people]
  }
  save.flags = { ...journeyFlags[stage] }
  save.map = point.map
  save.at = [...point.at]
  save.face = point.face
  save.level = clampDiff(opts.difficulty)
  save.depth = clampDepth(opts.depth ?? point.depth ?? 0)
  save.bag = { broth: 2, candle: 1 }
  if (stage !== 'shore' && stage !== 'town') save.bag.key = 1
  for (const id of save.party) {
    save.xp[id] = total(level)
    save.hp[id] = 1
  }
  if (stage === 'shrine' || stage === 'stair') save.grace = 18
  journeyGear(save, stage, preset)
  journeyEmbers(save, stage, preset)
  if (opts.depth == null && point.depth == null && PRESETS[preset]?.depth != null) save.depth = clampDepth(PRESETS[preset].depth)
  const stacks = Math.max(0, Math.min(5, (opts.ascend ?? point.ascend ?? PRESETS[preset]?.ascend ?? 0) | 0))
  for (const id of people) save.ascend[id] = stacks
  for (const id of people) if (save.playtestAll) save.xp[id] = total(level)
  applyPreset(save, people, preset, level, 2000 + point.level * 11)
  if (point.endgame) endgameHub(save, level)
  const ready = restoreWorld(JSON.stringify(save), maps)
  for (const id of ready.party) ready.hp[id] = 99999
  return restoreWorld(JSON.stringify(ready), maps)
}

function endgameHub(save, level) {
  save.playtestAll = true
  save.met = [...people]
  save.party = ['ash', 'io', 'cal']
  save.flags = { ...journeyFlags.stair }
  save.climbDone = true
  save.climbAt = [8, 0]
  save.done = true
  save.coins = Math.max(save.coins ?? 0, 800)
  save.shards = Math.max(save.shards ?? 0, 48)
  save.setTokens = Math.max(save.setTokens ?? 0, 3)
  save.runes = { ...(save.runes ?? {}), 'ashfire:greater': 2, 'aegis:radiant': 1, 'fracture:minor': 3 }
  for (const id of people) save.xp[id] = total(level)
  const piece = (save.loot ?? []).find((item) => item.rarity === 'mythic')
  if (piece) {
    piece.temper = 5
    piece.imprint = 'staggering'
    piece.runes = ['ashfire:greater', piece.runes?.[1] ?? 'aegis:radiant']
  }
  save.requests = { done: { temper: true, socket: true, terrace: true }, claimed: {}, thanks: '' }
  return save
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
  const preset = PRESETS[q.get('preset')] ? q.get('preset') : PRESETS[point.preset] ? point.preset : 'baseline'
  return {
    id: point.id,
    preset,
    level: q.has('level') ? clampLevel(q.get('level')) : point.level,
    depth: q.has('depth') ? clampDepth(q.get('depth')) : (point.depth ?? PRESETS[preset]?.depth ?? 0),
    difficulty: clampDiff(q.get('difficulty') ?? 'standard'),
    ascend: q.has('ascend') ? Math.max(0, Math.min(5, +q.get('ascend') || 0)) : (point.ascend ?? PRESETS[preset]?.ascend ?? 0),
    party: q.get('party') ? q.get('party').split(',').map((id) => id.trim()).filter(Boolean) : (PRESETS[preset]?.party ?? null),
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
    rpg2: readStore(storage, slotSaveKey(2)),
    rpg3: readStore(storage, slotSaveKey(3)),
    deck: readStore(storage, REAL_DECK_KEY),
  }
}
export function realSavesUntouched(storage, before) {
  const now = realSaves(storage)
  return now.climb === before.climb && now.world === before.world && now.rpg === before.rpg && now.rpg2 === before.rpg2 && now.rpg3 === before.rpg3 && now.deck === before.deck
}

export const expectedClimbLevel = (s, n) => (stops[s]?.nodes[n]?.type === 'gate' ? 1 : levelAt(s, n))
export const expectedJourneyLevel = (kind) => foes[kind]?.level ?? Math.floor(pace(1))
export { foeLevel, specPoints }

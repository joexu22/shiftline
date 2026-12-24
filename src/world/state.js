// What the journey remembers, and what a person is worth in a fight. No DOM.
import { cast, defaultDeck, fits, levels } from '../campaign.js'
import { createBattle } from '../combat.js'
import { vigor, force, total, levelOf, need, has, BENCH, CAP } from '../growth.js'
import { items, gear, embers, vows, vowLevels, foes } from './data.js'
import { applyBuild, buildMods } from '../build.js'
import { specLean } from '../specs.js'
import { BAG, DEPTHS, bulkSalvagePlan, emptyWornLoot, rerollPrice, rerollItem, salvageValue, scaleEnemy, upgradeCost, upgradeItem, validItem, rollDrop, depthPower, depthCoins, depthXp, depthShards, wornLootIds, temperCost, temperItem, IMPRINTS, imprintCost, convertCost, convertSetItem, spareSetPiece } from '../loot.js'
import { claimBounty, emptyBounties, validBounties } from '../bounties.js'
import { validRequests } from '../requests.js'
import { validComps } from '../comps.js'
import { validRuns } from '../analytics.js'
import { validRecords } from '../gauntlet.js'
import { validMastery, masteryBonus } from '../mastery.js'
import { validRuneBag, normalizeRunes, rollRune, addRune, gildedBonus } from '../runes.js'
import { validBossBests, validBossClears, validHall } from '../records.js'
import { validTrialLog } from '../trial.js'
import { deckAfterSwap } from '../roster.js'
import { applyLoadout, emptyLoadouts, snapshotLoadout, validLoadouts, cleanName, LOADOUT_SLOTS } from '../loadouts.js'
import { canTake, emptySockets, emptySpecs, freePoints, specPoints, takeNode, validTaken } from '../specs.js'
import { ASCEND_CAP, ascendGrowth, emptyAscend, maxDepthFor } from '../sets.js'

export const key = 'shiftline-world-v1'
export const people = ['ash', 'io', 'cal', 'vex', 'nia', 'rue', 'len']
const plain = (hand) => ({ hand, coat: null, charm: null })
export const fresh = () => ({
  v: 2,
  map: 'shore',
  at: [14, 17],
  face: 'up',
  party: ['ash'],
  xp: {},
  hp: {},
  worn: {
    ash: plain('worn'),
    io: plain('wardbook'),
    cal: plain('watch'),
    vex: plain('spark'),
    nia: plain('kit'),
    rue: plain('ringkeys'),
    len: plain('foil'),
  },
  bag: { broth: 1 },
  // Gear owned but not worn, as counts.
  trunk: {},
  embers: {},
  vows: { ash: {}, io: {}, cal: {}, vex: {}, nia: {}, rue: {}, len: {} },
  decks: {},
  deckStart: {},
  flags: {},
  beaten: {},
  seen: {},
  coins: 20,
  shards: 0,
  depth: 0,
  lootSeq: 1,
  loot: [],
  wornLoot: emptyWornLoot(people),
  specs: emptySpecs(people),
  sockets: emptySockets(people),
  ascend: emptyAscend(people),
  loadouts: emptyLoadouts(people),
  comps: [null, null, null],
  sovereignClear: false,
  mythicPity: 0,
  bounties: emptyBounties(),
  requests: { done: {}, claimed: {}, thanks: '' },
  banterSeen: [],
  setTokens: 0,
  runs: [],
  gauntletRecords: { bestWave: 0, highestDepth: -1, fastestClear: null },
  trialBest: 0,
  trialLog: {},
  mastery: { unlocked: [], depth: 0, stagger: false, dummyDps: 0, virtueBoss: false, sinBoss: false, sovereign: false },
  bossBests: {},
  bossClears: {},
  pinnedHunt: null,
  records: { dummyDps: 0, burst: 0, depth: 0, sovereignTime: null, gauntletWave: 0 },
  runes: {},
  grace: 12,
  lamp: null,
  level: 'standard',
  time: 0,
  climbAt: [0, 0],
  climbDone: false,
  climbParty: ['ash', 'io', 'cal'],
  climbVows: {},
  best: {},
  told: {},
  met: ['ash'],
  place: 'world',
})
export const graceMax = (save) => 12 + (save.flags.shrine ? 6 : 0)
export const xpOf = (save, id) => save.xp[id] ?? 0
export const levelIn = (save, id) => levelOf(xpOf(save, id))
export const carried = (save, id) => Object.keys(embers).filter((e) => save.embers[e] === id)
export const found = (save) => Object.keys(embers).filter((e) => e in save.embers)

// Everything a person wears, carries and has sworn, added up.
export function fighter(save, id, worn = save.worn[id]) {
  const p = cast[id],
    level = levelIn(save, id),
    stacks = save.ascend?.[id] ?? 0,
    grown = ascendGrowth(stacks)
  const parts = [
    ...Object.values(worn).filter(Boolean).map((k) => gear[k]),
    ...carried(save, id).map((k) => ({ atk: embers[k].atk, chg: embers[k].chg, hp: embers[k].hp })),
  ]
  const sworn = Object.entries(save.vows?.[id] ?? {}).flatMap(([n, pick]) => {
    const vow = vows[id]?.[n]?.[pick]
    return vow ? [vow] : []
  })
  const sum = (list, k) => list.reduce((n, x) => n + (x[k] ?? 0), 0)
  const fit = {
    [p.home]: has('home', level) ? 1.25 : 1.15,
    [p.second]: has('second', level) ? 1.15 : 1,
    ...(has('third', level) ? { [p.third]: 1 } : {}),
  }
  const begin = {}
  for (const part of [...parts, ...sworn]) {
    for (const [k, v] of Object.entries(part.begin ?? {})) begin[k] = Math.max(begin[k] ?? 0, v)
    if (part.fit) fit[part.fit[0]] = (fit[part.fit[0]] ?? 0.75) + part.fit[1]
  }
  const max = Math.round((p.max * vigor(level) * grown + sum(parts, 'hp') + (save.flags.supper ? 60 : 0)) * (1 + sum(sworn, 'hp') / 100))
  const built = applyBuild(
    {
      ...p,
      id,
      level,
      ascend: stacks,
      max,
      now: Math.min(max, save.hp[id] ?? max),
      attack: p.attack * force(level) * grown * (1 + (sum(parts, 'atk') + sum(sworn, 'atk')) / 100),
      charge: p.charge * (1 + (sum(parts, 'chg') + sum(sworn, 'chg')) / 100),
      mend: vigor(level),
      regen: sum(parts, 'mend'),
      calm: parts.some((x) => x.calm),
      purse: sum(parts, 'purse'),
      slots: save.flags.shrine ? 3 : 2,
      fit,
      begin,
    },
    buildMods(save, id),
  )
  const lean = specLean(id, save.specs?.[id] ?? [])
  built.virtue = lean.virtue
  built.sin = lean.sin
  return built
}
export function openVows(save, id) {
  return vowLevels.filter((n, i) => levelIn(save, id) >= n && save.vows?.[id]?.[i] == null).length
}
export const openSpecs = (save, id) => freePoints(id, levelIn(save, id), save.specs?.[id] ?? [], save.ascend?.[id] ?? 0)
export const specCap = (save, id) => specPoints(levelIn(save, id), save.ascend?.[id] ?? 0)
export const depthCap = (save) => Math.max(...save.party.map((id) => maxDepthFor(save.ascend?.[id] ?? 0)), 5)

const deckKey = (ids) => ids.join('-')
export function deckOf(save) {
  const kept = save.decks[deckKey(save.party)]
  return structuredClone(fits(kept, save.party) ? kept : defaultDeck(save.party))
}
export function setParty(save, ids) {
  const known = save.met ?? save.party
  const party = [...new Set(ids)].filter((id) => known.includes(id) || id === 'ash')
  if (party.length !== save.party.length || party.length < 1) return false
  const deck = deckAfterSwap(save, party, (id) => levelIn(save, id))
  save.party = party
  save.decks[deckKey(party)] = deck
  return true
}
export function keepDeck(save, d) {
  save.decks[deckKey(save.party)] = structuredClone(d)
}
// Attack chain opens warm when the party got the first step in.
export function battle(save, kind, { edge = false } = {}) {
  const base = foes[kind]
  const depth = DEPTHS.includes(save.depth) ? save.depth : 0
  const enemy = scaleEnemy({ ...base, max: Math.round(base.max * force(base.level)), kind }, depth)
  const roster = save.party.map((id) => fighter(save, id))
  const s = createBattle(deckOf(save), enemy, {
    roster,
    schemaGauges: roster.length === 1,
    favor: !!save.flags.shrine,
    break: !!(save.flags?.cal || save.party.includes('cal')),
    power: levels[save.level].power * vigor(base.level) * depthPower(depth),
    start: save.deckStart?.[save.party.join('-')] ?? 0,
  })
  s.team.forEach((p, i) => {
    p.hp = Math.max(1, roster[i].now)
    if (edge) p.atb = p.slots
  })
  for (const p of roster) for (const [k, v] of Object.entries(p.begin)) s.buffs[k] = Math.max(s.buffs[k], v)
  s.embers = save.party.flatMap((id, i) => carried(save, id).map((k) => ({ key: k, who: i, spent: false })))
  s.chorus = false
  return s
}
export const prize = (kind) => {
  const f = foes[kind]
  return Math.round(need(f.level) * (f.boss ? 1.4 : 0.5))
}
export function spoils(save, kind, team, luck = Math.random()) {
  const f = foes[kind]
  const gains = save.party.map((id) => {
    const before = xpOf(save, id),
      from = levelOf(before)
    // Someone behind the foe's level catches up faster.
    const share = Math.max(0.25, Math.min(1.6, 1 + (f.level - from) * 0.18))
    save.xp[id] = Math.min(total(CAP), before + depthXp(Math.round(prize(kind) * share), save.depth ?? 0))
    return { id, fought: true, before, after: save.xp[id], from, to: levelOf(save.xp[id]) }
  })
  for (const id of save.met ?? []) {
    if (save.party.includes(id)) continue
    const before = xpOf(save, id)
    save.xp[id] = Math.min(total(CAP), before + depthXp(Math.round(prize(kind) * BENCH), save.depth ?? 0))
    gains.push({ id, fought: false, before, after: save.xp[id], from: levelOf(before), to: levelOf(save.xp[id]) })
  }
  const purse = Math.max(0, ...save.party.map((id) => fighter(save, id).purse))
  const depth = DEPTHS.includes(save.depth) ? save.depth : 0
  const bonus = masteryBonus(save)
  const gilded = gildedBonus(save)
  const coins = Math.round(depthCoins(Math.round(f.coins * (1 + purse)), depth) * (1 + bonus.coins + gilded))
  save.coins += coins
  save.shards = (save.shards ?? 0) + Math.round(depthShards(depth) * (1 + bonus.shards + gilded))
  const drop = f.drop && luck < f.drop[1] ? f.drop[0] : null
  if (drop) save.bag[drop] = (save.bag[drop] ?? 0) + 1
  const loot = takeDrop(save, { foeLevel: f.level, depth, boss: !!f.boss, luck, mythicBonus: bonus.mythic })
  let rune = null
  if (f.boss || depth >= 2) {
    rune = rollRune({ seed: (save.lootSeq ?? 1) * 29 + f.level + depth, depth, boss: !!f.boss })
    addRune(save, rune)
  }
  save.seen[kind] = (save.seen[kind] ?? 0) + 1
  keepHp(save, team)
  for (const g of gains) if (g.to > g.from) save.hp[g.id] = Math.min(fighter(save, g.id).max, save.hp[g.id] + Math.round(fighter(save, g.id).max * 0.3))
  return { gains, coins, drop, loot, rune }
}
function takeDrop(save, { foeLevel, depth, boss, luck, mythicBonus = 0 }) {
  if ((save.loot?.length ?? 0) >= BAG) return null
  const seq = save.lootSeq ?? 1
  save.lootSeq = seq + 1
  const seed = (seq * 997 + Math.floor((luck ?? Math.random()) * 1e6) + foeLevel * 13 + depth * 17) >>> 0
  const item = rollDrop({ seed, id: `loot-${seq}`, foeLevel, depth, boss, mythicBonus })
  if (!item) return null
  save.loot.push(item)
  return item
}
export function keepHp(save, team) {
  for (const p of team) save.hp[nameToId(p.name)] = Math.max(Math.ceil(p.max * 0.1), p.hp)
}
const nameToId = (name) => people.find((id) => cast[id].name === name)
export function rest(save) {
  for (const id of save.party) save.hp[id] = fighter(save, id).max
  save.grace = graceMax(save)
  save.beaten = {}
}
export function use(save, item, id) {
  if (!save.bag[item]) return false
  const all = save.party.map((k) => fighter(save, k))
  if (item === 'broth') {
    if (all.every((p) => p.now >= p.max)) return false
    all.forEach((p) => (save.hp[p.id] = Math.min(p.max, p.now + Math.round(p.max / 2))))
  } else if (item === 'candle') {
    const p = all.find((q) => q.id === id)
    if (!p || p.now >= p.max) return false
    save.hp[id] = p.max
  } else if (item === 'tonic') {
    if (save.grace >= graceMax(save)) return false
    save.grace = graceMax(save)
  } else return false
  if (!--save.bag[item]) delete save.bag[item]
  return true
}
export const MEND = 3
export function mend(save) {
  const all = save.party.map((k) => fighter(save, k))
  if (save.grace < MEND || all.every((p) => p.now >= p.max)) return false
  save.grace -= MEND
  all.forEach((p) => (save.hp[p.id] = Math.min(p.max, p.now + Math.round(p.max * 0.3))))
  return true
}
export const canWear = (id, k) => !gear[k].who || gear[k].who === id
export function wear(save, id, slot, k) {
  if (k && (!save.trunk[k] || gear[k].slot !== slot || !canWear(id, k))) return false
  const old = save.worn[id][slot]
  if (!k && slot === 'hand') return false
  if (old) save.trunk[old] = (save.trunk[old] ?? 0) + 1
  if (k && !--save.trunk[k]) delete save.trunk[k]
  save.worn[id][slot] = k
  const p = fighter(save, id)
  if (save.hp[id] != null) save.hp[id] = Math.min(p.max, save.hp[id])
  return true
}
export const priceOf = (k) => (items[k] ?? gear[k]).price ?? 0
export const worthOf = (k) => Math.round((priceOf(k) || (gear[k] ? 120 : 0)) * 0.4)
export function buy(save, k) {
  const price = priceOf(k)
  if (!price || save.coins < price) return false
  save.coins -= price
  give(save, k)
  return true
}
export function sell(save, k) {
  if (!save.trunk[k]) return false
  if (!--save.trunk[k]) delete save.trunk[k]
  save.coins += worthOf(k)
  return true
}
export function wearLoot(save, id, slot, itemId) {
  if (!people.includes(id) || !Object.hasOwn({ weapon: 1, armor: 1, relic: 1 }, slot)) return false
  save.wornLoot[id] ??= { weapon: null, armor: null, relic: null }
  if (itemId) {
    const item = save.loot.find((x) => x.id === itemId)
    if (!item || item.slot !== slot) return false
    for (const who of people) {
      if (save.wornLoot[who]?.[slot] === itemId) save.wornLoot[who][slot] = null
    }
  }
  save.wornLoot[id][slot] = itemId || null
  const p = fighter(save, id)
  if (save.hp[id] != null) save.hp[id] = Math.min(p.max, save.hp[id])
  return true
}
export function salvageLoot(save, itemId) {
  const i = save.loot.findIndex((x) => x.id === itemId)
  if (i < 0) return false
  const item = save.loot[i]
  if (item.locked || wornLootIds(save).has(itemId)) return false
  save.loot.splice(i, 1)
  save.shards = (save.shards ?? 0) + salvageValue(item)
  return true
}
export function lockLoot(save, itemId) {
  const item = save.loot.find((x) => x.id === itemId)
  if (!item) return false
  item.locked = !item.locked
  return true
}
export function bulkSalvage(save, rarity) {
  const plan = bulkSalvagePlan(save, rarity)
  if (!plan.count) return { count: 0, shards: 0 }
  const drop = new Set(plan.items.map((item) => item.id))
  save.loot = save.loot.filter((item) => !drop.has(item.id))
  save.shards = (save.shards ?? 0) + plan.shards
  return { count: plan.count, shards: plan.shards }
}
export function saveLoadout(save, id, index, name) {
  if (!people.includes(id) || index < 0 || index >= LOADOUT_SLOTS) return false
  save.loadouts ??= emptyLoadouts(people)
  save.loadouts[id] ??= emptyLoadouts(people)[id]
  save.loadouts[id][index] = snapshotLoadout(save, id, name)
  return true
}
export function nameLoadout(save, id, index, name) {
  const pack = save.loadouts?.[id]?.[index]
  if (!pack) return false
  pack.name = cleanName(name, pack.name)
  return true
}
export function loadLoadout(save, id, index) {
  const pack = save.loadouts?.[id]?.[index]
  if (!pack) return false
  return applyLoadout(save, id, pack, { level: levelIn(save, id), stacks: save.ascend?.[id] ?? 0, people })
}
function pay(save, cost) {
  if ((save.coins ?? 0) < cost.coins || (save.shards ?? 0) < cost.shards) return false
  save.coins -= cost.coins
  save.shards -= cost.shards
  return true
}
export function rerollLoot(save, itemId, seed = Date.now()) {
  const i = save.loot.findIndex((x) => x.id === itemId)
  if (i < 0) return false
  const cost = rerollPrice(save.loot[i])
  if (!pay(save, cost)) return false
  save.loot[i] = rerollItem(save.loot[i], seed)
  return true
}
export function lockAffix(save, itemId, index) {
  const item = save.loot.find((x) => x.id === itemId)
  if (!item || !item.affixes[index]) return false
  item.affixLock = item.affixLock === index ? null : index
  return true
}
export function temperLoot(save, itemId) {
  const i = save.loot.findIndex((x) => x.id === itemId)
  if (i < 0) return false
  const next = temperItem(save.loot[i])
  if (!next) return false
  if (!pay(save, temperCost(save.loot[i]))) return false
  save.loot[i] = next
  return true
}
export function imprintLoot(save, itemId, imprint) {
  const item = save.loot.find((piece) => piece.id === itemId)
  if (!item || (item.temper | 0) < 5 || !Object.hasOwn(IMPRINTS, imprint)) return false
  if (!pay(save, imprintCost())) return false
  item.imprint = imprint
  return true
}
export function temperLootMax(save, itemId) {
  let stepped = 0
  while (temperLoot(save, itemId)) stepped++
  return stepped
}
export function convertLoot(save, itemId, slot) {
  const i = save.loot.findIndex((x) => x.id === itemId)
  if (i < 0 || wornLootIds(save).has(itemId)) return false
  const item = save.loot[i]
  const next = convertSetItem(item, slot)
  if (!next) return false
  if ((save.setTokens ?? 0) >= 1) save.setTokens -= 1
  else {
    const spare = spareSetPiece(save, item)
    if (!spare || !pay(save, convertCost(item))) return false
    save.loot = save.loot.filter((x) => x.id !== spare.id)
  }
  const at = save.loot.findIndex((x) => x.id === itemId)
  save.loot[at] = next
  return true
}
export function claimContract(save, id, seed = 1) {
  return !!claimBounty(save, id, seed)
}
export function upgradeLoot(save, itemId, seed = Date.now()) {
  const i = save.loot.findIndex((x) => x.id === itemId)
  if (i < 0) return false
  const next = upgradeItem(save.loot[i], seed)
  if (!next) return false
  const cost = upgradeCost(save.loot[i])
  if (!pay(save, cost)) return false
  save.loot[i] = next
  return true
}
export function spendSpec(save, id, nodeId) {
  if (!people.includes(id) && !save.specs?.[id]) return false
  save.specs[id] = validTaken(id, save.specs[id] ?? [])
  if (!canTake(id, nodeId, save.specs[id], levelIn(save, id), save.ascend?.[id] ?? 0)) return false
  save.specs[id] = takeNode(id, nodeId, save.specs[id], levelIn(save, id), save.ascend?.[id] ?? 0)
  return true
}
export function resetSpecs(save, id) {
  if (!save.specs?.[id] && !people.includes(id)) return false
  save.specs[id] = []
  return true
}
export function socketEmber(save, id, key) {
  if (!people.includes(id)) return false
  if (key && save.embers[key] !== id) return false
  save.sockets[id] = key || null
  return true
}
export function setDepth(save, depth, { force = false } = {}) {
  if (!DEPTHS.includes(depth)) return false
  if (!force && depth > depthCap(save)) return false
  save.depth = depth
  return true
}
export function canAscend(save, id) {
  return people.includes(id) && levelIn(save, id) >= CAP && (save.ascend?.[id] ?? 0) < ASCEND_CAP
}
export function ascend(save, id) {
  if (!canAscend(save, id)) return false
  save.ascend[id] = (save.ascend[id] ?? 0) + 1
  save.xp[id] = 0
  save.hp[id] = fighter(save, id).max
  return true
}
export function give(save, k, n = 1) {
  if (embers[k]) {
    // The lightest load carries it, until told otherwise.
    save.embers[k] ??= save.party.reduce((a, b) => (carried(save, b).length < carried(save, a).length ? b : a))
  } else if (gear[k]) save.trunk[k] = (save.trunk[k] ?? 0) + n
  else save.bag[k] = (save.bag[k] ?? 0) + n
}
export function join(save, id) {
  if (save.party.includes(id)) return
  save.party.push(id)
  // Newcomers arrive a little behind whoever has been walking.
  save.xp[id] = Math.max(xpOf(save, id), Math.round(xpOf(save, 'ash') * 0.92))
  save.hp[id] = fighter(save, id).max
}
export function restore(text, maps = null) {
  let raw
  try {
    raw = JSON.parse(text)
  } catch {}
  if (!raw || (raw.v !== 1 && raw.v !== 2)) return null
  const save = fresh()
  const obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {})
  const num = (x, a, b) => (Number.isFinite(x) ? Math.max(a, Math.min(b, x)) : null)
  if (Array.isArray(raw.party)) {
    const party = people.filter((id) => raw.party.includes(id))
    if (party.length >= 1 && party.length <= 3) save.party = party
  }
  for (const id of people) {
    const xp = num(raw.xp?.[id], 0, total(CAP))
    if (xp != null) save.xp[id] = Math.round(xp)
    for (const slot of ['hand', 'coat', 'charm']) {
      const k = raw.worn?.[id]?.[slot]
      if (Object.hasOwn(gear, k ?? '') && gear[k].slot === slot && canWear(id, k)) save.worn[id][slot] = k
    }
    for (const [n, pick] of Object.entries(obj(raw.vows?.[id]))) if (vows[id][n]?.[pick]) save.vows[id][n] = pick
  }
  const counts = (from, table) =>
    Object.fromEntries(Object.entries(obj(from)).filter(([k, n]) => Object.hasOwn(table, k) && Number.isInteger(n) && n > 0 && n < 1000))
  if (raw.bag) save.bag = counts(raw.bag, items)
  save.trunk = counts(raw.trunk, gear)
  save.seen = counts(raw.seen, foes)
  for (const k of Object.keys(embers)) if (save.party.includes(raw.embers?.[k])) save.embers[k] = raw.embers[k]
  for (const [k, v] of Object.entries(obj(raw.flags))) if (v === true || Number.isFinite(v)) save.flags[k] = v
  for (const [k, v] of Object.entries(obj(raw.beaten))) if (v === true) save.beaten[k] = true
  for (const [k, d] of Object.entries(obj(raw.decks))) if (k.split('-').every((id) => people.includes(id)) && fits(d, k.split('-'))) save.decks[k] = d
  save.deckStart = {}
  for (const [k, n] of Object.entries(obj(raw.deckStart))) {
    const ids = k.split('-')
    if (ids.every((id) => people.includes(id)) && Number.isInteger(n) && n >= 0 && n < defaultDeck(ids).length) save.deckStart[k] = n
  }
  save.coins = Math.round(num(raw.coins, 0, 99999) ?? 20)
  save.shards = Math.round(num(raw.shards, 0, 9999) ?? 0)
  save.depth = DEPTHS.includes(raw.depth) ? raw.depth : 0
  save.lootSeq = Math.round(num(raw.lootSeq, 1, 1e6) ?? 1)
  save.loot = Array.isArray(raw.loot) ? raw.loot.filter(validItem).slice(0, BAG) : []
  for (const item of save.loot) normalizeRunes(item)
  const ids = new Set(save.loot.map((x) => x.id))
  for (const id of people) {
    save.specs[id] = validTaken(id, raw.specs?.[id])
    const worn = obj(raw.wornLoot?.[id])
    for (const slot of ['weapon', 'armor', 'relic']) {
      const itemId = worn[slot]
      const item = save.loot.find((x) => x.id === itemId)
      save.wornLoot[id][slot] = item && item.slot === slot && ids.has(itemId) ? itemId : null
    }
    const socket = raw.sockets?.[id]
    save.sockets[id] = typeof socket === 'string' && Object.hasOwn(embers, socket) && save.embers[socket] === id ? socket : null
    const stacks = raw.ascend?.[id]
    save.ascend[id] = Number.isInteger(stacks) ? Math.max(0, Math.min(ASCEND_CAP, stacks)) : 0
  }
  save.loadouts = validLoadouts(raw.loadouts, people)
  save.comps = validComps(raw.comps)
  save.sovereignClear = raw.sovereignClear === true
  save.mythicPity = Number.isInteger(raw.mythicPity) ? Math.max(0, Math.min(4, raw.mythicPity)) : 0
  save.bounties = validBounties(raw.bounties)
  save.requests = validRequests(raw.requests)
  save.banterSeen = Array.isArray(raw.banterSeen) ? raw.banterSeen.filter((id) => typeof id === 'string').slice(0, 12) : []
  save.setTokens = Math.round(num(raw.setTokens, 0, 999) ?? 0)
  save.runs = validRuns(raw.runs)
  save.gauntletRecords = validRecords(raw.gauntletRecords)
  save.trialBest = Number.isFinite(raw.trialBest) ? Math.max(0, Math.round(raw.trialBest)) : 0
  save.trialLog = validTrialLog(raw.trialLog)
  save.mastery = validMastery(raw.mastery)
  save.bossBests = validBossBests(raw.bossBests)
  save.bossClears = validBossClears(raw.bossClears)
  save.pinnedHunt = raw.pinnedHunt && typeof raw.pinnedHunt === 'object' && typeof raw.pinnedHunt.id === 'string' ? { kind: raw.pinnedHunt.kind === 'set' ? 'set' : 'mythic', id: raw.pinnedHunt.id } : null
  save.records = validHall(raw.records)
  save.runes = validRuneBag(raw.runes)
  for (const item of save.loot) normalizeRunes(item)
  for (const id of people) {
    for (const pack of save.loadouts[id]) {
      if (!pack) continue
      for (const slot of ['weapon', 'armor', 'relic']) {
        if (pack.wornLoot[slot] && !ids.has(pack.wornLoot[slot])) pack.wornLoot[slot] = null
      }
    }
  }
  save.grace = Math.round(num(raw.grace, 0, graceMax(save)) ?? 12)
  save.time = num(raw.time, 0, 1e8) ?? 0
  if (Object.hasOwn(levels, raw.level ?? '')) save.level = raw.level
  const place = (map, at) => (!maps || maps[map]) && Array.isArray(at) && at.length === 2 && at.every(Number.isInteger)
  if (place(raw.map, raw.at)) Object.assign(save, { map: raw.map, at: raw.at, face: ['up', 'down', 'left', 'right'].includes(raw.face) ? raw.face : 'down' })
  if (raw.lamp && place(raw.lamp.map, raw.lamp.at)) save.lamp = { map: raw.lamp.map, at: raw.lamp.at }
  for (const id of save.party) {
    const hp = num(raw.hp?.[id], 1, 1e6)
    if (hp != null) save.hp[id] = Math.min(fighter(save, id).max, Math.round(hp))
  }
  if (Array.isArray(raw.climbAt) && raw.climbAt.length === 2 && raw.climbAt.every(Number.isInteger)) save.climbAt = raw.climbAt
  save.climbDone = raw.climbDone === true
  if (Array.isArray(raw.climbParty)) {
    const climbParty = [...new Set(raw.climbParty)].filter((id) => people.includes(id))
    if (climbParty.length === 3) save.climbParty = climbParty
  }
  if (raw.climbVows && typeof raw.climbVows === 'object') save.climbVows = raw.climbVows
  if (raw.best && typeof raw.best === 'object') save.best = raw.best
  if (raw.told && typeof raw.told === 'object') save.told = raw.told
  if (Array.isArray(raw.met)) save.met = people.filter((id) => raw.met.includes(id) || id === 'ash')
  if (raw.place === 'climb' || raw.place === 'world') save.place = raw.place
  if (raw.playtestAll === true) save.playtestAll = true
  save.v = 2
  return save
}

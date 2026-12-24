// Rolled gear: rarities, affixes, forge costs, Depth loot. No DOM, no combat ticks.
import { applyFoeAffixes } from './foeaffix.js'
export const SLOTS = { weapon: 'Weapon', armor: 'Armor', relic: 'Relic' }
export const RARITY = {
  common: { name: 'Common', affixes: 1, color: '#c8c0b0', shards: 1 },
  uncommon: { name: 'Uncommon', affixes: 2, color: '#7ddea8', shards: 2 },
  rare: { name: 'Rare', affixes: 3, color: '#7ecbff', shards: 4 },
  mythic: { name: 'Mythic', affixes: 3, unique: true, color: '#ffcf65', shards: 8 },
}
export const DEPTHS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
export const MAX_ILVL = 30
export const BAG = 40

// Mulberry32. Same seed, same stream, so loot tests stay deterministic.
export function rng(seed) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
export const pick = (rand, list) => list[Math.floor(rand() * list.length)]
const between = (rand, a, b) => a + Math.floor(rand() * (b - a + 1))

export const AFFIXES = {
  hp: { name: 'Stout', tip: (v) => `+${v} HP`, roll: (rand, ilvl, rare) => 18 + ilvl * 6 + between(rand, 0, 8 + rare * 6) },
  atk: { name: 'Keen', tip: (v) => `+${v}% power`, roll: (rand, ilvl, rare) => 3 + Math.floor(ilvl / 2) + between(rand, 0, 2 + rare) },
  chg: { name: 'Quick', tip: (v) => `+${v}% speed`, roll: (rand, ilvl, rare) => 2 + Math.floor(ilvl / 3) + between(rand, 0, 2 + rare) },
  fit: {
    name: 'Practiced',
    tip: (v, extra) => `${extra} ${Math.round(v * 100)}% stronger`,
    roll: (rand, ilvl, rare) => Math.round((0.06 + ilvl * 0.004 + rare * 0.02 + rand() * 0.04) * 100) / 100,
    roles: true,
  },
  chain: { name: 'Barbed', tip: (v) => `Chain gain +${Math.round(v * 100)}%`, roll: (rand, ilvl, rare) => Math.round((0.04 + ilvl * 0.003 + rare * 0.02 + rand() * 0.03) * 100) / 100 },
  hold: { name: 'Lingering', tip: (v) => `Chain holds ${v}s longer`, roll: (rand, ilvl, rare) => Math.round((0.15 + ilvl * 0.02 + rare * 0.08 + rand() * 0.1) * 100) / 100 },
  stagger: { name: 'Breaking', tip: (v) => `Stagger lasts ${v}s longer`, roll: (rand, ilvl, rare) => Math.round((0.3 + ilvl * 0.04 + rare * 0.15 + rand() * 0.2) * 10) / 10 },
  regen: { name: 'Mending', tip: (v) => `+${v} HP a second`, roll: (rand, ilvl, rare) => 2 + Math.floor(ilvl / 3) + between(rand, 0, 2 + rare) },
  calm: { name: 'Clear', tip: () => 'Cannot be Jammed', roll: () => 1 },
  begin: {
    name: 'Opening',
    tip: (v, extra) => `Fights open with ${extra} for ${v}s`,
    roll: (rand, ilvl, rare) => 8 + Math.floor(ilvl / 2) + between(rand, 0, 3 + rare),
    buffs: true,
  },
}
const AFFIX_KEYS = Object.keys(AFFIXES)
const ROLES = ['COM', 'RAV', 'SEN', 'MED', 'SYN', 'SAB']
const BUFFS = ['haste', 'bravery', 'faith', 'protect', 'shell']

export const UNIQUES = {
  afterimage: { name: "Pell's Second Hour", tip: 'Shifting grants Haste for 6 seconds.', shiftBonus: { haste: 6 } },
  overflow: { name: "Sef's Mercy", tip: 'Overhealing builds chain.', overheal: true },
  openwound: { name: 'Open Wound', tip: 'ATB charges 20% faster during stagger.', staggerCharge: 0.2 },
  heldbreath: { name: 'Held Breath', tip: 'Stagger lasts 1.5 seconds longer.', stagger: 1.5 },
  barb: { name: 'Barbed Chorus', tip: 'Chain gain +18%.', chain: 0.18 },
  firstshift: { name: 'First Shift', tip: 'Shifting adds 20% chain.', shiftBonus: { chain: 20 } },
  lastwatch: { name: 'Unfallen Arch', tip: 'Shifting strikes once for free.', shiftStrike: 70 },
  rewritten: { name: 'Rewritten Line', tip: 'Saboteur debuffs extend stagger by 1s.', debuffStagger: 1 },
  cleanorder: { name: 'Clean Order', tip: 'Full ATB spends strike again.', fullSpend: 36 },
  dryletter: { name: 'Dry Letter', tip: 'Ravager is 18% stronger. Stagger ATB +12%.', fit: ['RAV', 0.18], staggerCharge: 0.12 },
  secondroom: { name: 'Second Room Key', tip: 'Overheal builds chain. Medic is 12% stronger.', overheal: true, fit: ['MED', 0.12] },
  lockedkitchen: { name: 'Locked Kitchen', tip: 'Sentinel counters add 10 chain.', counterChain: 10 },
  fouropenings: { name: 'Fourth Opening', tip: 'Shifting strikes for free and adds 12% chain.', shiftStrike: 76, chain: 0.12 },
}
const UNIQUE_KEYS = Object.keys(UNIQUES)

const NAMES = {
  weapon: { common: 'Worn blade', uncommon: 'Salt knife', rare: 'Watch steel', mythic: 'Unfallen edge' },
  armor: { common: 'Patched coat', uncommon: 'Salt mail', rare: 'Cistern plate', mythic: 'Gate mantle' },
  relic: { common: 'Dull charm', uncommon: 'Tide bead', rare: 'Bell shard', mythic: 'Ash emberglass' },
}

export function emptyMods() {
  return {
    hp: 0,
    hpPct: 0,
    atk: 0,
    chg: 0,
    mend: 0,
    calm: false,
    purse: 0,
    fit: {},
    begin: {},
    chain: 0,
    hold: 0,
    stagger: 0,
    overheal: false,
    staggerCharge: 0,
    shiftBonus: null,
    shiftStrike: 0,
    counterChain: 0,
    debuffStagger: 0,
    fullSpend: 0,
    traits: [],
  }
}
export function addMods(into, part) {
  if (!part) return into
  into.hp += part.hp ?? 0
  into.hpPct += part.hpPct ?? 0
  into.atk += part.atk ?? 0
  into.chg += part.chg ?? 0
  into.mend += part.mend ?? 0
  into.calm = into.calm || !!part.calm
  into.purse += part.purse ?? 0
  into.chain += part.chain ?? 0
  into.hold += part.hold ?? 0
  into.stagger += part.stagger ?? 0
  into.overheal = into.overheal || !!part.overheal
  into.staggerCharge += part.staggerCharge ?? 0
  into.shiftStrike += part.shiftStrike ?? 0
  into.counterChain += part.counterChain ?? 0
  into.debuffStagger += part.debuffStagger ?? 0
  into.fullSpend += part.fullSpend ?? 0
  if (part.fit) {
    const [role, n] = Array.isArray(part.fit) ? part.fit : [part.fit.role, part.fit.n]
    if (role) into.fit[role] = (into.fit[role] ?? 0) + n
  }
  if (part.begin) for (const [k, v] of Object.entries(part.begin)) into.begin[k] = Math.max(into.begin[k] ?? 0, v)
  if (part.shiftBonus) {
    into.shiftBonus = { ...(into.shiftBonus ?? {}) }
    for (const [k, v] of Object.entries(part.shiftBonus)) into.shiftBonus[k] = Math.max(into.shiftBonus[k] ?? 0, v)
  }
  if (part.traits) into.traits.push(...part.traits)
  else if (part.name && (part.unique || part.tip)) into.traits.push(part.name)
  return into
}

function rollAffix(rand, ilvl, rarity, used) {
  const rare = { common: 0, uncommon: 1, rare: 2, mythic: 3 }[rarity] ?? 0
  let key = pick(rand, AFFIX_KEYS.filter((k) => !used.has(k) || k === 'fit' || k === 'begin'))
  if (!key) key = pick(rand, AFFIX_KEYS)
  used.add(key)
  const spec = AFFIXES[key]
  const value = spec.roll(rand, ilvl, rare)
  const affix = { key, value }
  if (spec.roles) affix.role = pick(rand, ROLES)
  if (spec.buffs) affix.buff = pick(rand, BUFFS)
  return affix
}

export function affixMods(affix) {
  const spec = AFFIXES[affix.key]
  if (!spec) return {}
  if (affix.key === 'fit') return { fit: [affix.role, affix.value] }
  if (affix.key === 'begin') return { begin: { [affix.buff]: affix.value } }
  if (affix.key === 'calm') return { calm: true }
  return { [affix.key]: affix.value }
}
export function affixTip(affix) {
  const spec = AFFIXES[affix.key]
  if (!spec) return ''
  if (affix.key === 'fit') return spec.tip(affix.value, affix.role)
  if (affix.key === 'begin') return spec.tip(affix.value, affix.buff[0].toUpperCase() + affix.buff.slice(1))
  return spec.tip(affix.value)
}

export function itemMods(item) {
  const mods = emptyMods()
  if (!item) return mods
  for (const affix of item.affixes ?? []) addMods(mods, affixMods(affix))
  if (item.unique && UNIQUES[item.unique]) addMods(mods, { ...UNIQUES[item.unique], unique: true })
  if (item.set) mods.traits.push(item.set)
  return mods
}

export function validItem(item) {
  return (
    item &&
    typeof item === 'object' &&
    typeof item.id === 'string' &&
    item.id.length > 0 &&
    item.id.length < 40 &&
    Object.hasOwn(SLOTS, item.slot) &&
    Object.hasOwn(RARITY, item.rarity) &&
    Number.isInteger(item.ilvl) &&
    item.ilvl >= 1 &&
    item.ilvl <= MAX_ILVL &&
    typeof item.name === 'string' &&
    Array.isArray(item.affixes) &&
    item.affixes.length <= 4 &&
    item.affixes.every(
      (a) =>
        a &&
        Object.hasOwn(AFFIXES, a.key) &&
        Number.isFinite(a.value) &&
        (a.key !== 'fit' || ROLES.includes(a.role)) &&
        (a.key !== 'begin' || BUFFS.includes(a.buff)),
    ) &&
    (item.unique == null || Object.hasOwn(UNIQUES, item.unique)) &&
    (item.set == null || typeof item.set === 'string') &&
    (item.locked == null || item.locked === true || item.locked === false)
  )
}

function rarityFor(rand, depth, boss) {
  const d = Math.max(0, Math.min(10, depth | 0))
  const weights = [
    ['common', Math.max(4, 62 - d * 6)],
    ['uncommon', 26 + d * 2],
    ['rare', 10 + d * 4 + (boss ? 6 : 0)],
    ['mythic', 2 + d * 2 + (boss ? 4 : 0) + (d >= 6 ? 4 : 0)],
  ]
  const total = weights.reduce((n, [, w]) => n + w, 0)
  let roll = rand() * total
  for (const [key, w] of weights) {
    roll -= w
    if (roll <= 0) return key
  }
  return 'common'
}

export function rollItem({ seed = 1, id, slot, rarity, ilvl = 1, depth = 0, boss = false, unique: forcedUnique, set: forcedSet } = {}) {
  const rand = typeof seed === 'function' ? seed : rng(seed)
  const chosenSlot = slot && Object.hasOwn(SLOTS, slot) ? slot : pick(rand, Object.keys(SLOTS))
  const chosenRarity = rarity && Object.hasOwn(RARITY, rarity) ? rarity : rarityFor(rand, depth, boss)
  const level = Math.max(1, Math.min(MAX_ILVL, Math.round(ilvl + depth)))
  const used = new Set()
  const affixes = []
  const n = RARITY[chosenRarity].affixes
  for (let i = 0; i < n; i++) affixes.push(rollAffix(rand, level, chosenRarity, used))
  const unique = forcedUnique && Object.hasOwn(UNIQUES, forcedUnique) ? forcedUnique : RARITY[chosenRarity].unique ? pick(rand, UNIQUE_KEYS) : null
  const setRoll = chosenRarity === 'mythic' || (chosenRarity === 'rare' && rand() < 0.28 + depth * 0.03)
  const set = forcedSet && typeof forcedSet === 'string' ? forcedSet : setRoll ? pick(rand, ['watch', 'infirmary', 'market', 'cistern', 'embercourt']) : null
  return {
    id: id ?? `loot-${Math.floor(rand() * 1e9).toString(36)}`,
    name: unique ? UNIQUES[unique].name : NAMES[chosenSlot][chosenRarity],
    slot: chosenSlot,
    rarity: chosenRarity,
    ilvl: level,
    affixes,
    unique,
    set,
  }
}

export function dropChance(depth, boss) {
  return Math.min(0.95, 0.42 + Math.max(0, Math.min(10, depth | 0)) * 0.05 + (boss ? 0.2 : 0))
}

export function rollDrop({ seed = 1, id, foeLevel = 1, depth = 0, boss = false, force = false } = {}) {
  const rand = typeof seed === 'function' ? seed : rng(seed)
  if (!force && rand() > dropChance(depth, boss)) return null
  return rollItem({ seed: rand, id, ilvl: foeLevel, depth, boss })
}

export const rerollCost = (item) => ({ coins: 18 + item.ilvl * 4 + RARITY[item.rarity].shards * 6, shards: item.rarity === 'common' ? 0 : 1 })
export const upgradeCost = (item) => ({ coins: 22 + item.ilvl * 8, shards: 1 + Math.floor(item.ilvl / 5) })
export const salvageValue = (item) => RARITY[item.rarity].shards + Math.floor(item.ilvl / 4)
export const BULK_RARITIES = ['common', 'uncommon', 'rare']
export const wornLootIds = (save) => {
  const ids = new Set()
  for (const worn of Object.values(save.wornLoot ?? {})) {
    for (const slot of ['weapon', 'armor', 'relic']) if (worn?.[slot]) ids.add(worn[slot])
  }
  return ids
}
export function bulkSalvagePlan(save, rarity) {
  const worn = wornLootIds(save)
  const items = (save.loot ?? []).filter(
    (item) => item.rarity === rarity && BULK_RARITIES.includes(rarity) && !item.locked && !worn.has(item.id) && item.rarity !== 'mythic',
  )
  return { items, count: items.length, shards: items.reduce((n, item) => n + salvageValue(item), 0) }
}

export function rerollItem(item, seed = 1) {
  if (!validItem(item)) return null
  const next = rollItem({ seed, id: item.id, slot: item.slot, rarity: item.rarity, ilvl: item.ilvl })
  next.ilvl = item.ilvl
  if (item.locked) next.locked = true
  return next
}
export function upgradeItem(item, seed = 1) {
  if (!validItem(item) || item.ilvl >= MAX_ILVL) return null
  const next = structuredClone(item)
  next.ilvl++
  const rand = typeof seed === 'function' ? seed : rng(seed)
  const rare = { common: 0, uncommon: 1, rare: 2, mythic: 3 }[next.rarity]
  next.affixes = next.affixes.map((affix) => {
    const spec = AFFIXES[affix.key]
    if (!spec || affix.key === 'calm') return affix
    const bumped = spec.roll(rand, next.ilvl, rare)
    return { ...affix, value: Math.max(affix.value, bumped) }
  })
  return next
}

export function scaleEnemy(enemy, depth = 0) {
  const d = Math.max(0, Math.min(10, depth | 0))
  if (!d) return enemy
  const ward = enemy.ward
    ? Object.fromEntries(Object.entries(enemy.ward).map(([k, v]) => [k, v < 1 ? Math.max(0.15, v - d * 0.05) : v + d * 0.04]))
    : enemy.ward
  const phases = (enemy.phases ?? []).map((phase) => {
    if (!phase.ward) return phase
    return {
      ...phase,
      ward: Object.fromEntries(Object.entries(phase.ward).map(([k, v]) => [k, v < 1 ? Math.max(0.15, v - d * 0.05) : v + d * 0.04])),
    }
  })
  const scaled = {
    ...enemy,
    max: Math.round(enemy.max * (1 + 0.16 * d)),
    threshold: Math.round((enemy.threshold ?? 200) + d * 6),
    stagger: Math.max(5, Math.round(((enemy.stagger ?? 9) - d * 0.35) * 10) / 10),
    chainResistance: Math.min(0.5, (enemy.chainResistance ?? 0) + d * 0.05),
    armor: (enemy.armor ?? 1) * (1 - 0.05 * d),
    ward,
    phases,
    depth: d,
    affixes: [],
  }
  return d >= 2 ? applyFoeAffixes(scaled, d) : scaled
}
export const depthPower = (depth = 0) => 1 + 0.11 * Math.max(0, Math.min(10, depth | 0))
export const depthCoins = (coins, depth = 0) => Math.round(coins * (1 + 0.18 * Math.max(0, Math.min(10, depth | 0))))
export const depthXp = (xp, depth = 0) => Math.round(xp * (1 + 0.12 * Math.max(0, Math.min(10, depth | 0))))
export const depthShards = (depth = 0) => {
  const d = Math.max(0, Math.min(10, depth | 0))
  return d ? 1 + Math.floor(d / 2) : 0
}
export function depthRewardTip(depth = 0) {
  const d = Math.max(0, Math.min(10, depth | 0))
  if (!d) return 'Depth 0 is the fight as written. No enemy affixes.'
  const aff = d < 2 ? 'No enemy affixes yet.' : `${d < 4 ? 1 : d < 7 ? 2 : 3} enemy affix${d < 4 ? '' : 'es'}.`
  return `XP +${Math.round(12 * d)}% · coins +${Math.round(18 * d)}% · +${depthShards(d)} shards · drop ${Math.round(dropChance(d, false) * 100)}% · ${aff}`
}

export function describeItem(item) {
  if (!validItem(item)) return ''
  const bits = item.affixes.map(affixTip)
  if (item.unique && UNIQUES[item.unique]) bits.push(UNIQUES[item.unique].tip)
  if (item.set) bits.push('Set: ' + item.set)
  return bits.join(' · ')
}

export function emptyWornLoot(ids) {
  return Object.fromEntries(ids.map((id) => [id, { weapon: null, armor: null, relic: null }]))
}

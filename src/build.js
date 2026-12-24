// Turns gear, vows, specs, loot and keystones into the numbers a fight and the sheet both read.
import { addMods, emptyMods, itemMods } from './loot.js'
import { keystoneMods, specMods } from './specs.js'
import { resonanceMods, setMods } from './sets.js'
import { gear, embers, vows as journeyVows } from './world/data.js'
import { masteryBonus } from './mastery.js'

const ROLES = {
  ash: { home: 'SEN', second: 'MED' },
  io: { home: 'SYN', second: 'MED' },
  cal: { home: 'COM', second: 'SEN' },
  vex: { home: 'RAV', second: 'SAB' },
  nia: { home: 'MED', second: 'SYN' },
  rue: { home: 'SAB', second: 'SEN' },
  len: { home: 'COM', second: 'RAV' },
}

export function gatherMods({ id = '', specs = [], loot = [], keystone = null, extra = [] } = {}) {
  const mods = emptyMods()
  addMods(mods, specMods(id, specs))
  for (const item of loot) addMods(mods, itemMods(item))
  if (keystone) addMods(mods, keystoneMods(keystone))
  for (const part of extra) addMods(mods, part)
  return mods
}

export function sheetOf(fighter) {
  const fit = fighter.fit ?? {}
  const roles = ['COM', 'RAV', 'SEN', 'MED', 'SYN', 'SAB']
  return {
    name: fighter.name,
    level: fighter.level,
    hp: fighter.max,
    atk: fighter.attack,
    charge: fighter.charge,
    chargePerSec: fighter.charge,
    slots: fighter.slots,
    fit: Object.fromEntries(roles.map((r) => [r, fit[r] ?? 0.75])),
    chain: fighter.chain ?? 1,
    hold: fighter.hold ?? 0,
    stagger: fighter.stagger ?? 0,
    regen: fighter.regen ?? 0,
    calm: !!fighter.calm,
    overheal: !!fighter.overheal,
    staggerCharge: fighter.staggerCharge ?? 1,
    begin: fighter.begin ?? {},
    shiftBonus: fighter.shiftBonus ?? null,
    shiftStrike: fighter.shiftStrike ?? 0,
    counterChain: fighter.counterChain ?? 0,
    debuffStagger: fighter.debuffStagger ?? 0,
    fullSpend: fighter.fullSpend ?? 0,
    sets: fighter.sets ?? [],
    resonance: fighter.resonance ?? [],
    ascend: fighter.ascend ?? 0,
    traits: fighter.traits ?? [],
    purse: fighter.purse ?? 0,
  }
}

export function applyBuild(base, mods) {
  const fit = { ...base.fit }
  for (const [role, n] of Object.entries(mods.fit ?? {})) fit[role] = (fit[role] ?? 0.75) + n
  const begin = { ...(base.begin ?? {}) }
  for (const [k, v] of Object.entries(mods.begin ?? {})) begin[k] = Math.max(begin[k] ?? 0, v)
  const hpPct = mods.hpPct ?? 0
  const max = Math.round((base.max + (mods.hp ?? 0)) * (1 + hpPct / 100))
  return {
    ...base,
    max,
    now: base.now != null ? Math.min(max, base.now) : base.now,
    attack: base.attack * (1 + (mods.atk ?? 0) / 100),
    charge: base.charge * (1 + (mods.chg ?? 0) / 100),
    regen: (base.regen ?? 0) + (mods.mend ?? 0),
    calm: !!(base.calm || mods.calm),
    purse: (base.purse ?? 0) + (mods.purse ?? 0),
    fit,
    begin,
    chain: (base.chain ?? 1) + (mods.chain ?? 0),
    hold: (base.hold ?? 0) + (mods.hold ?? 0),
    stagger: (base.stagger ?? 0) + (mods.stagger ?? 0),
    overheal: !!(base.overheal || mods.overheal),
    staggerCharge: (base.staggerCharge ?? 1) + (mods.staggerCharge ?? 0),
    shiftBonus: mergeShift(base.shiftBonus, mods.shiftBonus),
    shiftStrike: (base.shiftStrike ?? 0) + (mods.shiftStrike ?? 0),
    counterChain: (base.counterChain ?? 0) + (mods.counterChain ?? 0),
    debuffStagger: (base.debuffStagger ?? 0) + (mods.debuffStagger ?? 0),
    fullSpend: (base.fullSpend ?? 0) + (mods.fullSpend ?? 0),
    sets: [...(base.sets ?? []), ...(mods.sets ?? [])],
    resonance: [...(base.resonance ?? []), ...(mods.resonance ?? [])],
    traits: [...(base.traits ?? []), ...(mods.traits ?? [])],
  }
}

function mergeShift(a, b) {
  if (!a && !b) return null
  const out = { ...(a ?? {}) }
  for (const [k, v] of Object.entries(b ?? {})) out[k] = Math.max(out[k] ?? 0, v)
  return out
}

export function wornLootOf(save, id) {
  const worn = save.wornLoot?.[id] ?? {}
  return ['weapon', 'armor', 'relic'].map((slot) => save.loot?.find((item) => item.id === worn[slot])).filter(Boolean)
}

export function journeyGearMods(save, id) {
  const mods = emptyMods()
  const worn = save.worn?.[id]
  if (!worn) return mods
  for (const key of Object.values(worn)) {
    const g = gear[key]
    if (!g) continue
    addMods(mods, { hp: g.hp, atk: g.atk, chg: g.chg, mend: g.mend, calm: g.calm, purse: g.purse, begin: g.begin })
  }
  for (const [ember, who] of Object.entries(save.embers ?? {})) {
    if (who !== id || !embers[ember]) continue
    addMods(mods, { hp: embers[ember].hp, atk: embers[ember].atk, chg: embers[ember].chg })
  }
  const sworn = save.vows?.[id]
  if (sworn && journeyVows[id] && Object.values(sworn).every((n) => Number.isInteger(n))) {
    for (const [n, pick] of Object.entries(sworn)) {
      const vow = journeyVows[id][n]?.[pick]
      if (!vow) continue
      addMods(mods, { hpPct: vow.hp, atk: vow.atk, chg: vow.chg, begin: vow.begin, fit: vow.fit })
    }
  }
  return mods
}

export function buildMods(save, id) {
  const mods = emptyMods()
  const mastery = masteryBonus(save)
  if (mastery.power) mods.atk = (mods.atk ?? 0) + mastery.power * 100
  if (mastery.hp) mods.hpPct = (mods.hpPct ?? 0) + mastery.hp * 100
  addMods(mods, specMods(id, save.specs?.[id] ?? []))
  const lootWorn = wornLootOf(save, id)
  for (const item of lootWorn) addMods(mods, itemMods(item))
  const socket = save.sockets?.[id]
  if (socket) addMods(mods, keystoneMods(socket))
  const sets = setMods(save.worn?.[id] ?? {}, lootWorn)
  for (const part of sets.mods) addMods(mods, part)
  mods.sets = sets.active
  const person = ROLES[id]
  const carried = Object.keys(save.embers ?? {}).filter((k) => save.embers[k] === id)
  mods.resonance = []
  for (const ember of carried) {
    const hit = resonanceMods({
      ember,
      home: person?.home,
      second: person?.second,
      specs: save.specs?.[id] ?? [],
      sets: sets.active,
    })
    if (hit) {
      addMods(mods, hit)
      mods.resonance.push(hit.tip)
    }
  }
  return mods
}

const LOOT_SLOTS = ['weapon', 'armor', 'relic']
const ROLE_KEYS = ['COM', 'RAV', 'SEN', 'MED', 'SYN', 'SAB']

export function previewWornLoot(save, id, slot, itemId) {
  const next = structuredClone(save)
  next.wornLoot ??= {}
  next.wornLoot[id] ??= { weapon: null, armor: null, relic: null }
  if (itemId) {
    for (const worn of Object.values(next.wornLoot)) {
      if (worn?.[slot] === itemId) worn[slot] = null
    }
  }
  if (LOOT_SLOTS.includes(slot)) next.wornLoot[id][slot] = itemId || null
  return next
}

export function sheetDelta(before, after) {
  const a = sheetOf(before)
  const b = sheetOf(after)
  const pct = (x, y) => Math.round((y - x) * 1000) / 10
  const fit = {}
  for (const role of ROLE_KEYS) {
    const d = Math.round(((b.fit[role] ?? 0) - (a.fit[role] ?? 0)) * 100)
    if (d) fit[role] = d
  }
  const lost = (from, to) => from.filter((x) => !to.includes(x))
  const gained = (from, to) => to.filter((x) => !from.includes(x))
  return {
    hp: b.hp - a.hp,
    atk: pct(a.atk, b.atk),
    charge: pct(a.charge, b.charge),
    chain: Math.round((b.chain - a.chain) * 100),
    hold: Math.round((b.hold - a.hold) * 100) / 100,
    stagger: Math.round((b.stagger - a.stagger) * 10) / 10,
    regen: b.regen - a.regen,
    fit,
    setsGained: gained(a.sets, b.sets),
    setsLost: lost(a.sets, b.sets),
    resonanceGained: gained(a.resonance, b.resonance),
    resonanceLost: lost(a.resonance, b.resonance),
  }
}

export function compareLoot(save, id, slot, itemId, fighterOf) {
  const now = fighterOf(save, id)
  const next = fighterOf(previewWornLoot(save, id, slot, itemId), id)
  return sheetDelta(now, next)
}

export function deltaBits(delta) {
  if (!delta) return []
  const bits = []
  const add = (label, n, suffix = '') => {
    if (!n) return
    bits.push({ up: n > 0, text: `${label} ${n > 0 ? '+' : ''}${n}${suffix}` })
  }
  add('HP', delta.hp)
  add('ATK', delta.atk, '%')
  add('SPD', delta.charge, '%')
  add('Chain', delta.chain, '%')
  add('Hold', delta.hold, 's')
  add('Stagger', delta.stagger, 's')
  add('Regen', delta.regen)
  for (const [role, n] of Object.entries(delta.fit ?? {})) add(role, n, '%')
  for (const name of delta.setsGained ?? []) bits.push({ up: true, text: 'Set ' + name })
  for (const name of delta.setsLost ?? []) bits.push({ up: false, text: 'Set ' + name })
  for (const name of delta.resonanceGained ?? []) bits.push({ up: true, text: name })
  for (const name of delta.resonanceLost ?? []) bits.push({ up: false, text: name })
  return bits
}

export function deltaHtml(delta) {
  return deltaBits(delta)
    .map((bit) => `<em class="${bit.up ? 'up' : 'down'}">${bit.text}</em>`)
    .join(' ')
}

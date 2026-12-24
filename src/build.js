// Turns gear, vows, specs, loot and keystones into the numbers a fight and the sheet both read.
import { addMods, emptyMods, itemMods } from './loot.js'
import { keystoneMods, specMods } from './specs.js'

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

export function buildMods(save, id) {
  const mods = emptyMods()
  addMods(mods, specMods(id, save.specs?.[id] ?? []))
  for (const item of wornLootOf(save, id)) addMods(mods, itemMods(item))
  const socket = save.sockets?.[id]
  if (socket) addMods(mods, keystoneMods(socket))
  return mods
}

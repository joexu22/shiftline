// Named sets, ember resonance, and ascension numbers. No DOM.
export const SETS = {
  watch: {
    name: 'Last Watch',
    slots: { hand: ['worn', 'door', 'bronze'], coat: ['mail'], charm: ['rambell', 'glass'] },
    two: { tip: '2pc: Shifting grants Protect for 6s.', shiftBonus: { protect: 6 } },
    three: { tip: '3pc: Sentinel counters add 8 chain.', counterChain: 8 },
  },
  infirmary: {
    name: 'Second Room',
    slots: { hand: ['wardbook', 'blank', 'hymnal'], coat: ['quilt'], charm: ['thread'] },
    two: { tip: '2pc: Overhealing builds chain.', overheal: true },
    three: { tip: '3pc: Medic is 15% stronger.', fit: ['MED', 0.15] },
  },
  market: {
    name: 'Clean Order',
    slots: { hand: ['watch', 'falchion', 'order'], coat: ['sail'], charm: ['clock'] },
    two: { tip: '2pc: Chain gain +10%.', chain: 0.1 },
    three: { tip: '3pc: Full ATB spends strike again.', fullSpend: 30 },
  },
  cistern: {
    name: 'Salt Bell',
    slots: { hand: ['bronze', 'hymnal', 'order'], coat: ['mail'], charm: ['clock', 'glass'] },
    two: { tip: '2pc: Stagger lasts 1s longer.', stagger: 1 },
    three: { tip: '3pc: Saboteur debuffs extend stagger.', debuffStagger: 1 },
  },
  embercourt: {
    name: 'Ember Court',
    slots: { hand: ['door', 'blank', 'falchion'], coat: ['quilt', 'sail'], charm: ['penny', 'thread'] },
    two: { tip: '2pc: +8% power.', atk: 8 },
    three: { tip: '3pc: Shifting strikes once for free.', shiftStrike: 64 },
  },
}

export const RESONANCE = {
  cinder: { role: 'COM', set: 'embercourt', tip: 'Cinder + Commando or Ember Court: chain +10%.', chain: 0.1 },
  thistle: { role: 'SYN', set: 'market', tip: 'Thistle + Synergist or Clean Order: shift grants Haste.', shiftBonus: { haste: 4 } },
  dew: { role: 'MED', set: 'infirmary', tip: 'Dew + Medic or Second Room: overheal builds chain.', overheal: true },
  toll: { role: 'RAV', set: 'cistern', tip: 'Toll + Ravager or Salt Bell: chain holds 0.4s longer.', hold: 0.4 },
  rime: { role: 'SAB', set: 'cistern', tip: 'Rime + Saboteur or Salt Bell: debuffs extend stagger.', debuffStagger: 0.8 },
  horn: { role: 'SEN', set: 'watch', tip: 'Horn + Sentinel or Last Watch: counters add chain.', counterChain: 6 },
}

export const ASCEND_CAP = 5
export const ascendGrowth = (stacks = 0) => 1 + 0.08 * Math.max(0, stacks | 0)
export const maxDepthFor = (stacks = 0) => (stacks > 0 ? 10 : 5)
export const depthsUpTo = (max) => Array.from({ length: max + 1 }, (_, i) => i)

const LOOT_SLOT = { weapon: 'hand', armor: 'coat', relic: 'charm' }
export function wornSetPieces(worn = {}, lootWorn = []) {
  const counts = {}
  for (const [setId, set] of Object.entries(SETS)) {
    let n = 0
    for (const [slot, keys] of Object.entries(set.slots)) if (keys.includes(worn[slot])) n++
    for (const item of lootWorn) {
      if (item?.set === setId && LOOT_SLOT[item.slot]) n++
    }
    if (n) counts[setId] = Math.min(3, n)
  }
  return counts
}

export function setMods(worn = {}, lootWorn = []) {
  const mods = []
  const active = []
  for (const [setId, n] of Object.entries(wornSetPieces(worn, lootWorn))) {
    const set = SETS[setId]
    if (n >= 2) {
      mods.push({ ...set.two, name: set.name + ' 2pc' })
      active.push(`${set.name} 2pc`)
    }
    if (n >= 3) {
      mods.push({ ...set.three, name: set.name + ' 3pc' })
      active.push(`${set.name} 3pc`)
    }
  }
  return { mods, active, counts: wornSetPieces(worn, lootWorn) }
}

export function resonanceMods({ ember, home, second, specs = [], sets = [] } = {}) {
  const rule = RESONANCE[ember]
  if (!rule) return null
  const roleMatch = home === rule.role || second === rule.role
  const setMatch = sets.some((name) => name.startsWith(SETS[rule.set]?.name ?? '---'))
  const specMatch = specs.length > 0
  if (!roleMatch && !setMatch && !specMatch) return null
  return { ...rule, name: rule.tip }
}

export function emptyAscend(ids) {
  return Object.fromEntries(ids.map((id) => [id, 0]))
}

// Spec trees: Virtue, Sin, and cross-role feats. No DOM.
export const TREES = {
  ash: {
    virtue: 'Humility',
    sin: 'Pride',
    nodes: [
      { id: 'ash-v1', branch: 'virtue', name: 'Ask first', tip: '+10% HP.', cost: 1, req: [], hpPct: 10 },
      { id: 'ash-v2', branch: 'virtue', name: 'Shared watch', tip: 'Medic is 15% stronger.', cost: 1, req: ['ash-v1'], fit: ['MED', 0.15] },
      { id: 'ash-v3', branch: 'virtue', name: 'Open gate', tip: 'Fights open with Protect.', cost: 2, req: ['ash-v2'], begin: { protect: 12 } },
      { id: 'ash-v4', branch: 'virtue', name: 'Step aside', tip: 'Stagger lasts 1s longer.', cost: 2, req: ['ash-v3'], stagger: 1 },
      { id: 'ash-s1', branch: 'sin', name: 'Last stand', tip: '+12% power.', cost: 1, req: [], atk: 12 },
      { id: 'ash-s2', branch: 'sin', name: 'Held arch', tip: 'Sentinel is 18% stronger.', cost: 1, req: ['ash-s1'], fit: ['SEN', 0.18] },
      { id: 'ash-s3', branch: 'sin', name: 'No relief', tip: 'Chain gain +12%.', cost: 2, req: ['ash-s2'], chain: 0.12 },
      { id: 'ash-s4', branch: 'sin', name: 'Unfallen', tip: 'Shifting grants Protect for 8s.', cost: 2, req: ['ash-s3'], shiftBonus: { protect: 8 } },
      { id: 'ash-f1', branch: 'feat', name: 'Field hands', tip: 'Medic is 12% stronger.', cost: 1, req: [], fit: ['MED', 0.12] },
      { id: 'ash-f2', branch: 'feat', name: 'Drawn steel', tip: 'Commando is 12% stronger.', cost: 1, req: [], fit: ['COM', 0.12] },
      { id: 'ash-f3', branch: 'feat', name: 'Second hour', tip: '+8% speed.', cost: 2, req: ['ash-f1'], chg: 8 },
      { id: 'ash-f4', branch: 'feat', name: 'Cover the fallen', tip: 'Tank-Medic: Medic is 18% stronger and overheal builds chain.', cost: 2, req: ['ash-f1'], fit: ['MED', 0.18], overheal: true },
      { id: 'ash-s5', branch: 'sin', name: 'Alone on the stair', tip: 'Shifting strikes once for free. High risk, high reward.', cost: 3, req: ['ash-s4'], shiftStrike: 72, hpPct: -6 },
    ],
  },
  io: {
    virtue: 'Kindness',
    sin: 'Envy',
    nodes: [
      { id: 'io-v1', branch: 'virtue', name: 'Attend', tip: 'Medic is 16% stronger.', cost: 1, req: [], fit: ['MED', 0.16] },
      { id: 'io-v2', branch: 'virtue', name: 'Stay after', tip: '+8 HP a second.', cost: 1, req: ['io-v1'], mend: 8 },
      { id: 'io-v3', branch: 'virtue', name: 'Good company', tip: 'Fights open with Haste.', cost: 2, req: ['io-v2'], begin: { haste: 12 } },
      { id: 'io-v4', branch: 'virtue', name: 'Overflow', tip: 'Overhealing builds chain.', cost: 2, req: ['io-v3'], overheal: true },
      { id: 'io-s1', branch: 'sin', name: 'Rewrite', tip: '+10% power.', cost: 1, req: [], atk: 10 },
      { id: 'io-s2', branch: 'sin', name: 'Count the line', tip: 'Synergist is 16% stronger.', cost: 1, req: ['io-s1'], fit: ['SYN', 0.16] },
      { id: 'io-s3', branch: 'sin', name: 'Kept book', tip: '+9% speed.', cost: 2, req: ['io-s2'], chg: 9 },
      { id: 'io-s4', branch: 'sin', name: 'Near the star', tip: 'Fights open with Faith.', cost: 2, req: ['io-s3'], begin: { faith: 12 } },
      { id: 'io-f1', branch: 'feat', name: 'Plain speech', tip: 'Ravager is 14% stronger.', cost: 1, req: [], fit: ['RAV', 0.14] },
      { id: 'io-f2', branch: 'feat', name: 'Chorus lead', tip: 'Synergist is 10% stronger.', cost: 1, req: [], fit: ['SYN', 0.1] },
      { id: 'io-f3', branch: 'feat', name: 'Low part', tip: 'Chain holds 0.4s longer.', cost: 2, req: ['io-f1'], hold: 0.4 },
      { id: 'io-f4', branch: 'feat', name: 'Hyper-saboteur', tip: 'Saboteur is 20% stronger. Debuffs extend stagger.', cost: 2, req: ['io-f1'], fit: ['SAB', 0.2], debuffStagger: 0.8 },
      { id: 'io-s5', branch: 'sin', name: 'Rewrite the room', tip: 'Full ATB spends hit again. Costs 6% HP.', cost: 3, req: ['io-s4'], fullSpend: 28, hpPct: -6 },
    ],
  },
  cal: {
    virtue: 'Patience',
    sin: 'Wrath',
    nodes: [
      { id: 'cal-v1', branch: 'virtue', name: 'Wait', tip: '+12% HP.', cost: 1, req: [], hpPct: 12 },
      { id: 'cal-v2', branch: 'virtue', name: 'Clean lane', tip: 'Chain holds 0.5s longer.', cost: 1, req: ['cal-v1'], hold: 0.5 },
      { id: 'cal-v3', branch: 'virtue', name: 'Hold', tip: 'Stagger lasts 1.2s longer.', cost: 2, req: ['cal-v2'], stagger: 1.2 },
      { id: 'cal-v4', branch: 'virtue', name: 'Four seconds', tip: 'ATB charges 15% faster during stagger.', cost: 2, req: ['cal-v3'], staggerCharge: 0.15 },
      { id: 'cal-s1', branch: 'sin', name: 'Now', tip: '+8% speed.', cost: 1, req: [], chg: 8 },
      { id: 'cal-s2', branch: 'sin', name: 'Ugly chain', tip: 'Chain gain +14%.', cost: 1, req: ['cal-s1'], chain: 0.14 },
      { id: 'cal-s3', branch: 'sin', name: 'Spend it', tip: 'Commando is 16% stronger.', cost: 2, req: ['cal-s2'], fit: ['COM', 0.16] },
      { id: 'cal-s4', branch: 'sin', name: 'Late order', tip: 'Fights open with Bravery.', cost: 2, req: ['cal-s3'], begin: { bravery: 12 } },
      { id: 'cal-f1', branch: 'feat', name: 'Shield arm', tip: 'Sentinel is 12% stronger.', cost: 1, req: [], fit: ['SEN', 0.12] },
      { id: 'cal-f2', branch: 'feat', name: 'Doubt', tip: 'Saboteur is 16% stronger.', cost: 1, req: [], fit: ['SAB', 0.16] },
      { id: 'cal-f3', branch: 'feat', name: 'Market watch', tip: '+10% power.', cost: 2, req: ['cal-f2'], atk: 10 },
      { id: 'cal-f4', branch: 'feat', name: 'Ugly break', tip: 'Break-carry: chain gain +16% and stagger ATB +12%.', cost: 2, req: ['cal-f2'], chain: 0.16, staggerCharge: 0.12 },
      { id: 'cal-s5', branch: 'sin', name: 'Spend the ugly chain', tip: 'Full ATB spends strike again. Costs 5% speed.', cost: 3, req: ['cal-s4'], fullSpend: 34, chg: -5 },
    ],
  },
  vex: {
    virtue: 'Diligence',
    sin: 'Sloth',
    nodes: [
      { id: 'vex-v1', branch: 'virtue', name: 'Check twice', tip: '+8% speed.', cost: 1, req: [], chg: 8 },
      { id: 'vex-v2', branch: 'virtue', name: 'Dry seal', tip: 'Ravager is 16% stronger.', cost: 1, req: ['vex-v1'], fit: ['RAV', 0.16] },
      { id: 'vex-v3', branch: 'virtue', name: 'Right ridge', tip: 'Chain gain +10%.', cost: 2, req: ['vex-v2'], chain: 0.1 },
      { id: 'vex-v4', branch: 'virtue', name: 'On time', tip: 'Fights open with Faith.', cost: 2, req: ['vex-v3'], begin: { faith: 10 } },
      { id: 'vex-s1', branch: 'sin', name: 'One more draft', tip: '+10% HP.', cost: 1, req: [], hpPct: 10 },
      { id: 'vex-s2', branch: 'sin', name: 'Wait for rain', tip: 'Chain holds 0.45s longer.', cost: 1, req: ['vex-s1'], hold: 0.45 },
      { id: 'vex-s3', branch: 'sin', name: 'Perfect word', tip: 'Saboteur is 16% stronger.', cost: 2, req: ['vex-s2'], fit: ['SAB', 0.16] },
      { id: 'vex-s4', branch: 'sin', name: 'Late letter', tip: 'Cannot be Jammed.', cost: 2, req: ['vex-s3'], calm: true },
      { id: 'vex-f1', branch: 'feat', name: 'Side work', tip: 'Synergist is 12% stronger.', cost: 1, req: [], fit: ['SYN', 0.12] },
      { id: 'vex-f2', branch: 'feat', name: 'Spark notes', tip: '+9% power.', cost: 1, req: [], atk: 9 },
      { id: 'vex-f3', branch: 'feat', name: 'Early copy', tip: 'Shifting grants Haste for 6s.', cost: 2, req: ['vex-f1'], shiftBonus: { haste: 6 } },
      { id: 'vex-f4', branch: 'feat', name: 'Overdrive', tip: 'Overdrive-Ravager: Ravager is 20% stronger and stagger ATB +15%.', cost: 2, req: ['vex-f2'], fit: ['RAV', 0.2], staggerCharge: 0.15 },
      { id: 'vex-s5', branch: 'sin', name: 'Dry forever', tip: 'Debuffs extend stagger by 1.2s. Costs 6% HP.', cost: 3, req: ['vex-s4'], debuffStagger: 1.2, hpPct: -6 },
    ],
  },
  nia: {
    virtue: 'Charity',
    sin: 'Greed',
    nodes: [
      { id: 'nia-v1', branch: 'virtue', name: 'Open hand', tip: 'Medic is 16% stronger.', cost: 1, req: [], fit: ['MED', 0.16] },
      { id: 'nia-v2', branch: 'virtue', name: 'Second room', tip: '+10 HP a second.', cost: 1, req: ['nia-v1'], mend: 10 },
      { id: 'nia-v3', branch: 'virtue', name: 'Carry this', tip: '+12% HP.', cost: 2, req: ['nia-v2'], hpPct: 12 },
      { id: 'nia-v4', branch: 'virtue', name: 'Told Oss', tip: 'Overhealing builds chain.', cost: 2, req: ['nia-v3'], overheal: true },
      { id: 'nia-s1', branch: 'sin', name: 'Kept key', tip: '+11% power.', cost: 1, req: [], atk: 11 },
      { id: 'nia-s2', branch: 'sin', name: 'Best patients', tip: 'Synergist is 14% stronger.', cost: 1, req: ['nia-s1'], fit: ['SYN', 0.14] },
      { id: 'nia-s3', branch: 'sin', name: 'Pocket', tip: '+50% coins.', cost: 2, req: ['nia-s2'], purse: 0.5 },
      { id: 'nia-s4', branch: 'sin', name: 'Need', tip: 'Fights open with Protect.', cost: 2, req: ['nia-s3'], begin: { protect: 12 } },
      { id: 'nia-f1', branch: 'feat', name: 'Bitter dose', tip: 'Saboteur is 12% stronger.', cost: 1, req: [], fit: ['SAB', 0.12] },
      { id: 'nia-f2', branch: 'feat', name: 'House call', tip: '+7% speed.', cost: 1, req: [], chg: 7 },
      { id: 'nia-f3', branch: 'feat', name: 'Stay near', tip: 'Fights open with Shell.', cost: 2, req: ['nia-f1'], begin: { shell: 10 } },
      { id: 'nia-f4', branch: 'feat', name: 'Open the second room', tip: 'Medic is 18% stronger. Overheal builds chain.', cost: 2, req: ['nia-f2'], fit: ['MED', 0.18], overheal: true },
      { id: 'nia-s5', branch: 'sin', name: 'Keep the key', tip: 'Full ATB spends hit again. Costs 6% HP.', cost: 3, req: ['nia-s4'], fullSpend: 26, hpPct: -6 },
    ],
  },
  rue: {
    virtue: 'Temperance',
    sin: 'Gluttony',
    nodes: [
      { id: 'rue-v1', branch: 'virtue', name: 'Enough', tip: '+10% HP.', cost: 1, req: [], hpPct: 10 },
      { id: 'rue-v2', branch: 'virtue', name: 'Broth first', tip: 'Medic is 12% stronger.', cost: 1, req: ['rue-v1'], fit: ['MED', 0.12] },
      { id: 'rue-v3', branch: 'virtue', name: 'Locked stores', tip: 'Cannot be Jammed.', cost: 2, req: ['rue-v2'], calm: true },
      { id: 'rue-v4', branch: 'virtue', name: 'Some is an amount', tip: 'Stagger lasts 1s longer.', cost: 2, req: ['rue-v3'], stagger: 1 },
      { id: 'rue-s1', branch: 'sin', name: 'Full kitchen', tip: '+12% power.', cost: 1, req: [], atk: 12 },
      { id: 'rue-s2', branch: 'sin', name: 'Heel of the loaf', tip: '+8 HP a second.', cost: 1, req: ['rue-s1'], mend: 8 },
      { id: 'rue-s3', branch: 'sin', name: 'More', tip: 'Saboteur is 16% stronger.', cost: 2, req: ['rue-s2'], fit: ['SAB', 0.16] },
      { id: 'rue-s4', branch: 'sin', name: 'Feast', tip: 'Chain gain +12%.', cost: 2, req: ['rue-s3'], chain: 0.12 },
      { id: 'rue-f1', branch: 'feat', name: 'Keys', tip: 'Sentinel is 12% stronger.', cost: 1, req: [], fit: ['SEN', 0.12] },
      { id: 'rue-f2', branch: 'feat', name: 'Quiet work', tip: '+8% speed.', cost: 1, req: [], chg: 8 },
      { id: 'rue-f3', branch: 'feat', name: 'Open the door', tip: 'Shifting adds 16% chain.', cost: 2, req: ['rue-f2'], shiftBonus: { chain: 16 } },
      { id: 'rue-f4', branch: 'feat', name: 'Keys and broth', tip: 'Sentinel counters add chain. Medic is 12% stronger.', cost: 2, req: ['rue-f1'], counterChain: 8, fit: ['MED', 0.12] },
      { id: 'rue-s5', branch: 'sin', name: 'The feast', tip: 'Full ATB spends hit again. Costs 5% speed.', cost: 3, req: ['rue-s4'], fullSpend: 30, chg: -5 },
    ],
  },
  len: {
    virtue: 'Chastity',
    sin: 'Lust',
    nodes: [
      { id: 'len-v1', branch: 'virtue', name: 'Vow', tip: '+9% speed.', cost: 1, req: [], chg: 9 },
      { id: 'len-v2', branch: 'virtue', name: 'Fourth opening', tip: 'Commando is 16% stronger.', cost: 1, req: ['len-v1'], fit: ['COM', 0.16] },
      { id: 'len-v3', branch: 'virtue', name: 'Held line', tip: 'Chain holds 0.5s longer.', cost: 2, req: ['len-v2'], hold: 0.5 },
      { id: 'len-v4', branch: 'virtue', name: 'New words', tip: 'Fights open with Bravery.', cost: 2, req: ['len-v3'], begin: { bravery: 10 } },
      { id: 'len-s1', branch: 'sin', name: 'Beautiful', tip: '+12% power.', cost: 1, req: [], atk: 12 },
      { id: 'len-s2', branch: 'sin', name: 'Early hit', tip: 'Chain gain +14%.', cost: 1, req: ['len-s1'], chain: 0.14 },
      { id: 'len-s3', branch: 'sin', name: 'Ravager smile', tip: 'Ravager is 16% stronger.', cost: 2, req: ['len-s2'], fit: ['RAV', 0.16] },
      { id: 'len-s4', branch: 'sin', name: 'Open wound', tip: 'ATB charges 18% faster during stagger.', cost: 2, req: ['len-s3'], staggerCharge: 0.18 },
      { id: 'len-f1', branch: 'feat', name: 'Guard joke', tip: 'Sentinel is 12% stronger.', cost: 1, req: [], fit: ['SEN', 0.12] },
      { id: 'len-f2', branch: 'feat', name: 'Wrong words', tip: '+8% HP.', cost: 1, req: [], hp: 80 },
      { id: 'len-f3', branch: 'feat', name: 'First step', tip: 'Shifting grants Haste for 5s.', cost: 2, req: ['len-f1'], shiftBonus: { haste: 5 } },
      { id: 'len-f4', branch: 'feat', name: 'Break-carry', tip: 'Commando is 18% stronger. Full ATB spends hit again.', cost: 2, req: ['len-f1'], fit: ['COM', 0.18], fullSpend: 32 },
      { id: 'len-s5', branch: 'sin', name: 'Stolen opening', tip: 'Shifting strikes once for free. Costs 6% HP.', cost: 3, req: ['len-s4'], shiftStrike: 80, hpPct: -6 },
    ],
  },
}

export const KEYSTONES = {
  cinder: { name: 'Cinder keystone', tip: '+8% power and +8% chain.', atk: 8, chain: 0.08 },
  thistle: { name: 'Thistle keystone', tip: '+8% speed. Shifting grants Haste for 5s.', chg: 8, shiftBonus: { haste: 5 } },
  dew: { name: 'Dew keystone', tip: '+120 HP. Overhealing builds chain.', hp: 120, overheal: true },
  toll: { name: 'Toll keystone', tip: 'Chain holds 0.6s longer. Stagger +0.8s.', hold: 0.6, stagger: 0.8 },
  rime: { name: 'Rime keystone', tip: 'Cannot be Jammed. +6% speed.', calm: true, chg: 6 },
  horn: { name: 'Horn keystone', tip: '+140 HP. Fights open with Protect.', hp: 140, begin: { protect: 10 } },
}

export const nodeOf = (id, nodeId) => TREES[id]?.nodes.find((n) => n.id === nodeId) ?? null
export function specLean(id, taken = []) {
  let virtue = 0
  let sin = 0
  for (const nodeId of taken) {
    const branch = nodeOf(id, nodeId)?.branch
    if (branch === 'virtue') virtue++
    else if (branch === 'sin') sin++
  }
  return { virtue, sin }
}
export const specPoints = (level, stacks = 0) => Math.max(0, Math.min(19, (level | 0) - 1) + Math.max(0, stacks | 0) * 2)
export const spentPoints = (id, taken = []) => taken.reduce((n, nodeId) => n + (nodeOf(id, nodeId)?.cost ?? 0), 0)
export const freePoints = (id, level, taken = [], stacks = 0) => specPoints(level, stacks) - spentPoints(id, taken)

export function canTake(id, nodeId, taken, level, stacks = 0) {
  const node = nodeOf(id, nodeId)
  if (!node || taken.includes(nodeId)) return false
  if (node.req.some((r) => !taken.includes(r))) return false
  return freePoints(id, level, taken, stacks) >= node.cost
}
export function takeNode(id, nodeId, taken, level, stacks = 0) {
  if (!canTake(id, nodeId, taken, level, stacks)) return taken
  return [...taken, nodeId]
}
export function respec(id) {
  return TREES[id] ? [] : []
}

export function validTaken(id, taken) {
  if (!TREES[id] || !Array.isArray(taken)) return []
  const kept = []
  for (const nodeId of taken) {
    if (typeof nodeId !== 'string' || kept.includes(nodeId) || !nodeOf(id, nodeId)) continue
    const node = nodeOf(id, nodeId)
    if (node.req.every((r) => kept.includes(r))) kept.push(nodeId)
  }
  return kept
}

export function specMods(id, taken = []) {
  const mods = {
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
  for (const nodeId of validTaken(id, taken)) {
    const node = nodeOf(id, nodeId)
    mods.hp += node.hp ?? 0
    mods.hpPct += node.hpPct ?? 0
    mods.atk += node.atk ?? 0
    mods.chg += node.chg ?? 0
    mods.mend += node.mend ?? 0
    mods.calm = mods.calm || !!node.calm
    mods.purse += node.purse ?? 0
    mods.chain += node.chain ?? 0
    mods.hold += node.hold ?? 0
    mods.stagger += node.stagger ?? 0
    mods.overheal = mods.overheal || !!node.overheal
    mods.staggerCharge += node.staggerCharge ?? 0
    mods.shiftStrike += node.shiftStrike ?? 0
    mods.counterChain += node.counterChain ?? 0
    mods.debuffStagger += node.debuffStagger ?? 0
    mods.fullSpend += node.fullSpend ?? 0
    if (node.fit) mods.fit[node.fit[0]] = (mods.fit[node.fit[0]] ?? 0) + node.fit[1]
    if (node.begin) for (const [k, v] of Object.entries(node.begin)) mods.begin[k] = Math.max(mods.begin[k] ?? 0, v)
    if (node.shiftBonus) {
      mods.shiftBonus = { ...(mods.shiftBonus ?? {}) }
      for (const [k, v] of Object.entries(node.shiftBonus)) mods.shiftBonus[k] = Math.max(mods.shiftBonus[k] ?? 0, v)
    }
    mods.traits.push(node.name)
  }
  return mods
}

export function keystoneMods(emberKey) {
  return KEYSTONES[emberKey] ? { ...KEYSTONES[emberKey] } : null
}

export function emptySpecs(ids) {
  return Object.fromEntries(ids.map((id) => [id, []]))
}
export function emptySockets(ids) {
  return Object.fromEntries(ids.map((id) => [id, null]))
}

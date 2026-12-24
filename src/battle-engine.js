// Reusable battle-engine surface. Zero DOM and zero save I/O.
// combat.js stays the pure 20 Hz simulation. This barrel is the drop-in API.
export {
  STEP,
  validDeck,
  createBattle,
  shift,
  partyLean,
  surgeReady,
  fireSurge,
  leader,
  focus,
  breaker,
  breakChain,
  kindle,
  chorus,
  chorusReady,
  canKindle,
  fit,
  commit,
  wardOf,
  castTime,
  sentryOption,
  sentry,
  targets,
  step,
  CHORUS,
} from './combat.js'
export { rules, roles, statuses, deck as defaultDeck, party as defaultParty, boss as defaultBoss } from './content.js'

import { createBattle, step, STEP } from './combat.js'

export function staggerState(s) {
  const foe = s?.foe ?? {}
  return {
    staggered: !!foe.stagger,
    stagger: foe.stagger ?? 0,
    chain: foe.chain ?? 100,
    stability: foe.stability ?? 0,
  }
}

export function statusState(s) {
  return {
    buffs: { ...(s?.buffs ?? {}) },
    ailments: { ...(s?.foe?.ailments ?? {}) },
    barrier: s?.foe?.barrier ?? 0,
  }
}

export function runHeadlessEncounter({ roster, formations, enemy, seconds = 15, start = 0, power = 1, favor = false, breakOn = false, decide } = {}) {
  if (!Array.isArray(roster) || !roster.length) throw new Error('runHeadlessEncounter needs a roster')
  if (!Array.isArray(formations) || !formations.length) throw new Error('runHeadlessEncounter needs formations')
  if (!enemy) throw new Error('runHeadlessEncounter needs an enemy')
  const limit = Math.max(STEP, Number(seconds) || 15)
  const s = createBattle(formations, structuredClone(enemy), {
    roster: roster.map((fighter) => ({ ...fighter })),
    start,
    power,
    favor,
    break: breakOn,
  })
  while (!s.result && s.time < limit) {
    if (typeof decide === 'function') decide(s)
    step(s)
  }
  const damage = s.team.reduce((n, fighter) => n + (fighter.dealt ?? 0), 0)
  const elapsed = Math.max(STEP, s.time || STEP)
  return {
    time: s.time,
    tick: s.tick,
    result: s.result,
    elapsed,
    damage,
    dps: Math.round((damage / elapsed) * 10) / 10,
    staggers: s.stats.staggers,
    shifts: s.stats.shifts,
    foeHp: s.foe.hp,
    teamHp: s.team.map((fighter) => fighter.hp),
    stagger: staggerState(s),
    status: statusState(s),
  }
}

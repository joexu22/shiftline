// Headless target-dummy fights. Same combat ticks and bot as a live battle.
import { createBattle, step, STEP, fireSurge, surgeReady } from './combat.js'
import { decide } from './bot.js'
import { DEPTHS, depthPower, scaleEnemy } from './loot.js'
import { fighter as worldFighter, deckOf } from './world/state.js'
import { fighter as climbFighter, deckFor, stops } from './campaign.js'
import { levels } from './campaign.js'
import { vigor, force } from './growth.js'
import { applyPhase2 } from './phase2.js'

export const DUMMY_TIMES = [15, 30, 60]
export const DUMMY_PROFILES = [
  ['standard', 'Standard Dummy'],
  ['depth5', 'Depth 5 Boss'],
  ['depth10', 'Depth 10 Boss'],
  ['sovereign', 'Cinder Sovereign'],
]

function bossNode(key) {
  const stop = stops.find((row) => row.key === key)
  const n = stop?.nodes.findIndex((node) => node.enemy) ?? -1
  return stop && n >= 0 ? { stop, n, enemy: stop.nodes[n].enemy } : null
}

export function dummyProfileEnemy(profile = 'standard', depth = 0) {
  if (profile === 'standard' || !DUMMY_PROFILES.some(([key]) => key === profile)) return dummyEnemy(depth)
  const key = profile === 'sovereign' ? 'sovereign' : 'warden'
  const found = bossNode(key)
  if (!found) return dummyEnemy(depth)
  const d = profile === 'depth5' ? 5 : profile === 'depth10' ? 10 : DEPTHS.includes(depth) ? depth : 2
  const level = 16
  const scaled = scaleEnemy({ ...found.enemy, level, max: Math.round(found.enemy.max * force(level)) }, d)
  return applyPhase2(scaled, d, { boss: true, sovereign: key === 'sovereign' })
}

export function dummyEnemy(depth = 0) {
  const base = {
    name: 'Target Dummy',
    max: 240000,
    limit: 90,
    threshold: 200,
    stagger: 9,
    chainResistance: 0,
    phases: [{ at: 1, pattern: [0, 1, 0, 2] }],
    moves: [
      { name: 'Tap', kind: 'physical', time: 4.2, power: 90, all: false },
      { name: 'Sweep', kind: 'physical', time: 5, power: 120, all: true },
      { name: 'Pulse', kind: 'magic', time: 5.6, power: 210, all: true, danger: true },
    ],
  }
  return scaleEnemy(base, DEPTHS.includes(depth) ? depth : 0)
}

function harvest(s, seen, bag) {
  for (const e of s.events) {
    if (e.id <= seen.n) continue
    seen.n = e.id
    if (e.type === 'hit') {
      bag.damage += e.damage ?? 0
      bag.by[e.source] = (bag.by[e.source] ?? 0) + (e.damage ?? 0)
      if (e.role === 'RAV' || e.role === 'SAB') bag.staggerBy[e.source] = (bag.staggerBy[e.source] ?? 0) + (e.damage ?? 0)
    } else if (e.type === 'heal') {
      bag.heal += e.heal ?? 0
      bag.healBy[e.source] = (bag.healBy[e.source] ?? 0) + (e.heal ?? 0) + (e.overflow ?? 0)
    } else if (e.type === 'surge') {
      bag.damage += e.damage ?? 0
      bag.heal += e.heal ?? 0
      bag.surges++
    } else if (e.type === 'hurt') {
      bag.taken += e.damage ?? 0
      if (e.intercepted) {
        bag.mitigated += e.damage ?? 0
        bag.healBy[e.target] = (bag.healBy[e.target] ?? 0) + (e.damage ?? 0)
      }
    } else if (e.type === 'block') {
      bag.blocks++
    } else if (e.type === 'stagger') {
      bag.staggers++
      const gap = s.time - bag.window
      if (bag.fastest == null || gap < bag.fastest) bag.fastest = gap
    } else if (e.type === 'recover' || e.type === 'drop') {
      bag.window = s.time
    }
  }
}

export function runDummy({ roster, formations, depth = 0, seconds = 15, power = 1, favor = false, breakOn = false, start = 0, useSurge = false, profile = 'standard' } = {}) {
  const time = DUMMY_TIMES.includes(seconds) ? seconds : 15
  const d = DEPTHS.includes(depth) ? depth : 0
  const enemy = dummyProfileEnemy(profile, d)
  const shown = profile === 'depth5' ? 5 : profile === 'depth10' ? 10 : d
  const s = createBattle(formations, enemy, {
    roster,
    schemaGauges: roster.length === 1,
    favor,
    break: breakOn,
    power: power * depthPower(d),
    start,
  })
  const bag = { damage: 0, heal: 0, taken: 0, mitigated: 0, blocks: 0, staggers: 0, surges: 0, fastest: null, window: 0, by: {}, healBy: {}, staggerBy: {} }
  const seen = { n: 0 }
  while (!s.result && s.time < time) {
    if (useSurge && surgeReady(s)) fireSurge(s)
    decide(s, { road: false })
    step(s)
    harvest(s, seen, bag)
  }
  const elapsed = Math.max(STEP, Math.min(time, s.time || STEP))
  return {
    seconds: time,
    depth: shown,
    profile,
    elapsed,
    damage: bag.damage,
    dps: Math.round((bag.damage / elapsed) * 10) / 10,
    staggers: bag.staggers,
    fastest: bag.fastest,
    heal: bag.heal,
    surges: bag.surges,
    taken: bag.taken,
    mitigated: bag.mitigated,
    blocks: bag.blocks,
    affixes: enemy.affixes ?? [],
    result: s.result,
    party: roster.map((p, i) => ({
      id: p.id ?? i,
      name: p.name,
      damage: bag.by[i] ?? 0,
      heal: bag.healBy[i] ?? 0,
      stagger: bag.staggerBy[i] ?? 0,
    })),
  }
}

export function dummyFromWorld(save, { seconds = 15, depth = save.depth ?? 0, useSurge = false, profile = 'standard' } = {}) {
  const ids = save.party
  const roster = ids.map((id) => worldFighter(save, id))
  return runDummy({
    roster,
    formations: deckOf(save),
    depth,
    seconds,
    power: (levels[save.level]?.power ?? 1) * vigor(8),
    favor: !!save.flags?.shrine,
    breakOn: ids.includes('cal'),
    start: save.deckStart?.[ids.join('-')] ?? 0,
    useSurge,
    profile,
  })
}

export function dummyFromClimb(save, { seconds = 15, depth = save.depth ?? 0, useSurge = false, profile = 'standard' } = {}) {
  const ids = save.party
  const roster = ids.map((id) => climbFighter(save, id))
  return runDummy({
    roster,
    formations: deckFor(save, ids),
    depth,
    seconds,
    start: save.deckStart?.[ids.join('-')] ?? 0,
    power: (levels[save.level]?.power ?? 1) * vigor(8),
    favor: !!save.flags?.shrine || !!save.unified,
    breakOn: ids.includes('cal'),
    useSurge,
    profile,
  })
}

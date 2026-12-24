// Fights the first area in the order a player meets it, so balance can be measured and tested.
import { fresh, give, join, battle, spoils, wear, fighter, rest, use } from '../src/world/state.js'
import { kindle, chorus, wardOf, commit, step, shift, castTime, sentry, sentryOption, breakChain, breaker, STEP } from '../src/combat.js'

// Plays sensibly but not quickly: one decision every `pace` seconds.
export function fightIt(s, { pace = 1.6, embers = true } = {}) {
  const by = (name) => s.deck.findIndex((f) => f.name === name)
  const n = s.team.length
  const pick = n === 1 ? { hit: 0, chain: 0, burst: 0, wall: 1, heal: 2, buff: 0 }
    : n === 2 ? { hit: by('Assault'), chain: by('Overload'), burst: by('Execution'), wall: by('Shelter'), heal: by('Shelter'), buff: by('Blessing') }
      : { hit: by('Assault'), chain: by('Overload'), burst: by('Execution'), wall: by('Bulwark'), heal: by('Recovery'), buff: by('Disrupt') }
  const every = Math.round(pace / STEP)
  while (!s.result) {
    if (s.tick % every === 0) {
      const f = s.foe, w = wardOf(s) ?? {}
      const sparks = (w.magic ?? 1) > (w.physical ?? 1)
      const low = s.team.some((p) => p.hp / p.max < (s.active === pick.heal ? 0.75 : 0.4)) || s.team.some((p) => !p.hp)
      let want = f.stability > 3 || sparks ? pick.chain : pick.hit
      if (f.chain > 100 && f.stability < 2.4) want = pick.hit
      if (n === 1) want = pick.hit
      if (f.stagger) want = sparks ? pick.chain : pick.burst
      if (n === 3 && s.time > 1 && s.time < 4) want = pick.buff
      if (f.barrier && n === 3) want = pick.buff
      if (low) want = pick.heal
      if (f.move.danger && !f.stagger && castTime(s) < 3.1) want = pick.wall
      if (s.breakOn && f.chain > 150 && f.stability < 1 && !f.stagger && breaker(s)) breakChain(s)
      shift(s, want)
      if (f.move.danger && sentryOption(s)?.ready) sentry(s)
      if (embers && s.enemy.boss) s.embers.forEach((e, i) => {
        if (e.key === 'dew' ? low : e.key === 'rime' ? f.move.danger : true) kindle(s, i)
      })
      if (embers) chorus(s)
    }
    step(s)
  }
  return s
}
export const route = [
  ['mite'], ['mite'], ['+cinder'], ['+sail'], ['+io'], ['+blank'],
  ['thief'], ['crab'], ['pup'], ['lamp'],
  ['crab'], ['+toll'], ['crab'], ['thief'], ['crab'], ['jelly'], ['+hymnal'], ['+cal'], ['+dew'],
  ['lamp'], ['jelly'], ['husk'], ['+rime'], ['+order'], ['broth'], ['matron'], ['+shrine'],
  ['snail'], ['husk'], ['snail'], ['jar'], ['+mail'], ['lamp'], ['hermit'], ['+thistle'], ['lamp'], ['ram'],
]
export function walk({ pace = 1.6, embers = true, level = 'standard' } = {}) {
  const save = fresh()
  save.level = level
  const log = []
  for (const [k] of route) {
    if (k === 'lamp') { rest(save); continue }
    if (k === 'broth') { save.bag.broth = 2; use(save, 'broth'); continue }
    if (k[0] === '+') {
      const it = k.slice(1)
      if (it === 'io' || it === 'cal') { join(save, it); if (it === 'cal') save.flags.cal = true }
      else if (it === 'shrine') { save.flags.shrine = true; rest(save) }
      else {
        give(save, it)
        const slot = { sail: 'coat', mail: 'coat' }[it] ?? 'hand'
        if (save.trunk[it]) for (const id of save.party) if (wear(save, id, slot, it)) break
      }
      continue
    }
    const s = fightIt(battle(save, k), { pace, embers })
    const hp = Math.round((100 * s.team.reduce((a, p) => a + p.hp, 0)) / s.team.reduce((a, p) => a + p.max, 0))
    log.push({ kind: k, level: fighter(save, 'ash').level, result: s.result, time: Math.round(s.time), hp, staggers: s.stats.staggers })
    if (s.result === 'victory') spoils(save, k, s.team, 0.99)
    else rest(save)
  }
  return log
}

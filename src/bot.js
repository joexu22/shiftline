// A plain player: decides every `pace` seconds, reads the road, never frame-perfect.
import { shift, step, commit, sentry, sentryOption, castTime, breakChain, breaker, focus, leader, STEP } from './combat.js'

const by = (s, want) => s.deck.findIndex((f) => want(f.roles, s.team))

export function decide(s, { pace = 1.5, road = true } = {}) {
  const every = Math.round(pace / STEP)
  const name = (n) => s.deck.findIndex((f) => f.name === n)
  const solo = s.team.length === 1
  const attack = solo ? 0 : name('Assault')
  const burst = solo ? 0 : name('Execution')
  const heal = solo ? 2 : s.team.length === 2 ? name('Shelter') : name('Recovery')
  const wall = solo ? 1 : s.team.length === 2 ? name('Shelter') : name('Bulwark')
  const buff = s.team.length === 2 ? name('Blessing') : name('Disrupt')
  const f = s.foe,
    r = road && s.road && !s.road.done ? s.road : null
  const early = (s.enemy.mirror || r?.kind === 'flawed') && !f.stagger
  if (early && s.tick % 10 === 0 && s.team.some((p) => p.atb >= 1.9 && p.atb < p.slots)) commit(s)
  if (s.tick % every === 0) {
    const danger = f.move.danger && !f.stagger
    const low = s.team.some((p) => p.hp / p.max < (s.active === heal ? 0.8 : 0.42))
    const dead = s.team.some((p) => !p.hp)
    let want = attack
    if (f.stagger) want = burst
    if (s.time < 6 && !solo && s.time > 1) want = buff
    if (f.barrier && s.team.length === 3) want = buff
    if (r?.kind === 'favor') {
      const l = leader(s)
      if (l && s.focus !== l.id) focus(s, l.id)
      if (l && !low) want = buff
    }
    if (low) want = heal
    if (r?.kind === 'down' && dead) want = attack
    if (r?.kind === 'stay' && f.stagger) want = burst
    if (danger && castTime(s) < (solo ? 5 : 3.2)) want = r?.kind === 'yield' ? name('Step aside') : wall
    if (r?.kind === 'break' && breaker(s)?.name === r.who && f.chain > 130) breakChain(s)
    else if (s.breakOn && f.chain > 150 && f.stability < 1 && breaker(s)) breakChain(s)
    if (want >= 0) shift(s, want)
    if (danger && sentryOption(s)?.index === s.active) sentry(s)
  }
}

export function climb(s, opts = {}) {
  while (!s.result) {
    decide(s, opts)
    step(s)
  }
  return s
}

export function playFor(s, seconds, opts = {}) {
  while (!s.result && s.time < seconds) {
    decide(s, opts)
    step(s)
  }
  return s
}

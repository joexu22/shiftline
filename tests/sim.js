import { createBattle, shift, step } from '../src/combat.js'
export function tactical(s) {
  const f = s.foe
  if (!f.stagger && f.move.danger && f.cast < 2.5) return 3
  if (s.team.some((p) => p.hp / p.max < 0.46)) return 4
  if (f.stagger) return 2
  return 0
}
export function simulate(policy, trace = false) {
  const s = createBattle()
  shift(s, policy(s))
  for (let i = 0; i < 3600 && !s.result; i++) {
    if (i % 10 === 0) shift(s, policy(s))
    step(s)
    if (trace && i % 40 === 0)
      console.log(
        s.time.toFixed(1),
        s.active + 1,
        s.foe.hp,
        s.foe.chain,
        s.foe.stagger,
        s.foe.move.name,
        s.foe.cast,
        s.team.map((p) => p.hp),
      )
  }
  return s
}

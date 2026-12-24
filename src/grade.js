// Post-battle tactical grade. Reads a finished fight; does not change combat.
export const GRADE_BONUS = { S: 0.15, A: 0.08, B: 0, C: 0 }

export function parTime({ boss = false, sovereign = false } = {}) {
  if (sovereign) return 120
  if (boss) return 75
  return 40
}

export function tacticalGrade(state, opts = {}) {
  const time = Math.max(0, state?.time ?? 0)
  const par = parTime(opts)
  const team = state?.team ?? []
  const factors = {
    speed: time > 0 && time <= par,
    stagger: (state?.stats?.staggers ?? 0) >= 1,
    noKo: team.length > 0 && team.every((fighter) => (fighter.hp ?? 0) > 0),
    surge: (state?.stats?.surges ?? 0) > 0 || (state?.events ?? []).some((event) => event.type === 'surge'),
  }
  const score = Object.values(factors).filter(Boolean).length
  const grade = score >= 4 ? 'S' : score === 3 ? 'A' : score === 2 ? 'B' : 'C'
  return { grade, score, par, time: Math.round(time * 10) / 10, factors, bonus: GRADE_BONUS[grade] }
}

export function shardBonus(shards, grade) {
  const base = Math.max(0, Math.round(shards ?? 0))
  return Math.round(base * (GRADE_BONUS[grade] ?? 0))
}

export function gradeHtml(result) {
  if (!result?.grade) return ''
  const mark = (ok, label) => `${ok ? '✓' : '·'} ${label}`
  return `<div class="tactical-grade"><b>Tactical Grade ${result.grade}</b>
    <span>${mark(result.factors.speed, `Clear ${result.time}s / par ${result.par}s`)} · ${mark(result.factors.stagger, 'Stagger')} · ${mark(result.factors.noKo, 'No KO')} · ${mark(result.factors.surge, 'Surge')}</span>
    ${result.bonus ? `<span>Shard bonus +${Math.round(result.bonus * 100)}%</span>` : ''}</div>`
}

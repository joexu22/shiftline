// Seeded three-boss trials. Deterministic from a short seed. No DOM.
import { gauntletWaves } from './gauntlet.js'

export const TRIAL_MODS = {
  overclocked: { name: 'Overclocked', tip: 'Both sides charge faster.' },
  glass: { name: 'Glass Crucible', tip: 'Damage dealt and taken rises by 35%.' },
  ironclad: { name: 'Ironclad', tip: 'Enemies are armored, and stagger pays more.' },
}
const MOD_KEYS = Object.keys(TRIAL_MODS)

export function cleanSeed(seed) {
  const text = String(seed ?? '')
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .slice(0, 16)
  return text || 'EMBER-1'
}

export function seedNumber(seed) {
  const text = cleanSeed(seed)
  let h = 2166136261
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619)
  return h >>> 0
}

export function rollTrial(seed) {
  const key = cleanSeed(seed)
  const n = seedNumber(key)
  const waves = gauntletWaves()
  const bosses = []
  let cursor = n
  while (bosses.length < 3 && waves.length) {
    cursor = Math.imul(cursor ^ (cursor >>> 13), 1274126177) >>> 0
    const pick = waves[cursor % waves.length]
    if (!bosses.some((boss) => boss.title === pick.title)) bosses.push(pick)
  }
  const mod = MOD_KEYS[n % MOD_KEYS.length]
  return { seed: key, bosses, mod, name: TRIAL_MODS[mod].name, tip: TRIAL_MODS[mod].tip }
}

export function applyTrialMod(state, mod) {
  if (!state || !TRIAL_MODS[mod]) return state
  if (mod === 'overclocked') {
    for (const fighter of state.team) fighter.charge *= 1.25
    for (const move of Object.values(state.enemy?.moves ?? {})) move.time = Math.max(1.2, (move.time ?? 4) * 0.8)
  } else if (mod === 'glass') {
    for (const fighter of state.team) fighter.attack *= 1.35
    state.power = (state.power ?? 1) * 1.35
  } else if (mod === 'ironclad') {
    state.enemy.armor = (state.enemy.armor ?? 1) * 0.75
    for (const fighter of state.team) fighter.chain = (fighter.chain ?? 1) + 0.2
  }
  return state
}

export function trialScore({ seconds = 0, staggers = 0, waves = 0 } = {}) {
  return Math.max(0, Math.round(waves * 1000 + staggers * 80 - seconds * 4))
}

export function noteTrial(save, score) {
  const best = Math.max(save.trialBest ?? 0, score | 0)
  save.trialBest = best
  return best
}

const GRADE_RANK = { C: 1, B: 2, A: 3, S: 4 }

export function randomSeed(n = Date.now()) {
  const words = ['ASH', 'SOV', 'EMBER', 'CINDER', 'SALT']
  const pick = Math.abs(n | 0)
  return `${words[pick % words.length]}-${(pick % 90) + 10}`
}

export function validTrialLog(raw) {
  const out = {}
  if (!raw || typeof raw !== 'object') return out
  for (const [seed, row] of Object.entries(raw)) {
    const key = cleanSeed(seed)
    if (!row || typeof row !== 'object') continue
    const grade = GRADE_RANK[row.grade] ? row.grade : null
    const time = Number.isFinite(row.time) && row.time > 0 ? Math.round(row.time * 10) / 10 : null
    if (grade && time) out[key] = { grade, time }
  }
  return out
}

export function noteTrialClear(save, seed, { grade = 'C', time = 0 } = {}) {
  const key = cleanSeed(seed)
  const log = validTrialLog(save.trialLog)
  const prev = log[key]
  const nextGrade = !prev || (GRADE_RANK[grade] ?? 0) > (GRADE_RANK[prev.grade] ?? 0) ? grade : prev.grade
  const nextTime = !prev || (time > 0 && time < prev.time) ? Math.round(time * 10) / 10 : prev.time
  save.trialLog = { ...log, [key]: { grade: nextGrade, time: nextTime } }
  return save.trialLog[key]
}

export function trialLogHtml(save) {
  const rows = Object.entries(validTrialLog(save?.trialLog)).sort((a, b) => a[0].localeCompare(b[0]))
  if (!rows.length) return '<p class="fine">No cleared trials yet.</p>'
  return `<div class="trial-log"><h3>Cleared Trials</h3>${rows
    .map(([seed, row]) => `<div class="codex-row"><b>${seed}</b><span>${row.grade} · ${row.time}s</span></div>`)
    .join('')}</div>`
}

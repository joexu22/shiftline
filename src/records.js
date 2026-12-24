// Climb bests, personal records, and safe downgrade salvage. No DOM.
import { salvageValue, UNIQUES, wornLootIds } from './loot.js'
import { itemGrade } from './stash.js'
import { gearPowerDelta } from './pwr.js'
import { compactNumber } from './settings.js'
import { emptyBurst, noteBurst } from './burst.js'

const GRADE_RANK = { C: 1, B: 2, A: 3, S: 4 }
export const BOSS_KEYS = ['pride', 'envy', 'wrath', 'sloth', 'avarice', 'gluttony', 'lust', 'warden', 'sovereign', 'matron', 'ram', 'hermit']

export function emptyHall() {
  return { dummyDps: 0, burst: 0, depth: 0, sovereignTime: null, gauntletWave: 0 }
}

export function validBossBests(raw) {
  const out = {}
  if (!raw || typeof raw !== 'object') return out
  for (const key of BOSS_KEYS) {
    const row = raw[key]
    if (!row || typeof row !== 'object') continue
    const grade = GRADE_RANK[row.grade] ? row.grade : null
    const time = Number.isFinite(row.time) && row.time > 0 ? Math.round(row.time * 10) / 10 : null
    const depth = Number.isInteger(row.depth) ? Math.max(0, Math.min(10, row.depth)) : 0
    if (grade || time) out[key] = { grade: grade ?? 'C', time, depth }
  }
  return out
}

export function validHall(raw) {
  const out = emptyHall()
  if (!raw || typeof raw !== 'object') return out
  if (Number.isFinite(raw.dummyDps)) out.dummyDps = Math.max(0, raw.dummyDps)
  if (Number.isFinite(raw.burst)) out.burst = Math.max(0, Math.round(raw.burst))
  if (Number.isInteger(raw.depth)) out.depth = Math.max(0, Math.min(10, raw.depth))
  if (Number.isFinite(raw.sovereignTime) && raw.sovereignTime > 0) out.sovereignTime = Math.round(raw.sovereignTime * 10) / 10
  if (Number.isInteger(raw.gauntletWave)) out.gauntletWave = Math.max(0, raw.gauntletWave)
  return out
}

export function validBossClears(raw) {
  const out = {}
  if (!raw || typeof raw !== 'object') return out
  for (const key of BOSS_KEYS) {
    const n = raw[key]
    if (Number.isInteger(n) && n > 0) out[key] = Math.min(9999, n)
  }
  return out
}

export function noteBossClear(save, key, { grade = 'C', time = 0, depth = 0 } = {}) {
  if (!BOSS_KEYS.includes(key)) return save
  const bests = validBossBests(save.bossBests)
  const prev = bests[key]
  const nextGrade = !prev || (GRADE_RANK[grade] ?? 0) > (GRADE_RANK[prev.grade] ?? 0) ? grade : prev.grade
  const nextTime = !prev?.time || (time > 0 && time < prev.time) ? Math.round(time * 10) / 10 : prev.time
  const nextDepth = Math.max(prev?.depth ?? 0, depth | 0)
  const clears = validBossClears(save.bossClears)
  clears[key] = (clears[key] ?? 0) + 1
  return { ...save, bossBests: { ...bests, [key]: { grade: nextGrade, time: nextTime, depth: nextDepth } }, bossClears: clears }
}

export function hunterLog(save, key) {
  const best = validBossBests(save?.bossBests)[key]
  const clears = validBossClears(save?.bossClears)[key] ?? 0
  return {
    clears,
    grade: best?.grade ?? '—',
    time: best?.time != null ? `${best.time}s` : '—',
    depth: best?.depth ?? 0,
    label: `Clears ${clears} · Best Grade ${best?.grade ?? '—'} · Fastest Clear ${best?.time != null ? best.time + 's' : '—'} · Best Depth ${best?.depth ?? 0}`,
  }
}

export function noteHall(save, patch = {}) {
  const hall = validHall(save.records)
  if (Number.isFinite(patch.dummyDps)) hall.dummyDps = Math.max(hall.dummyDps, patch.dummyDps)
  if (Number.isFinite(patch.burst)) hall.burst = Math.max(hall.burst, Math.round(patch.burst))
  if (Number.isInteger(patch.depth)) hall.depth = Math.max(hall.depth, patch.depth)
  if (Number.isFinite(patch.sovereignTime) && patch.sovereignTime > 0) {
    hall.sovereignTime = hall.sovereignTime == null ? patch.sovereignTime : Math.min(hall.sovereignTime, patch.sovereignTime)
  }
  if (Number.isInteger(patch.gauntletWave)) hall.gauntletWave = Math.max(hall.gauntletWave, patch.gauntletWave)
  return { ...save, records: hall }
}

export function peakBurst(events) {
  let burst = emptyBurst()
  for (const event of events ?? []) burst = noteBurst(burst, event)
  if (burst.open) burst = noteBurst(burst, { type: 'recover' })
  return burst.peak
}

export function bossBadge(save, key) {
  const row = validBossBests(save?.bossBests)[key]
  if (!row) return ''
  const time = row.time != null ? `${row.time}s` : '—'
  return `<i class="best-badge">${row.grade} · ${time} · D${row.depth}</i>`
}

export function mythicCount(save) {
  const found = new Set((save?.loot ?? []).map((item) => item.unique).filter((id) => id && UNIQUES[id]))
  return { have: found.size, need: Object.keys(UNIQUES).length }
}

export function personalBestsHtml(save) {
  const hall = validHall(save?.records)
  const dummy = Math.max(hall.dummyDps, save?.mastery?.dummyDps ?? 0)
  const wave = Math.max(hall.gauntletWave, save?.gauntletRecords?.bestWave ?? 0)
  const mythics = mythicCount(save)
  const sovereign = hall.sovereignTime != null ? `${hall.sovereignTime}s` : '—'
  return `<div class="hall-records"><h3>Personal Bests</h3>
    <div class="codex-row"><b>Highest Target Dummy DPS</b><span>${compactNumber(dummy)}</span></div>
    <div class="codex-row"><b>Peak Stagger Burst</b><span>${compactNumber(hall.burst)}</span></div>
    <div class="codex-row"><b>Highest Depth Cleared</b><span>${hall.depth}</span></div>
    <div class="codex-row"><b>Fastest Cinder Sovereign</b><span>${sovereign}</span></div>
    <div class="codex-row"><b>Best Gauntlet Wave</b><span>${wave}</span></div>
    <div class="codex-row"><b>Mythics Discovered</b><span>${mythics.have}/${mythics.need}</span></div>
  </div>`
}

const PEOPLE = ['ash', 'io', 'cal', 'vex', 'nia', 'rue', 'len']

export function isDowngradeForAll(save, item, fighterOf, people = PEOPLE) {
  if (!item || item.locked || item.rarity === 'mythic' || item.set || itemGrade(item) === 'S') return false
  if (wornLootIds(save).has(item.id)) return false
  return people.every((who) => {
    const badge = gearPowerDelta(save, who, item, fighterOf)
    return badge && (badge.kind === 'down' || badge.kind === 'same')
  })
}

export function salvageDowngradePlan(save, fighterOf, people = PEOPLE) {
  const items = (save.loot ?? []).filter((item) => isDowngradeForAll(save, item, fighterOf, people))
  return { items, count: items.length, shards: items.reduce((n, item) => n + salvageValue(item), 0) }
}

export function salvageDowngradeLabel(plan) {
  return `Salvage ${plan.count} Downgrades (+${plan.shards} Shards)`
}

export function applySalvageDowngrades(save, fighterOf, people = PEOPLE) {
  const plan = salvageDowngradePlan(save, fighterOf, people)
  if (!plan.count) return save
  const drop = new Set(plan.items.map((item) => item.id))
  return { ...save, loot: (save.loot ?? []).filter((item) => !drop.has(item.id)), shards: (save.shards ?? 0) + plan.shards }
}


// Boss rush waves and personal records. Combat stays in campaign.setup.
import { stops } from './campaign.js'

export function gauntletWaves() {
  return stops.flatMap((stop, s) => (stop.optional ? [] :
    stop.nodes.flatMap((node, n) => (node.type === 'boss' ? [{ s, n, title: node.title, who: stop.who ?? null }] : []))),
  )
}

export const emptyRecords = () => ({ bestWave: 0, highestDepth: -1, fastestClear: null })

export function validRecords(raw) {
  const out = emptyRecords()
  if (!raw || typeof raw !== 'object') return out
  if (Number.isInteger(raw.bestWave) && raw.bestWave >= 0) out.bestWave = Math.min(20, raw.bestWave)
  if (Number.isInteger(raw.highestDepth) && raw.highestDepth >= -1) out.highestDepth = Math.min(10, raw.highestDepth)
  if (Number.isFinite(raw.fastestClear) && raw.fastestClear > 0) out.fastestClear = Math.round(raw.fastestClear * 10) / 10
  return out
}

export function waveReward(wave, depth = 0) {
  const n = Math.max(1, wave | 0)
  const d = Math.max(0, depth | 0)
  return {
    coins: Math.round((24 + n * 10) * (1 + d * 0.18) * (1 + n * 0.15)),
    shards: 1 + Math.floor(n / 2) + Math.floor(d / 3),
    token: n % 3 === 0 ? 1 : 0,
    mythic: Math.min(0.55, 0.04 + n * 0.04 + d * 0.02),
  }
}

export function noteGauntlet(save, { wave, depth, cleared, seconds }) {
  save.gauntletRecords = validRecords(save.gauntletRecords)
  const records = save.gauntletRecords
  records.bestWave = Math.max(records.bestWave, wave | 0)
  if (cleared) {
    records.highestDepth = Math.max(records.highestDepth, depth | 0)
    if (records.fastestClear == null || seconds < records.fastestClear) records.fastestClear = Math.round(seconds * 10) / 10
  }
  return records
}

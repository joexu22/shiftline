// Stagger-window burst damage. Presentation only; combat.js stays untouched.
import { settings } from './settings.js'

export function emptyBurst() {
  return { open: false, damage: 0, peak: 0, last: 0 }
}

export function noteBurst(state, event) {
  const now = state ?? emptyBurst()
  if (!event) return now
  if (event.type === 'stagger') return { ...now, open: true, damage: 0 }
  if (now.open && event.type === 'hit' && !event.parried && (event.damage ?? 0) > 0) {
    return { ...now, damage: now.damage + event.damage }
  }
  if (now.open && event.type === 'surge' && (event.damage ?? 0) > 0) {
    return { ...now, damage: now.damage + event.damage }
  }
  if (event.type === 'recover' && now.open) {
    return { open: false, damage: 0, peak: Math.max(now.peak, now.damage), last: now.damage }
  }
  return now
}

function burstNumber(n) {
  const value = Math.round(Number(n) || 0)
  if (!settings.compactNumbers || Math.abs(value) < 1000) return String(value)
  return (value / 1000).toFixed(1).replace(/\.0$/, '') + 'k'
}

export function burstReadout(chain, damage) {
  const mult = ((chain ?? 100) / 100).toFixed(2)
  return `STAGGER ×${mult} · ${burstNumber(damage ?? 0)} BURST`
}

export function burstLogLine(damage) {
  return `Stagger burst · ${burstNumber(damage ?? 0)}`
}

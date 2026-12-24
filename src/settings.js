// Volumes, battle speed, and farm toggles, shared by the music, the effects and the screens.
import { validSalvageFilter, validSpeed } from './farm.js'

const key = 'shiftline-settings-v1'
export const settings = { music: 50, sound: 60, voice: 85, mute: 0, speed: 1, autoShift: 0, autoSurge: 0, autoSalvage: 'off', reducedMotion: 0, compactNumbers: 0, confirmSalvage: 0 }
try {
  const kept = JSON.parse(localStorage.getItem(key))
  for (const k of ['music', 'sound', 'voice'])
    if (Number.isFinite(kept?.[k])) settings[k] = Math.max(0, Math.min(100, kept[k]))
  if (kept?.mute === true || kept?.mute === 1) settings.mute = 1
  settings.speed = validSpeed(kept?.speed)
  settings.autoShift = kept?.autoShift === true || kept?.autoShift === 1 ? 1 : 0
  settings.autoSurge = kept?.autoSurge === true || kept?.autoSurge === 1 ? 1 : 0
  settings.autoSalvage = validSalvageFilter(kept?.autoSalvage)
  for (const k of ['reducedMotion', 'compactNumbers', 'confirmSalvage'])
    if (kept?.[k] === true || kept?.[k] === 1) settings[k] = 1
} catch {}
export function keep(k, v) {
  if (k === 'mute' || k === 'autoShift' || k === 'autoSurge' || k === 'reducedMotion' || k === 'compactNumbers' || k === 'confirmSalvage') settings[k] = v ? 1 : 0
  else if (k === 'speed') settings.speed = validSpeed(v)
  else if (k === 'autoSalvage') settings.autoSalvage = validSalvageFilter(v)
  else settings[k] = v
  try {
    localStorage.setItem(key, JSON.stringify(settings))
  } catch {}
  syncMotion()
}
export function syncMotion() {
  try {
    document.documentElement.classList.toggle('reduce-motion', !!settings.reducedMotion)
  } catch {}
}
syncMotion()
export function toggleMute() {
  keep('mute', settings.mute ? 0 : 1)
  return !!settings.mute
}
export function motionReduced() {
  if (settings.reducedMotion) return true
  try {
    return matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return false
  }
}
export function rareSalvage(item) {
  return item?.rarity === 'rare' || item?.rarity === 'mythic'
}
export function allowSalvage(item, ask = (text) => globalThis.confirm?.(text) ?? true) {
  if (!settings.confirmSalvage || !rareSalvage(item)) return true
  return !!ask(`Salvage this ${item.rarity} piece?`)
}
export function compactNumber(n) {
  const value = Math.round(Number(n) || 0)
  if (!settings.compactNumbers || Math.abs(value) < 1000) return String(value)
  const scaled = value / 1000
  const text = Math.abs(scaled) >= 10 ? String(Math.round(scaled)) : scaled.toFixed(1).replace(/\.0$/, '')
  return text + 'k'
}

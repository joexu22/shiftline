// Volumes, battle speed, and farm toggles, shared by the music, the effects and the screens.
import { validSalvageFilter, validSpeed } from './farm.js'

const key = 'shiftline-settings-v1'
export const settings = { music: 50, sound: 60, voice: 85, mute: 0, speed: 1, autoShift: 0, autoSurge: 0, autoSalvage: 'off' }
try {
  const kept = JSON.parse(localStorage.getItem(key))
  for (const k of ['music', 'sound', 'voice'])
    if (Number.isFinite(kept?.[k])) settings[k] = Math.max(0, Math.min(100, kept[k]))
  if (kept?.mute === true || kept?.mute === 1) settings.mute = 1
  settings.speed = validSpeed(kept?.speed)
  settings.autoShift = kept?.autoShift === true || kept?.autoShift === 1 ? 1 : 0
  settings.autoSurge = kept?.autoSurge === true || kept?.autoSurge === 1 ? 1 : 0
  settings.autoSalvage = validSalvageFilter(kept?.autoSalvage)
} catch {}
export function keep(k, v) {
  if (k === 'mute' || k === 'autoShift' || k === 'autoSurge') settings[k] = v ? 1 : 0
  else if (k === 'speed') settings.speed = validSpeed(v)
  else if (k === 'autoSalvage') settings.autoSalvage = validSalvageFilter(v)
  else settings[k] = v
  try {
    localStorage.setItem(key, JSON.stringify(settings))
  } catch {}
}
export function toggleMute() {
  keep('mute', settings.mute ? 0 : 1)
  return !!settings.mute
}

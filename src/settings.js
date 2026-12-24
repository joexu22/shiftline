// Volumes and battle speed, shared by the music, the effects and the screens.
const key = 'shiftline-settings-v1'
export const settings = { music: 50, sound: 60, voice: 85, mute: 0 }
try {
  const kept = JSON.parse(localStorage.getItem(key))
  for (const k of Object.keys(settings))
    if (Number.isFinite(kept?.[k])) settings[k] = Math.max(0, Math.min(100, kept[k]))
  if (kept?.mute === true || kept?.mute === 1) settings.mute = 1
} catch {}
export function keep(k, v) {
  settings[k] = k === 'mute' ? (v ? 1 : 0) : v
  try {
    localStorage.setItem(key, JSON.stringify(settings))
  } catch {}
}
export function toggleMute() {
  keep('mute', settings.mute ? 0 : 1)
  return !!settings.mute
}

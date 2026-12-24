// Volumes and battle speed, shared by the music, the effects and the screens.
const key = 'shiftline-settings-v1'
export const settings = { music: 50, sound: 60, voice: 85 }
try {
  const kept = JSON.parse(localStorage.getItem(key))
  for (const k of Object.keys(settings))
    if (Number.isFinite(kept?.[k])) settings[k] = Math.max(0, Math.min(100, kept[k]))
} catch {}
export function keep(k, v) {
  settings[k] = v
  try {
    localStorage.setItem(key, JSON.stringify(settings))
  } catch {}
}

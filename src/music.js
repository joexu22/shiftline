// Playback only starts inside a user gesture. Fights play Cinder Rush at normal tempo
// across battle speeds, resuming from the same bar after a pause. Between fights the
// person whose terrace you are on has their own theme.
import { settings } from './settings.js'
export function soundtrack(button) {
  const make = (src, preload) => {
    const a = new Audio(src)
    a.loop = true
    a.preload = preload
    return a
  }
  const battle = make('cinder-rush.mp3', 'metadata')
  document.body.append(battle)
  const themes = {}
  const themeFor = (id) =>
    (themes[id] ??= make(window.SHIFTLINE_THEMES?.[id] ?? 'themes/' + id + '.mp3', 'auto'))
  let track = battle,
    enabled = true,
    playing = false,
    quiet = false,
    ducked = false
  try {
    enabled = localStorage.getItem('shiftline-music') !== 'off'
  } catch {}
  function paint() {
    button.setAttribute('aria-pressed', String(enabled))
    button.title = (enabled ? 'Mute' : 'Enable') + ' music (M)'
  }
  function level() {
    // Without a theme, the map keeps the battle score low.
    const soft = !quiet ? 1 : track === battle ? 0.35 : 0.85
    track.volume = (settings.music / 100) * soft * (ducked ? 0.4 : 1)
  }
  function sync(active, rewind = false, soft = false, theme = null) {
    const next = soft && theme ? themeFor(theme) : battle
    if (next !== track) {
      track.pause()
      track = next
      track.currentTime = 0
    }
    playing = active
    quiet = soft
    level()
    if (rewind && track.currentTime) track.currentTime = 0
    if (!active || !enabled) return track.pause()
    const asked = track
    track.play().catch((err) => {
      if (err.name === 'AbortError' || asked !== track) return
      if (asked !== battle) return
      enabled = false
      paint()
      button.title = 'Music unavailable · tap to retry'
    })
  }
  button.onclick = () => {
    enabled = !enabled
    try {
      localStorage.setItem('shiftline-music', enabled ? 'on' : 'off')
    } catch {}
    paint()
    if (!enabled) track.pause()
    else if (playing) track.play().catch(() => {})
  }
  // A browser may refuse to play before the first click or key. Try again on each until it does.
  const wake = () => {
    if (playing && enabled && track.paused) track.play().catch(() => {})
  }
  for (const type of ['pointerup', 'keydown', 'touchend']) addEventListener(type, wake, true)
  paint()
  sync.level = level
  // Step back while someone is speaking.
  sync.duck = (on) => {
    ducked = on
    level()
  }
  sync.now = () => ({ src: track.src.slice(0, 200), playing: !track.paused, at: track.currentTime })
  return sync
}

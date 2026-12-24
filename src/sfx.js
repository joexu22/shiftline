// Small synthesized effects. Nothing is loaded, and nothing plays before a gesture.
import { settings } from './settings.js'
let ctx, noise
const last = {}
function ready() {
  if (typeof window === 'undefined') return false
  if (!ctx) {
    const Audio = window.AudioContext || window.webkitAudioContext
    if (!Audio) return false
    try {
      ctx = new Audio()
    } catch {
      return false
    }
    noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate)
    const d = noise.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  if (ctx.state === 'suspended') ctx.resume()?.catch?.(() => {})
  return true
}
export function unlockAudio() {
  try {
    return ready()
  } catch {
    return false
  }
}
function out(at, length, level) {
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, (level * settings.sound) / 100), at + 0.008)
  g.gain.exponentialRampToValueAtTime(0.0001, at + length)
  g.connect(ctx.destination)
  return g
}
function tone(from, to, length, level, type = 'square', wait = 0) {
  const at = ctx.currentTime + wait,
    o = ctx.createOscillator()
  o.type = type
  o.frequency.setValueAtTime(from, at)
  o.frequency.exponentialRampToValueAtTime(to, at + length)
  o.connect(out(at, length, level))
  o.start(at)
  o.stop(at + length)
}
function hiss(freq, length, level, wait = 0) {
  const at = ctx.currentTime + wait,
    n = ctx.createBufferSource(),
    f = ctx.createBiquadFilter()
  n.buffer = noise
  f.type = 'bandpass'
  f.frequency.value = freq
  n.connect(f).connect(out(at, length, level))
  n.start(at)
  n.stop(at + length)
}
const run = (notes, gap, length, level, type) =>
  notes.forEach((n, i) => tone(n, n, length, level, type, i * gap))
const sounds = {
  ui: () => tone(620, 760, 0.05, 0.06, 'triangle'),
  page: () => hiss(1900, 0.13, 0.12),
  physical: () => (hiss(1500, 0.08, 0.16), tone(210, 90, 0.08, 0.07)),
  magic: () => tone(760, 1250, 0.09, 0.05, 'triangle'),
  parry: () => tone(2300, 1900, 0.07, 0.035, 'triangle'),
  break: () => (hiss(500, 0.35, 0.45), tone(190, 42, 0.38, 0.26, 'sawtooth')),
  hurt: () => (hiss(300, 0.17, 0.3), tone(140, 60, 0.16, 0.14, 'sawtooth')),
  ko: () => tone(330, 55, 0.55, 0.17, 'sawtooth'),
  heal: () => run([660, 880], 0.06, 0.12, 0.06, 'sine'),
  effect: () => run([520, 780, 1040], 0.04, 0.09, 0.035, 'triangle'),
  shift: () => (hiss(3200, 0.12, 0.08), run([784, 1175, 1568], 0.04, 0.16, 0.06, 'triangle')),
  danger: () => (run([392, 370, 392, 370], 0.11, 0.09, 0.07, 'square'), tone(180, 90, 0.18, 0.05, 'sawtooth')),
  crit: () => (hiss(1800, 0.08, 0.2), tone(240, 70, 0.12, 0.12, 'square')),
  clink: () => run([1319, 1760, 2093], 0.035, 0.1, 0.05, 'triangle'),
  sentry: () => tone(240, 480, 0.2, 0.12, 'triangle'),
  block: () => (hiss(900, 0.3, 0.35), run([523, 784], 0.03, 0.4, 0.1, 'triangle')),
  stagger: () => (hiss(700, 0.4, 0.35), run([392, 523, 659, 1047], 0.05, 0.22, 0.09, 'square')),
  surge: () => (hiss(1400, 0.35, 0.22), run([523, 659, 784, 1047, 1319], 0.05, 0.28, 0.08, 'triangle')),
  drop: () => tone(420, 150, 0.22, 0.07, 'triangle'),
  phase: () => tone(80, 160, 0.6, 0.2, 'sawtooth'),
  phase2: () => run([523, 784, 1046, 1318], 0.05, 0.18, 0.07, 'triangle'),
  sealed: () => run([196, 185], 0.16, 0.3, 0.13, 'sawtooth'),
  road: () => run([523, 659, 784, 1047, 1319], 0.09, 0.5, 0.1, 'triangle'),
  ember: () => (hiss(1200, 0.5, 0.22), run([330, 494, 659, 988], 0.06, 0.35, 0.08, 'triangle')),
  chorus: () => (hiss(900, 0.9, 0.3), run([262, 330, 392, 523, 659, 784, 1047], 0.07, 0.8, 0.1, 'triangle')),
  talk: () => tone(420 + Math.random() * 60, 380, 0.035, 0.028, 'square'),
  bump: () => tone(130, 90, 0.07, 0.07, 'square'),
  push: () => (hiss(240, 0.22, 0.4), tone(90, 60, 0.18, 0.08, 'sawtooth')),
  splash: () => (hiss(800, 0.4, 0.4), tone(300, 90, 0.3, 0.06, 'sine')),
  hop: () => tone(300, 560, 0.09, 0.05, 'square'),
  door: () => (tone(180, 120, 0.1, 0.07, 'square'), hiss(500, 0.12, 0.15)),
  open: () => run([392, 523, 659, 784], 0.07, 0.14, 0.07, 'square'),
  item: () => run([659, 784, 1047], 0.08, 0.22, 0.07, 'square'),
  great: () => run([523, 659, 784, 659, 784, 1047], 0.09, 0.3, 0.08, 'square'),
  coin: () => run([988, 1319], 0.06, 0.16, 0.06, 'square'),
  save: () => run([523, 784, 1047, 1568], 0.1, 0.4, 0.05, 'triangle'),
  freeze: () => (hiss(4200, 0.35, 0.16), run([1568, 1319, 1976, 2637], 0.05, 0.25, 0.045, 'triangle')),
  grow: () => run([262, 294, 330, 392, 440, 523, 587, 659], 0.055, 0.18, 0.06, 'triangle'),
  listen: () => run([659, 622, 659], 0.12, 0.35, 0.05, 'sine'),
  lever: () => (tone(160, 80, 0.12, 0.12, 'square'), hiss(300, 1.1, 0.35, 0.12)),
  no: () => run([196, 165], 0.08, 0.1, 0.06, 'square'),
  spot: () => run([880, 1175], 0.05, 0.1, 0.07, 'square'),
  into: () => (hiss(1600, 0.5, 0.25), run([196, 247, 294, 370, 440, 554], 0.05, 0.12, 0.08, 'square')),
  bell: () => ([220, 331, 442, 663, 887].forEach((f, i) => tone(f, f * 0.995, 3.2 - i * 0.4, 0.12 / (i + 1), 'sine'))),
  victory: () => run([523, 523, 523, 698, 880, 1047], 0.12, 0.34, 0.09, 'square'),
  sgrade: () => (run([659, 784, 988, 1319], 0.07, 0.22, 0.08, 'triangle'), run([1319, 1568, 1976], 0.09, 0.4, 0.07, 'sine')),
  defeat: () => run([392, 349, 311, 233], 0.2, 0.42, 0.09, 'triangle'),
}
export function victoryCue(grade) {
  return grade === 'S' ? 'sgrade' : 'victory'
}

export function fanfareFor(grade, { mute = false, sound = 60 } = {}) {
  if (mute || !sound) return null
  return victoryCue(grade)
}

export function play(name, gap = 0.045) {
  if (settings.mute || !settings.sound || !sounds[name]) return
  try {
    if (!ready()) return
  } catch {
    return
  }
  if (ctx.currentTime - (last[name] ?? -1) < gap) return
  last[name] = ctx.currentTime
  sounds[name]()
}
export function hear(e) {
  if (e.type === 'hit') play(e.big ? 'crit' : e.parried ? 'parry' : e.kind)
  else if (e.type === 'hurt') play(e.ko ? 'ko' : e.intercepted ? 'physical' : 'hurt')
  else if (e.type === 'favor' || e.type === 'dispel' || e.type === 'cleanse') play('effect')
  else if (e.type === 'surge') play(e.lean === 'sin' ? 'crit' : 'surge')
  else if (e.type === 'timeout') play('defeat')
  else play(e.type)
}

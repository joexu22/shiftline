// Plays a tale: a small pixel stage above, words below. It knows nothing about the climb.
import { hero, portrait } from './arena.js'
import { use, box, ray, poly, c } from './pixel.js'
import { W, H, scenery } from './scenes.js'
import { cast } from './campaign.js'
import { players, takeId } from './tales.js'
import { play } from './sfx.js'
import { settings } from './settings.js'
import { letter, shout } from './letters.js'

const VIEW = [300, 128]
const still = matchMedia('(prefers-reduced-motion: reduce)')
const person = (id) => cast[id] ?? players[id]
const names = Object.keys({ ...cast, ...players })
const esc = (s) => s.replaceAll('<', '&lt;')

export const novelHtml = (tale, kicker) => `<div class="scene ${tale.mood}">
    <canvas width="${VIEW[0]}" height="${VIEW[1]}" role="img" aria-label="${tale.title}"></canvas><div class="lens"></div><div class="cry" aria-hidden="true"></div></div>
  <button class="skip" data-do="skip">Skip scene</button>
  <div class="words"><div class="who" hidden></div>
    <div class="talk"><b class="name"></b><p aria-live="polite"></p><div class="options"></div>
    <button class="main next" data-do="next" data-first>Next</button></div></div>
  <div class="card"><small class="kicker">${kicker}</small><h2>${letter(tale.title, 'heading')}</h2>
    ${tale.quote ? `<blockquote>${tale.quote[0].replaceAll(' / ', '<br>')}<cite>${tale.quote[1]}</cite></blockquote>` : ''}</div>`

// options: art(name), bright, voiced, duck(on), onVow(vow), onEnd()
export function perform(root, tale, options) {
  const $ = (q) => root.querySelector(q)
  const canvas = $('canvas'),
    scene = $('.scene'),
    words = $('.talk p')
  const world = document.createElement('canvas')
  world.width = W
  world.height = H
  const back = document.createElement('canvas')
  back.width = W
  back.height = H
  use(back.getContext('2d'))
  scenery(tale.place)

  const actors = {}
  const enter = (stage) => {
    for (const [id, [x, face]] of Object.entries(stage)) actors[id] = { x, to: x, face, down: 0 }
  }
  enter(tale.stage)
  const steps = [...tale.script]
  let fx = tale.fx,
    mood = tale.mood,
    speaker = null,
    line = null,
    shown = 0,
    choosing = false,
    started = false,
    over = false,
    voice = null
  const middle = () => {
    const xs = Object.values(actors).map((a) => a.x)
    return (Math.min(...xs) + Math.max(...xs)) / 2
  }
  let camera = middle(),
    last = performance.now(),
    time = 0

  function stage(step) {
    if (step.stage) enter(step.stage)
    for (const [id, x] of Object.entries(step.at ?? {})) actors[id].to = x
    if (step.fall) actors[step.fall].down = 0.01
    if ('fx' in step) fx = step.fx
    if (step.mood) {
      scene.className = 'scene ' + (mood = step.mood)
    }
    if (step.sound) play(step.sound)
  }
  function hush() {
    voice?.pause()
    voice = null
    options.duck(false)
  }
  function say([who, text]) {
    hush()
    speaker = actors[who] ? who : null
    line = text
    shown = still.matches ? text.length : 0
    words.textContent = text.slice(0, shown)
    const seen = !!speaker
    const cry = seen && shout(text)
    $('.cry').innerHTML = cry ? letter(cry) : ''
    root.classList.toggle('ghost', seen && !!person(who).shade)
    root.classList.toggle('narration', !seen)
    $('.name').textContent = seen ? person(who).name : ''
    $('.name').style.color = ''
    const frame = $('.who')
    frame.hidden = !seen
    if (seen && frame.dataset.id !== who) {
      frame.dataset.id = who
      frame.replaceChildren()
      const painted = cast[who] ? who + (options.bright ? '-bright' : '-dark') : person(who).shade ? who : null
      if (painted) {
        const img = new Image()
        img.src = options.art(painted)
        img.alt = ''
        img.className = ['io-dark', 'nia-dark'].includes(painted) ? 'far' : ''
        frame.append(img)
      } else {
        const small = document.createElement('canvas')
        small.width = small.height = 36
        frame.append(small)
        portrait(small, 0, person(who))
      }
    }
    if (options.voiced && who === 'virgil' && settings.voice) {
      const id = takeId(who, text)
      voice = new Audio(window.SHIFTLINE_VOICE?.[id] ?? 'voice/' + id + '.mp3')
      voice.volume = settings.voice / 100
      voice.onended = () => options.duck(false)
      options.duck(true)
      voice.play().catch(() => options.duck(false))
    }
  }
  function ask(list) {
    choosing = true
    $('.next').hidden = true
    const holder = $('.options')
    holder.innerHTML = list
      .map((o, i) => `<button data-pick="${i}" class="${o.why ? 'locked' : 'open'}">${esc(o.text)}<small></small></button>`)
      .join('')
    const buttons = [...holder.children]
    buttons.forEach((el, i) => {
      el.onclick = (ev) => {
        ev.stopPropagation()
        const o = list[i]
        if (o.why) {
          // The choice is right there. This person cannot make it yet.
          play('parry')
          el.classList.add('tried')
          el.setAttribute('aria-disabled', 'true')
          el.querySelector('small').textContent = o.why
          ;(buttons.slice(i + 1).find((b) => !b.classList.contains('tried')) ?? buttons.find((b) => b.classList.contains('open')))?.focus()
          return
        }
        play('ui')
        if (o.vow) options.onVow(o.vow)
        steps.unshift(...o.then)
        choosing = false
        holder.replaceChildren()
        $('.next').hidden = false
        $('.next').focus({ preventScroll: true })
        next()
      }
    })
    buttons[0].focus({ preventScroll: true })
  }
  function end() {
    if (over) return
    over = true
    hush()
    options.onEnd()
  }
  function next() {
    if (over || choosing) return
    if (!started) {
      started = true
      $('.card').classList.add('gone')
    }
    if (line && shown < line.length) {
      shown = line.length
      words.textContent = line
      return
    }
    while (steps.length) {
      const step = steps.shift()
      if (Array.isArray(step)) return say(step)
      if (step.choose) return ask(step.choose)
      stage(step)
    }
    end()
  }

  function frame(now) {
    if (over || !canvas.isConnected) return hush()
    requestAnimationFrame(frame)
    if (now - last < 1000 / 40) return
    const dt = Math.min(0.1, (now - last) / 1000)
    last = now
    time += dt
    if (started && line && shown < line.length) {
      shown = Math.min(line.length, shown + dt * 48)
      words.textContent = line.slice(0, Math.floor(shown))
    }
    const focus = speaker ? actors[speaker].x * 0.65 + middle() * 0.35 : middle()
    camera += (focus - camera) * Math.min(1, dt * 2.2)
    use(world.getContext('2d'))
    c.drawImage(back, 0, 0)
    if (mood === 'fire')
      for (const [x, y] of [[215, 121], [262, 126], [318, 119]])
        for (let j = -2; j <= 2; j++) {
          const h = 13 + Math.sin(time * 9 + j * 2 + x) * 5 - Math.abs(j) * 3
          poly(j % 2 ? '#ffd76a' : '#ff7a35', x + j * 5 - 4, y, x + j * 5, y - h, x + j * 5 + 4, y)
        }
    const order = Object.entries(actors).sort(([, a], [, b]) => a.down - b.down)
    order.forEach(([id, a]) => {
      const p = person(id),
        gap = a.to - a.x,
        walking = Math.abs(gap) > 1
      if (walking) a.x += Math.sign(gap) * Math.min(Math.abs(gap), dt * 75)
      if (a.down) a.down = Math.min(1, a.down + dt * 2.5)
      const y = 172 + (names.indexOf(id) % 3) * 4
      c.save()
      c.translate(Math.round(a.x), y)
      if (p.shade) {
        const glow = c.createRadialGradient(0, -16, 2, 0, -16, 34)
        glow.addColorStop(0, '#a9dcff66')
        glow.addColorStop(1, '#a9dcff00')
        box(-34, -50, 68, 68, glow)
        c.globalAlpha = 0.8 + Math.sin(time * 2) * 0.08
      } else box(-13, -1, 26, 3, '#100e2188')
      if (a.down) c.rotate((-Math.PI / 2) * a.down)
      if ((walking ? Math.sign(gap) : a.face) < 0) c.scale(-1, 1)
      if (walking) c.translate(0, -Math.abs(Math.round(Math.sin(time * 12) * 2)))
      hero(p, names.indexOf(id) % 3, a.down ? 0 : time * (id === speaker ? 1.6 : 0.7))
      c.restore()
      if (id === speaker && !a.down) {
        const top = y - 47 + Math.round(Math.sin(time * 5))
        poly('#ffe9a8', a.x - 4, top, a.x + 4, top, a.x, top + 5)
      }
    })
    if (fx === 'rain')
      for (let i = 0; i < 90; i++) {
        const x = (i * 97 + time * -70) % W,
          y = (i * 53 + time * 330) % H
        ray(x < 0 ? x + W : x, y, (x < 0 ? x + W : x) - 3, y + 8, 1, '#d5e8ef77')
      }
    else
      for (let i = 0; i < 26; i++) {
        const y = 196 - ((i * 23 + time * (mood === 'fire' ? 26 : 7)) % 120)
        box((i * 131 + time * 6) % W, y, 1, 1, mood === 'fire' ? '#ff9a4a' : mood === 'gray' ? '#cfe6ff' : '#ffe2a8')
      }
    const left = Math.round(Math.max(0, Math.min(W - VIEW[0], camera - VIEW[0] / 2)))
    // A cry hangs above whoever made it.
    if (speaker)
      $('.cry').style.left = Math.max(20, Math.min(80, ((actors[speaker].x - left) / VIEW[0]) * 100)) + '%'
    canvas.getContext('2d').drawImage(world, left, H - VIEW[1], ...VIEW, 0, 0, ...VIEW)
  }
  requestAnimationFrame(frame)
  return { next, skip: end, stop: () => ((over = true), hush()) }
}

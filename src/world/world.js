// Walking about: input, the camera, conversations, and the door between here and a fight.
import { maps } from './maps.js'
import { load, step, power, facing, present, thingsAt, free, tile, isFrozen, dirs } from './room.js'
import * as S from './state.js'
import { items, gear, embers, foes, powers } from './data.js'
import { talk, listen, scenes, names, goal, errands } from './script.js'
import { bake, paint, T } from './draw.js'
import { figure, looks } from './people.js'
import { menu, shopMenu } from './menu.js'
import { stationTarget, stationsHtml } from '../stations.js'
import { partyBarHtml } from '../partybar.js'
import { campaignProgressHtml } from '../progress.js'
import { play, unlockAudio } from '../sfx.js'
import { settings, toggleMute } from '../settings.js'
import { applyAutoSalvage } from '../farm.js'
import { rpgSaveKey } from '../playtest.js'
import { restoreRpg } from '../rpg.js'
import { noteFight, rolesOf } from '../bounties.js'
import { cast } from '../campaign.js'
import { breakdownHtml, recordRun, summarizeFight } from '../analytics.js'
import { noteMastery, masteryToast } from '../mastery.js'
import { levelUpStripHtml } from '../levelup.js'
import { noteBossClear } from '../records.js'
import { lockHuntDrop } from '../hunt.js'
import { tacticalGrade } from '../grade.js'
import { noteSession } from '../session.js'
import { lootCardHtml } from '../quickloot.js'
let masteryBanner = ''

const STEP_TIME = 0.17
const RUN_TIME = 0.115
const still = matchMedia('(prefers-reduced-motion: reduce)')
const wait = (ms) => new Promise((done) => setTimeout(done, ms))
const nameOf = (k) => (items[k] ?? gear[k] ?? embers[k]).name

const touched = () => document.documentElement.classList.add('touch')
if (matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints > 0 && Math.min(innerWidth, innerHeight) < 600)) touched()
addEventListener('touchstart', touched, { once: true, passive: true })

export function readSave() {
  try {
    return restoreRpg(localStorage.getItem(rpgSaveKey()), maps) ?? S.restore(localStorage.getItem(rpgSaveKey()), maps)
  } catch {
    return null
  }
}
export function journey(host) {
  const { screen, save, hum, fightOn, fightOff, art, onTitle, onClimb, options, kept } = host
  let room,
    baked,
    cam = [0, 0],
    view = [320, 180],
    unit = 4,
    alive = true,
    busy = 0,
    now = 0,
    last = 0,
    moving = null,
    walkFrame = 0,
    fx = [],
    jolt = 0,
    held = [],
    buffer = null,
    lead = 0,
    invincible = 0,
    grace = 0,
    idleTalk = null
  const actors = new Map()
  const f = () => save.flags

  screen.className = 'world'
  screen.style.zoom = 1
  screen.hidden = false
  screen.innerHTML = `<canvas class="view" role="img" aria-label="The world"></canvas>
    <div class="hud"><div class="grace" title="Grace: powers use it. It comes back as you walk."><b>Grace</b><span></span></div><div class="purse"><i></i><span></span></div><button class="mute" data-mute>${settings.mute ? 'Unmute' : 'Mute'} · ${settings.sound}</button></div>
    <div class="powers" role="toolbar" aria-label="Powers"></div>
    <button class="open" aria-label="Menu">Menu <kbd>Esc</kbd></button>
    <div class="station-bar" hidden></div>
    <div class="party-bar-host" hidden></div>
    <div class="campaign-pill-host" hidden></div>
    <div class="hint" hidden></div>
    <div class="place" aria-live="polite"></div>
    <div class="toast" aria-live="polite"></div>
    <div class="box" hidden><canvas width="40" height="40"></canvas><div><b></b><p></p><div class="answers"></div></div><i>▼</i></div>
    <div class="sheet" hidden></div>
    <div class="pad" aria-hidden="true"><button data-dir="up">▲</button><button data-dir="left">◀</button><button data-dir="right">▶</button><button data-dir="down">▼</button><button data-act>A</button></div>
    <div class="veil"></div>`
  const $ = (q) => screen.querySelector(q)
  const canvas = $('.view'),
    ctx = canvas.getContext('2d'),
    veil = $('.veil'),
    box = $('.box'),
    sheet = $('.sheet')

  function keep() {
    // A reload puts everyone back at the door of the room, so no puzzle can be saved half pushed.
    const kept = { ...save, map: room.id, at: room.entry.at, face: room.entry.face }
    try {
      localStorage.setItem(rpgSaveKey(), JSON.stringify(kept))
    } catch {}
  }
  function resize() {
    const dpr = Math.max(1, Math.min(2, Math.round(devicePixelRatio || 1)))
    const small = Math.min(innerWidth / 300, innerHeight / 168)
    unit = Math.max(1.5, Math.floor(small * dpr) / dpr)
    view = [Math.ceil(innerWidth / unit), Math.ceil(innerHeight / unit)]
    canvas.width = view[0]
    canvas.height = view[1]
    canvas.style.width = view[0] * unit + 'px'
    canvas.style.height = view[1] * unit + 'px'
    // Words keep their size when the window is narrow and the world shrinks.
    const words = Math.min(innerWidth / 300, innerHeight / 168)
    screen.style.setProperty('--u', Math.max(1.5, Math.min(words, 6)) + 'px')
  }
  function go(map, at, face) {
    room = load(save, map)
    room.entry = { at: [...at], face: face ?? save.face }
    save.map = map
    save.at = [...at]
    if (face) save.face = face
    baked = bake(room)
    actors.clear()
    moving = null
    fx = []
    trail.length = 0
    for (const t of room.things) if (t.type === 'npc') t.face ??= 'down'
    follow(1)
    hum(room.map.song === 'nia' && f().bell ? 'opening' : room.map.song)
    hud()
    keep()
  }
  // --- Pictures
  const at = (t) => {
    const a = actors.get(t)
    return a ? [a.x, a.y] : [t.x * T, t.y * T]
  }
  const slide = (t, from, time = STEP_TIME) => actors.set(t, { from, start: now, time, x: from[0], y: from[1] })
  function heroAt() {
    if (!moving) return [save.at[0] * T, save.at[1] * T, 0]
    const k = Math.min(1, (now - moving.start) / moving.time)
    const [x, y] = [0, 1].map((i) => moving.from[i] + (moving.to[i] - moving.from[i]) * k)
    return [x, y, moving.hop ? Math.sin(k * Math.PI) * moving.hop : 0]
  }
  // The others walk in the leader's footsteps.
  const trail = []
  function others() {
    const k = moving ? Math.min(1, (now - moving.start) / moving.time) : 1
    return save.party.slice(1).flatMap((id, i) => {
      const step = trail[trail.length - 2 - i]
      if (!step) return []
      const [a, b] = trail[trail.length - 3 - i]?.at ?? step.at,
        [u, v] = step.at
      const going = !!moving && (a !== u || b !== v)
      const near = Math.abs(a - u) + Math.abs(b - v) < 3
      return [{ id, x: (near ? a + (u - a) * k : u) * T, y: (near ? b + (v - b) * k : v) * T, face: step.face, moving: going }]
    })
  }
  function follow(k) {
    const [x, y] = heroAt()
    const w = room.w * T,
      h = room.h * T
    const want = [
      w < view[0] ? (w - view[0]) / 2 : Math.max(0, Math.min(w - view[0], x + 8 - view[0] / 2)),
      h < view[1] ? (h - view[1]) / 2 : Math.max(0, Math.min(h - view[1], y + 4 - view[1] / 2)),
    ]
    // The words cover the bottom of the picture, so whoever is speaking is kept above them.
    if (!box.hidden) want[1] = Math.max(want[1], Math.min(y + 34 - view[1] * 0.6, y - 24))
    cam = cam.map((c, i) => (k === 1 ? want[i] : c + (want[i] - c) * k))
  }
  function draw() {
    const list = []
    for (const t of room.things) {
      if ((t.type !== 'npc' && t.type !== 'foe') || !present(room, t)) continue
      const [x, y] = at(t)
      const walking = actors.has(t)
      const kind = t.type === 'foe' ? (t.kind === 'matron' ? 'jelly' : t.kind) : t.look
      const mark = t.alert ? '!' : t.type === 'npc' && !t.animal && quest(t) ? '...' : null
      list.push({ x, y, look: kind, face: t.face ?? 'down', frame: walking ? 1 + (Math.floor(now * 8) % 2) : 0, big: t.big, held: t.held > now, mark })
    }
    const [hx, hy, lift] = heroAt()
    for (const o of others()) list.push({ x: o.x, y: o.y, look: o.id, face: o.face, frame: o.moving ? 1 + (walkFrame % 2) : 0 })
    const flicker = invincible > now && Math.floor(now * 12) % 2 ? 0.45 : undefined
    list.push({ x: hx, y: hy + 0.2, lift, look: save.party[0] ?? 'ash', face: save.face, frame: moving ? 1 + (walkFrame % 2) : 0, alpha: flicker })
    const s = jolt > now && !still.matches ? [Math.sin(now * 80) * 2, Math.cos(now * 71) * 2] : [0, 0]
    paint(ctx, room, baked, { cam: [Math.round(cam[0] + s[0]), Math.round(cam[1] + s[1])], w: view[0], h: view[1], t: now, actors: list, fx, hero: [hx, hy], place: at })
  }
  // A quiet sign that somebody has something for you.
  function quest(t) {
    const k = f()
    if (t.id === 'dov') return !k['met-dov']
    if (t.id === 'odile') return !k['met-odile'] || (k.io && !k['heard-odile'])
    if (t.id === 'io') return !!k['met-odile']
    if (t.id === 'wenna') return (k.io && !k['heard-wenna']) || (k['got-ring'] && !k['ring-back']) || (k.bell && k['ring-back'] && !k['got-thread'])
    if (t.id === 'bram') return !k['met-bram'] || (!k.supper && (save.bag.samphire ?? 0) >= 3)
    if (t.id === 'tobb') return !k.thistle
    if (t.id === 'cal') return true
    return false
  }
  const burst = (x, y, color, n = 12, reach = 18, extra = {}) => fx.push({ x: x * T + 8, y: y * T + 8, color, n, reach, start: now, life: 0.55, seed: Math.floor(now * 977), ...extra })

  // --- Words
  function face(who) {
    const el = $('.box canvas'),
      p = el.getContext('2d')
    p.imageSmoothingEnabled = false
    p.fillStyle = '#2a2247'
    p.fillRect(0, 0, 40, 40)
    p.fillStyle = '#3a3063'
    for (let i = 0; i < 40; i += 4) p.fillRect(0, i, 40, 1)
    const known = looks[who]
    el.hidden = !known
    if (known) p.drawImage(figure(who, 'down', 0), 0, 0, 16, 15, 0, 3, 40, 37)
  }
  let advance = null
  async function type(who, text) {
    busy++
    box.hidden = false
    $('.hint').hidden = true
    box.classList.toggle('plain', !names[who])
    box.querySelector('b').textContent = names[who] ?? ''
    face(who)
    box.querySelector('.answers').replaceChildren()
    const p = box.querySelector('p')
    // The whole line is laid out first, so words never jump to the next row as they appear.
    p.innerHTML = [...text].map((ch) => `<span>${ch === '<' ? '&lt;' : ch === '&' ? '&amp;' : ch}</span>`).join('')
    const all = [...p.children]
    box.classList.remove('done')
    let shown = 0,
      hurry = false
    advance = () => (hurry = true)
    while (alive && shown < all.length && !hurry) {
      all[shown].classList.add('on')
      const ch = text[shown++]
      if (shown % 3 === 1 && ch !== ' ' && names[who]) play('talk', 0.03)
      await wait('.?!…'.includes(ch) && shown < all.length ? 150 : ch === ',' ? 70 : 20)
    }
    all.forEach((el) => el.classList.add('on'))
    box.classList.add('done')
    busy--
  }
  const next = () =>
    new Promise((done) => {
      advance = () => {
        advance = null
        play('ui')
        done()
      }
    })
  async function say(who, lines) {
    for (const line of lines) {
      if (!alive) return
      await type(who, line)
      busy++
      await next()
      busy--
    }
    box.hidden = true
  }
  async function ask(who, text, options) {
    await type(who, text || 'What do you say?')
    busy++
    const list = box.querySelector('.answers')
    box.classList.remove('done')
    list.innerHTML = options.map((o, i) => `<button data-i="${i}">${o}</button>`).join('')
    list.firstElementChild.focus({ preventScroll: true })
    const pick = await new Promise((done) => {
      advance = null
      list.onclick = (ev) => ev.target.closest('button') && done(+ev.target.closest('button').dataset.i)
    })
    play('ui')
    list.replaceChildren()
    box.hidden = true
    busy--
    return pick
  }
  let toastTimer
  function toast(text) {
    const el = $('.toast')
    el.innerHTML = text
    el.classList.add('on')
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => el.classList.remove('on'), 2600)
  }
  function banner() {
    const el = $('.place')
    el.textContent = room.map.name
    el.classList.remove('on')
    void el.offsetWidth
    el.classList.add('on')
  }
  function hud() {
    const max = S.graceMax(save)
    $('.grace span').innerHTML = Array.from({ length: max }, (_, i) => `<i class="${i < save.grace ? 'on' : ''}"></i>`).join('')
    $('.purse span').textContent = save.coins
    const known = new Set([...(save.met ?? []), ...save.party, 'ash'])
    const mine = Object.entries(powers).filter(([k, p]) => known.has(p.who) && (k !== 'tend' || f().shrine))
    $('.powers').innerHTML = mine
      .map(([k, p], i) => `<button data-power="${k}" style="--c:${p.color}" title="${p.tip} Costs ${p.cost} Grace." ${save.grace < p.cost ? 'data-low' : ''}><kbd>${i + 1}</kbd>${p.name}</button>`)
      .join('')
    const bar = $('.station-bar')
    if (bar) {
      bar.hidden = room?.id !== 'town'
      bar.innerHTML = room?.id === 'town' ? stationsHtml() : ''
    }
    const partyBar = $('.party-bar-host')
    if (partyBar) {
      partyBar.hidden = room?.id !== 'town'
      partyBar.innerHTML = room?.id === 'town' ? partyBarHtml(save, (id) => S.levelIn(save, id), art) : ''
    }
    const campaignPill = $('.campaign-pill-host')
    if (campaignPill) {
      campaignPill.hidden = room?.id !== 'town'
      campaignPill.innerHTML = room?.id === 'town' ? campaignProgressHtml(save) : ''
    }
  }
  async function dark(on, time = 260) {
    veil.style.transitionDuration = time + 'ms'
    veil.classList.toggle('on', on)
    await wait(time)
  }
  // --- Scenes
  async function act(scene) {
    if (!scene) return
    busy++
    let back
    const g = scene(f())
    try {
      for (let r = g.next(); !r.done && alive; r = g.next(back)) {
        back = undefined
        const v = r.value
        if (v.do === 'say') await say(v.who, v.lines)
        else if (v.do === 'ask') back = await ask(v.who, v.text, v.options)
        else if (v.do === 'give') await got(v.item, v.n)
        else if (v.do === 'take') {
          save.bag[v.item] = (save.bag[v.item] ?? 0) - v.n
          if (save.bag[v.item] <= 0) delete save.bag[v.item]
        } else if (v.do === 'pay') {
          back = save.coins >= v.n
          if (back) (save.coins -= v.n), play('coin')
        } else if (v.do === 'join') {
          S.join(save, v.id)
          // They step in at the back of the line, from wherever they were standing.
          const t = room.things.find((q) => q.type === 'npc' && q.id === v.id)
          const line = trail.slice(1 - save.party.length)
          if (!line.length) line.push({ at: [...save.at], face: save.face })
          trail.splice(0, trail.length, { at: [t.x, t.y], face: save.face }, ...line)
          play('great')
          await say('none', [`${names[v.id]} joins the party.`])
        } else if (v.do === 'fight') back = await battle(v.kind)
        else if (v.do === 'shake') {
          jolt = now + 0.7
          play('break')
          await wait(700)
        } else if (v.do === 'wait') await wait(v.time)
        else if (v.do === 'sound') play(v.name)
        else if (v.do === 'rest') {
          await dark(true, 400)
          S.rest(save)
          play('save')
          await wait(500)
          await dark(false, 400)
        } else if (v.do === 'open') await panel(shopMenu)
        else if (v.do === 'fade') {
          await dark(true, 700)
          S.rest(save)
          const [x, y, d] = maps[v.to].spots[v.spot]
          go(v.to, [x, y], d)
          await wait(400)
          await dark(false, 900)
        }
        hud()
      }
    } finally {
      busy--
    }
    baked = bake(room)
    hud()
    keep()
  }
  async function got(item, n = 1) {
    S.give(save, item, n)
    const big = !!(gear[item] || embers[item])
    play(big ? 'great' : 'item')
    burst(...save.at, embers[item]?.color ?? '#ffcf65', 14, 24, { rise: 14 })
    const tail = embers[item]
      ? `An ember: ${embers[item].name}. ${embers[item].tip} ${names[save.embers[item]]} carries it.`
      : gear[item]
        ? `${nameOf(item)}. ${gear[item].tip ?? ''}`
        : `${nameOf(item)}${n > 1 ? ' ×' + n : ''}. ${items[item].tip}`
    await say('none', [tail])
    // Bare shoulders and empty pockets are filled at once. Swapping is left to the player.
    if (gear[item]) {
      const g = gear[item]
      const who = save.party.find((id) => S.canWear(id, item) && (!save.worn[id][g.slot] || (g.slot === 'hand' && (gear[save.worn[id].hand].atk ?? 0) < (g.atk ?? 0))))
      if (who && S.wear(save, who, g.slot, item)) toast(`${names[who]} puts it on.`)
    }
  }
  // --- Fights
  function battle(kind, extra = {}) {
    busy++
    return new Promise((done) => {
      const back = (result) => {
        fightOff()
        screen.hidden = false
        screen.className = 'world'
        screen.style.zoom = 1
        hum(room.map.song)
        last = performance.now()
        invincible = now + 2
        hud()
        veil.classList.add('on')
        dark(false, 350)
        busy--
        done(result)
      }
      const start = async () => {
        play('into')
        if (!still.matches) screen.classList.add('swirl')
        await dark(true, 420)
        screen.classList.remove('swirl')
        if (!alive) return
        const foe = foes[kind]
        const first = !save.seen[kind]
        const config = {
          kind: 'climb',
          retro: true,
          title: foe.name,
          brief: first || foe.boss ? `${foe.boss ? 'This one matters. ' : ''}${adviceFor(kind)}` : '',
          scene: room.map.scene ?? 'road',
          back: 'Back away',
          leaveNote: 'You back off with the wounds you have.',
          auto: !first && !foe.boss,
          fixedDeck: save.party.length === 1,
          make: () => {
            const s = S.battle(save, kind, extra)
            self.tune?.(s)
            return s
          },
          onEdit:
            save.party.length === 1
              ? null
              : async () => {
                  fightOff()
                  screen.hidden = false
                  veil.classList.remove('on')
                  await panel(menu, 'formations')
                  fightOn(config)
                },
          onLeave: (s) => {
            if (s) S.keepHp(save, s.team)
            if (s?.result === 'defeat' || s?.result === 'timeout') {
              noteFight(save, { win: false })
              recordRun(save, summarizeFight(s, { title: foes[kind]?.name ?? 'Fight', depth: save.depth ?? 0, win: false }))
              return back('lost')
            }
            back('left')
          },
          onWin: async (s) => {
            recordRun(save, summarizeFight(s, { title: foes[kind]?.name ?? 'Fight', depth: save.depth ?? 0, win: true }))
            noteFight(save, {
              win: true,
              depth: save.depth ?? 0,
              staggers: s.stats?.staggers ?? 0,
              boss: !!foes[kind]?.boss,
              roles: rolesOf(save.party, cast),
            })
            const beforeCoins = save.coins ?? 0
            const beforeShards = save.shards ?? 0
            const unlocked = noteMastery(save, { win: true, depth: save.depth ?? 0, staggers: s.stats?.staggers ?? 0, boss: !!foes[kind]?.boss, ids: save.party })
            if (unlocked.length) masteryBanner = masteryToast(unlocked)
            const levels = Object.fromEntries(save.party.map((id) => [id, S.levelIn(save, id)]))
            if (foes[kind]?.boss) {
              const noted = noteBossClear(save, kind, { grade: tacticalGrade(s, { boss: true }).grade, time: s.time, depth: save.depth ?? 0 })
              save.bossBests = noted.bossBests
              save.bossClears = noted.bossClears
            }
            const won = S.spoils(save, kind, s.team)
            if (won.loot) {
              const locked = lockHuntDrop(save, won.loot)
              save.loot = locked.save.loot
              won.loot = locked.item
            }
            const filtered = applyAutoSalvage(save, won.loot, settings.autoSalvage)
            won.loot = filtered.kept
            won.salvaged = filtered.summary
            noteSession({
              win: true,
              coins: Math.max(0, (save.coins ?? 0) - beforeCoins),
              shards: Math.max(0, (save.shards ?? 0) - beforeShards),
              rune: !!won.rune,
              mythic: won.loot?.rarity === 'mythic',
              dps: save.runs?.[0]?.dps ?? 0,
              masteries: unlocked.length,
            })
            back('won')
            await tally(won, levels)
          },
        }
        fightOn(config)
      }
      start()
    }).then(async (r) => {
      while (tallying) await wait(60)
      if (r === 'lost') await fallen()
      keep()
      return r
    })
  }
  function adviceFor(kind) {
    const w = foes[kind].phases[0].ward ?? foes[kind].ward
    if (save.party.length === 1) return 'Three jobs, one at a time. Strike to hurt it, Wall when a blow is coming, Hands to mend. Idle jobs charge faster.'
    if (foes[kind].armor) return 'Hard all over until it staggers. Build the chain with Ravagers and hold it with a Commando, or Break it.'
    if (!w) return 'Nothing strange about it. Build the chain, stagger it, then hit hard.'
    return (w.magic ?? 1) > (w.physical ?? 1) ? 'Steel slides off it. Lean on Ravagers.' : 'Sparks do nothing to it. Lean on Commandos.'
  }
  let tallying = false
  async function tally(won, was) {
    play('victory')
    tallying = true
    busy++
    const rows = won.gains
      .map((g) => `<div class="gain ${g.to > g.from ? 'rose' : ''}"><canvas data-who="${g.id}" width="16" height="16"></canvas><b>${names[g.id]}</b><em>+${g.after - g.before} XP</em><span>${g.to > g.from ? `Lv ${g.from} → ${g.to}` : 'Lv ' + g.to}</span></div>`)
      .join('')
    const vow = save.party.filter((id) => S.openVows(save, id) && [3, 6, 9].some((n) => was[id] < n && S.levelIn(save, id) >= n))
    sheet.hidden = false
    sheet.className = 'sheet tally'
    sheet.innerHTML = `<div class="panel">${masteryBanner}<h2>${won.gains.some((g) => g.to > g.from) ? 'Level up!' : 'Victory'}</h2>${levelUpStripHtml(won.gains, (id) => names[id], (id) => save.ascend?.[id] ?? 0)}${rows}
      <p class="coins">+${won.coins} coins${won.drop ? ' · ' + nameOf(won.drop) : ''}${won.rune ? ` · ${won.rune}` : ''}${won.salvaged ? ` · ${won.salvaged.text}` : ''}</p>
      ${won.gains.some((g) => g.fought === false) ? `<p class="fine">Bench XP · ${won.gains.filter((g) => g.fought === false).map((g) => `${names[g.id]} +${g.after - g.before}`).join(' · ')}</p>` : ''}
      ${lootCardHtml(save, won.loot, S.fighter, (id) => names[id])}
      ${breakdownHtml(save.runs?.[0])}
      ${vow.length ? `<p class="vowed">${vow.map((id) => names[id]).join(' and ')} can choose a vow. Open the menu.</p>` : ''}
      <button class="done">Continue</button></div>`
    faces(sheet)
    play(won.gains.some((g) => g.to > g.from) ? 'great' : 'coin')
    const b = sheet.querySelector('.done')
    b.focus({ preventScroll: true })
    sheet.onclick = (ev) => {
      const equip = ev.target.closest('[data-do="victoryequip"]')
      const lock = ev.target.closest('[data-do="victorylock"]')
      const salvage = ev.target.closest('[data-do="victorysalvage"]')
      if (equip) {
        const item = save.loot.find((piece) => piece.id === equip.dataset.item)
        if (item && equip.dataset.who) S.wearLoot(save, equip.dataset.who, item.slot, item.id)
        won.loot = save.loot.find((piece) => piece.id === equip.dataset.item) ?? won.loot
      } else if (lock) {
        S.lockLoot(save, lock.dataset.item)
        won.loot = save.loot.find((item) => item.id === lock.dataset.item) ?? won.loot
      } else if (salvage && S.salvageLoot(save, salvage.dataset.item)) {
        won.loot = null
        won.salvaged = { text: 'Salvaged' }
        const coins = sheet.querySelector('.coins')
        if (coins && !coins.textContent.includes('Salvaged')) coins.textContent += ' · Salvaged'
      } else return
      const card = sheet.querySelector('.loot-card')
      if (card) card.outerHTML = lootCardHtml(save, won.loot, S.fighter, (id) => names[id])
      else if (won.loot) sheet.querySelector('.coins')?.insertAdjacentHTML('afterend', lootCardHtml(save, won.loot, S.fighter, (id) => names[id]))
    }
    await new Promise((done) => (b.onclick = done))
    play('ui')
    sheet.hidden = true
    hud()
    busy--
    tallying = false
  }
  async function fallen() {
    busy++
    await dark(true, 700)
    const lamp = save.lamp ?? { map: 'shore', at: maps.shore.spots.start.slice(0, 2) }
    sheet.hidden = false
    sheet.className = 'sheet tally'
    sheet.innerHTML = `<div class="panel"><h2>Defeat</h2>${breakdownHtml(save.runs?.[0])}<button class="done">Continue</button></div>`
    await new Promise((done) => (sheet.querySelector('.done').onclick = done))
    sheet.hidden = true
    S.rest(save)
    go(lamp.map, lamp.at, 'down')
    await wait(300)
    await dark(false, 700)
    busy--
    await say('none', [save.lamp ? 'Somebody has sat you down by the last lamp you lit. Everything you found is still in your pockets.' : 'You wake up on salt. Again.'])
  }
  // --- Touching things
  async function touch(t) {
    if (t.type === 'npc') {
      if (!t.animal) t.face = { up: 'down', down: 'up', left: 'right', right: 'left' }[save.face]
      return act(talk[t.id])
    }
    if (t.type === 'sign') return say('none', [t.text])
    if (t.type === 'lamp') {
      S.rest(save)
      save.lamp = { map: room.id, at: [...save.at] }
      play('save')
      burst(t.x, t.y, '#ffcf65', 20, 34, { rise: 20, life: 0.9 })
      if (!f()['met-lamp']) {
        f()['met-lamp'] = true
        await say('none', ['A lamp. Resting here heals everyone, fills Grace and saves. If you fall, you wake at the last one you lit. Whatever you fought nearby will be back too.'])
      } else toast('Rested. Saved.')
      room = refreshFoes(room)
      hud()
      keep()
      return
    }
    if (t.type === 'chest') {
      if (f()[t.id]) return
      f()[t.id] = true
      play('open')
      burst(t.x, t.y, '#ffcf65', 12, 20, { rise: 12 })
      await wait(320)
      await got(t.item, t.n)
      return keep()
    }
    if (t.type === 'pot') {
      if (t.id === 'keypot') return act(scenes.keypot)
      const done = t.id + '-done'
      if (f()[done]) return toast('Empty.')
      if (t.foe) {
        await say('none', ['It is warm. Pots are not usually warm.'])
        if ((await battle(t.foe)) !== 'won') return
        t.gone = true
      }
      f()[done] = true
      if (t.item) await got(t.item)
      else if (t.coins) {
        save.coins += t.coins
        play('coin')
        burst(t.x, t.y, '#ffcf65', 10, 16, { rise: 14 })
        toast(`${t.coins} coins.`)
      } else toast('Dust, and a button.')
      hud()
      return keep()
    }
    if (t.type === 'herb') {
      f()[t.id] = true
      play('item')
      burst(t.x, t.y, '#7fd0a0', 10, 16)
      S.give(save, 'samphire')
      await say('none', [`Salt samphire. That makes ${save.bag.samphire}.`])
      return keep()
    }
    if (t.type === 'ember') {
      f()[t.id] = true
      return got(t.item).then(keep)
    }
    if (t.type === 'silt') {
      f()['got-ring'] = true
      await got('ring')
      if (!f()['heard-wenna']) await say('io', ['Somebody will be missing this. Somebody who says they aren’t.'])
      return keep()
    }
    if (t.type === 'lever') {
      const wall = t.wall
      if (wall && f()[t.flag]) return toast('It is already open.')
      f()[t.flag] = !f()[t.flag]
      play('lever')
      jolt = now + 0.5
      busy++
      await wait(500)
      if (!wall) {
        await dark(true, 220)
        play('splash')
      }
      baked = bake(room)
      if (!wall) await dark(false, 420)
      busy--
      toast(wall ? 'Somewhere, bars go up. A short way back.' : f().drained ? 'The water goes down.' : 'The water comes back up.')
      return keep()
    }
    if (t.type === 'echo') return save.party.includes('io') ? toast('It hums. Try Listen.') : say('none', ['A stone with a groove worn in it, as if by ears.'])
    if (t.type === 'shrine') return act(scenes.shrine)
    if (t.type === 'hermit') return act(scenes['see-hermit'])
    if (t.type === 'foe') return clash(t, true)
    if (t.type === 'sprout') return say('none', [f().shrine ? 'Dry, but not dead. Try Tend.' : 'A sprout with nothing to say for itself. The wall above it has old holds in it.'])
    if (t.type === 'gate') return say('none', [t.look === 'great' ? 'The great gate. It opens at the bell.' : t.plates ? 'Bars. There are plates in the floor nearby, worn by something heavy.' : 'Bars. They open from the other side.'])
    if (t.type === 'block') return toast('Walk into it to push. Bear drags it back.')
    if (t.type === 'decor' || t.type === 'spot2') {
      const words = { boat: 'Dov’s boat. More patch than boat.', bed: 'Made, very neatly, by someone who had time.', altar: 'A spoon, polished from ringing.', shelf: 'Things kept in case.', oven: 'Warm. Something is always nearly ready.', bell: 'The bell. It has a small dent on the inside, about claw height.', helmet: 'Not for sale. It has a name in it.', bags: 'Two bags, packed. The straps have dust on them.', plates: 'Two plates, laid.', candles: 'One for everybody who went up. There are not many.' }
      const well = f().bell ? 'Water, right to the top. It tastes of nothing at all. It’s wonderful.' : 'Dry, and white around the edge.'
      return say('none', [t.type === 'spot2' || t.kind === 'well' ? well : words[t.kind]])
    }
  }
  const refreshFoes = (old) => {
    for (const t of old.things) if (t.type === 'foe') Object.assign(t, { x: t.home[0], y: t.home[1], alert: 0 })
    return old
  }
  async function clash(t, edge = false) {
    if (busy) return
    const held = t.held > now
    const r = t.once ? (await act(scenes[t.once]), f()[t.once] ? 'won' : 'left') : await battle(t.kind, { edge: edge || held })
    if (r === 'won' && !t.once) save.beaten[t.uid] = true
    else [t.x, t.y] = t.home
    t.alert = 0
    actors.delete(t)
    keep()
  }
  async function cast(name) {
    const p = powers[name]
    if (busy || moving || !p || !save.party.includes(p.who) || (name === 'tend' && !f().shrine)) return
    if (save.grace < p.cost) return play('no'), toast('Not enough Grace. It comes back as you walk.')
    const before = [...save.at]
    const did = power(room, name)
    if (!did || did.stuck) {
      play('no')
      const why = { bear: did?.stuck ? 'No room behind you to step back.' : 'Face a stone to drag it.', listen: 'Face someone to listen.', still: 'Face a spout or a creature, up to three steps away.', tend: 'Face a dry sprout.' }
      return toast(why[name])
    }
    save.grace -= p.cost
    hud()
    const t = did.thing
    burst(t.x, t.y, p.color, 16, 22)
    if (name === 'bear') {
      play('push')
      slide(t, [before[0] * T + dirs[save.face][0] * T, before[1] * T + dirs[save.face][1] * T], 0.24)
      moving = { from: before.map((n) => n * T), to: save.at.map((n) => n * T), start: now, time: 0.24 }
      mark()
      opened(did.opened)
    } else if (name === 'still') {
      play('freeze')
      if (did.held) t.held = now + 7
      if (did.thawed) setTimeout(() => alive && play('splash'), 260)
    } else if (name === 'tend') {
      play('grow')
      busy++
      for (let i = 0; i < 4; i++) {
        burst(t.x, t.y - i, '#9be88a', 10, 16)
        await wait(150)
      }
      baked = bake(room)
      busy--
      keep()
    } else if (name === 'listen') {
      play('listen')
      await act(listen[t.id])
    }
  }
  function opened(list) {
    if (!list?.length) return
    play('open')
    jolt = now + 0.35
    toast('Something opens.')
    baked = bake(room)
    keep()
  }
  const mark = () => {
    trail.push({ at: [...save.at], face: save.face })
    if (trail.length > 8) trail.shift()
  }
  // --- Walking
  async function walk(face) {
    const from = save.at.map((n) => n * T)
    if (!trail.length) trail.push({ at: [...save.at], face: save.face })
    const r = step(room, face)
    const time = held.run ? RUN_TIME : STEP_TIME
    if (r.kind === 'warp') {
      if (r.to === 'end') return f().stair && onClimb ? onClimb(save) : finale()
      busy++
      if (r.thing?.door) play('door')
      await dark(true, 200)
      const [x, y, d] = maps[r.to].spots[r.spot]
      go(r.to, [x, y], d)
      await wait(60)
      dark(false, 260)
      busy--
      banner()
      if (r.to === 'road' && f().io && !f()['tip-foe']) {
        f()['tip-foe'] = true
        say('none', ['Creatures on the road can be seen before they see you. Walk into one from behind, or talk to it first, and the party starts with full ATB.'])
      }
      return
    }
    if (r.kind === 'locked') {
      play('no')
      return say('none', ['Locked. The keyhole is full of salt.'])
    }
    if (r.kind === 'foe') return clash(r.thing, r.thing.face === face || r.thing.held > now)
    if (r.kind === 'bump') {
      if (now - lead > 0.35) play('bump'), (lead = now)
      return
    }
    walkFrame++
    moving = { from, to: save.at.map((n) => n * T), start: now, time: r.kind === 'push' ? 0.26 : r.kind === 'ledge' ? 0.3 : time, hop: r.kind === 'ledge' ? 14 : r.hop ? 7 : 0 }
    if (r.kind === 'ledge' || r.hop) play('hop', 0.02)
    if (r.kind === 'push') {
      play('push')
      const t = r.thing
      slide(t, [save.at[0] * T, save.at[1] * T], r.fell ? 0.4 : 0.26)
      if (r.sank) {
        play('splash')
        burst(t.x, t.y, '#a9dcd8', 18, 24, { rise: 10 })
        baked = bake(room)
      } else if (r.fell) setTimeout(() => alive && (play('break'), (jolt = now + 0.2), burst(t.x, t.y, '#b9b2c0', 12, 20)), 330)
      f()['pushed'] = true
    }
    mark()
    opened(r.opened)
    if (++grace % 6 === 0 && save.grace < S.graceMax(save)) save.grace++, hud()
    const t = thingsAt(room, ...save.at).find((q) => q.type === 'trigger')
    if (t) {
      moving = null
      held.length = 0
      return act(scenes[t.id])
    }
  }
  // Creatures wander until they notice someone. Then they come over.
  let roamAt = 0
  function roam() {
    if (now < roamAt) return
    roamAt = now + 0.32
    const [hx, hy] = save.at
    for (const t of room.things) {
      if (!present(room, t) || actors.has(t)) continue
      const isFoe = t.type === 'foe'
      if (!isFoe && !t.wander) continue
      if (t.still || t.held > now) continue
      const dx = hx - t.x,
        dy = hy - t.y,
        far = Math.abs(dx) + Math.abs(dy)
      if (isFoe && far === 1 && invincible < now && t.alert && !busy && !moving) {
        clash(t)
        return
      }
      const sees = isFoe && far <= 4 && invincible < now
      if (sees && !t.alert) {
        t.alert = now
        play('spot')
        continue
      }
      if (!sees && far > 7) t.alert = 0
      let face
      if (t.alert && now - t.alert > 0.5) face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'
      else if (!t.alert && Math.random() < 0.3) face = Object.keys(dirs)[Math.floor(Math.random() * 4)]
      if (!face) continue
      t.face = face
      const [u, v] = [t.x + dirs[face][0], t.y + dirs[face][1]]
      if ((u === hx && v === hy) || !free(room, u, v, [t.x, t.y]) || room.things.some((q) => q.type === 'spout' && q.x === u && q.y === v)) continue
      if ('ols'.includes(tile(room, u, v)) || Math.abs(u - t.home[0]) + Math.abs(v - t.home[1]) > (isFoe ? 6 : 2)) continue
      if (thingsAt(room, u, v).some((q) => q.type === 'trigger' || q.type === 'warp')) continue
      const was = [t.x * T, t.y * T]
      t.x = u
      t.y = v
      slide(t, was, 0.3)
    }
  }
  // --- Panels
  async function panel(make, tab, who = null) {
    if (!alive) return
    busy++
    play('page')
    sheet.className = 'sheet'
    sheet.hidden = false
    await new Promise((done) =>
      make(sheet, {
        save, names, goal: goal(f()), errands: errands(f()), tab, who, faces,
        close: () => done(),
        options: () => {
          sheet.hidden = true
          stop()
          options(() => resume())
        },
        title: () => {
          keep()
          leave()
          onTitle()
        },
        restart: () => {
          const { at: a, face: d } = room.entry
          go(room.id, a, d)
          done()
        },
        changed: () => {
          hud()
          keep()
        },
        farmBoss: (stop) => {
          done()
          host.farmBoss?.(stop)
        },
      }),
    )
    sheet.hidden = true
    sheet.replaceChildren()
    play('page')
    hud()
    keep()
    busy--
  }
  function faces(el) {
    el.querySelectorAll('canvas[data-who]').forEach((k) => {
      const p = k.getContext('2d')
      p.imageSmoothingEnabled = false
      p.drawImage(figure(k.dataset.who, 'down', 0), 0, 0, 16, 16, 0, 0, k.width, k.height)
    })
  }
  async function finale() {
    busy++
    f().finished = true
    save.at = [19, 4]
    room.entry = { at: [19, 4], face: 'down' }
    keep()
    play('bell')
    await dark(true, 1400)
    const mins = Math.max(1, Math.round(save.time / 60))
    const done = errands(f()).filter((e) => e[1]).length
    sheet.hidden = false
    sheet.className = 'sheet finale'
    sheet.innerHTML = `<img src="${art('cast-dark')}" alt="Seven people below a mountain"><div class="panel"><h2>The stair is open</h2>
      <p>Behind you, a town is arguing about who goes first. Ahead there are seven terraces, and four people you have not met.</p>
      <dl><dt>Time</dt><dd>${mins} min</dd><dt>Level</dt><dd>${S.levelIn(save, 'ash')}</dd><dt>Embers</dt><dd>${S.found(save).length} of ${Object.keys(embers).length}</dd><dt>Errands</dt><dd>${done} of 4</dd></dl>
      <p class="fine">This is the end of the first area. Thank you for playing.</p>
      <div class="ends"><button class="done" data-go="climb">Climb the stair</button><button data-go="back">Back to Saltfoot</button><button data-go="title">Title</button></div></div>`
    veil.classList.remove('on')
    hum('opening')
    sheet.querySelector('.done').focus({ preventScroll: true })
    const pick = await new Promise((done) => (sheet.onclick = (ev) => ev.target.closest('[data-go]') && done(ev.target.closest('[data-go]').dataset.go)))
    sheet.onclick = null
    sheet.hidden = true
    if (pick === 'title') {
      leave()
      return onTitle()
    }
    if (pick === 'climb' && onClimb) {
      leave()
      return onClimb(save)
    }
    go('town', [19, 5], 'down')
    busy--
  }
  // --- Keys, taps and pads
  const keyFace = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right' }
  // Moves the highlight to the nearest button in a direction.
  function point(face) {
    const area = !sheet.hidden ? sheet : box
    const all = [...area.querySelectorAll('button:enabled, input, select')].filter((e) => e.offsetParent)
    if (!all.length) return
    const from = all.includes(document.activeElement) ? document.activeElement.getBoundingClientRect() : null
    if (!from) return all[0].focus({ preventScroll: false })
    const mid = (r) => [r.left + r.width / 2, r.top + r.height / 2]
    const [x, y] = mid(from),
      [dx, dy] = dirs[face]
    let best = null,
      score = Infinity
    for (const el of all) {
      if (el === document.activeElement) continue
      const r = el.getBoundingClientRect()
      // Edges, not centres, so wide rows are still neighbours.
      const gap = dx ? (dx > 0 ? r.left - from.right : from.left - r.right) : dy > 0 ? r.top - from.bottom : from.top - r.bottom
      if (gap < -4) continue
      const [u, v] = mid(r)
      const side = dx ? Math.max(0, r.top - from.bottom, from.top - r.bottom) * 6 + Math.abs(v - y) : Math.max(0, r.left - from.right, from.left - r.right) * 6 + Math.abs(u - x) * 0.4
      const s = Math.max(0, gap) + side
      if (s < score) (score = s), (best = el)
    }
    if (best) best.focus(), play('ui')
    // Nowhere left to go, but perhaps more to read.
    else if (dy) sheet.querySelector('.body')?.scrollBy({ top: dy * 60 })
  }
  function confirm() {
    if (screen.hidden) return
    if (!sheet.hidden || box.querySelector('.answers').children.length) {
      const el = document.activeElement
      if (el?.tagName === 'BUTTON' && screen.contains(el)) return el.click()
      return point('down')
    }
    if (advance) return advance()
    if (busy || moving) return
    const t = facing(room)
    if (t) touch(t)
  }
  function cancel() {
    if (screen.hidden) return
    const close = sheet.querySelector('[data-close]')
    if (!sheet.hidden) return close?.click()
    if (advance) return advance()
    if (!busy) panel(menu)
  }
  function press(face, on) {
    held = Object.assign(held.filter((k) => k !== face), { run: held.run })
    if (on) held.push(face)
    if (on) buffer = { face, at: now }
  }
  const down = (ev) => {
    if (screen.hidden || !screen.classList.contains('world') || ev.metaKey || ev.ctrlKey || ev.altKey) return
    if (ev.target.matches?.('input, textarea, select') || ev.target.closest?.('input, textarea, select')) {
      if (ev.key === 'Escape') {
        ev.preventDefault()
        cancel()
      }
      return
    }
    const face = keyFace[ev.code]
    if (ev.key === 'Shift') return void (held.run = true)
    if (ev.key === 'Tab') return
    if (face) {
      if (ev.target.matches?.('input, select') && ['left', 'right'].includes(face)) return
      ev.preventDefault()
      if (!sheet.hidden || box.querySelector('.answers').children.length) return point(face)
      if (!ev.repeat) press(face, true)
      return
    }
    if (ev.repeat && ev.key !== 'x') return ev.preventDefault()
    if (ev.key === '?' && !ev.target.matches?.('input, textarea, select')) {
      ev.preventDefault()
      panel(menu, 'guide')
      return
    }
    if (['Enter', ' ', 'z', 'Z', 'e', 'E'].includes(ev.key)) {
      ev.preventDefault()
      confirm()
    } else if (['Escape', 'x', 'X', 'c', 'C'].includes(ev.key)) {
      ev.preventDefault()
      cancel()
    } else if (/^[1-4]$/.test(ev.key) && !busy) cast(screen.querySelectorAll('.powers button')[ev.key - 1]?.dataset.power)
    else if (ev.key === 'm' || ev.key === 'M') document.getElementById('music').click()
  }
  const up = (ev) => {
    if (ev.key === 'Shift') held.run = false
    if (keyFace[ev.code]) press(keyFace[ev.code], false)
  }
  const drop = () => (held = Object.assign([], { run: false }))
  const onJump = (ev) => {
    const id = ev.detail
    if (!alive) return
    if (id === 'settings') {
      options(() => resume())
      return
    }
    if (id === 'map' || id === 'saltfoot') {
      if (id === 'map' && save.flags?.stair && onClimb) onClimb(save)
      return
    }
    const tab = id === 'party' || id?.startsWith('build:') ? 'sheet' : id === 'deck' ? 'formations' : id === 'dummy' ? 'sheet' : id === 'bestiary' ? 'codex' : id
    if (!['forge', 'sheet', 'formations', 'codex', 'relics', 'bounties'].includes(tab)) return
    if (!sheet.hidden) sheet.querySelector(`[data-tab="${tab}"]`)?.click()
    else if (!busy) panel(menu, tab)
  }
  addEventListener('shiftline-jump', onJump)
  addEventListener('keydown', down)
  addEventListener('keyup', up)
  addEventListener('blur', drop)
  addEventListener('resize', resize)
  screen.onclick = (ev) => {
    const mute = ev.target.closest('[data-mute]')
    if (mute) {
      unlockAudio()
      toggleMute()
      mute.textContent = `${settings.mute ? 'Unmute' : 'Mute'} · ${settings.sound}`
      return
    }
    const p = ev.target.closest('[data-power]')
    if (p) return cast(p.dataset.power), p.blur()
    if (ev.target.closest('.open')) return ev.target.closest('.open').blur(), !busy && panel(menu)
    const partyBuild = ev.target.closest('[data-party-build]')
    if (partyBuild && !busy) return panel(menu, 'sheet', partyBuild.dataset.partyBuild)
    if (ev.target.closest('[data-campaign-progress]') && !busy) return panel(menu, 'mastery')
    const station = ev.target.closest('[data-station]')
    if (station && !busy) {
      const target = stationTarget(station.dataset.station, save)
      if (target?.kind === 'menu') return panel(menu, target.tab)
      if (target?.kind === 'climb' && onClimb) return onClimb(save)
      if (target?.kind === 'warp') go(target.map, target.at, target.face)
      return
    }
    if (ev.target.closest('.box') && !ev.target.closest('.answers')) return advance?.()
    if (ev.target === canvas && advance) return advance()
    if (ev.target === canvas) return toward(ev)
  }
  // Clicking the ground walks there, by the shortest way.
  let path = []
  function toward(ev) {
    if (busy) return
    const gx = Math.floor((ev.offsetX / unit + cam[0]) / T),
      gy = Math.floor((ev.offsetY / unit + cam[1]) / T)
    const start = save.at.join()
    const from = new Map([[start, null]]),
      queue = [save.at]
    const goalAt = gx + ',' + gy
    let end = null
    while (queue.length && from.size < 3000) {
      const [x, y] = queue.shift()
      if (x + ',' + y === goalAt) {
        end = goalAt
        break
      }
      for (const [face, [dx, dy]] of Object.entries(dirs)) {
        const [u, v] = [x + dx, y + dy],
          k = u + ',' + v
        if (from.has(k)) continue
        if (k === goalAt || free(room, u, v, [x, y])) from.set(k, [x + ',' + y, face]), queue.push([u, v])
      }
    }
    path = []
    for (let k = end; k && from.get(k); k = from.get(k)[0]) path.unshift(from.get(k)[1])
    path.touch = !!end
  }
  for (const el of screen.querySelectorAll('.pad [data-dir]')) {
    el.onpointerdown = (ev) => (ev.preventDefault(), press(el.dataset.dir, true))
    for (const k of ['onpointerup', 'onpointerleave', 'onpointercancel']) el[k] = () => press(el.dataset.dir, false)
  }
  $('.pad [data-act]').onpointerdown = (ev) => (ev.preventDefault(), confirm())
  // A gamepad, read once a frame. In a fight it drives the same buttons the mouse does.
  let padWas = []
  let padFace = null
  function gamepad() {
    const p = navigator.getGamepads?.().find(Boolean)
    if (!p) return
    const b = p.buttons.map((x) => x.pressed)
    const hit = (i) => b[i] && !padWas[i]
    const [ax = 0, ay = 0] = p.axes
    const face = b[12] || ay < -0.5 ? 'up' : b[13] || ay > 0.5 ? 'down' : b[14] || ax < -0.5 ? 'left' : b[15] || ax > 0.5 ? 'right' : null
    if (screen.hidden) {
      const key = (code, k = code) => document.dispatchEvent(new KeyboardEvent('keydown', { code, key: k, bubbles: true }))
      if (hit(0)) key('Space', ' ')
      if (hit(1)) key('KeyQ', 'q')
      if (hit(2)) key('KeyG', 'g')
      if (hit(3)) key('KeyE', 'e')
      if (hit(6)) key('KeyF', 'f')
      if (hit(7)) document.querySelector('#embers button:enabled')?.click()
      const deck = [...document.querySelectorAll('#deck .formation')],
        on = deck.findIndex((e) => e.getAttribute('aria-pressed') === 'true')
      const move = (hit(5) || (face === 'right' && padFace !== face) ? 1 : 0) - (hit(4) || (face === 'left' && padFace !== face) ? 1 : 0) + (face === 'down' && padFace !== face ? 2 : 0) - (face === 'up' && padFace !== face ? 2 : 0)
      if (move && deck.length) deck[(on + move + deck.length * 2) % deck.length].click()
    } else if (screen.classList.contains('world')) {
      if (face !== padFace) {
        if (!sheet.hidden || box.querySelector('.answers').children.length) face && point(face)
        else {
          if (padFace) press(padFace, false)
          if (face) press(face, true)
        }
      }
      held.run = b[2] || b[5] || held.run
      if (padWas[2] && !b[2]) held.run = false
      if (hit(0)) confirm()
      if (hit(1) || hit(9)) cancel()
      if (hit(3)) cast(nextPower())
    }
    padFace = face
    padWas = b
  }
  // One button for all four: pick whichever fits what is in front.
  function nextPower() {
    for (let i = 1; i <= 3; i++) {
      const [dx, dy] = dirs[save.face]
      const t = thingsAt(room, save.at[0] + dx * i, save.at[1] + dy * i)[0]
      if (!t) continue
      if (t.type === 'spout' || t.type === 'foe') return 'still'
      if (i === 1) return { block: 'bear', npc: 'listen', echo: 'listen', sprout: 'tend' }[t.type] ?? 'listen'
    }
    return 'listen'
  }
  // --- The clock
  let slow = 0
  function frame(ms) {
    if (!alive) return
    requestAnimationFrame(frame)
    const dt = Math.min(0.1, (ms - last) / 1000)
    last = ms
    gamepad()
    if (screen.hidden || paused) return
    now += dt
    save.time += dt
    slow += dt
    if (slow > 2.5) {
      slow = 0
      if (save.grace < S.graceMax(save)) save.grace++, hud()
    }
    for (const [t, a] of actors) {
      const k = Math.min(1, (now - a.start) / a.time)
      a.x = a.from[0] + (t.x * T - a.from[0]) * k
      a.y = a.from[1] + (t.y * T - a.from[1]) * k
      if (k === 1) actors.delete(t)
    }
    if (moving && now - moving.start >= moving.time) moving = null
    if (!moving && !busy) {
      let face = held.at(-1)
      // A quick tap still counts, even if the key is already up.
      if (!face && buffer && now - buffer.at < 0.12) face = buffer.face
      buffer = null
      if (face) path = []
      if (!face && path.length) {
        face = path.shift()
        if (!path.length) {
          const [dx, dy] = dirs[face]
          const t = thingsAt(room, save.at[0] + dx, save.at[1] + dy).find((q) => q.solid && q.type !== 'block')
          if (t) {
            save.face = face
            touch(t)
            face = null
          }
        }
      }
      if (face) walk(face)
      else hint()
      roam()
    }
    follow(still.matches ? 1 : 0.16)
    fx = fx.filter((e) => now - e.start < e.life)
    draw()
  }
  function hint() {
    const el = $('.hint')
    if (!el) return
    const t = facing(room)
    const verbs = { npc: 'Talk', sign: 'Read', chest: 'Open', pot: 'Search', lamp: 'Rest', lever: 'Pull', herb: 'Pick', ember: 'Take', silt: 'Dig', shrine: 'Touch', sprout: 'Look', gate: 'Look', decor: 'Look', echo: 'Touch', spot2: 'Look', hermit: 'Look', foe: 'Surprise' }
    let text = t && verbs[t.type]
    if (t?.type === 'chest' && f()[t.id]) text = null
    if (text && t.id === idleTalk) return
    idleTalk = text ? t.id : null
    el.hidden = !text
    if (text) el.innerHTML = `<kbd>Space</kbd> ${text}`
  }
  let paused = false
  function stop() {
    paused = true
  }
  // Settings take the screen over completely, so the world is set out again afterwards.
  function resume() {
    leave()
    journey({ ...host, kept: { room, trail } })
  }
  function leave() {
    alive = false
    removeEventListener('shiftline-jump', onJump)
    removeEventListener('keydown', down)
    removeEventListener('keyup', up)
    removeEventListener('blur', drop)
    removeEventListener('resize', resize)
  }
  drop()
  resize()
  if (kept) {
    room = kept.room
    trail.push(...kept.trail)
    baked = bake(room)
    follow(1)
    hum(room.map.song)
    hud()
  } else go(save.map, save.at, save.face)
  if (host.openTab) setTimeout(() => panel(menu, host.openTab), 0)
  last = performance.now()
  requestAnimationFrame(frame)
  if (!f().arrived) {
    f().arrived = true
    veil.classList.add('on')
    setTimeout(async () => {
      dark(false, 1600)
      await wait(900)
      await act(scenes.arrive)
      banner()
      toast('Arrows or WASD to walk. Space to talk. Shift to hurry.')
    }, 50)
  } else if (!kept) banner()
  // For checks: what is going on, without looking at pixels.
  const self = {
    get state() {
      return { map: room.id, at: [...save.at], face: save.face, busy, talking: !box.hidden, menu: !sheet.hidden, moving: !!moving, save, room }
    },
    cast,
    go,
    leave,
    unit: () => unit,
  }
  window.shiftlineWorld = self
  return self
}

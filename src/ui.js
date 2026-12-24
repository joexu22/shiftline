import { party, roles, deck, rules, statuses } from './content.js'
import { notableLog, pushLog } from './roster.js'
import { fighterBadges } from './identity.js'
import {
  createBattle,
  validDeck,
  shift,
  fireSurge,
  partyLean,
  surgeReady,
  step,
  commit,
  targets,
  castTime,
  sentryOption,
  sentry,
  focus,
  leader,
  breaker,
  breakChain,
  kindle,
  canKindle,
  chorus,
  chorusReady,
  wardOf,
  STEP,
} from './combat.js'
import { beats, closing, setupBeat, beatStatus, coach } from './intro.js'
import { soundtrack } from './music.js'
import { arena, portrait, enemyX } from './arena.js'
import { hear, play as sound, unlockAudio } from './sfx.js'
import { settings, keep, toggleMute, motionReduced } from './settings.js'
import { burstLogLine, burstReadout, emptyBurst, noteBurst } from './burst.js'
import { typingInField } from './hotkeys.js'
import { dangerCounterHint } from './counterhint.js'
import { inspectHtml } from './codex.js'
import { guideHtml } from './guide.js'
import { advanceBattleClock, assistIndex, nextSpeed, validSpeed } from './farm.js'
import { letter } from './letters.js'
import { embers } from './world/data.js'
import { deckSaveKey } from './playtest.js'
const $ = (id) => document.getElementById(id)
export const music = soundtrack($('music'))
const dialog = document.querySelector('dialog')
const color = (r) => roles[r].color
const tag = (r) =>
  `<span class="role role-pill" title="${roles[r].name}" style="color:${color(r)};border-color:${color(r)}">${r}</span>`
const timer = (n) =>
  [Math.floor(n / 60), Math.floor(n % 60)].map((v) => String(v).padStart(2, '0')).join(':')
const count = (n, noun) => n + ' ' + noun + (n === 1 ? '' : 's')
const num = (n) => n.toLocaleString('en-US')
const fill = (el, r) => {
  el.style.width = Math.max(0, Math.min(100, r * 100)) + '%'
}
const draw = arena($('arena'))
$('stage').style.setProperty('--enemy-x', enemyX + '%')
function badges(el, timers, side) {
  const entries = Object.entries(timers).filter(([, v]) => v > 0)
  const label = entries.map(([k, v]) => k + Math.ceil(v)).join(' ')
  if (el.dataset.label === label) return
  el.dataset.label = label
  el.innerHTML = entries
    .map(([k, v]) => {
      const { name, tip } = statuses[k]
      const good = side === 'party' || k === 'barrier'
      return `<span class="${good ? 'positive' : 'negative'}" tabindex="0" title="${tip}" aria-label="${name}. ${tip}">${good ? '↑' : '↓'} ${name} ${Math.ceil(v)}s</span>`
    })
    .join('')
}
function statusPanel() {
  const sections = [
    ['Party buffs', s.buffs],
    [s.enemy.name, { barrier: s.foe.barrier, ...s.foe.ailments }],
  ]
  const body = sections
    .map(([title, timers]) => {
      const active = Object.entries(timers).filter(([, v]) => v > 0)
      return (
        '<h3>' +
        title +
        '</h3>' +
        (active.length
          ? active
              .map(
                ([k, v]) =>
                  `<p><b>${statuses[k].name} · ${v.toFixed(1)}s</b> ${statuses[k].tip}</p>`,
              )
              .join('')
          : '<p>No active effects.</p>')
      )
    })
    .join('')
  const fighters = s.team
    .map(
      (p) =>
        `<p><b>${p.name}</b> ${tag(p.role)} ${roles[p.role].tip} ${p.jam ? 'Jam · ' + p.jam.toFixed(1) + 's. ' + statuses.jam.tip : ''}</p>`,
    )
    .join('')
  openPanel('Battle status', body + '<h3>Current roles</h3>' + fighters)
}
$('inspect').onclick = statusPanel

let formations = deck
try {
  const stored = JSON.parse(localStorage.getItem(deckSaveKey()))
  if (validDeck(stored)) formations = stored
} catch {}
let s,
  units = [],
  mode,
  // The app hands over one encounter at a time: how to build it, and what follows.
  cfg = null,
  chapter = 'gate',
  beat = 0,
  flags = { armedEarly: false, auto: false, earlyHit: false },
  lesson = null,
  speed = validSpeed(settings.speed),
  assistHold = 0,
  acc = 0,
  visual = 0,
  last = 0,
  seen = 0,
  notice = 0,
  warned = null,
  resume = false,
  freeze = 0,
  banner = 0
const still = { get matches() { return motionReduced() } }
const CAPSTONE = {
  'Shift strike': 'Shift Strike',
  'Full spend': 'Full-ATB',
  Counter: 'Counter Chain',
  Overflow: 'Overheal',
}
function mount(state) {
  $('team').replaceChildren()
  units = state.team.map((p, i) => {
    const el = document.createElement('div')
    el.className = 'unit'
    el.innerHTML = `<canvas width="36" height="36" class="face"></canvas>
    <div><div class="line"><strong>${p.name}${p.level ? ` <small>Lv ${p.level}</small>` : ''}</strong><span class="role"></span>${fighterBadges({ home: p.home, second: p.second, third: p.third, virtue: p.virtue, sin: p.sin, ascend: p.ascend }).html}<span class="status"></span><b></b></div>
    <div class="bar"><i></i></div><div class="atb" style="grid-template-columns:repeat(${p.slots},1fr)">${'<div class="bar"><i></i></div>'.repeat(p.slots)}</div></div>`
    $('team').append(el)
    portrait(el.querySelector('canvas'), i, p)
    return {
      el,
      role: el.querySelector('.role'),
      status: el.querySelector('.status'),
      hp: el.querySelector('b'),
      bars: el.querySelectorAll('i'),
    }
  })
  $('bossGauge').setAttribute('aria-valuemax', state.enemy.max)
  $('enemy').textContent = state.enemy.name
  $('deck').replaceChildren()
  state.deck.forEach((f, i) => {
    const el = document.createElement('button')
    el.className = 'formation'
    el.setAttribute('aria-label', i + 1 + ' ' + f.name + ' ' + f.roles.join(' '))
    el.title = f.roles.map((r, j) => state.team[j].name + ' · ' + roles[r].name).join(' / ')
    el.innerHTML = `<kbd>${i + 1}</kbd>${f.name}<div>${f.roles.map(tag).join('')}${state.schemaGauges ? '<small class="gauge"></small>' : ''}</div>`
    el.onclick = () => choose(i)
    $('deck').append(el)
  })
  units.forEach((u, i) => {
    u.el.classList.toggle('pick', state.favorOn)
    if (!state.favorOn) return
    u.el.tabIndex = 0
    u.el.setAttribute('role', 'button')
    u.el.onclick = () => choosePerson(i)
    u.el.onkeydown = (ev) => {
      if (ev.key === 'Enter') choosePerson(i)
    }
  })
  $('break').hidden = !state.breakOn
  $('embers').hidden = !state.embers?.length
  $('embers').innerHTML = (state.embers ?? [])
    .map((e, i) => {
      const m = embers[e.key]
      return `<button data-i="${i}" style="--fire:${m.color}" title="${m.tip} Carried by ${state.team[e.who].name}."><i></i>${m.act}<kbd>${emberKeys[i]}</kbd></button>`
    })
    .join('') + (state.embers?.length >= 3 ? '<button data-i="all" style="--fire:#fff2c4" title="After three embers are spent: sing them all at once."><i></i>Chorus<kbd>T</kbd></button>' : '')
  $('learned').innerHTML =
    (state.favorOn ? ' &nbsp; <kbd>F</kbd> Focus' : '') +
    (state.breakOn ? ' &nbsp; <kbd>E</kbd> Break' : '')
  const names = state.team.map((p) => p.name)
  $('arena').setAttribute(
    'aria-label',
    names.join(', ') + (names.length > 1 ? ' face ' : ' faces ') + state.enemy.name,
  )
}
// Embers sit along the bottom row of the keyboard.
const emberKeys = 'ZXCVBN'
$('embers').onclick = (ev) => {
  const el = ev.target.closest('button')
  if (el) light(el.dataset.i === 'all' ? 'all' : +el.dataset.i)
}
function light(i) {
  if (mode !== 'live') return
  if (i === 'all' ? chorus(s) : kindle(s, i)) {
    sound(i === 'all' ? 'chorus' : 'ember')
    render()
  }
}
function blankFlags() {
  flags = { armedEarly: false, auto: false, earlyHit: false }
}
function beginBeat(index) {
  chapter = 'gate'
  beat = index
  lesson = null
  blankFlags()
  $('pop').replaceChildren()
  freeze = banner = 0
  s = setupBeat(index)
  mode = 'ready'
  music(false, true)
  seen = visual = notice = acc = 0
  mount(s)
  draw(s, 0, [], true, cfg.scene)
  render()
}
export function openBattle(config) {
  cfg = config
  chapter = cfg.kind === 'gate' ? 'gate' : 'fight'
  lesson = null
  document.title = 'Shiftline · ' + cfg.title
  document.querySelector('main').hidden = false
  document.querySelector('main').classList.toggle('retro', !!cfg.retro)
  $('back').textContent = cfg.back
  $('edit').textContent = cfg.onEdit ? 'Party' : 'Edit deck'
  $('edit').hidden = !!cfg.fixedDeck
  if (chapter === 'gate') beginBeat(0)
  else reset()
  $('start').focus({ preventScroll: true })
  if (cfg.auto) play()
}
export function closeBattle() {
  mode = 'idle'
  if (dialog.open) {
    resume = false
    dialog.close()
  }
  document.querySelector('main').hidden = true
}
// One big word at a time, over the fight.
function pop(words) {
  $('pop').innerHTML = letter(words)
}
const make = () => (cfg.make ? cfg.make() : createBattle(formations))
function reset() {
  combatFeed = []
  burst = emptyBurst()
  $('pop').replaceChildren()
  freeze = banner = 0
  s = make()
  mode = 'ready'
  music(false, true)
  seen = visual = notice = acc = 0
  mount(s)
  draw(s, 0, [], true, cfg.scene)
  render()
}
function nextLesson() {
  if (lesson?.failed) return beginBeat(beat)
  if (lesson?.exam) return cfg.onWin(s)
  if (beat >= beats.length - 1) {
    lesson = { exam: true, title: closing.title, line: 'The gate is behind you. There are seven terraces above it, and Io is somewhere on the first.' }
    mode = 'lesson'
    render()
    return
  }
  beginBeat(beat + 1)
}
function hold(card) {
  mode = 'lesson'
  music(false)
  lesson = card
  render()
}
function choose(i) {
  if (mode === 'end' || mode === 'lesson') return
  if (chapter === 'gate' && mode !== 'live') return
  if (shift(s, i)) {
    assistHold = (s.time ?? 0) + 2
    render()
  }
}
function choosePerson(i) {
  if (mode !== 'live' && mode !== 'ready') return
  if (focus(s, i)) {
    sound('ui')
    render()
  }
}
function cycle() {
  if (!s.favorOn) return
  const next = s.focus === null ? 0 : s.focus + 1
  choosePerson(next < s.team.length ? next : s.focus)
}
function smash() {
  if (mode === 'live' && breakChain(s)) render()
}
function fire() {
  if (mode !== 'live' || s.recovery > 0) return
  if (chapter === 'gate' && beat === 0) {
    const p = s.team.find((q) => q.hp && !q.queued && !q.delay && q.atb >= 1 && q.atb < q.slots)
    if (p) flags.armedEarly = true
  }
  if (commit(s)) render()
}
function play() {
  if (chapter === 'gate' && mode === 'lesson') return nextLesson()
  if (mode === 'end') return s.result === 'victory' && cfg.onWin ? cfg.onWin(s) : reset()
  mode = mode === 'live' ? 'paused' : 'live'
  music(mode === 'live')
  render()
}
function hint() {
  const f = s.foe
  if (chapter === 'gate') {
    if (mode === 'paused') return 'Time stopped.'
    if (mode === 'lesson')
      return lesson?.exam
        ? 'Space opens the map.'
        : lesson?.failed
          ? lesson.line
          : beat < beats.length - 1
            ? beats[beat + 1].text
            : closing.text
    if (mode === 'ready') return 'Space starts this beat.'
    return coach(beat, s, flags)
  }
  if (mode === 'ready')
    return 'Shift roles in real time. Defeat ' + s.enemy.name + ' before the clock runs out.'
  if (mode === 'end')
    return s.result === 'victory'
      ? s.enemy.name + ' is down.'
      : s.result === 'timeout'
        ? 'Out of time. Attack during stagger to finish faster.'
        : 'Bring a Sentinel for marked attacks and a Medic to revive allies.'
  if (mode === 'paused') return 'Time stopped. Open the field guide with ? for tactics.'
  if (s.sentry !== null)
    return s.team[s.sentry].name + ' is shielding the party. Stay in formation until impact.'
  const road = s.road && !s.road.done ? s.road : null
  if (road?.sealed && !f.move.danger) return road.how
  if (f.move.danger && f.stagger && f.stagger < 2)
    return f.move.name + ' will resume. Get a Sentinel ready!'
  if (f.stagger && f.stagger < 2 && castTime(s) < 2)
    return 'Attack resumes soon. Shift to a Sentinel now!'
  if (f.move.danger && !f.stagger) {
    const opt = sentryOption(s)
    if (!opt) return 'No live Sentinel available. Heal up before impact!'
    if (opt.ready) return 'Tap Sentry or press G to intercept the blast!'
    return castTime(s) > rules.sentryWindow
      ? 'Sentry opens in the final 3 seconds. Prepare to block!'
      : 'Shift locked. Get ready to block!'
  }
  if (f.move.toll) return 'Collect takes one person outright. It cannot be blocked.'
  if (road?.kind === 'down' && s.team.some((p) => !p.hp))
    return 'Leave them. ' + Math.ceil(road.need - road.value) + ' seconds. No Medics yet.'
  if (s.team.some((p) => !p.hp)) return 'Ally down. A Medic can revive them.'
  if (s.team.some((p) => p.hp / p.max < 0.38)) return 'Low HP. Shift to Medics to recover.'
  const ward = wardOf(s)
  if (ward && !f.stagger && f.chain < 130 && s.time % 12 < 6)
    return (ward.magic ?? 1) > (ward.physical ?? 1) ? 'Steel barely marks it. Use sparks: Ravagers.' : 'Sparks barely touch it. Use steel: Commandos.'
  if (f.barrier) return 'Barrier halves damage. Bring in SAB to dispel it!'
  if (road?.kind === 'stay' && f.stagger)
    return 'Stay at the table. ' + Math.max(0, road.need - road.value).toFixed(1) + ' seconds.'
  if (s.enemy.mirror && !f.stagger)
    return 'Full volleys are parried. Press Q before the last slot fills.'
  if (s.enemy.armor && !f.stagger && s.time < 8)
    return 'Iron skin. Build the chain. It softens when it staggers.'
  if (s.breakOn && f.chain > 140 && f.stability < 1.2 && breaker(s))
    return 'Chain fading. Press E to Break it for damage!'
  if (f.stagger) return 'Stagger! ' + (f.chain / 100).toFixed(2) + '× damage. Unload with COM!'
  if (f.chain > 100 && f.stability <= 3.5 && !s.team.some((p) => p.hp && p.role === 'COM'))
    return 'Chain fading! Shift back to COM to add time.'
  if (f.chain > 100 && f.stability < 2) return 'Low time! Fire early with COM to save the chain.'
  if (s.team.length > 1 && s.team.every((p) => ['MED', 'SEN', 'SYN'].includes(p.role)))
    return 'Return to offense when your party is safe.'
  if (s.team.length === 1 && !s.road && s.embers?.length && !f.move.danger)
    return s.team[0].hp / s.team[0].max < 0.5 ? 'Hurt. Hands will mend you.' : s.embers.some((e) => !e.spent) ? 'Slots fill on their own. Z lets an ember out.' : 'Slots fill on their own. Q fires early.'
  if (f.chain > 100 && f.stability > 4)
    return 'Chain stable! Stack RAV to reach ' + s.enemy.threshold + '%.'
  if (s.team.some((p) => p.jam)) return 'Jam slows ATB. A Medic can clear it with Esuna.'
  if (s.team.length === 1)
    return s.team[0].role === 'COM'
      ? 'Strike while it is quiet. Wall takes the blow. Hands mends.'
      : 'Shift back to Strike when it is safe.'
  if (s.favorOn && s.focus === null) return 'Tap a party card to choose who receives Favor.'
  if (!s.buffs.haste && !f.ailments.deprotect && s.time < 2)
    return 'Try SYN for party buffs and SAB for enemy debuffs.'
  return 'COM adds time to the blue bar. RAV fills the gold bar.'
}
function render() {
  const f = s.foe,
    e = s.enemy,
    running = mode === 'live',
    ready = mode === 'ready',
    end = mode === 'end'
  $('clock').textContent = timer(Math.ceil(e.limit - s.time))
  $('clock').style.color = e.limit - s.time < 30 ? '#ff8374' : ''
  $('pause').disabled = ready || end
  $('pause').textContent = running ? 'Ⅱ' : '▶'
  $('pause').ariaLabel = running ? 'Pause' : 'Resume'
  paintKeybar()
  // A win belongs to the climb. Only Continue or leaving may follow it.
  const won = end && s.result === 'victory' && !!cfg.onWin
  $('edit').disabled = chapter !== 'fight' || (!ready && !end) || won
  $('retry').disabled = ready || won
  $('break').disabled = !running || !breaker(s)
  const road = s.road
  $('road').hidden = !road
  if (road) {
    const { need, value, done } = road
    const count = need > 1 && !done ? ' ' + Math.floor(value) + '/' + need : ''
    $('road').className = done ? 'done' : road.sealed ? 'sealed' : ''
    $('road').firstElementChild.textContent = done ? '✓ Road taken' : 'Road' + count
    $('road').lastElementChild.textContent = road.text
    $('road').title = road.how
  }
  $('back').hidden = won || !(end || mode === 'paused' || (ready && chapter !== 'gate'))
  const pauseBanner = $('pauseBanner')
  if (pauseBanner) pauseBanner.hidden = mode !== 'paused' || !!end
  $('commit').disabled =
    !running || s.recovery > 0 || !s.team.some((p) => p.atb >= 1 && !p.delay && !p.queued)
  $('prompt').hidden = running
  $('prompt').classList.toggle('lesson', chapter === 'gate' || (ready && !!cfg.brief))
  $('advice').classList.toggle('lesson', chapter === 'gate')
  $('skip').hidden = chapter !== 'gate'
  $('start').textContent =
    chapter === 'gate' && mode === 'lesson'
      ? lesson?.failed
        ? '↻  Again'
        : lesson?.exam
          ? 'Open the map'
          : 'Next'
      : ready
        ? chapter === 'gate'
          ? '▶  Start'
          : '▶  Start battle'
        : end
          ? s.result === 'victory' && cfg.onWin
            ? 'Continue'
            : '↻  Fight again'
          : '▶  Resume'
  $('outcome').innerHTML =
    chapter === 'gate' && mode === 'lesson'
      ? `<strong>${lesson.title}</strong>${lesson.line}`
      : chapter === 'gate' && ready
        ? `<strong>${beats[beat].title}</strong>${beats[beat].text}`
        : end
          ? `${s.result === 'defeat' && s.team.length === 1 ? '<strong>Ash is down</strong>' : letter({ victory: 'Victory', defeat: 'Party down', timeout: 'Out of time' }[s.result])}${timer(s.time)} · ${count(s.stats.shifts, 'shift')} · ${count(s.stats.staggers, 'stagger')} · ${count(s.stats.blocks, 'block')}`
          : mode === 'paused'
            ? 'Battle paused'
            : ready && cfg.brief
              ? `<strong>${cfg.title}</strong>${cfg.brief}${road ? `<em>Road · ${road.text}</em>${road.how}` : ''}`
              : ''
  $('advice').textContent = hint()
  $('phase').textContent = chapter === 'gate' ? 'GATE' : road && !road.done && road.sealed ? 'SEALED' : 'PHASE ' + (f.phase + 1)
  $('foeAffixes').innerHTML = (s.enemy.affixes ?? []).map((affix) => `<span class="affix" title="${affix.tip}">${affix.name}</span>`).join('')
  $('foeAffixes').hidden = !(s.enemy.affixes ?? []).length
  const percent = Math.ceil((f.hp / e.max) * 100)
  $('hp').textContent = (e.level ? 'Lv ' + e.level + ' · ' : 'HP ') + num(f.hp) + ' / ' + num(e.max) + (e.level ? '' : ' · ' + percent + '%')
  $('bossGauge').setAttribute('aria-valuenow', f.hp)
  fill($('trail'), f.hp / e.max)
  fill($('health'), f.hp / e.max)
  const tick = $('phaseTick')
  if (tick) {
    const show = !!s.enemy.phase2
    tick.hidden = !show
    tick.classList.toggle('lit', show && (f.phase > 0 || f.hp <= e.max * 0.5))
  }
  const remaining = f.stagger || f.stability
  const limit = f.stagger ? e.stagger : rules.stabilityCap
  const critical = remaining > 0 && remaining <= 2
  $('chainBox').className = (f.stagger ? 'burst ' : '') + (critical ? 'critical' : '') + (f.stagger && banner > visual ? ' pop' : '')
  $('staggerBadge').hidden = !f.stagger
  $('shiftBanner').hidden = visual >= banner || ! $('shiftBanner').textContent
  $('flash').hidden = still.matches || freeze <= 0
  document.querySelector('main').classList.toggle('hitstop', freeze > 0 && !still.matches)
  document.querySelector('main').classList.toggle('danger-cast', !!(f.move.danger && !f.stagger && mode === 'live'))
  $('holdMeter').setAttribute('aria-valuemax', limit)
  $('holdMeter').setAttribute('aria-valuenow', remaining)
  $('holdMeter').setAttribute(
    'aria-label',
    f.stagger ? 'Seconds of stagger left' : 'Seconds until chain resets',
  )
  fill($('hold'), remaining / limit)
  $('staggerBar').hidden = !f.stagger
  $('staggerRead').hidden = !f.stagger
  if (f.stagger) {
    const window = Math.max(0.05, (e.stagger ?? 9) + (s.staggerBonus ?? 0))
    fill($('staggerFill'), f.stagger / window)
    $('staggerBar').setAttribute('aria-valuenow', f.stagger)
    $('staggerBar').setAttribute('aria-valuemax', window)
    $('staggerRead').textContent = f.stagger.toFixed(1) + 's · ' + burstReadout(f.chain, burst.damage)
  }
  const lean = partyLean(s)
  const surge = s.surge ?? 0
  $('surgePct').textContent = Math.round(surge) + '%'
  $('surgeLean').textContent = lean === 'sin' ? 'Sin' : 'Virtue'
  $('surgeMeter').setAttribute('aria-valuenow', Math.round(surge))
  fill($('surgeFill'), surge / (s.surgeMax ?? 100))
  $('surge').disabled = !surgeReady(s) || mode === 'lesson' || !!s.result
  $('surge').classList.toggle('ready', surgeReady(s) && !s.result)
  $('surge').innerHTML = (lean === 'sin' ? 'Sin Break' : 'Virtue Surge') + ' <kbd>G</kbd>'
  $('chainLabel').textContent = f.stagger ? 'STAGGER' : 'Chain'
  $('stability').textContent = f.stagger
    ? f.stagger.toFixed(1) + 's left'
    : f.stability
      ? (critical ? 'Drop in ' : 'Hold ') + (Math.ceil(f.stability * 10) / 10).toFixed(1) + 's'
      : 'Hold 0.0s'
  $('chain').textContent = f.chain + '%' + (f.stagger ? '' : ' / ' + e.threshold + '%')
  fill($('progress'), f.stagger ? 1 : (f.chain - 100) / (e.threshold - 100))
  const cast = $('cast')
  const formation = s.deck[s.active]
  const nameplate = $('activeName')
  if (nameplate.dataset.roles !== formation.name + formation.roles.join('')) {
    nameplate.innerHTML = formation.name + ' ' + formation.roles.map(tag).join(' ')
    nameplate.dataset.roles = formation.name + formation.roles.join('')
  }
  cast.hidden = end || (chapter === 'gate' && !f.move.power && !f.move.danger)
  cast.className = f.stagger ? 'stagger' : f.move.danger ? 'danger' : ''
  const hintPill = $('counterHint')
  if (hintPill) {
    const showHint = !!(f.move.danger && !f.stagger && !end && mode === 'live')
    hintPill.hidden = !showHint
    hintPill.textContent = showHint ? dangerCounterHint(s.enemy?.name, cfg?.title) : ''
  }
  const aim = f.move.all && s.sentry === null ? 'All' : targets(s)[0]?.name
  cast.firstElementChild.textContent =
    (f.stagger ? 'Frozen · ' : f.move.kind === 'magic' ? 'Magic · ' : 'Physical · ') +
    f.move.name +
    ' → ' +
    aim +
    '  ·  ' +
    castTime(s).toFixed(1) +
    's'
  fill(cast.lastElementChild, f.stagger ? f.stagger / e.stagger : 1 - f.cast / f.move.time)
  const shield = $('sentry'),
    opt = sentryOption(s),
    armed = s.sentry !== null
  shield.hidden = !running || !f.move.danger || (f.stagger && !armed)
  shield.disabled = !opt?.ready
  shield.className = armed ? 'armed' : ''
  shield.querySelector('span').textContent = armed
    ? 'Blocking · ' + s.team[s.sentry].name
    : !opt
      ? 'No Sentinel'
      : opt.ready
        ? 'Sentry · ' + s.team[opt.id].name
        : castTime(s) > rules.sentryWindow
          ? 'Sentry in ' + (castTime(s) - rules.sentryWindow).toFixed(1) + 's'
          : 'Shift locked'
  if (s.embers?.length)
    for (const el of $('embers').children) el.disabled = !running || (el.dataset.i === 'all' ? !chorusReady(s) : !canKindle(s, +el.dataset.i))
  $('message').hidden = !running || visual >= notice || !shield.hidden
  $('refresh').textContent = s.lock
    ? 'Shift ' + s.lock.toFixed(1) + 's'
    : s.refresh
      ? 'Refill ' + Math.ceil(s.refresh) + 's'
      : 'Refill ready'
  $('refresh').title = 'The next shift refills all gauges when ready.'
  ;[...$('deck').children].forEach((el, i) => {
    el.setAttribute('aria-pressed', s.active === i)
    el.disabled = mode === 'lesson' || end || s.lock > 0
    const gauge = el.querySelector('.gauge')
    if (gauge && s.schemaGauges) {
      const role = s.deck[i].roles[0]
      const value = role === s.team[0].role ? s.team[0].atb : s.team[0].gauges[role]
      gauge.textContent = value.toFixed(1)
    }
  })
  badges($('buffs'), s.buffs, 'party')
  badges($('ailments'), { barrier: f.barrier, ...f.ailments }, 'enemy')
  $('tip').textContent = f.barrier
    ? 'SAB dispels Barrier.'
    : f.ailments.deshell
      ? 'Deshell empowers Ravager spells.'
      : s.buffs.haste
        ? 'Haste accelerates ATB by 25%.'
        : 'Actions fire automatically at full ATB.'
  const lead = s.favorOn ? leader(s) : null
  s.team.forEach((p, i) => {
    const u = units[i],
      hp = p.hp / p.max
    u.el.classList.toggle('focus', s.focus === i)
    if (s.favorOn) u.el.setAttribute('aria-pressed', s.focus === i)
    u.role.textContent = p.role
    u.role.style.color = color(p.role)
    u.el.style.setProperty('--role', color(p.role))
    const acting = p.action?.until > s.time
    const current = !p.hp
      ? 'KO'
      : acting
        ? p.action.name
        : p.guard
          ? 'Guard'
          : p.atb === p.slots
            ? 'Ready'
            : 'ATB'
    u.status.textContent =
      (p === lead ? 'LEAD · ' : '') +
      current +
      (p.favor ? ' · Favor ' + Math.ceil(p.favor) + 's' : '') +
      (p.jam ? ' · Jam ' + Math.ceil(p.jam) + 's' : '')
    u.status.style.color = p.jam ? '#ffab9e' : acting ? color(p.role) : ''
    u.el.title = roles[p.role].name + ' · ' + roles[p.role].tip
    u.el.style.opacity = p.hp ? 1 : 0.52
    u.hp.innerHTML = num(Math.round(p.hp)) + '<small> / ' + num(p.max) + '</small>'
    u.bars[0].style.background = hp < 0.35 ? '#ff7069' : ''
    fill(u.bars[0], hp)
    for (let j = 1; j <= p.slots; j++) fill(u.bars[j], p.atb - j + 1)
  })
}
function describe(e) {
  const by = s.team[e.source]?.name,
    to = s.team[e.target]?.name
  switch (e.type) {
    case 'surge':
      return e.name + (e.damage ? ' −' + e.damage : e.heal ? ' +' + e.heal : '')
    case 'sentry':
      return by + ' raised Sentry'
    case 'block':
      return by + ' intercepted ' + (e.name || 'the blast') + '!'
    case 'hit':
      return by + ' · ' + e.name + ' −' + e.damage
    case 'hurt':
      return e.name + ' → ' + to + ' −' + e.damage + (e.ko ? ' KO' : '')
    case 'heal':
      return by + (e.revive ? ' revived ' : ' healed ') + to + ' +' + e.heal
    case 'effect':
      return (
        by +
        ' cast ' +
        e.name +
        (e.enemy ? ' on ' + s.enemy.name : ' on the party') +
        ' · ' +
        e.duration +
        's'
      )
    case 'favor':
      return by + ' gave Favor to ' + to
    case 'road':
      return 'The road is open'
    case 'sealed':
      return s.enemy.name + ' will not fall until the road is taken'
    case 'cleanse':
      return by + ' cleared Jam from ' + to
    case 'jam':
      return to + ' was jammed'
    case 'provoke':
      return by + ' used Provoke to extend the chain'
    case 'dispel':
      return by + ' dispelled Barrier!'
    case 'guard':
      return by + ' guards'
    case 'ember':
      return by + ' lets ' + embers[e.key].name + ' out · ' + embers[e.key].act
    case 'chorus':
      return 'Every ember at once'
    case 'phase':
      if (s.enemy.phases[e.phase - 1].say) return s.enemy.phases[e.phase - 1].say
      return 'Phase ' + e.phase + (e.barrier ? ' · Barrier raised' : '')
    case 'shift':
      return e.name + (e.refill ? ' · ATB refill' : '')
    case 'stagger':
      return 'Stagger!'
    case 'drop':
      return 'Chain lost'
    case 'recover':
      return s.enemy.name + ' recovered'
    default:
      return e.type
  }
}
function openPanel(title, html) {
  resume = mode === 'live'
  if (resume) play()
  $('title').textContent = title
  $('body').innerHTML = html
  dialog.showModal()
}
dialog.onclose = () => {
  if (resume && mode === 'paused' && !document.hidden) play()
}
$('close').onclick = () => dialog.close()
$('foeinspect').onclick = () => {
  if (!s?.enemy) return
  openPanel('Inspect', inspectHtml(s.enemy, s.enemy.depth ?? 0))
}
$('help').onclick = () =>
  openPanel(
    'Field guide',
    `${guideHtml()}
  <p>Choose a formation with <b>1–6</b> or tap it. Party members act automatically when all their blue ATB slots fill. <b>Q</b> spends whole slots early for anyone charging. <b>Space</b> pauses.</p>
  <p>The <b>gold bar</b> tracks your chain. The <b>blue bar</b> drains every second. When it runs out your chain drops back to 100%. Each COM strike adds 2.5 seconds. Each RAV spark adds 8 percentage points but barely any time.</p>
  <p>Start with COM + two RAV. Once the blue bar fills, switch to three RAV. Reach ${s.enemy.threshold}% before the hold timer runs out. Stagger freezes the incoming attack for ${s.enemy.stagger}s. Switch to three COM, then brace for the resumed attack.</p>
  <p>The Surge gauge fills from hits, shifts, and staggers. At 100%, press <b>G</b> or tap the Surge button. Virtue or balanced parties fire Virtue Surge. Sin-leaning parties fire Sin Break. Surge can be fired while paused.</p>
  <p>During the final ${rules.sentryWindow}s of a <b>marked attack</b>, shown in red, press <b>G</b> or tap <b>Sentry</b> while Surge is not ready. You shift to a formation with a living Sentinel who takes a reduced hit for everyone. Switching again drops the shield. A normal SEN still reduces damage without intercepting. You lose if everyone falls or the clock reaches zero.</p>
  ${s.favorOn ? `<p><b>Focus</b> · Tap a party card or press <b>F</b>. The next Synergist cast gives that person <b>Favor</b>: 50% more damage for ${rules.favorTime}s. LEAD marks whoever has dealt the most.</p>` : ''}
  ${s.breakOn ? '<p><b>Break</b> · Press <b>E</b> to spend an unfinished chain as one heavy blow. It needs a living Commando and passes armor and mirrors. A full stagger is worth more, so Break the chains you are about to lose.</p>' : ''}
  ${s.road ? `<p><b>Road · ${s.road.text}</b> ${s.road.how} The boss cannot fall until this is done.</p>` : ''}
  <p>Shifting takes ${rules.shiftDelay}s and locks further shifts for ${rules.shiftLock}s. Changing roles cancels queued actions but keeps unspent slots. Your first battle shift refills all gauges, then a refill is available every ${rules.refresh}s.</p>
  ${Object.entries(roles)
    .map(([r, v]) => `<p>${tag(r)} <strong>${v.name}</strong> · ${v.tip}</p>`)
    .join('')}
  ${s.embers?.length ? '<p><b>Embers</b> · Let each one out once a fight with <b>Z X C V B N</b> or by tapping it. When three have been spent, <b>T</b> sings them together as the <b>Chorus</b>.</p>' : ''}
  <p><b>Music</b> · Cinder Rush, an instrumental created with Google Lyria. Toggle with <b>M</b>.</p>
  <p>Try Disrupt for one volley. Buffs and debuffs last ${rules.duration}s across shifts. Some bosses raise a Barrier at half HP. Open Status to pause and inspect all active effects.</p>
  ${Object.values(statuses)
    .map((v) => `<p><b>${v.name}</b> · ${v.tip}</p>`)
    .join('')}`,
  )
let combatFeed = []
let burst = emptyBurst()
function renderLog() {
  const feed = $('logfeed')
  if (!feed) return
  feed.innerHTML = combatFeed.map((line) => `<p>${line}</p>`).join('') || '<p>No notable events yet.</p>'
}
function toggleLog() {
  const panel = $('combatLog')
  if (!panel) return
  panel.hidden = !panel.hidden
  $('log').setAttribute('aria-pressed', String(!panel.hidden))
  renderLog()
}
$('log').onclick = () => toggleLog()
function paintKeybar() {
  const bar = $('keybar')
  if (!bar) return
  bar.querySelector('[data-key="pause"]')?.classList.toggle('on', mode === 'paused')
  bar.querySelector('[data-key="surge"]')?.classList.toggle('on', !!(s && surgeReady(s) && !s.result))
  bar.querySelector('[data-key="log"]')?.classList.toggle('on', $('combatLog') && !$('combatLog').hidden)
}
$('keybar')?.addEventListener('click', (ev) => {
  const key = ev.target.closest('[data-key]')?.dataset.key
  if (key === 'shift') document.querySelector('#decks button, .formation')?.focus()
  if (key === 'pause') $('pause').click()
  if (key === 'speed') $('speed').click()
  if (key === 'surge') $('surge').click()
  if (key === 'focus') document.querySelector('#team button, #team .unit')?.click()
  if (key === 'log') toggleLog()
  if (key === 'guide') $('help').click()
  paintKeybar()
})
$('edit').onclick = () => {
  if (cfg.onEdit) return cfg.onEdit()
  const editor = (d) => `<p>Choose one role per fighter. Use the field guide for role details.</p>
    <div class="formrow"><span>Formation</span>${party.map((p) => '<span>' + p.name + '</span>').join('')}</div>
    ${d
      .map(
        (f) =>
          `<div class="formrow"><span>${f.name}</span>${f.roles
            .map(
              (role, i) =>
                `<select aria-label="${f.name} ${party[i].name}">${Object.keys(roles)
                  .map((r) => `<option ${role === r ? 'selected' : ''}>${r}</option>`)
                  .join('')}</select>`,
            )
            .join('')}</div>`,
      )
      .join('')}
    <div class="line"><button id="defaults">Restore defaults</button><button id="save">Use deck</button></div>`
  openPanel('Edit deck', editor(formations))
  const inputs = [...dialog.querySelectorAll('select')]
  const paint = () => inputs.forEach((el) => (el.style.color = color(el.value)))
  inputs.forEach((el) => (el.onchange = paint))
  paint()
  $('defaults').onclick = () => {
    inputs.forEach(
      (el, i) => (el.value = deck[Math.floor(i / party.length)].roles[i % party.length]),
    )
    paint()
  }
  $('save').onclick = () => {
    formations = deck.map((f, i) => ({
      ...f,
      roles: party.map((_, j) => inputs[i * party.length + j].value),
    }))
    try {
      localStorage.setItem(deckSaveKey(), JSON.stringify(formations))
    } catch {}
    dialog.close()
    reset()
  }
}
$('mute').onclick = () => {
  unlockAudio()
  const muted = toggleMute()
  $('mute').textContent = muted ? 'Unmute' : 'Mute'
  $('mute').setAttribute('aria-pressed', muted ? 'true' : 'false')
}
$('mute').textContent = settings.mute ? 'Unmute' : 'Mute'
$('start').onclick = $('pause').onclick = play
$('sentry').onclick = () => {
  if (mode === 'live' && sentry(s)) render()
}
$('surge').onclick = () => {
  if ((mode === 'live' || mode === 'paused') && fireSurge(s)) {
    render()
  }
}
$('commit').onclick = fire
function paintSpeed() {
  speed = validSpeed(settings.speed)
  $('speed').textContent = speed + '×'
  $('assist').setAttribute('aria-pressed', settings.autoShift ? 'true' : 'false')
  $('assist').textContent = settings.autoShift ? 'Auto' : 'Shift'
  $('autosurge').setAttribute('aria-pressed', settings.autoSurge ? 'true' : 'false')
  $('autosurge').textContent = settings.autoSurge ? 'Auto Surge' : 'Surge'
}
function cycleSpeed() {
  keep('speed', nextSpeed(settings.speed))
  paintSpeed()
}
$('speed').onclick = cycleSpeed
$('assist').onclick = () => {
  keep('autoShift', settings.autoShift ? 0 : 1)
  paintSpeed()
}
$('autosurge').onclick = () => {
  keep('autoSurge', settings.autoSurge ? 0 : 1)
  paintSpeed()
}
paintSpeed()
$('skip').onclick = () => cfg.onWin(s)
$('break').onclick = smash
$('back').onclick = () => cfg.onLeave(s)
$('leave').onclick = () => {
  if (mode === 'end' && s.result === 'victory' && cfg.onWin) return cfg.onWin(s)
  if (mode === 'ready' || mode === 'end' || mode === 'lesson') return cfg.onLeave(s)
  openPanel('Leave this fight?', `<p>The attempt ends. ${cfg.leaveNote ?? 'Everything already cleared is kept.'}</p><button id="confirm">Leave</button>`)
  $('confirm').onclick = () => cfg.onLeave(s)
}
$('retry').onclick = () => {
  if (chapter === 'gate') {
    if (mode === 'lesson' && lesson?.exam) return beginBeat(0)
    return beginBeat(beat)
  }
  if (mode === 'end') return reset()
  openPanel(
    'Restart battle?',
    '<p>This ends the current attempt and keeps your deck.</p><button id="confirm">Restart</button>',
  )
  $('confirm').onclick = () => {
    resume = false
    dialog.close()
    reset()
  }
}
document.addEventListener('keydown', (ev) => {
  if (mode === 'idle' || !cfg || dialog.open || ev.repeat || ev.metaKey || ev.altKey || ev.ctrlKey) return
  if (typingInField(ev.target)) return
  if (ev.code === 'Space') {
    if (ev.target.closest?.('button')) return
    ev.preventDefault()
    play()
  } else if (/^[1-6]$/.test(ev.key)) choose(+ev.key - 1)
  else if (ev.code === 'KeyQ' && mode === 'live') fire()
  else if (ev.code === 'KeyE') smash()
  else if (ev.code === 'KeyF') cycle()
  else if (ev.code === 'KeyR') cycleSpeed()
  else if (ev.code === 'KeyG') {
    if (surgeReady(s) && (mode === 'live' || mode === 'paused')) $('surge').click()
    else $('sentry').click()
  }
  else if (ev.code === 'KeyT' && s.embers) light('all')
  else if (s.embers && emberKeys.includes(ev.key.toUpperCase())) light(emberKeys.indexOf(ev.key.toUpperCase()))
  else if (ev.code === 'KeyM') $('music').click()
  else if (ev.key === '?') $('help').click()
  else if (ev.code === 'KeyL') toggleLog()
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden && mode === 'live') play()
})
function frame(now) {
  if (now - last < 1000 / 50) {
    requestAnimationFrame(frame)
    return
  }
  const dt = Math.min(0.25, (now - last) / 1000)
  last = now
  if (mode === 'paused') {
    const news = s.serial === seen ? [] : s.events.filter((e) => e.id > seen)
    seen = s.serial
    for (const e of news) {
      burst = noteBurst(burst, e)
      if (e.type === 'recover' && burst.last) {
        combatFeed = pushLog(combatFeed, timer(e.time) + ' · ' + burstLogLine(burst.last))
        if (!$('combatLog')?.hidden) renderLog()
      }
      if (notableLog(e)) {
        combatFeed = pushLog(combatFeed, timer(e.time) + ' · ' + describe(e))
        if (!$('combatLog')?.hidden) renderLog()
      }
      hear(e)
    }
    if (news.length) render()
    draw(s, visual, news)
  } else if (mode === 'live' || mode === 'ready' || mode === 'lesson') {
    visual += dt
    let changes = false
    if (mode === 'live') {
      if (freeze > 0) freeze = Math.max(0, freeze - dt)
      else {
        const clock = advanceBattleClock(acc, dt, speed, STEP)
        acc = clock.acc
        for (let i = 0; i < clock.steps && !s.result && mode === 'live'; i++) {
          if (settings.autoSurge && surgeReady(s)) fireSurge(s)
          if (settings.autoShift && s.time >= assistHold && s.tick % Math.round(1.5 / STEP) === 0) {
            const want = assistIndex(s)
            if (want !== s.active) shift(s, want)
          }
          step(s)
          changes = true
          if (chapter === 'gate') {
            const card = beatStatus(beat, s, flags)
            if (card.done || card.failed) break
          }
        }
      }
    }
    const news = s.serial === seen ? [] : s.events.filter((e) => e.id > seen)
    seen = s.serial
    const wind = mode === 'live' && s.foe.move.danger && !s.foe.stagger ? s.foe.index : null
    if (wind !== null && wind !== warned) {
      sound('danger')
      combatFeed = pushLog(combatFeed, timer(s.time) + ' · Danger cast · ' + s.foe.move.name)
      if (!$('combatLog')?.hidden) renderLog()
    }
    warned = wind
    for (const e of news) {
      burst = noteBurst(burst, e)
      if (e.type === 'recover' && burst.last) {
        combatFeed = pushLog(combatFeed, timer(e.time) + ' · ' + burstLogLine(burst.last))
        if (!$('combatLog')?.hidden) renderLog()
      }
      if (notableLog(e)) {
        combatFeed = pushLog(combatFeed, timer(e.time) + ' · ' + describe(e))
        if (!$('combatLog')?.hidden) renderLog()
      }
      hear(e)
      if (e.type === 'stagger') {
        if (!still.matches) freeze = Math.max(freeze, 0.09)
        banner = visual + 0.9
      }
      if (e.type === 'hit' && e.big && !e.quiet) pop('Break!')
      if (e.type === 'block') pop('Blocked!')
      if (e.type === 'road') pop('The road is open')
      if (e.type === 'shift') {
        $('shiftBanner').textContent = e.name + (e.refill ? ' · ATB refill' : '')
        banner = visual + 0.85
        if (!still.matches) freeze = Math.max(freeze, 0.04)
      }
      if (e.type === 'phase' && s.enemy.phases[e.phase - 1]?.phase2) {
        $('shiftBanner').textContent = 'Phase 2'
        banner = visual + 1.1
        sound('phase2')
      }
      const call = CAPSTONE[e.name] || (e.type === 'effect' && e.enemy && s.team[e.source]?.debuffStagger ? 'Debuff Stagger' : '')
      if (call) {
        $('message').textContent = call
        notice = visual + 0.9
      }
      if (chapter === 'gate' && beat === 0 && e.type === 'hit') {
        if (flags.armedEarly) flags.earlyHit = true
        else flags.auto = true
      }
      if (['phase', 'drop', 'recover', 'dispel', 'sealed', 'ember', 'chorus'].includes(e.type)) {
        notice = visual + (e.type === 'sealed' || (e.type === 'phase' && s.enemy.phases[e.phase - 1].say) ? 2.4 : e.type === 'ember' ? 1.3 : 0.85)
        $('message').textContent = describe(e)
      }
    }
    if (chapter === 'gate' && flags.armedEarly && s.team.every((p) => !p.queued))
      flags.armedEarly = false
    if (chapter === 'gate' && mode === 'live') {
      const card = beatStatus(beat, s, flags)
      if (card.done || card.failed) hold(card)
    } else if (mode === 'live' && s.result) {
      mode = 'end'
      $('pop').replaceChildren()
      music(false)
      changes = true
    }
    if (changes || mode === 'lesson') render()
    draw(s, visual, news)
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

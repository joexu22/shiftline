import { rules, party, deck, boss, roles, statuses } from './content.js'
export const STEP = 0.05
const down = (t) => Math.max(0, Math.round((t - STEP) * 1000) / 1000)
const ratio = (p) => p.hp / p.max
export function validDeck(d) {
  return (
    Array.isArray(d) &&
    d.length === deck.length &&
    d.every(
      (f, i) =>
        f?.name === deck[i].name &&
        Array.isArray(f.roles) &&
        f.roles.length === party.length &&
        f.roles.every((r) => typeof r === 'string' && Object.hasOwn(roles, r)),
    )
  )
}
function rosterDeck(formations, roster) {
  return (
    Array.isArray(formations) &&
    formations.length > 0 &&
    formations.length <= deck.length &&
    formations.every(
      (f) =>
        f &&
        typeof f.name === 'string' &&
        f.name &&
        Array.isArray(f.roles) &&
        f.roles.length === roster.length &&
        f.roles.every((r) => typeof r === 'string' && Object.hasOwn(roles, r)),
    )
  )
}
export function createBattle(formations = deck, enemy = boss, options = {}) {
  const roster = options.roster ?? party
  const custom = options.roster != null
  if (custom ? !rosterDeck(formations, roster) : !validDeck(formations))
    throw new Error('Invalid formations')
  const start = Number.isInteger(options.start) && formations[options.start] ? options.start : 0
  const s = {
    deck: structuredClone(formations),
    enemy,
    time: 0,
    tick: 0,
    result: null,
    active: start,
    lock: 0,
    recovery: 0,
    refresh: 0,
    buffs: { haste: 0, bravery: 0, faith: 0, protect: 0, shell: 0 },
    team: roster.map((p, i) => ({
      slots: rules.slots,
      ...p,
      id: i,
      role: formations[start].roles[i],
      hp: p.max,
      atb: 0,
      queued: 0,
      delay: 0,
      guard: 0,
      jam: 0,
      action: null,
      flawed: false,
      favor: 0,
      dealt: 0,
    })),
    foe: {
      ailments: { deprotect: 0, deshell: 0, slow: 0 },
      barrier: enemy.startBarrier ?? 0,
      hp: enemy.max,
      chain: 100,
      stability: 0,
      stagger: 0,
      phase: 0,
      index: 0,
      aim: 0,
    },
    sentry: null,
    schemaGauges: !!options.schemaGauges,
    staggerBonus: roster.reduce((n, p) => n + (p.stagger ?? 0), 0),
    // Verbs learned on the climb. The Warden trial leaves both off.
    favorOn: !!options.favor,
    breakOn: !!options.break,
    focus: null,
    power: options.power ?? 1,
    road: enemy.road ? { ...enemy.road, value: 0, done: false, sealed: false } : null,
    stats: { blocks: 0, shifts: 0, staggers: 0, refreshes: 0, peak: 100, surges: 0 },
    surge: 0,
    surgeMax: 100,
    events: [],
    serial: 0,
  }
  if (s.schemaGauges) {
    // Each role keeps its own gauge. The ones she is not using fill faster.
    for (const p of s.team) {
      p.gauges = {}
      for (const f of formations) p.gauges[f.roles[p.id]] = 0
    }
  }
  nextMove(s)
  return s
}
function emit(s, type, detail = {}) {
  if (detail.source != null && detail.name) {
    s.team[detail.source].action = { name: detail.name, until: s.time + 1.8 }
  }
  s.events.push({ id: ++s.serial, time: s.time, type, ...detail })
  if (s.events.length > 120) s.events.shift()
}
function nextMove({ foe: f, enemy: e, road }) {
  const pattern = e.phases[f.phase].pattern
  do f.move = e.moves[pattern[f.index++ % pattern.length]]
  while (f.move.toll && road?.done)
  f.cast = f.move.time
}
export function shift(s, index) {
  if (s.result || s.lock > 0 || index === s.active || !Number.isInteger(index) || !s.deck[index])
    return false
  const refill = s.refresh === 0 && s.time > 0
  if (s.road?.kind === 'leave') {
    const p = walker(s)
    const safe = s.deck[index].roles.some((r, i) => r === 'SEN' && s.team[i].hp > 0)
    const attacking = ['COM', 'RAV', 'SAB'].includes(p.role)
    if (p.hp && attacking && p.atb >= 1 && safe && s.foe.move.danger && !s.foe.stagger) take(s)
  }
  s.sentry = null
  s.active = index
  if (s.time > 0) {
    s.lock = rules.shiftLock
    s.recovery = rules.shiftDelay
    s.stats.shifts++
    if (refill) {
      s.refresh = rules.refresh
      s.stats.refreshes++
    }
    emit(s, 'shift', { name: s.deck[index].name, refill })
    chargeSurge(s, 8)
    for (const p of s.team) if (p.hp && (p.shiftBonus || p.shiftStrike)) onShift(s, p)
  }
  s.team.forEach((p, i) => {
    const role = s.deck[index].roles[i]
    if (p.gauges && role !== p.role) p.gauges[p.role] = p.atb
    if (role !== p.role) {
      p.action = null
      p.role = role
      p.guard = p.queued = p.delay = 0
    }
    if (refill && p.hp > 0) {
      p.atb = p.slots
      if (p.gauges) for (const k of Object.keys(p.gauges)) p.gauges[k] = p.slots
    } else if (p.gauges && p.gauges[role] != null) p.atb = p.gauges[role]
  })
  return true
}
// The road is the one step a terrace boss asks of its person. Until it is taken
// the boss cannot fall below its seal.
function walker(s) {
  return s.team.find((p) => p.name === s.road.who)
}
function take(s) {
  if (!s.road || s.road.done) return
  s.road.done = true
  emit(s, 'road', { source: walker(s).id })
}
function wound(s, damage) {
  const f = s.foe
  const floor = s.road && !s.road.done ? Math.ceil(s.enemy.max * (s.enemy.seal ?? 0.12)) : 0
  f.hp = Math.max(Math.min(f.hp, floor), f.hp - damage)
  if (floor && f.hp === floor && !s.road.sealed) {
    s.road.sealed = true
    emit(s, 'sealed')
  }
}
function chargeSurge(s, amount) {
  s.surge = Math.min(s.surgeMax ?? 100, (s.surge ?? 0) + amount)
}
export function partyLean(s) {
  let virtue = 0
  let sin = 0
  for (const p of s.team ?? []) {
    virtue += p.virtue ?? 0
    sin += p.sin ?? 0
  }
  return sin > virtue ? 'sin' : 'virtue'
}
export function surgeReady(s) {
  return !!s && !s.result && (s.surge ?? 0) >= (s.surgeMax ?? 100)
}
export function fireSurge(s) {
  if (!surgeReady(s)) return false
  const lean = partyLean(s)
  s.surge = 0
  s.stats.surges = (s.stats.surges ?? 0) + 1
  if (lean === 'sin') {
    const sin = s.team.reduce((n, p) => n + (p.sin ?? 0), 0)
    const power = s.team.reduce((n, p) => n + (p.hp ? p.attack : 0), 0)
    const damage = Math.round(power * 900 * (s.foe.chain / 100) * (1 + sin * 0.08))
    wound(s, damage)
    emit(s, 'surge', { name: 'Sin Break', lean, damage })
    if (s.foe.hp <= 0) finish(s, 'victory')
  } else {
    let healed = 0
    for (const p of s.team) {
      if (!p.hp) continue
      const gain = Math.min(p.max - p.hp, Math.round(p.max * 0.18))
      p.hp += gain
      healed += gain
    }
    s.buffs.protect = Math.max(s.buffs.protect, 12)
    s.buffs.shell = Math.max(s.buffs.shell, 12)
    s.buffs.haste = Math.max(s.buffs.haste, 10)
    if (s.foe.stagger) s.foe.stagger = Math.round((s.foe.stagger + 2) * 1000) / 1000
    emit(s, 'surge', { name: 'Virtue Surge', lean, heal: healed })
  }
  return true
}
export function leader(s) {
  const best = s.team.reduce((a, b) => (b.dealt > a.dealt ? b : a))
  return best.dealt > 0 ? best : null
}
// Focus chooses who a Synergist singles out with Favor.
export function focus(s, id) {
  if (!s.favorOn || s.result || (id !== null && !s.team[id])) return false
  s.focus = s.focus === id ? null : id
  return true
}
// Break spends an unfinished chain as one blow. It passes armor and mirrors.
export function breaker(s) {
  if (!s.breakOn || s.result || s.recovery || s.foe.stagger || s.foe.chain <= 100) return null
  const ready = s.team.filter((p) => p.hp && p.role === 'COM')
  return ready.find((p) => p.name === s.road?.who) ?? ready[0] ?? null
}
export function breakChain(s) {
  const p = breaker(s)
  if (!p) return false
  const f = s.foe
  const damage = Math.round(
    (f.chain - 100) *
      rules.breakPower *
      p.attack *
      fit(p) *
      (s.buffs.bravery ? rules.bravery : 1) *
      (f.ailments.deprotect ? rules.deprotect : 1) *
      (f.barrier ? rules.barrier : 1),
  )
  if (s.road?.kind === 'break' && p.name === s.road.who) take(s)
  f.chain = 100
  f.stability = 0
  p.dealt += damage
  s.stats.breaks = (s.stats.breaks ?? 0) + 1
  wound(s, damage)
  emit(s, 'hit', { source: p.id, role: p.role, name: 'Break', damage, kind: 'physical', big: true })
  if (!f.hp) finish(s, 'victory')
  return true
}
// Embers: each can be let out once a fight. Three spent embers can be sung together.
export const CHORUS = 3
const letOut = {
  cinder(s, p) {
    const damage = Math.round(1150 * p.attack * (s.foe.stagger ? s.foe.chain / 100 : 1))
    p.dealt += damage
    wound(s, damage)
    emit(s, 'hit', { source: p.id, role: 'COM', name: 'Flare', damage, kind: 'magic', big: true, quiet: true })
  },
  thistle(s) {
    for (const q of s.team) if (q.hp) q.atb = q.slots
  },
  dew(s, p) {
    for (const q of s.team) {
      const heal = Math.min(q.max - q.hp, Math.round(q.max * 0.4))
      const revive = !q.hp
      q.hp += heal
      if (heal) emit(s, 'heal', { source: p.id, target: q.id, heal, revive, name: 'Mercy' })
    }
  },
  toll(s) {
    buildChain(s, 60, 6)
  },
  rime(s) {
    s.foe.cast = Math.round((s.foe.cast + 4) * 1000) / 1000
  },
  horn(s) {
    s.buffs.protect = Math.max(s.buffs.protect, rules.duration)
    s.buffs.shell = Math.max(s.buffs.shell, rules.duration)
  },
}
export const canKindle = (s, i) => !s.result && !!s.embers?.[i] && !s.embers[i].spent && s.team[s.embers[i].who].hp > 0
export function kindle(s, i) {
  if (!canKindle(s, i)) return false
  const e = s.embers[i],
    p = s.team[e.who]
  e.spent = true
  emit(s, 'ember', { source: p.id, key: e.key })
  letOut[e.key](s, p)
  if (!s.foe.hp) finish(s, 'victory')
  return true
}
export const chorusReady = (s) => !s.result && !!s.embers && !s.chorus && s.embers.filter((e) => e.spent).length >= CHORUS
export function chorus(s) {
  if (!chorusReady(s)) return false
  s.chorus = true
  const alive = s.team.filter((p) => p.hp)
  const damage = Math.round(900 * s.embers.filter((e) => e.spent).length * alive.reduce((n, p) => n + p.attack, 0) * 0.4 * (s.foe.stagger ? 1.5 : 1))
  emit(s, 'chorus', { source: alive[0].id })
  wound(s, damage)
  emit(s, 'hit', { source: alive[0].id, role: 'SYN', name: 'Chorus', damage, kind: 'magic', big: true, quiet: true })
  if (!s.foe.hp) finish(s, 'victory')
  return true
}
// Home roles land harder. Roles a person never learned land softer.
export const fit = (p) => (p.fit ? (p.fit[p.role] ?? rules.unlearned) : 1)
// A queue reserves slots, but each slot is only spent at impact. A role change
// discards obsolete commands while retaining the unspent gauge.
export function commit(s) {
  if (s.result || s.recovery > 0) return false
  let accepted = false
  for (const p of s.team)
    if (p.hp && !p.queued && !p.delay && p.atb >= 1) {
      p.queued = Math.floor(p.atb)
      p.flawed = p.atb < p.slots
      accepted = true
    }
  return accepted
}
// Some foes shrug one kind of damage off, and are weak to another. It can change by phase.
export const wardOf = (s) => s.enemy.phases[s.foe.phase].ward ?? s.enemy.ward
function hit(s, p, name, power, gain, stability, kind = 'physical') {
  const f = s.foe
  const boost = kind === 'magic' ? 'faith' : 'bravery'
  const weakness = kind === 'magic' ? 'deshell' : 'deprotect'
  // A mirror turns any full volley. Early ones get through.
  const parried = !!s.enemy.mirror && !f.stagger && !p.flawed
  const damage = Math.round(
    ((power * p.attack * f.chain) / 100) *
      (s.buffs[boost] ? rules[boost] : 1) *
      (f.ailments[weakness] ? rules[weakness] : 1) *
      (f.barrier ? rules.barrier : 1) *
      fit(p) *
      (p.favor ? rules.favor : 1) *
      (f.stagger ? 1 : (s.enemy.armor ?? 1)) *
      (wardOf(s)?.[kind] ?? 1) *
      (parried ? rules.parry : 1),
  )
  p.dealt += damage
  if (s.road?.kind === 'flawed' && p.name === s.road.who && p.role === 'COM' && p.flawed) {
    s.road.value++
    if (s.road.value >= s.road.need) take(s)
  }
  wound(s, damage)
  emit(s, 'hit', { source: p.id, role: p.role, name, damage, kind, parried })
  if (damage > 0 && !parried) chargeSurge(s, 3)
  buildChain(s, gain * (p.fit ? fit(p) : 1) * (p.chain ?? 1), stability + (p.hold ?? 0))
}
function buildChain(s, gain, stability) {
  const f = s.foe
  // Protect an opening hit until the other fighters in the same volley can connect.
  if (f.chain === 100) f.stability = rules.openingHold
  f.chain = Math.min(
    rules.chainCap,
    f.chain + Math.max(1, Math.round(gain * (1 - (s.enemy.chainResistance ?? 0)))),
  )
  if (!f.stagger) {
    f.stability = Math.min(rules.stabilityCap, f.stability + stability)
    if (f.chain >= s.enemy.threshold) {
      f.stagger = s.enemy.stagger + (s.staggerBonus ?? 0)
      f.chain = Math.min(rules.chainCap, f.chain + 100)
      s.stats.staggers++
      emit(s, 'stagger')
      chargeSurge(s, 14)
    }
  }
  s.stats.peak = Math.max(s.stats.peak, f.chain)
}
function apply(s, p, key, enemy = false) {
  const duration = rules.duration * (enemy ? 1 - (s.enemy.resist?.[key] ?? 0) : 1)
  const timers = enemy ? s.foe.ailments : s.buffs
  timers[key] = duration
  emit(s, 'effect', { source: p.id, name: statuses[key].name, enemy, duration })
  if (enemy) {
    buildChain(s, 2, 1.35)
    if (p.debuffStagger && s.foe.stagger) s.foe.stagger = Math.round((s.foe.stagger + p.debuffStagger) * 1000) / 1000
    else if (p.debuffStagger) s.foe.stability = Math.min(rules.stabilityCap, s.foe.stability + p.debuffStagger)
  }
}
function medic(s, p) {
  // Resolve each cast against the live party so two Medics never queue the same revive.
  const target = s.team.reduce((a, b) => (ratio(a) <= ratio(b) ? a : b))
  const revive = target.hp === 0
  if (ratio(target) > 0.4) {
    const jammed = s.team.filter((q) => q.jam).sort((a, b) => b.jam - a.jam)[0]
    if (jammed) {
      jammed.jam = 0
      emit(s, 'cleanse', { source: p.id, target: jammed.id, name: 'Esuna' })
      return
    }
  }
  const raw = revive ? Math.round(target.max * rules.revive) : Math.round(245 * (p.mend ?? 1) * fit(p))
  if (target.hp === target.max) {
    if (!p.overheal) return false
    const gain = Math.max(2, Math.round(raw / 50))
    buildChain(s, gain, 0.45)
    emit(s, 'heal', { source: p.id, target: target.id, heal: 0, revive: false, name: 'Overflow', overflow: raw })
    return
  }
  const heal = Math.min(target.max - target.hp, raw)
  const overflow = p.overheal && !revive ? raw - heal : 0
  target.hp += heal
  emit(s, 'heal', {
    source: p.id,
    target: target.id,
    heal,
    revive,
    name: revive ? 'Raise' : 'Cure',
  })
  if (overflow) buildChain(s, Math.max(1, Math.round(overflow / 50)), 0.35)
}
function onShift(s, p) {
  const bonus = p.shiftBonus
  if (bonus) {
    if (bonus.haste) s.buffs.haste = Math.max(s.buffs.haste, bonus.haste)
    if (bonus.protect) s.buffs.protect = Math.max(s.buffs.protect, bonus.protect)
    if (bonus.shell) s.buffs.shell = Math.max(s.buffs.shell, bonus.shell)
    if (bonus.bravery) s.buffs.bravery = Math.max(s.buffs.bravery, bonus.bravery)
    if (bonus.faith) s.buffs.faith = Math.max(s.buffs.faith, bonus.faith)
    if (bonus.chain) buildChain(s, bonus.chain, 1.2)
    emit(s, 'effect', { source: p.id, name: 'Shift', enemy: false, duration: 6 })
  }
  if (p.shiftStrike) hit(s, p, 'Shift strike', p.shiftStrike, 2, 0.8)
}
function bonusSpend(s, p) {
  if (!p.fullSpend || p.flawed || !s.foe.hp) return
  hit(s, p, 'Full spend', p.fullSpend, 2, 0.6, p.role === 'RAV' || p.role === 'SAB' ? 'magic' : 'physical')
}
const actions = {
  COM(s, p) {
    const finisher = s.foe.stagger && p.queued === 1
    hit(s, p, finisher ? 'Smash' : 'Strike', finisher ? 148 : 104, 1, 2.5)
  },
  RAV(s, p) {
    const exposed = s.foe.ailments.deshell > 0
    hit(s, p, exposed ? 'Arc' : 'Spark', 32, exposed ? 11 : 8, 0.105, 'magic')
  },
  SEN(s, p) {
    if (!p.guard) {
      p.guard = 4.5
      emit(s, 'guard', { source: p.id, name: 'Guard' })
    } else if (s.foe.chain > 100 && !s.foe.stagger && s.foe.stability < 3) {
      buildChain(s, 1, 1.6)
      emit(s, 'provoke', { source: p.id, name: 'Provoke' })
    } else hit(s, p, 'Bash', 28, 1, 0.6)
  },
  MED: medic,
  SYN(s, p) {
    const chosen = s.team[s.focus]
    if (s.favorOn && chosen?.hp && chosen.favor < 3) {
      const lead = leader(s)
      chosen.favor = rules.favorTime
      emit(s, 'favor', { source: p.id, target: chosen.id, name: 'Favor' })
      if (s.road?.kind === 'favor' && p.name === s.road.who && chosen === lead) take(s)
      return
    }
    const defense = s.foe.move.kind === 'magic' ? 'shell' : 'protect'
    const attacking = ['haste', 'bravery', 'faith']
    const otherDefense = defense === 'shell' ? 'protect' : 'shell'
    const priority =
      s.team.some((q) => q.hp && q.role === 'SEN') || s.foe.move.danger
        ? [defense, 'haste', otherDefense, 'bravery', 'faith']
        : [...attacking, defense, otherDefense]
    const key = priority.find((k) => s.buffs[k] < 3)
    if (!key) return false
    apply(s, p, key)
  },
  SAB(s, p) {
    if (s.foe.barrier) {
      s.foe.barrier = 0
      emit(s, 'dispel', { source: p.id, name: 'Dispel' })
      buildChain(s, 2, 1.35)
      return
    }
    const order = s.foe.move.danger
      ? ['slow', 'deprotect', 'deshell']
      : ['deprotect', 'deshell', 'slow']
    const key = order.find((k) => (s.enemy.resist?.[k] ?? 0) < 1 && s.foe.ailments[k] < 3)
    if (key) apply(s, p, key, true)
    else hit(s, p, 'Fracture', 42, 3, 1.5, 'magic')
  },
}
// Convert remaining cast work to real seconds. Slow may expire before impact.
export function castTime(s) {
  const { cast, ailments } = s.foe
  const slowed = Math.min(ailments.slow, cast / rules.slow)
  return Math.round(((cast + slowed * (1 - rules.slow)) / (s.enemy.castRate ?? 1)) * 1000) / 1000
}
// Sentry is committed to the pending cast, even if stagger pauses that cast.
// Prefer an existing Sentinel. Never shift to a formation with a KO tank.
export function sentryOption(s) {
  if (s.result || !s.foe.move.danger || s.sentry !== null) return null
  const priority = [s.active, ...s.deck.map((_, i) => i).filter((i) => i !== s.active)]
  for (const index of priority) {
    const id = s.deck[index].roles.findIndex((role, i) => role === 'SEN' && s.team[i].hp > 0)
    if (id < 0) continue
    const ready =
      !s.foe.stagger && castTime(s) <= rules.sentryWindow && (index === s.active || !s.lock)
    return { id, index, ready }
  }
  return null
}
export function sentry(s) {
  const choice = sentryOption(s)
  if (!choice?.ready) return false
  if (choice.index !== s.active && !shift(s, choice.index)) return false
  s.sentry = choice.id
  emit(s, 'sentry', { source: choice.id })
  return true
}
export function targets(s) {
  if (s.sentry !== null) return [s.team[s.sentry]]
  const alive = s.team.filter((p) => p.hp > 0)
  if (s.foe.move.toll) {
    const marked = alive.filter((p) => p.name !== s.road?.who)
    return [(marked.length ? marked : alive).reduce((a, b) => (ratio(b) > ratio(a) ? b : a))]
  }
  if (s.foe.move.all || !alive.length) return alive
  return [alive.find((p) => p.role === 'SEN') || alive[s.foe.aim % alive.length]]
}
function incoming(s) {
  const f = s.foe
  const cover = s.team.some((p) => p.hp && p.role === 'SEN')
  const defense = f.move.kind === 'magic' ? 'shell' : 'protect'
  const power = f.move.power * s.power * (s.buffs[defense] ? rules[defense] : 1) * (f.move.danger ? (s.enemy.volatile ?? 1) : 1)
  const counters = []
  for (const p of targets(s)) {
    const taken = f.move.toll && p.name !== s.road?.who
    const damage = taken
      ? p.hp
      : Math.round(
          power * (p.role === 'SEN' ? rules.guard * (p.guard ? 0.6 : 1) : cover ? rules.cover : 1),
        )
    p.hp = Math.max(0, p.hp - damage)
    if (!p.hp) p.atb = p.queued = p.delay = p.guard = p.jam = p.favor = 0
    else if (p.role === 'SEN' && p.guard) counters.push(p)
    else if (f.move.jam && !p.calm) {
      p.jam = f.move.jam
      emit(s, 'jam', { target: p.id })
    }
    emit(s, 'hurt', {
      target: p.id,
      damage,
      name: f.move.name,
      ko: !p.hp,
      intercepted: s.sentry !== null,
    })
    if (s.enemy.vamp && damage > 0 && f.hp) {
      const drink = Math.max(1, Math.round(damage * s.enemy.vamp))
      f.hp = Math.min(s.enemy.max, f.hp + drink)
    }
  }
  if (s.sentry !== null) {
    emit(s, 'block', { source: s.sentry, name: f.move.name })
    s.stats.blocks++
    if (s.road?.kind === 'yield' && s.team[s.sentry].name !== s.road.who && walker(s).hp) take(s)
    s.sentry = null
  }
  if (!f.move.all) f.aim++
  nextMove(s)
  for (const p of counters) {
    hit(s, p, 'Counter', 82, 1 + (p.counterChain ?? 0), 1)
    if (!f.hp) break
  }
}
function finish(s, result) {
  s.result = result
  emit(s, result)
}
// Roads measured over time rather than at one action.
function walk(s) {
  const r = s.road
  if (!r || r.done) return
  const self = walker(s)
  if (r.kind === 'down') {
    const left = s.team.some((p) => !p.hp) && self.hp
    r.value = left ? Math.round((r.value + STEP) * 1000) / 1000 : 0
    if (r.value >= r.need) take(s)
  }
  if (r.kind === 'stay') {
    // Sitting out more than a second of a stagger spoils that window.
    if (!s.foe.stagger) {
      r.value = r.away = 0
      return
    }
    const eating = s.team.filter((p) => p.hp && ['COM', 'RAV', 'SAB'].includes(p.role)).length >= 2
    if (!eating || !self.hp) r.away = (r.away ?? 0) + STEP
    r.value = r.away > 1.2 ? 0 : Math.round((r.value + STEP) * 1000) / 1000
    if (r.value >= r.need) take(s)
  }
}
export function step(s) {
  if (s.result) return
  s.time = ++s.tick * STEP
  const f = s.foe
  for (const k of ['lock', 'recovery', 'refresh']) s[k] = down(s[k])
  const rate = f.ailments.slow ? rules.slow : 1
  for (const timers of [s.buffs, f.ailments])
    for (const k of Object.keys(timers)) timers[k] = down(timers[k])
  f.barrier = down(f.barrier)
  walk(s)
  // A stagger freezes the existing telegraph. No lost hits or surprise new casts.
  if (f.stagger) {
    f.stagger = down(f.stagger)
    if (!f.stagger) {
      f.chain = 100
      f.stability = 0
      emit(s, 'recover')
    }
  } else {
    f.stability = Math.max(0, Math.round((f.stability - STEP * (s.enemy.drain ?? 1)) * 1000) / 1000)
    if (!f.stability && f.chain > 100) {
      f.chain = 100
      emit(s, 'drop')
    }
    f.cast = Math.max(0, Math.round((f.cast - STEP * rate * (s.enemy.castRate ?? 1)) * 1000) / 1000)
  }
  for (const p of s.team) {
    if (!p.hp) continue
    if (p.regen) p.hp = Math.min(p.max, Math.round((p.hp + p.regen * STEP) * 100) / 100)
    p.guard = down(p.guard)
    p.jam = down(p.jam)
    p.favor = down(p.favor)
    p.delay = down(p.delay)
    if (s.schemaGauges && p.gauges) {
      const gain = STEP * p.charge * (s.buffs.haste ? rules.haste : 1) * (p.jam ? rules.jam : 1) * (f.stagger ? (p.staggerCharge ?? 1) : 1)
      for (const role of Object.keys(p.gauges)) {
        if (role === p.role) continue
        p.gauges[role] = Math.min(p.slots, p.gauges[role] + gain * 3)
      }
    }
    if (s.recovery) {
      if (p.gauges) p.gauges[p.role] = p.atb
      continue
    }
    if (!p.queued && !p.delay) {
      p.atb = Math.min(
        p.slots,
        p.atb + STEP * p.charge * (s.buffs.haste ? rules.haste : 1) * (p.jam ? rules.jam : 1) * (f.stagger ? (p.staggerCharge ?? 1) : 1),
      )
      if (p.atb >= p.slots) {
        p.queued = p.slots
        p.flawed = false
      }
    }
    if (p.queued && !p.delay) {
      if (actions[p.role](s, p) === false) {
        p.queued = 0
        if (p.gauges) p.gauges[p.role] = p.atb
        continue
      }
      p.atb = Math.max(0, p.atb - 1)
      p.queued--
      p.delay = rules.interval
      if (!p.queued) bonusSpend(s, p)
      if (p.gauges) p.gauges[p.role] = p.atb
      if (f.hp <= 0) return finish(s, 'victory')
    }
    if (p.gauges) p.gauges[p.role] = p.atb
  }
  const next = s.enemy.phases[f.phase + 1]
  if (next && f.hp <= s.enemy.max * next.at) {
    f.phase++
    f.index = 0
    f.barrier = next.barrier ?? 0
    emit(s, 'phase', { phase: f.phase + 1, barrier: f.barrier })
  }
  if (!f.stagger && !f.cast) incoming(s)
  if (!f.hp) return finish(s, 'victory')
  if (s.team.every((p) => !p.hp)) finish(s, 'defeat')
  else if (s.time >= s.enemy.limit) finish(s, 'timeout')
}

// Headless Shiftline session for Spawn 7 and other hosts with no page shell.
// Pure simulation only: combat ticks, paradigm shifts, surge, pause, restart.
import {
  STEP,
  createBattle,
  step as combatStep,
  shift,
  commit,
  sentry,
  fireSurge,
  surgeReady,
  partyLean,
  castTime,
} from './battle-engine.js'
import { party as trialParty, deck as trialDeck, boss as trialBoss, roles } from './content.js'
import { stops, fresh, fighter, deckFor, defaultDeck } from './campaign.js'
import { dummyEnemy } from './dummy.js'
import { scaleEnemy, DEPTHS } from './loot.js'
import { applyPhase2 } from './phase2.js'
import { parseBuildCode, importBuildCode } from './codes.js'
import { tacticalGrade } from './grade.js'
import { terraceBoss } from './advance.js'

export const ROLE_IDS = ['COM', 'RAV', 'SEN', 'MED', 'SYN', 'SAB']
export const BOSS_KEYS = ['trial', 'dummy', 'pride', 'envy', 'wrath', 'sloth', 'greed', 'gluttony', 'lust', 'warden', 'sovereign']

const MAX_PARTY = 3
const STATUS_CODE = { fighting: 0, paused: 1, victory: 2, defeat: 3, timeout: 4 }
const BREAK_BOSSES = new Set(['wrath', 'sloth', 'greed', 'gluttony', 'lust', 'warden', 'sovereign'])

let active = null

const clone = (value) => structuredClone(value)
const clampDepth = (depth) => (DEPTHS.includes(depth) ? depth : Math.max(0, Math.min(10, depth | 0)))
const roleIndex = (role) => Math.max(0, ROLE_IDS.indexOf(role))

function bossEnemy(key) {
  if (key === 'dummy') return dummyEnemy(0)
  if (!key || key === 'trial') return clone(trialBoss)
  const found = terraceBoss(key)
  if (!found) return clone(trialBoss)
  return clone(stops[found.s].nodes[found.n].enemy)
}

function nextBossKey(key) {
  const i = BOSS_KEYS.indexOf(key)
  return BOSS_KEYS[(i < 0 ? 0 : i + 1) % BOSS_KEYS.length]
}

function climbIds(party) {
  if (party == null || party === '') return null
  const list = Array.isArray(party) ? party : String(party).split(/[,\s]+/)
  const ids = [...new Set(list.map((id) => String(id).trim()).filter(Boolean))]
  return ids.length ? ids.slice(0, MAX_PARTY) : null
}

function fallbackFormations(count) {
  if (count === 1) {
    return [
      { name: 'Strike', roles: ['COM'] },
      { name: 'Wall', roles: ['SEN'] },
      { name: 'Hands', roles: ['MED'] },
    ]
  }
  if (count === 2) {
    return [
      { name: 'Assault', roles: ['COM', 'RAV'] },
      { name: 'Shelter', roles: ['SEN', 'MED'] },
      { name: 'Blessing', roles: ['SYN', 'SAB'] },
    ]
  }
  return clone(trialDeck)
}

function resolveEncounter(options = {}) {
  const seed = Number.isFinite(Number(options.seed)) ? Number(options.seed) >>> 0 : 1
  const depth = clampDepth(options.depth ?? 0)
  const customEnemy = options.enemy ?? (options.boss && typeof options.boss === 'object' ? options.boss : null)
  const bossKey = customEnemy ? 'custom' : typeof options.boss === 'string' ? options.boss : 'trial'

  const save = fresh()
  save.depth = depth
  if (typeof options.buildCode === 'string' && parseBuildCode(options.buildCode)) {
    const raw = parseBuildCode(options.buildCode)
    if (Array.isArray(raw.party) && raw.party.length) save.party = raw.party.filter((id) => typeof id === 'string').slice(0, MAX_PARTY)
    importBuildCode(save, options.buildCode, {
      playtest: true,
      levelOf: (id) => fighter(save, id).level,
    })
  }

  const ids = climbIds(options.party) ?? (options.buildCode ? save.party : null)
  let roster
  let formations
  if (Array.isArray(options.roster) && options.roster.length) {
    roster = options.roster.map((row) => ({ ...row }))
    formations = Array.isArray(options.formations) && options.formations.length ? clone(options.formations) : fallbackFormations(roster.length)
  } else if (ids) {
    roster = ids.map((id) => fighter(save, id))
    formations = Array.isArray(options.formations) && options.formations.length ? clone(options.formations) : ids.length === 3 ? deckFor(save, ids) : defaultDeck(ids)
  } else {
    roster = clone(trialParty)
    formations = Array.isArray(options.formations) && options.formations.length ? clone(options.formations) : clone(trialDeck)
  }

  let enemy = customEnemy ? clone(customEnemy) : bossEnemy(bossKey)
  if (bossKey === 'dummy') enemy = dummyEnemy(depth)
  else if (depth) {
    enemy = applyPhase2(scaleEnemy({ ...enemy }, depth), depth, {
      boss: true,
      sovereign: bossKey === 'sovereign',
    })
  }

  return {
    seed,
    depth,
    bossKey,
    roster,
    formations,
    enemy,
    start: Number.isInteger(options.start) ? options.start : 0,
    power: options.power ?? 1,
    favor: options.favor ?? bossKey !== 'trial',
    breakOn: options.breakOn ?? BREAK_BOSSES.has(bossKey),
    partyIds: ids,
  }
}

function makeBattle(plan) {
  return createBattle(plan.formations, clone(plan.enemy), {
    roster: plan.roster.map((row) => ({ ...row })),
    schemaGauges: plan.roster.length === 1,
    favor: !!plan.favor,
    break: !!plan.breakOn,
    power: plan.power,
    start: plan.start,
  })
}

function damageOf(battle) {
  return battle.team.reduce((n, row) => n + (row.dealt ?? 0), 0)
}

function snapshot(session) {
  const s = session.battle
  const elapsed = Math.max(0, s.time || 0)
  const damage = damageOf(s)
  const dps = elapsed > 0 ? Math.round((damage / elapsed) * 10) / 10 : 0
  const graded = s.result ? tacticalGrade(s, { boss: session.plan.bossKey !== 'dummy', sovereign: session.plan.bossKey === 'sovereign' }) : null
  const grade = graded?.grade ?? ''
  const status = session.paused && !s.result ? 'paused' : s.result ?? 'fighting'
  const party = s.team.map((p) => ({
    name: p.name,
    hp: p.hp,
    max: p.max,
    atb: Math.round(p.atb * 1000) / 1000,
    slots: p.slots,
    role: p.role,
    roleIndex: roleIndex(p.role),
  }))
  const fields = {
    partyCount: party.length,
    enemyHp: s.foe.hp,
    enemyMax: s.enemy.max,
    enemyStagger: s.foe.stagger,
    enemyChain: s.foe.chain,
    enemyPhase: s.foe.phase,
    dangerCast: s.foe.move?.danger && !s.foe.stagger ? 1 : 0,
    castRemain: castTime(s),
    surge: s.surge ?? 0,
    surgeReady: surgeReady(s) ? 1 : 0,
    paradigm: s.active + 1,
    paradigmIndex: s.active,
    dps,
    gradeScore: grade === 'S' ? 4 : grade === 'A' ? 3 : grade === 'B' ? 2 : grade === 'C' ? 1 : 0,
    elapsed,
    status: STATUS_CODE[status] ?? 0,
    paused: session.paused ? 1 : 0,
    seed: session.plan.seed,
    depth: session.plan.depth,
    sharedCharge: session.sharedCharge,
    lean: partyLean(s) === 'sin' ? 1 : 0,
  }
  for (let i = 0; i < MAX_PARTY; i++) {
    const p = party[i]
    fields['p' + i + 'Hp'] = p?.hp ?? 0
    fields['p' + i + 'Max'] = p?.max ?? 0
    fields['p' + i + 'Atb'] = p?.atb ?? 0
    fields['p' + i + 'Role'] = p?.roleIndex ?? 0
  }
  return {
    ...fields,
    party,
    partyHp: party.map((p) => p.hp),
    partyAtb: party.map((p) => p.atb),
    partyRoles: party.map((p) => p.role),
    enemyName: s.enemy.name,
    paradigmName: s.deck[s.active]?.name ?? '',
    grade,
    statusText: status,
    result: s.result,
    bossKey: session.plan.bossKey,
    dangerCastName: fields.dangerCast ? s.foe.move?.name ?? '' : '',
    stagger: { staggered: !!s.foe.stagger, stagger: s.foe.stagger, chain: s.foe.chain },
  }
}

function resetFight(session, plan, options) {
  session.plan = plan
  session.options = options
  session.battle = makeBattle(plan)
  session.paused = false
  session.acc = 0
  session.sharedCharge = 0
  session.held = {}
}

function applyInputs(session, inputs = {}) {
  if (inputs.restart) {
    resetFight(session, session.plan, session.options)
    return true
  }
  if (inputs.nextBoss) {
    const options = { ...session.options, boss: nextBossKey(session.plan.bossKey) }
    if (session.plan.partyIds) options.party = session.plan.partyIds
    const next = resolveEncounter(options)
    resetFight(session, next, options)
    return true
  }
  const s = session.battle
  if (typeof inputs.paused === 'boolean') session.paused = inputs.paused
  else if (inputs.pause && !session.held.pause) session.paused = !session.paused

  const ally = Number(inputs.allySurge ?? inputs.allyCharge ?? 0)
  if (ally) {
    session.sharedCharge += ally
    s.surge = Math.min(s.surgeMax ?? 100, (s.surge ?? 0) + ally)
  }

  if (inputs.paradigm != null) {
    const slot = Number(inputs.paradigm) - 1
    if (Number.isInteger(slot)) shift(s, slot)
  } else if (inputs.shift != null) {
    const slot = Number(inputs.shift)
    if (Number.isInteger(slot)) shift(s, slot)
  }
  if (inputs.commit) commit(s)
  if (inputs.sentry) sentry(s)
  if (inputs.surge && surgeReady(s)) fireSurge(s)
  session.held = { pause: !!inputs.pause, surge: !!inputs.surge }
  return false
}

function advance(session, dt) {
  if (session.paused || session.battle.result) return session
  session.acc += Math.max(0, Math.min(0.25, Number(dt) || 0))
  while (session.acc + 1e-9 >= STEP && !session.battle.result && !session.paused) {
    combatStep(session.battle)
    session.acc -= STEP
  }
  return session
}

export function createSpawnSession(options = {}) {
  const plan = resolveEncounter(options)
  const session = {
    options: { ...options },
    plan,
    battle: makeBattle(plan),
    paused: false,
    acc: 0,
    sharedCharge: 0,
    held: {},
    step(dt, inputs) {
      if (applyInputs(session, inputs)) return session
      return advance(session, dt)
    },
    getRenderState() {
      return snapshot(session)
    },
  }
  active = session
  return session
}

export function step(dt, inputs) {
  if (!active) createSpawnSession()
  return active.step(dt, inputs)
}

export function getRenderState() {
  if (!active) createSpawnSession()
  return active.getRenderState()
}

export function getActiveSession() {
  return active
}

export { STEP, roles }

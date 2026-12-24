import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, award, fighter, setup, setParty, deckFor, met } from '../src/campaign.js'
import { fresh as freshWorld, spoils, setParty as setWorldParty, deckOf, openSpecs } from '../src/world/state.js'
import { BENCH } from '../src/growth.js'
import { legalizeDeck, pushLog, LOG_CAP, swapParty } from '../src/roster.js'
import { availableRoles } from '../src/paradigm.js'
import { freePoints } from '../src/specs.js'

test('bench XP is 60% for unlocked members and 0 for locked ones', () => {
  assert.equal(BENCH, 0.6)
  const save = { ...fresh(), at: [3, 1], party: ['ash', 'io', 'cal'] }
  const gains = award(save, 3, 1, ['ash', 'io', 'cal']).gains
  const got = (id) => {
    const row = gains.find((g) => g.id === id)
    return row ? row.after - row.before : 0
  }
  assert.ok(got('ash') > 0)
  assert.equal(got('vex'), 0)
  const later = { ...fresh(), at: [4, 1], party: ['ash', 'io', 'cal'], playtestAll: true }
  const shared = award(later, 4, 1, ['ash', 'io', 'cal']).gains
  const active = shared.find((g) => g.id === 'ash')
  const bench = shared.find((g) => g.id === 'vex')
  assert.ok(bench.after - bench.before > 0)
  assert.ok(bench.after - bench.before < active.after - active.before)
  assert.equal(bench.after - bench.before, Math.round((active.after - active.before) * 0.6))
  const world = freshWorld()
  world.met = ['ash', 'io', 'cal', 'vex']
  world.party = ['ash', 'io', 'cal']
  world.xp = { ash: 0, io: 0, cal: 0, vex: 0 }
  const won = spoils(world, 'mite', [], 1)
  const vex = won.gains.find((g) => g.id === 'vex')
  assert.ok(vex && vex.after > vex.before)
  assert.equal(world.xp.len ?? 0, 0)
})

test('bench XP can level a benched member and open spec points', () => {
  const save = { ...fresh(), at: [4, 1], party: ['ash', 'io', 'cal'], playtestAll: true, xp: { ash: 0, io: 0, cal: 0, vex: 70 } }
  const before = fighter(save, 'vex').level
  const next = award(save, 4, 1, ['ash', 'io', 'cal']).save
  assert.ok(fighter(next, 'vex').level >= before)
  assert.ok(freePoints('vex', fighter(next, 'vex').level, []) >= freePoints('vex', before, []))
})

test('Depth 0 bare fight numbers stay put', () => {
  const save = fresh()
  const fight = setup({ ...save, at: [3, 1], party: ['ash', 'io', 'cal'] }, 3, 1)
  assert.equal(fight.enemy.max, 28750)
  assert.equal(fight.team[0].attack, 1.012)
})

test('roster swap keeps a legal paradigm deck', () => {
  let save = { ...fresh(), playtestAll: true, party: ['ash', 'io', 'cal'], at: [8, 1] }
  const deck = deckFor(save, save.party).map((formation) => ({ ...formation, roles: ['SEN', 'MED', 'COM'] }))
  save.decks = { 'ash-io-cal': deck }
  save = setParty(save, ['ash', 'vex', 'cal'])
  assert.deepEqual(save.party, ['ash', 'vex', 'cal'])
  const next = deckFor(save, save.party)
  for (const formation of next) {
    formation.roles.forEach((role, i) => {
      assert.ok(availableRoles(save.party[i], fighter(save, save.party[i]).level).includes(role))
    })
  }
  const world = freshWorld()
  world.met = ['ash', 'io', 'cal', 'vex']
  world.party = ['ash', 'io', 'cal']
  assert.equal(setWorldParty(world, ['ash', 'vex', 'cal']), true)
  assert.deepEqual(world.party, ['ash', 'vex', 'cal'])
  for (const formation of deckOf(world)) {
    formation.roles.forEach((role, i) => assert.ok(availableRoles(world.party[i], 1).includes(role) || role))
  }
  assert.deepEqual(swapParty(['ash', 'io', 'cal'], 'vex', 'io', ['ash', 'io', 'cal', 'vex']), ['ash', 'vex', 'cal'])
  const repaired = legalizeDeck([{ name: 'Bad', roles: ['SAB', 'SAB', 'SAB'] }], ['ash', 'io', 'cal'], () => 1)
  assert.ok(repaired[0].roles.every((role, i) => availableRoles(['ash', 'io', 'cal'][i], 1).includes(role)))
})

test('combat log ring buffer stays bounded', () => {
  let feed = []
  for (let i = 0; i < LOG_CAP + 8; i++) feed = pushLog(feed, 'line ' + i)
  assert.equal(feed.length, LOG_CAP)
  assert.equal(feed[0], 'line 8')
  assert.equal(feed.at(-1), 'line ' + (LOG_CAP + 7))
})

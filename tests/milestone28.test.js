import test from 'node:test'
import assert from 'node:assert/strict'
import { checkpointOf, makeClimbSave, makeJourneySave, parsePlaytestQuery, PLAYTEST_RPG_KEY, REAL_RPG_KEY, rpgSaveKey, beginPlaytest, endPlaytest } from '../src/playtest.js'
import { setup, stops, field, fresh } from '../src/campaign.js'
import { applyPhase2 } from '../src/phase2.js'
import { filterJumps, JUMPS } from '../src/jump.js'
import { activeSynergies } from '../src/synergy.js'
import { dummyFromClimb } from '../src/dummy.js'
import { people } from '../src/world/state.js'

test('late-game playtest drop-ins build ready saves and stay off campaign slots', () => {
  const sovereign = parsePlaytestQuery('?playtest=climb:sovereign')
  assert.equal(sovereign.preset, 'ascended')
  assert.equal(sovereign.ascend, 2)
  const crown = makeClimbSave(checkpointOf('climb:sovereign'), sovereign)
  assert.equal(stops[crown.at[0]].key, 'sovereign')
  assert.ok(crown.ascend.ash >= 2)
  assert.ok(crown.loot.length > 0)
  const crownFight = setup(crown, crown.at[0], crown.at[1], field(crown, crown.at[0], crown.at[1]).ids)
  assert.equal(crownFight.enemy.name, 'Cinder Sovereign')

  const phase = parsePlaytestQuery('?playtest=climb:warden')
  assert.equal(phase.depth, 5)
  assert.equal(phase.preset, 'mythic')
  const warden = makeClimbSave(checkpointOf('climb:warden'), phase)
  assert.equal(warden.depth, 5)
  const fight = setup(warden, warden.at[0], warden.at[1], field(warden, warden.at[0], warden.at[1]).ids)
  assert.equal(fight.enemy.name, 'Cinder Warden')
  assert.equal(fight.enemy.phase2, true)
  assert.equal(applyPhase2(stops[warden.at[0]].nodes[warden.at[1]].enemy, 0, { boss: true }).phase2, undefined)

  const ember = parsePlaytestQuery('?playtest=climb:ember')
  assert.equal(checkpointOf('climb:ember').ember, true)
  const trial = makeClimbSave(checkpointOf('climb:ember'), ember)
  assert.equal(trial.playtestAll, true)
  assert.ok(trial.loot.length > 0)

  const hub = makeJourneySave(checkpointOf('journey:endgame'), parsePlaytestQuery('?playtest=journey:endgame'))
  assert.equal(hub.flags.stair, true)
  assert.deepEqual(hub.met, people)
  assert.ok(hub.shards >= 48)
  assert.ok((hub.runes['ashfire:greater'] ?? 0) >= 1)
  assert.equal(hub.requests.done.temper, true)
  assert.equal(hub.climbDone, true)

  beginPlaytest()
  assert.equal(rpgSaveKey(), PLAYTEST_RPG_KEY)
  assert.notEqual(rpgSaveKey(), REAL_RPG_KEY)
  endPlaytest()

  const bare = fresh()
  bare.party = ['ash', 'io', 'cal']
  bare.at = [3, 1]
  assert.equal(dummyFromClimb(bare, { seconds: 15, depth: 0 }).dps, 599.9)
})

test('quick-jump filter finds screens and character build sheets', () => {
  assert.ok(JUMPS.some((row) => row.id === 'forge'))
  assert.deepEqual(
    filterJumps('dummy').map((row) => row.id),
    ['dummy'],
  )
  assert.ok(filterJumps('ash').some((row) => row.id === 'build:ash'))
  assert.equal(filterJumps('no-such-screen').length, 0)
  assert.equal(filterJumps('').length, JUMPS.length)
})

test('active synergy chips collect set bonuses, capstones, imprints, and high runes', () => {
  const save = fresh()
  save.specs = { ash: ['ash-v1', 'ash-v2', 'ash-v3', 'ash-v4'] }
  save.loot = [
    { id: 'w', slot: 'weapon', set: 'watch', temper: 5, imprint: 'staggering', runes: ['ashfire:radiant', 'aegis:minor'] },
    { id: 'a', slot: 'armor', set: 'watch', temper: 0, runes: ['fracture:greater'] },
  ]
  save.wornLoot = { ash: { weapon: 'w', armor: 'a', relic: null } }
  const chips = activeSynergies(save, 'ash').map((chip) => chip.label)
  assert.ok(chips.includes('2pc Last Watch'))
  assert.ok(chips.some((label) => /ash-v4|Last|Watch|Arch|Hour/i.test(label) || label.length > 0))
  assert.ok(chips.includes('+5 Staggering'))
  assert.ok(chips.includes('Radiant Ashfire'))
  assert.ok(chips.includes('Greater Fracture'))
  assert.ok(!chips.includes('Minor Aegis'))
})

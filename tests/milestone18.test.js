import test from 'node:test'
import assert from 'node:assert/strict'
import { order, fresh as freshClimb, fighter as climbFighter, setup, setParty, award, temperLootMax, imprintLoot, lockAffix, rerollLoot, convertLoot, wearLoot, restore as restoreClimb } from '../src/campaign.js'
import { people, fresh as freshWorld, fighter as worldFighter, battle, setParty as setWorldParty, spoils, restore as restoreWorld } from '../src/world/state.js'
import { dummyFromClimb, dummyFromWorld } from '../src/dummy.js'
import { partyMatrix } from '../src/matrix.js'
import { campHtml } from '../src/camp.js'
import { legalizeDeck, swapParty } from '../src/roster.js'
import { defaultDeck, deckFor } from '../src/campaign.js'
import { looks } from '../src/world/people.js'
import { names } from '../src/world/script.js'
import { vows } from '../src/world/data.js'
import { rollItem } from '../src/loot.js'
import { addRune, socketRune } from '../src/runes.js'
import { fuseAllReady } from '../src/forge.js'
import { noteFight, bountyReady } from '../src/bounties.js'
import { noteMastery } from '../src/mastery.js'
import { gauntletWaves, noteGauntlet } from '../src/gauntlet.js'
import { rollTrial, noteTrial, trialScore, applyTrialMod } from '../src/trial.js'
import { exportBuildCode, parseBuildCode, exportSaveJson, importSaveJson } from '../src/codes.js'
import { restoreRpg } from '../src/rpg.js'
import { maps } from '../src/world/maps.js'
import { makeJourneySave } from '../src/playtest.js'

const seven = ['ash', 'io', 'cal', 'vex', 'nia', 'rue', 'len']

test('every climber has a name, portrait, vows, and a working fighter', () => {
  assert.deepEqual(order, seven)
  assert.deepEqual(people, seven)
  for (const id of seven) {
    assert.ok(names[id], id)
    assert.ok(looks[id], id)
    assert.equal(vows[id].length, 3)
    const climb = freshClimb()
    const world = freshWorld()
    world.xp[id] = 40
    assert.ok(climbFighter(climb, id).max > 0)
    assert.ok(worldFighter(world, id).attack > 0)
  }
})

test('any three of the seven can lead a party on Saltfoot, the climb, and the dummy', () => {
  for (const leader of seven) {
    const rest = seven.filter((id) => id !== leader)
    const party = [leader, rest[0], rest[1]]
    let climb = { ...freshClimb(), playtestAll: true, party: ['ash', 'io', 'cal'], at: [8, 1] }
    climb = setParty(climb, party)
    assert.deepEqual(climb.party, party)
    const fight = setup(climb, 3, 1, party)
    assert.equal(fight.team.length, 3)
    assert.ok(fight.team.every((member) => member.name && member.home))
    const dummy = dummyFromClimb(climb, { seconds: 15, depth: 0 })
    assert.equal(dummy.party.length, 3)
    const matrix = partyMatrix(climb, party, climbFighter, deckFor(climb, party))
    assert.equal(matrix.rows.length, 3)
    assert.ok(matrix.rows.every((row) => row.name))

    const world = freshWorld()
    world.met = [...seven]
    world.party = ['ash', 'io', 'cal']
    world.flags.cal = true
    assert.equal(setWorldParty(world, party), true)
    assert.deepEqual(world.party, party)
    assert.equal(battle(world, 'mite').team.length, 3)
    assert.equal(dummyFromWorld(world, { seconds: 15, depth: 0 }).party.length, 3)
    assert.match(campHtml(world, seven), new RegExp(names[leader]))
    const swapped = swapParty(['ash', 'io', 'cal'], leader, 'io', seven)
    assert.ok(swapped.includes(leader))
    const deck = legalizeDeck(defaultDeck(party), party, () => 8)
    assert.equal(deck.length, 6)
  }
})

test('a journey party can drop Ash and still restore', () => {
  const save = makeJourneySave('journey:saltfoot', { party: ['vex', 'nia', 'len'], preset: 'baseline', level: 8 })
  assert.deepEqual(save.party, ['vex', 'nia', 'len'])
  const back = restoreWorld(JSON.stringify(save), maps)
  assert.deepEqual(back.party, ['vex', 'nia', 'len'])
  assert.ok(worldFighter(back, 'vex').max > 0)
})

test('forge chain locks, rerolls, tempers, imprints, sockets, fuses, and converts', () => {
  let save = freshClimb()
  save.coins = 400
  save.shards = 80
  save.setTokens = 1
  const weapon = rollItem({ seed: 11, id: 'chain-1', slot: 'weapon', rarity: 'rare', ilvl: 4, set: 'watch' })
  save.loot = [weapon]
  save = lockAffix(save, 'chain-1', 0)
  assert.equal(save.loot[0].affixLock, 0)
  const locked = structuredClone(save.loot[0].affixes[0])
  save = rerollLoot(save, 'chain-1', 19)
  assert.deepEqual(save.loot[0].affixes[0], locked)
  save = temperLootMax(save, 'chain-1')
  assert.equal(save.loot[0].temper, 5)
  save = imprintLoot(save, 'chain-1', 'warded')
  assert.equal(save.loot[0].imprint, 'warded')
  addRune(save, 'ashfire:minor', 4)
  assert.equal(socketRune(save, 'chain-1', 0, 'ashfire:minor'), true)
  assert.equal(save.loot[0].runes[0], 'ashfire:minor')
  assert.ok(fuseAllReady(save) >= 1)
  assert.ok((save.runes['ashfire:greater'] ?? 0) >= 1)
  save = convertLoot(save, 'chain-1', 'armor')
  assert.equal(save.loot[0].slot, 'armor')
  assert.equal(save.loot[0].imprint, 'warded')
  save = wearLoot(save, 'vex', 'armor', 'chain-1')
  assert.equal(save.wornLoot.vex.armor, 'chain-1')
})

test('journey and climb victories feed bench XP, bounties, mastery, and a save round trip', () => {
  const world = freshWorld()
  world.met = [...seven]
  world.party = ['vex', 'nia', 'len']
  world.flags.stair = true
  const before = world.xp.ash ?? 0
  const fight = battle(world, 'mite')
  const won = spoils(world, 'mite', fight.team, 0)
  assert.ok(won.gains.some((gain) => gain.id === 'vex' && gain.after > gain.before))
  assert.ok((world.xp.ash ?? 0) >= before)

  let climb = { ...freshClimb(), playtestAll: true, party: ['rue', 'cal', 'len'], depth: 2 }
  const benchBefore = climbFighter(climb, 'ash').level
  climb = award(climb, 3, 1, climb.party).save
  assert.ok(climbFighter(climb, 'ash').level >= benchBefore)
  noteFight(climb, { win: true, depth: 2, staggers: 3, boss: true, ids: climb.party })
  assert.equal(bountyReady(climb, 'depth2'), true)
  noteMastery(climb, { win: true, depth: 2, staggers: 3, boss: true, ids: climb.party })
  const json = exportSaveJson(world)
  const restored = importSaveJson(json, (text) => restoreRpg(text, maps))
  assert.deepEqual(restored.party, ['vex', 'nia', 'len'])
  const climbBack = restoreClimb(JSON.stringify(climb))
  assert.deepEqual(climbBack.party, ['rue', 'cal', 'len'])
})

test('gauntlet, seeded trial, and build codes round-trip', () => {
  const waves = gauntletWaves()
  assert.equal(waves.length, 8)
  const save = { ...freshClimb(), playtestAll: true, party: ['nia', 'rue', 'len'] }
  noteGauntlet(save, { wave: 3, depth: 0, cleared: false, seconds: 40 })
  assert.equal(save.gauntletRecords.bestWave, 3)
  const trial = rollTrial('EMBER-42')
  assert.deepEqual(rollTrial('EMBER-42'), trial)
  assert.equal(trial.bosses.length, 3)
  const fight = applyTrialMod(setup(save, trial.bosses[0].s, trial.bosses[0].n, save.party), trial.mod)
  assert.equal(fight.team.length, 3)
  const score = trialScore({ seconds: 24, staggers: 2, waves: 3 })
  assert.equal(noteTrial(save, score), score)
  const code = exportBuildCode(save)
  const parsed = parseBuildCode(code)
  assert.deepEqual(parsed.party, ['nia', 'rue', 'len'])
})

test('Depth 0 bare fight numbers stay put for the opening party', () => {
  const save = freshClimb()
  const fight = setup({ ...save, at: [3, 1], party: ['ash', 'io', 'cal'] }, 3, 1)
  assert.equal(fight.enemy.max, 28750)
  assert.equal(fight.team[0].attack, 1.012)
  const other = setup({ ...save, at: [3, 1], party: ['vex', 'nia', 'len'], playtestAll: true }, 3, 1, ['vex', 'nia', 'len'])
  assert.equal(other.enemy.max, 28750)
  assert.equal(other.team.length, 3)
})

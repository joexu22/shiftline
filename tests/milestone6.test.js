import test from 'node:test'
import assert from 'node:assert/strict'
import { defaultDeck, fits, fresh as freshClimb, restore as restoreClimb, keepDeck, deckFor, saveLoadout, loadLoadout } from '../src/campaign.js'
import { paradigmName, validParadigmDeck, availableRoles, deckStartOf } from '../src/paradigm.js'
import { partyMatrix } from '../src/matrix.js'
import { fighter } from '../src/campaign.js'
import { createBattle } from '../src/combat.js'
import { boss } from '../src/content.js'
import { dummyFromClimb } from '../src/dummy.js'
import { play, unlockAudio } from '../src/sfx.js'
import { settings, toggleMute } from '../src/settings.js'
import { fresh as freshWorld, restore as restoreWorld, saveLoadout as saveWorldLoadout, loadLoadout as loadWorldLoadout, deckOf, keepDeck as keepWorldDeck } from '../src/world/state.js'

test('paradigm names, validation, and learned roles', () => {
  assert.equal(paradigmName(['COM', 'RAV', 'RAV']), 'Relentless Assault')
  assert.equal(paradigmName(['COM', 'SEN', 'MED']), 'Solidarity')
  assert.equal(paradigmName(['COM', 'COM', 'RAV']), 'Bully')
  assert.equal(paradigmName(['COM', 'RAV', 'SEN']), 'Diversity')
  assert.equal(paradigmName(['RAV', 'RAV', 'RAV']), 'Tri-Disaster')
  assert.equal(paradigmName(['SEN', 'SEN', 'MED']), 'Tortoise')
  const ids = ['ash', 'io', 'cal']
  const deck = defaultDeck(ids)
  assert.ok(validParadigmDeck(deck, ids))
  assert.ok(fits(deck, ids))
  deck[0].name = 'My opener'
  assert.ok(fits(deck, ids))
  assert.deepEqual(availableRoles('ash', 1), ['SEN', 'MED'])
  assert.ok(availableRoles('ash', 8).includes('COM'))
})

test('custom decks, starting paradigm, and loadouts persist', () => {
  let save = freshClimb()
  const ids = save.party
  const deck = defaultDeck(ids)
  deck[1].name = 'Glass jaw'
  deck[1].custom = true
  save = keepDeck(save, ids, deck)
  save = { ...save, deckStart: { [ids.join('-')]: 2 } }
  const restored = restoreClimb(JSON.stringify(save))
  assert.equal(deckFor(restored, ids)[1].name, 'Glass jaw')
  assert.equal(deckStartOf(restored, ids), 2)
  const opened = createBattle(deckFor(restored, ids), boss, { roster: ids.map((id) => fighter(restored, id)), start: 2 })
  assert.equal(opened.active, 2)
  assert.equal(opened.team[0].role, deckFor(restored, ids)[2].roles[0])
  save = saveLoadout(restored, 'ash', 0, 'Deck build')
  save = keepDeck(save, ids, defaultDeck(ids))
  save = { ...save, deckStart: { [ids.join('-')]: 0 } }
  save = loadLoadout(save, 'ash', 0)
  assert.equal(deckFor(save, ids)[1].name, 'Glass jaw')
  assert.equal(deckStartOf(save, ids), 2)
  const dummy = dummyFromClimb(save, { seconds: 15, depth: 0 })
  assert.ok(dummy.damage >= 0)

  const world = freshWorld()
  const plan = defaultDeck(world.party)
  plan[0].name = 'Salt line'
  keepWorldDeck(world, plan)
  world.deckStart[world.party.join('-')] = 1
  saveWorldLoadout(world, 'ash', 0, 'Town deck')
  keepWorldDeck(world, defaultDeck(world.party))
  world.deckStart[world.party.join('-')] = 0
  assert.ok(loadWorldLoadout(world, 'ash', 0))
  assert.equal(deckOf(world)[0].name, 'Salt line')
  assert.equal(world.deckStart[world.party.join('-')], 1)
  const again = restoreWorld(JSON.stringify(world))
  assert.equal(deckOf(again)[0].name, 'Salt line')
})

test('party matrix reports coverage, set progress, and alerts', () => {
  const save = freshClimb()
  const deck = defaultDeck(save.party).map((formation) => ({ ...formation, roles: formation.roles.map(() => 'COM') }))
  const matrix = partyMatrix(save, save.party, fighter, deck)
  assert.equal(matrix.rows.length, 3)
  assert.ok(matrix.rows[0].hp > 0)
  assert.ok(matrix.rows[0].atk > 0)
  assert.ok(matrix.coverage.COM > 0)
  assert.equal(matrix.coverage.MED, 0)
  assert.ok(matrix.alerts.some((alert) => alert.includes('No MED')))
  assert.ok(matrix.alerts.some((alert) => alert.includes('No SEN')))
})

test('audio controller stays silent and safe without a browser audio device', () => {
  assert.equal(unlockAudio(), false)
  play('shift')
  play('crit')
  play('clink')
  play('victory')
  play('danger')
  const before = settings.mute
  toggleMute()
  assert.equal(settings.mute, before ? 0 : 1)
  toggleMute()
  assert.equal(settings.mute, before)
})

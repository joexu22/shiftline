import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, setup, stops } from '../src/campaign.js'
import { step } from '../src/combat.js'
import { applyPhase2 } from '../src/phase2.js'
import { codexCounts, codexSearchHtml } from '../src/codex.js'
import { stationTarget } from '../src/stations.js'
const prideBoss = stops.findIndex((stop) => stop.key === 'pride')

test('Depth 1+ bosses enter Phase 2 at half HP and Depth 0 does not', () => {
  const depth0 = setup({ ...fresh(), playtestAll: true, depth: 0 }, prideBoss, 3)
  assert.equal(depth0.enemy.phase2, undefined)
  assert.ok(!depth0.enemy.phases.some((phase) => phase.phase2))

  const save = fresh()
  save.playtestAll = true
  save.depth = 1
  const fight = setup(save, prideBoss, 3)
  assert.equal(fight.enemy.phase2, true)
  assert.ok(fight.enemy.phases.some((phase) => phase.phase2 && phase.at <= 0.5))
  fight.foe.hp = Math.floor(fight.enemy.max * 0.5)
  step(fight)
  assert.equal(fight.foe.phase, 1)
  assert.ok(fight.events.some((event) => event.type === 'phase'))

  const sovereign = stops.findIndex((stop) => stop.key === 'sovereign')
  const crown = setup({ ...fresh(), playtestAll: true, depth: 1 }, sovereign, 0)
  assert.equal(crown.enemy.phase2, true)
  const plain = applyPhase2(stops[sovereign].nodes[0].enemy, 0, { boss: true, sovereign: true })
  assert.equal(plain.phase2, undefined)
})

test('codex keyword search filters rows and counts matches per tab', () => {
  const save = fresh()
  const counts = codexCounts(save, 'sovereign', 1)
  assert.ok(counts.bestiary >= 1)
  assert.equal(counts.sets, 0)
  const html = codexSearchHtml(save, 'bestiary', 1, 'sovereign')
  assert.match(html, /Cinder Sovereign/)
  assert.doesNotMatch(html, /Hollow Watchman/)
  const stagger = codexSearchHtml(save, 'sets', 0, 'stagger')
  assert.match(stagger, /Salt Bell|stagger/i)
  const ash = codexCounts(save, 'Ash', 0)
  assert.ok(ash.capstones >= 1)
})

test('Saltfoot station jumps open the matching town tool or the stair', () => {
  assert.deepEqual(stationTarget('camp'), { kind: 'menu', tab: 'camp' })
  assert.deepEqual(stationTarget('forge'), { kind: 'menu', tab: 'forge' })
  assert.deepEqual(stationTarget('relics'), { kind: 'menu', tab: 'relics' })
  assert.deepEqual(stationTarget('bounties'), { kind: 'menu', tab: 'bounties' })
  assert.deepEqual(stationTarget('stair', { flags: {} }), { kind: 'warp', map: 'town', at: [19, 4], face: 'up' })
  assert.deepEqual(stationTarget('stair', { flags: { stair: true } }), { kind: 'climb' })
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { createBattle, shift, step } from '../src/combat.js'
import { party, deck, boss } from '../src/content.js'
import { TREES, specMods, specPoints, canTake, takeNode, freePoints } from '../src/specs.js'
import { SETS, setMods, resonanceMods, ascendGrowth, maxDepthFor } from '../src/sets.js'
import { rollItem, scaleEnemy, depthPower, DEPTHS, validItem, UNIQUES } from '../src/loot.js'
import { applyBuild, buildMods, sheetOf } from '../src/build.js'
import { fresh as freshWorld, restore as restoreWorld, fighter as worldFighter, wear, give, setDepth, ascend, canAscend, spendSpec } from '../src/world/state.js'
import { fresh as freshClimb, restore as restoreClimb, fighter as climbFighter, ascend as ascendClimb, setDepth as setClimbDepth } from '../src/campaign.js'
import { maps } from '../src/world/maps.js'
import { total } from '../src/growth.js'

test('all seven trees have virtue, sin, feats, and a rule-breaking capstone', () => {
  assert.deepEqual(Object.keys(TREES).sort(), ['ash', 'cal', 'io', 'len', 'nia', 'rue', 'vex'])
  for (const [id, tree] of Object.entries(TREES)) {
    assert.ok(tree.nodes.filter((n) => n.branch === 'virtue').length >= 4, id)
    assert.ok(tree.nodes.filter((n) => n.branch === 'sin').length >= 4, id)
    assert.ok(tree.nodes.filter((n) => n.branch === 'feat').length >= 4, id)
    const cap = tree.nodes.find((n) => n.cost >= 3)
    assert.ok(cap && (cap.shiftStrike || cap.fullSpend || cap.debuffStagger), id)
    const mods = specMods(id, tree.nodes.filter((n) => n.req.length === 0).map((n) => n.id))
    assert.ok(mods.traits.length >= 3)
  }
  assert.equal(specPoints(20, 2), 23)
  assert.ok(freePoints('ash', 20, [], 1) > freePoints('ash', 20, [], 0))
})

test('2pc and 3pc set bonuses apply from named gear', () => {
  const two = setMods({ hand: 'door', coat: 'mail', charm: null })
  assert.ok(two.active.includes('Last Watch 2pc'))
  assert.ok(!two.active.includes('Last Watch 3pc'))
  const three = setMods({ hand: 'bronze', coat: 'mail', charm: 'rambell' })
  assert.ok(three.active.includes('Last Watch 3pc'))
  assert.equal(three.mods.find((m) => m.counterChain)?.counterChain, 8)
  assert.equal(Object.keys(SETS).length, 5)
})

test('named mythic uniques carry combat triggers and stay valid', () => {
  const item = rollItem({ seed: 4, rarity: 'mythic', slot: 'weapon', ilvl: 8, id: 'myth-1' })
  assert.ok(validItem(item))
  assert.ok(UNIQUES[item.unique])
  assert.equal(item.name, UNIQUES[item.unique].name)
  const built = applyBuild({ max: 100, attack: 1, charge: 1, fit: {}, begin: {} }, { shiftStrike: 70, fullSpend: 30, counterChain: 8, debuffStagger: 1 })
  assert.equal(built.shiftStrike, 70)
  assert.equal(built.fullSpend, 30)
})

test('ember resonance needs a matching role, spec, or set and shows on the sheet', () => {
  assert.equal(resonanceMods({ ember: 'cinder', home: 'SEN', second: 'MED', specs: [], sets: [] }), null)
  const hit = resonanceMods({ ember: 'horn', home: 'SEN', second: 'MED', specs: [], sets: [] })
  assert.ok(hit.counterChain)
  const save = freshWorld()
  give(save, 'horn')
  save.embers.horn = 'ash'
  const sheet = sheetOf(worldFighter(save, 'ash'))
  assert.ok(sheet.resonance.some((line) => line.includes('Horn')))
})

test('ascension resets level, raises growth, and unlocks Depth 10', () => {
  const save = freshWorld()
  save.xp.ash = total(20)
  assert.ok(canAscend(save, 'ash'))
  const before = worldFighter(save, 'ash')
  assert.ok(ascend(save, 'ash'))
  assert.equal(worldFighter(save, 'ash').level, 1)
  assert.equal(save.ascend.ash, 1)
  save.xp.ash = total(20)
  const after = worldFighter(save, 'ash')
  assert.ok(after.max > before.max)
  assert.ok(ascendGrowth(1) > 1)
  assert.equal(maxDepthFor(0), 5)
  assert.equal(maxDepthFor(1), 10)
  assert.ok(setDepth(save, 8))
  const climb = freshClimb()
  climb.xp.ash = total(20)
  const next = ascendClimb(climb, 'ash')
  assert.equal(next.ascend.ash, 1)
  assert.equal(climbFighter(next, 'ash').level, 1)
  assert.equal(setClimbDepth(next, 9).depth, 9)
})

test('Depth 0 stays identity and Depth 10 scales harder than Depth 5', () => {
  assert.equal(DEPTHS.at(-1), 10)
  assert.equal(scaleEnemy(boss, 0), boss)
  assert.ok(scaleEnemy({ ...boss }, 10).max > scaleEnemy({ ...boss }, 5).max)
  assert.ok(depthPower(10) > depthPower(5))
  assert.equal(depthPower(0), 1)
})

test('mythic unique combat triggers stay deterministic', () => {
  const roster = party.map((p) => ({ ...p, shiftStrike: 80, fullSpend: 30, counterChain: 8, debuffStagger: 1 }))
  const a = createBattle(deck, boss, { roster })
  const b = createBattle(deck, boss, { roster })
  for (let i = 0; i < 6; i++) {
    step(a)
    step(b)
  }
  assert.ok(shift(a, 1) && shift(b, 1))
  for (let i = 0; i < 30; i++) {
    step(a)
    step(b)
  }
  assert.equal(a.foe.hp, b.foe.hp)
  assert.equal(a.time, b.time)
})

test('old saves without ascend or sets still restore', () => {
  const world = restoreWorld(JSON.stringify({ v: 1, party: ['ash'], map: 'shore', at: [14, 17] }), maps)
  assert.equal(world.ascend.ash, 0)
  assert.equal(world.depth, 0)
  const climb = restoreClimb(JSON.stringify({ v: 1, at: [0, 0] }))
  assert.equal(climb.ascend.ash, 0)
  const dirty = restoreWorld(JSON.stringify({ v: 1, party: ['ash'], ascend: { ash: 99 }, depth: 10 }), maps)
  assert.equal(dirty.ascend.ash, 5)
  assert.equal(dirty.depth, 10)
  const geared = freshWorld()
  give(geared, 'bronze')
  give(geared, 'mail')
  give(geared, 'rambell')
  wear(geared, 'ash', 'hand', 'bronze')
  wear(geared, 'ash', 'coat', 'mail')
  wear(geared, 'ash', 'charm', 'rambell')
  const mods = buildMods(geared, 'ash')
  assert.ok(mods.sets.includes('Last Watch 3pc'))
  geared.xp.ash = total(8)
  assert.ok(spendSpec(geared, 'ash', 'ash-v1'))
})

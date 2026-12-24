import test from 'node:test'
import assert from 'node:assert/strict'
import { createBattle, shift, step, commit, STEP } from '../src/combat.js'
import { party, deck, boss } from '../src/content.js'
import { rng, rollItem, rollDrop, rerollItem, upgradeItem, scaleEnemy, depthPower, validItem, describeItem, salvageValue } from '../src/loot.js'
import { TREES, canTake, takeNode, specMods, specPoints, freePoints, validTaken, KEYSTONES } from '../src/specs.js'
import { applyBuild, sheetOf, buildMods } from '../src/build.js'
import { fresh as freshWorld, restore as restoreWorld, fighter as worldFighter, battle as worldBattle, spoils, wearLoot, salvageLoot, rerollLoot, upgradeLoot, spendSpec, resetSpecs, socketEmber, setDepth, give } from '../src/world/state.js'
import { fresh as freshClimb, restore as restoreClimb, fighter as climbFighter, setup, harvest, wearLoot as wearClimb, spendSpec as spendClimb, setDepth as setClimbDepth, rerollLoot as rerollClimb, upgradeLoot as upgradeClimb, salvageLoot as salvageClimb } from '../src/campaign.js'
import { maps } from '../src/world/maps.js'

test('seeded loot rolls are deterministic and valid', () => {
  const a = rollItem({ seed: 42, id: 'loot-1', ilvl: 4, depth: 2 })
  const b = rollItem({ seed: 42, id: 'loot-1', ilvl: 4, depth: 2 })
  assert.deepEqual(a, b)
  assert.ok(validItem(a))
  assert.ok(describeItem(a).length > 0)
  const other = rollItem({ seed: 43, id: 'loot-1', ilvl: 4, depth: 2 })
  assert.notDeepEqual(a.affixes, other.affixes)
})

test('rarity affix counts and mythic uniques hold', () => {
  for (const rarity of ['common', 'uncommon', 'rare', 'mythic']) {
    const item = rollItem({ seed: 7, rarity, slot: 'weapon', ilvl: 5, id: 'x-' + rarity })
    assert.equal(item.affixes.length, rarity === 'common' ? 1 : rarity === 'uncommon' ? 2 : 3)
    if (rarity === 'mythic') assert.ok(item.unique)
    else assert.equal(item.unique, null)
  }
})

test('forge reroll keeps identity, upgrade raises item level, salvage pays shards', () => {
  const item = rollItem({ seed: 9, rarity: 'rare', slot: 'armor', ilvl: 3, id: 'forge-1' })
  const again = rerollItem(item, 11)
  assert.equal(again.id, item.id)
  assert.equal(again.rarity, 'rare')
  assert.equal(again.ilvl, 3)
  assert.equal(again.slot, 'armor')
  const up = upgradeItem(item, 12)
  assert.equal(up.ilvl, 4)
  assert.ok(salvageValue(item) >= 4)
})

test('Depth 0 leaves an enemy unchanged and higher Depth scales the fight', () => {
  const scaled = scaleEnemy(boss, 0)
  assert.equal(scaled, boss)
  const hard = scaleEnemy({ ...boss, armor: 0.5, ward: { physical: 0.4, magic: 1.4 } }, 3)
  assert.ok(hard.max > boss.max)
  assert.ok(hard.threshold > boss.threshold)
  assert.ok(hard.armor < 0.5)
  assert.ok(hard.ward.physical < 0.4)
  assert.ok(depthPower(3) > 1)
  assert.equal(depthPower(0), 1)
})

test('every character has a Virtue, Sin and feat tree, and points spend cleanly', () => {
  for (const id of Object.keys(TREES)) {
    const tree = TREES[id]
    assert.ok(tree.virtue && tree.sin)
    assert.ok(tree.nodes.some((n) => n.branch === 'virtue'))
    assert.ok(tree.nodes.some((n) => n.branch === 'sin'))
    assert.ok(tree.nodes.some((n) => n.branch === 'feat'))
    const first = tree.nodes.find((n) => n.branch === 'virtue' && n.req.length === 0)
    assert.equal(specPoints(1), 0)
    assert.ok(!canTake(id, first.id, [], 1))
    assert.ok(canTake(id, first.id, [], 3))
    const taken = takeNode(id, first.id, [], 3)
    assert.deepEqual(taken, [first.id])
    assert.ok(freePoints(id, 3, taken) < specPoints(3))
    const mods = specMods(id, taken)
    assert.ok(mods.traits.includes(first.name))
    const locked = tree.nodes.find((n) => n.req.includes(first.id))
    if (locked) assert.ok(!canTake(id, locked.id, [], 10))
  }
  assert.deepEqual(validTaken('ash', ['ash-v2', 'nope', 'ash-v1', 'ash-v1']), ['ash-v1'])
})

test('ember keystones and rolled loot change the computed sheet', () => {
  const save = freshWorld()
  save.xp.ash = 4000
  const before = worldFighter(save, 'ash')
  assert.ok(spendSpec(save, 'ash', 'ash-v1'))
  const specced = worldFighter(save, 'ash')
  assert.ok(specced.max > before.max)
  const item = rollItem({ seed: 21, rarity: 'rare', slot: 'weapon', ilvl: 6, id: 'loot-sheet' })
  save.loot.push(item)
  assert.ok(wearLoot(save, 'ash', 'weapon', item.id))
  const geared = worldFighter(save, 'ash')
  const sheet = sheetOf(geared)
  assert.equal(sheet.hp, geared.max)
  assert.equal(sheet.atk, geared.attack)
  give(save, 'cinder')
  save.embers.cinder = 'ash'
  assert.ok(socketEmber(save, 'ash', 'cinder'))
  const keyed = worldFighter(save, 'ash')
  assert.ok(keyed.attack > geared.attack || keyed.chain > geared.chain)
  assert.ok(KEYSTONES.cinder)
  resetSpecs(save, 'ash')
  assert.deepEqual(save.specs.ash, [])
})

test('journey forge spends coins and shards and can salvage', () => {
  const save = freshWorld()
  save.coins = 400
  save.shards = 10
  const item = rollItem({ seed: 5, rarity: 'uncommon', slot: 'relic', ilvl: 2, id: 'loot-forge' })
  save.loot.push(item)
  const before = structuredClone(save.loot[0])
  assert.ok(rerollLoot(save, item.id, 99))
  assert.equal(save.loot[0].id, before.id)
  assert.ok(save.coins < 400)
  const ilvl = save.loot[0].ilvl
  assert.ok(upgradeLoot(save, item.id, 100))
  assert.equal(save.loot[0].ilvl, ilvl + 1)
  const shards = save.shards
  assert.ok(salvageLoot(save, item.id))
  assert.equal(save.loot.length, 0)
  assert.ok(save.shards > shards)
})

test('journey Depth scales battle numbers and loot can drop from spoils', () => {
  const save = freshWorld()
  const plain = worldBattle(save, 'mite')
  assert.ok(setDepth(save, 4))
  const deep = worldBattle(save, 'mite')
  assert.ok(deep.enemy.max > plain.enemy.max)
  assert.ok(deep.power > plain.power)
  save.depth = 5
  let dropped = 0
  for (let i = 0; i < 12; i++) {
    const haul = spoils(save, 'mite', worldBattle(save, 'mite').team, 0.99)
    if (haul.loot) dropped++
  }
  assert.ok(dropped > 0)
  assert.ok(save.loot.every(validItem))
})

test('combat hooks stay deterministic and change chain, stagger, shift and overheal', () => {
  const roster = party.map((p) => ({ ...p, chain: 1.5, hold: 0.8, stagger: 1.5, staggerCharge: 1.2, overheal: true, shiftBonus: { haste: 6, chain: 12 } }))
  const a = createBattle(deck, boss, { roster })
  const b = createBattle(deck, boss, { roster })
  assert.equal(a.staggerBonus, 4.5)
  shift(a, 1)
  shift(b, 1)
  a.time = 1
  b.time = 1
  // Recreate and actually shift after time has advanced.
  const live = createBattle(deck, boss, { roster })
  for (let i = 0; i < 8; i++) step(live)
  assert.ok(shift(live, 1))
  assert.ok(live.buffs.haste >= 6)
  const medic = createBattle(deck, boss, { roster: party.map((p) => ({ ...p, overheal: true })) })
  medic.team[0].role = 'MED'
  medic.team[0].atb = 3
  medic.team[0].queued = 1
  const chain = medic.foe.chain
  step(medic)
  assert.ok(medic.foe.chain >= chain)
  const plain = createBattle()
  const copy = createBattle()
  for (let i = 0; i < 40; i++) {
    step(plain)
    step(copy)
  }
  assert.equal(plain.foe.hp, copy.foe.hp)
  assert.equal(plain.time, copy.time)
})

test('old journey and climb saves load, and damaged build fields are repaired', () => {
  const oldWorld = {
    v: 1,
    map: 'shore',
    at: [14, 17],
    face: 'up',
    party: ['ash'],
    xp: {},
    hp: {},
    worn: { ash: { hand: 'worn', coat: null, charm: null }, io: { hand: 'wardbook', coat: null, charm: null }, cal: { hand: 'watch', coat: null, charm: null } },
    bag: { broth: 1 },
    trunk: {},
    embers: {},
    vows: { ash: {}, io: {}, cal: {} },
    decks: {},
    flags: {},
    beaten: {},
    seen: {},
    coins: 20,
    grace: 12,
    lamp: null,
    level: 'standard',
    time: 0,
  }
  const world = restoreWorld(JSON.stringify(oldWorld), maps)
  assert.equal(world.depth, 0)
  assert.deepEqual(world.loot, [])
  assert.deepEqual(world.specs.ash, [])
  const dirty = restoreWorld(JSON.stringify({ ...oldWorld, depth: 99, loot: [{ id: 1 }], specs: { ash: ['nope', 'ash-v2'] }, shards: 'x', sockets: { ash: 'cinder' } }), maps)
  assert.equal(dirty.depth, 0)
  assert.deepEqual(dirty.loot, [])
  assert.deepEqual(dirty.specs.ash, [])
  assert.equal(dirty.sockets.ash, null)

  const climb = restoreClimb(JSON.stringify({ v: 1, at: [0, 0], party: ['ash', 'io', 'cal'] }))
  assert.equal(climb.depth, 0)
  assert.deepEqual(climb.loot, [])
  const round = restoreClimb(JSON.stringify(freshClimb()))
  assert.deepEqual(round, freshClimb())
  const worldRound = restoreWorld(JSON.stringify(freshWorld()), maps)
  assert.deepEqual(worldRound, JSON.parse(JSON.stringify(freshWorld())))
})

test('climb harvest, specs, forge and Depth plug into setup without changing Depth 0', () => {
  let save = freshClimb()
  const base = setup(save, 1, 1)
  assert.equal(base.enemy.depth ?? 0, 0)
  save = setClimbDepth(save, 2)
  const deep = setup(save, 1, 1)
  assert.ok(deep.enemy.max > base.enemy.max)
  save = freshClimb()
  save.xp.ash = 5000
  save = spendClimb(save, 'ash', 'ash-s1')
  assert.ok(climbFighter(save, 'ash').attack > climbFighter(freshClimb(), 'ash').attack)
  const haul = harvest({ ...save, coins: 0, loot: [], lootSeq: 1 }, 1, 1, ['ash'])
  assert.ok(haul.coins > 0)
  save = { ...save, coins: 500, shards: 12, loot: haul.loot ? [haul.loot] : [rollItem({ seed: 3, id: 'loot-1', rarity: 'rare', slot: 'armor', ilvl: 3 })], lootSeq: 2 }
  save = wearClimb(save, 'ash', 'armor', save.loot[0].id)
  assert.equal(save.wornLoot.ash.armor, save.loot[0].id)
  const geared = climbFighter(save, 'ash')
  assert.ok(geared.max >= climbFighter({ ...save, wornLoot: freshClimb().wornLoot }, 'ash').max)
  save = rerollClimb(save, save.loot[0].id, 8)
  save = upgradeClimb(save, save.loot[0].id, 9)
  assert.equal(salvageClimb(save, save.loot[0].id).loot.length, 1)
  save = wearClimb(save, 'ash', 'armor', null)
  save = salvageClimb(save, save.loot[0].id)
  assert.equal(save.loot.length, 0)
})

test('buildMods is empty on a fresh save so existing fighter math stays put', () => {
  const save = freshWorld()
  const mods = buildMods(save, 'ash')
  assert.equal(mods.hp, 0)
  assert.equal(mods.atk, 0)
  const built = applyBuild({ max: 100, attack: 1, charge: 1, fit: { SEN: 1.15 }, begin: {} }, mods)
  assert.equal(built.max, 100)
  const drop = rollDrop({ seed: 1, force: true, id: 'forced', foeLevel: 2, depth: 1 })
  assert.ok(validItem(drop))
  const stream = rng(1)
  assert.equal(typeof stream(), 'number')
  void STEP
  void commit
})

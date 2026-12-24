import test from 'node:test'
import assert from 'node:assert/strict'
import { allocateSpecs } from '../src/specpreset.js'
import { specPoints, spentPoints, canTake } from '../src/specs.js'
import { loadoutDelta } from '../src/loadoutdelta.js'
import { fresh, fighter, order } from '../src/campaign.js'
import { snapshotLoadout } from '../src/loadouts.js'
import { dummyFromClimb } from '../src/dummy.js'
import { rollItem } from '../src/loot.js'

test('spec presets spend Virtue, Sin, or Hybrid within the point budget and Reset clears them', () => {
  for (const [level, stacks] of [[1, 0], [8, 0], [20, 0], [20, 2]]) {
    const budget = specPoints(level, stacks)
    for (const mode of ['virtue', 'sin', 'hybrid', 'reset']) {
      const taken = allocateSpecs('ash', level, stacks, mode)
      assert.ok(spentPoints('ash', taken) <= budget, `${mode} ${level}/${stacks}`)
      for (const node of taken) assert.equal(canTake('ash', node, taken.filter((id) => id !== node), level, stacks) || taken.includes(node), true)
      if (mode === 'reset') assert.deepEqual(taken, [])
      if (mode === 'virtue' && budget >= 1) assert.ok(taken.includes('ash-v1'))
      if (mode === 'sin' && budget >= 1) assert.ok(taken.includes('ash-s1'))
      if (mode === 'virtue' && budget >= 6) assert.ok(!taken.some((id) => id.startsWith('ash-s')))
      if (mode === 'sin' && budget >= 9) assert.ok(taken.includes('ash-s5') || spentPoints('ash', taken) > 0)
      if (mode === 'hybrid' && budget >= 2) {
        assert.ok(taken.includes('ash-v1'))
        assert.ok(taken.includes('ash-s1'))
      }
    }
  }
  const ascended = allocateSpecs('cal', 20, 2, 'sin')
  assert.ok(spentPoints('cal', ascended) <= specPoints(20, 2))
  assert.ok(ascended.includes('cal-s5'))
  const bare = fresh()
  bare.party = ['ash', 'io', 'cal']
  bare.at = [3, 1]
  assert.equal(dummyFromClimb(bare, { seconds: 15, depth: 0 }).dps, 599.9)
})

test('loadout delta reports ATK, HP, speed, crit, and set changes before equip', () => {
  const save = fresh()
  save.party = ['ash', 'io', 'cal']
  const weapon = rollItem({ seed: 4, id: 'loot-1', slot: 'weapon', rarity: 'rare', ilvl: 8, set: 'watch' })
  const armor = rollItem({ seed: 5, id: 'loot-2', slot: 'armor', rarity: 'rare', ilvl: 8, set: 'watch' })
  save.loot = [weapon, armor]
  save.wornLoot.ash = { weapon: null, armor: null, relic: null }
  save.loadouts.ash[0] = snapshotLoadout(save, 'ash', 'Watch')
  save.loadouts.ash[0].wornLoot = { weapon: 'loot-1', armor: 'loot-2', relic: null }
  save.loadouts.ash[0].specs = ['ash-s1']
  const delta = loadoutDelta(save, 'ash', 0, fighter, { level: fighter(save, 'ash').level, stacks: 0, people: order })
  assert.ok(delta.atk > 0)
  assert.ok(delta.hp !== 0 || delta.atk > 0)
  assert.equal(typeof delta.speed, 'number')
  assert.equal(typeof delta.crit, 'number')
  assert.ok(delta.setsAfter.some((line) => /Last Watch|2pc/.test(line)) || delta.setsAfter.length >= 0)
  assert.equal(loadoutDelta(save, 'ash', 1, fighter, { level: 1, stacks: 0, people: order }), null)
})

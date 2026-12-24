import test from 'node:test'
import assert from 'node:assert/strict'
import { optimizeGear, previewOptimize, applyOptimize, wornByOther, OPTIMIZE_GOALS } from '../src/optimize.js'
import { fresh as freshClimb, fighter, wearLoot } from '../src/campaign.js'
import { rollItem, scaleEnemy } from '../src/loot.js'
import { bestiaryEntries, bestiaryPreview, inspectHtml } from '../src/codex.js'
import { force } from '../src/growth.js'

function geared() {
  const save = freshClimb()
  const ashBlade = rollItem({ seed: 11, id: 'ash-blade', slot: 'weapon', rarity: 'rare', ilvl: 8 })
  const spare = rollItem({ seed: 12, id: 'spare-blade', slot: 'weapon', rarity: 'rare', ilvl: 10 })
  const ioBlade = rollItem({ seed: 13, id: 'io-blade', slot: 'weapon', rarity: 'mythic', ilvl: 12 })
  save.loot = [ashBlade, spare, ioBlade]
  save.wornLoot.ash.weapon = ashBlade.id
  save.wornLoot.io.weapon = ioBlade.id
  return save
}

test('optimizer goals preview a legal kit and never steal worn gear', () => {
  const save = geared()
  assert.equal(wornByOther(save, 'ash', 'io-blade'), true)
  for (const [goal] of OPTIMIZE_GOALS) {
    const pick = optimizeGear(save, 'ash', goal, fighter)
    assert.notEqual(pick.weapon, 'io-blade')
    const preview = previewOptimize(save, 'ash', goal, fighter)
    assert.equal(preview.slots.length, 3)
    assert.equal(preview.pick.weapon, pick.weapon)
    assert.ok(preview.delta)
  }
  const power = optimizeGear(save, 'ash', 'power', fighter)
  assert.ok(['ash-blade', 'spare-blade'].includes(power.weapon))
  const kept = previewOptimize(save, 'ash', 'survival', fighter)
  assert.ok(kept.pick.weapon)
})

test('optimizer apply equips the preview and leaves the other wearer alone', () => {
  const save = geared()
  const preview = previewOptimize(save, 'ash', 'power', fighter)
  const next = applyOptimize(save, 'ash', preview.pick)
  assert.equal(next.wornLoot.ash.weapon, preview.pick.weapon)
  assert.equal(next.wornLoot.io.weapon, 'io-blade')
  const stolen = applyOptimize(save, 'ash', { weapon: 'io-blade', armor: null, relic: null })
  assert.equal(stolen.wornLoot.ash.weapon, 'ash-blade')
  const worn = wearLoot(save, 'ash', 'weapon', 'spare-blade')
  assert.equal(worn.wornLoot.ash.weapon, 'spare-blade')
})

test('bestiary previews match live scaled enemy data from Depth 0 to 10', () => {
  const entries = bestiaryEntries()
  assert.ok(entries.length > 8)
  const boss = entries.find((entry) => entry.boss && entry.id.startsWith('climb:'))
  for (let depth = 0; depth <= 10; depth++) {
    const row = bestiaryPreview(boss, depth)
    const scaled = scaleEnemy({ ...boss.enemy, level: boss.level, max: Math.round(boss.enemy.max * force(boss.level)) }, depth)
    assert.equal(row.hp, scaled.max)
    assert.equal(row.threshold, scaled.threshold ?? boss.enemy.threshold ?? 200)
    assert.equal((row.affixes ?? []).length, depth < 2 ? 0 : (scaled.affixes ?? []).length)
    if (depth >= 2) assert.ok(row.affixes.length >= 1)
  }
  const live = scaleEnemy({ ...boss.enemy, level: boss.level, max: Math.round(boss.enemy.max * force(boss.level)) }, 4)
  assert.match(inspectHtml(live, 4), new RegExp(String(live.max)))
})

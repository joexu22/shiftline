import test from 'node:test'
import assert from 'node:assert/strict'
import { gauntletWaves, waveReward, noteGauntlet, validRecords } from '../src/gauntlet.js'
import { exportBuildCode, parseBuildCode, importBuildCode, previewBuildCode, exportSaveJson, importSaveJson } from '../src/codes.js'
import { fresh as freshClimb, restore as restoreClimb, fighter, keepDeck, defaultDeck } from '../src/campaign.js'
import { fresh as freshWorld, restore as restoreWorld } from '../src/world/state.js'
import { restoreRpg } from '../src/rpg.js'
import { maps } from '../src/world/maps.js'
import { rollItem } from '../src/loot.js'
import { realSaves, realSavesUntouched, REAL_RPG_KEY, checkpointOf } from '../src/playtest.js'

test('gauntlet waves, cash-out records, and rising rewards', () => {
  const waves = gauntletWaves()
  assert.equal(waves.length, 8)
  assert.ok(waves.every((wave) => wave.title))
  const early = waveReward(1, 0)
  const late = waveReward(6, 4)
  assert.ok(late.coins > early.coins)
  assert.ok(late.mythic > early.mythic)
  assert.equal(waveReward(3, 0).token, 1)
  const save = freshClimb()
  noteGauntlet(save, { wave: 3, depth: 2, cleared: false, seconds: 40 })
  assert.equal(save.gauntletRecords.bestWave, 3)
  assert.equal(save.gauntletRecords.highestDepth, -1)
  noteGauntlet(save, { wave: 8, depth: 2, cleared: true, seconds: 90 })
  assert.equal(save.gauntletRecords.highestDepth, 2)
  assert.equal(save.gauntletRecords.fastestClear, 90)
  noteGauntlet(save, { wave: 8, depth: 2, cleared: true, seconds: 70 })
  assert.equal(save.gauntletRecords.fastestClear, 70)
  const restored = restoreClimb(JSON.stringify(save))
  assert.equal(restored.gauntletRecords.bestWave, 8)
  assert.equal(validRecords({ bestWave: 99 }).bestWave, 20)
  assert.equal(checkpointOf('climb:gauntlet').gauntlet, true)
})

test('playtest gauntlet records stay off the real save', () => {
  const storage = new Map()
  storage.getItem = (key) => (storage.has(key) ? storage.get(key) : null)
  storage.setItem = (key, value) => storage.set(key, String(value))
  storage.setItem(REAL_RPG_KEY, JSON.stringify(freshWorld()))
  const before = realSaves(storage)
  const play = freshClimb()
  noteGauntlet(play, { wave: 4, depth: 5, cleared: false, seconds: 12 })
  storage.setItem('shiftline-playtest-climb-v1', JSON.stringify(play))
  assert.ok(realSavesUntouched(storage, before))
})

test('build codes export, preview, and reject junk', () => {
  let save = freshClimb()
  save.specs.ash = ['ash-v1']
  save = keepDeck(save, save.party, defaultDeck(save.party))
  const code = exportBuildCode(save)
  assert.ok(code.startsWith('SL1.'))
  assert.equal(parseBuildCode('nope'), null)
  assert.equal(parseBuildCode('SL1.%%%%'), null)
  const preview = previewBuildCode(code)
  assert.equal(preview.party.join('-'), 'ash-io-cal')
  assert.ok(preview.specs >= 1)
})

test('main-save import keeps owned gear only, playtest import can add it', () => {
  const source = freshClimb()
  const item = rollItem({ seed: 4, id: 'coded-1', slot: 'weapon', rarity: 'rare', ilvl: 4 })
  source.loot = [item]
  source.wornLoot.ash.weapon = item.id
  source.specs.ash = ['ash-v1']
  const code = exportBuildCode(source)

  const main = freshClimb()
  main.xp.ash = 0
  main.xp = { ash: 2000, io: 2000, cal: 2000 }
  const safe = importBuildCode(main, code, { playtest: false, levelOf: (id) => fighter(main, id).level, stacksOf: () => 0 })
  assert.equal(safe.ok, true)
  assert.equal(main.loot.length, 0)
  assert.equal(main.wornLoot.ash.weapon, null)
  assert.deepEqual(main.specs.ash, ['ash-v1'])

  const play = freshClimb()
  play.xp = { ash: 2000, io: 2000, cal: 2000 }
  const free = importBuildCode(play, code, { playtest: true, levelOf: (id) => fighter(play, id).level, stacksOf: () => 0 })
  assert.equal(free.ok, true)
  assert.equal(play.loot[0].id, 'coded-1')
  assert.equal(play.wornLoot.ash.weapon, 'coded-1')
  assert.equal(importBuildCode(play, 'SL1.bad', { playtest: true }).ok, false)
})

test('save JSON backup round-trips and rejects damaged text', () => {
  const climb = freshClimb()
  climb.coins = 77
  const back = importSaveJson(exportSaveJson(climb), restoreClimb)
  assert.equal(back.coins, 77)
  assert.equal(importSaveJson('{', restoreClimb), null)
  assert.equal(importSaveJson('{"v":9}', restoreClimb), null)
  const world = freshWorld()
  world.coins = 55
  const rpg = importSaveJson(exportSaveJson(world), (text) => restoreRpg(text, maps))
  assert.equal(rpg.coins, 55)
  assert.equal(restoreWorld(exportSaveJson(world)).coins, 55)
})

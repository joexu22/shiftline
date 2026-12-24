import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, setup } from '../src/campaign.js'
import { step } from '../src/combat.js'
import { fresh as freshWorld } from '../src/world/state.js'
import { loadCampaign, RPG_KEY } from '../src/rpg.js'
import { maps } from '../src/world/maps.js'
import {
  PLAYTEST_RPG_KEY,
  REAL_RPG_KEY,
  beginPlaytest,
  endPlaytest,
  rpgSaveKey,
  slotSaveKey,
  activeSlot,
  setActiveSlot,
  writeStore,
  realSaves,
  realSavesUntouched,
} from '../src/playtest.js'
import { settings, keep, compactNumber, allowSalvage } from '../src/settings.js'

function memory() {
  const data = {}
  return {
    data,
    getItem(key) {
      return this.data[key] ?? null
    },
    setItem(key, value) {
      this.data[key] = String(value)
    },
  }
}

test('three save slots stay independent and the unified save is Slot 1', () => {
  const storage = memory()
  const one = freshWorld()
  one.coins = 11
  const two = freshWorld()
  two.coins = 22
  storage.setItem(RPG_KEY, JSON.stringify(one))
  storage.setItem(slotSaveKey(2), JSON.stringify(two))
  assert.equal(slotSaveKey(1), REAL_RPG_KEY)
  assert.equal(loadCampaign(storage, maps, slotSaveKey(1)).coins, 11)
  assert.equal(loadCampaign(storage, maps, slotSaveKey(2)).coins, 22)
  assert.equal(loadCampaign(storage, maps, slotSaveKey(3)), null)
  setActiveSlot(2, storage)
  assert.equal(activeSlot(storage), 2)
  assert.equal(loadCampaign(storage, maps, slotSaveKey(activeSlot(storage))).coins, 22)
  setActiveSlot(1, storage)
  assert.equal(loadCampaign(storage, maps, slotSaveKey(1)).coins, 11)
})

test('Playtest writes stay off all three campaign slots', () => {
  const storage = memory()
  const one = freshWorld()
  one.coins = 3
  const two = freshWorld()
  two.coins = 7
  storage.setItem(slotSaveKey(1), JSON.stringify(one))
  storage.setItem(slotSaveKey(2), JSON.stringify(two))
  const before = realSaves(storage)
  setActiveSlot(2, storage)
  beginPlaytest()
  assert.equal(rpgSaveKey(), PLAYTEST_RPG_KEY)
  const play = freshWorld()
  play.coins = 99
  writeStore(storage, rpgSaveKey(), JSON.stringify(play))
  endPlaytest()
  assert.ok(realSavesUntouched(storage, before))
  assert.equal(JSON.parse(storage.getItem(PLAYTEST_RPG_KEY)).coins, 99)
  assert.equal(JSON.parse(storage.getItem(slotSaveKey(2))).coins, 7)
})

test('a rematch setup starts the same encounter from a fresh battle', () => {
  const save = fresh()
  save.playtestAll = true
  save.depth = 2
  const first = setup(save, 1, 1)
  for (let i = 0; i < 80; i++) step(first)
  assert.ok(first.time > 0)
  const again = setup(save, 1, 1)
  assert.equal(again.time, 0)
  assert.equal(again.foe.hp, again.enemy.max)
  assert.equal(again.enemy.max, first.enemy.max)
  assert.ok(again.team.every((p) => p.hp === p.max))
  assert.equal(save.depth, 2)
})

test('display settings persist and compact numbers shorten large popups', () => {
  const data = {}
  globalThis.localStorage = {
    getItem(key) {
      return data[key] ?? null
    },
    setItem(key, value) {
      data[key] = String(value)
    },
  }
  keep('reducedMotion', 1)
  keep('compactNumbers', 1)
  keep('confirmSalvage', 1)
  const kept = JSON.parse(data['shiftline-settings-v1'])
  assert.equal(kept.reducedMotion, 1)
  assert.equal(kept.compactNumbers, 1)
  assert.equal(kept.confirmSalvage, 1)
  assert.equal(settings.compactNumbers, 1)
  assert.equal(compactNumber(1420), '1.4k')
  assert.equal(compactNumber(420), '420')
  assert.equal(allowSalvage({ rarity: 'rare' }, () => false), false)
  assert.equal(allowSalvage({ rarity: 'common' }, () => false), true)
  keep('compactNumbers', 0)
  keep('reducedMotion', 0)
  keep('confirmSalvage', 0)
  assert.equal(compactNumber(1420), '1420')
})

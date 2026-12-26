import test from 'node:test'
import assert from 'node:assert/strict'
import { cloneSlot, deleteSlot, firstEmptySlot, renameSlot, slotLabel, snapshotPlaytest, playtestKeysUntouched } from '../src/slots.js'
import { PLAYTEST_RPG_KEY, REAL_RPG_KEY, slotSaveKey, writeStore } from '../src/playtest.js'
import { dangerCounterHint } from '../src/counterhint.js'
import { fresh } from '../src/campaign.js'
import { dummyFromClimb } from '../src/dummy.js'
import { freshRpg, LEGACY_CLIMB_KEY, LEGACY_WORLD_KEY, loadCampaign } from '../src/rpg.js'

function memory() {
  const data = new Map()
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
  }
}

test('save slots rename, clone into an empty slot, and delete without touching playtest keys', () => {
  const storage = memory()
  writeStore(storage, REAL_RPG_KEY, JSON.stringify({ v: 2, party: ['ash'] }))
  writeStore(storage, PLAYTEST_RPG_KEY, JSON.stringify({ v: 2, playtest: true }))
  const before = snapshotPlaytest(storage)
  assert.equal(renameSlot(1, 'Ash watch', storage), 'Ash watch')
  assert.equal(slotLabel(1, storage), 'Ash watch')
  assert.equal(firstEmptySlot(storage), 2)
  assert.equal(cloneSlot(1, storage), 2)
  assert.equal(storage.getItem(slotSaveKey(2)), storage.getItem(REAL_RPG_KEY))
  assert.equal(slotLabel(2, storage), 'Ash watch copy')
  assert.equal(cloneSlot(1, storage), 3)
  assert.equal(cloneSlot(1, storage), null)
  assert.equal(deleteSlot(2, storage), true)
  assert.equal(storage.getItem(slotSaveKey(2)), null)
  assert.equal(storage.getItem(REAL_RPG_KEY) != null, true)
  assert.equal(playtestKeysUntouched(storage, before), true)
  const bare = fresh()
  bare.party = ['ash', 'io', 'cal']
  bare.at = [3, 1]
  assert.equal(dummyFromClimb(bare, { seconds: 15, depth: 0 }).dps, 599.9)
})

test('legacy Slot 1 can be cloned, deleted, and reused without reviving old progress', () => {
  const storage = memory()
  const world = JSON.stringify({ ...freshRpg(), v: 1, coins: 21 })
  const climb = JSON.stringify(fresh())
  storage.setItem(LEGACY_WORLD_KEY, world)
  storage.setItem(LEGACY_CLIMB_KEY, climb)
  assert.equal(firstEmptySlot(storage), 2)
  assert.equal(cloneSlot(1, storage), 2)
  assert.equal(loadCampaign(storage, undefined, slotSaveKey(2)).coins, 21)
  storage.setItem(REAL_RPG_KEY, JSON.stringify({ ...freshRpg(), coins: 200 }))
  assert.equal(deleteSlot(1, storage), true)
  assert.equal(loadCampaign(storage), null)
  assert.equal(storage.getItem(LEGACY_WORLD_KEY), world)
  assert.equal(storage.getItem(LEGACY_CLIMB_KEY), climb)
  assert.equal(firstEmptySlot(storage), 1)
  assert.equal(cloneSlot(2, storage), 1)
  assert.equal(loadCampaign(storage).coins, 21)
})

test('failed writes never report a clone or remove the source label', () => {
  const storage = memory()
  const raw = JSON.stringify(freshRpg())
  storage.setItem(REAL_RPG_KEY, raw)
  renameSlot(1, 'Watch', storage)
  for (const setItem of [() => { throw new Error('QuotaExceededError') }, () => {}]) {
    storage.setItem = setItem
    assert.equal(cloneSlot(1, storage), null)
    assert.equal(firstEmptySlot(storage), 2)
    assert.equal(slotLabel(2, storage), 'Slot 2')
    assert.equal(deleteSlot(1, storage), false)
    assert.equal(slotLabel(1, storage), 'Watch')
    assert.equal(storage.getItem(REAL_RPG_KEY), raw)
  }
})

test('danger-cast counter hints name the boss counter from the climb briefing', () => {
  assert.equal(dangerCounterHint('The Unfallen Arch', 'The Unfallen Arch'), 'Counter: Shift SEN / Guard')
  assert.equal(dangerCounterHint('Hollow Watchman', 'The watchman'), 'Counter: Shift SEN / Guard')
  assert.equal(dangerCounterHint('Cinder Warden', 'Cinder Warden'), 'Counter: Shift SEN / Guard')
  assert.equal(dangerCounterHint('Cinder Sovereign', 'Cinder Sovereign'), 'Counter: Stagger, then Surge')
  assert.match(dangerCounterHint('unknown foe', 'A fight'), /^Counter:/)
})

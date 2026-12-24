import test from 'node:test'
import assert from 'node:assert/strict'
import { cloneSlot, deleteSlot, firstEmptySlot, renameSlot, slotLabel, snapshotPlaytest, playtestKeysUntouched } from '../src/slots.js'
import { PLAYTEST_RPG_KEY, REAL_RPG_KEY, slotSaveKey, writeStore } from '../src/playtest.js'
import { dangerCounterHint } from '../src/counterhint.js'
import { fresh } from '../src/campaign.js'
import { dummyFromClimb } from '../src/dummy.js'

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

test('danger-cast counter hints name the boss counter from the climb briefing', () => {
  assert.equal(dangerCounterHint('The Unfallen Arch', 'The Unfallen Arch'), 'Counter: Shift SEN / Guard')
  assert.equal(dangerCounterHint('Hollow Watchman', 'The watchman'), 'Counter: Shift SEN / Guard')
  assert.equal(dangerCounterHint('Cinder Warden', 'Cinder Warden'), 'Counter: Shift SEN / Guard')
  assert.equal(dangerCounterHint('Cinder Sovereign', 'Cinder Sovereign'), 'Counter: Stagger, then Surge')
  assert.match(dangerCounterHint('unknown foe', 'A fight'), /^Counter:/)
})

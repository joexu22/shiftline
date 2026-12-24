import test from 'node:test'
import assert from 'node:assert/strict'
import { dummyFromClimb, dummyProfileEnemy } from '../src/dummy.js'
import { fresh, restore } from '../src/campaign.js'
import { cleanSeed, noteTrialClear, randomSeed, rollTrial, validTrialLog } from '../src/trial.js'
import { blocksHotkey, typingInField } from '../src/hotkeys.js'

test('standard dummy stays 599.9 and boss profiles scale deterministically', () => {
  const bare = fresh()
  bare.party = ['ash', 'io', 'cal']
  bare.at = [3, 1]
  assert.equal(dummyFromClimb(bare, { seconds: 15, depth: 0 }).dps, 599.9)
  assert.equal(dummyFromClimb(bare, { seconds: 15, depth: 0, profile: 'standard' }).dps, 599.9)
  const depth5 = dummyFromClimb(bare, { seconds: 15, depth: 0, profile: 'depth5' })
  const depth5b = dummyFromClimb(bare, { seconds: 15, depth: 0, profile: 'depth5' })
  const depth10 = dummyFromClimb(bare, { seconds: 15, depth: 0, profile: 'depth10' })
  const sovereign = dummyFromClimb(bare, { seconds: 15, depth: 2, profile: 'sovereign' })
  assert.equal(depth5.dps, depth5b.dps)
  assert.equal(depth5.profile, 'depth5')
  assert.notEqual(depth5.dps, 599.9)
  assert.notEqual(depth10.dps, depth5.dps)
  assert.ok(dummyProfileEnemy('depth10').max > dummyProfileEnemy('depth5').max)
  assert.equal(dummyProfileEnemy('sovereign', 2).name, 'Cinder Sovereign')
  assert.ok(sovereign.dps > 0)
})

test('custom trial seeds stay deterministic and cleared trials keep the better grade and time', () => {
  assert.deepEqual(rollTrial('ASH-77'), rollTrial('ash-77'))
  assert.equal(cleanSeed('sov-99'), 'SOV-99')
  assert.notDeepEqual(rollTrial('ASH-77').bosses.map((boss) => boss.title), rollTrial('SOV-99').bosses.map((boss) => boss.title))
  assert.match(randomSeed(42), /^[A-Z]+-\d+$/)
  const save = fresh()
  noteTrialClear(save, 'ASH-77', { grade: 'B', time: 80 })
  noteTrialClear(save, 'ASH-77', { grade: 'S', time: 90 })
  noteTrialClear(save, 'ash-77', { grade: 'A', time: 70.2 })
  assert.deepEqual(save.trialLog['ASH-77'], { grade: 'S', time: 70.2 })
  const loaded = restore(JSON.stringify(save))
  assert.deepEqual(loaded.trialLog['ASH-77'], { grade: 'S', time: 70.2 })
  assert.deepEqual(validTrialLog({ 'bad seed!': { grade: 'Z', time: -1 } }), {})
})

test('hotkey guard treats focused inputs as typing and leaves buttons free', () => {
  assert.equal(typingInField({ tagName: 'INPUT' }), true)
  assert.equal(typingInField({ tagName: 'TEXTAREA' }), true)
  assert.equal(typingInField({ tagName: 'SELECT' }), true)
  assert.equal(typingInField({ tagName: 'BUTTON' }), false)
  assert.equal(blocksHotkey({ target: { tagName: 'INPUT' } }), true)
  assert.equal(blocksHotkey({ target: { tagName: 'BUTTON' } }), false)
  assert.equal(blocksHotkey({ target: { tagName: 'BUTTON' }, ctrlKey: true }), true)
})

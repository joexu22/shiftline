import test from 'node:test'
import assert from 'node:assert/strict'
import { deckCoverage } from '../src/paradigm.js'
import { clearHunt, huntTarget, huntingPillHtml, pinHunt, validPinnedHunt } from '../src/hunt.js'
import { fresh } from '../src/campaign.js'
import { dummyFromClimb } from '../src/dummy.js'

test('Paradigm Deck role coverage reports full coverage and missing SEN or MED warnings', () => {
  const full = [
    { name: 'Assault', roles: ['COM', 'RAV', 'RAV'] },
    { name: 'Bulwark', roles: ['SEN', 'MED', 'SYN'] },
    { name: 'Disrupt', roles: ['COM', 'SAB', 'SYN'] },
  ]
  const covered = deckCoverage(full)
  assert.equal(covered.covered, 6)
  assert.equal(covered.warnings.length, 0)
  const thin = deckCoverage([{ name: 'Overload', roles: ['RAV', 'RAV', 'RAV'] }])
  assert.equal(thin.roles.find((row) => row.role === 'SEN').have, false)
  assert.equal(thin.roles.find((row) => row.role === 'MED').have, false)
  assert.ok(thin.warnings.some((line) => /No SEN guard slot/.test(line)))
  assert.ok(thin.warnings.some((line) => /No MED heal slot/.test(line)))
  const bare = fresh()
  bare.party = ['ash', 'io', 'cal']
  bare.at = [3, 1]
  assert.equal(dummyFromClimb(bare, { seconds: 15, depth: 0 }).dps, 599.9)
})

test('Pinned Hunt saves one target, jumps to its boss source, and clears', () => {
  let save = fresh()
  save = pinHunt(save, 'mythic', 'afterimage')
  assert.deepEqual(validPinnedHunt(save.pinnedHunt), { kind: 'mythic', id: 'afterimage' })
  const mythic = huntTarget(save.pinnedHunt)
  assert.equal(mythic.name, "Pell's Second Hour")
  assert.equal(mythic.stop >= 0, true)
  assert.match(huntingPillHtml(save), /Hunting/)
  save = pinHunt(save, 'set', 'watch')
  assert.deepEqual(save.pinnedHunt, { kind: 'set', id: 'watch' })
  assert.equal(huntTarget(save.pinnedHunt).name, 'Last Watch')
  save = pinHunt(save, 'set', 'watch')
  assert.equal(save.pinnedHunt, null)
  save = pinHunt(save, 'mythic', 'afterimage')
  save = clearHunt(save)
  assert.equal(save.pinnedHunt, null)
  assert.equal(huntingPillHtml(save), '')
})

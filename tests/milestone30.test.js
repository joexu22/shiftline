import test from 'node:test'
import assert from 'node:assert/strict'
import { exportBuildCode, parseBuildCode, parseBuildQuery, buildShareUrl, importBuildCode } from '../src/codes.js'
import { makeJourneySave, checkpointOf, beginPlaytest, endPlaytest, rpgSaveKey, PLAYTEST_RPG_KEY, REAL_RPG_KEY } from '../src/playtest.js'
import { fanfareFor, victoryCue } from '../src/sfx.js'
import { partyBarState, partyBarHtml } from '../src/partybar.js'
import { fresh as freshWorld, levelIn } from '../src/world/state.js'
import { dummyFromClimb } from '../src/dummy.js'
import { fresh } from '../src/campaign.js'

test('build URLs round-trip a valid SL1 code and reject a broken one', () => {
  const save = makeJourneySave(checkpointOf('journey:endgame'), { preset: 'mythic', level: 16 })
  const code = exportBuildCode(save)
  assert.equal(parseBuildCode(code)?.party.join(','), save.party.join(','))
  const url = buildShareUrl(code, 'https://example.test/play')
  assert.match(url, /[?&]build=SL1\./)
  const parsed = parseBuildQuery(new URL(url).search)
  assert.equal(parsed.raw.party.join(','), save.party.join(','))
  const broken = parseBuildQuery('?build=SL1.not-a-code')
  assert.equal(broken.invalid, true)
  assert.equal(broken.raw, null)
  assert.equal(parseBuildQuery('?playtest=journey:saltfoot'), null)

  const sandbox = makeJourneySave(checkpointOf('journey:endgame'), { preset: 'baseline', level: 20 })
  const loaded = importBuildCode(sandbox, parsed.code, { playtest: true, levelOf: () => 20, stacksOf: () => 1 })
  assert.equal(loaded.ok, true)
  assert.ok(sandbox.loot.length > 0)
  beginPlaytest()
  assert.equal(rpgSaveKey(), PLAYTEST_RPG_KEY)
  assert.notEqual(rpgSaveKey(), REAL_RPG_KEY)
  endPlaytest()

  const bare = fresh()
  bare.party = ['ash', 'io', 'cal']
  bare.at = [3, 1]
  assert.equal(dummyFromClimb(bare, { seconds: 15, depth: 0 }).dps, 599.9)
})

test('S-grade fanfare helper fires for S and stays silent when muted', () => {
  assert.equal(victoryCue('S'), 'sgrade')
  assert.equal(victoryCue('A'), 'victory')
  assert.equal(fanfareFor('S'), 'sgrade')
  assert.equal(fanfareFor('B'), 'victory')
  assert.equal(fanfareFor('S', { mute: true }), null)
  assert.equal(fanfareFor('S', { sound: 0 }), null)
})

test('Saltfoot party bar lists the three active members with level, roles, and ascension', () => {
  const save = freshWorld()
  save.party = ['ash', 'io', 'cal']
  save.ascend = { ash: 2, io: 0, cal: 1 }
  const rows = partyBarState(save, (id) => levelIn(save, id))
  assert.deepEqual(rows.map((row) => row.id), ['ash', 'io', 'cal'])
  assert.equal(rows[0].ascend, 2)
  assert.ok(rows[0].roles.length >= 1)
  const html = partyBarHtml(save, (id) => levelIn(save, id))
  assert.match(html, /data-party-build="ash"/)
  assert.match(html, /Ash/)
  assert.match(html, /★★/)
})

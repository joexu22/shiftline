import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, fighter, nextFrontier, stops } from '../src/campaign.js'
import { ascensionForecast } from '../src/forecast.js'
import { depthMultipliers } from '../src/loot.js'
import { total, CAP } from '../src/growth.js'

test('ascension forecast projects the next stack, growth, spec points, depth, and level 20 power', () => {
  const save = fresh()
  save.xp.ash = total(CAP)
  const forecast = ascensionForecast(save, 'ash', fighter)
  assert.equal(forecast.from, 0)
  assert.equal(forecast.to, 1)
  assert.equal(forecast.growthFrom, 0)
  assert.equal(forecast.growthTo, 8)
  assert.equal(forecast.specPoints, 2)
  assert.equal(forecast.depthFrom, 5)
  assert.equal(forecast.depthTo, 10)
  assert.ok(forecast.hpTo > forecast.hpFrom)
  assert.ok(forecast.atkTo > forecast.atkFrom)
  const again = ascensionForecast(save, 'ash', fighter)
  assert.deepEqual(again, forecast)
  save.ascend.ash = 5
  assert.equal(ascensionForecast(save, 'ash', fighter), null)
})

test('next frontier selects the next uncleared terrace, then the Sovereign', () => {
  const freshSave = fresh()
  assert.equal(stops[nextFrontier(freshSave)].key, 'gate')

  const mid = fresh()
  mid.at = [3, 0]
  assert.equal(stops[nextFrontier(mid)].key, 'wrath')

  const warden = fresh()
  warden.done = true
  warden.sovereignClear = false
  assert.equal(stops[nextFrontier(warden)].key, 'sovereign')

  const sovereign = fresh()
  sovereign.done = true
  sovereign.sovereignClear = true
  assert.equal(stops[nextFrontier(sovereign)].key, 'sovereign')
})

test('depth multipliers rise with Depth and stay at 1 on Depth 0', () => {
  assert.deepEqual(depthMultipliers(0), { xp: 1, shards: 0, mythic: 1 })
  const two = depthMultipliers(2)
  assert.equal(two.xp, 1.24)
  assert.equal(two.shards, 2)
  assert.ok(two.mythic > 1)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import * as campaign from '../src/campaign.js'
import { vows } from '../src/tales.js'

test('story progress survives a reload, and nonsense does not', () => {
  const vow = Object.keys(vows.ash)[0]
  const save = { ...campaign.fresh(), told: { ash: true }, vows: { ash: vow } }
  const back = campaign.restore(JSON.stringify(save))
  assert.deepEqual(back.told, { ash: true })
  assert.deepEqual(back.vows, { ash: vow })
  const bad = campaign.restore(
    JSON.stringify({ ...save, told: { ash: 'yes', nobody: true }, vows: { ash: 'toString', io: 3 } }),
  )
  assert.deepEqual(bad.told, {})
  assert.deepEqual(bad.vows, {})
})

test('a climb saved before the tales existed still loads', () => {
  const { told, vows: none, ...old } = campaign.fresh()
  const back = campaign.restore(JSON.stringify(old))
  assert.deepEqual(back.told, {})
  assert.deepEqual(back.vows, {})
})

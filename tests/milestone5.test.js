import test from 'node:test'
import assert from 'node:assert/strict'
import {
  rollItem,
  rollGrade,
  rerollItem,
  temperItem,
  convertSetItem,
  itemMods,
  describeItem,
  describeAffix,
  affixBounds,
} from '../src/loot.js'
import { noteFight, noteDummy, claimBounty, emptyBounties, rolesOf } from '../src/bounties.js'
import {
  fresh as freshWorld,
  restore as restoreWorld,
  lockAffix,
  rerollLoot,
  temperLoot,
  convertLoot,
  claimContract,
} from '../src/world/state.js'
import {
  fresh as freshClimb,
  restore as restoreClimb,
  lockAffix as lockClimbAffix,
  temperLoot as temperClimb,
  convertLoot as convertClimb,
  claimContract as claimClimb,
  rerollLoot as rerollClimb,
} from '../src/campaign.js'
import { cast } from '../src/campaign.js'
import { realSaves, realSavesUntouched, REAL_RPG_KEY, REAL_WORLD_KEY, REAL_CLIMB_KEY } from '../src/playtest.js'

test('roll percentile and grade follow the affix range', () => {
  const item = rollItem({ seed: 4, rarity: 'rare', slot: 'weapon', ilvl: 4, id: 'grade-1' })
  const affix = item.affixes[0]
  const grade = rollGrade(affix, item)
  const [min, max] = affixBounds(affix.key, item.ilvl, item.rarity)
  assert.equal(grade.min, min)
  assert.equal(grade.max, max)
  assert.ok(grade.pct >= 0 && grade.pct <= 100)
  assert.ok(['S', 'A', 'B', 'C'].includes(grade.grade))
  if (grade.pct >= 90) assert.equal(grade.grade, 'S')
  else if (grade.pct >= 75) assert.equal(grade.grade, 'A')
  else if (grade.pct >= 50) assert.equal(grade.grade, 'B')
  else assert.equal(grade.grade, 'C')
  const line = describeAffix(affix, item)
  assert.match(line, new RegExp(`${grade.pct}% · ${grade.grade}`))
  assert.match(describeItem(item), /% · [SABC]/)
  const floor = { ...affix, value: min }
  assert.equal(rollGrade(floor, item).pct, 0)
  assert.equal(rollGrade(floor, item).grade, 'C')
  const top = { ...affix, value: max }
  assert.equal(rollGrade(top, item).pct, 100)
  assert.equal(rollGrade(top, item).grade, 'S')
})

test('locking one affix keeps it through a seeded reroll', () => {
  const item = rollItem({ seed: 8, rarity: 'rare', slot: 'armor', ilvl: 5, id: 'lock-1' })
  item.affixLock = 0
  const kept = structuredClone(item.affixes[0])
  const again = rerollItem(item, 21)
  assert.deepEqual(again.affixes[0], kept)
  assert.equal(again.affixLock, 0)
  assert.equal(again.id, item.id)
  assert.notDeepEqual(again.affixes.slice(1), item.affixes.slice(1))
  const save = freshWorld()
  save.coins = 400
  save.shards = 20
  save.loot = [structuredClone(item)]
  assert.ok(lockAffix(save, item.id, 1))
  assert.equal(save.loot[0].affixLock, 1)
  const before = structuredClone(save.loot[0].affixes[1])
  assert.ok(rerollLoot(save, item.id, 44))
  assert.deepEqual(save.loot[0].affixes[1], before)
})

test('tempering scales stats and a mythic +5 shows the tempered line', () => {
  let item = rollItem({ seed: 3, rarity: 'mythic', slot: 'relic', ilvl: 6, id: 'temp-1', unique: 'barb' })
  const base = itemMods(item)
  for (let n = 1; n <= 5; n++) {
    item = temperItem(item)
    assert.equal(item.temper, n)
  }
  assert.equal(temperItem(item), null)
  const hot = itemMods(item)
  assert.ok(hot.atk >= base.atk)
  assert.match(describeItem(item), /Mythic Tempered/)
  assert.ok(hot.chain >= base.chain + 0.06 - 1e-9)
  const save = freshWorld()
  save.shards = 40
  save.loot = [rollItem({ seed: 3, rarity: 'rare', slot: 'weapon', ilvl: 4, id: 'temp-2' })]
  for (let n = 0; n < 5; n++) assert.ok(temperLoot(save, 'temp-2'))
  assert.equal(save.loot[0].temper, 5)
  assert.equal(temperLoot(save, 'temp-2'), false)
})

test('set conversion moves a spare piece to another slot', () => {
  const piece = rollItem({ seed: 6, rarity: 'rare', slot: 'weapon', ilvl: 5, id: 'set-a', set: 'watch' })
  const spare = rollItem({ seed: 7, rarity: 'rare', slot: 'armor', ilvl: 5, id: 'set-b', set: 'watch' })
  const moved = convertSetItem(piece, 'relic')
  assert.equal(moved.slot, 'relic')
  assert.equal(moved.set, 'watch')
  const save = freshWorld()
  save.coins = 400
  save.shards = 20
  save.loot = [structuredClone(piece), structuredClone(spare)]
  assert.ok(convertLoot(save, 'set-a', 'relic'))
  assert.equal(save.loot.find((item) => item.id === 'set-a').slot, 'relic')
  assert.equal(save.loot.some((item) => item.id === 'set-b'), false)
  const climb = freshClimb()
  climb.coins = 400
  climb.shards = 20
  climb.setTokens = 1
  climb.loot = [structuredClone(piece)]
  const next = convertClimb(climb, 'set-a', 'armor')
  assert.equal(next.loot[0].slot, 'armor')
  assert.equal(next.setTokens, 0)
})

test('bounty progress, claim, and restore stay on the active save', () => {
  const save = freshWorld()
  save.bounties = emptyBounties()
  noteFight(save, { win: true, depth: 2, staggers: 3, boss: true, roles: rolesOf(['ash', 'io', 'cal'], cast), climb: true })
  noteFight(save, { win: true, depth: 2, climb: true })
  noteFight(save, { win: true, depth: 5, climb: true })
  noteDummy(save)
  assert.ok(save.bounties.progress.depth2 >= 1)
  assert.ok(save.bounties.progress.stagger3 >= 1)
  assert.ok(save.bounties.progress.dummy >= 1)
  assert.equal(save.bounties.progress.streak3, 3)
  const shards = save.shards
  assert.ok(claimContract(save, 'depth2', 9))
  assert.ok(save.shards > shards)
  assert.equal(save.bounties.progress.depth2, 0)
  const restored = restoreWorld(JSON.stringify(save))
  assert.equal(restored.bounties.progress.streak3, 3)
  assert.equal(restored.shards, save.shards)
  const climb = freshClimb()
  noteFight(climb, { win: true, depth: 5, climb: true, staggers: 4 })
  const paid = claimClimb(climb, 'depth5', 5)
  assert.ok(paid.shards > (climb.shards ?? 0))
  const again = restoreClimb(JSON.stringify(paid))
  assert.equal(again.bounties.progress.depth5 ?? 0, 0)
  assert.ok(again.loot.length >= 1)
  lockClimbAffix(again, again.loot[0].id, 0)
  const tempered = temperClimb({ ...again, shards: 20 }, again.loot[0].id)
  assert.equal(tempered.loot[0].temper, 1)
  const rerolled = rerollClimb({ ...tempered, coins: 200, shards: 20 }, tempered.loot[0].id, 3)
  assert.equal(rerolled.loot[0].id, tempered.loot[0].id)
})

test('playtest bounty writes do not touch the real save keys', () => {
  const storage = new Map()
  storage.getItem = (key) => storage.has(key) ? storage.get(key) : null
  storage.setItem = (key, value) => storage.set(key, String(value))
  const real = freshWorld()
  real.coins = 77
  storage.setItem(REAL_RPG_KEY, JSON.stringify(real))
  storage.setItem(REAL_WORLD_KEY, JSON.stringify(real))
  storage.setItem(REAL_CLIMB_KEY, JSON.stringify(freshClimb()))
  const before = realSaves(storage)
  const play = freshWorld()
  noteFight(play, { win: true, depth: 5, climb: true, staggers: 3 })
  claimBounty(play, 'depth2', 2)
  storage.setItem('shiftline-playtest-rpg-v1', JSON.stringify(play))
  assert.ok(realSavesUntouched(storage, before))
  assert.equal(JSON.parse(storage.getItem(REAL_RPG_KEY)).coins, 77)
})

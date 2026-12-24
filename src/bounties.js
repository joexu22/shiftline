// Repeatable bounty contracts. Progress lives on the active save only.
import { rollItem, BAG } from './loot.js'

export const BOUNTIES = [
  { id: 'depth2', name: 'Depth 2 contract', tip: 'Win a fight at Depth 2 or higher.', need: 1, reward: { shards: 4, coins: 40 } },
  { id: 'depth5', name: 'Depth 5 contract', tip: 'Win a fight at Depth 5 or higher.', need: 1, reward: { shards: 8, coins: 80, drop: 'rare' } },
  { id: 'stagger3', name: 'Three breaks', tip: 'Land 3 staggers in one winning fight.', need: 1, reward: { shards: 5, coins: 30 } },
  { id: 'boss-roles', name: 'Full line', tip: 'Defeat a boss with Commando, Ravager, and Sentinel in the party.', need: 1, reward: { shards: 6, coins: 50, token: 1 } },
  { id: 'dummy', name: 'Dummy hour', tip: 'Run the Target Dummy.', need: 1, reward: { shards: 3, coins: 20 } },
  { id: 'streak3', name: 'Climb streak', tip: 'Win 3 climb fights in a row.', need: 3, reward: { shards: 7, coins: 60, drop: 'rare' } },
  { id: 'terrace', name: 'Terrace sweep', tip: 'Win a fight on any terrace at Depth 2 or higher.', need: 1, reward: { shards: 5, coins: 45, token: 1 } },
]

export const emptyBounties = () => ({ progress: {}, claimed: {}, streak: 0 })
export function rolesOf(ids, cast) {
  const set = new Set()
  for (const id of ids ?? []) {
    const person = cast?.[id]
    if (!person) continue
    for (const role of [person.home, person.second, person.third]) if (role) set.add(role)
  }
  return [...set]
}

export function validBounties(raw) {
  const out = emptyBounties()
  if (!raw || typeof raw !== 'object') return out
  for (const bounty of BOUNTIES) {
    const n = raw.progress?.[bounty.id]
    if (Number.isFinite(n) && n > 0) out.progress[bounty.id] = Math.min(bounty.need, Math.round(n))
    if (raw.claimed?.[bounty.id] === true) out.claimed[bounty.id] = true
  }
  if (Number.isFinite(raw.streak) && raw.streak > 0) out.streak = Math.min(99, Math.round(raw.streak))
  return out
}

function bump(save, id, n = 1) {
  save.bounties ??= emptyBounties()
  const bounty = BOUNTIES.find((b) => b.id === id)
  if (!bounty) return
  save.bounties.progress[id] = Math.min(bounty.need, (save.bounties.progress[id] ?? 0) + n)
}

export function noteFight(save, event = {}) {
  save.bounties ??= emptyBounties()
  if (!event.win) {
    save.bounties.streak = 0
    save.bounties.progress.streak3 = 0
    return save
  }
  const depth = event.depth ?? save.depth ?? 0
  if (depth >= 2) bump(save, 'depth2')
  if (depth >= 5) bump(save, 'depth5')
  if ((event.staggers ?? 0) >= 3) bump(save, 'stagger3')
  const roles = new Set(event.roles ?? [])
  if (event.boss && roles.has('COM') && roles.has('RAV') && roles.has('SEN')) bump(save, 'boss-roles')
  if (event.climb) {
    save.bounties.streak = (save.bounties.streak ?? 0) + 1
    save.bounties.progress.streak3 = Math.min(3, save.bounties.streak)
    if (depth >= 2) bump(save, 'terrace')
  }
  return save
}

export function noteDummy(save) {
  save.bounties ??= emptyBounties()
  bump(save, 'dummy')
  return save
}

export function bountyReady(save, id) {
  const bounty = BOUNTIES.find((b) => b.id === id)
  return !!bounty && (save.bounties?.progress?.[id] ?? 0) >= bounty.need
}

export function claimBounty(save, id, seed = 1) {
  const bounty = BOUNTIES.find((b) => b.id === id)
  if (!bounty || !bountyReady(save, id)) return null
  save.bounties ??= emptyBounties()
  save.coins = (save.coins ?? 0) + (bounty.reward.coins ?? 0)
  save.shards = (save.shards ?? 0) + (bounty.reward.shards ?? 0)
  save.setTokens = (save.setTokens ?? 0) + (bounty.reward.token ?? 0)
  let drop = null
  if (bounty.reward.drop && (save.loot?.length ?? 0) < BAG) {
    const seq = save.lootSeq ?? 1
    save.lootSeq = seq + 1
    drop = rollItem({ seed, id: `loot-${seq}`, rarity: bounty.reward.drop, ilvl: 8, depth: save.depth ?? 0 })
    save.loot = [...(save.loot ?? []), drop]
  }
  save.bounties.progress[id] = 0
  if (id === 'streak3') save.bounties.streak = 0
  return { save, drop, reward: bounty.reward }
}

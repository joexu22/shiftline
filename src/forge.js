// Forge batch helpers and HUD badge counts. No DOM.
import { BOUNTIES, bountyReady } from './bounties.js'
import { temperCost } from './loot.js'
import { fuseRunes, parseRune } from './runes.js'

export function fuseReadyCount(save) {
  const bag = { ...(save.runes ?? {}) }
  let fusions = 0
  let moved = true
  while (moved) {
    moved = false
    for (const [id, n] of Object.entries(bag)) {
      const rune = parseRune(id)
      if (!rune || rune.tier === 'radiant' || n < 3) continue
      const times = Math.floor(n / 3)
      bag[id] = n - times * 3
      const next = `${rune.key}:${rune.tier === 'minor' ? 'greater' : 'radiant'}`
      bag[next] = (bag[next] ?? 0) + times
      fusions += times
      moved = true
    }
  }
  return fusions
}

export function fuseAllReady(save) {
  let fused = 0
  let guard = 0
  while (guard++ < 40) {
    const id = Object.keys(save.runes ?? {}).find((key) => {
      const rune = parseRune(key)
      return rune && rune.tier !== 'radiant' && (save.runes[key] ?? 0) >= 3
    })
    if (!id || !fuseRunes(save, id)) break
    fused++
  }
  return fused
}

export function temperPlan(item, shards = 0) {
  let temper = item?.temper | 0
  let cost = 0
  let steps = 0
  while (temper < 5) {
    const next = temperCost({ temper }).shards
    if (cost + next > shards) break
    cost += next
    temper++
    steps++
  }
  return { steps, cost, to: temper }
}

export function hudBadges(save, { party = save.party ?? [], openSpecs, canAscend } = {}) {
  const bounties = BOUNTIES.filter((bounty) => bountyReady(save, bounty.id)).length
  const specs = party.filter((id) => (openSpecs?.(save, id) ?? 0) > 0 || canAscend?.(save, id)).length
  const fuse = fuseReadyCount(save)
  return { bounties, specs, fuse }
}

export function badgeHtml(count) {
  return count > 0 ? `<i class="hud-badge">${count}</i>` : ''
}

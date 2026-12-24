// Forge batch helpers and HUD badge counts. No DOM.
import { BOUNTIES, bountyReady } from './bounties.js'
import { temperCost } from './loot.js'
import { fuseRunes, parseRune, RUNE_TIERS, RUNES, runeId } from './runes.js'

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

export function runeSatchel(save) {
  return Object.keys(RUNES).map((key) => ({
    key,
    name: RUNES[key].name,
    tiers: RUNE_TIERS.map((tier) => {
      const id = runeId(key, tier)
      const count = save?.runes?.[id] ?? 0
      return {
        id,
        tier,
        count,
        fuseReady: count >= 3 && tier !== 'radiant',
      }
    }),
  }))
}

export function runeSatchelHtml(save, filter = null) {
  const rows = runeSatchel(save)
  const head = `<span></span>${RUNE_TIERS.map((tier) => `<b>${tier[0].toUpperCase()}${tier.slice(1)}</b>`).join('')}`
  const body = rows
    .map((row) => {
      const on = filter === row.key ? ' on' : ''
      const cells = row.tiers
        .map(
          (cell) =>
            `<button type="button" data-do="runefilter" data-rune-type="${row.key}" class="${cell.fuseReady ? 'ready' : ''}${on}" aria-pressed="${filter === row.key}">${cell.count}</button>`,
        )
        .join('')
      return `<button type="button" data-do="runefilter" data-rune-type="${row.key}" class="rune-type${on}" aria-pressed="${filter === row.key}">${row.name}</button>${cells}`
    })
    .join('')
  return `<div class="rune-satchel" aria-label="Rune Satchel">${head}${body}</div>`
}

export function runeMatchesFilter(id, filter) {
  if (!filter) return true
  return parseRune(id)?.key === filter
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

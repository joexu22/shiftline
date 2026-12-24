// Inventory and Forge filter and sort. No DOM.
import { rollGrade, slotBase, temperScale } from './loot.js'

export const STASH_FILTERS = [
  ['all', 'All'],
  ['weapon', 'Weapons'],
  ['armor', 'Armor'],
  ['relic', 'Charms'],
  ['set', 'Sets'],
  ['mythic', 'Mythics'],
  ['locked', 'Locked'],
]
export const STASH_SORTS = [
  ['power', 'Power'],
  ['grade', 'Grade'],
  ['rarity', 'Rarity'],
  ['newest', 'Newest'],
]
const RARITY_RANK = { common: 1, uncommon: 2, rare: 3, mythic: 4 }
const GRADE_RANK = { C: 1, B: 2, A: 3, S: 4 }

export function itemPower(item) {
  if (!item) return 0
  const base = slotBase(item)
  const scale = temperScale(item)
  return Math.round(((base.atk ?? 0) + (base.hp ?? 0) / 20 + (base.chg ?? 0)) * scale)
}

export function itemGrade(item) {
  const grades = (item?.affixes ?? []).map((affix) => rollGrade(affix, item).grade)
  return ['S', 'A', 'B', 'C'].find((grade) => grades.includes(grade)) ?? 'C'
}

export function matchesStash(item, filter = 'all') {
  if (!item) return false
  if (filter === 'all') return true
  if (filter === 'weapon' || filter === 'armor' || filter === 'relic') return item.slot === filter
  if (filter === 'set') return !!item.set
  if (filter === 'mythic') return item.rarity === 'mythic'
  if (filter === 'locked') return !!item.locked
  return true
}

export function sortStash(items, sort = 'newest') {
  const list = [...(items ?? [])]
  const index = new Map(list.map((item, i) => [item.id, i]))
  list.sort((a, b) => {
    if (sort === 'power') return itemPower(b) - itemPower(a) || a.id.localeCompare(b.id)
    if (sort === 'grade') return (GRADE_RANK[itemGrade(b)] ?? 0) - (GRADE_RANK[itemGrade(a)] ?? 0) || a.id.localeCompare(b.id)
    if (sort === 'rarity') return (RARITY_RANK[b.rarity] ?? 0) - (RARITY_RANK[a.rarity] ?? 0) || a.id.localeCompare(b.id)
    return (index.get(b.id) ?? 0) - (index.get(a.id) ?? 0)
  })
  return list
}

export function stashView(items, filter = 'all', sort = 'newest', keep = null) {
  return sortStash((items ?? []).filter((item) => matchesStash(item, filter) && (!keep || keep(item))), sort)
}

export function stashControls(filter = 'all', sort = 'newest', upgradesOnly = false) {
  const pills = STASH_FILTERS.map(([key, label]) => `<button data-do="stashfilter" data-filter="${key}" data-k="stash-${key}" aria-pressed="${filter === key}">${label}</button>`).join('')
  const upgrades = `<button data-do="upgradesonly" data-k="stash-upgrades" aria-pressed="${upgradesOnly ? 'true' : 'false'}">Upgrades Only</button>`
  const sorts = STASH_SORTS.map(([key, label]) => `<button data-do="stashsort" data-sort="${key}" data-k="sort-${key}" aria-pressed="${sort === key}">${label}</button>`).join('')
  return `<div class="choices stash-filters">${pills}${upgrades}</div><div class="choices stash-sorts">${sorts}</div>`
}

// Account-wide mastery milestones and their permanent bonuses. No DOM.
import { UNIQUES } from './loot.js'
import { TREES } from './specs.js'
const ORDER = ['ash', 'io', 'cal', 'vex', 'nia', 'rue', 'len']

export const MASTERIES = [
  { id: 'stagger', name: 'First Stagger', tip: 'Stagger an enemy.', bonus: { shards: 0.02 } },
  { id: 'depth3', name: 'Depth 3 Clear', tip: 'Win a fight at Depth 3 or higher.', bonus: { coins: 0.02 } },
  { id: 'depth5', name: 'Depth 5 Clear', tip: 'Win a fight at Depth 5 or higher.', bonus: { power: 0.01 } },
  { id: 'depth10', name: 'Depth 10 Clear', tip: 'Win a fight at Depth 10.', bonus: { mythic: 0.02 } },
  { id: 'ascend', name: 'First Ascension', tip: 'Ascend anyone.', bonus: { hp: 0.01 } },
  { id: 'set3', name: 'Three-Piece Set', tip: 'Wear a full 3-piece gear set.', bonus: { power: 0.01 } },
  { id: 'temper5', name: 'Temper +5', tip: 'Temper a piece to +5.', bonus: { shards: 0.02 } },
  { id: 'mythic3', name: 'Three Mythics', tip: 'Own 3 Mythic uniques.', bonus: { coins: 0.02 } },
  { id: 'mythicall', name: 'Every Mythic', tip: 'Own every Mythic unique.', bonus: { mythic: 0.02 } },
  { id: 'gauntlet4', name: 'Gauntlet Wave 4', tip: 'Clear wave 4 of the Gauntlet.', bonus: { shards: 0.02 } },
  { id: 'gauntlet8', name: 'Gauntlet Clear', tip: 'Clear all 8 Gauntlet bosses.', bonus: { power: 0.01 } },
  { id: 'dummy', name: 'Dummy Benchmark', tip: 'Reach 400 DPS on the Target Dummy.', bonus: { hp: 0.01 } },
  { id: 'virtueboss', name: 'Virtue Boss', tip: 'Clear a boss with a Virtue-leaning party.', bonus: { coins: 0.02 } },
  { id: 'sinboss', name: 'Sin Boss', tip: 'Clear a boss with a Sin-leaning party.', bonus: { shards: 0.02 } },
  { id: 'sovereign', name: 'Sovereign Clear', tip: 'Defeat the Cinder Sovereign.', bonus: { power: 0.01 } },
]

export const emptyMastery = () => ({ unlocked: [], depth: 0, stagger: false, dummyDps: 0, virtueBoss: false, sinBoss: false, sovereign: false })

export function validMastery(raw) {
  const out = emptyMastery()
  if (!raw || typeof raw !== 'object') return out
  const ids = new Set(MASTERIES.map((row) => row.id))
  out.unlocked = Array.isArray(raw.unlocked) ? [...new Set(raw.unlocked.filter((id) => ids.has(id)))] : []
  out.depth = Number.isInteger(raw.depth) ? Math.max(0, Math.min(10, raw.depth)) : 0
  out.stagger = !!raw.stagger
  out.dummyDps = Number.isFinite(raw.dummyDps) ? Math.max(0, raw.dummyDps) : 0
  out.virtueBoss = !!raw.virtueBoss
  out.sinBoss = !!raw.sinBoss
  out.sovereign = !!raw.sovereign
  return out
}

export function partyLean(save, ids = save.party ?? []) {
  let virtue = 0
  let sin = 0
  for (const id of ids) {
    const tree = TREES[id]
    for (const node of save.specs?.[id] ?? []) {
      const branch = tree?.nodes.find((row) => row.id === node)?.branch
      if (branch === 'virtue') virtue++
      if (branch === 'sin') sin++
    }
  }
  if (virtue === sin) return 'even'
  return virtue > sin ? 'virtue' : 'sin'
}

function wornSets(save) {
  const counts = {}
  for (const id of ORDER) {
    for (const slot of ['weapon', 'armor', 'relic']) {
      const item = (save.loot ?? []).find((piece) => piece.id === save.wornLoot?.[id]?.[slot])
      if (item?.set) counts[`${id}:${item.set}`] = (counts[`${id}:${item.set}`] ?? 0) + 1
    }
  }
  return Object.values(counts).some((n) => n >= 3)
}

export function masteryMet(save, id) {
  const mastery = validMastery(save.mastery)
  const uniques = new Set((save.loot ?? []).map((item) => item.unique).filter(Boolean))
  if (id === 'stagger') return mastery.stagger
  if (id === 'depth3') return mastery.depth >= 3
  if (id === 'depth5') return mastery.depth >= 5
  if (id === 'depth10') return mastery.depth >= 10
  if (id === 'ascend') return Object.values(save.ascend ?? {}).some((n) => n > 0)
  if (id === 'set3') return wornSets(save)
  if (id === 'temper5') return (save.loot ?? []).some((item) => (item.temper | 0) >= 5)
  if (id === 'mythic3') return uniques.size >= 3
  if (id === 'mythicall') return uniques.size >= Object.keys(UNIQUES).length
  if (id === 'gauntlet4') return (save.gauntletRecords?.bestWave ?? 0) >= 4
  if (id === 'gauntlet8') return (save.gauntletRecords?.bestWave ?? 0) >= 8
  if (id === 'dummy') return mastery.dummyDps >= 400
  if (id === 'virtueboss') return mastery.virtueBoss
  if (id === 'sinboss') return mastery.sinBoss
  if (id === 'sovereign') return mastery.sovereign || !!save.sovereignClear
  return false
}

export function masteryBonus(save) {
  const unlocked = new Set(validMastery(save?.mastery).unlocked)
  const bonus = { coins: 0, shards: 0, power: 0, hp: 0, mythic: 0 }
  for (const row of MASTERIES) {
    if (!unlocked.has(row.id)) continue
    for (const [key, value] of Object.entries(row.bonus)) bonus[key] += value
  }
  return bonus
}

export function noteMastery(save, event = {}) {
  save.mastery = validMastery(save.mastery)
  if (event.staggers > 0) save.mastery.stagger = true
  if (event.win && Number.isFinite(event.depth)) save.mastery.depth = Math.max(save.mastery.depth, event.depth | 0)
  if (Number.isFinite(event.dummyDps)) save.mastery.dummyDps = Math.max(save.mastery.dummyDps, event.dummyDps)
  if (event.sovereign) save.mastery.sovereign = true
  if (event.win && event.boss) {
    const lean = partyLean(save, event.ids ?? save.party)
    if (lean === 'virtue') save.mastery.virtueBoss = true
    if (lean === 'sin') save.mastery.sinBoss = true
  }
  const fresh = []
  for (const row of MASTERIES) {
    if (save.mastery.unlocked.includes(row.id) || !masteryMet(save, row.id)) continue
    save.mastery.unlocked.push(row.id)
    fresh.push(row)
  }
  return fresh
}

export function masteryProgress(save, id) {
  const mastery = validMastery(save?.mastery)
  const uniques = new Set((save?.loot ?? []).map((item) => item.unique).filter(Boolean))
  if (id === 'depth3') return { have: Math.min(3, mastery.depth), need: 3 }
  if (id === 'depth5') return { have: Math.min(5, mastery.depth), need: 5 }
  if (id === 'depth10') return { have: Math.min(10, mastery.depth), need: 10 }
  if (id === 'mythic3') return { have: Math.min(3, uniques.size), need: 3 }
  if (id === 'mythicall') return { have: uniques.size, need: Object.keys(UNIQUES).length }
  if (id === 'gauntlet4') return { have: Math.min(4, save?.gauntletRecords?.bestWave ?? 0), need: 4 }
  if (id === 'gauntlet8') return { have: Math.min(8, save?.gauntletRecords?.bestWave ?? 0), need: 8 }
  if (id === 'dummy') return { have: Math.min(400, Math.round(mastery.dummyDps)), need: 400 }
  return { have: masteryMet(save ?? {}, id) ? 1 : 0, need: 1 }
}

export function nextMastery(save) {
  const unlocked = new Set(validMastery(save?.mastery).unlocked)
  const open = MASTERIES.filter((row) => !unlocked.has(row.id))
  if (!open.length) return { done: true, unlocked: MASTERIES.length, total: MASTERIES.length }
  const ranked = open
    .map((row) => {
      const progress = masteryProgress(save, row.id)
      return { ...row, ...progress, ratio: progress.need ? progress.have / progress.need : 0 }
    })
    .sort((a, b) => b.ratio - a.ratio || MASTERIES.findIndex((row) => row.id === a.id) - MASTERIES.findIndex((row) => row.id === b.id))
  return { done: false, next: ranked[0], unlocked: unlocked.size, total: MASTERIES.length }
}

export function nextMasteryHtml(save) {
  const state = nextMastery(save)
  if (state.done) return '<button type="button" class="mastery-pill" data-do="mastery">All Masteries Complete</button>'
  return `<button type="button" class="mastery-pill" data-do="mastery">Next Mastery · ${state.next.name} · ${state.next.have}/${state.next.need}</button>`
}

export function masteryHtml(save) {
  const mastery = validMastery(save.mastery)
  const bonus = masteryBonus(save)
  const rows = MASTERIES.map((row) => {
    const done = mastery.unlocked.includes(row.id)
    const reward = Object.entries(row.bonus).map(([key, value]) => `+${Math.round(value * 100)}% ${key}`).join(', ')
    return `<div class="codex-row"><b>${done ? '✓ ' : ''}${row.name}</b><span>${row.tip} · ${reward}</span></div>`
  }).join('')
  return `<p class="fine">${mastery.unlocked.length} of ${MASTERIES.length} · +${Math.round(bonus.coins * 100)}% coins · +${Math.round(bonus.shards * 100)}% shards · +${Math.round(bonus.power * 100)}% power · +${Math.round(bonus.hp * 100)}% HP · +${Math.round(bonus.mythic * 100)}% Mythic weight</p>${rows}`
}

export function masteryToast(rows) {
  if (!rows?.length) return ''
  return `<div class="mastery-toast" role="status">Mastery unlocked: ${rows.map((row) => row.name).join(', ')}</div>`
}

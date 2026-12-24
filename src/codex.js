// Codex pages built from the live data tables.
import { UNIQUES, MYTHIC_TEMPER, DEPTHS, depthPower, depthRewardTip, scaleEnemy, dropChance, rarityOdds, depthCoins, depthXp, IMPRINTS } from './loot.js'
import { stops, levelAt } from './campaign.js'
import { foes } from './world/data.js'
import { force } from './growth.js'
import { SETS, RESONANCE } from './sets.js'
import { FOE_AFFIXES, affixCount } from './foeaffix.js'
import { TREES } from './specs.js'
import { cast, order } from './campaign.js'
import { runeCodexHtml } from './runes.js'

export const CODEX_TABS = [
  ['uniques', 'Mythic Uniques'],
  ['sets', 'Gear Sets'],
  ['resonance', 'Ember Resonance'],
  ['depth', 'Depth & Affixes'],
  ['capstones', 'Spec Capstones'],
  ['bestiary', 'Bestiary'],
  ['runes', 'Runes'],
  ['imprints', 'Imprints'],
]

export function ownedUniques(save) {
  return new Set((save?.loot ?? []).map((item) => item.unique).filter(Boolean))
}

function moveList(enemy) {
  const moves = enemy?.moves
  const list = Array.isArray(moves) ? moves : Object.values(moves ?? {})
  return list.filter((move) => move?.danger || move?.marked || move?.name)
}
export function dangerTells(enemy) {
  return moveList(enemy)
    .filter((move) => move.danger || move.marked)
    .map((move) => move.name)
}
export function bestiaryEntries() {
  const climb = stops.flatMap((stop, s) =>
    stop.nodes.flatMap((node, n) =>
      node.enemy ? [{ id: `climb:${s}:${n}`, group: stop.name, name: node.enemy.name ?? node.title, enemy: node.enemy, level: levelAt(s, n), boss: node.type === 'boss' }] : [],
    ),
  )
  const journey = Object.entries(foes).map(([kind, foe]) => ({
    id: `journey:${kind}`,
    group: 'Journey',
    name: foe.name,
    enemy: { ...foe, kind },
    level: foe.level,
    boss: !!foe.boss,
  }))
  return [...climb, ...journey]
}
export function bestiaryPreview(entry, depth = 0) {
  const level = entry.level ?? 1
  const scaled = scaleEnemy({ ...entry.enemy, level, max: Math.round(entry.enemy.max * force(level)) }, depth)
  const odds = rarityOdds(depth, entry.boss)
  return {
    name: entry.name,
    depth,
    hp: scaled.max,
    power: depthPower(depth),
    threshold: scaled.threshold ?? entry.enemy.threshold ?? 200,
    stagger: scaled.stagger ?? entry.enemy.stagger ?? 9,
    tells: dangerTells(scaled),
    affixes: scaled.affixes ?? [],
    drop: dropChance(depth, entry.boss),
    mythic: odds.mythic ?? 0,
    coins: depthCoins(10, depth) / 10,
    xp: depthXp(10, depth) / 10,
  }
}
export function inspectHtml(enemy, depth = 0) {
  const affixes = (enemy.affixes ?? []).map((affix) => `${affix.name}: ${affix.tip}`).join(' · ') || 'No enemy affixes'
  return `<p><b>${enemy.name}</b> · Depth ${depth}</p>
    <p>HP ${enemy.max} · Power ×${depthPower(depth).toFixed(2)} · Stagger at ${enemy.threshold ?? 200}% · Stagger lasts ${enemy.stagger ?? 9}s</p>
    <p>Danger casts: ${dangerTells(enemy).join(', ') || 'none marked'}</p>
    <p>${affixes}</p>`
}
export function bestiaryHtml(depth = 0) {
  const picks = DEPTHS.map((d) => `<button data-do="codexdepth" data-depth="${d}" aria-pressed="${d === depth}">Depth ${d}</button>`).join('')
  const rows = bestiaryEntries()
    .map((entry) => {
      const row = bestiaryPreview(entry, depth)
      return `<div class="codex-row"><b>${row.name}</b><span>${entry.group} · HP ${row.hp} · Power ×${row.power.toFixed(2)} · Stagger ${row.threshold}% / ${row.stagger}s</span><span>Danger: ${row.tells.join(', ') || 'none'} · ${(row.affixes.map((a) => a.name).join(', ') || 'No affixes')}</span><span>Drop ${Math.round(row.drop * 100)}% · Mythic ${Math.round(row.mythic * 100)}% · Rewards ×${row.coins.toFixed(2)} coins / ×${row.xp.toFixed(2)} XP</span></div>`
    })
    .join('')
  return `<div class="choices">${picks}</div>${rows}`
}

export function codexHtml(save, tab = 'uniques', depth = 0) {
  const owned = ownedUniques(save)
  if (tab === 'sets') {
    return Object.values(SETS)
      .map((set) => `<div class="codex-row"><b>${set.name}</b><span>${set.two.tip}</span><span>${set.three.tip}</span></div>`)
      .join('')
  }
  if (tab === 'resonance') {
    return Object.entries(RESONANCE)
      .map(([id, rule]) => `<div class="codex-row"><b>${id}</b><span>${rule.tip}</span></div>`)
      .join('')
  }
  if (tab === 'depth') {
    const rows = DEPTHS.map((depth) => `<div class="codex-row"><b>Depth ${depth}</b><span>Power ×${depthPower(depth).toFixed(2)} · ${affixCount(depth)} affix${affixCount(depth) === 1 ? '' : 'es'} · ${depthRewardTip(depth)}</span></div>`).join('')
    const affixes = Object.values(FOE_AFFIXES)
      .map((affix) => `<div class="codex-row"><b>${affix.name}</b><span>${affix.tip}</span></div>`)
      .join('')
    return rows + affixes
  }
  if (tab === 'runes') return runeCodexHtml()
  if (tab === 'imprints') {
    return Object.values(IMPRINTS)
      .map((imprint) => `<div class="codex-row"><b>${imprint.name}</b><span>${imprint.tip} Available once a piece is tempered to +5.</span></div>`)
      .join('')
  }
  if (tab === 'bestiary') return bestiaryHtml(depth)
  if (tab === 'capstones') {
    return order
      .map((id) => {
        const tree = TREES[id]
        const caps = tree.nodes.filter((node) => node.id.endsWith('v4') || node.id.endsWith('s5') || node.id.endsWith('f4'))
        return `<div class="codex-row"><b>${cast[id].name} · ${tree.virtue} / ${tree.sin}</b>${caps.map((node) => `<span>${node.branch}: ${node.name}. ${node.tip}</span>`).join('')}</div>`
      })
      .join('')
  }
  return Object.entries(UNIQUES)
    .map(([id, unique]) => `<div class="codex-row"><b>${unique.name}</b><span>${owned.has(id) ? 'Owned' : 'Not yet found'} · ${unique.tip}</span><span>${MYTHIC_TEMPER.tip}</span></div>`)
    .join('')
}

export function codexTabs(tab) {
  return CODEX_TABS.map(([id, label]) => `<button data-do="codextab" data-tab="${id}" aria-pressed="${tab === id}">${label}</button>`).join('')
}

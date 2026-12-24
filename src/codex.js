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
import { phase2Tip } from './phase2.js'
import { mythicSource, targetFarm } from './lore.js'
import { hunterLog } from './records.js'
import { pinHuntButton } from './hunt.js'
import { dangerCounterHint } from './counterhint.js'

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
  return [...new Set(moveList(enemy)
    .filter((move) => move.danger || move.marked)
    .map((move) => move.name))]
}
export function bestiaryEntries() {
  const climb = stops.flatMap((stop, s) =>
    stop.nodes.flatMap((node, n) =>
      node.enemy ? [{ id: `climb:${s}:${n}`, group: stop.name, name: node.enemy.name ?? node.title, enemy: node.enemy, level: levelAt(s, n), boss: node.type === 'boss', hunter: node.type === 'boss' || stop.key === 'sovereign' ? stop.key : null }] : [],
    ),
  )
  const journey = Object.entries(foes).map(([kind, foe]) => ({
    id: `journey:${kind}`,
    group: 'Journey',
    name: foe.name,
    enemy: { ...foe, kind },
    level: foe.level,
    boss: !!foe.boss,
    hunter: foe.boss ? kind : null,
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
    phase2: phase2Tip(scaled, depth, { boss: entry.boss, sovereign: entry.name === 'Cinder Sovereign' }),
    drop: dropChance(depth, entry.boss),
    mythic: odds.mythic ?? 0,
    coins: depthCoins(10, depth) / 10,
    xp: depthXp(10, depth) / 10,
  }
}
function moveEntries(enemy) {
  const moves = enemy?.moves
  if (Array.isArray(moves)) return moves.map((move, i) => [String(i), move])
  return Object.entries(moves ?? {})
}

function tightenedTime(time) {
  return Math.max(1.2, Math.round((time ?? 4) * 0.82 * 10) / 10)
}

export function dangerCadence(enemy, depth = 0) {
  const rows = []
  for (const [key, move] of moveEntries(enemy)) {
    if (!move || !(move.danger || move.marked) || String(key).endsWith('2')) continue
    const phase2Move = enemy?.moves?.[key + '2']
    const showPhase2 = (depth | 0) >= 1 && !!(enemy?.phase2 || phase2Move)
    rows.push({
      name: move.name,
      time: move.time ?? 0,
      phase2Time: showPhase2 ? (phase2Move?.time ?? tightenedTime(move.time)) : null,
    })
  }
  return rows
}

export function inspectHtml(enemy, depth = 0) {
  const affixes = (enemy.affixes ?? []).map((affix) => `${affix.name}: ${affix.tip}`).join(' · ') || 'No enemy affixes'
  const cadence = dangerCadence(enemy, depth)
  const cadenceLine = cadence.length
    ? cadence
        .map((row) => {
          const base = `${row.name} every ${Number(row.time).toFixed(1)}s`
          return row.phase2Time != null ? `${base} · Phase 2 every ${Number(row.phase2Time).toFixed(1)}s` : base
        })
        .join(' · ')
    : 'none marked'
  const counter = dangerTells(enemy).length ? dangerCounterHint(enemy.name) : ''
  return `<p><b>${enemy.name}</b> · Depth ${depth}</p>
    <p>HP ${enemy.max} · Power ×${depthPower(depth).toFixed(2)} · Stagger at ${enemy.threshold ?? 200}% · Stagger lasts ${enemy.stagger ?? 9}s</p>
    <p>Danger casts: ${dangerTells(enemy).join(', ') || 'none marked'}</p>
    <p>Danger cadence: ${cadenceLine}</p>
    ${counter ? `<p>${counter}</p>` : ''}
    <p>${affixes}</p>
    ${enemy.phase2 ? '<p>Phase 2 at 50% HP: tighter danger-cast cadence and Ember Surge.</p>' : ''}`
}
export function bestiaryHtml(depth = 0, save = null) {
  const picks = DEPTHS.map((d) => `<button data-do="codexdepth" data-depth="${d}" aria-pressed="${d === depth}">Depth ${d}</button>`).join('')
  const rows = bestiaryEntries()
    .map((entry) => {
      const row = bestiaryPreview(entry, depth)
      const hunt = entry.hunter ? `<span class="hunter-log">${hunterLog(save, entry.hunter).label}</span>` : ''
      return `<div class="codex-row"><b>${row.name}</b><span>${entry.group} · HP ${row.hp} · Power ×${row.power.toFixed(2)} · Stagger ${row.threshold}% / ${row.stagger}s</span><span>Danger: ${row.tells.join(', ') || 'none'} · ${(row.affixes.map((a) => a.name).join(', ') || 'No affixes')}</span><span>Drop ${Math.round(row.drop * 100)}% · Mythic ${Math.round(row.mythic * 100)}% · Rewards ×${row.coins.toFixed(2)} coins / ×${row.xp.toFixed(2)} XP</span>${row.phase2 ? `<span>${row.phase2}</span>` : ''}${hunt}</div>`
    })
    .join('')
  return `<div class="choices">${picks}</div>${rows}`
}

const hit = (query, text) => !query || String(text).toLowerCase().includes(query)

export function codexCounts(save, query = '', depth = 0) {
  const q = String(query ?? '').trim().toLowerCase()
  const counts = {}
  for (const [tab] of CODEX_TABS) counts[tab] = codexRows(save, tab, depth).filter((row) => hit(q, row)).length
  return counts
}

function codexRows(save, tab, depth) {
  const html = codexHtml(save, tab, depth, '')
  return html.split('<div class="codex-row">').slice(1).map((row) => row.replace(/<[^>]+>/g, ' '))
}

export function codexSearchHtml(save, tab = 'uniques', depth = 0, query = '') {
  const q = String(query ?? '').trim().toLowerCase()
  const html = codexHtml(save, tab, depth, '')
  if (!q) return html
  if (tab === 'bestiary') {
    const picks = html.match(/^<div class="choices">[\s\S]*?<\/div>/)?.[0] ?? ''
    const rows = html.slice(picks.length).split('<div class="codex-row">').slice(1).filter((row) => hit(q, row.replace(/<[^>]+>/g, ' ')))
    return picks + rows.map((row) => '<div class="codex-row">' + row).join('')
  }
  return html
    .split('<div class="codex-row">')
    .slice(1)
    .filter((row) => hit(q, row.replace(/<[^>]+>/g, ' ')))
    .map((row) => '<div class="codex-row">' + row)
    .join('')
}

export function codexHtml(save, tab = 'uniques', depth = 0) {
  const owned = ownedUniques(save)
  if (tab === 'sets') {
    return Object.entries(SETS)
      .map(([id, set]) => `<div class="codex-row"><b>${set.name}</b><span>${set.two.tip}</span><span>${set.three.tip}</span>${pinHuntButton(save, 'set', id)}</div>`)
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
  if (tab === 'bestiary') return bestiaryHtml(depth, save)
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
    .map(([id, unique]) => {
      const lore = mythicSource(id)
      const farm = targetFarm(save, id)
      return `<div class="codex-row"><b>${unique.name}</b><span>${owned.has(id) ? 'Owned' : 'Not yet found'} · ${unique.tip}</span><span>${lore?.lore ?? ''}</span><span>${lore?.source ?? ''}</span><span>${MYTHIC_TEMPER.tip}</span>${farm?.unlocked ? `<button data-do="targetfarm" data-stop="${farm.stop}">Target Farm</button>` : ''}${pinHuntButton(save, 'mythic', id)}</div>`
    })
    .join('')
}

export function codexTabs(tab, counts = null) {
  return CODEX_TABS.map(([id, label]) => `<button data-do="codextab" data-tab="${id}" aria-pressed="${tab === id}">${label}${counts ? ' ' + (counts[id] ?? 0) : ''}</button>`).join('')
}

export function codexSearchBox(query = '') {
  return `<label class="codex-search">Search <input data-codex-search value="${String(query).replace(/"/g, '&quot;')}" placeholder="stagger, crit, sovereign"></label>`
}

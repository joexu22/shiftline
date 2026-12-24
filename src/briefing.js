// Climb map lore and tactical briefings. Reads stops and scaled enemies. No DOM.
import { stops, levelAt } from './campaign.js'
import { dangerTells } from './codex.js'
import { scaleEnemy } from './loot.js'
import { force } from './growth.js'

const LORE = {
  gate: 'The salt stair is still a lesson. Ash learns the fight before the mountain asks for a life.',
  pride: 'Ash held the arch and called the posture humility. The terrace asks someone else to take the hit.',
  envy: 'Io rewrote the infirmary line and called it fairness. The terrace asks the help to land on the one already winning.',
  wrath: 'Cal waited for a clean order and called the delay patience. The terrace asks the chain to be spent while it is still ugly.',
  sloth: 'Vex kept the letter dry and called the wait care. The terrace asks one leave with a full slot unspent.',
  greed: 'Nia closed the second room and called it mercy. The terrace asks one person to stay down long enough for the others to leave.',
  gluttony: 'Rue locked the kitchen and called it temperance. The terrace asks the party to stay at the table while the window is open.',
  lust: 'Len saved the perfect opening and called it honor. The terrace asks a flawed hit to be spent on purpose.',
  warden: 'The Warden keeps the stair. The seven roads meet here, and the climb is only finished if the party can spend what each of them saved.',
  sovereign: 'Past the Warden, the stair keeps a second fire. The Cinder Sovereign is optional, and it asks for the build the climb only hinted at.',
}

const COUNTER = {
  gate: 'Learn one verb at a time. Strike, wall, and mend before the ram.',
  pride: 'Keep a Sentinel ready when the watchman marks a cast.',
  envy: 'Put Favor on the fighter who is already dealing the damage.',
  wrath: 'Spend the chain with Break while the window is still ugly.',
  sloth: 'Leave once with a full slot unspent.',
  greed: 'Let one ally stay down until the road is taken.',
  gluttony: 'Stay on offense while the stagger window is open.',
  lust: 'Spend a flawed hit on purpose instead of waiting for the perfect one.',
  warden: 'Bring Commando, Ravager, and Sentinel, and brace for the marked cast.',
  sovereign: 'Stagger through Cinder pyre, and spend Surge while the crown is open.',
}

export function terraceBriefing(stopIndex, depth = 0) {
  const stop = stops[stopIndex]
  if (!stop) return null
  const bossIndex = stop.nodes.findIndex((node) => node.type === 'boss' || node.enemy)
  const node = stop.nodes[bossIndex] ?? stop.nodes[0]
  return nodeBriefing(stopIndex, Math.max(0, bossIndex), depth, node)
}

export function nodeBriefing(stopIndex, nodeIndex, depth = 0) {
  const stop = stops[stopIndex]
  const node = stop?.nodes?.[nodeIndex]
  if (!stop || !node) return null
  const lore = LORE[stop.key] ?? stop.line
  if (!node.enemy) {
    return {
      title: node.title,
      lore,
      tell: 'No danger cast on this lesson.',
      affixes: 'No enemy affixes.',
      tip: COUNTER[stop.key] ?? 'Learn the verb this node teaches.',
    }
  }
  const level = levelAt(stopIndex, nodeIndex)
  const enemy = scaleEnemy({ ...node.enemy, level, max: Math.round(node.enemy.max * force(level)) }, depth)
  const tells = dangerTells(enemy)
  const affixes = (enemy.affixes ?? []).map((affix) => affix.name).join(', ') || 'No enemy affixes'
  const road = node.enemy.road?.how || node.enemy.road?.text
  return {
    title: node.title,
    lore,
    tell: tells.length ? `Danger cast: ${tells.join(', ')}.` : 'No marked danger cast.',
    affixes: depth >= 2 ? `Depth affixes: ${affixes}.` : 'Depth 0 has no enemy affixes.',
    tip: road || COUNTER[stop.key] || 'Build the chain, then spend the stagger.',
  }
}

export function briefingHtml(brief) {
  if (!brief) return ''
  return `<div class="briefing"><p>${brief.lore}</p><p class="fine"><b>Tactical briefing.</b> ${brief.tell} ${brief.affixes} ${brief.tip}</p></div>`
}

export function briefingCoverage() {
  return stops.map((stop, s) => ({
    key: stop.key,
    terrace: terraceBriefing(s, 0),
    nodes: stop.nodes.map((node, n) => nodeBriefing(s, n, 2)),
  }))
}

// Party synergy spreadsheet. Reads the same fighter and deck data the fight uses.
import { cast } from './campaign.js'
import { fighterBadges } from './identity.js'
import { sheetOf } from './build.js'
import { SETS, wornSetPieces } from './sets.js'
import { TREES } from './specs.js'
import { deckStartOf } from './paradigm.js'
import { synergyChipsHtml } from './synergy.js'
import { rosterAttentionHtml } from './attention.js'

const ROLE_LIST = ['COM', 'RAV', 'SEN', 'MED', 'SYN', 'SAB']

export function partyMatrix(save, ids, fighterOf, deck) {
  const rows = ids.map((id) => {
    const fighter = fighterOf(save, id)
    const sheet = sheetOf(fighter)
    const taken = save.specs?.[id] ?? []
    const tree = TREES[id]
    const virtue = taken.filter((node) => tree?.nodes.find((n) => n.id === node)?.branch === 'virtue').length
    const sin = taken.filter((node) => tree?.nodes.find((n) => n.id === node)?.branch === 'sin').length
    const capstones = taken
      .map((node) => tree?.nodes.find((n) => n.id === node))
      .filter((node) => node && (node.cost >= 3 || node.shiftStrike || node.fullSpend))
      .map((node) => node.name)
    const loot = ['weapon', 'armor', 'relic'].map((slot) => (save.loot ?? []).find((item) => item.id === save.wornLoot?.[id]?.[slot])).filter(Boolean)
    const sets = wornSetPieces(save.worn?.[id] ?? {}, loot)
    const magicFit = Math.max(sheet.fit.RAV ?? 0, sheet.fit.SAB ?? 0, sheet.fit.SYN ?? 0)
    const guard = Math.max(sheet.fit.SEN ?? 0, 0.75)
    return {
      id,
      name: cast[id]?.name ?? fighter.name,
      level: sheet.level,
      ascend: sheet.ascend ?? 0,
      hp: sheet.hp,
      atk: sheet.atk,
      mag: sheet.atk * magicFit,
      def: guard,
      spd: sheet.chargePerSec,
      crit: Math.round((0.05 + Math.max(0, (sheet.fit.RAV ?? 1) - 1) * 0.4 + Math.max(0, sheet.chain - 1) * 0.15) * 100),
      sets,
      resonance: sheet.resonance,
      virtue,
      sin,
      lean: virtue === sin ? 'Even' : virtue > sin ? 'Virtue' : 'Sin',
      capstones,
      traits: sheet.traits,
    }
  })
  const coverage = Object.fromEntries(ROLE_LIST.map((role) => [role, deck.reduce((n, formation) => n + formation.roles.filter((r) => r === role).length, 0)]))
  const alerts = []
  for (const role of ['COM', 'RAV', 'SEN', 'MED']) {
    if (!coverage[role]) alerts.push(`No ${role} anywhere in the paradigm deck.`)
  }
  for (const row of rows) {
    for (const [setId, n] of Object.entries(row.sets)) {
      if (n === 2) alerts.push(`${row.name} is one piece from ${SETS[setId]?.name ?? setId} 3/3.`)
    }
  }
  const strikers = rows.filter((row) => row.traits.some((trait) => /strike|Shift/i.test(trait)) || row.capstones.length)
  if (strikers.length && rows.some((row) => row.resonance.length)) {
    alerts.push(`${strikers[0].name}'s capstone lines up with an active ember resonance. Shift often to cash it in.`)
  }
  if (rows.every((row) => row.lean === 'Virtue')) alerts.push('The party leans Virtue. A Sin capstone would open a second damage plan.')
  if (rows.every((row) => row.lean === 'Sin')) alerts.push('The party leans Sin. A Virtue line would add sustain.')
  const start = deckStartOf(save, ids)
  return { rows, coverage, alerts, start, startName: deck[start]?.name ?? deck[0]?.name ?? '' }
}

export function matrixHtml(matrix, save = null, fighterOf = null) {
  const strip = save && fighterOf ? rosterAttentionHtml(save, fighterOf) : ''
  const head = `<div class="matrix-row head"><span>Fighter</span><span>Lv</span><span>HP</span><span>ATK</span><span>MAG</span><span>DEF</span><span>SPD</span><span>Crit</span><span>Lean</span></div>`
  const rows = matrix.rows
    .map(
      (row) => `<div class="matrix-row"><b>${row.name}</b>${fighterBadges({ home: cast[row.id]?.home, second: cast[row.id]?.second, third: cast[row.id]?.third, virtue: row.virtue, sin: row.sin, ascend: row.ascend }).html}<span>${row.level}${row.ascend ? ' · A' + row.ascend : ''}</span><span>${row.hp}</span><span>${row.atk.toFixed(2)}</span><span>${row.mag.toFixed(2)}</span><span>${row.def.toFixed(2)}</span><span>${row.spd.toFixed(2)}</span><span>${row.crit}%</span><span>${row.lean === 'Virtue' ? 'V' : row.lean === 'Sin' ? 'S' : 'Even'} ${row.virtue}/${row.sin}</span>
      <small>${Object.entries(row.sets).map(([id, n]) => `${SETS[id]?.name ?? id} ${n}/3`).join(' · ') || 'No set pieces'} · ${row.resonance.join(' · ') || 'No resonance'} · ${row.capstones.join(' · ') || 'No capstone'}</small>
      ${save ? synergyChipsHtml(save, row.id) : ''}</div>`,
    )
    .join('')
  const cover = Object.entries(matrix.coverage)
    .map(([role, n]) => `${role} ${n}`)
    .join(' · ')
  return `${strip}<div class="matrix">${head}${rows}</div>
    <p class="fine">Role coverage across the deck: ${cover}. Opens on ${matrix.startName}.</p>
    ${matrix.alerts.map((alert) => `<p class="fine alert">${alert}</p>`).join('') || '<p class="fine">No synergy alerts.</p>'}`
}

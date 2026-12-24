// Dummy A/B deltas and loadout shootout ranking. No DOM.
export function dummyDelta(baseline, current) {
  if (!baseline || !current) return null
  const pct = (from, to) => (from ? Math.round(((to - from) / from) * 1000) / 10 : 0)
  const row = (key, better = 'high') => {
    const delta = Math.round(((current[key] ?? 0) - (baseline[key] ?? 0)) * 10) / 10
    const change = pct(baseline[key] ?? 0, current[key] ?? 0)
    const up = better === 'high' ? delta > 0 : delta < 0
    return { delta, pct: change, up, flat: delta === 0 }
  }
  return {
    dps: row('dps'),
    damage: row('damage'),
    staggers: row('staggers'),
    fastest: row('fastest', 'low'),
    heal: row('heal'),
    mitigated: row('mitigated'),
  }
}

export function deltaStripHtml(delta) {
  if (!delta) return ''
  const bit = (label, row, suffix = '') => {
    if (!row) return ''
    const sign = row.delta > 0 ? '+' : ''
    const tone = row.flat ? '' : row.up ? 'up' : 'down'
    return `<em class="${tone}">${label} ${sign}${row.delta}${suffix} (${sign}${row.pct}%)</em>`
  }
  return `<p class="fine dummy-delta">${bit('DPS', delta.dps)} ${bit('Damage', delta.damage)} ${bit('Staggers', delta.staggers)} ${bit('Time-to-stagger', delta.fastest, 's')} ${bit('Heal', delta.heal)} ${bit('Mitigation', delta.mitigated)}</p>`
}

export function shootoutRows(save, { seconds, depth, run, applySlot }) {
  const rows = []
  for (let slot = 0; slot < 3; slot++) {
    const names = (save.party ?? []).map((id) => save.loadouts?.[id]?.[slot]?.name).filter(Boolean)
    if (!names.length) continue
    let next = structuredClone(save)
    for (const id of save.party ?? []) {
      if (next.loadouts?.[id]?.[slot]) next = applySlot(next, id, slot)
    }
    const report = run(next, { seconds, depth })
    rows.push({ slot: slot + 1, name: names.join(' / '), dps: report.dps, damage: report.damage, staggers: report.staggers, report })
  }
  return rows.sort((a, b) => b.dps - a.dps || b.damage - a.damage || a.slot - b.slot)
}

export function compShootoutRows(save, { seconds, depth, run, applyComp }) {
  const rows = []
  for (let slot = 0; slot < 3; slot++) {
    const pack = save.comps?.[slot]
    if (!pack) continue
    const next = structuredClone(save)
    if (!applyComp(next, pack)) continue
    const report = run(next, { seconds, depth })
    rows.push({
      slot: slot + 1,
      name: pack.name,
      party: (pack.party ?? []).join(', '),
      dps: report.dps,
      staggers: report.staggers,
      fastest: report.fastest,
      survival: report.taken ?? 0,
      held: report.result !== 'defeat',
      report,
    })
  }
  return rows.sort(
    (a, b) =>
      b.dps - a.dps ||
      b.staggers - a.staggers ||
      (a.fastest ?? 999) - (b.fastest ?? 999) ||
      a.survival - b.survival ||
      a.slot - b.slot,
  )
}

export function compShootoutHtml(rows) {
  if (!rows?.length) return '<p class="fine">Save a party comp to run a shootout.</p>'
  return `<table class="shootout"><thead><tr><th>Rank</th><th>Comp</th><th>Party</th><th>DPS</th><th>Staggers</th><th>Time-to-stagger</th><th>Survival</th></tr></thead><tbody>${rows
    .map(
      (row, i) =>
        `<tr><td>${i + 1}</td><td>${row.name}</td><td>${row.party}</td><td>${row.dps}</td><td>${row.staggers}</td><td>${row.fastest == null ? '—' : row.fastest.toFixed(2) + 's'}</td><td>${row.held ? 'Held' : 'Fell'} · ${row.survival} taken</td></tr>`,
    )
    .join('')}</tbody></table>`
}

export function shootoutHtml(rows) {
  if (!rows?.length) return '<p class="fine">Save a loadout to run a shootout.</p>'
  return `<table class="shootout"><thead><tr><th>Rank</th><th>Slot</th><th>Build</th><th>DPS</th><th>Damage</th><th>Staggers</th></tr></thead><tbody>${rows
    .map((row, i) => `<tr><td>${i + 1}</td><td>${row.slot}</td><td>${row.name}</td><td>${row.dps}</td><td>${row.damage}</td><td>${row.staggers}</td></tr>`)
    .join('')}</tbody></table>`
}

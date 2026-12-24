// Fight summaries from a finished battle. Reads combat state; does not drive it.
import { contributionHtml } from './contrib.js'
export const RUN_CAP = 10

export function summarizeFight(state, { title = 'Fight', depth = 0, win = false } = {}) {
  const time = Math.max(0.05, state?.time ?? 0)
  const team = state?.team ?? []
  const events = state?.events ?? []
  const rows = team.map((fighter, i) => {
    const heal = events.filter((e) => e.type === 'heal' && e.source === i).reduce((n, e) => n + (e.heal ?? 0) + (e.overflow ?? 0), 0)
    const stagger = events
      .filter((e) => e.type === 'hit' && e.source === i && (e.role === 'RAV' || e.role === 'SAB'))
      .reduce((n, e) => n + (e.damage ?? 0), 0)
    return {
      name: fighter.name ?? 'Fighter',
      damage: Math.round(fighter.dealt ?? 0),
      heal: Math.round(heal),
      stagger: Math.round(stagger),
    }
  })
  const damage = rows.reduce((n, row) => n + row.damage, 0)
  return {
    title: String(title).slice(0, 40),
    depth: depth | 0,
    win: !!win,
    time: Math.round(time * 10) / 10,
    dps: Math.round((damage / time) * 10) / 10,
    staggers: state?.stats?.staggers ?? 0,
    shifts: state?.stats?.shifts ?? 0,
    damage,
    rows,
    grade: null,
  }
}

export function validRuns(raw) {
  if (!Array.isArray(raw)) return []
  return raw
    .filter((run) => run && typeof run === 'object' && typeof run.title === 'string')
    .slice(0, RUN_CAP)
    .map((run) => ({
      title: run.title.slice(0, 40),
      depth: Number.isFinite(run.depth) ? run.depth : 0,
      win: run.win === true,
      time: Number.isFinite(run.time) ? run.time : 0,
      dps: Number.isFinite(run.dps) ? run.dps : 0,
      staggers: Number.isFinite(run.staggers) ? run.staggers : 0,
      shifts: Number.isFinite(run.shifts) ? run.shifts : 0,
      damage: Number.isFinite(run.damage) ? run.damage : 0,
      grade: ['S', 'A', 'B', 'C'].includes(run.grade) ? run.grade : null,
      rows: Array.isArray(run.rows)
        ? run.rows.slice(0, 3).map((row) => ({
            name: String(row?.name ?? 'Fighter').slice(0, 16),
            damage: Number.isFinite(row?.damage) ? row.damage : 0,
            heal: Number.isFinite(row?.heal) ? row.heal : 0,
            stagger: Number.isFinite(row?.stagger) ? row.stagger : 0,
          }))
        : [],
    }))
}

export function recordRun(save, summary) {
  save.runs = [summary, ...validRuns(save.runs)].slice(0, RUN_CAP)
  return save
}

const bar = (value, top) => `<i class="share"><u style="width:${top ? Math.round((value / top) * 100) : 0}%"></u></i>`

export function breakdownHtml(summary) {
  if (!summary) return ''
  const top = Math.max(1, ...summary.rows.map((row) => row.damage))
  return `<div class="breakdown"><h3>Fight breakdown</h3>
    <p>${summary.win ? 'Victory' : 'Defeat'} · ${summary.title} · Depth ${summary.depth} · ${summary.time}s · ${summary.dps} DPS · ${summary.staggers} staggers · ${summary.shifts} shifts</p>
    ${summary.rows
      .map((row) => `<div class="break-row"><b>${row.name}</b><span>${row.damage} dmg</span>${bar(row.damage, top)}<span>${row.heal} heal · ${row.stagger} stagger</span></div>`)
      .join('')}${contributionHtml(summary.rows)}</div>`
}

export function runsHtml(runs) {
  const list = validRuns(runs)
  if (!list.length) return '<p class="fine">No fights logged yet.</p>'
  return list
    .map(
      (run) => `<div class="codex-row"><b>${run.win ? 'Won' : 'Lost'} · ${run.title}${run.grade ? ' · Grade ' + run.grade : ''}</b><span>Depth ${run.depth} · ${run.time}s · ${run.dps} DPS · ${run.staggers} staggers · ${run.shifts} shifts · ${run.damage} damage</span></div>`,
    )
    .join('')
}

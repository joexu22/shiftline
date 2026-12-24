// Ascension forecast shown before a climb or journey reincarnation. No DOM writes.
import { CAP, total } from './growth.js'
import { ASCEND_CAP, ascendGrowth, maxDepthFor } from './sets.js'

const pct = (stacks) => Math.round((ascendGrowth(stacks) - 1) * 100)

function projected(save, id, stacks, fighter) {
  const next = structuredClone(save)
  next.xp = { ...(next.xp ?? {}), [id]: total(CAP) }
  next.ascend = { ...(next.ascend ?? {}), [id]: stacks }
  const body = fighter(next, id)
  return { hp: body.max, atk: body.attack }
}

export function ascensionForecast(save, id, fighter) {
  const stacks = save.ascend?.[id] ?? 0
  if (stacks >= ASCEND_CAP) return null
  const next = stacks + 1
  const before = projected(save, id, stacks, fighter)
  const after = projected(save, id, next, fighter)
  return {
    from: stacks,
    to: next,
    growthFrom: pct(stacks),
    growthTo: pct(next),
    specPoints: 2,
    depthFrom: maxDepthFor(stacks),
    depthTo: maxDepthFor(next),
    hpFrom: before.hp,
    hpTo: after.hp,
    atkFrom: before.atk,
    atkTo: after.atk,
  }
}

export function ascensionForecastHtml(forecast) {
  if (!forecast) return '<p class="fine">Ascension is capped at 5 stacks.</p>'
  return `<div class="ascend-forecast"><b>Ascension Forecast</b>
    <p>Stack ${forecast.from} → ${forecast.to} · Growth +${forecast.growthFrom}% → +${forecast.growthTo}% · +${forecast.specPoints} Spec Points</p>
    <p>Max Depth ${forecast.depthFrom} → ${forecast.depthTo}</p>
    <p>Level 20 HP ${forecast.hpFrom} → ${forecast.hpTo} · ATK ${forecast.atkFrom.toFixed(3)} → ${forecast.atkTo.toFixed(3)}</p></div>`
}

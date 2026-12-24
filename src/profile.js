// Character Virtue/Sin profile and alignment meter. No DOM.
import { TREES } from './specs.js'
import { cast } from './campaign.js'
import { roles } from './content.js'

export const PROFILES = {
  ash: {
    terrace: 'Pride',
    hook: 'Held the south gate alone and would not let Pell take the watch. The town burned while the gate stood.',
  },
  io: {
    terrace: 'Envy',
    hook: 'Rewrote the infirmary book so the chorus lived and Maren died unvisited.',
  },
  cal: {
    terrace: 'Wrath',
    hook: 'Waited for a clean shot until the cloth hall was already quiet. The order was perfect, and late.',
  },
  vex: {
    terrace: 'Sloth',
    hook: 'Kept the evacuation letter dry through the storm and arrived after the seam blew.',
  },
  nia: {
    terrace: 'Avarice',
    hook: 'Emptied the second room so the ward would have only her hands, then spent the last vial on a stranger.',
  },
  rue: {
    terrace: 'Gluttony',
    hook: 'Locked a full kitchen on the night the battle was already won. The weak died temperate.',
  },
  len: {
    terrace: 'Lust',
    hook: 'Let three ugly chances pass so the oath would stay clean. The perfect strike came after Ivo went quiet.',
  },
}

export function alignmentMeter(id, taken = []) {
  const tree = TREES[id]
  let virtue = 0
  let sin = 0
  for (const nodeId of taken ?? []) {
    const node = tree?.nodes.find((row) => row.id === nodeId)
    if (node?.branch === 'virtue') virtue += node.cost
    else if (node?.branch === 'sin') sin += node.cost
  }
  const spent = virtue + sin
  const sinPct = spent ? Math.round((sin / spent) * 100) : 50
  const virtuePct = 100 - sinPct
  const lean = !spent ? 'Even' : sinPct > 55 ? tree.sin : sinPct < 45 ? tree.virtue : 'Even'
  return { virtue, sin, spent, virtuePct, sinPct, lean, virtueName: tree?.virtue ?? 'Virtue', sinName: tree?.sin ?? 'Sin' }
}

export function profileHtml(save, id, open = false) {
  const person = cast[id]
  const tree = TREES[id]
  const lore = PROFILES[id]
  if (!person || !tree || !lore) return ''
  const meter = alignmentMeter(id, save.specs?.[id] ?? [])
  const home = roles[person.home]?.name ?? person.home
  const second = roles[person.second]?.name ?? person.second
  return `<div class="profile-drawer">
    <button type="button" data-do="profile" data-k="profile" aria-expanded="${open ? 'true' : 'false'}">Profile / Lore</button>
    ${
      open
        ? `<div class="profile-card">
      <p><b>${person.name}</b> · ${lore.terrace} · ${tree.virtue} against ${tree.sin}</p>
      <p class="fine">${home} and ${second}</p>
      <p class="fine">${lore.hook}</p>
      <div class="align-meter" role="meter" aria-label="${tree.virtue} to ${tree.sin} alignment" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${meter.sinPct}">
        <span>${tree.virtue}</span>
        <i><u style="width:${meter.sinPct}%"></u></i>
        <span>${tree.sin}</span>
      </div>
      <p class="fine">${meter.lean} · Virtue ${meter.virtue} · Sin ${meter.sin}</p>
    </div>`
        : ''
    }
  </div>`
}

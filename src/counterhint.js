// Danger-cast counter pill text. Drawn from climb briefings. No DOM.
import { stops } from './campaign.js'

const PILL = {
  gate: 'Counter: Learn the verb',
  pride: 'Counter: Shift SEN / Guard',
  envy: 'Counter: Favor the lead',
  wrath: 'Counter: Break with RAV',
  sloth: 'Counter: Shift, leave a slot',
  greed: 'Counter: Hold the revive',
  gluttony: 'Counter: Stay on offense',
  lust: 'Counter: Spend a flawed hit',
  warden: 'Counter: Shift SEN / Guard',
  sovereign: 'Counter: Stagger, then Surge',
}

export function dangerCounterHint(enemyName = '', title = '') {
  const needle = `${enemyName} ${title}`.toLowerCase()
  for (const stop of stops) {
    const names = [stop.name, stop.key, ...stop.nodes.flatMap((node) => [node.title, node.enemy?.name])]
      .filter(Boolean)
      .map((text) => String(text).toLowerCase())
    if (names.some((name) => needle.includes(name))) return PILL[stop.key] ?? 'Counter: Shift and brace'
  }
  if (/sovereign/.test(needle)) return PILL.sovereign
  if (/warden/.test(needle)) return PILL.warden
  return 'Counter: Shift and brace'
}

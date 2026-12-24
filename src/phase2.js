// Depth 1+ boss Phase 2 data. Depth 0 enemies pass through unchanged. No DOM.
export function wantsPhase2(depth = 0, { boss = false, sovereign = false } = {}) {
  return (depth | 0) >= 1 && (!!boss || !!sovereign)
}

export function applyPhase2(enemy, depth = 0, opts = {}) {
  if (!enemy || !wantsPhase2(depth, opts)) return enemy
  const moves = { ...(enemy.moves ?? {}) }
  const surge = {}
  for (const [key, move] of Object.entries(moves)) {
    surge[key + '2'] = {
      ...move,
      time: Math.max(1.2, Math.round((move.time ?? 4) * 0.82 * 10) / 10),
      power: Math.round((move.power ?? 0) * 1.12),
    }
  }
  const phases = (enemy.phases ?? [{ at: 1, pattern: Object.keys(moves) }]).map((phase) => ({ ...phase }))
  const shift = (pattern) => (pattern ?? []).map((key) => (surge[key + '2'] ? key + '2' : key))
  if (phases.length < 2) {
    phases.push({
      at: 0.5,
      pattern: shift(phases[0]?.pattern),
      say: 'Phase 2 · tighter casts and Ember Surge',
      phase2: true,
    })
  } else {
    for (let i = 1; i < phases.length; i++) {
      phases[i] = {
        ...phases[i],
        at: Math.min(phases[i].at ?? 0.5, 0.5),
        pattern: shift(phases[i].pattern),
        say: phases[i].say ?? 'Phase 2 · tighter casts and Ember Surge',
        phase2: true,
      }
    }
  }
  return { ...enemy, moves: { ...moves, ...surge }, phases, phase2: true }
}

export function phase2TickVisible(enemy, depth = 0, opts = {}) {
  if (!wantsPhase2(depth, opts)) return false
  return !!(enemy?.phase2 || applyPhase2(enemy, depth, opts)?.phase2)
}

export function phase2Tip(enemy, depth = 0, opts = {}) {
  if (!wantsPhase2(depth, opts)) return ''
  const ready = enemy?.phase2 || applyPhase2(enemy, depth, opts)?.phase2
  return ready ? 'Phase 2 at 50% HP: tighter danger-cast cadence and Ember Surge.' : ''
}

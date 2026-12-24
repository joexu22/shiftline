// One-click spec allocations. Deterministic, and it respects prerequisites and point budgets.
import { TREES, canTake, takeNode } from './specs.js'

const branchNodes = (id, branch) => (TREES[id]?.nodes ?? []).filter((node) => node.branch === branch)

function fill(id, taken, level, stacks, nodes) {
  let next = taken
  let moved = true
  while (moved) {
    moved = false
    for (const node of nodes) {
      if (!canTake(id, node.id, next, level, stacks)) continue
      next = takeNode(id, node.id, next, level, stacks)
      moved = true
      break
    }
  }
  return next
}

export function allocateSpecs(id, level, stacks = 0, mode = 'reset') {
  if (!TREES[id] || mode === 'reset') return []
  const virtue = branchNodes(id, 'virtue')
  const sin = branchNodes(id, 'sin')
  const feats = branchNodes(id, 'feat')
  if (mode === 'virtue') return fill(id, fill(id, [], level, stacks, virtue), level, stacks, feats)
  if (mode === 'sin') return fill(id, fill(id, [], level, stacks, sin), level, stacks, feats)
  const hybrid = []
  const span = Math.max(virtue.length, sin.length)
  for (let i = 0; i < span; i++) {
    if (virtue[i]) hybrid.push(virtue[i])
    if (sin[i]) hybrid.push(sin[i])
  }
  return fill(id, fill(id, [], level, stacks, hybrid), level, stacks, feats)
}

export function specPresetHtml() {
  return `<div class="spec-presets">
    <button type="button" data-do="specpreset" data-preset="virtue">Auto: Virtue</button>
    <button type="button" data-do="specpreset" data-preset="sin">Auto: Sin</button>
    <button type="button" data-do="specpreset" data-preset="hybrid">Auto: Hybrid</button>
    <button type="button" data-do="specpreset" data-preset="reset">Reset</button>
  </div>`
}

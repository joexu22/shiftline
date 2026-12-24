// Mythic lore and farm sources. No DOM.
import { UNIQUES } from './loot.js'
import { stops, open } from './campaign.js'

export const MYTHIC_LORE = {
  afterimage: { lore: 'Pell’s unused hour still stands in the arch, waiting for the order that never came.', source: 'Pride boss · Depth 1+', stop: 'pride', depth: 1 },
  lastwatch: { lore: 'The gate held, and the town did not. The arch remembers both.', source: 'Pride boss · Depth 2+', stop: 'pride', depth: 2 },
  overflow: { lore: 'Sef lived because someone rewrote the line and then could not look at the room.', source: 'Envy boss · Depth 1+', stop: 'envy', depth: 1 },
  rewritten: { lore: 'The infirmary book kept the mercy and lost the name that paid for it.', source: 'Envy boss · Depth 2+', stop: 'envy', depth: 2 },
  openwound: { lore: 'A clean shot leaves a mark that does not close while the chain holds.', source: 'Wrath boss · Depth 1+', stop: 'wrath', depth: 1 },
  cleanorder: { lore: 'The order was perfect. The person behind it was not asked.', source: 'Wrath boss · Depth 2+', stop: 'wrath', depth: 2 },
  heldbreath: { lore: 'The pause before the blow is longer than the blow.', source: 'Sloth boss · Depth 1+', stop: 'sloth', depth: 1 },
  dryletter: { lore: 'The letter arrived dry, and the news inside it did not.', source: 'Sloth boss · Depth 2+', stop: 'sloth', depth: 2 },
  barb: { lore: 'Every slight kept in the book comes back with a hook.', source: 'Greed boss · Depth 1+', stop: 'greed', depth: 1 },
  secondroom: { lore: 'The second room stayed locked until someone spent the key on a stranger.', source: 'Greed boss · Depth 2+', stop: 'greed', depth: 2 },
  firstshift: { lore: 'The first change of stance is the one the stair still counts.', source: 'Gluttony boss · Depth 1+', stop: 'gluttony', depth: 1 },
  lockedkitchen: { lore: 'The kitchen has no door, and the hunger learned to wait outside.', source: 'Gluttony boss · Depth 2+', stop: 'gluttony', depth: 2 },
  fouropenings: { lore: 'Four openings, and the vow is the one that stays small enough to keep.', source: 'Lust boss · Depth 1+', stop: 'lust', depth: 1 },
}

export function mythicSource(id) {
  const unique = UNIQUES[id]
  const lore = MYTHIC_LORE[id]
  if (!unique || !lore) return null
  const stop = stops.findIndex((row) => row.key === lore.stop)
  return {
    id,
    name: unique.name,
    lore: lore.lore,
    source: `${lore.source} · Relic Shop Forge Undiscovered Mythic`,
    stop,
    node: stops[stop]?.nodes.findIndex((node) => node.type === 'boss') ?? 0,
    depth: lore.depth,
  }
}

export function targetFarm(save, id) {
  const source = mythicSource(id)
  if (!source || source.stop < 0) return null
  const unlocked = open(save, source.stop, 0)
  return { ...source, unlocked }
}

// Party swaps and the combat log feed. No DOM.
import { defaultDeck } from './campaign.js'
import { availableRoles, paradigmName, validParadigmDeck } from './paradigm.js'

export function legalizeDeck(deck, ids, levelOf) {
  const base = defaultDeck(ids)
  const source = validParadigmDeck(deck, ids) ? deck : base
  return source.map((formation, row) => {
    const roles = ids.map((id, i) => {
      const open = availableRoles(id, levelOf(id))
      const want = formation.roles?.[i]
      if (open.includes(want)) return want
      return open[(i + row) % open.length] ?? open[0]
    })
    return { ...formation, name: formation.custom ? formation.name : paradigmName(roles), roles }
  })
}

export const LOG_CAP = 24

export function swapParty(party, incoming, outgoing, known) {
  if (!known.includes(incoming) || !party.includes(outgoing) || party.includes(incoming)) return party
  return party.map((id) => (id === outgoing ? incoming : id))
}

export function deckAfterSwap(save, nextParty, levelOf) {
  const previous = save.party ?? []
  const kept = save.decks?.[previous.join('-')]
  const source = Array.isArray(kept) ? kept : defaultDeck(nextParty)
  return legalizeDeck(source, nextParty, levelOf)
}

export function notableLog(event) {
  if (!event) return false
  if (event.type === 'stagger' || event.type === 'shift' || event.type === 'dispel' || event.type === 'block' || event.type === 'surge' || event.type === 'phase') return true
  if (event.type === 'hit' && (event.big || (event.damage ?? 0) >= 400 || ['Shift strike', 'Full spend', 'Counter', 'Overflow'].includes(event.name))) return true
  if (event.type === 'heal' && ((event.heal ?? 0) >= 200 || event.revive)) return true
  if (event.type === 'effect' && event.name === 'Shift') return true
  return false
}

export function pushLog(feed, entry, cap = LOG_CAP) {
  const next = [...(feed ?? []), entry]
  return next.length > cap ? next.slice(next.length - cap) : next
}

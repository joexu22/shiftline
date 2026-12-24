// Current play-session grind totals. Reset clears them. No DOM.
export const emptySession = () => ({
  fights: 0,
  coins: 0,
  shards: 0,
  runes: 0,
  mythics: 0,
  bestDps: 0,
  bounties: 0,
  masteries: 0,
})

let session = emptySession()

export function sessionTotals() {
  return { ...session }
}
export function resetSession() {
  session = emptySession()
  return sessionTotals()
}
export function noteSession(event = {}) {
  if (event.win) session.fights++
  session.coins += Math.max(0, event.coins ?? 0)
  session.shards += Math.max(0, event.shards ?? 0)
  if (event.rune) session.runes++
  if (event.mythic) session.mythics++
  if (Number.isFinite(event.dps)) session.bestDps = Math.max(session.bestDps, event.dps)
  session.bounties += Math.max(0, event.bounties ?? 0)
  session.masteries += Math.max(0, event.masteries ?? 0)
  return sessionTotals()
}
export function sessionHtml() {
  const row = sessionTotals()
  return `<h3>Session ledger</h3>
    <p class="fine">${row.fights} fight${row.fights === 1 ? '' : 's'} won · ${row.coins} coins · ${row.shards} shards · ${row.runes} runes · ${row.mythics} mythics · best ${row.bestDps} DPS · ${row.bounties} bounties · ${row.masteries} masteries</p>
    <button data-do="resetsession">Reset session</button>`
}

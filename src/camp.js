// Saltfoot camp lines. Virtue, Sin, balance, and Ascension change the check-in.
import { TREES } from './specs.js'
import { cast } from './campaign.js'
import { badgesFor } from './identity.js'

const LINES = {
  ash: {
    virtue: 'Ash keeps the second hour open. Someone else can stand the arch.',
    sin: 'Ash will not leave the stair. The posture is the whole argument.',
    even: 'Ash counts the watch and does not dress it up.',
    ascended: 'Ash has died to the old watch and come back quieter.',
  },
  io: {
    virtue: 'Io stays after. The work is the kindness.',
    sin: 'Io keeps the book of who was chosen. The page is getting sharp.',
    even: 'Io asks who still needs a hand, then waits for the answer.',
    ascended: 'Io has started the count again and still knows every name.',
  },
  cal: {
    virtue: 'Cal leaves the clean lane for whoever is slower.',
    sin: 'Cal spends the ugly chain because waiting feels like losing.',
    even: 'Cal checks the shot and the person behind it.',
    ascended: 'Cal has burned the old timing and still hits the mark.',
  },
  vex: {
    virtue: 'Vex checks twice and lets the room stay unfinished.',
    sin: 'Vex wants the last word before the door shuts.',
    even: 'Vex reads the margin and does not hurry the note.',
    ascended: 'Vex has rewritten the line and left the old one showing.',
  },
  nia: {
    virtue: 'Nia makes the house call before anyone asks.',
    sin: 'Nia keeps the dose exact and the thanks optional.',
    even: 'Nia sets the kit down and waits to be useful.',
    ascended: 'Nia has come back from the long shift with steadier hands.',
  },
  rue: {
    virtue: 'Rue does the quiet work and leaves the bowl full.',
    sin: 'Rue takes the feast and calls the hunger honesty.',
    even: 'Rue portions the meal and does not narrate it.',
    ascended: 'Rue has emptied the old hunger and still cooks.',
  },
  len: {
    virtue: 'Len keeps the vow small enough to carry.',
    sin: 'Len spends the promise the moment it shines.',
    even: 'Len says the vow once and then does the next thing.',
    ascended: 'Len has broken the old vow and kept the useful part.',
  },
}

export function campState(save, id) {
  if ((save.ascend?.[id] ?? 0) > 0) return 'ascended'
  const tree = TREES[id]
  let virtue = 0
  let sin = 0
  for (const node of save.specs?.[id] ?? []) {
    const branch = tree?.nodes.find((row) => row.id === node)?.branch
    if (branch === 'virtue') virtue++
    if (branch === 'sin') sin++
  }
  if (virtue === sin) return 'even'
  return virtue > sin ? 'virtue' : 'sin'
}

export function campLine(save, id) {
  const state = campState(save, id)
  return LINES[id]?.[state] ?? `${cast[id]?.name ?? id} is quiet.`
}

export const BANTERS = [
  { id: 'ash-io', pair: ['ash', 'io'], line: 'Ash leaves the second hour open. Io stays long enough to use it.' },
  { id: 'io-cal', pair: ['io', 'cal'], line: 'Io asks who was left out. Cal checks the lane and does not look away.' },
  { id: 'cal-vex', pair: ['cal', 'vex'], line: 'Cal wants the clean shot. Vex wants the margin that proves it.' },
  { id: 'vex-nia', pair: ['vex', 'nia'], line: 'Vex reads the dose twice. Nia lets the second look stand.' },
  { id: 'nia-rue', pair: ['nia', 'rue'], line: 'Nia sets the kit down. Rue sets the bowl beside it and says nothing useful, which helps.' },
  { id: 'rue-len', pair: ['rue', 'len'], line: 'Rue portions the quiet. Len keeps the vow small enough to eat with.' },
  { id: 'len-ash', pair: ['len', 'ash'], line: 'Len says the promise once. Ash keeps the watch so the promise has somewhere to land.' },
]

export function banterReady(save) {
  const party = new Set(save.party ?? [])
  return BANTERS.filter((row) => row.pair.every((id) => party.has(id)))
}

export function nextBanter(save) {
  const ready = banterReady(save)
  if (!ready.length) return null
  const seen = new Set(save.banterSeen ?? [])
  return ready.find((row) => !seen.has(row.id)) ?? ready[0]
}

export function markBanter(save, id) {
  if (!BANTERS.some((row) => row.id === id)) return save
  const seen = [...new Set([...(save.banterSeen ?? []), id])]
  save.banterSeen = seen
  return save
}

export function campHtml(save, ids) {
  const lines = ids
    .map((id) => `<div class="codex-row"><b>${cast[id].name}</b>${badgesFor(save, id, cast).html}<span>${campState(save, id)} · ${campLine(save, id)}</span></div>`)
    .join('')
  const ready = banterReady(save)
  const current = nextBanter(save)
  const unseen = ready.filter((row) => !(save.banterSeen ?? []).includes(row.id)).length
  const banter = current
    ? `<div class="camp-banter"><b>Campfire${unseen ? ` · ${unseen} new` : ''}</b><span>${current.line}</span><button data-do="banter" data-k="banter">Next Banter</button></div>`
    : '<p class="fine">Campfire banter waits until both people in a pair are in the party.</p>'
  return `<div class="campfire-glow" aria-hidden="true"></div>` + lines + banter
}

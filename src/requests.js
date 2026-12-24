// One-time Saltfoot village requests. Progress lives on the active save.
import { addRune } from './runes.js'

export const REQUESTS = [
  { id: 'temper', who: 'Bram', name: 'A warmer edge', tip: 'Temper any piece of gear.', thanks: 'Bram turns the piece in the light. “It will hold. Come back if the stair asks more of it.”', reward: { shards: 6, coins: 30 } },
  { id: 'socket', who: 'Odile', name: 'A small fire', tip: 'Socket an Ember Rune.', thanks: 'Odile closes the clasp. “The rune is awake. Do not spend it on a fight that does not need it.”', reward: { rune: 'ashfire:minor' } },
  { id: 'dummy', who: 'Wenna', name: 'The practice yard', tip: 'Run the Target Dummy.', thanks: 'Wenna nods at the numbers. “Now you know what the build does before the stair does.”', reward: { coins: 40, shards: 3 } },
  { id: 'terrace', who: 'Dov', name: 'The first terrace', tip: 'Clear the Gate or Terrace 1.', thanks: 'Dov looks up the stair. “You came back. The village can spare a token for the next door.”', reward: { token: 1, coins: 50 } },
]

export const emptyRequests = () => ({ done: {}, claimed: {}, thanks: '' })

export function validRequests(raw) {
  const out = emptyRequests()
  if (!raw || typeof raw !== 'object') return out
  for (const request of REQUESTS) {
    if (raw.done?.[request.id] === true) out.done[request.id] = true
    if (raw.claimed?.[request.id] === true) out.claimed[request.id] = true
  }
  if (typeof raw.thanks === 'string') out.thanks = raw.thanks.slice(0, 240)
  return out
}

export function requestProgress(save) {
  const loot = save.loot ?? []
  const tempered = loot.some((item) => (item.temper | 0) > 0)
  const socketed = loot.some((item) => (item.runes ?? []).some(Boolean))
  const dummy = (save.bounties?.progress?.dummy ?? 0) > 0 || (save.mastery?.dummyDps ?? 0) > 0
  const climbAt = save.climbAt ?? save.at ?? [0, 0]
  const terrace = !!save.climbDone || !!save.done || (Array.isArray(climbAt) && climbAt[0] >= 1) || !!save.best?.['0.0']
  return { temper: tempered, socket: socketed, dummy, terrace }
}

export function refreshRequests(save) {
  save.requests = validRequests(save.requests)
  const progress = requestProgress(save)
  for (const request of REQUESTS) if (progress[request.id]) save.requests.done[request.id] = true
  return save.requests
}

export function requestReady(save, id) {
  const requests = refreshRequests(save)
  return !!requests.done[id] && !requests.claimed[id]
}

export function claimRequest(save, id) {
  const request = REQUESTS.find((row) => row.id === id)
  if (!request || !requestReady(save, id)) return false
  save.requests.claimed[id] = true
  save.requests.thanks = request.thanks
  save.coins = (save.coins ?? 0) + (request.reward.coins ?? 0)
  save.shards = (save.shards ?? 0) + (request.reward.shards ?? 0)
  save.setTokens = (save.setTokens ?? 0) + (request.reward.token ?? 0)
  if (request.reward.rune) addRune(save, request.reward.rune)
  return true
}

export function requestsHtml(save) {
  const requests = refreshRequests(save)
  const rows = REQUESTS.map((request) => {
    const ready = requestReady(save, request.id)
    const claimed = !!requests.claimed[request.id]
    const pay = [request.reward.shards ? request.reward.shards + ' shards' : '', request.reward.coins ? request.reward.coins + ' coins' : '', request.reward.token ? '1 set token' : '', request.reward.rune ? 'a starter rune' : ''].filter(Boolean).join(' · ')
    return `<div class="row"><b>${request.name}</b><span>${request.who}: ${request.tip} Reward: ${pay}.</span>
      <button data-do="claimrequest" data-request="${request.id}" data-k="request-${request.id}" ${ready ? '' : 'disabled'}>${claimed ? 'Claimed' : ready ? 'Claim' : 'Open'}</button></div>`
  }).join('')
  return `<h3>Village requests</h3><p class="fine">Four one-time asks from Saltfoot. They stay on this save.</p>${requests.thanks ? `<p class="fine">${requests.thanks}</p>` : ''}${rows}`
}

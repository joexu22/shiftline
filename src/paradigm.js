// Custom paradigm decks: names, role checks, and the starting formation. No DOM.
import { cast, defaultDeck } from './campaign.js'
import { roles } from './content.js'
import { has } from './growth.js'

export const cleanDeckName = (name, fallback = 'Paradigm') => {
  const text = String(name ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 24)
  return text || fallback
}

export function availableRoles(id, level = 1) {
  const person = cast[id]
  if (!person) return []
  const list = [person.home, person.second]
  if (has('third', level) && person.third && !list.includes(person.third)) list.push(person.third)
  return list
}

export function paradigmName(roleList = []) {
  const count = (role) => roleList.filter((r) => r === role).length
  const hasRole = (role) => count(role) > 0
  const unique = new Set(roleList).size
  if (count('RAV') === 3) return 'Tri-Disaster'
  if (count('COM') === 3) return 'Cerberus'
  if (count('SEN') === 3) return 'Tortoise'
  if (count('MED') === 3) return 'Salvation'
  if (count('COM') && count('RAV') >= 2) return 'Relentless Assault'
  if (count('COM') && count('SEN') && count('MED')) return 'Solidarity'
  if (count('COM') >= 2 && count('RAV')) return 'Bully'
  if (count('SEN') >= 2 && count('MED')) return 'Tortoise'
  if (count('RAV') >= 2 && count('SAB')) return 'Smart Bomb'
  if (count('COM') && count('MED') >= 2) return 'Combat Clinic'
  if (unique === roleList.length && roleList.length >= 3) return 'Diversity'
  if (hasRole('SAB') && hasRole('SYN')) return 'Premeditation'
  if (hasRole('SEN') && hasRole('MED')) return 'Protection'
  return 'Paradigm'
}

export function validParadigmDeck(deck, ids) {
  const base = defaultDeck(ids)
  return (
    Array.isArray(deck) &&
    deck.length === base.length &&
    deck.every(
      (formation) =>
        formation &&
        typeof formation.name === 'string' &&
        cleanDeckName(formation.name, '') &&
        Array.isArray(formation.roles) &&
        formation.roles.length === ids.length &&
        formation.roles.every((role) => typeof role === 'string' && Object.hasOwn(roles, role)),
    )
  )
}

export function namedDeck(deck) {
  return deck.map((formation) => ({
    ...formation,
    name: formation.custom ? cleanDeckName(formation.name) : paradigmName(formation.roles),
    roles: [...formation.roles],
  }))
}

export function deckStartOf(save, ids) {
  const start = save?.deckStart?.[ids.join('-')]
  const deck = defaultDeck(ids)
  return Number.isInteger(start) && start >= 0 && start < deck.length ? start : 0
}

export const DECK_TEMPLATES = [
  ['balanced', 'Balanced Push'],
  ['stagger', 'Stagger Rush'],
  ['survive', 'Boss Survival'],
  ['burst', 'All-Out Burst'],
  ['debuff', 'Debuff Engine'],
]

const TEMPLATE_WANTS = {
  balanced: [['COM', 'RAV', 'MED'], ['RAV', 'RAV', 'COM'], ['SEN', 'MED', 'COM'], ['COM', 'SEN', 'MED'], ['RAV', 'SAB', 'SYN'], ['COM', 'RAV', 'SEN']],
  stagger: [['RAV', 'RAV', 'RAV'], ['RAV', 'RAV', 'COM'], ['COM', 'RAV', 'RAV'], ['RAV', 'SAB', 'RAV'], ['COM', 'COM', 'RAV'], ['SEN', 'RAV', 'MED']],
  survive: [['SEN', 'MED', 'SEN'], ['SEN', 'SEN', 'MED'], ['MED', 'MED', 'SEN'], ['SEN', 'MED', 'SYN'], ['COM', 'SEN', 'MED'], ['MED', 'SEN', 'COM']],
  burst: [['COM', 'COM', 'COM'], ['COM', 'COM', 'RAV'], ['COM', 'RAV', 'COM'], ['RAV', 'COM', 'COM'], ['COM', 'SAB', 'COM'], ['SEN', 'COM', 'MED']],
  debuff: [['SAB', 'SYN', 'RAV'], ['SAB', 'SAB', 'SYN'], ['SYN', 'SAB', 'COM'], ['RAV', 'SAB', 'SYN'], ['SAB', 'COM', 'MED'], ['SYN', 'SEN', 'SAB']],
}

function pickRole(id, level, want, slot) {
  const open = availableRoles(id, level)
  if (open.includes(want)) return want
  return open[slot % open.length] ?? open[0]
}

export function templateDeck(ids, levelOf, template = 'balanced') {
  const wants = TEMPLATE_WANTS[template] ?? TEMPLATE_WANTS.balanced
  const slots = Math.max(1, ids.length)
  return wants.map((want) => {
    const roles = ids.map((id, i) => pickRole(id, levelOf(id), want[i % want.length] ?? want[0], i + wants.indexOf(want)))
    return { name: paradigmName(roles), roles: roles.slice(0, slots), custom: false }
  })
}

export const COVER_ROLES = ['COM', 'RAV', 'SEN', 'MED', 'SYN', 'SAB']

export function deckCoverage(deck = []) {
  const have = new Set((deck ?? []).flatMap((formation) => formation?.roles ?? []))
  const roles = COVER_ROLES.map((role) => ({ role, have: have.has(role) }))
  const warnings = []
  if (!have.has('SEN')) warnings.push('No SEN guard slot — Danger Casts will hit hard')
  if (!have.has('MED')) warnings.push('No MED heal slot')
  if (!have.has('RAV') && !have.has('COM')) warnings.push('No COM or RAV break slot')
  return { roles, warnings, covered: roles.filter((row) => row.have).length, total: COVER_ROLES.length }
}

export function deckCoverageHtml(deck) {
  const cover = deckCoverage(deck)
  return `<div class="deck-coverage" aria-label="Role coverage">${cover.roles
    .map((row) => `<span class="cover-pill ${row.have ? 'have' : 'miss'}">${row.have ? '✓' : '·'} ${row.role}</span>`)
    .join('')}<span class="fine">${cover.covered}/${cover.total} roles</span></div>${
    cover.warnings.length ? `<p class="deck-warn">${cover.warnings.join(' · ')}</p>` : ''
  }`
}

export function deckEditorHtml(save, ids, deck, { nameOf, levelOf, roleColor }) {
  const start = deckStartOf(save, ids)
  return `<p class="fine">Up to six paradigms. Keys 1–6 shift in a fight. The starting paradigm opens the battle. Names follow the roles unless you type your own.</p>
    ${deckCoverageHtml(deck)}
    <div class="choices">${DECK_TEMPLATES.map(([id, label]) => `<button data-do="decktemplate" data-template="${id}">${label}</button>`).join('')}</div>
    <div class="choices">${deck.map((formation, i) => `<button data-do="deckstart" data-start="${i}" aria-pressed="${start === i}">Start ${i + 1}</button>`).join('')}</div>
    ${deck
      .map((formation, i) => {
        const rolesHtml = formation.roles
          .map((role, j) => {
            const id = ids[j]
            const open = availableRoles(id, levelOf(id))
            const choices = open.includes(role) ? open : [...open, role]
            return `<select data-deck-role data-row="${i}" data-col="${j}" aria-label="${formation.name}, ${nameOf(id)}" style="color:${roleColor(role)}">${choices
              .map((key) => `<option value="${key}" ${key === role ? 'selected' : ''}>${key}</option>`)
              .join('')}</select>`
          })
          .join('')
        return `<div class="plan deck-plan"><span><kbd>${i + 1}</kbd></span><input data-deck-name data-row="${i}" maxlength="24" value="${formation.name.replace(/"/g, '')}" aria-label="Paradigm ${i + 1} name">${rolesHtml}<button data-do="autoname" data-row="${i}">Auto</button></div>`
      })
      .join('')}
    <button data-do="deckdefaults">Restore defaults</button>`
}

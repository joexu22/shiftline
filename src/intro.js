import { createBattle, sentryOption, castTime } from './combat.js'
import { rules } from './content.js'

export const ash = {
  name: 'Ash',
  max: 1480,
  attack: 0.88,
  charge: 0.92,
  color: '#d7c4a3',
  cloth: '#a8875a',
  hair: '#c9c4bb',
  shadow: '#7d776e',
  look: { tool: 'shield', hair: 'short' },
}

const pest = (name, sprite, max, pattern, moves) => ({
  name,
  sprite,
  max,
  limit: 120,
  threshold: 999,
  chainResistance: 0,
  resist: {},
  phases: [{ at: 1, pattern }],
  moves,
})

const nip = { name: 'Nip', kind: 'physical', time: 8, power: 70, all: false }
const snap = { name: 'Snap', kind: 'physical', time: 6, power: 120, all: false }
const cut = { name: 'Lantern cut', kind: 'physical', time: 5, power: 220, all: false }
const horn = { name: 'Horn charge', kind: 'physical', time: 7, power: 640, all: true, danger: true }

export const beats = [
  {
    title: 'The gauge',
    text: 'A salt mite nips from the step. Ash has two slots. They fill on their own, and when both are full Ash strikes. Press Q while a slot is still filling.',
    formations: [{ name: 'Strike', roles: ['COM'] }],
    enemy: pest('Salt mite', 'mite', 6400, ['nip'], { nip }),
  },
  {
    title: 'The chain',
    text: 'A cinder pup snaps while you hit it. Gold is the chain. Blue is the time it has left. Land six strikes.',
    formations: [{ name: 'Strike', roles: ['COM'] }],
    enemy: pest('Cinder pup', 'pup', 6400, ['snap'], { snap }),
  },
  {
    title: 'The shift',
    text: 'The stair burns its mark into Ash’s hand. A third slot opens, and so does the shift. 1 is Wall. 2 is Hands. Press 2. The first shift refills both gauges.',
    formations: [
      { name: 'Wall', roles: ['SEN'] },
      { name: 'Hands', roles: ['MED'] },
    ],
    enemy: pest('Lantern thief', 'thief', 4800, ['cut'], { cut }),
    schema: true,
    hp: 1100,
  },
  {
    title: 'The ram',
    text: 'A salt ram lowers its horns. In the last three seconds, press G and stay on Wall. That is Sentry.',
    formations: [
      { name: 'Strike', roles: ['COM'] },
      { name: 'Wall', roles: ['SEN'] },
    ],
    enemy: pest('Salt ram', 'ram', 9000, ['horn'], { horn }),
  },
]

export const closing = {
  title: 'The stair',
  text: 'Io is on the stair. The deck can grow from here. The exam is the Warden: three fighters, six formations, one boss.',
}

export function setupBeat(index) {
  const beat = beats[index]
  const s = createBattle(beat.formations, beat.enemy, {
    // The mark on the stair is worth a slot. Before it, everyone has two.
    roster: [{ ...ash, slots: beat.schema || index > 2 ? 3 : 2 }],
    schemaGauges: !!beat.schema,
  })
  if (beat.hp != null) s.team[0].hp = beat.hp
  return s
}

export function beatStatus(index, s, flags) {
  const fail = (line) => ({ done: false, failed: true, title: 'Again', line })
  if (s.result === 'defeat') return fail(s.enemy.name + ' won that one. Try the same beat.')
  if (s.result === 'timeout') return fail(s.enemy.name + ' outlasted Ash.')
  // Spending every slot early also proves the point, even if the mite falls to it.
  if (index === 0 && flags.earlyHit && (flags.auto || s.result === 'victory'))
    return {
      done: true,
      failed: false,
      title: 'The gauge',
      line: 'Full gauge, then an early one. That is the whole trick.',
    }
  if (index === 1) {
    const hits = s.events.filter((e) => e.type === 'hit').length
    if (hits >= 6 && s.foe.chain > 100 && s.foe.stability > 0)
      return {
        done: true,
        failed: false,
        title: 'The chain',
        line: 'Commando strikes keep the blue bar alive.',
      }
  }
  if (
    index === 2 &&
    s.events.some((e) => e.type === 'shift' && e.refill) &&
    s.events.some((e) => e.type === 'heal')
  )
    return {
      done: true,
      failed: false,
      title: 'The shift',
      line: 'Wall and Hands are the same person. The first shift refilled both.',
    }
  if (index === 3 && s.events.some((e) => e.type === 'block'))
    return {
      done: true,
      failed: false,
      title: 'The ram',
      line: 'Ash stayed on Wall through the horn charge. That is Sentry.',
    }
  if (s.result === 'victory') return fail(s.enemy.name + ' fell before the lesson finished.')
  return { done: false, failed: false }
}

export function coach(index, s, flags) {
  if (index === 0) {
    if (!flags.auto) return 'Let both slots fill. Ash strikes without being told.'
    if (!flags.earlyHit) return 'Press Q while a slot is still filling.'
    return 'One early spend. That is enough.'
  }
  if (index === 1) {
    const hits = s.events.filter((e) => e.type === 'hit').length
    return 'Strikes ' + Math.min(hits, 6) + ' / 6. Gold is the chain. Blue is the time it has left.'
  }
  if (index === 2) {
    if (!s.events.some((e) => e.type === 'shift')) {
      const idle = s.deck.find((f, i) => i !== s.active)
      const left = s.team[0].gauges?.[idle.roles[0]] ?? 0
      return (
        'Wall ' +
        s.team[0].atb.toFixed(1) +
        '. Hands ' +
        left.toFixed(1) +
        ', filling faster. Press 2.'
      )
    }
    return 'Hands mends. The first shift brought both gauges back.'
  }
  const opt = sentryOption(s)
  if (s.sentry !== null) return 'Stay on Wall until the horn charge lands.'
  if (!opt) return 'The salt ram is winding up. Wall has to take the charge.'
  if (opt.ready) return 'Now. Press G and stay on Wall.'
  if (castTime(s) > rules.sentryWindow)
    return 'Sentry opens in the last 3 seconds. Be on Wall.'
  return 'Shift locked. Be ready to block.'
}

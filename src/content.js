// Times are seconds. All power and timing values here are independent of rendering.
export const rules = {
  slots: 3,
  interval: 0.32,
  shiftDelay: 0.35,
  shiftLock: 1,
  refresh: 12,
  chainCap: 500,
  stabilityCap: 8,
  openingHold: 0.45,
  duration: 18,
  revive: 0.3,
  guard: 0.33,
  cover: 0.56,
  sentryWindow: 3,
  haste: 1.25,
  bravery: 1.3,
  faith: 1.3,
  protect: 0.75,
  shell: 0.75,
  deprotect: 1.35,
  deshell: 1.35,
  slow: 0.8,
  barrier: 0.5,
  jam: 0.8,
  favor: 1.5,
  favorTime: 12,
  breakPower: 14,
  unlearned: 0.75,
  parry: 0.2,
}
export const statuses = {
  haste: { name: 'Haste', tip: 'The whole party charges ATB 25% faster.' },
  bravery: { name: 'Bravery', tip: 'Physical attacks deal 30% more damage.' },
  faith: { name: 'Faith', tip: 'Magic attacks deal 30% more damage.' },
  protect: { name: 'Protect', tip: 'Take 25% less physical damage from physical attacks.' },
  shell: { name: 'Shell', tip: 'Take 25% less magic damage from magic attacks.' },
  deprotect: { name: 'Deprotect', tip: 'The enemy takes 35% more physical damage.' },
  deshell: { name: 'Deshell', tip: 'The enemy takes 35% more magic damage.' },
  slow: { name: 'Slow', tip: 'The enemy charges attacks 20% slower.' },
  barrier: { name: 'Barrier', tip: 'The enemy takes half damage. A Saboteur can dispel this.' },
  jam: {
    name: 'Jam',
    tip: 'This fighter’s ATB charges 20% slower. A Medic can cleanse it.',
  },
}
export const roles = {
  COM: {
    name: 'Commando',
    color: '#ff956d',
    tip: 'Strike adds 2.5s to the chain. End a volley during stagger with a stronger Smash.',
  },
  RAV: {
    name: 'Ravager',
    color: '#66d9ff',
    tip: 'Spark builds chain quickly. Deshell opens the enemy to Arc, which adds extra chain.',
  },
  SEN: {
    name: 'Sentinel',
    color: '#ffcf65',
    tip: 'Draw single hits, guard and counter. Provoke adds chain time. Use Sentry to intercept a marked attack.',
  },
  MED: {
    name: 'Medic',
    color: '#62e7aa',
    tip: 'Raise a fallen ally, heal critical wounds, cleanse Jam with Esuna, then top off the weakest ally.',
  },
  SYN: {
    name: 'Synergist',
    color: '#ef95ee',
    tip: 'Cast party buffs. Prioritize Shell or Protect alongside a Sentinel, otherwise open with Haste, Bravery and Faith.',
  },
  SAB: {
    name: 'Saboteur',
    color: '#b59aff',
    tip: 'Dispel Barrier first, then inflict Deprotect, Deshell and Slow. Fracture keeps a chain going between casts.',
  },
}
export const party = [
  { name: 'Rin', max: 1150, attack: 1.12, charge: 1.06, color: '#ff866b' },
  { name: 'Sol', max: 975, attack: 1, charge: 1.18, color: '#cba1ff' },
  { name: 'Tao', max: 1375, attack: 0.97, charge: 1, color: '#62e6db' },
]
export const deck = [
  { name: 'Assault', roles: ['COM', 'RAV', 'RAV'] },
  { name: 'Overload', roles: ['RAV', 'RAV', 'RAV'] },
  { name: 'Execution', roles: ['COM', 'COM', 'COM'] },
  { name: 'Bulwark', roles: ['SEN', 'MED', 'SYN'] },
  { name: 'Recovery', roles: ['MED', 'MED', 'SEN'] },
  { name: 'Disrupt', roles: ['COM', 'SAB', 'SYN'] },
]
export const boss = {
  name: 'Cinder Warden',
  max: 30500,
  limit: 180,
  threshold: 220,
  stagger: 9,
  chainResistance: 0,
  // Resistance shortens effect duration rather than adding random misses.
  resist: { slow: 0.25 },

  phases: [
    { at: 1, pattern: ['shot', 'sweep', 'shot', 'nova'] },
    { at: 0.5, barrier: 12, pattern: ['sweep', 'shot', 'nova', 'shot', 'nova'] },
  ],
  moves: {
    shot: { name: 'Rail shot', kind: 'magic', jam: 8, time: 4.5, power: 440, all: false },
    sweep: { name: 'Blade sweep', kind: 'physical', time: 5, power: 345, all: true },
    nova: { name: 'Core rupture', kind: 'magic', time: 6, power: 1120, all: true, danger: true },
  },
}

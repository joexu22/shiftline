// Things that can be carried, worn, lit, sworn or fought. Numbers only, no DOM.

export const items = {
  broth: { name: 'Broth', price: 18, tip: 'Everyone recovers half their HP.' },
  candle: { name: 'Votive candle', price: 45, tip: 'One person recovers fully.' },
  tonic: { name: 'Rain tonic', price: 30, tip: 'Refills Grace.' },
  samphire: { name: 'Salt samphire', tip: 'A sour green that grows where the sea reaches.', quest: true },
  key: { name: 'Cistern key', tip: 'It smells of soil and flowerpot.', quest: true },
  ring: { name: 'Plain ring', tip: 'The inside is worn smooth. The outside is not.', quest: true },
}

// hp is flat. atk and chg are percentages. begin lists party buffs, in seconds, a fight opens with.
export const gear = {
  worn: { name: 'Salt-worn shield', slot: 'hand', who: 'ash', atk: 0 },
  door: { name: 'Harbor door', slot: 'hand', who: 'ash', price: 110, hp: 140, atk: 10, tip: 'Still has its hinges.' },
  bronze: { name: 'Bell-bronze shield', slot: 'hand', who: 'ash', hp: 260, atk: 16, begin: { protect: 12 }, tip: 'Hums when struck.' },
  wardbook: { name: 'Ward book', slot: 'hand', who: 'io', atk: 0 },
  blank: { name: 'Blank ledger', slot: 'hand', who: 'io', price: 110, hp: 40, atk: 12, tip: 'Nobody is in it yet.' },
  hymnal: { name: 'Drowned hymnal', slot: 'hand', who: 'io', hp: 80, atk: 20, begin: { faith: 14 }, tip: 'The low parts are missing.' },
  watch: { name: 'Watch sword', slot: 'hand', who: 'cal', atk: 0 },
  spark: { name: 'Letter knife', slot: 'hand', who: 'vex', atk: 0 },
  kit: { name: 'House kit', slot: 'hand', who: 'nia', atk: 0 },
  ringkeys: { name: 'Ring of keys', slot: 'hand', who: 'rue', atk: 0 },
  foil: { name: 'Practice foil', slot: 'hand', who: 'len', atk: 0 },
  falchion: { name: 'Market falchion', slot: 'hand', who: 'cal', price: 150, atk: 12, tip: 'Good for rope.' },
  order: { name: 'Unsigned order', slot: 'hand', who: 'cal', atk: 24, chg: -4, tip: 'A heavy blade with a blank tag.' },
  sail: { name: 'Sailcloth coat', slot: 'coat', price: 80, hp: 130, tip: 'Three layers and a patch.' },
  quilt: { name: 'Quilted coat', slot: 'coat', price: 190, hp: 230, tip: 'Somebody stayed up for this.' },
  mail: { name: 'Salt mail', slot: 'coat', hp: 380, chg: -5, tip: 'Grew in the cistern over years.' },
  glass: { name: 'Sea glass', slot: 'charm', price: 90, hp: 40, calm: true, tip: 'The wearer cannot be Jammed.' },
  clock: { name: 'Tide clock', slot: 'charm', chg: 9, tip: 'Always eleven minutes early.' },
  penny: { name: 'Waiting penny', slot: 'charm', atk: 4, purse: 0.5, tip: 'Half again as many coins.' },
  rambell: { name: "Ram's bell", slot: 'charm', atk: 10, begin: { bravery: 14 }, tip: 'He kept it polished.' },
  thread: { name: "Wenna's thread", slot: 'charm', hp: 90, mend: 8, tip: 'Heals the wearer a little every second.' },
}
export const slots = { hand: 'Hand', coat: 'Coat', charm: 'Charm' }

// Small fires other climbers left behind. Whoever carries one is stronger for it, and
// it can be let out once in every fight.
export const embers = {
  cinder: { name: 'Cinder', color: '#ff9a5a', atk: 5, hp: 0, act: 'Flare', tip: 'A burst of fire that ignores armor.' },
  thistle: { name: 'Thistle', color: '#8fe07a', chg: 4, act: 'Spur', tip: 'Everyone’s ATB fills at once.' },
  dew: { name: 'Dew', color: '#8fd8ff', hp: 90, act: 'Mercy', tip: 'Heals everyone by 40% and raises the fallen.' },
  toll: { name: 'Toll', color: '#ffd76a', atk: 4, act: 'Peal', tip: 'Adds 60% chain and holds it for six seconds.' },
  rime: { name: 'Rime', color: '#c6f1ff', hp: 60, act: 'Hush', tip: 'Pushes the enemy’s attack back four seconds.' },
  horn: { name: 'Old Horn', color: '#ffb7a0', hp: 120, act: 'Rampart', tip: 'Protect and Shell for the whole party.' },
}

// Chosen at levels 3, 6 and 9. One of two, and minds can be changed.
export const vowLevels = [3, 6, 9]
export const vows = {
  ash: [
    [
      { name: 'Stand', tip: '+12% HP.', hp: 12 },
      { name: 'Step', tip: '+7% speed.', chg: 7 },
    ],
    [
      { name: 'Cover', tip: 'Sentinel is 20% stronger.', fit: ['SEN', 0.2] },
      { name: 'Hands', tip: 'Medic is 25% stronger.', fit: ['MED', 0.25] },
    ],
    [
      { name: 'Bulwark', tip: 'Fights open with Protect.', begin: { protect: 15 } },
      { name: 'Edge', tip: '+16% power.', atk: 16 },
    ],
  ],
  io: [
    [
      { name: 'Attend', tip: 'Medic is 20% stronger.', fit: ['MED', 0.2] },
      { name: 'Insist', tip: '+10% power.', atk: 10 },
    ],
    [
      { name: 'Quicken', tip: '+9% speed.', chg: 9 },
      { name: 'Endure', tip: '+16% HP.', hp: 16 },
    ],
    [
      { name: 'Good company', tip: 'Fights open with Haste.', begin: { haste: 12 } },
      { name: 'Plain speech', tip: 'Ravager is 25% stronger.', fit: ['RAV', 0.25] },
    ],
  ],
  cal: [
    [
      { name: 'Now', tip: '+7% speed.', chg: 7 },
      { name: 'Certain', tip: '+10% power.', atk: 10 },
    ],
    [
      { name: 'Order', tip: 'Commando is 18% stronger.', fit: ['COM', 0.18] },
      { name: 'Shield arm', tip: '+16% HP.', hp: 16 },
    ],
    [
      { name: 'Loud', tip: 'Fights open with Bravery.', begin: { bravery: 14 } },
      { name: 'Doubt', tip: 'Saboteur is 30% stronger.', fit: ['SAB', 0.3] },
    ],
  ],
  vex: [
    [
      { name: 'Margin', tip: '+8% speed.', chg: 8 },
      { name: 'Ink', tip: '+10% power.', atk: 10 },
    ],
    [
      { name: 'Aside', tip: 'Saboteur is 22% stronger.', fit: ['SAB', 0.22] },
      { name: 'Spark', tip: 'Ravager is 20% stronger.', fit: ['RAV', 0.2] },
    ],
    [
      { name: 'Draft', tip: 'Fights open with Faith.', begin: { faith: 12 } },
      { name: 'Last word', tip: '+16% power.', atk: 16 },
    ],
  ],
  nia: [
    [
      { name: 'Rounds', tip: '+14% HP.', hp: 14 },
      { name: 'Dose', tip: 'Medic is 22% stronger.', fit: ['MED', 0.22] },
    ],
    [
      { name: 'Steady', tip: '+8% speed.', chg: 8 },
      { name: 'House call', tip: 'Synergist is 20% stronger.', fit: ['SYN', 0.2] },
    ],
    [
      { name: 'Kit', tip: 'Fights open with Haste.', begin: { haste: 12 } },
      { name: 'Watch', tip: '+16% HP.', hp: 16 },
    ],
  ],
  rue: [
    [
      { name: 'Keys', tip: 'Saboteur is 20% stronger.', fit: ['SAB', 0.2] },
      { name: 'Portion', tip: '+12% HP.', hp: 12 },
    ],
    [
      { name: 'Larder', tip: 'Medic is 20% stronger.', fit: ['MED', 0.2] },
      { name: 'Latch', tip: 'Sentinel is 18% stronger.', fit: ['SEN', 0.18] },
    ],
    [
      { name: 'Broth', tip: 'Fights open with Protect.', begin: { protect: 12 } },
      { name: 'Hunger', tip: '+16% power.', atk: 16 },
    ],
  ],
  len: [
    [
      { name: 'Point', tip: '+10% power.', atk: 10 },
      { name: 'Step', tip: '+8% speed.', chg: 8 },
    ],
    [
      { name: 'Line', tip: 'Commando is 18% stronger.', fit: ['COM', 0.18] },
      { name: 'Guard', tip: 'Sentinel is 18% stronger.', fit: ['SEN', 0.18] },
    ],
    [
      { name: 'Open', tip: 'Fights open with Bravery.', begin: { bravery: 12 } },
      { name: 'Fourth', tip: 'Ravager is 22% stronger.', fit: ['RAV', 0.22] },
    ],
  ],
}

export const powers = {
  bear: { name: 'Bear', who: 'ash', cost: 1, color: '#ffcf65', tip: 'Drag a stone one step toward you. Walk into one to push it.' },
  listen: { name: 'Listen', who: 'io', cost: 1, color: '#f2a6d8', tip: 'Hear what someone is not saying.' },
  still: { name: 'Still', who: 'cal', cost: 1, color: '#9fe3ff', tip: 'Freeze a spout, or hold a creature where it stands. Two spouts at a time.' },
  tend: { name: 'Tend', who: 'io', cost: 2, color: '#9be88a', tip: 'Ask a dry sprout to grow.' },
}

const move = (name, kind, time, power, extra = {}) => ({ name, kind, time, power, all: false, ...extra })
const marked = { all: true, danger: true }
const foe = (name, sprite, level, max, threshold, moves, patterns, extra = {}) => ({
  name,
  sprite,
  level,
  max,
  threshold,
  limit: 240,
  stagger: 7,
  chainResistance: 0,
  resist: {},
  moves,
  phases: patterns.map((p, i) => (Array.isArray(p) ? { at: i ? 0.5 : 1, pattern: p } : p)),
  coins: 8,
  ...extra,
})
// ward multiplies damage by kind. Below 1 it shrugs that kind off, above 1 it is weak to it.
export const foes = {
  mite: foe('Salt mite', 'mite', 1, 1000, 999, {
    nip: move('Nip', 'physical', 4, 150),
    spit: move('Brine spit', 'magic', 5, 190),
  }, [['nip', 'nip', 'spit']], { coins: 9, note: 'Too small to have made any decisions.' }),
  crab: foe('Salt crab', 'crab', 2, 2400, 170, {
    pinch: move('Pinch', 'physical', 4, 220),
    slam: move('Shell slam', 'physical', 6, 760, marked),
  }, [['pinch', 'pinch', 'slam']], {
    ward: { physical: 0.45, magic: 1.5 }, coins: 14, note: 'Steel slides off the shell. Sparks do not.',
  }),
  thief: foe('Lantern thief', 'thief', 2, 2500, 170, {
    snuff: move('Snuff', 'magic', 4, 210, { jam: 7 }),
    flash: move('Stolen light', 'magic', 5, 170, { all: true }),
  }, [['snuff', 'snuff', 'flash']], {
    coins: 34, drop: ['tonic', 0.4], note: 'Takes light. Has no use for it.',
  }),
  pup: foe('Cinder pup', 'pup', 3, 3300, 175, {
    bite: move('Hot bite', 'physical', 3.6, 230),
    pounce: move('Pounce', 'physical', 6, 780, marked),
  }, [['bite', 'bite', 'pounce', 'bite']], { ward: { magic: 0.6, physical: 1.2 }, coins: 16, note: 'Sparks only make it happier. Hit it.' }),
  jelly: foe('Silt jelly', 'jelly', 4, 5000, 180, {
    sting: move('Sting', 'magic', 4, 260, { jam: 6 }),
    swell: move('Swell', 'magic', 5, 230, { all: true }),
  }, [['sting', 'swell']], {
    ward: { physical: 0.35, magic: 1.6 }, coins: 20, drop: ['broth', 0.4], note: 'A blade goes in and comes out clean. Use sparks.',
  }),
  snail: foe('Post snail', 'snail', 5, 17500, 190, {
    ram: move('Slow ram', 'physical', 5.5, 420),
    crush: move('Undelivered', 'physical', 7, 1050, marked),
  }, [['ram', 'crush']], {
    armor: 0.4, coins: 34, drop: ['candle', 0.3], note: 'Hard as a wall until it staggers. Then soft all through.',
  }),
  husk: foe('Drowned watchman', 'watch', 6, 21000, 200, {
    jab: move('Halberd jab', 'physical', 4, 300),
    toll: move('Wet bell', 'magic', 5, 240, { all: true }),
    fall: move('Gate fall', 'physical', 6.5, 1050, marked),
  }, [['jab', 'toll', 'jab', 'fall']], { coins: 30, drop: ['broth', 0.35], note: 'Kept its post after the water came.' }),
  jar: foe('Hungry jar', 'jar', 5, 21000, 190, {
    gulp: move('Gulp', 'physical', 4, 340),
    lid: move('Lid', 'physical', 6, 980, marked),
  }, [['gulp', 'gulp', 'lid']], { coins: 80, note: 'Not a jar.' }),
  matron: foe('The Silt Matron', 'jelly', 6, 31000, 220, {
    sting: move('Long sting', 'magic', 4, 300, { jam: 6 }),
    swell: move('Swell', 'magic', 5, 250, { all: true }),
    burst: move('High water', 'magic', 6.5, 1050, marked),
  }, [['sting', 'swell', 'burst'], { at: 0.5, barrier: 10, pattern: ['swell', 'sting', 'burst', 'sting'] }], {
    ward: { physical: 0.45, magic: 1.3 }, grown: true, boss: true, coins: 120, note: 'Everything that ever settled to the bottom.',
  }),
  ram: foe('The Old Ram', 'ram', 8, 84000, 240, {
    butt: move('Butt', 'physical', 3.6, 460),
    stamp: move('Stamp', 'physical', 5, 350, { all: true }),
    charge: move('Down the hill', 'physical', 6, 1300, marked),
  }, [['butt', 'stamp', 'charge'], { at: 0.5, pattern: ['butt', 'charge', 'butt', 'stamp', 'charge'] }], {
    grown: true, boss: true, coins: 160, stagger: 8, note: 'Has never once been moved.',
  }),
  hermit: foe('The Tolling Hermit', 'hermit', 8, 65000, 240, {
    claw: move('Claw', 'physical', 4, 450),
    ring: move('It rings', 'magic', 5, 340, { all: true, jam: 6 }),
    drop: move('The bell comes down', 'physical', 6.5, 1250, marked),
    lash: move('Bare claws', 'physical', 3.4, 480),
    crush: move('Nothing left to hide in', 'physical', 5.5, 1350, marked),
  }, [
    { at: 1, pattern: ['claw', 'ring', 'drop'], ward: { physical: 0.4, magic: 1.35 }, shut: true },
    { at: 0.55, pattern: ['lash', 'crush', 'lash', 'ring'], ward: { physical: 1.35, magic: 0.55 }, say: 'The bell cracks loose. Steel works now.' },
  ], { grown: true, boss: true, coins: 200, stagger: 8, note: 'It was small when it moved in.' }),
}
export const shop = {
  items: ['broth', 'candle', 'tonic'],
  gear: ['door', 'blank', 'falchion', 'sail', 'quilt', 'glass'],
}

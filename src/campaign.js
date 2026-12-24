// The climb: who is on it, where it goes, and what a save remembers. No DOM here.
import { roles, deck, boss } from './content.js'
import { createBattle } from './combat.js'
import { vows } from './tales.js'
import { vigor, force, total, levelOf, pace, foeLevel, worth, has, BENCH, CAP } from './growth.js'
import { applyBuild, buildMods, journeyGearMods } from './build.js'
import { deckAfterSwap } from './roster.js'
import {
  BAG,
  DEPTHS,
  depthCoins,
  depthPower,
  depthXp,
  depthShards,
  emptyWornLoot,
  rerollPrice,
  rerollItem,
  temperCost,
  temperItem,
  IMPRINTS,
  imprintCost,
  convertCost,
  convertSetItem,
  spareSetPiece,
  rollDrop,
  rollItem,
  salvageValue,
  scaleEnemy,
  upgradeCost,
  upgradeItem,
  validItem,
  bulkSalvagePlan,
  wornLootIds,
} from './loot.js'
import { applyLoadout, emptyLoadouts, snapshotLoadout, validLoadouts, cleanName, LOADOUT_SLOTS } from './loadouts.js'
import { canTake, emptySockets, emptySpecs, freePoints, specLean, specPoints, takeNode, validTaken } from './specs.js'
import { ASCEND_CAP, ascendGrowth, emptyAscend, maxDepthFor } from './sets.js'
import { applyPhase2 } from './phase2.js'
import { claimBounty, emptyBounties, validBounties } from './bounties.js'
import { validRequests } from './requests.js'
import { validComps } from './comps.js'
import { validRuns } from './analytics.js'
import { validRecords } from './gauntlet.js'
import { validMastery, masteryBonus } from './mastery.js'
import { validRuneBag, normalizeRunes, rollRune, addRune, gildedBonus } from './runes.js'
import { validBossBests, validBossClears, validHall } from './records.js'
import { validTrialLog } from './trial.js'

const person = (name, home, second, third, max, attack, charge, color, cloth, hair, shadow, look) => ({
  name,
  home,
  second,
  third,
  max,
  attack,
  charge,
  color,
  cloth,
  hair,
  shadow,
  look,
  fit: { [home]: 1.15, [second]: 1 },
})
export const cast = {
  ash: person('Ash', 'SEN', 'MED', 'COM', 1480, 0.88, 0.92, '#d7c4a3', '#a8875a', '#c9c4bb', '#7d776e', {
    tool: 'shield',
    hair: 'short',
  }),
  io: person('Io', 'SYN', 'MED', 'RAV', 1020, 0.94, 1.12, '#f2a6d8', '#c2466f', '#3a2c3c', '#241a28', {
    tool: 'book',
    hair: 'bun',
    robe: true,
  }),
  cal: person('Cal', 'COM', 'SEN', 'SAB', 1200, 1.08, 0.98, '#ffb067', '#c9822a', '#5b4131', '#3a2a22', {
    tool: 'sword',
    hair: 'short',
  }),
  vex: person('Vex', 'RAV', 'SAB', 'SYN', 920, 1.02, 1.22, '#7ecbff', '#2f66c4', '#6b4a34', '#432f24', {
    tool: 'letter',
    hair: 'spiky',
  }),
  nia: person('Nia', 'MED', 'SYN', 'SAB', 1100, 0.9, 1.05, '#7ddea8', '#3c8a45', '#4a3126', '#2f1f1a', {
    tool: 'vial',
    hair: 'long',
    robe: true,
  }),
  rue: person('Rue', 'SAB', 'SEN', 'MED', 1080, 0.96, 1.08, '#b7a6ff', '#5b37a8', '#2b2333', '#191420', {
    tool: 'keys',
    hair: 'bun',
    robe: true,
  }),
  len: person('Len', 'COM', 'RAV', 'SEN', 1140, 1.18, 0.9, '#f4f0e6', '#c9b27c', '#f7f4ee', '#b9b3c4', {
    tool: 'rapier',
    hair: 'spiky',
  }),
}
export const order = Object.keys(cast)

const move = (name, kind, time, power, extra = {}) => ({
  name,
  kind,
  time,
  power,
  all: false,
  ...extra,
})
const marked = { all: true, danger: true }
const foe = (name, sprite, max, threshold, moves, patterns, extra = {}) => ({
  name,
  sprite,
  max,
  limit: 240,
  threshold,
  stagger: 9,
  chainResistance: 0,
  resist: {},
  phases: patterns.map((pattern, i) => (i ? { at: 0.5, ...pattern } : { at: 1, pattern })),
  moves,
  ...extra,
})

const story = (title, pages) => ({ type: 'story', title, pages })
const fight = (title, brief, enemy) => ({ type: 'fight', title, brief, enemy })
const trial = (title, brief, enemy, after) => ({ type: 'boss', title, brief, enemy, after })

export const stops = [
  {
    key: 'gate',
    name: 'The Gate',
    place: 'before the mountain',
    scene: 'salt',
    line: 'Ash is alone on the salt stair. Learn the fight.',
    nodes: [
      {
        type: 'gate',
        title: 'Four on the stair',
        brief: 'A mite, a pup, a thief and a ram. Each one teaches a single verb.',
      },
    ],
  },
  {
    key: 'pride',
    name: 'Pride',
    virtue: 'Humility',
    place: 'The Last Watch',
    who: 'ash',
    scene: 'salt',
    line: 'Ash called it humility. Hell called it pride.',
    nodes: [
      story('The Last Watch', [
        'Ash kept the south gate of a salt town with a company of six. A recruit named Pell asked for the second hour, because Ash had not slept. Ash refused. If Pell stood in the arch, the gate would be someone else’s.',
        'Raiders came at dusk. The boats were ready. The company only needed the order to drop back and run. Ash stayed in the arch and took every blow that would have landed on the stair. Pell died on that stair, behind Ash, unused. The boats burned while Ash was still standing.',
        'In the morning the gate was held and the town was gone. Ash lived, covered in other people’s blood, proud of the posture. Hell kept the posture.',
      ]),
      fight(
        'The watchman',
        'Ash alone, three jobs. Strike to hurt it, Wall when it swings, Hands to mend. Idle jobs charge faster.',
        foe(
          'Hollow Watchman',
          'watch',
          2500,
          999,
          {
            jab: move('Halberd jab', 'physical', 5, 230),
            toll: move('Bell strike', 'magic', 6, 330),
          },
          [['jab', 'jab', 'toll']],
        ),
      ),
      fight(
        'The second hour',
        'It winds up a marked blow now. Be on Wall for it, press G, and stay there until it lands.',
        foe(
          'Second Watchman',
          'watch',
          2900,
          999,
          {
            jab: move('Halberd jab', 'physical', 4.5, 250),
            fall: move('Gate fall', 'physical', 6.5, 1150, marked),
          },
          [['jab', 'jab', 'fall']],
          { grown: true },
        ),
      ),
      trial(
        'The Unfallen Arch',
        'Io has come up the stair. There are two of you now.',
        foe(
          'The Unfallen Arch',
          'arch',
          7800,
          200,
          {
            stone: move('Falling stone', 'physical', 4.5, 330),
            sweep: move('Chain sweep', 'physical', 5, 230, { all: true }),
            gate: move('The gate comes down', 'physical', 7, 1000, marked),
          },
          [
            ['stone', 'sweep', 'gate'],
            { pattern: ['sweep', 'gate', 'stone', 'gate'] },
          ],
          {
            road: {
              kind: 'yield',
              who: 'Ash',
              need: 1,
              text: 'Let someone else take the hit',
              how: 'Shift to Step aside, where Io is the Sentinel. Press G or tap Sentry so Io takes the marked blow.',
            },
          },
        ),
        [
          'Io’s arms shook for an hour afterward. Ash counted the hour out loud and did not once offer to have taken it.',
          'The arch behind them was empty. Nothing came through it.',
        ],
      ),
    ],
  },
  {
    key: 'envy',
    name: 'Envy',
    virtue: 'Kindness',
    place: 'The Rewritten Line',
    who: 'io',
    scene: 'hall',
    line: 'Io called it kindness. Hell kept the book, not the favors.',
    nodes: [
      story('The Rewritten Line', [
        'Io kept the infirmary book in a house of singers. The star was a tenor named Maren. The overlooked were the chorus, especially Sef, who had never been given a solo. Fever came, and there were four doses of the bark. The house would spend them on Maren. Without the star, the house died.',
        'Io rewrote the line. Maren was marked already attended. Three doses went to the chorus. Sef lived. Maren died in a room Io did not visit, because a visit would have been one more favor to someone who had been favored enough. Io told Sef that someone had finally chosen her.',
        'Hell kept the rewritten line.',
      ]),
      fight(
        'The understudy',
        'New verb: Focus. Tap a party card, or press F, to choose who a Synergist gives Favor. Favor is 50% more damage for twelve seconds.',
        foe(
          'Understudy',
          'moth',
          6200,
          190,
          {
            dust: move('Wing dust', 'magic', 4.5, 250, { jam: 6 }),
            note: move('Flat note', 'magic', 5, 190, { all: true }),
          },
          [['dust', 'note']],
        ),
      ),
      fight(
        'The full chorus',
        'More of them, singing louder. The marked note needs a Sentinel. Keep Favor on whoever is doing the work.',
        foe(
          'The Chorus',
          'moth',
          7800,
          200,
          {
            dust: move('Wing dust', 'magic', 4, 270, { jam: 6 }),
            note: move('Flat note', 'magic', 5, 220, { all: true }),
            high: move('The high note', 'magic', 6.5, 900, marked),
          },
          [['dust', 'note', 'high']],
          { grown: true },
        ),
      ),
      trial(
        'The Ledger',
        'It has a line for every slight. It is waiting for Io to add another.',
        foe(
          'The Ledger',
          'ledger',
          10500,
          210,
          {
            strike: move('Struck from the page', 'magic', 4.5, 340, { jam: 6 }),
            sum: move('Running total', 'magic', 5, 240, { all: true }),
            close: move('The book closes', 'magic', 6.5, 950, marked),
          },
          [
            ['strike', 'sum', 'close'],
            { barrier: 10, pattern: ['sum', 'strike', 'close', 'strike'] },
          ],
          {
            road: {
              kind: 'favor',
              who: 'Io',
              need: 1,
              text: 'Help the one who is already winning',
              how: 'Focus the fighter marked LEAD, then shift Io to Synergist so Favor lands on them.',
            },
          },
        ),
        [
          'Io wrote the line down as it happened: who was ahead, and who was helped. The two names were the same.',
          'The page did not ask to be balanced.',
        ],
      ),
    ],
  },
  {
    key: 'wrath',
    name: 'Wrath',
    virtue: 'Patience',
    place: 'The Clean Order',
    who: 'cal',
    scene: 'market',
    line: 'Cal called it patience. The hall went quiet.',
    nodes: [
      story('The Clean Order', [
        'Cal had the watch in a market city and one order left to give. A gang held the cloth hall with the hostages mixed in among them, so a volley would kill both. The sergeants wanted the volley now. Cal told them to wait until the guilty stood apart from the innocent.',
        'They waited an hour. The gang killed hostages to make a lane. Cal still waited, because a lane made of bodies was not a clean shot. At dusk the hall went quiet. Cal walked in, found only the guilty left, and gave the order. It was perfect. It was late.',
        'Hell called that hour wrath with clean hands.',
      ]),
      fight(
        'Crows on the hall',
        'New verb: Break. Press E to spend an unfinished chain as one heavy blow. You need a living Commando. Chains fade fast up here.',
        foe(
          'Hall Crow',
          'crow',
          25000,
          280,
          {
            peck: move('Peck', 'physical', 4, 330),
            wings: move('Black wings', 'physical', 5, 250, { all: true }),
          },
          [['peck', 'peck', 'wings']],
          { drain: 1.6 },
        ),
      ),
      fight(
        'The sergeants’ crow',
        'It cuts harder and the chain is worse. Save what you can with Break before it drops.',
        foe(
          'Sergeant Crow',
          'crow',
          31000,
          300,
          {
            peck: move('Peck', 'physical', 4, 360),
            wings: move('Black wings', 'physical', 5, 280, { all: true }),
            volley: move('Late volley', 'physical', 6, 1000, marked),
          },
          [['peck', 'wings', 'volley']],
          { drain: 1.6, grown: true },
        ),
      ),
      trial(
        'The Clean Volley',
        'A rank of crossbows that has never once fired early.',
        foe(
          'The Clean Volley',
          'volley',
          48000,
          300,
          {
            bolt: move('Clean bolt', 'physical', 4, 420),
            rank: move('First rank', 'physical', 5, 310, { all: true }),
            order: move('The perfect order', 'physical', 6, 1100, marked),
          },
          [
            ['bolt', 'rank', 'bolt', 'order'],
            { barrier: 10, pattern: ['rank', 'bolt', 'order', 'bolt'] },
          ],
          {
            drain: 1.5,
            road: {
              kind: 'break',
              who: 'Cal',
              need: 1,
              text: 'Spend the chain while it is ugly',
              how: 'With Cal as a Commando and the chain above 100%, press E or tap Break to spend it early.',
            },
          },
        ),
        [
          'It was a bad blow. It was badly timed and it left Cal open, and it landed while there was still someone to save.',
          '“Four seconds,” said Cal. “I had four seconds left and I did not use them.”',
        ],
      ),
    ],
  },
  {
    key: 'sloth',
    name: 'Sloth',
    virtue: 'Diligence',
    place: 'The Dry Letter',
    who: 'vex',
    scene: 'peaks',
    line: 'Vex called it diligence. The letter was dry.',
    nodes: [
      story('The Dry Letter', [
        'Vex carried the evacuation order for a mining camp. One road, one storm, one seal. Vex checked the bridge, then the horses, then the wording, because a wrong word would send the camp to the wrong ridge. Vex rewrote the word and resealed the letter. Then Vex waited for the rain to thin, so the paper would not soak.',
        'The rain thinned at dusk. Vex arrived to a camp that had heard nothing and dug until the seam blew. The letter was dry. The seal was beautiful.',
        'Hell filed the dry letter under sloth.',
      ]),
      fight(
        'Post on the road',
        'It marks you often. Leave for a Sentinel the moment the cast turns red. Unspent slots come with you.',
        foe(
          'Post Snail',
          'snail',
          33000,
          240,
          {
            spit: move('Wet ink', 'magic', 4, 330, { jam: 6 }),
            roll: move('Rockfall', 'physical', 5, 850, marked),
          },
          [['spit', 'roll']],
        ),
      ),
      fight(
        'The storm road',
        'Faster marks, thicker shell. Bring a Saboteur to soften it.',
        foe(
          'Storm Snail',
          'snail',
          38000,
          250,
          {
            spit: move('Wet ink', 'magic', 3.5, 350, { jam: 6 }),
            hail: move('Hail', 'magic', 4.5, 270, { all: true }),
            roll: move('Rockfall', 'physical', 5, 950, marked),
          },
          [['spit', 'roll', 'hail', 'roll']],
          { grown: true },
        ),
      ),
      trial(
        'The Dry Seal',
        'It checks the wax. It checks the wax again.',
        foe(
          'The Dry Seal',
          'seal',
          55000,
          250,
          {
            wax: move('Hot wax', 'magic', 4, 430, { jam: 8 }),
            reword: move('Reworded', 'magic', 5, 300, { all: true }),
            seam: move('The seam blows', 'magic', 6, 1150, marked),
          },
          [
            ['wax', 'reword', 'seam'],
            { barrier: 12, pattern: ['seam', 'wax', 'seam', 'reword'] },
          ],
          {
            road: {
              kind: 'leave',
              who: 'Vex',
              need: 1,
              text: 'Leave with a full slot unspent',
              how: 'While a marked attack is casting, shift Vex off offense to a formation with a Sentinel. Vex must still hold a full slot.',
            },
          },
        ),
        [
          'There was a slot still full when Vex ran. It itched all the way down the ridge.',
          'The camp was already packing. Nobody asked about the seal.',
        ],
      ),
    ],
  },
  {
    key: 'greed',
    name: 'Greed',
    virtue: 'Charity',
    place: 'The Second Room',
    who: 'nia',
    scene: 'river',
    line: 'Nia called it charity. The key stayed in her pocket.',
    nodes: [
      story('The Second Room', [
        'Nia kept the free beds in a river ward. Her student Oss opened a second room with stores she had given him. People went to Oss because he let them pay him back in work. Nia could not bear the paying back. She moved his stores down to the poorer beds each night until his room failed and the ward had one pair of hands again.',
        'A fever came with one vial left. Oss was sick. A stranger was sick. Nia gave the vial to the stranger. Oss had tried to become a giver. The stranger had only need. Oss died looking at her. The key to the second room stayed in Nia’s pocket.',
        'Hell kept the key.',
      ]),
      fight(
        'Jars that count',
        'These hit one person very hard. A Medic raises the fallen, and the fight goes on while they do.',
        foe(
          'Tithe Jar',
          'jar',
          35000,
          240,
          {
            pay: move('Payment due', 'magic', 4.5, 760),
            spill: move('Spill', 'magic', 5, 270, { all: true }),
          },
          [['spill', 'pay']],
        ),
      ),
      fight(
        'The poorer beds',
        'It collects faster now. Decide who can afford to be hit.',
        foe(
          'Alms Jar',
          'jar',
          38000,
          250,
          {
            pay: move('Payment due', 'magic', 4, 820),
            spill: move('Spill', 'magic', 4.5, 290, { all: true }),
            flood: move('River comes up', 'magic', 6, 1050, marked),
          },
          [['pay', 'spill', 'flood']],
          { grown: true },
        ),
      ),
      trial(
        'The Keeper of Keys',
        'It takes one person outright. Everything in Nia will want to spend the turn on them.',
        foe(
          'The Keeper of Keys',
          'keeper',
          52000,
          250,
          {
            turn: move('Turn of the key', 'magic', 4.5, 380),
            ward: move('Empty ward', 'magic', 5, 270, { all: true }),
            collect: move('Collect', 'magic', 6, 380, { toll: true }),
            last: move('The last vial', 'magic', 6.5, 1050, marked),
          },
          [
            ['turn', 'collect', 'ward', 'turn', 'last'],
            { pattern: ['ward', 'collect', 'turn', 'last', 'turn'] },
          ],
          {
            road: {
              kind: 'down',
              who: 'Nia',
              need: 10,
              text: 'Let one person stay down',
              how: 'After Collect takes someone, keep every Medic away for ten seconds. Then raise them.',
            },
          },
        ),
        [
          'Ten seconds is a long time to stand beside someone. Nia said the name first, the way she always did, and then she kept walking.',
          'They got up on their own afterward, and paid her back in work. She let them.',
        ],
      ),
    ],
  },
  {
    key: 'gluttony',
    name: 'Gluttony',
    virtue: 'Temperance',
    place: 'The Locked Kitchen',
    who: 'rue',
    scene: 'fort',
    line: 'Rue called it temperance. The wounded got broth.',
    nodes: [
      story('The Locked Kitchen', [
        'Rue stewarded a fort on the night a battle had already been won. The kitchen was full. The wounded in the yard needed meat and wine if they were going to walk out in the morning. A captain told Rue to open the stores.',
        'Rue locked them. A feast on the night of the dead was gluttony, and the wounded could have broth. Broth was not enough. By morning the strong had slept hungry and the weak had died temperate. The kitchen was still full when the fort was abandoned.',
        'Hell left Rue the key and the smell.',
      ]),
      fight(
        'Kitchen fire',
        'Iron skin. Almost nothing hurts it until it staggers, so build the chain and then eat well.',
        foe(
          'Stove Imp',
          'stove',
          27000,
          220,
          {
            spark: move('Grease fire', 'magic', 4, 360),
            smoke: move('Smoke', 'magic', 5, 280, { all: true }),
          },
          [['spark', 'spark', 'smoke']],
          { armor: 0.45 },
        ),
      ),
      fight(
        'The cold larder',
        'Same iron, worse temper. Do not leave the window early.',
        foe(
          'Larder Imp',
          'stove',
          32000,
          230,
          {
            spark: move('Grease fire', 'magic', 4, 390),
            smoke: move('Smoke', 'magic', 5, 300, { all: true }),
            door: move('Oven door', 'physical', 6, 1050, marked),
          },
          [['spark', 'smoke', 'door']],
          { armor: 0.45, grown: true },
        ),
      ),
      trial(
        'The Locked Pantry',
        'The table is set behind the padlock. Rue already wants to leave it.',
        foe(
          'The Locked Pantry',
          'pantry',
          46000,
          235,
          {
            broth: move('Thin broth', 'magic', 4, 400, { jam: 6 }),
            slam: move('Iron door', 'physical', 5, 320, { all: true }),
            bolt: move('Bolt and key', 'physical', 6, 1150, marked),
          },
          [
            ['broth', 'slam', 'broth', 'bolt'],
            { pattern: ['slam', 'broth', 'bolt', 'broth'] },
          ],
          {
            armor: 0.5,
            road: {
              kind: 'stay',
              who: 'Rue',
              need: 7,
              text: 'Stay at the table while it is open',
              how: 'When it staggers, keep at least two attackers out for seven seconds. Do not run to safety.',
            },
          },
        ),
        [
          'Rue ate standing up, with both hands, until the window closed. It was not elegant.',
          '“Stop,” said Rue, and then, after a moment, “No. A little more.”',
        ],
      ),
    ],
  },
  {
    key: 'lust',
    name: 'Lust',
    virtue: 'Chastity',
    place: 'Three Openings',
    who: 'len',
    scene: 'alley',
    line: 'Len called it chastity. The fourth opening was beautiful.',
    nodes: [
      story('Three Openings', [
        'Len was the sworn sword of a clerk named Ivo. In an alley there were three men and three ugly chances: a back, a knee, a hand on Ivo’s collar. Len saw each one and let it go. A clumsy kill would have stained the oath.',
        'The fourth opening was beautiful. It arrived after Ivo had stopped making sound. Len took it. One body, perfect. Ivo on the stones.',
        'Hell kept the three chances Len would not spend.',
      ]),
      fight(
        'The first mirror',
        'It parries any full volley. Fire early with Q, before the last slot fills, and the blow gets through. A stagger drops its guard.',
        foe(
          'Mirror Duelist',
          'mirror',
          33000,
          330,
          {
            thrust: move('Answering thrust', 'physical', 4, 380),
            glare: move('Glare', 'magic', 5, 280, { all: true }),
          },
          [['thrust', 'glare', 'thrust']],
          { mirror: true },
        ),
      ),
      fight(
        'The second mirror',
        'Quicker, and it has learned one marked blow of its own.',
        foe(
          'Mirror Master',
          'mirror',
          38000,
          340,
          {
            thrust: move('Answering thrust', 'physical', 3.6, 400),
            glare: move('Glare', 'magic', 5, 300, { all: true }),
            form: move('Perfect form', 'physical', 6, 1100, marked),
          },
          [['thrust', 'glare', 'form']],
          { mirror: true, grown: true },
        ),
      ),
      trial(
        'The Perfect Fourth',
        'It has been holding this pose since the alley. It is waiting for Len to be ready.',
        foe(
          'The Perfect Fourth',
          'fourth',
          54000,
          330,
          {
            back: move('A back', 'physical', 4, 420),
            knee: move('A knee', 'physical', 4, 420),
            collar: move('A hand on a collar', 'physical', 5, 320, { all: true }),
            fourth: move('The beautiful one', 'physical', 6, 1200, marked),
          },
          [
            ['back', 'knee', 'collar', 'fourth'],
            { barrier: 10, pattern: ['collar', 'back', 'fourth', 'knee', 'fourth'] },
          ],
          {
            mirror: true,
            road: {
              kind: 'flawed',
              who: 'Len',
              need: 3,
              text: 'Spend three flawed hits',
              how: 'With Len as a Commando, press Q or tap Fire early before the last slot fills. Three early hits, one for each chance.',
            },
          },
        ),
        [
          'A back. A knee. A hand on a collar. Len took all three this time, and every one of them was clumsy.',
          'Len did not describe them. Then, quietly: “They were good enough.”',
        ],
      ),
    ],
  },
  {
    key: 'warden',
    name: 'The Warden',
    place: 'the top of the stair',
    scene: 'city',
    line: 'The last lock. Any three of the seven.',
    nodes: [
      story('The top of the stair', [
        'There is no eighth terrace. There is a machine, and past the machine there is weather.',
        'It was built to keep people exactly as they were on the worst day of their lives. It is very good at this. It has never met anyone after the climb.',
      ]),
      trial(
        'Cinder Warden',
        'Everything you have learned, six formations, three minutes until meltdown.',
        { ...boss, max: 64000 },
        [],
      ),
    ],
  },
  {
    key: 'sovereign',
    name: 'Cinder Sovereign',
    place: 'past the last lock',
    scene: 'city',
    optional: true,
    line: 'The Warden was the lock. The Sovereign is what the lock was keeping warm.',
    nodes: [
      trial(
        'Cinder Sovereign',
        'An optional pinnacle. Bring Ascension, Mythic gear, +5 imprints, and Radiant Runes.',
        {
          name: 'Cinder Sovereign',
          sprite: 'arch',
          max: 340000,
          limit: 210,
          threshold: 240,
          stagger: 8,
          chainResistance: 0.08,
          resist: { slow: 0.3 },
          phases: [
            { at: 1, pattern: ['brand', 'crown', 'brand', 'pyre'] },
            { at: 0.55, barrier: 14, pattern: ['crown', 'pyre', 'brand', 'pyre'] },
          ],
          moves: {
            brand: { name: 'Sovereign brand', kind: 'magic', time: 3.6, power: 780, all: false },
            crown: { name: 'Crown sweep', kind: 'physical', time: 4.4, power: 640, all: true },
            pyre: { name: 'Cinder pyre', kind: 'magic', time: 5.2, power: 2200, all: true, danger: true },
          },
        },
        [],
      ),
    ],
  },
]
export const epilogue = [
  ['ash', 'Ash sleeps through the second hour. Someone else has the arch.'],
  ['io', 'Io burned the ledger, and still notices who has not been looked at.'],
  ['cal', 'Cal gives the order when it is needed. Some of them are bad orders.'],
  ['vex', 'Vex delivers the mail wet.'],
  ['nia', 'Nia unlocked the second room and went home at a reasonable time.'],
  ['rue', 'Rue keeps the kitchen. It has no door.'],
  ['len', 'Len is learning the violin, badly, on purpose, where people can hear.'],
]

export const levels = {
  gentle: { name: 'Gentle', power: 0.65, tip: 'Enemies hit 35% softer.' },
  standard: { name: 'Standard', power: 1, tip: 'The climb as written.' },
  harsh: { name: 'Harsh', power: 1.35, tip: 'Enemies hit 35% harder.' },
}

// Progress is one frontier. Who has been met and who has climbed follow from it.
export const fresh = () => ({
  v: 1,
  at: [0, 0],
  done: false,
  party: ['ash', 'io', 'cal'],
  decks: {},
  deckStart: {},
  runs: [],
  gauntletRecords: { bestWave: 0, highestDepth: -1, fastestClear: null },
  trialBest: 0,
  trialLog: {},
  mastery: { unlocked: [], depth: 0, stagger: false, dummyDps: 0, virtueBoss: false, sinBoss: false, sovereign: false },
  best: {},
  level: 'standard',
  told: {},
  vows: {},
  xp: {},
  coins: 0,
  shards: 0,
  depth: 0,
  lootSeq: 1,
  loot: [],
  runes: {},
  wornLoot: emptyWornLoot(order),
  specs: emptySpecs(order),
  sockets: emptySockets(order),
  embers: {},
  ascend: emptyAscend(order),
  loadouts: emptyLoadouts(order),
  comps: [null, null, null],
  sovereignClear: false,
  mythicPity: 0,
  bounties: emptyBounties(),
  requests: { done: {}, claimed: {}, thanks: '' },
  banterSeen: [],
  setTokens: 0,
  bossBests: {},
  bossClears: {},
  pinnedHunt: null,
  records: { dummyDps: 0, burst: 0, depth: 0, sovereignTime: null, gauntletWave: 0 },
})
const before = (a, b) => a[0] < b[0] || (a[0] === b[0] && a[1] < b[1])
export const cleared = (save, s, n) => {
  if (stops[s]?.optional) return !!save.sovereignClear || !!save.best?.[s + '.' + n]
  return save.done || before([s, n], save.at)
}
export const open = (save, s, n) => {
  if (!stops[s]?.nodes[n]) return false
  if (stops[s].optional) return !!save.done || !!save.playtestAll
  return save.done || !before(save.at, [s, n])
}
export const climbed = (save, id) => {
  const s = stops.findIndex((t) => t.who === id)
  return cleared(save, s, stops[s].nodes.length - 1)
}
export function nextFrontier(save) {
  for (let s = 0; s < stops.length; s++) {
    if (stops[s].optional) continue
    if (!open(save, s, 0)) continue
    if (!cleared(save, s, stops[s].nodes.length - 1)) return s
  }
  const sovereign = stops.findIndex((stop) => stop.key === 'sovereign')
  if (sovereign >= 0 && open(save, sovereign, 0)) return sovereign
  return Math.max(0, Math.min(stops.length - 1, save.at?.[0] ?? 0))
}
export function met(save) {
  if (save.playtestAll) return [...order]
  if (save.unified) {
    const known = new Set(save.met ?? save.party ?? ['ash'])
    known.add('ash')
    if (save.party?.includes('io') || save.flags?.io) known.add('io')
    if (save.party?.includes('cal') || save.flags?.cal) known.add('cal')
    for (const id of order) {
      const s = stops.findIndex((t) => t.who === id)
      if (s >= 0 && cleared(save, s, 0)) known.add(id)
    }
    return order.filter((id) => known.has(id))
  }
  if (save.playtestAll) return [...order]
  return order.filter((id) => {
    if (id === 'ash') return true
    if (id === 'io') return open(save, 1, 3)
    return cleared(save, stops.findIndex((t) => t.who === id), 0)
  })
}
export function advance(save, s, n) {
  if (stops[s]?.optional) {
    if (!open(save, s, n)) return save
    return { ...save, sovereignClear: true }
  }
  if (save.done || save.at[0] !== s || save.at[1] !== n) return save
  const next = stops[s].nodes[n + 1] ? [s, n + 1] : [s + 1, 0]
  if (!stops[next[0]] || stops[next[0]]?.optional) return { ...save, done: true }
  return { ...save, at: next }
}
// Which fighters a node fields: fixed early, chosen from Wrath on.
export function field(save, s, n) {
  if (s === 1) return { ids: n === 3 ? ['ash', 'io'] : ['ash'], fixed: true }
  if (s === 2) return { ids: ['ash', 'io'], fixed: true }
  const need = stops[s].nodes[n].type === 'boss' ? stops[s].who : null
  const known = met(save)
  let ids = save.party.filter((id) => known.includes(id))
  for (const id of known) if (ids.length < 3 && !ids.includes(id)) ids.push(id)
  ids = ids.slice(0, 3)
  if (need && !ids.includes(need)) ids[2] = need
  return { ids, fixed: false, need }
}

const solo = [
  { name: 'Strike', roles: ['COM'] },
  { name: 'Wall', roles: ['SEN'] },
  { name: 'Hands', roles: ['MED'] },
]
const pair = [
  { name: 'Assault', roles: ['COM', 'RAV'] },
  { name: 'Overload', roles: ['RAV', 'RAV'] },
  { name: 'Execution', roles: ['COM', 'COM'] },
  { name: 'Shelter', roles: ['SEN', 'MED'] },
  { name: 'Step aside', roles: ['MED', 'SEN'] },
  { name: 'Blessing', roles: ['COM', 'SYN'] },
]
const swaps = [
  [0, 1, 2],
  [0, 2, 1],
  [1, 0, 2],
  [1, 2, 0],
  [2, 0, 1],
  [2, 1, 0],
]
// Hand each formation's jobs to whoever knows them best.
export function defaultDeck(ids) {
  if (ids.length < 3) return structuredClone(ids.length === 1 ? solo : pair)
  return deck.map((f) => {
    const score = (o) =>
      o.reduce((n, from, i) => {
        const p = cast[ids[i]],
          r = f.roles[from]
        return n + (p.home === r ? 3 : p.second === r ? 2 : 0)
      }, 0)
    const best = swaps.reduce((a, b) => (score(b) > score(a) ? b : a))
    return { name: f.name, roles: best.map((i) => f.roles[i]) }
  })
}
// Fights in climbing order. A fight's place decides its level.
const ladder = stops.flatMap((t, s) => t.nodes.flatMap((n, i) => (n.enemy ? [s + '.' + i] : [])))
const rung = (s, n) => ladder.indexOf(s + '.' + n)
export const levelAt = (s, n) => foeLevel(rung(s, n))
// Newcomers, and climbs saved before levels existed, stand level with the stair.
export function xpOf(save, id) {
  return save.xp[id] ?? total(pace(ladder.filter((k) => cleared(save, ...k.split('.').map(Number))).length))
}
export function fighter(save, id) {
  const p = cast[id],
    level = levelOf(xpOf(save, id)),
    stacks = save.ascend?.[id] ?? 0,
    grown = ascendGrowth(stacks)
  const fit = {
    [p.home]: has('home', level) ? 1.25 : 1.15,
    [p.second]: has('second', level) ? 1.15 : 1,
    ...(has('third', level) ? { [p.third]: 1 } : {}),
  }
  let max = Math.round(p.max * vigor(level) * grown)
  let attack = p.attack * force(level) * grown
  let charge = p.charge
  let begin = {}
  if (save.unified) {
    const gearMods = journeyGearMods(save, id)
    max = Math.round((max + gearMods.hp) * (1 + gearMods.hpPct / 100))
    attack *= 1 + gearMods.atk / 100
    charge *= 1 + gearMods.chg / 100
    begin = gearMods.begin
    for (const [role, n] of Object.entries(gearMods.fit)) fit[role] = (fit[role] ?? 0.75) + n
  }
  const built = applyBuild(
    {
      ...p,
      id,
      level,
      ascend: stacks,
      max,
      attack,
      charge,
      mend: vigor(level),
      begin,
      calm: false,
      regen: 0,
      // Two slots at the gate, a third with the mark, and a fourth for climbing your own terrace.
      slots: climbed(save, id) ? 4 : save.flags?.shrine ? 3 : save.unified ? 3 : 3,
      fit,
    },
    buildMods(save, id),
  )
  const lean = specLean(id, save.specs?.[id] ?? [])
  built.virtue = lean.virtue
  built.sin = lean.sin
  return built
}
export const openSpecs = (save, id) => freePoints(id, fighter(save, id).level, save.specs?.[id] ?? [], save.ascend?.[id] ?? 0)
export const specCap = (save, id) => specPoints(fighter(save, id).level, save.ascend?.[id] ?? 0)
export const depthCap = (save) => Math.max(5, ...order.map((id) => maxDepthFor(save.ascend?.[id] ?? 0)))
// Everyone met learns something. Those who fought learn most.
export function award(save, s, n, ids) {
  const first = !cleared(save, s, n)
  const prize = worth(rung(s, n), first)
  const xp = { ...save.xp }
  const gains = met(save).map((id) => {
    const before = xpOf(save, id)
    xp[id] = Math.min(total(CAP), before + depthXp(Math.round(prize * (ids.includes(id) ? 1 : BENCH)), save.depth ?? 0))
    return { id, fought: ids.includes(id), before, after: xp[id], from: levelOf(before), to: levelOf(xp[id]) }
  })
  return { save: { ...save, xp }, gains }
}
const deckKey = (ids) => ids.join('-')
export function fits(d, ids) {
  const base = defaultDeck(ids)
  return (
    Array.isArray(d) &&
    d.length === base.length &&
    d.every(
      (f) =>
        typeof f?.name === 'string' &&
        f.name.trim() &&
        f.name.length <= 24 &&
        Array.isArray(f.roles) &&
        f.roles.length === ids.length &&
        f.roles.every((r) => typeof r === 'string' && Object.hasOwn(roles, r)),
    )
  )
}
export function deckFor(save, ids) {
  const kept = save.decks[deckKey(ids)]
  return structuredClone(fits(kept, ids) ? kept : defaultDeck(ids))
}
export function setParty(save, ids) {
  const known = met(save)
  const party = [...new Set(ids)].filter((id) => known.includes(id))
  if (party.length !== 3) return save
  const next = { ...save, party }
  next.decks = { ...(save.decks ?? {}), [party.join('-')]: deckAfterSwap(save, party, (id) => fighter(next, id).level) }
  return next
}
export const keepDeck = (save, ids, d) => ({
  ...save,
  decks: { ...save.decks, [deckKey(ids)]: structuredClone(d) },
})
export function setup(save, s, n, ids = field(save, s, n).ids) {
  const level = levelAt(s, n),
    base = stops[s].nodes[n].enemy
  const depth = DEPTHS.includes(save.depth) ? save.depth : 0
  const node = stops[s].nodes[n]
  const enemy = applyPhase2(scaleEnemy({ ...base, level, max: Math.round(base.max * force(level)) }, depth), depth, {
    boss: node.type === 'boss',
    sovereign: stops[s].key === 'sovereign',
  })
  return createBattle(deckFor(save, ids), enemy, {
    roster: ids.map((id) => fighter(save, id)),
    schemaGauges: ids.length === 1,
    favor: s >= 2,
    break: s >= 3,
    power: levels[save.level].power * vigor(level) * depthPower(depth),
    start: save.deckStart?.[ids.join('-')] ?? 0,
  })
}
export function record(save, s, n, time) {
  const key = s + '.' + n
  const old = save.best[key]
  return old && old <= time ? save : { ...save, best: { ...save.best, [key]: time } }
}
// A damaged or hand-edited save falls back field by field instead of crashing.
export function restore(text) {
  let raw
  try {
    raw = JSON.parse(text)
  } catch {}
  if (!raw || raw.v !== 1) return null
  const save = fresh()
  const [s, n] = Array.isArray(raw.at) ? raw.at : []
  if (Number.isInteger(s) && Number.isInteger(n) && stops[s]?.nodes[n]) save.at = [s, n]
  save.done = raw.done === true
  save.sovereignClear = raw.sovereignClear === true
  save.mythicPity = Number.isInteger(raw.mythicPity) ? Math.max(0, Math.min(4, raw.mythicPity)) : 0
  if (raw.playtestAll === true) save.playtestAll = true
  if (Object.hasOwn(levels, raw.level)) save.level = raw.level
  if (Array.isArray(raw.party)) {
    const party = [...new Set(raw.party)].filter((id) => order.includes(id))
    if (party.length === 3) save.party = party
  }
  for (const [k, d] of Object.entries(raw.decks ?? {})) {
    const ids = k.split('-')
    if (ids.length <= 3 && ids.every((id) => order.includes(id)) && fits(d, ids)) save.decks[k] = d
  }
  save.deckStart = {}
  for (const [k, n] of Object.entries(raw.deckStart ?? {})) {
    const ids = k.split('-')
    if (ids.length <= 3 && ids.every((id) => order.includes(id)) && Number.isInteger(n) && n >= 0 && n < defaultDeck(ids).length) save.deckStart[k] = n
  }
  for (const [k, t] of Object.entries(raw.best ?? {}))
    if (/^\d\.\d$/.test(k) && Number.isFinite(t) && t > 0) save.best[k] = t
  for (const id of order) {
    if (raw.told?.[id] === true) save.told[id] = true
    const xp = raw.xp?.[id]
    if (Number.isFinite(xp) && xp >= 0) save.xp[id] = Math.min(total(CAP), Math.round(xp))
    const vow = raw.vows?.[id]
    if (typeof vow === 'string' && Object.hasOwn(vows[id], vow)) save.vows[id] = vow
    save.specs[id] = validTaken(id, raw.specs?.[id])
    const worn = raw.wornLoot?.[id] && typeof raw.wornLoot[id] === 'object' ? raw.wornLoot[id] : {}
    for (const slot of ['weapon', 'armor', 'relic']) {
      const itemId = worn[slot]
      const item = (Array.isArray(raw.loot) ? raw.loot : []).find((x) => x?.id === itemId)
      save.wornLoot[id][slot] = validItem(item) && item.slot === slot ? itemId : null
    }
    save.sockets[id] = typeof raw.sockets?.[id] === 'string' ? raw.sockets[id] : null
    const stacks = raw.ascend?.[id]
    save.ascend[id] = Number.isInteger(stacks) ? Math.max(0, Math.min(ASCEND_CAP, stacks)) : 0
  }
  save.coins = Number.isFinite(raw.coins) ? Math.max(0, Math.min(99999, Math.round(raw.coins))) : 0
  save.shards = Number.isFinite(raw.shards) ? Math.max(0, Math.min(9999, Math.round(raw.shards))) : 0
  save.depth = DEPTHS.includes(raw.depth) ? raw.depth : 0
  save.lootSeq = Number.isFinite(raw.lootSeq) ? Math.max(1, Math.min(1e6, Math.round(raw.lootSeq))) : 1
  save.loot = Array.isArray(raw.loot) ? raw.loot.filter(validItem).slice(0, BAG) : []
  for (const item of save.loot) normalizeRunes(item)
  if (raw.embers && typeof raw.embers === 'object') {
    save.embers = {}
    for (const [k, who] of Object.entries(raw.embers)) if (typeof who === 'string' && order.includes(who)) save.embers[k] = who
  }
  const ids = new Set(save.loot.map((x) => x.id))
  for (const id of order) {
    for (const slot of ['weapon', 'armor', 'relic']) {
      const itemId = save.wornLoot[id][slot]
      if (itemId && !ids.has(itemId)) save.wornLoot[id][slot] = null
    }
  }
  save.loadouts = validLoadouts(raw.loadouts, order)
  save.comps = validComps(raw.comps)
  save.bounties = validBounties(raw.bounties)
  save.requests = validRequests(raw.requests)
  save.banterSeen = Array.isArray(raw.banterSeen) ? raw.banterSeen.filter((id) => typeof id === 'string').slice(0, 12) : []
  save.setTokens = Number.isFinite(raw.setTokens) ? Math.max(0, Math.min(999, Math.round(raw.setTokens))) : 0
  save.runs = validRuns(raw.runs)
  save.gauntletRecords = validRecords(raw.gauntletRecords)
  save.trialBest = Number.isFinite(raw.trialBest) ? Math.max(0, Math.round(raw.trialBest)) : 0
  save.trialLog = validTrialLog(raw.trialLog)
  save.mastery = validMastery(raw.mastery)
  save.bossBests = validBossBests(raw.bossBests)
  save.bossClears = validBossClears(raw.bossClears)
  save.pinnedHunt = raw.pinnedHunt && typeof raw.pinnedHunt === 'object' && typeof raw.pinnedHunt.id === 'string' ? { kind: raw.pinnedHunt.kind === 'set' ? 'set' : 'mythic', id: raw.pinnedHunt.id } : null
  save.records = validHall(raw.records)
  save.runes = validRuneBag(raw.runes)
  for (const item of save.loot) normalizeRunes(item)
  for (const id of order) {
    for (const pack of save.loadouts[id]) {
      if (!pack) continue
      for (const slot of ['weapon', 'armor', 'relic']) {
        if (pack.wornLoot[slot] && !ids.has(pack.wornLoot[slot])) pack.wornLoot[slot] = null
      }
    }
  }
  return save
}

export function harvest(save, s, n, ids) {
  const depth = DEPTHS.includes(save.depth) ? save.depth : 0
  const bonus = masteryBonus(save)
  const gilded = gildedBonus(save)
  const coins = Math.round(depthCoins(12 + levelAt(s, n) * 4 + (stops[s].nodes[n].type === 'boss' ? 20 : 0), depth) * (1 + bonus.coins + gilded))
  const shards = Math.round(depthShards(depth) * (1 + bonus.shards + gilded))
  const next = { ...save, coins: (save.coins ?? 0) + coins, shards: (save.shards ?? 0) + shards, loot: [...(save.loot ?? [])] }
  let loot = null
  if (stops[s].key !== 'sovereign' && next.loot.length < BAG) {
    const seq = next.lootSeq ?? 1
    next.lootSeq = seq + 1
    const seed = (seq * 997 + levelAt(s, n) * 13 + depth * 17 + s * 31 + n) >>> 0
    loot = rollDrop({
      seed,
      id: `loot-${seq}`,
      foeLevel: levelAt(s, n),
      depth,
      boss: stops[s].nodes[n].type === 'boss',
      mythicBonus: bonus.mythic,
    })
    if (loot) next.loot.push(loot)
  }
  const boss = stops[s].nodes[n].type === 'boss'
  if (stops[s].key === 'sovereign') {
    next.shards = (next.shards ?? 0) + 24
    if (next.loot.length < BAG) {
      const seq = next.lootSeq ?? 1
      next.lootSeq = seq + 1
      loot = rollItem({ seed: (seq * 997 + s * 31 + n) >>> 0, id: `loot-${seq}`, rarity: 'mythic', ilvl: Math.min(30, levelAt(s, n) + 2), boss: true })
      next.loot.push(loot)
    }
    const rune = depth >= 8 ? 'ashfire:radiant' : 'ashfire:greater'
    addRune(next, rune)
    next.runeDrop = rune
    next.sovereignClear = true
    return { save: next, coins, loot, rune, shards: 24 }
  }
  if (boss || depth >= 2) {
    const rune = rollRune({ seed: (next.lootSeq ?? 1) * 41 + s * 7 + n + depth, depth, boss })
    addRune(next, rune)
    next.runeDrop = rune
  }
  return { save: next, coins, loot, rune: next.runeDrop ?? null }
}
export function wearLoot(save, id, slot, itemId) {
  if (!order.includes(id) || !['weapon', 'armor', 'relic'].includes(slot)) return save
  const wornLoot = structuredClone(save.wornLoot ?? emptyWornLoot(order))
  if (itemId) {
    const item = (save.loot ?? []).find((x) => x.id === itemId)
    if (!item || item.slot !== slot) return save
    for (const who of order) if (wornLoot[who]?.[slot] === itemId) wornLoot[who][slot] = null
  }
  wornLoot[id] ??= { weapon: null, armor: null, relic: null }
  wornLoot[id][slot] = itemId || null
  return { ...save, wornLoot }
}
export function salvageLoot(save, itemId) {
  const loot = [...(save.loot ?? [])]
  const i = loot.findIndex((x) => x.id === itemId)
  if (i < 0) return save
  const item = loot[i]
  if (item.locked || wornLootIds(save).has(itemId)) return save
  loot.splice(i, 1)
  return { ...save, loot, shards: (save.shards ?? 0) + salvageValue(item) }
}
export function lockLoot(save, itemId) {
  const loot = (save.loot ?? []).map((item) => (item.id === itemId ? { ...item, locked: !item.locked } : item))
  if (loot.every((item, i) => item === save.loot[i])) return save
  return { ...save, loot }
}
export function bulkSalvage(save, rarity) {
  const plan = bulkSalvagePlan(save, rarity)
  if (!plan.count) return save
  const drop = new Set(plan.items.map((item) => item.id))
  return { ...save, loot: (save.loot ?? []).filter((item) => !drop.has(item.id)), shards: (save.shards ?? 0) + plan.shards }
}
export function saveLoadout(save, id, index, name) {
  if (!order.includes(id) || index < 0 || index >= LOADOUT_SLOTS) return save
  const loadouts = structuredClone(save.loadouts ?? emptyLoadouts(order))
  loadouts[id] ??= emptyLoadouts(order)[id]
  loadouts[id][index] = snapshotLoadout(save, id, name)
  return { ...save, loadouts }
}
export function nameLoadout(save, id, index, name) {
  const pack = save.loadouts?.[id]?.[index]
  if (!pack) return save
  const loadouts = structuredClone(save.loadouts)
  loadouts[id][index] = { ...pack, name: cleanName(name, pack.name) }
  return { ...save, loadouts }
}
export function loadLoadout(save, id, index) {
  const pack = save.loadouts?.[id]?.[index]
  if (!pack) return save
  const next = structuredClone(save)
  applyLoadout(next, id, pack, { level: fighter(next, id).level, stacks: next.ascend?.[id] ?? 0, people: order })
  return next
}
function payClimb(save, cost) {
  if ((save.coins ?? 0) < cost.coins || (save.shards ?? 0) < cost.shards) return null
  return { ...save, coins: save.coins - cost.coins, shards: save.shards - cost.shards }
}
export function rerollLoot(save, itemId, seed = 1) {
  const loot = [...(save.loot ?? [])]
  const i = loot.findIndex((x) => x.id === itemId)
  if (i < 0) return save
  const paid = payClimb(save, rerollPrice(loot[i]))
  if (!paid) return save
  loot[i] = rerollItem(loot[i], seed)
  return { ...paid, loot }
}
export function lockAffix(save, itemId, index) {
  const loot = (save.loot ?? []).map((item) => {
    if (item.id !== itemId || !item.affixes[index]) return item
    return { ...item, affixLock: item.affixLock === index ? null : index }
  })
  return { ...save, loot }
}
export function temperLoot(save, itemId) {
  const loot = [...(save.loot ?? [])]
  const i = loot.findIndex((x) => x.id === itemId)
  if (i < 0) return save
  const nextItem = temperItem(loot[i])
  if (!nextItem) return save
  const paid = payClimb(save, temperCost(loot[i]))
  if (!paid) return save
  loot[i] = nextItem
  return { ...paid, loot }
}
export function imprintLoot(save, itemId, imprint) {
  const loot = [...(save.loot ?? [])]
  const i = loot.findIndex((x) => x.id === itemId)
  if (i < 0 || (loot[i].temper | 0) < 5 || !Object.hasOwn(IMPRINTS, imprint)) return save
  const paid = payClimb(save, imprintCost())
  if (!paid) return save
  loot[i] = { ...loot[i], imprint }
  return { ...paid, loot }
}
export function temperLootMax(save, itemId) {
  let next = save
  for (let n = 0; n < 5; n++) {
    const stepped = temperLoot(next, itemId)
    if (stepped === next) break
    next = stepped
  }
  return next
}
export function convertLoot(save, itemId, slot) {
  if (wornLootIds(save).has(itemId)) return save
  const item = (save.loot ?? []).find((x) => x.id === itemId)
  const nextItem = item && convertSetItem(item, slot)
  if (!nextItem) return save
  let next = { ...save, loot: [...save.loot] }
  if ((save.setTokens ?? 0) >= 1) next.setTokens = save.setTokens - 1
  else {
    const spare = spareSetPiece(save, item)
    const paid = spare && payClimb(save, convertCost(item))
    if (!paid) return save
    next = { ...paid, loot: save.loot.filter((x) => x.id !== spare.id), setTokens: save.setTokens ?? 0 }
  }
  next.loot = next.loot.map((x) => (x.id === itemId ? nextItem : x))
  return next
}
export function claimContract(save, id, seed = 1) {
  const next = structuredClone(save)
  return claimBounty(next, id, seed) ? next : save
}
export function upgradeLoot(save, itemId, seed = 1) {
  const loot = [...(save.loot ?? [])]
  const i = loot.findIndex((x) => x.id === itemId)
  if (i < 0) return save
  const nextItem = upgradeItem(loot[i], seed)
  if (!nextItem) return save
  const paid = payClimb(save, upgradeCost(loot[i]))
  if (!paid) return save
  loot[i] = nextItem
  return { ...paid, loot }
}
export function spendSpec(save, id, nodeId) {
  const specs = { ...(save.specs ?? emptySpecs(order)), [id]: validTaken(id, save.specs?.[id] ?? []) }
  if (!canTake(id, nodeId, specs[id], fighter(save, id).level, save.ascend?.[id] ?? 0)) return save
  specs[id] = takeNode(id, nodeId, specs[id], fighter(save, id).level, save.ascend?.[id] ?? 0)
  return { ...save, specs }
}
export function resetSpecs(save, id) {
  return { ...save, specs: { ...(save.specs ?? emptySpecs(order)), [id]: [] } }
}
export function setDepth(save, depth, { force = false } = {}) {
  if (!DEPTHS.includes(depth)) return save
  if (!force && depth > depthCap(save)) return save
  return { ...save, depth }
}
export function canAscend(save, id) {
  return order.includes(id) && fighter(save, id).level >= CAP && (save.ascend?.[id] ?? 0) < ASCEND_CAP
}
export function ascend(save, id) {
  if (!canAscend(save, id)) return save
  return {
    ...save,
    ascend: { ...(save.ascend ?? emptyAscend(order)), [id]: (save.ascend?.[id] ?? 0) + 1 },
    xp: { ...save.xp, [id]: 0 },
  }
}

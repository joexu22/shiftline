# Zones

The map above a fight. A zone is one terrace. A battle is the Shiftline sim that already exists. The zone decides who is present, which formations are unlocked, and what a win opens.

Character rows stay in `seven-virtues.csv`. The falls stay in `falls.md`. The trilogy notes stay in `references.md`. This file is only the map.

## What Kamihime Project contributed

The English wiki title is Kamihime Project (神姫プロジェクト). The shape that fits the climb:

- A hub links realms. Realms open in order. The hub there is called Mega Frontier. The first realm is the Realm of Sealed Magic, then the Realm of Flourishing Arbor, then the Realm of Endless Desert.
- A realm's main quest is chapters of four fights. Clearing the realm's boss gives that realm's person and opens the next realm.
- You build a party, start a quest, and the quest is a battle. Winning opens the next node.

A Kamihime party can hold seven: one Soul, two in front, two behind, two substitutes, plus a grid of up to twelve weapons. Combat is turn-based, with an element wheel, a burst gauge, and an enemy overdrive. Raids are twenty-player fights and cost a second stamina (BP). Ordinary quests cost AP, which refills with the clock. New people also come from a gacha.

Shiftline keeps the line of zones and the rule that a zone's boss is how its person stays with you. It drops the rest.

Left off this map:

- Gacha, rarity, jewels, rerolls, and duplicate copies.
- AP, BP, and any clock that tells the player to come back later.
- Weapon grids, eidolons, and a second roster beside the seven.
- Co-op raids, daily attempt caps, material shops, and rank.
- An element wheel. Roles, chain, and stagger are already the combat.
- Turn order and combo rate. Fights stay on the 20 Hz sim.

## Three layers

**Map.** Eight stops, in order: the gate, then the seven terraces. The player stands on one node. Cleared nodes stay open for a rematch. The next terrace stays shut until this terrace's boss falls. There is no free walk and no second resource.

**Zone.** Four nodes, the size of one Kamihime chapter.

1. The prologue. Text already written in `falls.md`. Meeting the person puts them on the roster.
2. A fight that teaches the terrace's verb.
3. A second fight that asks for it under pressure.
4. The boss. The win condition is the step in the "road out" column. Winning marks that person as climbed and opens the next terrace.

**Battle.** The zone hands the sim a party, a deck, and an enemy. The sim does not know which terrace it is in. When the fight ends, the zone reads the outcome and opens the next node or offers the same node again.

A zone record is that list and nothing more. No shops between nodes. No loot table. The reward for a boss is the person, already met, now able to leave.

## Who can stand in a fight

The roster grows by one at each terrace. The field caps at three.

| After | Roster | Field |
| --- | --- | --- |
| The gate | Ash | 1 |
| Pride's prologue | Ash, and Io arrives for the boss | 2 |
| Envy's prologue | Ash, Io | 2 |
| Wrath's prologue | those two, plus Cal | 3, and this is the first fight the current constructor can run |
| Each later prologue | the last roster, plus the terrace's person | 3, chosen from whoever has been met |

From Wrath on, the player picks the three. The terrace's own person has to be one of them on that terrace's boss, because the boss is their road out.

`createBattle` and `validDeck` still require three people and six formations whose role lists match the party. The gate, Pride, and Envy need a smaller constructor. Wrath through the Warden can use the one that ships. Rin, Sol, and Tao stay the prototypes in `src/content.js` until a pass replaces that party on purpose.

While the field is one, Ash uses two schemata, Sentinel and Medic, each with its own ATB. The one she is not in refills faster. That rule lives only at the gate. See `references.md`.

While the field is two, a formation is a pair. The six-formation deck begins when Cal makes a field of three.

## The climb

| Stop | Place | Who the boss is for | The boss asks | Field |
| --- | --- | --- | --- | --- |
| Gate | before the mountain | nobody yet | learn the fight, five beats in `references.md` | Ash |
| 1 Pride | The Last Watch | Ash | let Io take the hit, then survive a fight that did not need Ash | Ash, Io |
| 2 Envy | The Rewritten Line | Io | put the buff on the person who is already winning | Ash, Io |
| 3 Wrath | The Clean Order | Cal | spend the chain while it is still ugly | 3, including Cal |
| 4 Sloth | The Dry Letter | Vex | leave once with a full slot unspent | 3, including Vex |
| 5 Greed | The Second Room | Nia | let one person stay down so the others can leave | 3, including Nia |
| 6 Gluttony | The Locked Kitchen | Rue | stay in the damage formation while the window is open | 3, including Rue |
| 7 Lust | Three Openings | Len | spend a flawed hit on purpose | 3, including Len |

Io is met at the Pride boss, not at the Envy prologue. Ash's road cannot be walked alone, and the gate is not allowed to smuggle a second person in. Envy's prologue is Io telling Sef and Maren's story once she is already in the party. Everyone after Io is met at their own prologue, then examined at their own boss.

The Cinder Warden stays the exam after Lust. It uses any three of the seven and the six-formation deck. It is not a terrace and it does not replace one.

## Gate mobs

Four pests on the salt stair, one per beat of the gate. They are fights. They are not bosses, and they do not return on the terraces. Each one is there so the verb has a body. Hit points stay high enough that the lesson ends on the verb, not on the kill.

| Mob | Beat | What it does |
| --- | --- | --- |
| Salt mite | The gauge | Nips slowly from the step. Ash learns the slots against something that bites back. |
| Cinder pup | The chain | Snaps on a short timer. Six Commando strikes keep the blue bar up while it does. |
| Lantern thief | The shift | A real cut. Wall has a reason to stand there, and Hands has a wound. |
| Salt ram | Sentry | Lowers its horns. Horn charge is the marked hit. Block it and stay. |

Colors stay in the book palette: salt white, cinder orange, lantern cyan, ram red. The Cinder Warden is still the machine at the exam, and it still uses the big sprite.

## What a win changes

- A story node sets a flag and advances.
- A teaching fight advances. Losing it repeats that node.
- A boss sets `climbed` on that person and unlocks the next stop.
- A cleared stop can be fought again. Replaying it does not reset the roster and does not lock the stops above it.
- Nothing on this map spends a currency.

## Drawing it

The map is a column of named stops, bright and flat, same palette as the book: paper `#f4ecd6`, ink `#1c2a48`, gold `#b04e20`. One illustration per stop, the prologue's place in daylight. The battle underneath is the canvas that `src/arena.js` already draws. The map does not render inside the fight, and the fight does not advance the map from its draw loop.

# Shiftline build systems

Recorded 2026-12-24. These are design decisions for the systems-first direction of the game. Story work remains paused in `PICK-UP-HERE.md`. This note is about how a fight is earned: items, specs, and the grind that feeds them.

## Unified RPG, reusable combat engine

`New journey` and `Battle climb` stay as two ways into the same rules for now. Over time they consolidate into one RPG campaign: walking, talking, and fighting on one save, with the climb as the campaign's spine rather than a separate game.

`src/combat.js` stays a clean, reusable battle engine. It is deterministic, runs at 20 Hz, and does not roll dice. Loot, affixes, spec trees, and Depth live outside it and hand the engine a roster of already-computed numbers. The same engine can later run a pure battle-tower mode, or another game, without carrying Saltfoot or the seven terraces with it.

## North star: a spreadsheet RPG

The primary hook is build-crafting. Specs, itemization, synergies, and a satisfying grind loop come first. Combat is the payoff that proves a build works.

The models are Chronicon, Disgaea, Pathfinder, and Gordian Quest: tight interlocking systems, and a refusal to bloat. A player should be able to open a sheet, see the multipliers, change one piece, and feel the difference in the next fight.

## Three interlocking layers

All three layers feed the same `src/combat.js` math: HP, attack, ATB charge, per-role fit, chain, stagger, buffs, debuffs, Jam, and paradigm shifts.

### 1. Itemization and affixes (Chronicon)

Gear has rarity tiers, rolled affixes, and a forge for rerolling and upgrading. Unique and mythic traits are allowed to break a rule, and those rules are Shiftline's own: paradigm shifts, chain and stagger, ATB, buffs and debuffs.

Named story gear (the salt-worn shield, the drowned hymnal, and the rest) stays. Rolled loot sits beside it in weapon, armor, and relic slots so a grind can change a build without rewriting the journey's hand-placed finds.

### 2. Spec trees and multiclassing (Pathfinder / Gordian Quest)

Vows expand into a per-character passive tree. Each person has a Virtue branch and a Sin branch, plus cross-role feats that push a second or third job. Spec points come from levels. Respec is free, so a build can be tried and thrown away.

Embers are the socketable runes and keystones. Carrying an ember still strengthens its bearer and still lets it out once a fight. Socketing that ember as a keystone adds a second, build-defining bonus.

The trees are written for all seven. The v1 prototype wires Ash, Io, and Cal into the playable journey, and the climb can allocate any of the seven once they have been met.

### 3. Grind and scaling ladder (Disgaea)

Fights can be repeated. Depth (Torment) tiers 0 through 5 scale enemy HP, incoming power, wards, armor, and chain resistance, and they raise loot rarity and item level. Depth 0 is the fight as it exists today.

A Build / Stat Sheet shows the exact computed multipliers: HP, effective ATK, ATB charge per second, per-role fit, chain and stagger modifiers, opening buffs, and the gear and spec traits that produced them.

## Target and open direction

The long-term target is Steam, starting with a tight vertical slice: one party, one ladder of Depth, a forge, and a sheet that tells the truth.

The cast's tone and art stay open. One direction is a mainstream, high-appeal stylized cast. Another is an explicit 18+ presentation in the vein of Karryn's Prison. That is a tone and art call, not a systems call. The build systems do not depend on it.

## v1 prototype, in this repo

The playable slice lives beside the current game:

- `src/loot.js` rolls, forges, and prices items with seedable RNG.
- `src/specs.js` holds the seven trees, point spends, and ember keystones.
- `src/build.js` turns a loadout into the numbers combat and the sheet both read.
- `src/combat.js` reads optional roster fields (`chain`, `hold`, `stagger`, `overheal`, `shiftBonus`, `staggerCharge`) and otherwise behaves as before.
- Depth 0, empty specs, and empty loot slots leave existing fights, saves, and tests unchanged.

Old `localStorage` saves keep working. Missing build fields fill with empty defaults. Damaged fields are dropped rather than trusted.

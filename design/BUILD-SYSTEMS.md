# Shiftline build systems

## Executive Summary (What's Built & How to Test)

The overnight sprint turned Shiftline into a spreadsheet RPG on one save. Specs, rolled gear, sets, Ember Runes, Depth, Ascension, the Forge, Bounties, the Target Dummy, Gauntlet, and Playtest all feed the same deterministic combat engine. Depth 0 with empty gear and empty specs still matches the original fights.

How to test, from the title screen Playtest launcher or these jumps:

- Journey: `?playtest=journey:shore`, `?playtest=journey:saltfoot`, `?playtest=journey:mouth`, `?playtest=journey:pillars`, `?playtest=journey:sluice`, `?playtest=journey:cell`, `?playtest=journey:breath`, `?playtest=journey:garden`, `?playtest=journey:matron`, `?playtest=journey:stairwell`, `?playtest=journey:ram`, `?playtest=journey:hermit`, `?playtest=journey:stair`
- Climb: `?playtest=climb:gate`, `?playtest=climb:pride:1`, `?playtest=climb:wrath:1`, `?playtest=climb:trial`, `?playtest=climb:gauntlet`
- Late game: `?playtest=climb:sovereign` (Ascended party), `?playtest=climb:warden` (Depth 5 Phase 2), `?playtest=climb:ember` (EMBER-42), `?playtest=journey:endgame` (Saltfoot hub, all seven)
- Showcases: `?playtest=climb:trial&preset=virtue`, `preset=sin`, `preset=debuff`, `preset=shift`, `preset=ascended`
- Builds: add `&preset=baseline`, `&preset=matched`, or `&preset=mythic`. Depth and level can be set with `&depth=2&level=8`
- Build URL: `?build=SL1...` opens an isolated Playtest sandbox on the Build Sheet. A bad code returns to the title
- Jump table: `journey:shore`, `journey:saltfoot`, `journey:mouth`, `journey:pillars`, `journey:sluice`, `journey:cell`, `journey:breath`, `journey:garden`, `journey:matron`, `journey:stairwell`, `journey:ram`, `journey:hermit`, `journey:stair`, `journey:endgame`, `climb:gate`, `climb:pride:1`, `climb:pride:2`, `climb:pride:3`, `climb:envy:1`, `climb:wrath:1`, `climb:trial`, `climb:gauntlet`, `climb:warden`, `climb:sovereign`, `climb:ember`
- Forge: open Forge, fuse with Fuse All Ready when three matching Runes are loose, and use Temper Max to spend shards up to +5 or the highest affordable tier
- Dummy Surge: open the Build Sheet Target Dummy, leave Use Surge off for the baseline, or turn it on to compare Virtue Surge and Sin Break. Auto-Surge in combat stays off unless you turn it on
- Badges: Saltfoot tabs and the climb map mark Bounties ready to claim, unspent spec points or a ready Ascension, and Runes ready to fuse
- Stash: Inventory and Forge lists filter by All, Weapons, Armor, Charms, Sets, Mythics, or Locked, and sort by Power, Grade, Rarity, or Newest
- Climb map: selecting a terrace or inspecting a node shows a short lore line and a tactical briefing with the danger cast, Depth affixes, and a counter tip
- Relic Shop: buy a Mystery Weapon, Armor, or Charm and use Equip on [Name] from the pull card
- Build Sheet: Copy Summary sits next to Copy SL1 Code and Copy Build URL
- Inspect: Climb Map Inspect and mid-combat Inspect show danger-cast cadence
- Victory: Next: [Boss Name] launches the next uncleared terrace, or Push Depth N+1 steps Depth and fights again
- Forge: the Rune Satchel is a 7×3 Minor / Greater / Radiant grid. Cells with 3+ fuse-ready Runes highlight, and clicking a type filters the socket and fusion list
- Village requests: Saltfoot Bounties lists four one-time asks for tempering, socketing an Ember Rune, the Target Dummy, and clearing the Gate or Terrace 1
- Party comps: the Build Sheet and Party Matrix save and load three named full-party comps, including roster, specs, worn gear, and the paradigm deck
- Cinder Sovereign: after the Cinder Warden falls, the climb map opens an optional pinnacle fight. Playtest jumps there with `climb:sovereign`
- Comp shootout: the Target Dummy can Compare Party Comps and rank saved comps by DPS, staggers, time-to-stagger, and survival
- Mythic pity: the Relic Shop shows pity toward a guaranteed Mythic on the fifth Mystery Relic roll, and can forge an undiscovered Mythic for shards and a set token
- Title summary: each save slot shows the active party, highest Depth, Ascension stars, Mythics discovered, and a Sovereign Cleared badge when earned
- Rematch: Climb victory and defeat offer Fight Again for the same encounter and Depth, and Adjust Build opens the party sheet with a jump back into that fight
- Save slots: the title screen lists Slot 1, Slot 2, and Slot 3. The old unified save is Slot 1. Playtest never writes any campaign slot
- Display: Settings can turn on Reduced Motion, Compact Numbers, and Confirm Rare+ Salvage
- Ascension Forecast: the Build Sheet and Saltfoot sheet show the next stack, growth, +2 spec points, max Depth, and Level 20 power before Ascend
- Next Frontier: the climb map jumps to the next uncleared terrace, or Cinder Sovereign once that fight is open. A − / + Depth stepper shows XP, shard, and Mythic multipliers beside the briefing
- Phase 2: at Depth 1+, bosses and Cinder Sovereign shift at 50% HP with a banner, chime, combat log line, and faster Ember Surge casts. Depth 0 fights stay unchanged
- Codex search: the Codex filters Mythics, Sets, Capstones, Runes, and Bestiary by keyword and shows a match count on each tab
- Town Stations: Saltfoot has a quick-jump bar for Camp, Forge, Relic Shop, Bounties, and the Climb Stair
- Tactical Grade: Victory on the climb, Gauntlet, and Cinder Sovereign shows an S/A/B/C grade from clear speed, stagger, no KOs, and Surge. S adds 15% shards and A adds 8%
- Mythic lore: each unique has a lore line and a farm source. Target Farm jumps to that boss on the climb map when the terrace is open
- Campfire banter: Camp shows a party-pair line when both people are in the party, with Next Banter and a seen mark on the save
- Late-game Playtest: drop into Cinder Sovereign, the Depth 5 Warden, EMBER-42, or the Saltfoot endgame hub. Playtest still writes only the playtest keys
- Quick jump: Ctrl+K or Cmd+K, or the Jump button, filters screens and character Build Sheets. Arrows and Enter choose, Esc closes
- Active synergies: the Build Sheet and Party Matrix show chips for set bonuses, capstones, +5 imprints, and Greater or Radiant Runes
- Spec presets: each Build Sheet can Auto Virtue, Auto Sin, Auto Hybrid, or Reset that character's points
- Loadout preview: each saved loadout shows ATK, HP, Speed, Crit, and set changes against the gear currently worn
- S-grade fanfare: an S tactical grade plays a distinct victory chord, and mute or zero volume keeps it silent
- Build URL: Copy Build URL makes a `?build=SL1...` link. Opening it starts an isolated Playtest sandbox on the Build Sheet. A bad code falls back to the title and leaves campaign slots untouched
- Saltfoot party bar: Saltfoot shows the three active portraits, levels, roles, and Ascension stars, and each one opens that character's Build Sheet
- Campfire glow: Camp has a warm ember glow that stays still when Reduced Motion is on
- Contribution bars: Victory, Defeat, and the Target Dummy show each fighter's share of damage, stagger, and healing or shielding
- Combat keybind footer: the fight screen has clickable pills for Shift, Pause, Speed, Surge, Focus, Log, and Guide, and they highlight Pause, Surge ready, and Log open
- Next Mastery: the climb map shows the closest unfinished mastery and its progress, or All Masteries Complete
- Victory spacing: contribution bars sit clear of Fight Again and Adjust Build at desktop and 768px
- Phase 2 tick: Depth 1+ bosses and Cinder Sovereign show a 50% tick and a P2 pip on the HP bar. Depth 0 bosses stay clean
- Power pills: unequipped Inventory and Forge rows show +PWR, −PWR, =, or NEW against the selected character's worn piece
- Profile drawer: each Build Sheet has a Profile / Lore toggle with terrace, Virtue and Sin, roles, a story hook, and a Virtue ←→ Sin meter from spent spec points
- Stagger burst: while staggered, the HUD shows live Burst Damage beside the countdown. The window resets on the next stagger, and the Combat Log records the peak window
- Upgrades Only: Inventory and Forge can narrow the list to unequipped pieces with +PWR or NEW for the selected character
- Climb bests: each terrace boss and Cinder Sovereign keep Best Grade, Fastest Clear, and Highest Depth on the climb map
- Personal Bests: Mastery and Codex show dummy DPS, peak stagger burst, highest Depth, fastest Sovereign clear, best Gauntlet wave, and Mythics discovered
- Salvage Downgrades: Inventory and Forge can salvage unlocked, non-Mythic, non-Set, non-S-grade spare gear that is a downgrade for all seven
- Dummy profiles: Target Dummy can stay on Standard Dummy or switch to Depth 5 Boss, Depth 10 Boss, or Cinder Sovereign
- Trial seeds: Seeded Trial accepts a custom uppercase seed, a Random Seed button, and a Cleared Trials list of best grade and time
- Hotkey guard: typing in search, jump, seed, loadout, or build-code fields does not fire combat keys, and Esc closes the top modal
- Save slots: title slots can Rename, Clone into an empty slot, and Delete after a second confirm. Playtest saves stay untouched
- Danger counter: while a boss charges a danger cast, a counter pill sits beside the cast bar
- Morning briefing: PICK-UP-HERE and this note list Milestones 1–36 and the Playtest / build jump table
- Battle engine barrel: `src/battle-engine.js` exports the pure combat API and `runHeadlessEncounter`. `design/BATTLE-ENGINE.md` shows a drop-in with custom fighters
- Role pills: combat paradigm slots 1–6 show color-coded COM / RAV / SEN / MED / SYN / SAB pills
- Campaign pill: Saltfoot shows Terraces X/7 · Best Depth Y · Mythics Z/N and opens Mastery / Personal Bests
- Level-up strip: Victory shows chips such as Ash Lv 12 → 13 · +1 Spec Pt, including Bench XP level-ups and Ascension Ready
- Auto-Socket Best: Forge fills the selected character's empty sockets from loose Runes, Radiant then Greater then Minor
- Hunter log: Codex Bestiary boss rows show Clears, Best Grade, Fastest Clear, and Best Depth
- Deck coverage: the Paradigm Deck Editor shows COM/RAV/SEN/MED/SYN/SAB coverage pills and warns when SEN or MED is missing
- Pinned Hunt: Codex Mythics and Sets can Pin Hunt. The climb map shows a Hunting pill with Jump and Clear
- Pause banner: Tactical Pause shows PAUSED · Press 1–6 to queue Shift · G to queue Surge · Space to resume
- Roster attention: Party Matrix shows all seven with Level, Ascension, Alignment, Power, and Spec / Socket / Ascend flags
- Hunt found: a Victory or Relic drop that matches the Pinned Hunt is auto-locked and marked HUNT TARGET FOUND
- Shop pull: Relic Shop Weapon, Armor, Charm, and Mythic results show Best Upgrade and Equip on [Name], plus Lock and Salvage
- Copy Summary: the Build Sheet copies a plain-text card with party, power, sets, Mythics, paradigms, dummy DPS, and the SL1 code
- Inspect cadence: Climb Map and combat Inspect show the danger cast, base cadence, Phase 2 cadence at Depth 1+, and the counter tip
- Victory advance: Climb Victory shows Next: [Boss Name] for the next uncleared terrace, or Push Depth N+1 when the climb is clear
- Rune Satchel: Forge shows a 7×3 loose-Rune grid, highlights fuse-ready cells, and filters by type

Milestones 1–42 cover spec trees, loot and Depth, the unified save, gear deltas and loadouts, synergy showcases, Forge grades and Bounties, paradigm decks, fight breakdowns and the Codex, Gauntlet and build codes, battle speed and auto-salvage, gear optimize and the Bestiary, Mastery and camp lines, Ember Runes, dummy comparison and the session ledger, itemization scaling, Forge batch actions, bench XP with roster swaps, tactical pause, Seeded Trials, and +5 imprints, a seven-character integration and navigation pass, party Surge with a stagger countdown, visual identity with optional dummy Surge and Auto-Surge, stash filters, climb briefings, and Saltfoot village requests, full-party comps, the Cinder Sovereign, and a compact touch pass, party-comp shootouts, Mythic pity, and the title save summary, instant rematch, three save slots, and display settings, Ascension forecasts, Next Frontier, and the Depth stepper, boss Phase 2, Codex search, and Saltfoot station jumps, tactical grades, Mythic farm sources, and campfire banter, late-game Playtest drop-ins, the quick-jump palette, and active synergy chips, spec presets, loadout delta previews, and the S-grade fanfare, shareable build URLs, the Saltfoot party bar, and the campfire glow, contribution bars, the combat keybind footer, and the Next Mastery pill, victory spacing, the Phase 2 HP tick, and inline power pills, the Virtue/Sin profile drawer, the live stagger burst counter, and the Upgrades Only filter, climb best badges, Personal Bests, and Salvage Downgrades, dummy target profiles, custom trial seeds, and the hotkey guard sweep, save slot management, the danger-cast counter pill, and the morning briefing refresh, the battle-engine barrel, color-coded paradigm role pills, and the Saltfoot campaign progress pill, the Victory level-up strip, Auto-Socket Best, and the Bestiary hunter log, deck role coverage, Pinned Hunt, and the tactical pause banner, the roster attention strip plus hunt-target auto-lock, Relic Shop instant equip, Copy Summary, Inspect danger-cast cadence, Victory quick-advance, and the Forge Rune Satchel.

Recorded 2026-12-24. These are design decisions for the systems-first direction of the game. Story work remains paused in `PICK-UP-HERE.md`. This note is about how a fight is earned: items, specs, and the grind that feeds them.

## Unified RPG, reusable combat engine

`New journey` and the climb share one RPG save (`shiftline-rpg-v1`). Walking, talking, party, XP, specs, gear, coins, shards, Ascension, and Depth carry across. Once the stair is open, Saltfoot leads onto the Gate and the climb map can return to Saltfoot. Quick climb remains a combat sandbox.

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

All seven trees are live: Virtue, Sin, cross-role feats, and a rule-breaking capstone. Spec points come from levels and Ascension. Respec stays free.

### 3. Grind and scaling ladder (Disgaea)

Fights can be repeated. Depth tiers 0 through 10 scale enemy HP, incoming power, wards, armor, and chain resistance, and they raise loot rarity, item level, XP, coins, and shard yield. Depth 0 is the fight as written, with no enemy affixes. Depth 2 and up roll deterministic enemy affixes from the encounter and Depth: Armored, Frenzy, Volatile, Vampiric, Warden's Barrier, and Quickcast. Depth 6–10 opens after an Ascension.

A Build / Stat Sheet shows the exact computed multipliers: HP, effective ATK, ATB charge per second, per-role fit, chain and stagger modifiers, opening buffs, and the gear and spec traits that produced them.

## Target and open direction

The long-term target is Steam, starting with a tight vertical slice: one party, one ladder of Depth, a forge, and a sheet that tells the truth.

The cast's tone and art stay open. One direction is a mainstream, high-appeal stylized cast. Another is an explicit 18+ presentation in the vein of Karryn's Prison. That is a tone and art call, not a systems call. The build systems do not depend on it.

## Shipped systems, in this repo

- Unified RPG flow: New journey into the climb on one save, with Quick climb and Playtest as sandboxes.
- `src/specs.js`: seven Virtue / Sin / feat trees, free respec, ember keystones.
- Mythic uniques, five gear sets with 2pc/3pc bonuses, and Ember resonance.
- Ascension at level 20: reset to level 1, keep a permanent stack, extra spec points, Depth up to 10.
- Gear deltas, item lock, bulk salvage, and named loadout slots.
- Build Sheet Target Dummy: deterministic 15/30/60s headless fights using `src/combat.js` and `src/bot.js`.
- Depth 0 stays vanilla. Depth 2–10 adds seeded enemy affixes, shown on the map, in combat, and on the Target Dummy.
- Playtest jump harness, including synergy showcases: Virtue Bastion, Sin Crit-Burst, Debuff-Stagger Engine, Shift-Strike Chain, and Ascended Depth 10 Mythic. Any of the seven can be fielded.
- Forge shows each affix roll range, percentile, and grade (`S` / `A` / `B` / `C`). One affix can be locked while the rest reroll. Gear tempers from +0 to +5, and a Mythic at +5 shows a Mythic Tempered line. A spare set piece, or a set token, converts that piece to another slot of the same set.
- Bounty contracts sit on the Saltfoot menu and the climb map. Wins, staggers, bosses, dummy runs, and climb streaks fill them. Claims pay shards, coins, set tokens, or a guaranteed drop. Playtest writes only the playtest save.
- The Party sheet and Saltfoot Plans edit a custom paradigm deck: named formations, learned roles only, and a starting paradigm. The deck saves with the RPG save and with loadout slots, and the Target Dummy uses it.
- The Party matrix shows level, Ascension, HP, ATK, MAG, DEF, speed, crit rating, set progress, resonance, Virtue/Sin lean, capstones, and synergy alerts.
- Combat and forge cues are synthesized with the Web Audio API. Mute and volume persist in settings. Headless runs stay silent.
- Victory and defeat screens show a fight breakdown. The last 10 runs stay on the RPG save, and Playtest keeps them off the main save.
- The Codex reads uniques, sets, resonance, Depth affixes, and spec capstones from the live data tables.
- The Relic shop on Saltfoot and the climb map sells shard pouches, set tokens, and mystery relics for coins, with rarity odds shown before purchase.
- Gauntlet boss rush is on the climb map and in Playtest. Eight bosses run back to back. Each wave pays more coins, shards, set tokens, and Mythic chance. Between waves the player can read the fight breakdown, edit the paradigm deck, cash out, or push on. Best wave, highest Depth cleared, and fastest full clear stay on the RPG save. Playtest keeps those records off the main save.
- Build codes export and import a party build. Playtest import may add the coded gear. The main save applies only specs the character can take, the paradigm deck, and gear already owned.
- Settings and the Saltfoot system menu can export or import the save JSON after schema validation.
- Esc closes Codex, Bounties, Relic shop, Runs, Gauntlet, and the Build Sheet.
- Battle speed cycles 1×, 1.5×, and 2× from the battle header or R. The choice persists in settings. The 20 Hz sim still steps in 0.05s ticks, and a long frame is clamped so a hidden tab cannot spiral.
- Auto-Shift assist is off by default. When on, it shifts among the player's own paradigm deck. A manual shift or turning the toggle off takes over immediately.
- Auto-salvage can drop Common, Common–Uncommon, or up to Rare post-combat loot into shards. Mythics, set pieces, and any S-grade roll are kept. The victory screen names what was salvaged.
- Optimize Gear on the Build Sheet and Gear view previews Max Power, Max Speed / Stagger, Max Survival, or Best Set Bonus. It never takes a piece worn by another party member. Apply equips the preview.
- The Codex Bestiary reads climb and journey enemies, with a Depth 0–10 preview of HP, power, stagger, danger casts, affixes, and drop odds. Inspect on a climb node or in combat shows the same intel for the current enemy.
- Mastery is on Saltfoot, the climb map, and the Build Sheet. Fourteen milestones unlock small permanent bonuses to coins, shards, power, HP, or Mythic weight. Progress stays on the RPG save, Playtest keeps it off the main save, and a new unlock shows a short banner. A save with no Mastery leaves Depth 0 fights and rewards unchanged.
- The paradigm deck editor can fill a legal deck from Balanced Push, Stagger Rush, Boss Survival, All-Out Burst, or Debuff Engine, using only roles the current party has learned.
- Saltfoot Camp gives each met member of the Seven a short line that follows Virtue, Sin, an even build, or Ascension.
- Rare gear has 1 Ember Rune socket and Mythic gear has 2. Common and Uncommon have none. Runes drop from bosses, Depth 2+ fights, and Gauntlet waves, and the Relic shop sells a Rune Pouch. The Forge sockets and unsockets with no penalty, and fuses 3 identical Runes into the next tier. Rune bonuses feed the Build Sheet, Party Matrix, and Target Dummy. Old saves and SL1 build codes still load.
- Guide, or ?, opens controls and a one-screen overview of Specs, Forge and Runes, Depth, Ascension, Gauntlet, Bounties, and the Target Dummy from Saltfoot, the climb map, and combat.
- The Target Dummy can pin a baseline and show an A vs B delta for DPS, damage, staggers, time-to-stagger, healing, and mitigation. Compare Saved Loadouts runs each filled loadout slot on the same dummy and ranks them.
- The Runs view keeps a session ledger of fights, coins, shards, runes, mythics, best DPS, bounties, and masteries, with a reset.
- Victory shows a loot card with rarity, grade, sockets, Lock, and Salvage. Locked or worn pieces cannot be salvaged. Combat cards use role-color borders, and gauge motion respects reduced motion.
- Gear now carries slot power, not only affixes. A weapon, armor, or relic adds power, HP, or speed from its slot, rarity, and item level, and Tempering scales that base. Keen rolls, Ember Court and the other sets, and Ashfire and Fracture Runes are stronger. Depth 0 with empty gear, empty specs, and no Ascension still matches the original fight: a fresh party dummy stays at 741.3 DPS, and Crows on the hall stays at 28750 HP with Ash at 1.012 attack.
- Verified Target Dummy, Depth 0, 15s, Crows on the hall party: bare 599.9 DPS, Level-Matched 869.3, Decked Out Mythic with sets, Radiant Runes, and specs 3419. A Rare ilvl 8 weapon on Cal moves 599.9 to 765.3. A Mythic ilvl 12 weapon moves it to 917.5. Finishing Ember Court on Cal moves 907.4 to 1174.1. On a 30s dummy, Radiant Ashfire moves 981 to 1087.2, and Radiant Fracture moves 1087.2 to 1234.4 and pulls first stagger from 11.35s to 11.00s.
- Depth HP rises by 28% per tier and enemy power by 18%. Bare parties still clear early Depth and stall by Depth 5. Level-Matched clears Depth 5. Decked Out clears Depth 10.
- The Victory loot card compares the drop with the party member who gains the most and can Equip it in one click.
- The Forge can fuse every ready Rune stack in one click and temper a piece to +5 or the highest affordable tier, with the shard cost shown first. Saltfoot tabs and the climb map show quiet count badges for claimable Bounties, unspent spec points or a ready Ascension, and Runes ready to fuse.
- Unlocked bench members earn 60% XP from a victory. Locked members earn none. The Victory screen notes bench XP. Party and Saltfoot can swap unlocked members, and the paradigm deck is repaired so every role is one that fighter has learned.
- Combat has a Log drawer, closed by default and toggled with L. It keeps the latest 24 notable events. Buff and debuff pills show what the effect does on hover or focus.
- Depth 0 bare fight math is unchanged. Bench XP does not change enemy HP or attack.
- Space pauses and resumes live combat unless focus is in an input or button. A paused fight can still queue a paradigm shift. Battle speed cycles 0.5×, 1×, 1.5×, and 2× on the same 0.05s ticks.
- Seeded Trial sits beside the Gauntlet. A short seed such as EMBER-42 picks three bosses and one modifier: Overclocked, Glass Crucible, or Ironclad. The best trial score stays on the RPG save, and Playtest keeps it off the main save.
- A piece tempered to +5 can take one imprint: Staggering, Vampiric, Relentless, or Warded. Imprints show on item cards, the Build Sheet, the Target Dummy, the Codex, and SL1 build codes. Older saves and codes still load.
- Any of the seven can lead or fill a party on Saltfoot, the climb, the Target Dummy, and Playtest. Vex, Nia, Rue, and Len have Saltfoot vows. The overworld walker follows the party leader. Learned journey powers stay available after a roster swap.
- Saltfoot tabs, the climb map, and the combat header group primary actions apart from Codex, Runs, Bounties, Mastery, and Guide. Every tool stays one click away.
- Combat has a Surge gauge from 0 to 100. Hits, paradigm shifts, and staggers fill it. At 100, G or the Surge button fires Virtue Surge for a Virtue or balanced party, or Sin Break for a Sin-leaning party. Surge can be fired while paused. Leaving Surge unused keeps Depth 0 bare fights unchanged.
- During stagger, a countdown bar shows the seconds left beside the chain multiplier.
- Character cards show a role badge, a Virtue, Sin, or Balanced pill, and an Ascension star when ascended. Mythic cards have a gold edge, and set pieces show a set tag.
- The Target Dummy has a Use Surge toggle, off by default, so existing dummy benchmarks stay unchanged. Auto-Surge sits beside Auto-Shift and is also off by default.
- Inventory and Forge lists share compact filter pills and a sort row. The same filter and sort run on Saltfoot Gear, Saltfoot Forge, and the climb Build Sheet.
- The climb map shows a one- or two-line lore intro for the selected terrace node, plus a tactical briefing: danger-cast tell, active Depth affixes, and a role or counter tip. Inspect repeats that briefing for the chosen node.
- Saltfoot Bounties also lists four one-time Village Requests. Tempering gear, socketing an Ember Rune, running the Target Dummy, and clearing the Gate or Terrace 1 pay shards, coins, a starter rune, and a set token, with a short thank-you from Bram, Odile, Wenna, or Dov. Claims stay on the unified RPG save and stay isolated in Playtest.
- Party comps sit on the Build Sheet and Party Matrix. Three named slots, defaulting to Boss Killer, Speed Farm, and Gauntlet, save and restore the active roster, each member's specs and worn gear, and the paradigm deck. Missing gear and climbers who are not yet met are skipped. Comps stay on the unified RPG save and stay isolated in Playtest.
- Cinder Sovereign is an optional fight past the Cinder Warden. It has its own lore and tactical briefing, a Codex Bestiary entry, a guaranteed Mythic, a Greater or Radiant Rune, and extra shards. A clear sets the Sovereign Clear mastery and badge. Playtest opens it with `climb:sovereign`.
- At about 768px, combat controls, paradigm buttons, and Saltfoot Forge tabs keep larger tap targets and wrap instead of overflowing.
- The Target Dummy can Compare Party Comps. Saved comps run at the selected duration, Depth, and Surge setting, then rank by team DPS, staggers, time-to-stagger, and survival. The live party is left unchanged.
- Mystery Relic rolls keep a Mythic pity count. The fifth roll without a Mythic is guaranteed to be one, and a Mythic resets the count. Forge Undiscovered Mythic spends 16 shards and 1 set token and prefers a Mythic unique the save does not own yet. Pity stays on the unified RPG save and stays isolated in Playtest.
- When a unified RPG save exists, the title screen Continue button shows the active party, highest Depth cleared, total Ascension stars, Mythics discovered, and a Sovereign Cleared badge when that fight has been won.
- Climb victory and defeat offer Fight Again, which restarts the same encounter at the same Depth, and Adjust Build, which opens the party sheet and can jump straight back into that fight.
- The title screen lists Slot 1, Slot 2, and Slot 3. Each slot shows its party, highest Depth, Ascension stars, Mythics, and Sovereign badge, or Empty Slot. The existing unified save is Slot 1. Playtest writes stay off all three slots.
- Settings can turn on Reduced Motion, Compact Numbers such as 1.4k, and Confirm Rare+ Salvage. The choices persist with the other settings.
- The Build Sheet and Saltfoot sheet show an Ascension Forecast before Ascend: current stack to the next stack, permanent growth, +2 spec points, max Depth, and projected Level 20 HP and ATK.
- The climb map has Next Frontier, which selects the next uncleared terrace or Cinder Sovereign once that fight is open. A − / + Depth stepper beside the briefing shows live XP, shard, and Mythic multipliers.
- At Depth 1+, climb bosses and Cinder Sovereign enter Phase 2 at 50% HP. The fight shows a Phase 2 banner, a distinct chime, and a combat log line, and the boss casts faster with an Ember Surge. The Bestiary and Inspect show the Phase 2 note. Depth 0 fights stay unchanged.
- The Codex has a search box that filters Mythics, Sets, Capstones, Ember Runes, and Bestiary bosses by keyword, with a match count on each tab.
- Saltfoot shows a Town Stations bar for Camp, Forge, Relic Shop, Bounties, and the Climb Stair. Walking and talking to people still work.
- Climb, Gauntlet, and Cinder Sovereign victories show a tactical grade of S, A, B, or C from clear speed against par time, stagger, zero KOs, and Surge use. The grade stays on the 10-run fight history. S adds 15% shards and A adds 8%. Depth 0 combat math is unchanged.
- Each Mythic unique has a lore line and a source tag for its boss terrace, Depth affinity, and Relic Shop Forge Undiscovered Mythic. Target Farm jumps to that boss on the climb map when the terrace is open.
- Camp shows party-pair banter when both characters are in the active party. Next Banter advances the line, and seen banter stays on the save.
- Playtest can drop into Cinder Sovereign with an Ascended party, the Depth 5 Warden for Phase 2 and tactical grades, the EMBER-42 Seeded Trial, and a Saltfoot endgame hub with all seven unlocked. Playtest saves stay off the three campaign slots.
- Ctrl+K or Cmd+K opens a Quick-Jump Palette for Party Sheet, Forge, Paradigm Deck, Target Dummy, Codex, Bestiary, Relic Shop, Bounties, Climb Map, Saltfoot, Settings, and each character Build Sheet.
- The Build Sheet and Party Matrix show Active Synergy chips for live set bonuses, unlocked capstones, +5 imprints, and socketed Greater or Radiant Runes.
- Each character Build Sheet can Auto Virtue, Auto Sin, Auto Hybrid, or Reset spec points in one click, within the current point budget and prerequisites.
- Saved loadout slots preview ATK, HP, Speed, Crit, and set-bonus changes against the gear currently worn before Load.
- An S tactical grade plays a distinct Web Audio fanfare on Victory. Mute and volume settings still apply, and headless runs stay silent.
- Copy Build URL writes a shareable `?build=SL1...` link. Booting that link opens an isolated Playtest sandbox on the Build Sheet and Target Dummy. An invalid code returns to the title and does not touch the three campaign slots.
- Saltfoot shows an Active Party Bar with the three portraits, levels, roles, and Ascension stars. Each portrait opens that character's Build Sheet. Camp has a warm ember glow that does not animate when Reduced Motion is on.
- Victory, Defeat, and the Target Dummy show role-colored bars for each fighter's share of damage, stagger, and healing or shielding. Compact Numbers still apply.
- The combat footer has clickable pills for 1–6 Shift, Space Pause, R Speed, G Surge, F Focus, L Log, and ? Guide. Pause, Surge ready, and Log open highlight.
- The climb map shows a Next Mastery pill with the closest unfinished milestone and its progress, or All Masteries Complete when every mastery is done. The pill opens the Mastery track.
- Victory and Defeat sheets leave space between the contribution bars and Fight Again / Adjust Build.
- Depth 1+ bosses and Cinder Sovereign show a 50% Phase 2 tick on the HP bar. The P2 pip lights once Phase 2 starts. Depth 0 bosses have no tick.
- Unequipped Inventory and Forge rows show a compact power pill against the selected character's worn item in that slot: green +PWR, muted red −PWR, =, or NEW if the slot is empty.
- Each character Build Sheet has a Profile / Lore drawer with terrace, Virtue and Sin, home and secondary roles, a short story hook, and a Virtue ←→ Sin alignment meter from spent spec points.
- While an enemy is staggered, the combat HUD shows live Burst Damage beside the stagger countdown. Compact Numbers apply. The counter resets on the next stagger, and the Combat Log records that window's burst.
- Inventory and Forge have an Upgrades Only toggle that keeps unequipped pieces with strictly positive +PWR, or NEW when the slot is empty, for the selected character.
- The climb map records each terrace boss and Cinder Sovereign Best Grade, Fastest Clear, and Highest Depth, and shows a compact badge on those nodes. Playtest keeps those records on the playtest save.
- Mastery and Codex show Personal Bests: highest Target Dummy DPS, peak stagger burst, highest Depth cleared, fastest Cinder Sovereign clear, best Gauntlet wave, and Mythics discovered. Compact Numbers apply.
- Salvage Downgrades salvages only unlocked, non-Mythic, non-Set, non-S-grade unequipped gear that is a −PWR or = downgrade for all seven. Confirm Rare+ Salvage still applies.
- Target Dummy keeps Standard Dummy as the default, including the Depth 0 bare 599.9 DPS baseline, and can switch to Depth 5 Boss, Depth 10 Boss, or Cinder Sovereign.
- Seeded Trial keeps EMBER-42, accepts any uppercase seed, rolls a Random Seed, and lists Cleared Trials with best grade and time per seed. Playtest keeps that log on the playtest save.
- Typing in Codex search, the Quick-Jump Palette, the trial seed, a loadout name, or a build-code paste does not fire 1–6, Space, R, G, F, or L. Esc closes the topmost open modal.
- Title save slots can Rename, Clone into an open slot, and Delete after a two-step confirm. Playtest keys stay untouched.
- While a boss charges a danger cast, a counter pill beside the cast bar names the briefing counter, such as Shift SEN / Guard.
- `src/battle-engine.js` is the zero-DOM barrel over `src/combat.js`. A standalone test runs custom fighters and a custom boss through `runHeadlessEncounter`.
- Combat paradigm buttons show color-coded role pills for each slot's three roles.
- Saltfoot shows a campaign progress pill for terraces cleared, best Depth, and Mythics discovered. Clicking it opens Mastery and Personal Bests.
- Victory shows a Level Up strip for active and bench level-ups, including Ascension Ready at level 20.
- Forge Auto-Socket Best fills the selected character's empty sockets from loose Runes only, highest tier first.
- Codex Bestiary boss rows show Clears, Best Grade, Fastest Clear, and Best Depth. Playtest keeps those counts on the playtest save.
- The Paradigm Deck Editor shows live role-coverage pills and warns when SEN or MED is missing.
- Codex Mythics and Gear Sets can Pin Hunt. The climb map Hunting pill names the target and its boss source, with Jump and Clear. Playtest keeps the pin on the playtest save.
- Tactical Pause shows a non-blocking banner: PAUSED · Press 1–6 to queue Shift · G to queue Surge · Space to resume.
- Party Matrix opens with a seven-character attention strip. Spec, Socket, and Ascend flags mark unspent points, empty sockets while loose Runes exist, and Level 20 Ascension Ready. Clicking a character opens that Build Sheet.
- A Victory or Relic Shop drop that matches the Pinned Hunt is locked automatically and the loot card shows HUNT TARGET FOUND.
- `src/combat.js` stays deterministic. Enemy affixes arrive as data on the enemy record (`armor`, `castRate`, `volatile`, `vamp`, `startBarrier`). The only battle addition is an optional starting paradigm index.
- Depth 0, empty specs, and empty loot slots leave existing fights, saves, and tests unchanged.

Old `localStorage` saves keep working. Missing build fields fill with empty defaults. Damaged fields are dropped rather than trusted.

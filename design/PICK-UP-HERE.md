# Shiftline: pick up here

Written 2026-12-24. Story work is paused. The systems sprint through Milestone 42 is in `design/BUILD-SYSTEMS.md`.

If `PICK-UP-HERE.local.md` is present, read it before working on the story. Keep unpublished drafts local.

## Morning briefing

The climb and New journey share one RPG save. Depth 0 with empty gear and empty specs still matches the original fights. `src/combat.js` stays deterministic. Playtest writes only `shiftline-playtest-*` keys.

Milestones 1–42, in short:

1–10 specs, loot, unified save, deltas, showcases, Forge grades, decks, Codex, Gauntlet, dummy compare
11–20 Mastery, Runes, dummy A/B, item power, batch Forge, bench XP, pause, trials, roster, Surge
21–30 stash filters, comps, Sovereign, shootouts, pity, rematch, slots, forecasts, Phase 2, grades, jump, presets, build URLs
31–42 contribution bars, keybind footer, Next Mastery, victory spacing, Phase 2 tick, power pills, profile drawer, stagger burst, Upgrades Only, climb bests, Personal Bests, Salvage Downgrades, dummy profiles, trial seeds, hotkey guards, slot Rename/Clone/Delete, danger-cast counter pill, battle-engine barrel, paradigm role pills, Saltfoot campaign pill, Victory level-up strip, Auto-Socket Best, Bestiary hunter log, deck role coverage, Pinned Hunt, tactical pause banner, roster attention strip, hunt-target auto-lock, Relic Shop instant equip, Copy Summary, Inspect danger-cast cadence, Victory quick-advance, Forge Rune Satchel

How to jump:

- Playtest: `?playtest=journey:endgame`, `?playtest=climb:warden`, `?playtest=climb:sovereign`, `?playtest=climb:ember`, `?playtest=climb:pride:3&preset=mythic&depth=1`
- Journey: `journey:shore`, `journey:saltfoot`, `journey:mouth`, `journey:pillars`, `journey:sluice`, `journey:cell`, `journey:breath`, `journey:garden`, `journey:matron`, `journey:stairwell`, `journey:ram`, `journey:hermit`, `journey:stair`
- Climb: `climb:gate`, `climb:pride:1`, `climb:pride:3`, `climb:trial`, `climb:gauntlet`, `climb:warden`, `climb:sovereign`
- Build URL: `?build=SL1...` opens an isolated sandbox. A bad code returns to the title
- Title slots: Slot 1 / 2 / 3. Rename, Clone into an empty slot, Delete after Confirm Delete
- Battle engine: import `src/battle-engine.js`. Drop-in notes are in `design/BATTLE-ENGINE.md`
- Saltfoot: the campaign pill opens Mastery / Personal Bests
- Victory: Level Up chips for active and bench fighters
- Forge: Auto-Socket Best fills empty sockets from loose Runes
- Codex Bestiary: boss rows show Clears, Best Grade, Fastest Clear, and Best Depth
- Paradigm Deck: coverage pills and missing SEN/MED warnings
- Codex: Pin Hunt a Mythic or Set. Climb map Hunting pill can Jump or Clear
- Combat: Space pause shows the PAUSED action banner
- Party Matrix: seven-character attention strip with Spec, Socket, and Ascend flags
- Hunt: a matching Victory or Relic drop is auto-locked and marked HUNT TARGET FOUND
- Relic Shop: a Weapon, Armor, Charm, or Mythic pull shows Best Upgrade and Equip on [Name]
- Build Sheet: Copy Summary copies a plain-text card with party, power, sets, paradigms, dummy DPS, and the SL1 code
- Inspect: Climb Map and combat Inspect show danger-cast cadence, Phase 2 cadence at Depth 1+, and the counter tip
- Victory: Next: [Boss Name] or Push Depth N+1 sits beside Fight Again and Adjust Build
- Forge: Rune Satchel shows 7 types × Minor / Greater / Radiant, highlights fuse-ready cells, and filters by type

`npm test` and `npm run build`. Local preview is `npm run preview`.

## Start with this

Write three character pages: **Ash, Io and Cal**. For each one:

- Who they were before the mistake
- What they want now, and what they are afraid of
- How they talk, and what makes them funny
- What annoys them about the other two, and what they love about them
- How they look

Then write **one camp scene** with all three. If the scene is fun to read, the cast works. If not, fix the people before touching the game.

## What you said (from the Decide tab and chat)

- The game is **character driven**. It needs plenty of work, and that is fine.
- It is about the 7 virtues against the 7 sins, and what makes a good person. This matters more as AI becomes more conscious.
- The story may turn towards futuristic sci-fi.
- Seven people, each with their own story, like Octopath Traveler. Dante is the inspiration.
- **The shared connection between the seven matters more than anything.** Found family, like the One Piece crew.
- Explore what happens when virtues mix, and when vices mix. You want research and concrete examples here.
- Light and casual, able to ramp up into something bigger and darker. Chained Echoes and Sea of Stars are the models.
- Ash: humility against pride, and knowing your own worth privately. Cool, like Lightning. Red hair, a Lucifer type, fire burnt out to grey ash. The guard story is worth considering.
- Paradigm shifting is the feature the game was built around.
- Some replayability, like Pathfinder or Pillars of Eternity, with some handholding, because story comes first.
- The ghosts could connect to popular culture. Open to ideas.
- The character designs were done quickly to get the systems working. Expect to redo them.

## Ideas from Claude (not agreed yet)

1. **A virtue alone goes wrong; it needs the others.** This would tie together the family, the paradigms and the replay.
2. **The mountain is a school for a new mind.** It was built to teach what a good person is, using seven people's worst choices. The Warden learned only judgement. This is a late reveal, and the seven lives must have truly happened.
3. **Ash is the light-bringer.** Lucifer means that, and Ash already carries an ember on the beach. The coolness is armour.
4. **Ghosts as familiar types**, such as the star who quit on the team, with the old names kept underneath.
5. **Camp scenes between terraces** hold the warmth and jokes.
6. **Who you bring changes the scene.** Seven people make 21 pairs, so begin with three or four.
7. Show virtues through situations where two good things conflict. Characters should not explain them.

| Pair | Together | When it goes wrong |
| --- | --- | --- |
| Ash + Nia | Giving and also accepting help | Two people who never admit they need anything |
| Cal + Vex | Acting at the right moment | Endless preparation |
| Io + Len | Telling the truth gently | Hiding feelings to be "nice" |

## Still open

- Does idea 1 feel like your game?
- One story or two? Your answer was about the theme, so this was not settled. Claude suggests one, with New journey as chapter 1.
- Are they dead? You want to develop the characters first.
- Should the second chances undo the deaths? You want to play more first.
- Ash's age and pronouns. The current painting shows an older man, which does not match the new idea.
- The Keep/Change boxes on the story tabs are blank, so no scene is approved or cut.

## Work, in order

1. Ash, Io and Cal pages, plus the sample camp scene
2. The other four: Vex, Nia, Rue, Len
3. Research on mixing virtues and vices, turned into concrete situations
4. Settle the open questions and write a one-page story outline
5. New character designs
6. Rewrite the dialogue and rebuild the scenes in the game
7. Voices, once the story is final

On hold: the Spawn version, voices, new music and the FF13-style command menu.

## Soundtrack

- [ ] Add **Signal Bloom** to Shiftline when music work resumes. It's a favorite. Listen in-game before choosing the scene and loop points.
  The WAV master and MP3 preview are in `~/Documents/MUSIC/Signal-Bloom/`. The original Lyria 4 brief is in `Source/Brief.txt` inside that folder.

## Where things are

- `Shiftline-Story.xlsx`: the picture workbook with your answers. Do not regenerate it.
- `falls.md`: the seven original mistakes
- `story-draft.md`: the earlier dialogue draft
- `zones.md`, `references.md`: the map and battle notes
- Play it: https://patch.gg/play/joe-xu/shiftline

To resume, tell Claude: "Read design/PICK-UP-HERE.md in shiftline and start on Ash, Io and Cal."

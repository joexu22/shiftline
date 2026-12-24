# Battle references

What to open when a Shiftline fight needs a precedent. The primers describe the systems. The recomps are for one formula, and only against a Steam copy of that game.

Shiftline's own numbers stay in `src/content.js`. These links do not replace them.

## What each game is for

Final Fantasy XIII teaches one verb at a time. The opening is Lightning alone. She has an ATB gauge and spends it. The paradigm shift stays locked until a second role is actually on the field. A finished fight is three people and a deck of paradigms. That is the shape of the Warden fight already in the game: three fighters, six formations, the player only chooses when to shift.

Final Fantasy XIII-2 teaches the shift as soon as a pair exists. Noel arrives and the paradigm deck is live. The third slot is a monster from the Paradigm Pack, not a third named lead. Useful when Shiftline has two people and does not yet have a third.

Lightning Returns is the one-person model. Lightning equips three schemata. Each schema is a garb plus abilities, and each has its own ATB gauge. Switching is instant. The two gauges on standby refill about three times faster than the one she is using (base recovery is about 2 points a second while active and about 6 while waiting). When the live gauge is empty she is stuck until she switches or it crawls back. Use this at the gate, where Ash is alone and still has two jobs.

## Where to read

| Game | Read this | Recomp, if a formula is the question |
| --- | --- | --- |
| XIII | [Battle primers](https://finalfantasy.fandom.com/wiki/Datalog_(Final_Fantasy_XIII)/Primers:_Battle), and the [manual section the README already cites](https://images-na.ssl-images-amazon.com/images/G/15/electronics/FFXIII-Manual-English._V373561155_.pdf#page=17) | [WhiteRecomp](https://github.com/ps4star/WhiteRecomp). Stagger, chain, and status parameters are noted in the launcher. Target scoring is in [XRC's XIII override](https://github.com/ps4star/XRC/blob/ef19e66f01acd371fd270dd4e93805bf750ec902/overrides/Final%20Fantasy%20XIII/ovr_game.c). |
| XIII-2 | [XIII-2 battle primers](https://finalfantasy.fandom.com/wiki/Datalog_(Final_Fantasy_XIII)/Primers:_Battle/Final_Fantasy_XIII-2) | [AlbaRecomp](https://github.com/ps4star/AlbaRecomp) |
| Lightning Returns | [LR battle primers](https://finalfantasy.fandom.com/wiki/Datalog_(Final_Fantasy_XIII)/Primers:_Battle/Lightning_Returns) and the [schema page](https://finalfantasy.fandom.com/wiki/Schema) | [WeissRecomp](https://github.com/ps4star/WeissRecomp) |

A second LR port exists, [Lazaer-YZY/ff13-lr-recomp](https://github.com/Lazaer-YZY/ff13-lr-recomp), from the Xbox 360 build toward Android. It is the wrong tool for a mechanics question.

WhiteRecomp, AlbaRecomp, and WeissRecomp are the same kind of project. XRC translates an installed game into C. They do not contain the game. The C is readable the way a decompile is readable. Start from the primer. Open the C when one timer or one scoring rule is the thing being checked.

## How Shiftline already uses XIII

`README.md` points at WhiteRecomp for stagger and chain parameters and at the XRC override for target scoring. The actions, priorities, timers, and damage in `src/content.js` are Shiftline's. A fight runs at a fixed 0.05s step in `src/combat.js`. The picture only plays the event log.

`createBattle` takes a deck of six formations and a party of three. `validDeck` requires each formation's role list to be the same length as the party. The gate and the first two terraces need a different constructor. The Warden fight can keep this one.

## The gate, as five beats

One fight. Ash alone. The Warden is a later exam. Each beat adds one verb.

1. ATB only. Slots fill. At three, Ash acts. Q spends the full slots early.
2. The chain bar. A Commando strike adds hold time. No shift yet.
3. A second schema, still Ash. Sentinel and Medic are her two jobs. The first shift refills ATB. The schema she is not using refills faster, the way a standby schema does in Lightning Returns.
4. One telegraphed hit. She shifts to Sentinel and stays through it. That is Sentry. It is also the posture that damned her. The tutorial only asks her to do it correctly. Letting someone else take the hit waits until a second person is in the fight.
5. Io is there. The deck can grow. Pride's boss can now ask Ash to step out of the arch.

The road out for each person is in `falls.md` and on `seven-virtues.csv`. The gate does not clear Ash's road.

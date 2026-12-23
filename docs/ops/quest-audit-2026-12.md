# Quest audit, December 2026

**Asked for by the owner on 2026-12-22:** "check our quest mechanics and the quests themselves. Improve them and check for possible overhauls."
**Build:** `main` at `66e1ab9` (after PR 297). The fixes are POW-M8-25. The overhauls at the end are proposals and nothing of them is built.

In the game quests are called requests, and long ones Threads.

## The short version

- **Ordinary play could mark an honest save as tampered with.** Three requests did it the moment they were accepted, ten more partway through, and six Trials partway through. Both faults were in the save checks, not in the saves. The checks are fixed, and saves they flagged are cleared on the next load.
- **The ninth request was lost in silence.** With eight under way, a giver said thank you and nothing was written down. There was no way to give a request up.
- **The log did not say what to do.** About 17 steps read "Do the next thing". Others lost their place, their count or the hour they need.
- **Two of the three finished towns had a request board that did nothing.** Mossgate and Port Brine now work.
- **Twelve requests paid less than the goods they took.** Six of those paid less than 60% of the value.
- Every request can be finished, by every way it offers.
- The quests themselves are sound but alike. Most are "bring N" or "put N down", and nothing in the world changes when one is done. That is what the overhaul section is about.

## How findings are scored

As in `docs/ops/mechanics-audit-2026-12.md`: **score = effect x reach**, each 1 to 5. **Run** means reproduced in the real simulation with a script. **Read** means seen in the code.

## Findings, ranked

| #   | Score    | What happens to a player                                                                                                                                                                                                                                                               | Where                                         | Evidence | Done in    |
| --- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- | -------- | ---------- |
| 1   | 25 (5x5) | Accepting the Pilgrim's letter, the Root Walk oil or the Lampwick oil marks the save as tampered with, for good. The check counted what a request pays and not what it hands over                                                                                                      | `save/integrity/ledgerRules.ts`               | Run      | POW-M8-25  |
| 2   | 25 (5x5) | A save made partway through a counted step is flagged too: 10 requests (carvings, things sold, map blocks, squirrels fed) and 6 Trials (farming, taming, cartography). The check compared the count with 1. The Trial line in the Chronicle had the same fault and could read "3 of 1" | `save/integrity/consistency.ts`, `trialCount` | Run      | POW-M8-25  |
| 3   | 20 (5x4) | With eight requests under way, the next one accepted is refused with no word. The cap was meant for board jobs only                                                                                                                                                                    | `systems/requests.ts` `canStartRequest`       | Run      | POW-M8-25  |
| 4   | 20 (4x5) | The log says "Do the next thing" for every reach, map and taming step, "Make a recipe.sail_canvas", "Do 3 times", "Take the Lantern Oil to , after dark", "Defeat 2 creaturess", "Fog Wolfs". The hour, the market day, the quality and "without being hit" were often left out        | `sim/requestLog.ts`                           | Run      | POW-M8-25  |
| 5   | 16 (4x4) | Nothing says a request is ready or has moved on. design/09 promises that notice                                                                                                                                                                                                        | `demo/world.ts`                               | Read     | POW-M8-25  |
| 6   | 16 (4x4) | The boards in Mossgate and Port Brine are pictures. design/05 calls the board in each hub the job system                                                                                                                                                                               | `world/stamps`                                | Read     | POW-M8-25  |
| 7   | 15 (3x5) | A request cannot be given up. The spec for map marks already speaks of one "done or dropped"                                                                                                                                                                                           | `systems/requests.ts`                         | Read     | POW-M8-25  |
| 8   | 12 (3x4) | Twelve requests pay less than the goods are worth. Nails for the quay: 80 coin for 256 of iron. Three (gears, honey, nails) pay less than a shop gives for the same goods                                                                                                              | `regions/*/requests`                          | Run      | POW-M8-25  |
| 9   | 12 (3x4) | A Thread's name and how far along it is are written in the content and shown nowhere                                                                                                                                                                                                   | `ui/dom/menu.ts`                              | Read     | POW-M8-25  |
| 10  | 12 (3x4) | On a phone, the board cuts the Take button in half when three jobs are up                                                                                                                                                                                                              | `style.css`                                   | Run      | POW-M8-25  |
| 11  | 9 (3x3)  | A Trial passed in Whisperwood or Saltreach raises Dawnmeadow's Renown. design/03 says each region tracks its own                                                                                                                                                                       | `sim/skills.ts`                               | Read     | POW-M8-25  |
| 12  | 9 (3x3)  | Singing the Hum of Courage once, anywhere, finishes the inn's, the deep room's and the Lantern Hollow's requests together. Each asker wants it sung where they are                                                                                                                     | `systems/trials.ts`                           | Run      | POW-M8-26  |
| 13  | 9 (3x3)  | The three nights of the Watch Thread are the same night: two creatures of any kind, anywhere, after dark                                                                                                                                                                               | `dawnmeadow/requests/threads.ts`              | Read     | Overhaul B |
| 14  | 9 (3x3)  | A fresh world's board only ever posts "bring" and "thin out" jobs: 540 jobs over 180 days held nothing else, because shelves are never empty                                                                                                                                           | `sim/requestGen.ts`                           | Run      | Overhaul A |
| 15  | 8 (2x4)  | Many "find it and bring it back" requests only ask to enter a room. The seal, the eggs, the missing page and the lost map are never picked up                                                                                                                                          | `regions/*/requests`                          | Read     | Overhaul C |
| 16  | 8 (2x4)  | Only 3 of 125 requests mark a place on the map, all in Dawnmeadow                                                                                                                                                                                                                      | `world/mapPlaces.ts`                          | Read     | POW-M8-26  |
| 17  | 6 (2x3)  | Garrick asks for the Foreman's Engine and then talks about four rubblets                                                                                                                                                                                                               | `dawnmeadow/requests/threads.ts`              | Read     | POW-M8-25  |
| 18  | 6 (2x3)  | "The price of salt" does not check the week's net trade profit the owner approved in `docs/proposals/saltreach-queries-decisions.md`                                                                                                                                                   | `saltreach/requests/authored.ts`              | Read     | Overhaul C |
| 19  | 4 (2x2)  | One Bramble Boar put down can finish both boar requests                                                                                                                                                                                                                                | `dawnmeadow/requests`                         | Read     | Later      |

## What changed

- **Save checks.** What a request hands over counts from the moment it is held. A step may hold any count up to what it asks for. Save schema 61 clears a flag once, only when these faults explain every reason the save was flagged for. The corrected checks run again right after, so a save that is wrong in any other way is flagged again.
- **The cap** is eight board jobs. People are never refused. A full board says so and turns its buttons off.
- **Give up**, in the Chronicle, with a second tap to confirm. What was handed over must be in the bag and goes back, so taking a job twice makes nothing. A job that is ready to report cannot be given up.
- **Step text** says the thing, the place, the count, the hour and the quality. A test reads every step of every request.
- **Notices** when a request moves on, and when it is ready, with who to tell.
- **Threads** show their name and part ("part 2 of 4").
- **Boards** in Mossgate and Port Brine, with local goods and creatures, raising their own region's Renown. Anvil Rest's is left to the Ironvale tickets.
- **Board pay.** The first run in Port Brine offered 461 coin for six pufferfish. A job's goods are now worth 90 coin at most, so dear goods are asked for in small numbers. Tier 2 to 4 creatures pay 16, 20 and 24 each (24, 40 and 60 before). In Dawnmeadow, only jobs for the better fish and ores get smaller.
- **Raised pay**, to at least the worth of the cheapest way:

| Request                  | Goods | Before | Now |
| ------------------------ | ----- | ------ | --- |
| Supper for the watch     | 80    | 70     | 85  |
| Mill: the gears          | 128   | 40     | 130 |
| Mill: the sails          | 60    | 45     | 65  |
| Mill: the sluice         | 64    | 50     | 70  |
| Mill: flour for Brin     | none  | 120    | 135 |
| Strike: a hot meal       | 84    | 45     | 90  |
| Ledger: the return       | 72    | 50     | 75  |
| Caps after rain          | 60    | 55     | 65  |
| A bridge plank short     | 108   | 60     | 110 |
| Honeygrapes for the road | 132   | 55     | 135 |
| Root Walk: refit         | 108   | 60     | 110 |
| A Hull Patch             | 96    | 80     | 100 |
| Nails and Rivets         | 256   | 80     | 260 |

Ironvale's requests came in later (#300), with eight under the worth of their goods. They are raised by the same rule:

| Request (key)   | Goods | Before | Now |
| --------------- | ----- | ------ | --- |
| iv_assay_ore    | 340   | 240    | 345 |
| iv_pit_props    | 368   | 160    | 370 |
| iv_heat_cloth   | 174   | 110    | 175 |
| iv_burn_salve   | 180   | 100    | 185 |
| iv_cart_brake   | 128   | 120    | 130 |
| iv_union_rivets | 240   | 150    | 245 |
| iv_oath_steel   | 240   | 180    | 245 |
| shaft_props     | 276   | 120    | 280 |
| shaft_hands     | none  | 220    | 290 |

The mill's last part and the shaft's last part went up only so that a Thread still pays most at its end. A save that was paid the old sum still passes the checks. Nobody is paid the difference.

- **Trials** raise Renown where their giver lives. Renown already earned stays where it is.

## Not proven

- The fixes were tested in the simulation and in a phone-sized browser, not on a phone.
- Nobody has played the raised pay or the two new boards over a week. The pay was set against item values, not against hours of play.
- A save flagged for one of these faults and for something else as well stays flagged.

## Choices for the owner

The owner answered on 2026-12-23: yes, keep it, yes. POW-M8-26 builds 1 and 3.

1. **Should a song count only where the asker can hear it?** Yes. The inn's song counts within 8 tiles of the inn, the Lantern Hollow's within 8 tiles of the Lantern Hollow, and the deep room's in any room of the Rootway. The log says where. A song already counted stays counted.
2. **Dawnmeadow Renown now rises more slowly for a player who passes Trials abroad**, and the house needs 20 of it. Keep it, as design/03 has it.
3. **Should Whisperwood and Saltreach requests mark places on the map, as three in Dawnmeadow do?** Yes, for places the asker names, and never for secrets. 15 in Whisperwood and 19 in Saltreach now do. The old yew, the lost camp, the road marks and the pool under the Wyrmstair stay unmarked, because finding them is the request.

## Possible overhauls

In the order I would do them. Each needs a design PR first.

### First: let shipped requests change

Today a finished request in any save must match its definition exactly: its steps, counts, ways and pay. So no shipped request can be redesigned without flagging the players who finished it. The fix is small. Record the version of the request with the save, and keep the old definitions for the checks. **Everything below that touches an existing request needs this.** One ticket, size S.

### A. A board worth reading every morning (recommended)

The board is the only quest content that never runs out, and it is the thinnest. Give it jobs from what the world already does: a shelf a Traveler emptied, a creature that has bred too far, a delivery to the next town, an escort for a Traveler, a job made of two steps. Three jobs of three sizes each day, and better ones as the town comes to know the player. Everything it needs is in the game already: Travelers, shops, Renown, world events. Size M to L. **It gives the most play for the least writing.**

### B. Threads that leave a mark

Fourteen Threads end in coin and Renown, and the world looks the same after. Pick four and let each change one thing for good: the mill turns, the strike ends and the mine sells ore, the Root Walk stays lit, the lamp at Lampwick shines at night. Let one or two end in a choice between two people. Redo the Watch as three different nights at the wall: watch, hold, then what was sending them. Size L, a Thread at a time.

### C. Requests that ask for the thing they name

At least four requests say "bring it back" and count a doorway. Put the seal, the eggs, the page and the map in those rooms, to be picked up and carried home. Add the salt trade check here. Size M. It is the cheapest way to make the existing quests feel true.

### D. Rewards beyond coin

One of the 81 single requests gives an item. Offer a choice of two at the end of the longer ones: coin, or something the giver would own (a recipe, a tool, a piece of furniture, a word with a friend). Size M. Best after A, because it leans on the same tables.

**Suggested order:** versions first, then A, then C, then B a Thread at a time. D can ride along with B.

# Gate G7 checklist

**Question:** with Tactics and Patrol in, does automation feel earned, and is the game still worth playing by hand? (D36, D37)
**If no:** a finding on one step is a ticket. Automation that feels free, or a game that no longer feels worth playing by hand, is a rework: change design/06 before M8 starts.
**Who:** the owner, on a real phone, over two or more real days. Day 1 is the long one and can take more than one sitting: the climb to rank 15 (G7a measured about 2.5 hours by foraging), the Hedge Warden and a zone's bestiary. Day 2 is about 15 minutes.

Record what you see next to each step. A step that behaves differently from "Expect" is a finding. Write it down exactly and send it to the planning agent.

## 0. Before you start

1. On the computer: `npm ci && npm run verify`. It must pass.
2. Start the dev server so the phone can reach it: `npm run dev -- --host`. Open the printed network URL on the phone. Keep this one build for both days, so a save from day 1 loads on day 2.
3. Make a **new** character. Do not use `?kit=dev` for the run itself, and settle the Hedge Warden yourself (the Dev shortcuts at the end are for checking one step again).
4. Time facts. One in-game day is 48 real minutes and the world clock keeps running while the game is closed. Routines and Patrol work in real time. Away from the game a Routine works at 50% of its pace (up to 75% with upgrades) and Patrol at 50%, together for at most 8 hours (10 with a tier 2 store, 12 with tier 3).
5. What Patrol needs, all of it: the Hedge Warden settled; every creature of the zone fought by hand 10 times (the card counts them); a weapon of this region or better; a saved Tactics set; and standing in the zone. It fights only critters and commons, rolls only their common drops and pays no skill XP. Any input of yours stops it, and so do leaving the zone, sleep, night where nothing comes out, a dangerous creature near, a full bag and low Health.

## Day 1 (one or more sittings)

### D1.1 Earn a Routine from scratch

Follow G7a steps D1.1 to D1.5 (`docs/ops/gate-g7a.md`): rank 15 in one skill (foraging is the quick road), the proof and the pace, a hand from Edda, a claim, and assign in three taps.

Expect: as in G7a. New since G7a: the Routines tab shows a bar for the time away limit, a claim's crate when you stand in the claim (Put in, Take out), and a Join button for golem parts.

### D1.2 Save a Tactics set and try assist

1. Wake a weapon skill (hit anything with a weapon). Open the Menu, Routines tab. Expect: a Tactics card with three rule slots (more at weapon ranks 15, 30, 50 and 75), and "Otherwise: attack" at the bottom.
2. Add two rules, for example "My Health is under 40: Eat" and "A creature near me is winding up a blow: Dodge aside". Press **Save tactics**. Expect: "Tactics saved."
3. Turn **Tactics Assist** on (on the card or in System settings). Walk up to a creature and take your thumb off the screen.
   Expect: your character fights by the rules, slower and clumsier than you. The moment you touch the controls you have it back, and assist waits about 2 seconds of no input before it fights again.

### D1.3 Clear a zone's bestiary and Patrol it

1. Pick a zone near town (the commons is the easiest). Stand in it and open the Routines tab. Expect: a Patrol card with each requirement and its count, the ones still open marked.
2. Fight every creature on the card 10 times by hand. Note how long it took.
3. With every line met, press **Patrol here**, close the Menu and take your hands off.
   Expect: "Patrol started in" the zone. Your character walks to the nearest creature, fights it with your Tactics set, picks up what fell and goes on. It never walks out of the zone. Pressing a direction stops it with "Patrol stopped. You took over."
4. Watch it for 5 minutes, then fight the same zone yourself for 5 minutes. Note the kills and the coin of each.

### D1.4 Leave it overnight

1. Start a Routine and start Patrol again. Close the game with both running.
2. Come back **at least 8 hours later** (the next morning).

## Day 2: come home (about 15 minutes)

### D2.1 The welcome-back panel, again

G7a found the home cramped (the room or house, not the panel). Since then the inn room is 6 x 5 floor tiles and a house 9 x 7 (POW-M7-19), and the storage chest has compartments (POW-M7-15: a pantry, a wardrobe and a seed box sort what goes in, from furniture you place).

1. Open the game. Expect: one panel, with a line for each worker and a Patrol section (the zone, its kills, its goods and coin, and why it stopped, if it did). One **Collect all** button.
2. Press Collect all, then walk into your room or house and open the storage chest. Expect: goods sorted into their compartments, nothing lost, and the room big enough to move about and place furniture.
3. Compare with day 1: 8 hours away should give about half of 8 online hours, and no more than the limit however long you were away.

## Comparison: automation against play by hand

From `reports/automation-vs-manual.md` (`npm run automation-report`). Every figure is per real hour. Automation is below play by hand in every row, Patrol included, at every tier.

Two things to know when reading it. A Routine pays its XP share on each unit it makes, so its XP an hour is the tier's rate share times its XP share of the hand rate (the G7a table showed only the XP share, so its Routine XP figures were higher than the game pays). And Patrol kills about as much coin per creature as you do, because in Dawnmeadow nearly every drop is a common one: it earns less only because it fights slower and pays no XP.

### Routines

From `reports/manual-rates.json` (the M7-13 bot by hand). Coin is net of inputs, at the shop's sell price. Online a Routine makes the tier's share of the manual units and pays its XP share on each unit; offline it runs at the worker's efficiency (500 per mille, 750 with both upgrades). Expert rows use the 30 point manual rate. "Expert, upgraded" is the most a Routine can reach: 80% with both worker upgrades.

| Activity | Tier             | By hand coin | By hand XP | Online coin | Online XP | Offline coin | Offline XP | Online coin of by hand | Below |
| -------- | ---------------- | ------------ | ---------- | ----------- | --------- | ------------ | ---------- | ---------------------- | ----- |
| mine     | Apprentice       | 365          | 87         | 146         | 5         | 73           | 3          | 40%                    | yes   |
| mine     | Journeyman       | 407          | 87         | 203         | 9         | 102          | 4          | 50%                    | yes   |
| mine     | Expert           | 407          | 87         | 244         | 13        | 122          | 7          | 60%                    | yes   |
| mine     | Expert, upgraded | 407          | 87         | 325         | 17        | 244          | 13         | 80%                    | yes   |
| log      | Apprentice       | 296          | 360        | 118         | 22        | 59           | 11         | 40%                    | yes   |
| log      | Journeyman       | 296          | 360        | 148         | 36        | 74           | 18         | 50%                    | yes   |
| log      | Expert           | 296          | 360        | 178         | 54        | 89           | 27         | 60%                    | yes   |
| log      | Expert, upgraded | 296          | 360        | 237         | 72        | 178          | 54         | 80%                    | yes   |
| farm     | Apprentice       | 3            | 0          | 1           | 0         | 1            | 0          | 40%                    | yes   |
| farm     | Journeyman       | 3            | 0          | 2           | 0         | 1            | 0          | 50%                    | yes   |
| farm     | Expert           | 3            | 0          | 2           | 0         | 1            | 0          | 60%                    | yes   |
| farm     | Expert, upgraded | 3            | 0          | 3           | 0         | 2            | 0          | 80%                    | yes   |
| pens     | Apprentice       | 11           | 0          | 5           | 0         | 2            | 0          | 40%                    | yes   |
| pens     | Journeyman       | 11           | 0          | 6           | 0         | 3            | 0          | 50%                    | yes   |
| pens     | Expert           | 11           | 0          | 7           | 0         | 3            | 0          | 60%                    | yes   |
| pens     | Expert, upgraded | 11           | 0          | 9           | 0         | 7            | 0          | 80%                    | yes   |
| workshop | Apprentice       | 2212         | 18863      | 885         | 1132      | 442          | 566        | 40%                    | yes   |
| workshop | Journeyman       | 2212         | 18863      | 1106        | 1886      | 553          | 943        | 50%                    | yes   |
| workshop | Expert           | 2212         | 18863      | 1327        | 2829      | 664          | 1415       | 60%                    | yes   |
| workshop | Expert, upgraded | 2212         | 18863      | 1770        | 3773      | 1327         | 2829       | 80%                    | yes   |
| stall    | Apprentice       | 649          | 0          | 260         | 0         | 130          | 0          | 40%                    | yes   |
| stall    | Journeyman       | 649          | 0          | 324         | 0         | 162          | 0          | 50%                    | yes   |
| stall    | Expert           | 649          | 0          | 389         | 0         | 195          | 0          | 60%                    | yes   |
| stall    | Expert, upgraded | 649          | 0          | 519         | 0         | 389          | 0          | 80%                    | yes   |
| gather   | Apprentice       | 118          | 1811       | 47          | 109       | 24           | 54         | 40%                    | yes   |
| gather   | Journeyman       | 118          | 1811       | 59          | 181       | 29           | 91         | 50%                    | yes   |
| gather   | Expert           | 118          | 1811       | 71          | 272       | 35           | 136        | 60%                    | yes   |
| gather   | Expert, upgraded | 118          | 1811       | 94          | 362       | 71           | 272        | 80%                    | yes   |
| fish     | Apprentice       | 52           | 1656       | 21          | 99        | 10           | 50         | 40%                    | yes   |
| fish     | Journeyman       | 56           | 1656       | 28          | 166       | 14           | 83         | 50%                    | yes   |
| fish     | Expert           | 56           | 1656       | 34          | 248       | 17           | 124        | 60%                    | yes   |
| fish     | Expert, upgraded | 56           | 1656       | 45          | 331       | 34           | 248        | 80%                    | yes   |

### Patrol

From `reports/patrol-rates.json`. By hand is the scripted fight-sim policy at the zone's par rank (3 fights per build and creature), over the creatures Patrol met there (its kill mix: by hand fights whatever is near, as Patrol does), with the same walk seconds as Patrol, every drop at the shop's sell price (coin at face) and the skill XP a kill paid once the creature's first-time bonus is spent. Patrol kills at its measured rate, rolls only drops of 15% or more over its kill mix, and pays no XP. Offline Patrol runs at 500 per mille.

| Activity         | Tier          | By hand coin | By hand XP | Online coin | Online XP | Offline coin | Offline XP | Online coin of by hand | Below |
| ---------------- | ------------- | ------------ | ---------- | ----------- | --------- | ------------ | ---------- | ---------------------- | ----- |
| commons          | region tier 1 | 939          | 14785      | 782         | 0         | 391          | 0          | 83%                    | yes   |
| millbrook_fields | region tier 1 | 727          | 22303      | 680         | 0         | 340          | 0          | 93%                    | yes   |
| hollow_downs     | region tier 1 | 504          | 10648      | 383         | 0         | 192          | 0          | 76%                    | yes   |
| reedmouth        | region tier 1 | 629          | 19278      | 567         | 0         | 284          | 0          | 90%                    | yes   |
| stonecrop        | region tier 1 | 724          | 17962      | 595         | 0         | 297          | 0          | 82%                    | yes   |
| fernside         | region tier 1 | 644          | 21429      | 539         | 0         | 269          | 0          | 84%                    | yes   |
| cairnmoor        | region tier 1 | 454          | 12926      | 422         | 0         | 211          | 0          | 93%                    | yes   |

| Zone             | By hand time to kill (s) | Walk (s) | By hand kills an hour | Patrol kills an hour | Coin a kill by hand | Coin a Patrol kill |
| ---------------- | ------------------------ | -------- | --------------------- | -------------------- | ------------------- | ------------------ |
| commons          | 2.7                      | 7.6      | 348                   | 290                  | 2.7                 | 2.7                |
| millbrook_fields | 6.2                      | 8.4      | 247                   | 231                  | 2.9                 | 2.9                |
| hollow_downs     | 6.3                      | 23.9     | 119                   | 91                   | 4.2                 | 4.2                |
| reedmouth        | 4.6                      | 8.2      | 280                   | 253                  | 2.2                 | 2.2                |
| stonecrop        | 7.1                      | 12.6     | 183                   | 151                  | 3.9                 | 3.9                |
| fernside         | 5.3                      | 8.3      | 264                   | 221                  | 2.4                 | 2.4                |
| cairnmoor        | 5.6                      | 18.5     | 149                   | 139                  | 3.0                 | 3.0                |

## Questions to judge

1. Does automation feel earned? Were the Patrol requirements (the Hedge Warden, 10 of each creature, a region weapon, a saved set) worth what they took?
2. Is the game still worth playing by hand? Would you stop fighting a zone yourself because Patrol does it?
3. Is Patrol worth its requirements, and does it read as clumsier than you?
4. Did Tactics Assist feel like help, or like it took control away?
5. Does home feel roomy now, and did the storage compartments put things where you expected?

## Dev shortcuts

Only on the dev server (`npm run dev`), for checking a step again. Not for the run itself.

- URL options: `?kit=dev` (iron sword, leather vest, wooden shield, raw meat), `?region=dawnmeadow&at=176,144` (stand on a tile, here the commons), `&nosave=1` (do not touch the save), `&foes=0` (no creatures), `&time=` and `&weather=` (set the clock and the weather).
- In the browser console, `window.__pow`:
  - `stageRoutines()`: the Hedge Warden settled, Renown 20, 2000 coin, Mining 15 with its proof and pace, and a mole companion as a worker.
  - `stagePatrol()`: every Patrol requirement for the commons met, with five breads and the vest worn. Then `toTile(176, 144)` to stand in it.
  - `patrol()`: the zone, the kills so far and why Patrol last stopped.
  - `workHours(n)`: every Routine works `n` in-game hours at once.
  - `stageStorage()`: a pantry and a seed box in the inn room, with meat and seeds to put away. `storage()` lists what each compartment holds.
  - `furnishRoom(true)`: fills the room you stand in with furniture.

## Known gaps in this build

- Workers are not drawn at their posts, and the sleeping avatar stays standing (art, on the M12 polish list).
- Patrol and Tactics are measured in Dawnmeadow only. Each M8 region adds its zones to the report.

## Result (2026-12-13)

Verdict: **pass** (owner, 2026-12-13: "It's a pass on Gate G7").

Owner's answers to the five questions: "Yes, it does on all points." On question 2 (play by hand) and question 4 (Tactics Assist): "Still worth doing it; somehow the tactics took control but I can do other pressing matters." Hand play stays worth doing, and Tactics Assist taking control is welcome because it frees the owner for other things.

Owner request from the same playtest: the context (action) button for gathering, fishing and the rest moves to the bottom center and shows only while there is something to use (POW-M7-21).

Owner action: G7 (done, pass).

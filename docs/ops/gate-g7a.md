# Gate G7a checklist

**Question:** after the first Routines, is earning a worker worth it, and is coming home to a storehouse worth coming back for? (D36)
**If no:** a finding on one step is a ticket. A Routine that feels free, or one that feels like a chore to set up, is a rework: change design/06 before Wave C (Tactics and Patrol, POW-M7-17) starts.
**Who:** the owner, on a real phone, over three real days. About 40 minutes on day 1, 15 on day 2, 15 on day 3.

Record what you see next to each step. A step that behaves differently from "Expect" is a finding. Write it down exactly and send it to the planning agent.

## 0. Before you start

1. On the computer: `npm ci && npm run verify`. It must pass.
2. Start the dev server so the phone can reach it: `npm run dev -- --host`. Open the printed network URL on the phone. Keep this one build for all three days, so a save from day 1 loads on day 3.
3. Make a **new** character. Do not use `?kit=dev`.
4. Time facts. One in-game day is 48 real minutes and the world clock keeps running while the game is closed. Workers work in real time: a Routine's pace is per real hour. Away from the game they work at 50% of that (up to 75% with upgrades) for at most 8 hours (10 with a tier 2 store, 12 with tier 3). Hands are paid by the in-game day (20 coin), a week ahead at most.
5. What a Routine needs, all of it: the skill at rank 15 or more; the exact thing done by hand enough times (50 gathers from that node kind, 20 crafts of that recipe, 10 harvests, 10 pen collections, 20 stall sales); a pace measured by hand (at least 3 units in a 5 minute stretch, a few times); a worker; a place; and the Hedge Warden settled. This build has no way around any of them.

## Day 1: earn the first Routine (about 40 minutes)

### D1.1 Rank 15 in one skill

The sim bot measured these by hand rates at rank 15 (units an hour). Rank 15 takes 4378 XP in total. The estimates are for the whole climb at the bot's rank 15 XP rate, so early ranks will be slower by hand.

| Route                   | XP an hour (bot) | Estimate to rank 15 |
| ----------------------- | ---------------- | ------------------- |
| Foraging (herb patches) | 1811             | about 2.5 hours     |
| Fishing (river spots)   | 1656             | about 2.6 hours     |
| Logging (oak)           | 360              | about 12 hours      |
| Mining (copper)         | 87               | about 50 hours      |

Expect: foraging or fishing is the fastest way to a first Routine. You do not need all of it today. If you get to rank 15, go on. If you do not, say how far you got and how long it took. The skill may stop at the Trial that opens rank 15 (the Skills tab shows it).

### D1.2 Proof and pace

1. Gather from the same kind of node about 50 times (herb patch for foraging). Do it in bursts of at least 5 minutes with 3 or more gathers in each, three or four times.
2. Open the Menu. Expect: no Routines tab yet (you have no worker).

### D1.3 Hire a hand

1. Bring your Renown in Dawnmeadow to 10 (requests and trade do it). Talk to Edda in the bell tower. Choose "Is there anything else?" then "I could use some help on the land."
   Expect: "Send someone my way." hires a hand with a name. "Pay my hands a week ahead" costs 7 days of wages. The coin drops by the wage.
2. Open the Menu. Expect: a Routines tab now shows after Social, with a card for the hand.

### D1.4 Claim a site

1. Bring Renown to 15 and have 400 coin. Talk to Edda, "Is there anything else?" then "I want a place to work, a claim." Choose a site that matches your skill (herb meadow for foraging).
   Expect: 400 coin leaves your purse once. The claim is yours for good. You can still gather there by hand.
2. Put what the worker needs in the claim's crate if it needs anything (a gathering tool for gathering). The crate is the claim's store.

### D1.5 Assign in three taps

1. Routines tab, **Assign**, pick the work, pick the place.
   Expect: three taps. Work you cannot start is greyed with the missing requirement in words. The card shows the pace an hour, the place and "Working."
2. Watch for 5 minutes. Expect: the crate fills with goods slower than you gather by hand. Note your hand rate and the worker's.

## Day 2: sleep and come home (about 15 minutes)

### D2.1 Sleep for eight hours

1. Go to a bed (the bed by the square Waystone, your inn room, a house). Open it. Choose **Eight hours** under "Sleep for a while."
   Expect: the avatar stops responding, a card says when you wake on the world clock, and a Wake button. The world clock does not skip.
2. Close the game. Come back **at least 8 hours later** (the next morning).

### D2.2 The welcome-back panel

1. Open the game.
   Expect: one panel. Time away, one line for your worker (what, how many, why it stopped), crops and pen goods waiting, letters. One button: **Collect all**. You wake in the bed with Rested.
2. Press Collect all. Expect: the claim crate's goods are in your storehouse. Nothing is lost.
3. Compare with the pace you saw on day 1: the 8 hours should be about half of what 8 online hours would have made, and no more than the 8 hour limit however long you were away.

## Day 3: still worth it? (about 15 minutes)

1. Pay the hand for another week from Edda or the card. Raise the hand once if you have the coin.
2. Do the same activity by hand for 5 minutes and compare.

## Comparison: manual against Routine

From `reports/manual-rates.json` (the sim bot, one real hour per loop). Coin is the goods at Brin's sell price. Expert uses the rank 30 hand rate (the bot did not run at 50). XP is zero where the loop earned none in the bot's run (farming, pens and the stall). Every Routine is below the same loop by hand at every tier.

| Loop                 | Tier            | Coin an hour by hand | Coin an hour by Routine | XP an hour by hand | XP an hour by Routine |
| -------------------- | --------------- | -------------------- | ----------------------- | ------------------ | --------------------- |
| Mining, copper vein  | Apprentice (15) | 365                  | 146                     | 87                 | 13                    |
| Mining, copper vein  | Journeyman (30) | 407                  | 203                     | 87                 | 17                    |
| Mining, copper vein  | Expert (50)     | 407                  | 244                     | 87                 | 22                    |
| Logging, oak         | Apprentice (15) | 296                  | 118                     | 360                | 54                    |
| Logging, oak         | Journeyman (30) | 296                  | 148                     | 360                | 72                    |
| Logging, oak         | Expert (50)     | 296                  | 178                     | 360                | 90                    |
| Farming              | Apprentice (15) | 20                   | 8                       | 0                  | 0                     |
| Farming              | Journeyman (30) | 20                   | 10                      | 0                  | 0                     |
| Farming              | Expert (50)     | 20                   | 12                      | 0                  | 0                     |
| Husbandry, pens      | Apprentice (15) | 11                   | 5                       | 0                  | 0                     |
| Husbandry, pens      | Journeyman (30) | 11                   | 6                       | 0                  | 0                     |
| Husbandry, pens      | Expert (50)     | 11                   | 7                       | 0                  | 0                     |
| Crafting, flatbread  | Apprentice (15) | 5919                 | 2368                    | 18863              | 2829                  |
| Crafting, flatbread  | Journeyman (30) | 5919                 | 2959                    | 18863              | 3773                  |
| Crafting, flatbread  | Expert (50)     | 5919                 | 3551                    | 18863              | 4716                  |
| Selling at the stall | Apprentice (15) | 649                  | 260                     | 0                  | 0                     |
| Selling at the stall | Journeyman (30) | 649                  | 324                     | 0                  | 0                     |
| Selling at the stall | Expert (50)     | 649                  | 389                     | 0                  | 0                     |
| Foraging, herb patch | Apprentice (15) | 118                  | 47                      | 1811               | 272                   |
| Foraging, herb patch | Journeyman (30) | 118                  | 59                      | 1811               | 362                   |
| Foraging, herb patch | Expert (50)     | 118                  | 71                      | 1811               | 453                   |
| Fishing, river spot  | Apprentice (15) | 52                   | 21                      | 1656               | 248                   |
| Fishing, river spot  | Journeyman (30) | 56                   | 28                      | 1656               | 331                   |
| Fishing, river spot  | Expert (50)     | 56                   | 34                      | 1656               | 414                   |

The crafting row is the one to watch. Flatbread by hand pays 5919 coin an hour in the bot's run against 3707 of inputs. The Routine at Apprentice makes 2368 coin against 1483 of inputs, so it nets about 885 an hour while the hand costs 20 coin a day. That is far above every gathering loop. It is below manual, which is the rule, but it is the strongest thing a Routine does in this build. Say if it feels too strong.

## Questions to judge

1. Did the Routine at rank 15 feel earned, or free? What did it cost you to reach it?
2. Was the three tap assign clear? Did a greyed line tell you what to do next?
3. Was coming home worth it? Did the panel feel like arriving at a full storehouse, or like a report?
4. Is a Routine still clearly below doing it yourself, in coin and in XP? Would you ever stop playing a loop by hand because a worker does it?
5. Did the wage, the claim price or the 8 hour limit feel wrong?

## Known gaps in this build

- Workers are not drawn at their posts (no standing figure, no work animation). The card is the only sign of them.
- The Routines tab has no bar for the offline limit, only words.
- The sleeping avatar stays standing. There is no sleeping pose.
- The welcome-back panel does not list shop sales or who is online.
- Crops and animals do not run on their real time growth for a Routine: a farm hand uses the measured rate, not the plot clock.
- A golem is made from three parts (Golem Frame, Limbs and Core, each a tinker bench recipe) and joined at a tinker bench with Tinkering 15, with the `golem` command, but there is no menu button for the joining yet.

Owner action: G7a.

## Recorded verdict (2026-12-11)

**Adjust.** The owner played Wave B on a phone over real days and answered the five questions. Wave C starts. The one finding is POW-M7-19 (more room at home); the Wave C refinement and the owner calls it raised are D37 in the master plan and POW-M7-18 in `docs/tickets/M7-automation.md`.

The owner's answers, in his words:

1. It felt earned, Foraging can boost your way to rank 15
2. Yes, it was clear
3. The home feels cramped
4. It’s an okay thing
5. It didn’t. it was just enough

Read by the planning agent: the Routine at 15 is earned and the climb by foraging is fine (no change to tiers or the route). The assign flow stands. Coming home feels cramped: the owner meant the room or house itself, not the panel (2026-12-11). POW-M7-19 gives the inn room and the houses bigger floors. A Routine stays below play by hand without being a reason to stop playing (no retune). Wages, the claim price and the 8 hour cap stay as they are.

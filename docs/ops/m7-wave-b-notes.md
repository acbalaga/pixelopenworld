# M7 Wave B: executor notes and Design Queries

Kept by the executor. The planning agent reads this, answers the queries, and folds the answers into the ticket specs.

## POW-M7-13 Manual rates

Numbers are in `reports/sim-bot.md` ("Manual rates") and `reports/manual-rates.json`.

How the bot measures (decisions, not design changes):

- The harness has no pathfinding, so a walk to a plot, pen or node is a fixed 45 active ticks. The farm, pens and stall loops call the same sim functions the commands call (`till`, `plant`, `water`, `harvest`, `feed`, `touch`, `collect`, the shop command).
- Brin's purse (80 to 150 coin) limits what he pays per visit and would have measured the purse, not the loop. The bot values the output at his sell price (50% of value) and drops the stack.
- The oven and bench loop takes inputs with the `seed` source (a flat 45 + 100 + 45 ticks per craft: choose, the step window, walk). The input cost column is what those inputs would have sold for.
- Skill points are pinned each step, the ledger is credited with the XP they cost, and Trial flags are set up to the pinned rank, so the validator reads the run as legitimate (zero flags).

Design Queries:

1. **Wage check.** Farm (6 coin per day), pens (4) and fishing (17) do not cover the starting hand's wage of 20 at the Apprentice tier. A hand on those loops loses coin every day. Options: lower the hand's wage for these loops (a wage per activity), raise the Apprentice share, or accept that a hand is paid for the goods (eggs and crops feed other loops), not the coin. Recommendation: accept it for the farm and pens (their value is inputs for the workshop and the stall), and say so in the Routines tab as "feeds the store".
2. **Workshop outruns every other loop.** A bench or oven loop with free inputs makes about 1100 units and 5900 coin per hour for a bot, 16 times the best gathering loop. Brin's purse hides this in play today. A workshop Routine at 40% of that rate is the strongest income in the game. Options: derive the craft rate from the real manual step time with a floor of several seconds per unit, make the Routine consume inputs at their buy price so the net is bounded, or cap a workshop Routine at the input supply rate of the store. Recommendation: the third, and the property check "a Routine never earns above manual" holds because the store limits it. The M7-16 table will show it.
3. **Skill points do not move the rate in this build.** Units per hour at 30 points equal those at 15 for every loop except mining and fishing coin (quality). The bound "30 at least 15" holds, but the tier share is then the only thing a mastery rank changes. Not a defect, but worth knowing for G7a.

## M7-02 and M7-03 plumbing (executor notes)

- Online stepping: `automationSystem` runs after `shopSystem`, once a second (`AUTOMATION.stepTicks`), through `advanceRoutine` at full efficiency. Settlement (M7-07) will use the same function.
- Schema 49: the stall clerk becomes a hand (`role: 'clerk'`) with a `sell` Routine. `shop.clerk` stays the authority for sales; the worker only mirrors its paid day. Fixture `schema-48.json` has a clerk paid to day 9.
- Import cycle avoided: `shop.ts` reaches the clerk through `automation/migrate.ts` (a leaf), not `workers.ts`.
- Charcoal does not exist in content, so golem fuel is `item.coal`. Design Query for the owner if charcoal was intended.

## M7-03 Workers (executor notes)

Done: slots (base, tier 2 store, Renown 30, cap 8), hired hands from Edda (talk door "Is there anything else?" then "I could use some help on the land", Renown 10, wages paid a week ahead), companions (`gather` role, fed once a day from the place's store, refused while out with the player), golems, upgrades (levels 0 to 2, numbers from `WORKERS.upgrade`), the `work` command (pay, enlist, golem, upgrade, dismiss, assign, unassign), the clerk as a hand on `sell` (schema 49), unit tests in `tests/sim/automationWorkers.test.ts`.

Design Queries:

1. **Golem recipe (resolved).** The ticket's 9 ingredient units broke the 1 to 4 unit crafting rule, so the golem is now three parts, each its own tinker bench recipe (Tinkering tier 2, learned by experiment): Golem Frame (3 iron ingots), Golem Limbs (2 iron ingots, 1 copper ingot) and Golem Core (2 quartz, 1 copper ingot). The `work` command `golem` joins one of each at a tinker bench with Tinkering 15. Total stock is 5 iron, 2 quartz and 2 copper ingots (the limbs differ from the frame so no two recipes share an ingredient set). The parts are kept out of Traveler crafting and chatter, as other newer goods are.
2. **Edda's greeting was full** (the validator caps a node at 6 choices), so the deed door moved under a new "Is there anything else?" door, shared with hands. The deed test follows.
3. **Charcoal** does not exist in content. Fuel is `item.coal` (the copper vein also yields coal, so a golem on it partly feeds itself, which the 2 hour per coal rate keeps small).

Deferred, reported plainly (not done in this pass):

- **Visible at the post** (worker doll standing at the place and playing work, idle and sitting animations, golem sprite) and its e2e screenshot pair. The sim state it needs (`Routine.state`, the worker kind and place) is in place. This is a render-only ticket-sized piece and is the first follow-up.
- Companions on a Routine are not yet removed from the world while they work; the state only refuses enlisting the companion that is out.

## M7-04 Routine activities and claims (executor notes)

Done: claims (`src/content/world/claims.ts`, bought from Edda for 400 coin and Renown 15, one door per claim under "I want a place to work, a claim."), crate as the claim's store, activity rules for `gather`, `farm`, `pens`, `craft` and `sell`, the farm plot share, unit tests per activity for one in-game day, a 1000-seed property test over every activity, claim content tests.

Claim rectangles (inclusive region tiles, each checked for at least 3 nodes of its kind and no point of interest):

| Claim                      | Kind         | Rectangle                  | Nodes |
| -------------------------- | ------------ | -------------------------- | ----- |
| Stonecrop shaft (`quarry`) | copper vein  | x 160 to 199, y 56 to 90   | 4     |
| Lark oak grove (`grove`)   | oak          | x 246 to 270, y 132 to 174 | 4     |
| Herb meadow (`meadow`)     | herb patch   | x 85 to 110, y 245 to 265  | 6     |
| Lark bank (`lark`)         | fishing spot | x 240 to 266, y 110 to 180 | 3     |

Design Queries:

1. **Reedmouth jetty.** The ticket names it. Reedmouth's own water has one estuary spot and two marsh spots, so no rectangle there holds 3 nodes of one kind. The fishing claim is the Lark bank instead (three river spots). Recommendation: keep it, or add fishing nodes at the jetty and move the claim.
2. **Plots per worker** is 2 (`AUTOMATION.farm.plotsPerWorker`). The M7-13 farm loop kept four plots at 40% of the manual rate, 1.6, floored to the ticket's minimum of 2. A hand with fewer built plots makes a proportional share.
3. **What a farm hand plants.** The first seed in the store, in slot order. The player picks the crop by what they stock. Crops grow on the abstract rate, not the real-time growth rule, so "ripe crops just wait" is not modelled for Routines (a known simplification, listed with the yields phase and season note).
4. **Pens** feed the kinds the pens hold in turn, one feed item per good, from the store. Goods are one unit each at the measured pens rate. Animals are never touched.
5. **Selling.** The clerk sells through `shop.ts` unchanged. The `sell` Routine makes no goods and shows `running` while the clerk is paid.

Deferred: the claim e2e (buy a claim, assign a companion, watch the crate fill). The sim half of it is covered by `tests/sim/automationActivities.test.ts` and `tests/sim/automationWorkers.test.ts`.

## M7-07 Offline settlement and the welcome-back panel (executor notes)

Done: `settle(state, fromTrusted, toTrusted)` in `src/sim/settle/index.ts` (idempotent on `automation.settledAt`, zero for a backwards clock, one cap per gap: 8, 10 or 12 hours by the store tier, `idleAtCap` past it, worker efficiency 50 to 75%), the report (per worker units, items, coin value, XP, stop and when), the panel (`src/ui/dom/welcomeBack.ts`, shown at 10 minutes or more, one Collect all button) and `collectAll` (claim crates into the storehouse, nothing dropped). Wired at load in `src/demo/world.ts` through `clock.claimOffline`, so the existing one-cap-per-sync budget applies. Tests: `tests/sim/settle.test.ts`, `tests/unit/welcomeBack.test.ts`.

Not done, reported plainly:

- The panel's screenshots (iPhone 13, 1280x720) and a browser e2e. The panel reuses the sheet styles of the recover screen and has not been looked at in a browser by me.
- "Who is online" and market sales rows. Crops ripe, pen goods and unread mail are in; shop sales and Travelers online are not.
- Crops, pens, shop and mail are not run through a separate catch-up call. They already settle lazily from the world clock, and the report only counts what is waiting.

## M7-08 Integrity rules for automation (executor notes)

Done: schema 50 (`automation.active`, worker ticks worked, fixture `schema-49.json`), three rules in `plausibility.ts` (`ROUTINE_RATE_CEILING`, `ROUTINE_OUTPUT_EXCEEDS`, `ROUTINE_WORKERS`), reason texts, a hire cap (no more than the slot maximum plus the clerk), tests in `tests/unit/routineIntegrity.test.ts`. The honest settled session raises none; an edited rate, output beyond the worker time on record, and an extra Routine past the slots each flag.

Design Queries:

1. **Rate ceilings are looser than "twice the bot".** Twice the M7-13 gather rates flagged the recorded smith, carpenter and cook session (384 oak logs an hour by hand against the bot's 148), so a rule at 2x would flag honest play. Gathering is capped at 800 an hour. Farm (500) and pens (200) are the units a full homestead could harvest or collect in one 5 minute window, since the bot kept only 4 plots. Crafts and selling keep 2x. Recommendation: keep, and revisit once the owner's G7a play shows real rates.
2. **The output bound is ceiling-based, not a tight reconciliation.** It allows 110% of worker hours on record at 80% of the highest recorded activity ceiling, times 10 units per batch. A cheat inside that envelope is not caught. A tighter bound needs a per-activity record of worker time, which is a schema change for a later ticket.
3. The three integrity "recorded sessions" additions (an endurance bot with three workers over 3 days) were not added; settlement and the honest session test stand in for them.

## M7-09 The Routines tab (executor notes)

Done: the tab (after Social, before System), hidden until the player has a worker; a card per worker (name, kind, level, what, where, pace per hour while playing, status in words, wages paid for N more days); assign in three taps (Assign, the work, the place); greyed work with the missing requirement in words (rank-locked work is not listed, to keep the list short); Stop work, Pay a week, Raise (upgrade with its cost). Model in `src/ui/menu/routinesModel.ts` with tests; the existing Menu e2e (10 tests) passes with the new tab in the bar.

Not done, reported plainly:

- The offline cap bar. The tab shows the cap in words ("up to N hours"); a bar needs the trusted time of the last visit in the Menu's deps.
- The assign e2e and the screenshots at iPhone SE, iPhone 13 and 1280x720. The tab has not been looked at in a browser by me.

## M7-14 Sleep that chooses hours (executor notes)

Done: schema 51 (`automation.sleep`, fixture `schema-50.json`), `sleep` command with `hours` 0 (until dawn), 1, 4 or 8 at a bed in reach, `wake` command, input held while asleep, Routines not stepped online while asleep, the span settled at wake through `settle` at the offline efficiency, Rested full at the chosen time and scaled by the share slept, a sleep card (wake time on the world clock, Wake button), the bed sheet gains the four choices, a sleep running when the game closed settles from where it began and wakes in the bed once the time is up. Tests: `tests/sim/sleep.test.ts`. The old instant bedroll Sleep button is unchanged.

Not done: the e2e (sleep one hour with `?tick=`, see the welcome panel, wake Rested), and a pose for the sleeping avatar (it stands in place with input held). Inn rooms and rented beds are covered only if their bed is a `bed` fixture within reach; I did not check each house and inn.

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

1. **Golem recipe.** The ticket asks for a recipe of 6 iron ingots, 2 quartz and 1 copper ingot (9 ingredient units). Crafting takes 1 to 4 units (`C.maxIngredients`, enforced by content validation and the craft step). I did not change that rule. A golem is built by the `work` command `golem` at a tinker bench (Tinkering 15), which takes the three materials straight from the bag. Recommendation: keep it, or approve a 4-unit recipe (for example 2 iron plates and 2 quartz) so it goes through the normal craft step.
2. **Edda's greeting was full** (the validator caps a node at 6 choices), so the deed door moved under a new "Is there anything else?" door, shared with hands. The deed test follows.
3. **Charcoal** does not exist in content. Fuel is `item.coal` (the copper vein also yields coal, so a golem on it partly feeds itself, which the 2 hour per coal rate keeps small).

Deferred, reported plainly (not done in this pass):

- **Visible at the post** (worker doll standing at the place and playing work, idle and sitting animations, golem sprite) and its e2e screenshot pair. The sim state it needs (`Routine.state`, the worker kind and place) is in place. This is a render-only ticket-sized piece and is the first follow-up.
- Companions on a Routine are not yet removed from the world while they work; the state only refuses enlisting the companion that is out.

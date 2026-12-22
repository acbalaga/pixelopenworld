# Mechanics audit, December 2026

**Asked for by the owner on 2026-12-22:** "Improvement on game mechanics, full audit and check" and "improve battling".
**Build:** `main` at `6b410ce` (after PR 281).

## The short version

- **Three skill Trials could not be passed.** Ember stopped at rank 15, and Hexing at 15 and again at 30, whatever the player did.
- **Most technique taps in a fight did nothing.** With a target in reach, 4 of 40 taps worked with a sword in Flow, and 0 of 40 in Classic. No message said why.
- **A creature about to strike looked the same as one that had just been hit**, and 69 of the 83 creatures gave no mark on the ground.
- Movement, saves, travel, quests, gathering and farming had no defect that blocks play.
- Six points are the owner's to decide. They are at the end, each with a suggestion.

## How findings are scored

**Score = effect x reach**, each 1 to 5, so 25 is the worst.

|     | Effect on a player                                   | Reach                      |
| --- | ---------------------------------------------------- | -------------------------- |
| 5   | Progress stops, or a control does not work           | Everyone, in most sessions |
| 4   | A fight or a system plays wrong in a way they notice | Most players, often        |
| 3   | A loss, an exploit or a missing signal               | Those who use the system   |
| 2   | An annoyance, or a number that is off                | Few, or now and then       |
| 1   | Nobody would notice                                  | Rare                       |

**Evidence** is one of three. **Run**: reproduced in the real simulation with a script. **Report**: a number from a report in `reports/`. **Read**: seen in the code, not reproduced.

**What the score decides.** 12 and over is fixed now, unless the fix is a design choice: those are the owner's (findings 9, 12 and 13). Defects under 12 are fixed now too when the fix is small. The rest is listed for later.

## Findings, ranked

| #   | Score    | What happens to a player                                                                                                                                                                                                                                                | Where                                                          | Evidence | Done in            |
| --- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | -------- | ------------------ |
| 1   | 25 (5x5) | A technique tapped while the avatar is swinging is dropped with no message. In Flow the avatar swings on its own, so that is most taps: 4 of 40 worked with blades, a maul, a spear or Ember, 6 of 40 unarmed, 8 of 40 with a bow. In Classic with attack held: 0 of 40 | `combat/techniques.ts` `fireTechnique`                         | Run      | POW-M8-21          |
| 2   | 20 (5x4) | `trial.ember.15` never counts a kill, because the burn an Ember spell leaves is judged as "not Ember". 0 of 10 kills counted                                                                                                                                            | `systems/trials.ts`                                            | Run      | POW-M8-20          |
| 3   | 20 (5x4) | `trial.hexing.15` and `trial.hexing.30` ask for element `hex`. The spells deal `hexing`. 0 of 24 kills counted. The Trial tests fed made-up hits, so they passed                                                                                                        | `skills/dawnmeadowTrials.ts`, `skills/whisperwoodTrials.ts`    | Run      | POW-M8-20          |
| 4   | 20 (4x5) | A creature winding up a blow blinks exactly like one that was hit. 20 of 31 creature attacks mark no ground (used by 69 of 83 creatures) and 10 are silent (used by 11)                                                                                                 | `render/telegraph.ts`, `demo/world.ts`, `platform/combatFx.ts` | Run      | POW-M8-21          |
| 5   | 20 (4x5) | Touch buttons fire when the finger lifts, and a press of 250 to 400 ms does nothing at all, dodge included                                                                                                                                                              | `platform/input/touch.ts`                                      | Run      | POW-M8-21          |
| 6   | 20 (4x5) | Creatures fight alike. 62 of 83 have one attack. Chasers, flyers, chargers and swarms all walk up and hit                                                                                                                                                               | `systems/ai.ts`                                                | Run      | POW-M8-22, in part |
| 7   | 16 (4x4) | Dodging with the stick at rest goes forward, into the locked enemy: the gap went from 39 px to 11                                                                                                                                                                       | `combat/commands.ts` `dodgeDir`                                | Run      | POW-M8-22          |
| 8   | 16 (4x4) | A pack keeps the player stunned: five Grain Rats for 33% of the fight, up to 0.50 s in one go                                                                                                                                                                           | `combat/fighter.ts`                                            | Run      | POW-M8-22          |
| 9   | 16 (4x4) | Healing has no limit in a fight. Two potions in two ticks took Health from 1 to 115                                                                                                                                                                                     | `sim/items.ts` `eat`                                           | Run      | Owner's choice 1   |
| 10  | 16 (4x4) | With a target locked, a tapped technique goes where the stick points, not to the target. Circling a creature while casting misses it                                                                                                                                    | `combat/commands.ts`                                           | Run      | POW-M8-21          |
| 11  | 15 (3x5) | Health and stagger bars show only for a locked target, and nothing is shown for a block, a parry, a guard break or a stagger. design/04 gives every enemy both bars                                                                                                     | `ui/hud/combatHud.ts`, `render/feedback.ts`                    | Run      | POW-M8-21          |
| 12  | 12 (3x4) | Every blow a dodge avoids is "perfect": the window and the cover are both 6 ticks. Timing earns nothing                                                                                                                                                                 | `balance/combat.ts`                                            | Run      | Owner's choice 2   |
| 13  | 12 (4x3) | Farming by hand nets about 3 coin an hour and pens 11. The next lowest is fishing at 52. A farm Routine does not cover its own wage                                                                                                                                     | `reports/automation-vs-manual.md`                              | Report   | Owner's choice 3   |
| 14  | 9 (3x3)  | A creature that dies to a burn, poison or an echo is not a kill for the party's loot, guild goals, invasions or deeds                                                                                                                                                   | `sim/statuses.ts` `drain`                                      | Run      | POW-M8-20          |
| 15  | 9 (3x3)  | Tier 3 and 4 gear cannot be repaired at the anvil, with no word why. 59 items                                                                                                                                                                                           | `balance/crafting.ts`                                          | Run      | POW-M8-20          |
| 16  | 9 (3x3)  | At tier 3 par, bosses and minibosses die early: 43 to 56 s against 60 to 90, and Old Coil 109 to 159 s against 180 to 300                                                                                                                                               | `reports/fight-sim-tier34.md`                                  | Report   | Owner's choice 4   |
| 17  | 9 (3x3)  | The workshop nets 2,212 coin an hour by hand. The next best is a stall at 649                                                                                                                                                                                           | `reports/automation-vs-manual.md`                              | Report   | Owner's choice 3   |
| 18  | 9 (3x3)  | Tide's Splash and Undertow cost Focus and do about half of what a free sword swing does in the same time, so casting them slows a fight. Hidden while casts were being lost                                                                                             | `combat/attacks.ts`                                            | Run      | POW-M8-22          |
| 19  | 8 (4x2)  | Filling one buy order in Port Brine can empty the whole board                                                                                                                                                                                                           | `sim/buyOrders.ts`                                             | Run      | POW-M8-20          |
| 20  | 8 (2x4)  | Light Feet does nothing. Everyone has it from the first minute, and its two ticks fall after the dodge's cover ends                                                                                                                                                     | `sim/mods.ts`, `combat/commands.ts`                            | Run      | POW-M8-20 and 22   |
| 21  | 8 (2x4)  | 104 of 367 recipes make something worth less than what went in, at common quality                                                                                                                                                                                       | `items/recipes.ts`                                             | Run      | Owner's choice 5   |
| 22  | 6 (3x2)  | Swapping loadouts twice in a fight refreshes all four cooldowns                                                                                                                                                                                                         | `combat/techniques.ts` `swapLoadout`                           | Run      | POW-M8-20          |
| 23  | 6 (2x3)  | design/04 promises assists (longer wind-ups, a dodge on the first hit, a slower pace, stronger aim) and a faster dodge with an empty off hand. None is built                                                                                                            | design/04                                                      | Read     | Owner's choice 6   |
| 24  | 4 (2x2)  | A bow technique with an empty quiver takes the Stamina and the cooldown, then says there are no arrows                                                                                                                                                                  | `combat/techniques.ts`                                         | Run      | POW-M8-20          |
| 25  | 4 (2x2)  | In Flow the avatar swings a melee weapon from a boat                                                                                                                                                                                                                    | `systems/combat.ts` `autoAttack`                               | Run      | POW-M8-20          |
| 26  | 4 (2x2)  | Every tick of a burn wears the weapon or the armor like a blow                                                                                                                                                                                                          | `sim/items.ts` `wearSystem`                                    | Run      | POW-M8-20          |
| 27  | 4 (2x2)  | Selling and buying back the same item costs nothing and pays Bartering XP each time                                                                                                                                                                                     | `sim/trade.ts`                                                 | Read     | Later              |
| 28  | 4 (2x2)  | Traveler listings the player bought out are full again after a reload                                                                                                                                                                                                   | `sim/market.ts` `marketTaken`                                  | Read     | Later              |
| 29  | 4 (2x2)  | The Tactics action that feeds a companion has no effect                                                                                                                                                                                                                 | `tactics/decide.ts`                                            | Read     | Later              |
| 30  | 3 (3x1)  | A price haggled on one item is paid for whatever is in its slot when the deal closes                                                                                                                                                                                    | `sim/trade.ts`                                                 | Run      | POW-M8-20          |
| 31  | 3 (3x1)  | A burn can kill in a duel, where nobody is meant to fall                                                                                                                                                                                                                | `sim/statuses.ts` `drain`                                      | Run      | POW-M8-20          |
| 32  | 3 (1x3)  | A shop pays full price for worn-out gear                                                                                                                                                                                                                                | `sim/trade.ts`                                                 | Read     | Later              |

Two more were found by other sessions during this audit:

- Landing Old Brine marked Old Gnarl as landed. Fixed in PR 285.
- A Trial that asks for something "in one fight" kept its count between fights for techniques with no attack of their own (Mend, Ward, Stoneskin, Cleanse) and for songs. The rank 30 Trial for four Wards in one fight could be passed over several. Score 6 (2x3). Fixed with POW-M8-09D.

## What was checked, system by system

| System                            | How                                                                                                                                                                   | Result                                         |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| Movement                          | Run: walk 74 px a second, sprint 107, and the same speed on a diagonal                                                                                                | Sound                                          |
| Battle                            | Run, in both control schemes, with all five weapon families and all five schools that attack                                                                          | Findings 1 to 12, 18, 20, 22 to 26             |
| Trials and requests               | Every authored Trial and request checked for a creature, item, recipe and technique that exists and is placed. Every school Trial played with every one of its spells | Findings 2 and 3. The other school Trials pass |
| Skills and XP                     | Read, with `reports/xp-rate.md` and `reports/sim-bot.md`                                                                                                              | Finding 20                                     |
| Crafting                          | Read, and every recipe priced                                                                                                                                         | Findings 15 and 21                             |
| Trade, market, buy orders         | Read, and probed                                                                                                                                                      | Findings 19, 27, 28, 30, 32                    |
| Routines and Patrol               | Report: less coin than play by hand in all 39 rows, 93% at best                                                                                                       | Holds. Finding 13 is about the hand rate       |
| Tactics                           | Read                                                                                                                                                                  | Finding 29                                     |
| Gathering, fishing                | Read                                                                                                                                                                  | PR 285 only                                    |
| Farming, pens                     | Read, with the coin report                                                                                                                                            | Finding 13                                     |
| Travel, boats, carts              | Read, and boats probed                                                                                                                                                | Finding 25                                     |
| Saves                             | Run: a save made mid-fight loads to the same state. The migration tests cover every older schema                                                                      | Sound                                          |
| Dungeons, puzzles, chat, Ironvale | Not audited here: other work was under way on them                                                                                                                    |                                                |

## What this does not prove

- Nothing here was played on a real phone. The audit ran the real simulation and input code from scripts.
- "Read" findings were not reproduced.
- The fight simulator plays Classic and taps through code. It cannot see finding 5, and it hid finding 1: its Ember and Tide characters landed one or two spells a fight and did the rest with a sword, so the reports called magic balanced without testing it. It also stood too far off to splash. Both are corrected in POW-M8-20 and POW-M8-21, and the magic numbers in `reports/fight-sim.md` now measure magic.
- The sim bot reports 0 deaths for its fight loop where there were 14, because the loop waits a death out before the bot looks. Its limit has to move with the fix, so both are left for a balance ticket.

## Choices for the owner

Decided 2026-12-23: all six as suggested. 1 and 2 are POW-M8-23, 3 is POW-M8-24, 4 is in POW-M8-10 part C, 5 changes nothing and 6 is in POW-M12-02. For choice 2, a dodge's cover turned out to stop blows for 5 ticks, not 6, so a window of 4 would have changed almost nothing. POW-M8-23 uses 3.

1. **Healing in a fight.** Suggest one dish or potion every 3 seconds while a fight is on. Tactics already waits a second.
2. **Perfect dodge.** Suggest a window of 4 ticks instead of 6, and giving the dodge's Stamina back when it is hit. Light Feet then brings it to 6. It makes the two Evasion Trials harder.
3. **Farm, pens and workshop pay.** Suggest raising what farms and pens earn until they sit near fishing and gathering (50 to 120 coin an hour), and leaving the workshop alone until Ironvale's materials are in.
4. **Tier 3 bosses.** Suggest waiting for POW-M8-10 part C, which re-runs every fight with the final gear.
5. **Recipes that lose value.** Suggest leaving them. Quality raises the price, and most are tools made to be used.
6. **Assists.** Suggest building them with the accessibility work in M12.

# Mechanics audit, January 2027

**Asked for by the owner on 2027-01-01:** "Full public-ready audit ... and improvements on: game mechanics", and that players should be able to treat the game "as they can do anything".
**Build:** `main` at `3a77e89` (after PR 369), measured against the last audit, `mechanics-audit-2026-12.md`.

## The short version

- **Most skills could not be finished.** Fighting skills went from about 9,000 XP an hour to under 1,300 past rank 85. Farming, tending, taming, sneaking and the six slower crafts took hundreds of hours. Two could not be finished at all.
- **Brewing for the player's own stall paid 213,000 coin an hour** at the last tier, against about 17,000 for fighting there.
- **Shopkeepers in the later lands could not pay** for one piece of their own land's gear, and took over three hours to earn their purse back.
- The findings that score 12 or more are fixed in POW-M12-23. No item's value, recipe, or combat number changed, and nor did the save format.

## How findings are scored

As in the last audit: **score = effect x reach**, each 1 to 5. **Run** is reproduced in the real simulation with a script, **Report** is a number in `reports/`, and **Read** is seen in the code.

## Findings, ranked

| #   | Score    | What happens to a player                                                                                                                                                                                                                     | Where                             | Evidence | Done in                                             |
| --- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | -------- | --------------------------------------------------- |
| 1   | 20 (4x5) | Past rank 85 every scaled skill pays a tenth, because the last tier is at par with rank 70 and nothing is harder. A kill and the walk to the next paid 669 (Heavy Arms) to 1,269 XP (Blades) an hour. The last 15 points took 45 to 85 hours | `balance/skills.ts` challenge     | Run      | POW-M12-23                                          |
| 2   | 20 (5x4) | Deciphering and Delving cannot reach 100. Each tablet paid 70 a point and a late point costs up to 3,700, so 43 tablets run out near rank 79. Every room, puzzle and dungeon in the world came to about 79,000 XP of the 182,864             | `content/skills`                  | Run      | POW-M12-23                                          |
| 3   | 16 (4x4) | Farming stops at tier 4 crops and tending is always judged as tier 1 work, so both pay a tenth from about rank 45 and rank 15                                                                                                                | `systems/skills.ts`               | Run      | POW-M12-23                                          |
| 4   | 16 (4x4) | Skills that should take as long as each other do not: 4 hours to Master for Foraging, 48 for six crafts, 98 for Stealth, nearly 200 for Taming                                                                                               | `content/skills`                  | Run      | POW-M12-23                                          |
| 5   | 16 (4x4) | From Saltreach on, a shop often says it cannot afford what is offered: 37 of 41 pieces of land gear at one Mirage shop. A purse of 500 took 200 minutes to come back, one of 80 took 32                                                      | `sim/trade.ts`                    | Run      | POW-M12-23                                          |
| 6   | 15 (5x3) | The player's stall sells by the unit whatever the price: buying at the market, brewing and selling at the stall made 3,428 coin an hour at tier 4, 48,824 at tier 6 and 213,457 at tier 8                                                    | `sim/shop.ts`                     | Run      | POW-M12-23                                          |
| 7   | 15 (5x3) | A market buyer takes a whole listing, whatever it costs: the same brewing made 54,904 to 61,153 coin an hour in listings                                                                                                                     | `sim/market.ts`                   | Run      | POW-M12-23                                          |
| 8   | 12 (3x4) | Patrol runs in Dawnmeadow only. design/06 promises it wherever a land's boss is settled                                                                                                                                                      | `automation/patrol.ts`            | Read     | Later: each zone needs its kill rate measured first |
| 9   | 9 (3x3)  | The fight simulator eats bread at every tier. Bread gives 8 Health, and a tier 8 dish gives up to 166. Late falls in the reports are overstated                                                                                              | `tools/fight-sim/harness.ts`      | Read     | See below                                           |
| 10  | 9 (3x3)  | Falling leaves a fifth of all coin carried, with nowhere to keep any. A second fall loses it, which for a rich player is tens of thousands                                                                                                   | `systems/combat.ts`               | Read     | POW-M12-23                                          |
| 11  | 6 (2x3)  | Farm and pen Routines hardly cover the 20 coin wage at Apprentice                                                                                                                                                                            | `reports/automation-vs-manual.md` | Report   | Later                                               |
| 12  | 4 (2x2)  | 59 recipes sell for more than their parts cost at the Crown's prices. Daily shelves keep it small                                                                                                                                            | `content/items`                   | Run      | Left alone                                          |

## Hours to master a skill, before and after

One way of doing each skill, at a steady pace set low (the pace and where it comes from are in `tests/unit/skillPacing.test.ts`). Hours of doing only that, without first-time lumps, lessons or Rested, which shorten all of it.

| Skill                                            | 0 to 75, before            | After                           | 75 to 100, before | After              |
| ------------------------------------------------ | -------------------------- | ------------------------------- | ----------------- | ------------------ |
| Weapons, attack magic and Hexing (slowest build) | 14                         | 14                              | 100               | 16                 |
| Shieldcraft                                      | 18                         | 12                              | 126               | 14                 |
| Evasion                                          | 30                         | 18                              | 211               | 20                 |
| Mending                                          | 62                         | 25                              | 58                | 23                 |
| Mining, Logging                                  | 27                         | 12                              | 185               | 13                 |
| Foraging, Fishing                                | 4                          | 4                               | 25                | 4                  |
| Farming (40 plots, grows while away)             | 712                        | 22                              | 923               | 22                 |
| Husbandry (9 pens)                               | 270                        | 12                              | 263               | 11                 |
| Cooking                                          | 7                          | 7                               | 48                | 8                  |
| The other six crafts                             | 48                         | 19                              | 329               | 22                 |
| Bartering                                        | 39                         | 17                              | 37                | 16                 |
| Performance                                      | 33                         | 13                              | 31                | 12                 |
| Leadership                                       | 8                          | 8                               | 56                | 9                  |
| Taming                                           | 196                        | 24                              | 185               | 22                 |
| Stealth                                          | 98                         | 20                              | 92                | 22                 |
| Survival                                         | 23                         | 23                              | 22                | 22                 |
| Athletics                                        | 5                          | 5                               | 5                 | 5                  |
| Deciphering                                      | not possible past about 79 | 10 tablets a point              |                   | 10 tablets a point |
| Delving                                          | not possible               | rooms pay again every 10 points |                   |                    |

## Coin an hour from the same brewing, before and after

|                                | Before                 | After                                                 |
| ------------------------------ | ---------------------- | ----------------------------------------------------- |
| Stall, tier 4, 6 and 8 potions | 3,428, 48,824, 213,457 | about 14,000 in sales at the most, before ingredients |
| Market, tier 8 potions         | 54,904 to 61,153       | under 15,000 in sales at the most, before fees        |

## The fight simulator's food

The policy now eats the heartiest plain dish of its tier from tier 3 on, and under 35% Health and not under 40 points. The combat numbers are the same. Only the test fighter changed, and the reports for tier 3 and up are made again.

The largest change is in the worry left open at G11: Heavy Arms and earth magic losing about two in three to the great foes at rank 70. With a proper meal at tier 8, Heavy Arms loses none and earth magic 5%. At tier 9 earth magic still loses 59%, which is the land being harder than the gear.

## For the owner, after G11

Nothing here changes the Unwritten, since its playtest is open. Two things to weigh with the verdict:

- Cartography's blocks on the mapped lands come to about 126,700, and 100 needs 182,864, so its last points come from walking the Unwritten.
- Great foes: the numbers above say the fights are fair to every build that brings food. If they still feel unfair in hand, that is the thing to say.

## Every build against every boss, once the test fighter eats

Each weapon and school against all 32 bosses at par, bare, from `reports/fight-sim-playstyles.md`. Falls were 6 to 25 in 100 by build, and are now 2 to 11, with no build far behind another.

## For later

- Patrol in the other seven lands (finding 8).
- What farm and pen Routines pay (finding 11).
- The sim bot's rate for gathering by hand comes out at 16 to 41 coin an hour when run again on `main`, against 118 in the report. The same bot sells 335 an hour in its own loop, so the rate runner is counting wrongly, not the game. `reports/sim-bot.md` and `reports/manual-rates.json` are left as they were until that is found.

## What was checked, system by system

| System                                 | How                                                                     | Result                                                                                                                             |
| -------------------------------------- | ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Skills and XP                          | Every source, run at seven ranks with eleven builds                     | Findings 1 to 4                                                                                                                    |
| Shops, haggling, the market, the stall | Every recipe priced and looped, every purse against its land's goods    | Findings 5 to 7, 12                                                                                                                |
| Fights                                 | The reports for tiers 1 to 8, the minis, the Rootway and the Undercroft | In band. The Old Works Hall's three statues, the one room most builds lost, are won 8 to 10 times in 10 once the test fighter eats |
| Falling                                | Read                                                                    | Finding 10                                                                                                                         |
| Routines and Patrol                    | Read, with the automation report                                        | Findings 8 and 11                                                                                                                  |
| First hour                             | The sim bot's first loops to rank 15, 27 to 52 minutes                  | In band, and unchanged                                                                                                             |
| Trainers, caravans, outposts, requests | Read against the owner's choices                                        | As chosen                                                                                                                          |

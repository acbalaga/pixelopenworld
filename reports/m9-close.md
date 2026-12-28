# M9 close: the whole Continent, end to end (POW-M9-11)

Written by hand from the tools named in each section, on 2026-12-28. Caravans, civic life and founding a guild wait until after M10 (owner, 2026-12-23), so this ticket is the check of what stands.

## Pacing ledger

From `npm run pacing` (`reports/pacing-ledger.md`). The floors in `tools/pacing-floor.json` are at today's minutes, so content cannot quietly drop.

| Region         | Authored minutes | Budget | Share |
| -------------- | ---------------- | ------ | ----- |
| Dawnmeadow     | 1,660            | 1,218  | 136%  |
| Whisperwood    | 1,305            | 1,171  | 111%  |
| Saltreach      | 1,326            | 1,143  | 116%  |
| Ironvale       | 1,328            | 1,177  | 113%  |
| Sunken Mire    | 1,175            | 1,191  | 99%   |
| Frostspine     | 1,177            | 1,191  | 99%   |
| Glass Desert   | 1,203            | 1,251  | 96%   |
| The Crown      | 1,027            | 1,160  | 89%   |
| The Undercroft | 630              | 815    | 77%   |

In all 10,831 authored minutes, 181 hours, against 172 in the budgets. The rank 100 Trials (about 21 hours) are counted nowhere here, since they are past 100%. design/10's model adds to this the skills, the making of things, people and Paths, and the lore of M10 (about 76 hours), and takes off 20 to 30% for things done at once: 180 to 205 hours, inside its 160 to 220 for 100%.

Where a region is under its budget it is only in "Field boss, Waystones, routes": the walks between places were budgeted higher than they are listed. Nothing authored is missing.

## Soak

From `node --expose-gc --import tsx tools/soak/index.ts --laps 12` (`reports/soak.md`): 12 laps of all nine lands, 7.6 hours of play, a save every in-game hour loaded back and checked. The validator gave no reason on any of them. Memory is flat (a megabyte less on the last lap than on the second), and so is the number of things alive.

## Save size

The save of somebody who has done everything, with something taken in every part of every land (`tests/sim/fullSave.test.ts`): 1,650 KB raw, 195 KB gzipped, against 500 KB (tech/04). It loads as it was written. The soak's own save is 19 KB.

## Content counts

From `npx tsx tools/content-counts/index.ts`, against design/10 and the owner's later word.

| Kind              | Now        | design/10   | Note                                                                    |
| ----------------- | ---------- | ----------- | ----------------------------------------------------------------------- |
| Creatures         | 221        | 160         |                                                                         |
| Bosses            | 45         | 46          | 32 of main dungeons, 5 of the Undercroft, 8 that roam their land        |
| Items             | 1,118      | 900         | the owner lifted the cap                                                |
| Dishes, fish      | 200, 96    | 200, 96     |                                                                         |
| Techniques        | 120        | about 220   | 120 first (owner, 2026-12-23); 36 of them are the capstones of rank 100 |
| Trials            | 144 and 36 | 144 and 36  |                                                                         |
| Paths             | 48 and 12  | 48 and 12   |                                                                         |
| People            | 120        | 120         |                                                                         |
| Requests, Threads | 200, 40    | 200, 40     |                                                                         |
| Singulars         | 24         | 3 a region  |                                                                         |
| Places to find    | 241        | 240         |                                                                         |
| Travelers' lines  | 1,479      | about 1,500 | in 730 templates; conversations, scenes and duels come on top           |

Every main dungeon has its boss, every land the one that roams it, and every second depth of the Undercroft one more. design/10's 46 was a guess made before the Undercroft had a plan.

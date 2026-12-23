# M8 close: pacing, soak, save size, content counts (POW-M8-10 part C)

Written by hand from the tools named in each section, on 2026-12-23. Part C fixes defects only: what is short of a design count is reported here, not built.

## Pacing ledger

From `npm run check:pacing` (`reports/pacing-ledger.md`). Every region is over its budget in total. The floors in `tools/pacing-floor.json` are raised to today's minutes, so content cannot quietly drop.

| Region      | Authored minutes | Budget | Share |
| ----------- | ---------------- | ------ | ----- |
| Dawnmeadow  | 1,574            | 1,193  | 132%  |
| Whisperwood | 1,305            | 1,171  | 111%  |
| Saltreach   | 1,326            | 1,143  | 116%  |
| Ironvale    | 1,301            | 1,177  | 111%  |

Under budget by category, though the region is over in total: Whisperwood's and Saltreach's dungeons (96% each), Ironvale's mini-dungeons (78%) and its field boss, Waystones and routes (67%). The budget is enforced per category only in Dawnmeadow, so these are not CI failures; they are left on for the next region pass to fill.

Whisperwood now has all five Threads and all three Singulars (Silk and Salt, the Mushroom Ring, Twelve Lanterns, the White Fawn). Ironvale has all five Threads and all three Singulars (The Fire in Number Nine, The Lost Line, The Master's Anvil, the Cold Forge).

## Soak

From `node --expose-gc --import tsx tools/soak/index.ts` (`reports/soak.md`): 20 laps of all four regions, Waystone trips and a boat from Saltreach to Driftwood Cove, 5.7 hours of play. No save flagged by the validator; memory flat (+0.6 MB from lap 2 to lap 20, within noise); live entities steady. The crowd across four regions (part B) is in the run. Carts and Routines are not in the loop: their rates have their own bots (`npm run sim-bot`).

## Save size

12.8 KB gzipped after 5.6 hours, growing about 0.1 KB an hour in the soak. The soak plays a small field, so a real 200 hours that explores four maps will be larger; what the soak shows is that nothing grows on its own with time, region changes or the crowd. Budget: under 500 KB gzipped at 200 hours (tech/04).

## Content counts

From `npx tsx tools/content-counts/index.ts`, against the commit before M8 began (1af217b) and design/10's asset table.

| Kind           | Before M8 | Now | Added in M8 | design/10 total by M9  |
| -------------- | --------- | --- | ----------- | ---------------------- |
| Items          | 430       | 612 | 182         | 900                    |
| Recipes        | 259       | 376 | 117         | n/a                    |
| Techniques     | 30        | 45  | 15          | about 220              |
| Trials         | 35        | 105 | 70          | 144 and 36 Grandmaster |
| Paths          | 16        | 32  | 16          | 48 standard            |
| Singulars      | 3         | 12  | 9           | n/a                    |
| Chat templates | 660       | 696 | 36          | about 1,500            |

Now also: 109 creature kinds (boss bodies among them) and 17 bosses, 72 people, 106 requests and 20 Threads, 120 points of interest.

Short of design: design/14 says M8 adds about 300 items (about 170 tier 3 and 4 gear, the rest from the region tickets); 182 were added. Part B added 16 chat templates for Whisperwood and Ironvale (the coast already had its own).

## Fight sim with the final gear

From `npm run fight-sim -- --tier34` (`reports/fight-sim-tier34.md`). The tier 3 bosses were raised into their bands (audit choice 4): the Sea Hag's Crab 1,350 to 1,820 Health, the Drowned Captain 1,500 to 2,000, the Razorbeak Queen 1,650 to 2,200, Old Coil 5,000 to 7,300, Kingclaw 1,080 to 1,460. At tier 3 par, 192 of 216 cells are in band (178 before). What Health cannot fix: maul builds now lose 4 to 8 of 10 fights to Old Coil, the Drowned Captain and Kingclaw at tier 2 and 3 gear, while bow builds still kill every tier 3 boss under its band. That is weapon balance, for the combat thread.

## The workshop's pay

The workshop's 2,212 coin an hour (flatbread and oak planks, inputs counted at the shop's sell price) was checked again with Ironvale's materials in (audit choice 3). With inputs at what a shop charges for them, only one recipe whose every input can be bought makes a profit: the larch rod, 15 coin a craft, and its larch planks are 10 a day at Anvil Rest. Tier 4 gear makes up to 160 a craft over its inputs' sell price, but its ingots are not sold anywhere, so they must be mined and smelted first. Ironvale's materials do not open a faster workshop loop; nothing to change.

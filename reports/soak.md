# Whole-world soak (POW-M9-11)

Written by `node --expose-gc --import tsx tools/soak/index.ts`. Do not edit by hand.

12 laps of all eight regions and the Undercroft (Whisperwood by boat from Saltreach), 2 in-game hours of play in each. A save every in-game hour, loaded back and checked by the save validator.

**Validator:** no reason given on any save.
**Memory:** -0.9 MB from lap 2 to lap 12.
**Save size:** 19.4 KB gzipped after 7.62 hours of play, growing 0.2 KB an hour: about 61 KB at 200 hours, against a budget of 500 KB.

**The Chronicle's tally after it:** 1% (map 49 of 860, waystones 0 of 61, dungeons 0 of 138, bestiary 2 of 257, skills 0 of 36, crafting 8 of 1081, requests 0 of 240, people 0 of 132, paths 0 of 48, lore 0 of 152). The rest is out of the bot's reach by what it can do, and `reports/audit-100.md` shows that each of it can be had.

The bot plays in a small field in each region, so its map, its changes to the world and its journal stay small. A player who does everything saves more than this (`tests/sim/fullSave.test.ts` measures that save); the figure shows that nothing in the save grows on its own with time, region changes or the crowd.

| Lap | Ends in    | Play hours | Heap MB | Live entities | Save KB | Gzipped KB |
| --- | ---------- | ---------- | ------- | ------------- | ------- | ---------- |
| 1   | undercroft | 0.64       | 73.9    | 3             | 94.1    | 17.9       |
| 2   | undercroft | 1.29       | 74.5    | 4             | 95      | 18.1       |
| 3   | undercroft | 1.91       | 74.9    | 4             | 95.1    | 18.3       |
| 4   | undercroft | 2.55       | 75      | 5             | 95.9    | 18.7       |
| 5   | undercroft | 3.19       | 73.8    | 4             | 95.1    | 18.7       |
| 6   | undercroft | 3.84       | 73.6    | 4             | 95.3    | 18.8       |
| 7   | undercroft | 4.45       | 73.4    | 5             | 96      | 18.9       |
| 8   | undercroft | 5.08       | 73.5    | 4             | 95.2    | 18.9       |
| 9   | undercroft | 5.71       | 73.6    | 4             | 95.3    | 19         |
| 10  | undercroft | 6.34       | 73.7    | 4             | 95.2    | 19.1       |
| 11  | undercroft | 6.99       | 73.7    | 4             | 95.2    | 19.1       |
| 12  | undercroft | 7.62       | 73.6    | 4             | 95.2    | 19.4       |

# Four-region soak (POW-M8-10 part C)

Written by `node --expose-gc --import tsx tools/soak/index.ts`. Do not edit by hand.

20 laps of Dawnmeadow, Saltreach, Whisperwood (by boat from Saltreach) and Ironvale, 2 in-game hours of play in each. A save every in-game hour, loaded back and checked by the save validator.

**Validator:** no reason given on any save.
**Memory:** +0.6 MB from lap 2 to lap 20.
**Save size:** 12.8 KB gzipped after 5.63 hours of play, growing 0.1 KB an hour: about 31 KB at 200 hours, against a budget of 500 KB.

The bot plays in a small field in each region, so its map, its changes to the world and its journal stay small. A player who explores all four regions for 200 hours saves more than this; the figure shows that nothing in the save grows on its own with time, region changes or the crowd.

| Lap | Ends in  | Play hours | Heap MB | Live entities | Save KB | Gzipped KB |
| --- | -------- | ---------- | ------- | ------------- | ------- | ---------- |
| 1   | ironvale | 0.28       | 51.1    | 4             | 62.1    | 12.3       |
| 2   | ironvale | 0.55       | 51.3    | 4             | 62.3    | 12.5       |
| 3   | ironvale | 0.83       | 51.6    | 4             | 62.5    | 12.6       |
| 4   | ironvale | 1.1        | 51.5    | 4             | 62.5    | 12.6       |
| 5   | ironvale | 1.38       | 51.5    | 5             | 63.3    | 12.7       |
| 6   | ironvale | 1.65       | 51.7    | 4             | 62.5    | 12.6       |
| 7   | ironvale | 1.94       | 51.7    | 5             | 63.3    | 12.8       |
| 8   | ironvale | 2.22       | 51.6    | 4             | 62.5    | 12.6       |
| 9   | ironvale | 2.5        | 51.8    | 4             | 62.6    | 12.7       |
| 10  | ironvale | 2.79       | 51.8    | 4             | 62.7    | 12.7       |
| 11  | ironvale | 3.08       | 51.8    | 5             | 63.4    | 12.8       |
| 12  | ironvale | 3.37       | 51.8    | 4             | 62.7    | 12.7       |
| 13  | ironvale | 3.66       | 52      | 4             | 62.7    | 12.7       |
| 14  | ironvale | 3.93       | 51.8    | 4             | 62.7    | 12.8       |
| 15  | ironvale | 4.21       | 51.8    | 4             | 62.7    | 12.8       |
| 16  | ironvale | 4.49       | 52      | 4             | 62.7    | 12.7       |
| 17  | ironvale | 4.76       | 51.8    | 4             | 62.6    | 12.8       |
| 18  | ironvale | 5.05       | 51.8    | 4             | 62.7    | 12.8       |
| 19  | ironvale | 5.34       | 51.8    | 3             | 62      | 12.8       |
| 20  | ironvale | 5.63       | 51.9    | 4             | 62.7    | 12.8       |

# Soak of the Unwritten (POW-M11-10)

Written by `node --expose-gc --import tsx tools/soak/unwritten.ts`. Do not edit by hand.

30 in-game hours out there, from place to place in a widening sweep: 92 places, as far as 57 chunks from the Continent. A save every in-game hour, loaded back and checked by the save validator.

**Validator:** no reason given on any save.
**Memory:** +2.5 MB from hour 10 to hour 30.
**Save size:** 21 KB gzipped after 92 places. What grew from hour 10 on, before it is packed: journal 1.1 KB, ledger 1 KB, far 0.9 KB, fighter 0.9 KB, inventory 0.7 KB, ids 0.6 KB, ai 0.6 KB, combatant 0.5 KB, pools 0.5 KB. Only what is remembered of the land goes on growing: 6 bytes a place, so 6000 places (one every two minutes for 200 hours) would bring this save to 55 KB, against a budget of 500 KB.

| Hour | Chunks out | Heap MB | Live entities | Chunks held | Save KB | Gzipped KB | Tick ms |
| ---- | ---------- | ------- | ------------- | ----------- | ------- | ---------- | ------- |
| 1    | 3          | 120.1   | 124           | 61          | 121.6   | 16.2       | 0.324   |
| 5    | 17         | 119.6   | 111           | 74          | 121.8   | 18.8       | 0.205   |
| 10   | 27         | 120     | 119           | 75          | 126.1   | 19.4       | 0.214   |
| 15   | 43         | 121.2   | 126           | 82          | 129.3   | 20.3       | 0.199   |
| 20   | 57         | 122     | 137           | 73          | 141.2   | 20.8       | 0.282   |
| 25   | 57         | 121     | 124           | 72          | 140     | 20.7       | 0.218   |
| 30   | 57         | 122.5   | 117           | 69          | 141.2   | 21         | 0.202   |

# Fight simulator: tiers 7 and 8

Made by `npm run fight-sim -- --tier78` (POW-M9-10B). Do not edit by hand. 20 seeds per cell. Each build at the par rank of tiers 6, 7 and 8 in that tier's gear, against Frostspine's roster without its bosses. Nobody has a rank 75 technique yet at these ranks. Cells are the median time to kill in seconds, then fights lost over fights.

| Gear tier | Rank | Mean time to kill, s | Fights lost |
| --------- | ---- | -------------------- | ----------- |
| 6         | 50   | 8.4                  | 32 of 3200  |
| 7         | 60   | 6.5                  | 12 of 3200  |
| 8         | 70   | 5.1                  | 0 of 3200   |

Slower in tier 8 gear than in tier 6: none.

| Build                 | Creature                | Tier 6        | Tier 7      | Tier 8      |
| --------------------- | ----------------------- | ------------- | ----------- | ----------- |
| Blades (sword)        | Woolback (common)       | 5.7 (0/20)    | 4.7 (0/20)  | 3.5 (0/20)  |
| Blades (sword)        | Snow Hare (critter)     | 2.1 (0/20)    | 1.6 (0/20)  | 1.5 (0/20)  |
| Blades (sword)        | Snow Grouse (critter)   | 2.1 (0/20)    | 1.9 (0/20)  | 0.6 (0/20)  |
| Blades (sword)        | Rime Wolf (common)      | 4.6 (0/20)    | 4.0 (0/20)  | 3.3 (0/20)  |
| Blades (sword)        | Frost Fox (critter)     | 2.3 (0/20)    | 1.9 (0/20)  | 1.4 (0/20)  |
| Blades (sword)        | Pine Marten (critter)   | 2.1 (0/20)    | 1.6 (0/20)  | 1.5 (0/20)  |
| Blades (sword)        | Snow Ape (common)       | 7.1 (0/20)    | 5.6 (0/20)  | 4.3 (0/20)  |
| Blades (sword)        | Ice Moth (critter)      | 1.0 (0/20)    | 0.6 (0/20)  | 0.6 (0/20)  |
| Blades (sword)        | Glacier Crab (common)   | 4.8 (0/20)    | 4.0 (0/20)  | 2.6 (0/20)  |
| Blades (sword)        | Ice Sprite (common)     | 3.6 (0/20)    | 3.1 (0/20)  | 2.7 (0/20)  |
| Blades (sword)        | Rimehorn (common)       | 5.7 (0/20)    | 4.6 (0/20)  | 3.8 (0/20)  |
| Blades (sword)        | Frozen Pilgrim (common) | 5.5 (0/20)    | 4.8 (0/20)  | 3.3 (0/20)  |
| Blades (sword)        | Cairnling (critter)     | 2.3 (0/20)    | 1.8 (0/20)  | 1.8 (0/20)  |
| Blades (sword)        | Snow Leopard (common)   | 4.2 (0/20)    | 3.8 (0/20)  | 3.2 (0/20)  |
| Blades (sword)        | Rimeback (elite)        | 21.4 (0/20)   | 17.4 (0/20) | 12.6 (0/20) |
| Blades (sword)        | Skyling (elite)         | 21.8 (0/20)   | 16.9 (0/20) | 12.1 (0/20) |
| Blades (sword)        | Cold Candle (common)    | 3.3 (0/20)    | 3.3 (0/20)  | 2.7 (0/20)  |
| Blades (sword)        | Drop Icicle (critter)   | 1.6 (0/20)    | 1.0 (0/20)  | 1.0 (0/20)  |
| Blades (sword)        | Underwhite (miniboss)   | 66.9 (0/20)   | 52.2 (0/20) | 39.3 (0/20) |
| Blades (sword)        | Shard (critter)         | 2.2 (0/20)    | 1.7 (0/20)  | 1.5 (0/20)  |
| Polearms (spear)      | Woolback (common)       | 4.0 (0/20)    | 3.3 (0/20)  | 2.7 (0/20)  |
| Polearms (spear)      | Snow Hare (critter)     | 2.0 (0/20)    | 0.8 (0/20)  | 0.8 (0/20)  |
| Polearms (spear)      | Snow Grouse (critter)   | 2.3 (0/20)    | 0.8 (0/20)  | 0.8 (0/20)  |
| Polearms (spear)      | Rime Wolf (common)      | 4.5 (0/20)    | 3.3 (0/20)  | 2.1 (0/20)  |
| Polearms (spear)      | Frost Fox (critter)     | 2.1 (0/20)    | 0.8 (0/20)  | 0.8 (0/20)  |
| Polearms (spear)      | Pine Marten (critter)   | 2.1 (0/20)    | 0.8 (0/20)  | 0.8 (0/20)  |
| Polearms (spear)      | Snow Ape (common)       | 4.7 (0/20)    | 3.5 (0/20)  | 2.9 (0/20)  |
| Polearms (spear)      | Ice Moth (critter)      | 0.8 (0/20)    | 0.8 (0/20)  | 0.2 (0/20)  |
| Polearms (spear)      | Glacier Crab (common)   | 3.6 (0/20)    | 2.9 (0/20)  | 2.2 (0/20)  |
| Polearms (spear)      | Ice Sprite (common)     | 3.8 (0/20)    | 3.0 (0/20)  | 2.2 (0/20)  |
| Polearms (spear)      | Rimehorn (common)       | 4.1 (0/20)    | 3.3 (0/20)  | 2.7 (0/20)  |
| Polearms (spear)      | Frozen Pilgrim (common) | 4.0 (0/20)    | 3.4 (0/20)  | 2.0 (0/20)  |
| Polearms (spear)      | Cairnling (critter)     | 1.5 (0/20)    | 0.8 (0/20)  | 0.8 (0/20)  |
| Polearms (spear)      | Snow Leopard (common)   | 3.9 (0/20)    | 3.1 (0/20)  | 2.3 (0/20)  |
| Polearms (spear)      | Rimeback (elite)        | 20.1 (0/20)   | 16.4 (0/20) | 12.7 (0/20) |
| Polearms (spear)      | Skyling (elite)         | 19.8 (0/20)   | 16.7 (0/20) | 12.0 (0/20) |
| Polearms (spear)      | Cold Candle (common)    | 4.2 (0/20)    | 2.9 (0/20)  | 2.3 (0/20)  |
| Polearms (spear)      | Drop Icicle (critter)   | 2.2 (0/20)    | 1.4 (0/20)  | 1.4 (0/20)  |
| Polearms (spear)      | Underwhite (miniboss)   | 50.8 (0/20)   | 40.5 (0/20) | 31.1 (0/20) |
| Polearms (spear)      | Shard (critter)         | 1.5 (0/20)    | 0.8 (0/20)  | 0.8 (0/20)  |
| Heavy Arms (maul)     | Woolback (common)       | 7.5 (0/20)    | 6.6 (0/20)  | 5.5 (0/20)  |
| Heavy Arms (maul)     | Snow Hare (critter)     | 2.4 (0/20)    | 1.3 (0/20)  | 1.3 (0/20)  |
| Heavy Arms (maul)     | Snow Grouse (critter)   | 1.3 (0/20)    | 1.3 (0/20)  | 1.3 (0/20)  |
| Heavy Arms (maul)     | Rime Wolf (common)      | 5.9 (0/20)    | 4.9 (0/20)  | 4.0 (0/20)  |
| Heavy Arms (maul)     | Frost Fox (critter)     | 2.4 (0/20)    | 1.3 (0/20)  | 1.3 (0/20)  |
| Heavy Arms (maul)     | Pine Marten (critter)   | 2.4 (0/20)    | 1.3 (0/20)  | 1.3 (0/20)  |
| Heavy Arms (maul)     | Snow Ape (common)       | 7.2 (0/20)    | 5.2 (0/20)  | 5.1 (0/20)  |
| Heavy Arms (maul)     | Ice Moth (critter)      | 1.3 (0/20)    | 1.3 (0/20)  | 1.3 (0/20)  |
| Heavy Arms (maul)     | Glacier Crab (common)   | 6.6 (0/20)    | 4.9 (0/20)  | 4.0 (0/20)  |
| Heavy Arms (maul)     | Ice Sprite (common)     | 5.1 (0/20)    | 4.1 (0/20)  | 3.1 (0/20)  |
| Heavy Arms (maul)     | Rimehorn (common)       | 8.8 (0/20)    | 7.8 (0/20)  | 6.8 (0/20)  |
| Heavy Arms (maul)     | Frozen Pilgrim (common) | 7.6 (0/20)    | 5.1 (0/20)  | 4.2 (0/20)  |
| Heavy Arms (maul)     | Cairnling (critter)     | 3.0 (0/20)    | 2.9 (0/20)  | 1.9 (0/20)  |
| Heavy Arms (maul)     | Snow Leopard (common)   | 6.1 (0/20)    | 5.1 (0/20)  | 3.8 (0/20)  |
| Heavy Arms (maul)     | Rimeback (elite)        | 33.8 (3/20)   | 26.5 (1/20) | 22.1 (0/20) |
| Heavy Arms (maul)     | Skyling (elite)         | 34.2 (5/20)   | 26.7 (2/20) | 20.7 (0/20) |
| Heavy Arms (maul)     | Cold Candle (common)    | 5.1 (0/20)    | 4.1 (0/20)  | 3.1 (0/20)  |
| Heavy Arms (maul)     | Drop Icicle (critter)   | 3.6 (0/20)    | 3.0 (0/20)  | 3.0 (0/20)  |
| Heavy Arms (maul)     | Underwhite (miniboss)   | 102.1 (14/20) | 80.3 (6/20) | 66.3 (0/20) |
| Heavy Arms (maul)     | Shard (critter)         | 2.9 (0/20)    | 2.8 (0/20)  | 1.8 (0/20)  |
| Archery (bow)         | Woolback (common)       | 4.7 (0/20)    | 4.1 (0/20)  | 3.4 (0/20)  |
| Archery (bow)         | Snow Hare (critter)     | 2.0 (0/20)    | 1.6 (0/20)  | 1.5 (0/20)  |
| Archery (bow)         | Snow Grouse (critter)   | 2.7 (0/20)    | 2.1 (0/20)  | 2.1 (0/20)  |
| Archery (bow)         | Rime Wolf (common)      | 4.3 (0/20)    | 2.7 (0/20)  | 2.7 (0/20)  |
| Archery (bow)         | Frost Fox (critter)     | 2.0 (0/20)    | 2.0 (0/20)  | 1.5 (0/20)  |
| Archery (bow)         | Pine Marten (critter)   | 1.9 (0/20)    | 1.5 (0/20)  | 1.3 (0/20)  |
| Archery (bow)         | Snow Ape (common)       | 4.6 (0/20)    | 3.8 (0/20)  | 3.3 (0/20)  |
| Archery (bow)         | Ice Moth (critter)      | 2.3 (0/20)    | 2.3 (0/20)  | 0.9 (0/20)  |
| Archery (bow)         | Glacier Crab (common)   | 3.6 (0/20)    | 2.9 (0/20)  | 2.3 (0/20)  |
| Archery (bow)         | Ice Sprite (common)     | 3.7 (0/20)    | 3.1 (0/20)  | 2.5 (0/20)  |
| Archery (bow)         | Rimehorn (common)       | 4.7 (0/20)    | 4.1 (0/20)  | 3.4 (0/20)  |
| Archery (bow)         | Frozen Pilgrim (common) | 3.8 (0/20)    | 3.3 (0/20)  | 2.8 (0/20)  |
| Archery (bow)         | Cairnling (critter)     | 2.3 (0/20)    | 1.6 (0/20)  | 1.6 (0/20)  |
| Archery (bow)         | Snow Leopard (common)   | 3.9 (0/20)    | 3.4 (0/20)  | 2.3 (0/20)  |
| Archery (bow)         | Rimeback (elite)        | 16.9 (0/20)   | 12.9 (0/20) | 9.7 (0/20)  |
| Archery (bow)         | Skyling (elite)         | 31.5 (0/20)   | 24.4 (0/20) | 18.1 (0/20) |
| Archery (bow)         | Cold Candle (common)    | 3.5 (0/20)    | 2.9 (0/20)  | 2.3 (0/20)  |
| Archery (bow)         | Drop Icicle (critter)   | 2.1 (0/20)    | 2.0 (0/20)  | 1.0 (0/20)  |
| Archery (bow)         | Underwhite (miniboss)   | 63.0 (0/20)   | 47.3 (0/20) | 35.9 (0/20) |
| Archery (bow)         | Shard (critter)         | 2.1 (0/20)    | 1.6 (0/20)  | 1.3 (0/20)  |
| Unarmed (cloth wraps) | Woolback (common)       | 5.4 (0/20)    | 4.0 (0/20)  | 2.5 (0/20)  |
| Unarmed (cloth wraps) | Snow Hare (critter)     | 1.5 (0/20)    | 1.5 (0/20)  | 0.5 (0/20)  |
| Unarmed (cloth wraps) | Snow Grouse (critter)   | 1.8 (0/20)    | 1.8 (0/20)  | 0.5 (0/20)  |
| Unarmed (cloth wraps) | Rime Wolf (common)      | 4.1 (0/20)    | 3.4 (0/20)  | 2.3 (0/20)  |
| Unarmed (cloth wraps) | Frost Fox (critter)     | 1.9 (0/20)    | 1.5 (0/20)  | 0.5 (0/20)  |
| Unarmed (cloth wraps) | Pine Marten (critter)   | 1.5 (0/20)    | 1.5 (0/20)  | 0.5 (0/20)  |
| Unarmed (cloth wraps) | Snow Ape (common)       | 5.8 (0/20)    | 4.2 (0/20)  | 3.1 (0/20)  |
| Unarmed (cloth wraps) | Ice Moth (critter)      | 1.8 (0/20)    | 0.5 (0/20)  | 0.5 (0/20)  |
| Unarmed (cloth wraps) | Glacier Crab (common)   | 4.0 (0/20)    | 2.7 (0/20)  | 2.1 (0/20)  |
| Unarmed (cloth wraps) | Ice Sprite (common)     | 3.5 (0/20)    | 2.7 (0/20)  | 2.3 (0/20)  |
| Unarmed (cloth wraps) | Rimehorn (common)       | 5.8 (0/20)    | 4.3 (0/20)  | 2.8 (0/20)  |
| Unarmed (cloth wraps) | Frozen Pilgrim (common) | 4.6 (0/20)    | 2.8 (0/20)  | 2.5 (0/20)  |
| Unarmed (cloth wraps) | Cairnling (critter)     | 1.8 (0/20)    | 1.7 (0/20)  | 0.5 (0/20)  |
| Unarmed (cloth wraps) | Snow Leopard (common)   | 4.6 (0/20)    | 3.3 (0/20)  | 2.8 (0/20)  |
| Unarmed (cloth wraps) | Rimeback (elite)        | 22.2 (0/20)   | 16.2 (0/20) | 14.7 (0/20) |
| Unarmed (cloth wraps) | Skyling (elite)         | 20.8 (0/20)   | 16.0 (0/20) | 14.5 (0/20) |
| Unarmed (cloth wraps) | Cold Candle (common)    | 3.3 (0/20)    | 2.4 (0/20)  | 2.1 (0/20)  |
| Unarmed (cloth wraps) | Drop Icicle (critter)   | 2.4 (0/20)    | 0.9 (0/20)  | 0.9 (0/20)  |
| Unarmed (cloth wraps) | Underwhite (miniboss)   | 58.7 (0/20)   | 43.2 (0/20) | 37.4 (0/20) |
| Unarmed (cloth wraps) | Shard (critter)         | 1.5 (0/20)    | 1.5 (0/20)  | 0.5 (0/20)  |
| Ember (fire)          | Woolback (common)       | 4.4 (0/20)    | 3.6 (0/20)  | 3.0 (0/20)  |
| Ember (fire)          | Snow Hare (critter)     | 2.1 (0/20)    | 1.5 (0/20)  | 1.5 (0/20)  |
| Ember (fire)          | Snow Grouse (critter)   | 2.4 (0/20)    | 2.3 (0/20)  | 2.3 (0/20)  |
| Ember (fire)          | Rime Wolf (common)      | 3.4 (0/20)    | 2.7 (0/20)  | 2.4 (0/20)  |
| Ember (fire)          | Frost Fox (critter)     | 2.1 (0/20)    | 1.7 (0/20)  | 1.5 (0/20)  |
| Ember (fire)          | Pine Marten (critter)   | 2.1 (0/20)    | 1.5 (0/20)  | 1.5 (0/20)  |
| Ember (fire)          | Snow Ape (common)       | 3.8 (0/20)    | 3.4 (0/20)  | 2.8 (0/20)  |
| Ember (fire)          | Ice Moth (critter)      | 2.2 (0/20)    | 2.2 (0/20)  | 2.1 (0/20)  |
| Ember (fire)          | Glacier Crab (common)   | 3.3 (0/20)    | 2.7 (0/20)  | 2.2 (0/20)  |
| Ember (fire)          | Ice Sprite (common)     | 3.5 (0/20)    | 3.0 (0/20)  | 2.4 (0/20)  |
| Ember (fire)          | Rimehorn (common)       | 4.4 (0/20)    | 3.7 (0/20)  | 3.2 (0/20)  |
| Ember (fire)          | Frozen Pilgrim (common) | 4.0 (0/20)    | 2.8 (0/20)  | 2.5 (0/20)  |
| Ember (fire)          | Cairnling (critter)     | 2.3 (0/20)    | 1.6 (0/20)  | 1.6 (0/20)  |
| Ember (fire)          | Snow Leopard (common)   | 4.1 (0/20)    | 3.2 (0/20)  | 2.1 (0/20)  |
| Ember (fire)          | Rimeback (elite)        | 17.4 (0/20)   | 13.8 (0/20) | 11.4 (0/20) |
| Ember (fire)          | Skyling (elite)         | 24.9 (1/20)   | 18.0 (1/20) | 13.3 (0/20) |
| Ember (fire)          | Cold Candle (common)    | 3.2 (0/20)    | 2.7 (0/20)  | 2.4 (0/20)  |
| Ember (fire)          | Drop Icicle (critter)   | 3.7 (0/20)    | 3.7 (0/20)  | 1.7 (0/20)  |
| Ember (fire)          | Underwhite (miniboss)   | 51.8 (2/20)   | 39.7 (0/20) | 29.6 (0/20) |
| Ember (fire)          | Shard (critter)         | 2.3 (0/20)    | 1.7 (0/20)  | 1.7 (0/20)  |
| Tide (water)          | Woolback (common)       | 4.9 (0/20)    | 4.1 (0/20)  | 3.6 (0/20)  |
| Tide (water)          | Snow Hare (critter)     | 2.1 (0/20)    | 1.7 (0/20)  | 1.7 (0/20)  |
| Tide (water)          | Snow Grouse (critter)   | 2.1 (0/20)    | 1.8 (0/20)  | 1.8 (0/20)  |
| Tide (water)          | Rime Wolf (common)      | 4.4 (0/20)    | 3.0 (0/20)  | 2.3 (0/20)  |
| Tide (water)          | Frost Fox (critter)     | 2.2 (0/20)    | 2.1 (0/20)  | 1.8 (0/20)  |
| Tide (water)          | Pine Marten (critter)   | 2.1 (0/20)    | 1.7 (0/20)  | 1.7 (0/20)  |
| Tide (water)          | Snow Ape (common)       | 5.1 (0/20)    | 4.0 (0/20)  | 2.9 (0/20)  |
| Tide (water)          | Ice Moth (critter)      | 1.7 (0/20)    | 1.7 (0/20)  | 1.3 (0/20)  |
| Tide (water)          | Glacier Crab (common)   | 4.0 (0/20)    | 3.3 (0/20)  | 2.5 (0/20)  |
| Tide (water)          | Ice Sprite (common)     | 4.9 (0/20)    | 3.7 (0/20)  | 2.4 (0/20)  |
| Tide (water)          | Rimehorn (common)       | 5.3 (0/20)    | 4.1 (0/20)  | 3.6 (0/20)  |
| Tide (water)          | Frozen Pilgrim (common) | 4.8 (0/20)    | 4.0 (0/20)  | 3.1 (0/20)  |
| Tide (water)          | Cairnling (critter)     | 2.3 (0/20)    | 2.1 (0/20)  | 1.8 (0/20)  |
| Tide (water)          | Snow Leopard (common)   | 4.2 (1/20)    | 3.7 (0/20)  | 2.3 (0/20)  |
| Tide (water)          | Rimeback (elite)        | 22.6 (0/20)   | 17.2 (0/20) | 12.0 (0/20) |
| Tide (water)          | Skyling (elite)         | 23.9 (0/20)   | 19.9 (0/20) | 13.5 (0/20) |
| Tide (water)          | Cold Candle (common)    | 3.9 (0/20)    | 2.9 (0/20)  | 2.3 (0/20)  |
| Tide (water)          | Drop Icicle (critter)   | 3.7 (0/20)    | 2.2 (0/20)  | 2.0 (0/20)  |
| Tide (water)          | Underwhite (miniboss)   | 66.5 (0/20)   | 48.4 (0/20) | 36.7 (0/20) |
| Tide (water)          | Shard (critter)         | 2.2 (0/20)    | 1.8 (0/20)  | 1.8 (0/20)  |
| Stone (earth)         | Woolback (common)       | 4.8 (0/20)    | 3.8 (0/20)  | 3.2 (0/20)  |
| Stone (earth)         | Snow Hare (critter)     | 0.9 (0/20)    | 0.9 (0/20)  | 0.4 (0/20)  |
| Stone (earth)         | Snow Grouse (critter)   | 0.9 (0/20)    | 0.9 (0/20)  | 0.4 (0/20)  |
| Stone (earth)         | Rime Wolf (common)      | 3.9 (0/20)    | 3.4 (0/20)  | 3.2 (0/20)  |
| Stone (earth)         | Frost Fox (critter)     | 0.9 (0/20)    | 0.9 (0/20)  | 0.9 (0/20)  |
| Stone (earth)         | Pine Marten (critter)   | 0.9 (0/20)    | 0.9 (0/20)  | 0.4 (0/20)  |
| Stone (earth)         | Snow Ape (common)       | 4.2 (0/20)    | 3.7 (0/20)  | 3.1 (0/20)  |
| Stone (earth)         | Ice Moth (critter)      | 0.9 (0/20)    | 0.4 (0/20)  | 0.4 (0/20)  |
| Stone (earth)         | Glacier Crab (common)   | 4.2 (0/20)    | 2.8 (0/20)  | 2.2 (0/20)  |
| Stone (earth)         | Ice Sprite (common)     | 3.2 (0/20)    | 2.8 (0/20)  | 2.3 (0/20)  |
| Stone (earth)         | Rimehorn (common)       | 5.0 (1/20)    | 3.8 (0/20)  | 3.3 (0/20)  |
| Stone (earth)         | Frozen Pilgrim (common) | 4.7 (0/20)    | 3.4 (0/20)  | 2.5 (0/20)  |
| Stone (earth)         | Cairnling (critter)     | 2.2 (0/20)    | 1.6 (0/20)  | 1.6 (0/20)  |
| Stone (earth)         | Snow Leopard (common)   | 3.8 (0/20)    | 3.4 (0/20)  | 2.8 (0/20)  |
| Stone (earth)         | Rimeback (elite)        | 17.6 (2/20)   | 14.0 (0/20) | 10.0 (0/20) |
| Stone (earth)         | Skyling (elite)         | 17.6 (2/20)   | 13.7 (2/20) | 9.7 (0/20)  |
| Stone (earth)         | Cold Candle (common)    | 3.0 (0/20)    | 2.8 (0/20)  | 2.2 (0/20)  |
| Stone (earth)         | Drop Icicle (critter)   | 0.9 (0/20)    | 0.9 (0/20)  | 0.9 (0/20)  |
| Stone (earth)         | Underwhite (miniboss)   | 54.0 (1/20)   | 41.3 (0/20) | 30.9 (0/20) |
| Stone (earth)         | Shard (critter)         | 0.9 (0/20)    | 0.9 (0/20)  | 0.4 (0/20)  |

## The Glass Desert at tier 7 par (POW-M9-06)

The Glass Desert's roster met alone by every build at rank 60 in tier 7 gear, the region's par, in the shade the whole time.

**At tier 7 par:** 122 of 144 cells inside the target band (0.75 s of give). The avatar fell in 65 of 2880 fights.

| Build                 | Creature                | Target s | Tier 7        | Band |
| --------------------- | ----------------------- | -------- | ------------- | ---- |
| Blades (sword)        | Sand Skink (critter)    | 1 to 4   | 1.7 (0/20)    | ok   |
| Blades (sword)        | Dune Hopper (critter)   | 1 to 4   | 1.9 (0/20)    | ok   |
| Blades (sword)        | Antlion (common)        | 4 to 8   | 5.4 (0/20)    | ok   |
| Blades (sword)        | Moon Jackal (common)    | 4 to 8   | 4.5 (0/20)    | ok   |
| Blades (sword)        | Fennec (critter)        | 1 to 4   | 2.1 (0/20)    | ok   |
| Blades (sword)        | Saltback Camel (common) | 4 to 8   | 5.7 (0/20)    | ok   |
| Blades (sword)        | Salt Golem (common)     | 4 to 8   | 5.3 (0/20)    | ok   |
| Blades (sword)        | Cinder Vulture (common) | 4 to 8   | 3.4 (0/20)    | ok   |
| Blades (sword)        | Horned Viper (common)   | 4 to 8   | 3.6 (0/20)    | ok   |
| Blades (sword)        | Sunray Lizard (common)  | 4 to 8   | 4.6 (0/20)    | ok   |
| Blades (sword)        | Glass Scorpion (common) | 4 to 8   | 6.6 (0/20)    | ok   |
| Blades (sword)        | Mirrorfly (critter)     | 1 to 4   | 1.0 (0/20)    | ok   |
| Blades (sword)        | Dust Clerk (common)     | 4 to 8   | 5.2 (0/20)    | ok   |
| Blades (sword)        | Jar Lurker (common)     | 4 to 8   | 6.6 (0/20)    | ok   |
| Blades (sword)        | Stone Herald (elite)    | 20 to 40 | 21.5 (2/20)   | ok   |
| Blades (sword)        | Glass Sentry (common)   | 4 to 8   | 3.8 (0/20)    | ok   |
| Blades (sword)        | Ink Blot (common)       | 4 to 8   | 3.2 (0/20)    | out  |
| Blades (sword)        | Manyfold (miniboss)     | 60 to 90 | 73.1 (2/20)   | ok   |
| Polearms (spear)      | Sand Skink (critter)    | 1 to 4   | 2.0 (0/20)    | ok   |
| Polearms (spear)      | Dune Hopper (critter)   | 1 to 4   | 2.0 (0/20)    | ok   |
| Polearms (spear)      | Antlion (common)        | 4 to 8   | 4.1 (0/20)    | ok   |
| Polearms (spear)      | Moon Jackal (common)    | 4 to 8   | 4.1 (0/20)    | ok   |
| Polearms (spear)      | Fennec (critter)        | 1 to 4   | 2.0 (0/20)    | ok   |
| Polearms (spear)      | Saltback Camel (common) | 4 to 8   | 4.8 (0/20)    | ok   |
| Polearms (spear)      | Salt Golem (common)     | 4 to 8   | 5.0 (0/20)    | ok   |
| Polearms (spear)      | Cinder Vulture (common) | 4 to 8   | 3.7 (0/20)    | ok   |
| Polearms (spear)      | Horned Viper (common)   | 4 to 8   | 3.5 (0/20)    | ok   |
| Polearms (spear)      | Sunray Lizard (common)  | 4 to 8   | 3.6 (0/20)    | ok   |
| Polearms (spear)      | Glass Scorpion (common) | 4 to 8   | 4.6 (0/20)    | ok   |
| Polearms (spear)      | Mirrorfly (critter)     | 1 to 4   | 0.8 (0/20)    | ok   |
| Polearms (spear)      | Dust Clerk (common)     | 4 to 8   | 4.8 (0/20)    | ok   |
| Polearms (spear)      | Jar Lurker (common)     | 4 to 8   | 4.6 (0/20)    | ok   |
| Polearms (spear)      | Stone Herald (elite)    | 20 to 40 | 21.3 (2/20)   | ok   |
| Polearms (spear)      | Glass Sentry (common)   | 4 to 8   | 3.4 (0/20)    | ok   |
| Polearms (spear)      | Ink Blot (common)       | 4 to 8   | 3.5 (0/20)    | ok   |
| Polearms (spear)      | Manyfold (miniboss)     | 60 to 90 | 61.7 (0/20)   | ok   |
| Heavy Arms (maul)     | Sand Skink (critter)    | 1 to 4   | 2.4 (0/20)    | ok   |
| Heavy Arms (maul)     | Dune Hopper (critter)   | 1 to 4   | 2.4 (0/20)    | ok   |
| Heavy Arms (maul)     | Antlion (common)        | 4 to 8   | 7.0 (0/20)    | ok   |
| Heavy Arms (maul)     | Moon Jackal (common)    | 4 to 8   | 6.0 (0/20)    | ok   |
| Heavy Arms (maul)     | Fennec (critter)        | 1 to 4   | 2.4 (0/20)    | ok   |
| Heavy Arms (maul)     | Saltback Camel (common) | 4 to 8   | 9.2 (0/20)    | out  |
| Heavy Arms (maul)     | Salt Golem (common)     | 4 to 8   | 7.7 (0/20)    | ok   |
| Heavy Arms (maul)     | Cinder Vulture (common) | 4 to 8   | 5.1 (0/20)    | ok   |
| Heavy Arms (maul)     | Horned Viper (common)   | 4 to 8   | 5.0 (0/20)    | ok   |
| Heavy Arms (maul)     | Sunray Lizard (common)  | 4 to 8   | 5.0 (0/20)    | ok   |
| Heavy Arms (maul)     | Glass Scorpion (common) | 4 to 8   | 8.3 (0/20)    | ok   |
| Heavy Arms (maul)     | Mirrorfly (critter)     | 1 to 4   | 1.3 (0/20)    | ok   |
| Heavy Arms (maul)     | Dust Clerk (common)     | 4 to 8   | 7.1 (0/20)    | ok   |
| Heavy Arms (maul)     | Jar Lurker (common)     | 4 to 8   | 7.2 (0/20)    | ok   |
| Heavy Arms (maul)     | Stone Herald (elite)    | 20 to 40 | 37.7 (14/20)  | ok   |
| Heavy Arms (maul)     | Glass Sentry (common)   | 4 to 8   | 6.0 (0/20)    | ok   |
| Heavy Arms (maul)     | Ink Blot (common)       | 4 to 8   | 4.9 (0/20)    | ok   |
| Heavy Arms (maul)     | Manyfold (miniboss)     | 60 to 90 | 118.2 (14/20) | out  |
| Archery (bow)         | Sand Skink (critter)    | 1 to 4   | 2.0 (0/20)    | ok   |
| Archery (bow)         | Dune Hopper (critter)   | 1 to 4   | 2.0 (0/20)    | ok   |
| Archery (bow)         | Antlion (common)        | 4 to 8   | 5.6 (0/20)    | ok   |
| Archery (bow)         | Moon Jackal (common)    | 4 to 8   | 4.0 (0/20)    | ok   |
| Archery (bow)         | Fennec (critter)        | 1 to 4   | 2.0 (0/20)    | ok   |
| Archery (bow)         | Saltback Camel (common) | 4 to 8   | 4.7 (0/20)    | ok   |
| Archery (bow)         | Salt Golem (common)     | 4 to 8   | 3.7 (0/20)    | ok   |
| Archery (bow)         | Cinder Vulture (common) | 4 to 8   | 4.6 (0/20)    | ok   |
| Archery (bow)         | Horned Viper (common)   | 4 to 8   | 3.4 (0/20)    | ok   |
| Archery (bow)         | Sunray Lizard (common)  | 4 to 8   | 4.0 (0/20)    | ok   |
| Archery (bow)         | Glass Scorpion (common) | 4 to 8   | 3.5 (0/20)    | ok   |
| Archery (bow)         | Mirrorfly (critter)     | 1 to 4   | 2.3 (0/20)    | ok   |
| Archery (bow)         | Dust Clerk (common)     | 4 to 8   | 3.7 (0/20)    | ok   |
| Archery (bow)         | Jar Lurker (common)     | 4 to 8   | 3.5 (0/20)    | ok   |
| Archery (bow)         | Stone Herald (elite)    | 20 to 40 | 17.5 (0/20)   | out  |
| Archery (bow)         | Glass Sentry (common)   | 4 to 8   | 3.4 (0/20)    | ok   |
| Archery (bow)         | Ink Blot (common)       | 4 to 8   | 2.9 (0/20)    | out  |
| Archery (bow)         | Manyfold (miniboss)     | 60 to 90 | 54.9 (0/20)   | out  |
| Unarmed (cloth wraps) | Sand Skink (critter)    | 1 to 4   | 1.5 (0/20)    | ok   |
| Unarmed (cloth wraps) | Dune Hopper (critter)   | 1 to 4   | 1.5 (0/20)    | ok   |
| Unarmed (cloth wraps) | Antlion (common)        | 4 to 8   | 2.9 (0/20)    | out  |
| Unarmed (cloth wraps) | Moon Jackal (common)    | 4 to 8   | 3.8 (0/20)    | ok   |
| Unarmed (cloth wraps) | Fennec (critter)        | 1 to 4   | 1.5 (0/20)    | ok   |
| Unarmed (cloth wraps) | Saltback Camel (common) | 4 to 8   | 6.0 (0/20)    | ok   |
| Unarmed (cloth wraps) | Salt Golem (common)     | 4 to 8   | 4.4 (0/20)    | ok   |
| Unarmed (cloth wraps) | Cinder Vulture (common) | 4 to 8   | 5.7 (0/20)    | ok   |
| Unarmed (cloth wraps) | Horned Viper (common)   | 4 to 8   | 3.3 (0/20)    | ok   |
| Unarmed (cloth wraps) | Sunray Lizard (common)  | 4 to 8   | 4.4 (0/20)    | ok   |
| Unarmed (cloth wraps) | Glass Scorpion (common) | 4 to 8   | 5.0 (0/20)    | ok   |
| Unarmed (cloth wraps) | Mirrorfly (critter)     | 1 to 4   | 1.8 (0/20)    | ok   |
| Unarmed (cloth wraps) | Dust Clerk (common)     | 4 to 8   | 4.5 (0/20)    | ok   |
| Unarmed (cloth wraps) | Jar Lurker (common)     | 4 to 8   | 5.1 (0/20)    | ok   |
| Unarmed (cloth wraps) | Stone Herald (elite)    | 20 to 40 | 19.1 (1/20)   | out  |
| Unarmed (cloth wraps) | Glass Sentry (common)   | 4 to 8   | 3.2 (0/20)    | out  |
| Unarmed (cloth wraps) | Ink Blot (common)       | 4 to 8   | 2.9 (0/20)    | out  |
| Unarmed (cloth wraps) | Manyfold (miniboss)     | 60 to 90 | 62.8 (0/20)   | ok   |
| Ember (fire)          | Sand Skink (critter)    | 1 to 4   | 2.1 (0/20)    | ok   |
| Ember (fire)          | Dune Hopper (critter)   | 1 to 4   | 2.1 (0/20)    | ok   |
| Ember (fire)          | Antlion (common)        | 4 to 8   | 6.7 (0/20)    | ok   |
| Ember (fire)          | Moon Jackal (common)    | 4 to 8   | 3.2 (0/20)    | out  |
| Ember (fire)          | Fennec (critter)        | 1 to 4   | 2.1 (0/20)    | ok   |
| Ember (fire)          | Saltback Camel (common) | 4 to 8   | 4.4 (0/20)    | ok   |
| Ember (fire)          | Salt Golem (common)     | 4 to 8   | 4.0 (0/20)    | ok   |
| Ember (fire)          | Cinder Vulture (common) | 4 to 8   | 3.9 (0/20)    | ok   |
| Ember (fire)          | Horned Viper (common)   | 4 to 8   | 3.1 (0/20)    | out  |
| Ember (fire)          | Sunray Lizard (common)  | 4 to 8   | 3.9 (0/20)    | ok   |
| Ember (fire)          | Glass Scorpion (common) | 4 to 8   | 3.9 (2/20)    | ok   |
| Ember (fire)          | Mirrorfly (critter)     | 1 to 4   | 2.2 (0/20)    | ok   |
| Ember (fire)          | Dust Clerk (common)     | 4 to 8   | 3.3 (0/20)    | ok   |
| Ember (fire)          | Jar Lurker (common)     | 4 to 8   | 3.3 (0/20)    | ok   |
| Ember (fire)          | Stone Herald (elite)    | 20 to 40 | 16.6 (3/20)   | out  |
| Ember (fire)          | Glass Sentry (common)   | 4 to 8   | 3.0 (0/20)    | out  |
| Ember (fire)          | Ink Blot (common)       | 4 to 8   | 2.6 (0/20)    | out  |
| Ember (fire)          | Manyfold (miniboss)     | 60 to 90 | 52.9 (3/20)   | out  |
| Tide (water)          | Sand Skink (critter)    | 1 to 4   | 2.1 (0/20)    | ok   |
| Tide (water)          | Dune Hopper (critter)   | 1 to 4   | 2.1 (0/20)    | ok   |
| Tide (water)          | Antlion (common)        | 4 to 8   | 5.0 (0/20)    | ok   |
| Tide (water)          | Moon Jackal (common)    | 4 to 8   | 4.1 (0/20)    | ok   |
| Tide (water)          | Fennec (critter)        | 1 to 4   | 2.1 (0/20)    | ok   |
| Tide (water)          | Saltback Camel (common) | 4 to 8   | 5.1 (0/20)    | ok   |
| Tide (water)          | Salt Golem (common)     | 4 to 8   | 4.3 (0/20)    | ok   |
| Tide (water)          | Cinder Vulture (common) | 4 to 8   | 4.0 (0/20)    | ok   |
| Tide (water)          | Horned Viper (common)   | 4 to 8   | 3.2 (0/20)    | out  |
| Tide (water)          | Sunray Lizard (common)  | 4 to 8   | 4.3 (0/20)    | ok   |
| Tide (water)          | Glass Scorpion (common) | 4 to 8   | 4.2 (0/20)    | ok   |
| Tide (water)          | Mirrorfly (critter)     | 1 to 4   | 1.7 (0/20)    | ok   |
| Tide (water)          | Dust Clerk (common)     | 4 to 8   | 4.7 (1/20)    | ok   |
| Tide (water)          | Jar Lurker (common)     | 4 to 8   | 4.6 (0/20)    | ok   |
| Tide (water)          | Stone Herald (elite)    | 20 to 40 | 23.3 (7/20)   | ok   |
| Tide (water)          | Glass Sentry (common)   | 4 to 8   | 4.0 (0/20)    | ok   |
| Tide (water)          | Ink Blot (common)       | 4 to 8   | 3.3 (0/20)    | ok   |
| Tide (water)          | Manyfold (miniboss)     | 60 to 90 | 62.3 (1/20)   | ok   |
| Stone (earth)         | Sand Skink (critter)    | 1 to 4   | 0.9 (0/20)    | ok   |
| Stone (earth)         | Dune Hopper (critter)   | 1 to 4   | 0.9 (0/20)    | ok   |
| Stone (earth)         | Antlion (common)        | 4 to 8   | 4.1 (0/20)    | ok   |
| Stone (earth)         | Moon Jackal (common)    | 4 to 8   | 3.8 (0/20)    | ok   |
| Stone (earth)         | Fennec (critter)        | 1 to 4   | 0.9 (0/20)    | ok   |
| Stone (earth)         | Saltback Camel (common) | 4 to 8   | 4.8 (0/20)    | ok   |
| Stone (earth)         | Salt Golem (common)     | 4 to 8   | 4.7 (0/20)    | ok   |
| Stone (earth)         | Cinder Vulture (common) | 4 to 8   | 3.1 (0/20)    | out  |
| Stone (earth)         | Horned Viper (common)   | 4 to 8   | 2.5 (0/20)    | out  |
| Stone (earth)         | Sunray Lizard (common)  | 4 to 8   | 3.7 (0/20)    | ok   |
| Stone (earth)         | Glass Scorpion (common) | 4 to 8   | 5.3 (1/20)    | ok   |
| Stone (earth)         | Mirrorfly (critter)     | 1 to 4   | 0.9 (0/20)    | ok   |
| Stone (earth)         | Dust Clerk (common)     | 4 to 8   | 4.7 (0/20)    | ok   |
| Stone (earth)         | Jar Lurker (common)     | 4 to 8   | 4.2 (1/20)    | ok   |
| Stone (earth)         | Stone Herald (elite)    | 20 to 40 | 18.7 (7/20)   | out  |
| Stone (earth)         | Glass Sentry (common)   | 4 to 8   | 2.7 (0/20)    | out  |
| Stone (earth)         | Ink Blot (common)       | 4 to 8   | 3.0 (0/20)    | out  |
| Stone (earth)         | Manyfold (miniboss)     | 60 to 90 | 59.8 (4/20)   | ok   |

## The Glass Desert's dungeon bosses at tier 7 par (POW-M9-07 part A)

Each boss with its phases, against a build that trades blows and uses none of what the room offers: nobody turns the Lens's beam back, no board of the Recorder's comes down, no sand falls on the Grinder, and the Noon Lion is left to mend in the light. Median seconds, then fights lost over fights. Shown, not checked.

| Boss          | Blades (sword) | Polearms (spear) | Heavy Arms (maul) | Archery (bow) | Unarmed (cloth wraps) | Ember (fire)  | Tide (water) | Stone (earth) |
| ------------- | -------------- | ---------------- | ----------------- | ------------- | --------------------- | ------------- | ------------ | ------------- |
| the Lens      | 69.7 (0/20)    | 64.6 (0/20)      | 117.6 (10/20)     | 56.1 (0/20)   | 56.1 (0/20)           | 63.0 (10/20)  | 74.5 (8/20)  | 59.5 (9/20)   |
| the Recorder  | 56.6 (1/20)    | 53.1 (0/20)      | 83.6 (12/20)      | 52.2 (0/20)   | 52.1 (0/20)           | 52.4 (2/20)   | 59.6 (3/20)  | 50.7 (2/20)   |
| the Grinder   | 69.4 (0/20)    | 64.0 (0/20)      | 117.4 (16/20)     | 53.1 (0/20)   | 56.1 (0/20)           | 60.4 (15/20)  | 72.2 (12/20) | 59.4 (7/20)   |
| the Noon Lion | 134.1 (0/20)   | 119.3 (0/20)     | never (8/20)      | 96.7 (0/20)   | 104.0 (0/20)          | 127.5 (12/20) | 148.0 (7/20) | 110.0 (3/20)  |

## The Crown at tier 8 par (POW-M9-08)

The Crown's roster met alone by every build at rank 70 in tier 8 gear, the region's par. Nobody rides a stone.

**At tier 8 par:** 116 of 128 cells inside the target band (0.75 s of give). The avatar fell in 38 of 2560 fights.

| Build                 | Creature                | Target s | Tier 8       | Band |
| --------------------- | ----------------------- | -------- | ------------ | ---- |
| Blades (sword)        | Footman (common)        | 4 to 8   | 5.7 (0/20)   | ok   |
| Blades (sword)        | Gilt Pheasant (critter) | 1 to 4   | 1.9 (0/20)   | ok   |
| Blades (sword)        | Gargoyle (common)       | 4 to 8   | 5.3 (0/20)   | ok   |
| Blades (sword)        | Topiary Stag (common)   | 4 to 8   | 4.6 (0/20)   | ok   |
| Blades (sword)        | Cloudling (critter)     | 1 to 4   | 1.0 (0/20)   | ok   |
| Blades (sword)        | Bark Drake (common)     | 4 to 8   | 5.1 (0/20)   | ok   |
| Blades (sword)        | Thunder Elk (common)    | 4 to 8   | 5.8 (0/20)   | ok   |
| Blades (sword)        | Lantern Owl (critter)   | 1 to 4   | 2.6 (0/20)   | ok   |
| Blades (sword)        | Skimmer (critter)       | 1 to 4   | 2.6 (0/20)   | ok   |
| Blades (sword)        | Rift Hawk (common)      | 4 to 8   | 3.9 (0/20)   | ok   |
| Blades (sword)        | Grapnel (common)        | 4 to 8   | 6.8 (0/20)   | ok   |
| Blades (sword)        | Storm Drake (common)    | 4 to 8   | 5.0 (0/20)   | ok   |
| Blades (sword)        | Spark Swarm (critter)   | 1 to 4   | 1.6 (0/20)   | ok   |
| Blades (sword)        | Stone Herald (elite)    | 20 to 40 | 22.0 (1/20)  | ok   |
| Blades (sword)        | Guest (common)          | 4 to 8   | 4.5 (0/20)   | ok   |
| Blades (sword)        | Loose Stone (common)    | 4 to 8   | 4.8 (0/20)   | ok   |
| Polearms (spear)      | Footman (common)        | 4 to 8   | 3.8 (0/20)   | ok   |
| Polearms (spear)      | Gilt Pheasant (critter) | 1 to 4   | 0.8 (0/20)   | ok   |
| Polearms (spear)      | Gargoyle (common)       | 4 to 8   | 4.1 (0/20)   | ok   |
| Polearms (spear)      | Topiary Stag (common)   | 4 to 8   | 3.3 (0/20)   | ok   |
| Polearms (spear)      | Cloudling (critter)     | 1 to 4   | 0.8 (0/20)   | ok   |
| Polearms (spear)      | Bark Drake (common)     | 4 to 8   | 4.0 (0/20)   | ok   |
| Polearms (spear)      | Thunder Elk (common)    | 4 to 8   | 4.6 (0/20)   | ok   |
| Polearms (spear)      | Lantern Owl (critter)   | 1 to 4   | 2.4 (0/20)   | ok   |
| Polearms (spear)      | Skimmer (critter)       | 1 to 4   | 2.4 (0/20)   | ok   |
| Polearms (spear)      | Rift Hawk (common)      | 4 to 8   | 3.0 (0/20)   | out  |
| Polearms (spear)      | Grapnel (common)        | 4 to 8   | 4.7 (0/20)   | ok   |
| Polearms (spear)      | Storm Drake (common)    | 4 to 8   | 3.6 (0/20)   | ok   |
| Polearms (spear)      | Spark Swarm (critter)   | 1 to 4   | 1.2 (0/20)   | ok   |
| Polearms (spear)      | Stone Herald (elite)    | 20 to 40 | 21.7 (0/20)  | ok   |
| Polearms (spear)      | Guest (common)          | 4 to 8   | 4.1 (0/20)   | ok   |
| Polearms (spear)      | Loose Stone (common)    | 4 to 8   | 4.1 (0/20)   | ok   |
| Heavy Arms (maul)     | Footman (common)        | 4 to 8   | 7.5 (0/20)   | ok   |
| Heavy Arms (maul)     | Gilt Pheasant (critter) | 1 to 4   | 2.4 (0/20)   | ok   |
| Heavy Arms (maul)     | Gargoyle (common)       | 4 to 8   | 8.1 (0/20)   | ok   |
| Heavy Arms (maul)     | Topiary Stag (common)   | 4 to 8   | 7.0 (0/20)   | ok   |
| Heavy Arms (maul)     | Cloudling (critter)     | 1 to 4   | 1.3 (0/20)   | ok   |
| Heavy Arms (maul)     | Bark Drake (common)     | 4 to 8   | 7.4 (0/20)   | ok   |
| Heavy Arms (maul)     | Thunder Elk (common)    | 4 to 8   | 9.5 (0/20)   | out  |
| Heavy Arms (maul)     | Lantern Owl (critter)   | 1 to 4   | 2.4 (0/20)   | ok   |
| Heavy Arms (maul)     | Skimmer (critter)       | 1 to 4   | 3.2 (0/20)   | ok   |
| Heavy Arms (maul)     | Rift Hawk (common)      | 4 to 8   | 4.3 (0/20)   | ok   |
| Heavy Arms (maul)     | Grapnel (common)        | 4 to 8   | 8.7 (0/20)   | ok   |
| Heavy Arms (maul)     | Storm Drake (common)    | 4 to 8   | 7.3 (0/20)   | ok   |
| Heavy Arms (maul)     | Spark Swarm (critter)   | 1 to 4   | 1.3 (0/20)   | ok   |
| Heavy Arms (maul)     | Stone Herald (elite)    | 20 to 40 | 41.5 (10/20) | out  |
| Heavy Arms (maul)     | Guest (common)          | 4 to 8   | 5.0 (0/20)   | ok   |
| Heavy Arms (maul)     | Loose Stone (common)    | 4 to 8   | 7.3 (0/20)   | ok   |
| Archery (bow)         | Footman (common)        | 4 to 8   | 3.6 (0/20)   | ok   |
| Archery (bow)         | Gilt Pheasant (critter) | 1 to 4   | 1.9 (0/20)   | ok   |
| Archery (bow)         | Gargoyle (common)       | 4 to 8   | 5.4 (0/20)   | ok   |
| Archery (bow)         | Topiary Stag (common)   | 4 to 8   | 4.1 (0/20)   | ok   |
| Archery (bow)         | Cloudling (critter)     | 1 to 4   | 2.0 (0/20)   | ok   |
| Archery (bow)         | Bark Drake (common)     | 4 to 8   | 3.7 (0/20)   | ok   |
| Archery (bow)         | Thunder Elk (common)    | 4 to 8   | 5.2 (0/20)   | ok   |
| Archery (bow)         | Lantern Owl (critter)   | 1 to 4   | 2.8 (0/20)   | ok   |
| Archery (bow)         | Skimmer (critter)       | 1 to 4   | 2.9 (0/20)   | ok   |
| Archery (bow)         | Rift Hawk (common)      | 4 to 8   | 4.8 (0/20)   | ok   |
| Archery (bow)         | Grapnel (common)        | 4 to 8   | 4.5 (0/20)   | ok   |
| Archery (bow)         | Storm Drake (common)    | 4 to 8   | 4.5 (0/20)   | ok   |
| Archery (bow)         | Spark Swarm (critter)   | 1 to 4   | 1.6 (0/20)   | ok   |
| Archery (bow)         | Stone Herald (elite)    | 20 to 40 | 18.3 (0/20)  | out  |
| Archery (bow)         | Guest (common)          | 4 to 8   | 3.4 (0/20)   | ok   |
| Archery (bow)         | Loose Stone (common)    | 4 to 8   | 3.5 (0/20)   | ok   |
| Unarmed (cloth wraps) | Footman (common)        | 4 to 8   | 4.2 (0/20)   | ok   |
| Unarmed (cloth wraps) | Gilt Pheasant (critter) | 1 to 4   | 1.5 (0/20)   | ok   |
| Unarmed (cloth wraps) | Gargoyle (common)       | 4 to 8   | 6.3 (0/20)   | ok   |
| Unarmed (cloth wraps) | Topiary Stag (common)   | 4 to 8   | 4.4 (0/20)   | ok   |
| Unarmed (cloth wraps) | Cloudling (critter)     | 1 to 4   | 1.8 (0/20)   | ok   |
| Unarmed (cloth wraps) | Bark Drake (common)     | 4 to 8   | 4.5 (0/20)   | ok   |
| Unarmed (cloth wraps) | Thunder Elk (common)    | 4 to 8   | 4.9 (0/20)   | ok   |
| Unarmed (cloth wraps) | Lantern Owl (critter)   | 1 to 4   | 1.8 (0/20)   | ok   |
| Unarmed (cloth wraps) | Skimmer (critter)       | 1 to 4   | 2.4 (0/20)   | ok   |
| Unarmed (cloth wraps) | Rift Hawk (common)      | 4 to 8   | 3.8 (0/20)   | ok   |
| Unarmed (cloth wraps) | Grapnel (common)        | 4 to 8   | 5.2 (0/20)   | ok   |
| Unarmed (cloth wraps) | Storm Drake (common)    | 4 to 8   | 5.0 (0/20)   | ok   |
| Unarmed (cloth wraps) | Spark Swarm (critter)   | 1 to 4   | 1.5 (0/20)   | ok   |
| Unarmed (cloth wraps) | Stone Herald (elite)    | 20 to 40 | 19.7 (0/20)  | ok   |
| Unarmed (cloth wraps) | Guest (common)          | 4 to 8   | 2.9 (0/20)   | out  |
| Unarmed (cloth wraps) | Loose Stone (common)    | 4 to 8   | 3.3 (0/20)   | ok   |
| Ember (fire)          | Footman (common)        | 4 to 8   | 3.3 (1/20)   | ok   |
| Ember (fire)          | Gilt Pheasant (critter) | 1 to 4   | 1.5 (0/20)   | ok   |
| Ember (fire)          | Gargoyle (common)       | 4 to 8   | 5.3 (2/20)   | ok   |
| Ember (fire)          | Topiary Stag (common)   | 4 to 8   | 4.1 (0/20)   | ok   |
| Ember (fire)          | Cloudling (critter)     | 1 to 4   | 2.4 (0/20)   | ok   |
| Ember (fire)          | Bark Drake (common)     | 4 to 8   | 3.2 (1/20)   | out  |
| Ember (fire)          | Thunder Elk (common)    | 4 to 8   | 4.7 (0/20)   | ok   |
| Ember (fire)          | Lantern Owl (critter)   | 1 to 4   | 2.6 (0/20)   | ok   |
| Ember (fire)          | Skimmer (critter)       | 1 to 4   | 2.6 (0/20)   | ok   |
| Ember (fire)          | Rift Hawk (common)      | 4 to 8   | 3.6 (0/20)   | ok   |
| Ember (fire)          | Grapnel (common)        | 4 to 8   | 4.5 (1/20)   | ok   |
| Ember (fire)          | Storm Drake (common)    | 4 to 8   | 3.9 (0/20)   | ok   |
| Ember (fire)          | Spark Swarm (critter)   | 1 to 4   | 1.5 (0/20)   | ok   |
| Ember (fire)          | Stone Herald (elite)    | 20 to 40 | 16.8 (3/20)  | out  |
| Ember (fire)          | Guest (common)          | 4 to 8   | 2.8 (0/20)   | out  |
| Ember (fire)          | Loose Stone (common)    | 4 to 8   | 3.2 (0/20)   | out  |
| Tide (water)          | Footman (common)        | 4 to 8   | 4.4 (0/20)   | ok   |
| Tide (water)          | Gilt Pheasant (critter) | 1 to 4   | 2.1 (0/20)   | ok   |
| Tide (water)          | Gargoyle (common)       | 4 to 8   | 5.5 (0/20)   | ok   |
| Tide (water)          | Topiary Stag (common)   | 4 to 8   | 4.2 (0/20)   | ok   |
| Tide (water)          | Cloudling (critter)     | 1 to 4   | 1.8 (0/20)   | ok   |
| Tide (water)          | Bark Drake (common)     | 4 to 8   | 4.1 (1/20)   | ok   |
| Tide (water)          | Thunder Elk (common)    | 4 to 8   | 4.9 (0/20)   | ok   |
| Tide (water)          | Lantern Owl (critter)   | 1 to 4   | 2.2 (0/20)   | ok   |
| Tide (water)          | Skimmer (critter)       | 1 to 4   | 2.2 (0/20)   | ok   |
| Tide (water)          | Rift Hawk (common)      | 4 to 8   | 3.5 (1/20)   | ok   |
| Tide (water)          | Grapnel (common)        | 4 to 8   | 4.5 (0/20)   | ok   |
| Tide (water)          | Storm Drake (common)    | 4 to 8   | 4.2 (0/20)   | ok   |
| Tide (water)          | Spark Swarm (critter)   | 1 to 4   | 2.0 (0/20)   | ok   |
| Tide (water)          | Stone Herald (elite)    | 20 to 40 | 24.7 (7/20)  | ok   |
| Tide (water)          | Guest (common)          | 4 to 8   | 3.6 (1/20)   | ok   |
| Tide (water)          | Loose Stone (common)    | 4 to 8   | 3.8 (0/20)   | ok   |
| Stone (earth)         | Footman (common)        | 4 to 8   | 4.1 (0/20)   | ok   |
| Stone (earth)         | Gilt Pheasant (critter) | 1 to 4   | 0.9 (0/20)   | ok   |
| Stone (earth)         | Gargoyle (common)       | 4 to 8   | 4.3 (0/20)   | ok   |
| Stone (earth)         | Topiary Stag (common)   | 4 to 8   | 3.8 (0/20)   | ok   |
| Stone (earth)         | Cloudling (critter)     | 1 to 4   | 0.9 (0/20)   | ok   |
| Stone (earth)         | Bark Drake (common)     | 4 to 8   | 4.2 (0/20)   | ok   |
| Stone (earth)         | Thunder Elk (common)    | 4 to 8   | 5.4 (1/20)   | ok   |
| Stone (earth)         | Lantern Owl (critter)   | 1 to 4   | 0.9 (0/20)   | ok   |
| Stone (earth)         | Skimmer (critter)       | 1 to 4   | 0.9 (0/20)   | ok   |
| Stone (earth)         | Rift Hawk (common)      | 4 to 8   | 3.1 (0/20)   | out  |
| Stone (earth)         | Grapnel (common)        | 4 to 8   | 5.3 (1/20)   | ok   |
| Stone (earth)         | Storm Drake (common)    | 4 to 8   | 3.9 (1/20)   | ok   |
| Stone (earth)         | Spark Swarm (critter)   | 1 to 4   | 0.9 (0/20)   | ok   |
| Stone (earth)         | Stone Herald (elite)    | 20 to 40 | 18.7 (6/20)  | out  |
| Stone (earth)         | Guest (common)          | 4 to 8   | 3.1 (0/20)   | out  |
| Stone (earth)         | Loose Stone (common)    | 4 to 8   | 4.1 (0/20)   | ok   |

## The Crown's dungeon bosses at tier 8 par (POW-M9-08 part B)

Each boss with its phases, against a build that trades blows and uses none of what the room offers: no floor goes out from under the Gatekeeper's Stone, no clock makes the Chamberlain late, and no shutter turns the Regent's light. The Drillmaster has no statues to take. Median seconds, then fights lost over fights. Shown, not checked.

| Boss                   | Blades (sword) | Polearms (spear) | Heavy Arms (maul) | Archery (bow) | Unarmed (cloth wraps) | Ember (fire) | Tide (water)  | Stone (earth) |
| ---------------------- | -------------- | ---------------- | ----------------- | ------------- | --------------------- | ------------ | ------------- | ------------- |
| the Gatekeeper's Stone | 76.7 (3/20)    | 70.6 (0/20)      | 192.4 (18/20)     | 58.4 (0/20)   | 61.4 (4/20)           | 67.5 (3/20)  | 88.5 (9/20)   | 64.1 (12/20)  |
| the Drillmaster        | 75.5 (4/20)    | 65.9 (0/20)      | 129.2 (9/20)      | 56.0 (1/20)   | 63.6 (1/20)           | 62.9 (7/20)  | 81.7 (10/20)  | 63.0 (10/20)  |
| the Chamberlain        | 94.2 (5/20)    | 73.7 (0/20)      | 179.0 (12/20)     | 59.8 (0/20)   | 68.6 (10/20)          | 71.3 (1/20)  | 95.7 (5/20)   | 66.1 (5/20)   |
| the Regent             | 99.5 (3/20)    | 87.4 (2/20)      | 170.5 (15/20)     | 84.8 (7/20)   | 79.4 (3/20)           | 92.8 (11/20) | 109.6 (16/20) | 81.4 (10/20)  |

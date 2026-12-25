# Fight simulator: tiers 7 and 8

Made by `npm run fight-sim -- --tier78` (POW-M9-10B). Do not edit by hand. 10 seeds per cell. Each build at the par rank of tiers 6, 7 and 8 in that tier's gear, against Frostspine's roster without its bosses. Nobody has a rank 75 technique yet at these ranks. Cells are the median time to kill in seconds, then fights lost over fights.

| Gear tier | Rank | Mean time to kill, s | Fights lost |
| --------- | ---- | -------------------- | ----------- |
| 6         | 50   | 8.2                  | 16 of 1600  |
| 7         | 60   | 6.4                  | 6 of 1600   |
| 8         | 70   | 5.0                  | 0 of 1600   |

Slower in tier 8 gear than in tier 6: none.

| Build                 | Creature                | Tier 6       | Tier 7      | Tier 8      |
| --------------------- | ----------------------- | ------------ | ----------- | ----------- |
| Blades (sword)        | Woolback (common)       | 5.9 (0/10)   | 4.7 (0/10)  | 2.7 (0/10)  |
| Blades (sword)        | Snow Hare (critter)     | 2.1 (0/10)   | 1.5 (0/10)  | 1.5 (0/10)  |
| Blades (sword)        | Snow Grouse (critter)   | 2.0 (0/10)   | 1.9 (0/10)  | 0.6 (0/10)  |
| Blades (sword)        | Rime Wolf (common)      | 4.7 (0/10)   | 3.8 (0/10)  | 3.3 (0/10)  |
| Blades (sword)        | Frost Fox (critter)     | 2.3 (0/10)   | 1.7 (0/10)  | 1.5 (0/10)  |
| Blades (sword)        | Pine Marten (critter)   | 2.1 (0/10)   | 1.6 (0/10)  | 1.6 (0/10)  |
| Blades (sword)        | Snow Ape (common)       | 7.4 (0/10)   | 5.7 (0/10)  | 4.5 (0/10)  |
| Blades (sword)        | Ice Moth (critter)      | 1.0 (0/10)   | 0.6 (0/10)  | 0.6 (0/10)  |
| Blades (sword)        | Glacier Crab (common)   | 4.7 (0/10)   | 4.0 (0/10)  | 2.6 (0/10)  |
| Blades (sword)        | Ice Sprite (common)     | 3.7 (0/10)   | 3.3 (0/10)  | 2.7 (0/10)  |
| Blades (sword)        | Rimehorn (common)       | 5.8 (0/10)   | 4.8 (0/10)  | 4.0 (0/10)  |
| Blades (sword)        | Frozen Pilgrim (common) | 5.5 (0/10)   | 4.6 (0/10)  | 3.2 (0/10)  |
| Blades (sword)        | Cairnling (critter)     | 2.3 (0/10)   | 1.8 (0/10)  | 1.8 (0/10)  |
| Blades (sword)        | Snow Leopard (common)   | 4.1 (0/10)   | 3.7 (0/10)  | 3.1 (0/10)  |
| Blades (sword)        | Rimeback (elite)        | 21.0 (0/10)  | 16.3 (0/10) | 12.0 (0/10) |
| Blades (sword)        | Skyling (elite)         | 21.8 (0/10)  | 16.5 (0/10) | 11.1 (0/10) |
| Blades (sword)        | Cold Candle (common)    | 3.7 (0/10)   | 3.3 (0/10)  | 2.7 (0/10)  |
| Blades (sword)        | Drop Icicle (critter)   | 1.6 (0/10)   | 1.0 (0/10)  | 1.0 (0/10)  |
| Blades (sword)        | Underwhite (miniboss)   | 67.3 (0/10)  | 52.9 (0/10) | 39.3 (0/10) |
| Blades (sword)        | Shard (critter)         | 2.2 (0/10)   | 1.7 (0/10)  | 1.6 (0/10)  |
| Polearms (spear)      | Woolback (common)       | 4.1 (0/10)   | 3.3 (0/10)  | 2.7 (0/10)  |
| Polearms (spear)      | Snow Hare (critter)     | 1.9 (0/10)   | 0.8 (0/10)  | 0.8 (0/10)  |
| Polearms (spear)      | Snow Grouse (critter)   | 1.5 (0/10)   | 0.8 (0/10)  | 0.8 (0/10)  |
| Polearms (spear)      | Rime Wolf (common)      | 4.4 (0/10)   | 2.8 (0/10)  | 2.1 (0/10)  |
| Polearms (spear)      | Frost Fox (critter)     | 2.0 (0/10)   | 0.8 (0/10)  | 0.8 (0/10)  |
| Polearms (spear)      | Pine Marten (critter)   | 2.1 (0/10)   | 0.8 (0/10)  | 0.8 (0/10)  |
| Polearms (spear)      | Snow Ape (common)       | 4.1 (0/10)   | 3.1 (0/10)  | 2.5 (0/10)  |
| Polearms (spear)      | Ice Moth (critter)      | 0.8 (0/10)   | 0.8 (0/10)  | 0.2 (0/10)  |
| Polearms (spear)      | Glacier Crab (common)   | 3.5 (0/10)   | 2.8 (0/10)  | 1.7 (0/10)  |
| Polearms (spear)      | Ice Sprite (common)     | 3.8 (0/10)   | 2.8 (0/10)  | 2.1 (0/10)  |
| Polearms (spear)      | Rimehorn (common)       | 4.3 (0/10)   | 3.3 (0/10)  | 3.1 (0/10)  |
| Polearms (spear)      | Frozen Pilgrim (common) | 4.0 (0/10)   | 3.4 (0/10)  | 2.0 (0/10)  |
| Polearms (spear)      | Cairnling (critter)     | 1.5 (0/10)   | 0.8 (0/10)  | 0.8 (0/10)  |
| Polearms (spear)      | Snow Leopard (common)   | 3.8 (0/10)   | 3.1 (0/10)  | 2.2 (0/10)  |
| Polearms (spear)      | Rimeback (elite)        | 20.9 (0/10)  | 16.4 (0/10) | 13.2 (0/10) |
| Polearms (spear)      | Skyling (elite)         | 19.9 (0/10)  | 17.3 (0/10) | 12.0 (0/10) |
| Polearms (spear)      | Cold Candle (common)    | 3.9 (0/10)   | 2.9 (0/10)  | 2.3 (0/10)  |
| Polearms (spear)      | Drop Icicle (critter)   | 2.2 (0/10)   | 1.4 (0/10)  | 1.4 (0/10)  |
| Polearms (spear)      | Underwhite (miniboss)   | 50.8 (0/10)  | 40.9 (0/10) | 31.1 (0/10) |
| Polearms (spear)      | Shard (critter)         | 1.5 (0/10)   | 0.8 (0/10)  | 0.8 (0/10)  |
| Heavy Arms (maul)     | Woolback (common)       | 7.5 (0/10)   | 6.6 (0/10)  | 5.5 (0/10)  |
| Heavy Arms (maul)     | Snow Hare (critter)     | 2.4 (0/10)   | 1.3 (0/10)  | 1.3 (0/10)  |
| Heavy Arms (maul)     | Snow Grouse (critter)   | 1.3 (0/10)   | 1.3 (0/10)  | 1.3 (0/10)  |
| Heavy Arms (maul)     | Rime Wolf (common)      | 5.9 (0/10)   | 4.8 (0/10)  | 3.9 (0/10)  |
| Heavy Arms (maul)     | Frost Fox (critter)     | 2.4 (0/10)   | 1.3 (0/10)  | 1.3 (0/10)  |
| Heavy Arms (maul)     | Pine Marten (critter)   | 2.4 (0/10)   | 1.3 (0/10)  | 1.3 (0/10)  |
| Heavy Arms (maul)     | Snow Ape (common)       | 6.9 (0/10)   | 5.1 (0/10)  | 4.9 (0/10)  |
| Heavy Arms (maul)     | Ice Moth (critter)      | 1.3 (0/10)   | 1.3 (0/10)  | 1.3 (0/10)  |
| Heavy Arms (maul)     | Glacier Crab (common)   | 6.6 (0/10)   | 4.9 (0/10)  | 4.0 (0/10)  |
| Heavy Arms (maul)     | Ice Sprite (common)     | 5.1 (0/10)   | 4.1 (0/10)  | 3.1 (0/10)  |
| Heavy Arms (maul)     | Rimehorn (common)       | 8.5 (0/10)   | 7.6 (0/10)  | 6.5 (0/10)  |
| Heavy Arms (maul)     | Frozen Pilgrim (common) | 7.7 (0/10)   | 5.1 (0/10)  | 4.2 (0/10)  |
| Heavy Arms (maul)     | Cairnling (critter)     | 3.0 (0/10)   | 2.9 (0/10)  | 1.9 (0/10)  |
| Heavy Arms (maul)     | Snow Leopard (common)   | 6.1 (0/10)   | 5.1 (0/10)  | 3.7 (0/10)  |
| Heavy Arms (maul)     | Rimeback (elite)        | 33.8 (2/10)  | 26.3 (1/10) | 22.1 (0/10) |
| Heavy Arms (maul)     | Skyling (elite)         | 36.3 (3/10)  | 26.7 (0/10) | 21.6 (0/10) |
| Heavy Arms (maul)     | Cold Candle (common)    | 5.0 (0/10)   | 4.1 (0/10)  | 3.0 (0/10)  |
| Heavy Arms (maul)     | Drop Icicle (critter)   | 3.3 (0/10)   | 2.4 (0/10)  | 2.4 (0/10)  |
| Heavy Arms (maul)     | Underwhite (miniboss)   | 102.6 (6/10) | 79.5 (3/10) | 65.5 (0/10) |
| Heavy Arms (maul)     | Shard (critter)         | 2.9 (0/10)   | 2.7 (0/10)  | 1.9 (0/10)  |
| Archery (bow)         | Woolback (common)       | 4.5 (0/10)   | 4.2 (0/10)  | 3.4 (0/10)  |
| Archery (bow)         | Snow Hare (critter)     | 1.9 (0/10)   | 1.6 (0/10)  | 1.5 (0/10)  |
| Archery (bow)         | Snow Grouse (critter)   | 2.6 (0/10)   | 2.2 (0/10)  | 2.2 (0/10)  |
| Archery (bow)         | Rime Wolf (common)      | 4.2 (0/10)   | 2.7 (0/10)  | 2.7 (0/10)  |
| Archery (bow)         | Frost Fox (critter)     | 2.1 (0/10)   | 1.8 (0/10)  | 1.5 (0/10)  |
| Archery (bow)         | Pine Marten (critter)   | 2.0 (0/10)   | 1.5 (0/10)  | 1.4 (0/10)  |
| Archery (bow)         | Snow Ape (common)       | 4.5 (0/10)   | 3.7 (0/10)  | 3.3 (0/10)  |
| Archery (bow)         | Ice Moth (critter)      | 2.3 (0/10)   | 2.3 (0/10)  | 1.5 (0/10)  |
| Archery (bow)         | Glacier Crab (common)   | 3.6 (0/10)   | 2.9 (0/10)  | 2.3 (0/10)  |
| Archery (bow)         | Ice Sprite (common)     | 3.5 (0/10)   | 3.1 (0/10)  | 2.5 (0/10)  |
| Archery (bow)         | Rimehorn (common)       | 4.5 (0/10)   | 4.2 (0/10)  | 3.4 (0/10)  |
| Archery (bow)         | Frozen Pilgrim (common) | 3.9 (0/10)   | 3.3 (0/10)  | 2.7 (0/10)  |
| Archery (bow)         | Cairnling (critter)     | 2.3 (0/10)   | 1.6 (0/10)  | 1.6 (0/10)  |
| Archery (bow)         | Snow Leopard (common)   | 3.9 (0/10)   | 3.6 (0/10)  | 2.3 (0/10)  |
| Archery (bow)         | Rimeback (elite)        | 16.9 (0/10)  | 13.0 (0/10) | 9.7 (0/10)  |
| Archery (bow)         | Skyling (elite)         | 29.4 (0/10)  | 23.2 (0/10) | 17.5 (0/10) |
| Archery (bow)         | Cold Candle (common)    | 3.3 (0/10)   | 2.9 (0/10)  | 2.4 (0/10)  |
| Archery (bow)         | Drop Icicle (critter)   | 1.9 (0/10)   | 1.0 (0/10)  | 1.0 (0/10)  |
| Archery (bow)         | Underwhite (miniboss)   | 60.4 (0/10)  | 47.0 (0/10) | 36.7 (0/10) |
| Archery (bow)         | Shard (critter)         | 2.1 (0/10)   | 1.5 (0/10)  | 1.2 (0/10)  |
| Unarmed (cloth wraps) | Woolback (common)       | 5.6 (0/10)   | 4.0 (0/10)  | 2.5 (0/10)  |
| Unarmed (cloth wraps) | Snow Hare (critter)     | 1.5 (0/10)   | 1.5 (0/10)  | 0.5 (0/10)  |
| Unarmed (cloth wraps) | Snow Grouse (critter)   | 1.8 (0/10)   | 1.8 (0/10)  | 0.5 (0/10)  |
| Unarmed (cloth wraps) | Rime Wolf (common)      | 5.0 (0/10)   | 3.4 (0/10)  | 2.3 (0/10)  |
| Unarmed (cloth wraps) | Frost Fox (critter)     | 1.9 (0/10)   | 1.5 (0/10)  | 0.5 (0/10)  |
| Unarmed (cloth wraps) | Pine Marten (critter)   | 1.5 (0/10)   | 1.5 (0/10)  | 0.5 (0/10)  |
| Unarmed (cloth wraps) | Snow Ape (common)       | 5.6 (0/10)   | 4.2 (0/10)  | 3.2 (0/10)  |
| Unarmed (cloth wraps) | Ice Moth (critter)      | 1.9 (0/10)   | 0.5 (0/10)  | 0.5 (0/10)  |
| Unarmed (cloth wraps) | Glacier Crab (common)   | 4.0 (0/10)   | 2.8 (0/10)  | 2.1 (0/10)  |
| Unarmed (cloth wraps) | Ice Sprite (common)     | 3.5 (0/10)   | 2.7 (0/10)  | 2.3 (0/10)  |
| Unarmed (cloth wraps) | Rimehorn (common)       | 6.0 (0/10)   | 4.8 (0/10)  | 2.6 (0/10)  |
| Unarmed (cloth wraps) | Frozen Pilgrim (common) | 4.5 (0/10)   | 2.8 (0/10)  | 2.4 (0/10)  |
| Unarmed (cloth wraps) | Cairnling (critter)     | 2.1 (0/10)   | 1.7 (0/10)  | 0.5 (0/10)  |
| Unarmed (cloth wraps) | Snow Leopard (common)   | 4.6 (0/10)   | 3.4 (0/10)  | 3.0 (0/10)  |
| Unarmed (cloth wraps) | Rimeback (elite)        | 20.3 (0/10)  | 15.3 (0/10) | 13.6 (0/10) |
| Unarmed (cloth wraps) | Skyling (elite)         | 20.4 (0/10)  | 15.5 (0/10) | 13.9 (0/10) |
| Unarmed (cloth wraps) | Cold Candle (common)    | 3.2 (0/10)   | 2.4 (0/10)  | 2.0 (0/10)  |
| Unarmed (cloth wraps) | Drop Icicle (critter)   | 2.4 (0/10)   | 0.9 (0/10)  | 0.9 (0/10)  |
| Unarmed (cloth wraps) | Underwhite (miniboss)   | 58.6 (0/10)  | 43.0 (0/10) | 38.0 (0/10) |
| Unarmed (cloth wraps) | Shard (critter)         | 1.5 (0/10)   | 1.5 (0/10)  | 0.5 (0/10)  |
| Ember (fire)          | Woolback (common)       | 4.4 (0/10)   | 3.6 (0/10)  | 2.5 (0/10)  |
| Ember (fire)          | Snow Hare (critter)     | 2.1 (0/10)   | 1.5 (0/10)  | 1.5 (0/10)  |
| Ember (fire)          | Snow Grouse (critter)   | 2.4 (0/10)   | 2.4 (0/10)  | 2.4 (0/10)  |
| Ember (fire)          | Rime Wolf (common)      | 3.1 (0/10)   | 2.7 (0/10)  | 2.4 (0/10)  |
| Ember (fire)          | Frost Fox (critter)     | 2.1 (0/10)   | 1.8 (0/10)  | 1.5 (0/10)  |
| Ember (fire)          | Pine Marten (critter)   | 2.1 (0/10)   | 1.5 (0/10)  | 1.5 (0/10)  |
| Ember (fire)          | Snow Ape (common)       | 3.8 (0/10)   | 3.4 (0/10)  | 2.8 (0/10)  |
| Ember (fire)          | Ice Moth (critter)      | 2.4 (0/10)   | 2.4 (0/10)  | 2.1 (0/10)  |
| Ember (fire)          | Glacier Crab (common)   | 3.3 (0/10)   | 2.7 (0/10)  | 2.2 (0/10)  |
| Ember (fire)          | Ice Sprite (common)     | 3.5 (0/10)   | 3.0 (0/10)  | 2.4 (0/10)  |
| Ember (fire)          | Rimehorn (common)       | 4.4 (0/10)   | 3.6 (0/10)  | 3.1 (0/10)  |
| Ember (fire)          | Frozen Pilgrim (common) | 4.0 (0/10)   | 2.8 (0/10)  | 2.5 (0/10)  |
| Ember (fire)          | Cairnling (critter)     | 2.3 (0/10)   | 1.6 (0/10)  | 1.6 (0/10)  |
| Ember (fire)          | Snow Leopard (common)   | 4.1 (0/10)   | 3.3 (0/10)  | 2.1 (0/10)  |
| Ember (fire)          | Rimeback (elite)        | 16.9 (0/10)  | 13.5 (0/10) | 10.2 (0/10) |
| Ember (fire)          | Skyling (elite)         | 21.0 (2/10)  | 17.3 (1/10) | 13.2 (0/10) |
| Ember (fire)          | Cold Candle (common)    | 3.3 (0/10)   | 2.7 (0/10)  | 2.4 (0/10)  |
| Ember (fire)          | Drop Icicle (critter)   | 3.0 (0/10)   | 2.8 (0/10)  | 1.7 (0/10)  |
| Ember (fire)          | Underwhite (miniboss)   | 47.9 (0/10)  | 35.9 (1/10) | 27.7 (0/10) |
| Ember (fire)          | Shard (critter)         | 2.4 (0/10)   | 1.7 (0/10)  | 1.7 (0/10)  |
| Tide (water)          | Woolback (common)       | 4.9 (0/10)   | 4.1 (0/10)  | 3.7 (0/10)  |
| Tide (water)          | Snow Hare (critter)     | 2.1 (0/10)   | 1.7 (0/10)  | 1.7 (0/10)  |
| Tide (water)          | Snow Grouse (critter)   | 2.1 (0/10)   | 1.7 (0/10)  | 1.7 (0/10)  |
| Tide (water)          | Rime Wolf (common)      | 4.4 (0/10)   | 3.0 (0/10)  | 2.3 (0/10)  |
| Tide (water)          | Frost Fox (critter)     | 2.1 (0/10)   | 2.0 (0/10)  | 1.7 (0/10)  |
| Tide (water)          | Pine Marten (critter)   | 2.0 (0/10)   | 1.7 (0/10)  | 1.7 (0/10)  |
| Tide (water)          | Snow Ape (common)       | 5.1 (0/10)   | 4.1 (0/10)  | 3.5 (0/10)  |
| Tide (water)          | Ice Moth (critter)      | 1.7 (0/10)   | 1.7 (0/10)  | 1.2 (0/10)  |
| Tide (water)          | Glacier Crab (common)   | 4.0 (0/10)   | 3.3 (0/10)  | 2.6 (0/10)  |
| Tide (water)          | Ice Sprite (common)     | 4.9 (0/10)   | 3.6 (0/10)  | 2.4 (0/10)  |
| Tide (water)          | Rimehorn (common)       | 4.9 (0/10)   | 4.1 (0/10)  | 3.7 (0/10)  |
| Tide (water)          | Frozen Pilgrim (common) | 4.3 (0/10)   | 4.0 (0/10)  | 3.1 (0/10)  |
| Tide (water)          | Cairnling (critter)     | 2.3 (0/10)   | 2.0 (0/10)  | 1.9 (0/10)  |
| Tide (water)          | Snow Leopard (common)   | 4.1 (1/10)   | 3.7 (0/10)  | 2.3 (0/10)  |
| Tide (water)          | Rimeback (elite)        | 20.5 (0/10)  | 15.2 (0/10) | 11.1 (0/10) |
| Tide (water)          | Skyling (elite)         | 23.3 (0/10)  | 18.1 (0/10) | 12.6 (0/10) |
| Tide (water)          | Cold Candle (common)    | 3.5 (0/10)   | 2.9 (0/10)  | 2.2 (0/10)  |
| Tide (water)          | Drop Icicle (critter)   | 2.2 (0/10)   | 2.2 (0/10)  | 1.7 (0/10)  |
| Tide (water)          | Underwhite (miniboss)   | 59.4 (0/10)  | 42.8 (0/10) | 30.9 (0/10) |
| Tide (water)          | Shard (critter)         | 2.1 (0/10)   | 1.7 (0/10)  | 1.7 (0/10)  |
| Stone (earth)         | Woolback (common)       | 4.9 (0/10)   | 3.6 (0/10)  | 2.9 (0/10)  |
| Stone (earth)         | Snow Hare (critter)     | 0.9 (0/10)   | 0.9 (0/10)  | 0.4 (0/10)  |
| Stone (earth)         | Snow Grouse (critter)   | 0.9 (0/10)   | 0.9 (0/10)  | 0.4 (0/10)  |
| Stone (earth)         | Rime Wolf (common)      | 4.1 (0/10)   | 3.5 (0/10)  | 3.3 (0/10)  |
| Stone (earth)         | Frost Fox (critter)     | 0.9 (0/10)   | 0.9 (0/10)  | 0.9 (0/10)  |
| Stone (earth)         | Pine Marten (critter)   | 0.9 (0/10)   | 0.9 (0/10)  | 0.4 (0/10)  |
| Stone (earth)         | Snow Ape (common)       | 4.2 (0/10)   | 3.7 (0/10)  | 3.0 (0/10)  |
| Stone (earth)         | Ice Moth (critter)      | 0.9 (0/10)   | 0.4 (0/10)  | 0.4 (0/10)  |
| Stone (earth)         | Glacier Crab (common)   | 4.0 (0/10)   | 2.8 (0/10)  | 2.2 (0/10)  |
| Stone (earth)         | Ice Sprite (common)     | 3.0 (0/10)   | 2.7 (0/10)  | 2.1 (0/10)  |
| Stone (earth)         | Rimehorn (common)       | 4.9 (1/10)   | 3.8 (0/10)  | 3.3 (0/10)  |
| Stone (earth)         | Frozen Pilgrim (common) | 4.6 (0/10)   | 3.4 (0/10)  | 2.6 (0/10)  |
| Stone (earth)         | Cairnling (critter)     | 2.1 (0/10)   | 1.4 (0/10)  | 1.4 (0/10)  |
| Stone (earth)         | Snow Leopard (common)   | 3.8 (0/10)   | 3.3 (0/10)  | 2.7 (0/10)  |
| Stone (earth)         | Rimeback (elite)        | 17.4 (1/10)  | 13.5 (0/10) | 9.9 (0/10)  |
| Stone (earth)         | Skyling (elite)         | 15.8 (0/10)  | 12.7 (0/10) | 8.7 (0/10)  |
| Stone (earth)         | Cold Candle (common)    | 3.0 (0/10)   | 2.7 (0/10)  | 2.1 (0/10)  |
| Stone (earth)         | Drop Icicle (critter)   | 0.9 (0/10)   | 0.9 (0/10)  | 0.9 (0/10)  |
| Stone (earth)         | Underwhite (miniboss)   | 54.2 (0/10)  | 41.5 (0/10) | 31.1 (0/10) |
| Stone (earth)         | Shard (critter)         | 0.9 (0/10)   | 0.9 (0/10)  | 0.4 (0/10)  |

## The Glass Desert at tier 7 par (POW-M9-06)

The Glass Desert's roster met alone by every build at rank 60 in tier 7 gear, the region's par, in the shade the whole time.

**At tier 7 par:** 120 of 144 cells inside the target band (0.75 s of give). The avatar fell in 40 of 1440 fights.

| Build                 | Creature                | Target s | Tier 7        | Band |
| --------------------- | ----------------------- | -------- | ------------- | ---- |
| Blades (sword)        | Sand Skink (critter)    | 1 to 4   | 1.6 (0/10)    | ok   |
| Blades (sword)        | Dune Hopper (critter)   | 1 to 4   | 1.7 (0/10)    | ok   |
| Blades (sword)        | Antlion (common)        | 4 to 8   | 5.3 (0/10)    | ok   |
| Blades (sword)        | Moon Jackal (common)    | 4 to 8   | 4.4 (0/10)    | ok   |
| Blades (sword)        | Fennec (critter)        | 1 to 4   | 2.1 (0/10)    | ok   |
| Blades (sword)        | Saltback Camel (common) | 4 to 8   | 6.0 (0/10)    | ok   |
| Blades (sword)        | Salt Golem (common)     | 4 to 8   | 5.3 (0/10)    | ok   |
| Blades (sword)        | Cinder Vulture (common) | 4 to 8   | 3.4 (0/10)    | ok   |
| Blades (sword)        | Horned Viper (common)   | 4 to 8   | 3.6 (0/10)    | ok   |
| Blades (sword)        | Sunray Lizard (common)  | 4 to 8   | 4.8 (0/10)    | ok   |
| Blades (sword)        | Glass Scorpion (common) | 4 to 8   | 6.7 (0/10)    | ok   |
| Blades (sword)        | Mirrorfly (critter)     | 1 to 4   | 1.0 (0/10)    | ok   |
| Blades (sword)        | Dust Clerk (common)     | 4 to 8   | 5.3 (0/10)    | ok   |
| Blades (sword)        | Jar Lurker (common)     | 4 to 8   | 6.4 (0/10)    | ok   |
| Blades (sword)        | Stone Herald (elite)    | 20 to 40 | 21.8 (2/10)   | ok   |
| Blades (sword)        | Glass Sentry (common)   | 4 to 8   | 3.8 (0/10)    | ok   |
| Blades (sword)        | Ink Blot (common)       | 4 to 8   | 3.1 (0/10)    | out  |
| Blades (sword)        | Manyfold (miniboss)     | 60 to 90 | 73.7 (1/10)   | ok   |
| Polearms (spear)      | Sand Skink (critter)    | 1 to 4   | 1.9 (0/10)    | ok   |
| Polearms (spear)      | Dune Hopper (critter)   | 1 to 4   | 1.9 (0/10)    | ok   |
| Polearms (spear)      | Antlion (common)        | 4 to 8   | 4.4 (0/10)    | ok   |
| Polearms (spear)      | Moon Jackal (common)    | 4 to 8   | 3.9 (0/10)    | ok   |
| Polearms (spear)      | Fennec (critter)        | 1 to 4   | 1.9 (0/10)    | ok   |
| Polearms (spear)      | Saltback Camel (common) | 4 to 8   | 5.0 (0/10)    | ok   |
| Polearms (spear)      | Salt Golem (common)     | 4 to 8   | 4.9 (0/10)    | ok   |
| Polearms (spear)      | Cinder Vulture (common) | 4 to 8   | 3.7 (0/10)    | ok   |
| Polearms (spear)      | Horned Viper (common)   | 4 to 8   | 3.3 (0/10)    | ok   |
| Polearms (spear)      | Sunray Lizard (common)  | 4 to 8   | 3.5 (0/10)    | ok   |
| Polearms (spear)      | Glass Scorpion (common) | 4 to 8   | 4.7 (0/10)    | ok   |
| Polearms (spear)      | Mirrorfly (critter)     | 1 to 4   | 0.8 (0/10)    | ok   |
| Polearms (spear)      | Dust Clerk (common)     | 4 to 8   | 4.6 (0/10)    | ok   |
| Polearms (spear)      | Jar Lurker (common)     | 4 to 8   | 4.6 (0/10)    | ok   |
| Polearms (spear)      | Stone Herald (elite)    | 20 to 40 | 21.3 (1/10)   | ok   |
| Polearms (spear)      | Glass Sentry (common)   | 4 to 8   | 3.4 (0/10)    | ok   |
| Polearms (spear)      | Ink Blot (common)       | 4 to 8   | 3.3 (0/10)    | ok   |
| Polearms (spear)      | Manyfold (miniboss)     | 60 to 90 | 61.6 (0/10)   | ok   |
| Heavy Arms (maul)     | Sand Skink (critter)    | 1 to 4   | 2.4 (0/10)    | ok   |
| Heavy Arms (maul)     | Dune Hopper (critter)   | 1 to 4   | 2.4 (0/10)    | ok   |
| Heavy Arms (maul)     | Antlion (common)        | 4 to 8   | 6.9 (0/10)    | ok   |
| Heavy Arms (maul)     | Moon Jackal (common)    | 4 to 8   | 5.9 (0/10)    | ok   |
| Heavy Arms (maul)     | Fennec (critter)        | 1 to 4   | 2.4 (0/10)    | ok   |
| Heavy Arms (maul)     | Saltback Camel (common) | 4 to 8   | 8.8 (0/10)    | out  |
| Heavy Arms (maul)     | Salt Golem (common)     | 4 to 8   | 7.7 (0/10)    | ok   |
| Heavy Arms (maul)     | Cinder Vulture (common) | 4 to 8   | 5.0 (0/10)    | ok   |
| Heavy Arms (maul)     | Horned Viper (common)   | 4 to 8   | 4.9 (0/10)    | ok   |
| Heavy Arms (maul)     | Sunray Lizard (common)  | 4 to 8   | 4.9 (0/10)    | ok   |
| Heavy Arms (maul)     | Glass Scorpion (common) | 4 to 8   | 8.4 (0/10)    | ok   |
| Heavy Arms (maul)     | Mirrorfly (critter)     | 1 to 4   | 1.3 (0/10)    | ok   |
| Heavy Arms (maul)     | Dust Clerk (common)     | 4 to 8   | 7.5 (0/10)    | ok   |
| Heavy Arms (maul)     | Jar Lurker (common)     | 4 to 8   | 7.2 (0/10)    | ok   |
| Heavy Arms (maul)     | Stone Herald (elite)    | 20 to 40 | 37.7 (6/10)   | ok   |
| Heavy Arms (maul)     | Glass Sentry (common)   | 4 to 8   | 6.0 (0/10)    | ok   |
| Heavy Arms (maul)     | Ink Blot (common)       | 4 to 8   | 4.9 (0/10)    | ok   |
| Heavy Arms (maul)     | Manyfold (miniboss)     | 60 to 90 | never (10/10) | out  |
| Archery (bow)         | Sand Skink (critter)    | 1 to 4   | 2.1 (0/10)    | ok   |
| Archery (bow)         | Dune Hopper (critter)   | 1 to 4   | 2.1 (0/10)    | ok   |
| Archery (bow)         | Antlion (common)        | 4 to 8   | 5.7 (0/10)    | ok   |
| Archery (bow)         | Moon Jackal (common)    | 4 to 8   | 3.8 (0/10)    | ok   |
| Archery (bow)         | Fennec (critter)        | 1 to 4   | 2.0 (0/10)    | ok   |
| Archery (bow)         | Saltback Camel (common) | 4 to 8   | 4.7 (0/10)    | ok   |
| Archery (bow)         | Salt Golem (common)     | 4 to 8   | 3.8 (0/10)    | ok   |
| Archery (bow)         | Cinder Vulture (common) | 4 to 8   | 4.4 (0/10)    | ok   |
| Archery (bow)         | Horned Viper (common)   | 4 to 8   | 3.4 (0/10)    | ok   |
| Archery (bow)         | Sunray Lizard (common)  | 4 to 8   | 3.8 (0/10)    | ok   |
| Archery (bow)         | Glass Scorpion (common) | 4 to 8   | 3.5 (0/10)    | ok   |
| Archery (bow)         | Mirrorfly (critter)     | 1 to 4   | 2.3 (0/10)    | ok   |
| Archery (bow)         | Dust Clerk (common)     | 4 to 8   | 3.7 (0/10)    | ok   |
| Archery (bow)         | Jar Lurker (common)     | 4 to 8   | 3.6 (0/10)    | ok   |
| Archery (bow)         | Stone Herald (elite)    | 20 to 40 | 16.3 (0/10)   | out  |
| Archery (bow)         | Glass Sentry (common)   | 4 to 8   | 3.4 (0/10)    | ok   |
| Archery (bow)         | Ink Blot (common)       | 4 to 8   | 2.9 (0/10)    | out  |
| Archery (bow)         | Manyfold (miniboss)     | 60 to 90 | 56.9 (0/10)   | out  |
| Unarmed (cloth wraps) | Sand Skink (critter)    | 1 to 4   | 1.5 (0/10)    | ok   |
| Unarmed (cloth wraps) | Dune Hopper (critter)   | 1 to 4   | 1.5 (0/10)    | ok   |
| Unarmed (cloth wraps) | Antlion (common)        | 4 to 8   | 2.8 (0/10)    | out  |
| Unarmed (cloth wraps) | Moon Jackal (common)    | 4 to 8   | 3.8 (0/10)    | ok   |
| Unarmed (cloth wraps) | Fennec (critter)        | 1 to 4   | 1.5 (0/10)    | ok   |
| Unarmed (cloth wraps) | Saltback Camel (common) | 4 to 8   | 6.0 (0/10)    | ok   |
| Unarmed (cloth wraps) | Salt Golem (common)     | 4 to 8   | 4.4 (0/10)    | ok   |
| Unarmed (cloth wraps) | Cinder Vulture (common) | 4 to 8   | 5.7 (0/10)    | ok   |
| Unarmed (cloth wraps) | Horned Viper (common)   | 4 to 8   | 3.5 (0/10)    | ok   |
| Unarmed (cloth wraps) | Sunray Lizard (common)  | 4 to 8   | 4.1 (0/10)    | ok   |
| Unarmed (cloth wraps) | Glass Scorpion (common) | 4 to 8   | 5.0 (0/10)    | ok   |
| Unarmed (cloth wraps) | Mirrorfly (critter)     | 1 to 4   | 1.9 (0/10)    | ok   |
| Unarmed (cloth wraps) | Dust Clerk (common)     | 4 to 8   | 4.4 (0/10)    | ok   |
| Unarmed (cloth wraps) | Jar Lurker (common)     | 4 to 8   | 4.9 (0/10)    | ok   |
| Unarmed (cloth wraps) | Stone Herald (elite)    | 20 to 40 | 18.9 (1/10)   | out  |
| Unarmed (cloth wraps) | Glass Sentry (common)   | 4 to 8   | 3.1 (0/10)    | out  |
| Unarmed (cloth wraps) | Ink Blot (common)       | 4 to 8   | 2.9 (0/10)    | out  |
| Unarmed (cloth wraps) | Manyfold (miniboss)     | 60 to 90 | 65.5 (0/10)   | ok   |
| Ember (fire)          | Sand Skink (critter)    | 1 to 4   | 2.1 (0/10)    | ok   |
| Ember (fire)          | Dune Hopper (critter)   | 1 to 4   | 2.1 (0/10)    | ok   |
| Ember (fire)          | Antlion (common)        | 4 to 8   | 5.3 (0/10)    | ok   |
| Ember (fire)          | Moon Jackal (common)    | 4 to 8   | 3.1 (0/10)    | out  |
| Ember (fire)          | Fennec (critter)        | 1 to 4   | 2.1 (0/10)    | ok   |
| Ember (fire)          | Saltback Camel (common) | 4 to 8   | 4.4 (0/10)    | ok   |
| Ember (fire)          | Salt Golem (common)     | 4 to 8   | 4.1 (0/10)    | ok   |
| Ember (fire)          | Cinder Vulture (common) | 4 to 8   | 4.4 (0/10)    | ok   |
| Ember (fire)          | Horned Viper (common)   | 4 to 8   | 3.0 (0/10)    | out  |
| Ember (fire)          | Sunray Lizard (common)  | 4 to 8   | 3.9 (0/10)    | ok   |
| Ember (fire)          | Glass Scorpion (common) | 4 to 8   | 3.9 (2/10)    | ok   |
| Ember (fire)          | Mirrorfly (critter)     | 1 to 4   | 2.4 (0/10)    | ok   |
| Ember (fire)          | Dust Clerk (common)     | 4 to 8   | 3.3 (0/10)    | ok   |
| Ember (fire)          | Jar Lurker (common)     | 4 to 8   | 3.3 (0/10)    | ok   |
| Ember (fire)          | Stone Herald (elite)    | 20 to 40 | 15.6 (4/10)   | out  |
| Ember (fire)          | Glass Sentry (common)   | 4 to 8   | 3.0 (0/10)    | out  |
| Ember (fire)          | Ink Blot (common)       | 4 to 8   | 2.6 (0/10)    | out  |
| Ember (fire)          | Manyfold (miniboss)     | 60 to 90 | 47.7 (3/10)   | out  |
| Tide (water)          | Sand Skink (critter)    | 1 to 4   | 2.0 (0/10)    | ok   |
| Tide (water)          | Dune Hopper (critter)   | 1 to 4   | 2.0 (0/10)    | ok   |
| Tide (water)          | Antlion (common)        | 4 to 8   | 4.9 (0/10)    | ok   |
| Tide (water)          | Moon Jackal (common)    | 4 to 8   | 4.2 (0/10)    | ok   |
| Tide (water)          | Fennec (critter)        | 1 to 4   | 2.1 (0/10)    | ok   |
| Tide (water)          | Saltback Camel (common) | 4 to 8   | 5.1 (0/10)    | ok   |
| Tide (water)          | Salt Golem (common)     | 4 to 8   | 4.3 (0/10)    | ok   |
| Tide (water)          | Cinder Vulture (common) | 4 to 8   | 3.6 (0/10)    | ok   |
| Tide (water)          | Horned Viper (common)   | 4 to 8   | 3.1 (0/10)    | out  |
| Tide (water)          | Sunray Lizard (common)  | 4 to 8   | 4.3 (0/10)    | ok   |
| Tide (water)          | Glass Scorpion (common) | 4 to 8   | 4.7 (0/10)    | ok   |
| Tide (water)          | Mirrorfly (critter)     | 1 to 4   | 1.7 (0/10)    | ok   |
| Tide (water)          | Dust Clerk (common)     | 4 to 8   | 4.7 (0/10)    | ok   |
| Tide (water)          | Jar Lurker (common)     | 4 to 8   | 4.2 (0/10)    | ok   |
| Tide (water)          | Stone Herald (elite)    | 20 to 40 | 21.5 (3/10)   | ok   |
| Tide (water)          | Glass Sentry (common)   | 4 to 8   | 4.1 (0/10)    | ok   |
| Tide (water)          | Ink Blot (common)       | 4 to 8   | 3.4 (0/10)    | ok   |
| Tide (water)          | Manyfold (miniboss)     | 60 to 90 | 57.2 (0/10)   | out  |
| Stone (earth)         | Sand Skink (critter)    | 1 to 4   | 0.9 (0/10)    | ok   |
| Stone (earth)         | Dune Hopper (critter)   | 1 to 4   | 0.9 (0/10)    | ok   |
| Stone (earth)         | Antlion (common)        | 4 to 8   | 3.8 (0/10)    | ok   |
| Stone (earth)         | Moon Jackal (common)    | 4 to 8   | 3.9 (0/10)    | ok   |
| Stone (earth)         | Fennec (critter)        | 1 to 4   | 0.9 (0/10)    | ok   |
| Stone (earth)         | Saltback Camel (common) | 4 to 8   | 4.8 (0/10)    | ok   |
| Stone (earth)         | Salt Golem (common)     | 4 to 8   | 5.0 (0/10)    | ok   |
| Stone (earth)         | Cinder Vulture (common) | 4 to 8   | 3.0 (0/10)    | out  |
| Stone (earth)         | Horned Viper (common)   | 4 to 8   | 2.5 (0/10)    | out  |
| Stone (earth)         | Sunray Lizard (common)  | 4 to 8   | 3.7 (0/10)    | ok   |
| Stone (earth)         | Glass Scorpion (common) | 4 to 8   | 5.3 (1/10)    | ok   |
| Stone (earth)         | Mirrorfly (critter)     | 1 to 4   | 0.9 (0/10)    | ok   |
| Stone (earth)         | Dust Clerk (common)     | 4 to 8   | 4.8 (0/10)    | ok   |
| Stone (earth)         | Jar Lurker (common)     | 4 to 8   | 4.1 (1/10)    | ok   |
| Stone (earth)         | Stone Herald (elite)    | 20 to 40 | 18.5 (3/10)   | out  |
| Stone (earth)         | Glass Sentry (common)   | 4 to 8   | 2.7 (0/10)    | out  |
| Stone (earth)         | Ink Blot (common)       | 4 to 8   | 3.0 (0/10)    | out  |
| Stone (earth)         | Manyfold (miniboss)     | 60 to 90 | 56.3 (2/10)   | out  |

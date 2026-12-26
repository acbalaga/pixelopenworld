# Fight simulator report

Made by `npm run fight-sim` (POW-M3-12). Do not edit by hand. Headless fights on the real sim: 20 seeds per cell, 24000 fights. The avatar stands at the start of a fight with the creatures a tile or so away. The policy is the same for every build: lock the nearest, close in, swing, cast the best affordable spell, eat when hurt, and dodge a blow as its telegraph runs out (`tools/fight-sim/harness.ts`). The seed varies the starting distance and the first swing, so each cell is a spread.

- Par ranks (`balance/skills.ts`): tier 1 is 0, tier 2 is 15. Each build wears the best gear of its tier the content has. Mages carry Focus potions and everyone carries bread; both count under Food. Every family has a tier 2 weapon.
- Targets (design/04): common 4 to 8 s, elite 20 to 40 s, miniboss 60 to 90 s, regional boss 180 to 300 s, with 0.75 s of give on either side for a median of a spread. Targets are checked at par: a build of the creature's own tier against one creature. The cave miniboss is the gate out of the first map, so it is met by a tier 2 build (rank 15, tier 2 gear).
- **Outside the first map.** The 29 tier 2 creatures belong to Whisperwood (`content/world/regions.ts`). They are tuned for rank 15 and tier 2 gear, and they are not kind to anyone else: see the packs below.
- **Gaps between builds are accepted** (owner decision). A family that loses a pack fight that another wins is not a defect: each build is meant to help somewhere in its progression, and these tables show where it does not yet. The thresholds bound the average, not each family.
- Damage taken is Health lost. Stamina and Focus are whole points spent. Fell is the share of fights where the avatar went down before the creatures did.

**At par:** 523 of 568 cells are inside their target band. 45 are outside: 45 listed with a reason, 0 unlisted. A prepared character fell in 0 of 9600 fights against one common creature. Against a pack, prepared builds fell in 5% of fights and unprepared ones (tier 1 gear, rank 0) in 37%. 865 of 24000 fights over all ended in a fall.

## Tier 1 (par rank 0)

| Build                 | Creature                    | TTK median s | TTK p90 s | Target s   | Damage taken | Stamina | Focus | Food | Deaths | At par |
| --------------------- | --------------------------- | ------------ | --------- | ---------- | ------------ | ------- | ----- | ---- | ------ | ------ |
| Blades (sword)        | Meadow Hare (critter)       | 2.2          | 2.4       | 1 to 4     | 0            | 25      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Hedge Sparrow (critter)     | 1.0          | 2.5       | 1 to 4     | 0            | 9       | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Moor Wisp (critter)         | 3.0          | 3.1       | 1 to 4     | 0            | 23      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Downs Ram (common)          | 7.8          | 8.4       | 4 to 8     | 2            | 66      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Grain Rat (critter)         | 1.0          | 2.0       | 1 to 4     | 0            | 8       | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Fox (common)                | 4.8          | 7.7       | 4 to 8     | 1            | 36      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Strawman (common)           | 5.9          | 7.0       | 4 to 8     | 2            | 41      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Burrow Mole (common)        | 5.9          | 8.8       | 4 to 8     | 2            | 50      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Thistle Wasp (critter)      | 1.0          | 2.6       | 1 to 4     | 0            | 9       | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Barrow Bones (common)       | 6.6          | 7.7       | 4 to 8     | 2            | 56      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Reed Crab (common)          | 7.6          | 8.1       | 4 to 8     | 1            | 64      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Marsh Leech (common)        | 4.6          | 4.8       | 4 to 8     | 1            | 18      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Rubblet (common)            | 8.0          | 8.5       | 4 to 8     | 3            | 66      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Crag Hawk (common)          | 4.3          | 5.3       | 4 to 8     | 2            | 19      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Moorhound (common)          | 6.0          | 6.6       | 4 to 8     | 2            | 49      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Thornling Scout (common)    | 6.4          | 10.3      | 4 to 8     | 4            | 55      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Hollowhorn (miniboss)       | 62.0         | 109.4     | 60 to 90   | 55           | 764     | 0     | 2.6  | 2      | ok     |
| Blades (sword)        | Mossling (common)           | 5.5          | 6.2       | 4 to 8     | 1            | 46      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Spitbloom (common)          | 4.6          | 5.3       | 4 to 8     | 0            | 24      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Bramble Boar (common)       | 5.8          | 8.5       | 4 to 8     | 3            | 55      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Thornling (common)          | 9.2          | 10.4      | 4 to 8     | 5            | 105     | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Fogcap (common)             | 6.1          | 7.0       | 4 to 8     | 1            | 38      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Cinderback Boar (common)    | 8.7          | 12.0      | 4 to 8     | 10           | 94      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Old Bramblehide (miniboss)  | 115.1        | 148.1     | 60 to 90   | 55           | 838     | 0     | 3.6  | 2      | n/a    |
| Blades (sword)        | Moss Deer (common)          | 6.4          | 7.0       | 4 to 8     | 5            | 45      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Nutcache Squirrel (critter) | 1.6          | 3.7       | 1 to 4     | 0            | 8       | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Willow Wisp (critter)       | 3.1          | 3.3       | 1 to 4     | 1            | 23      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Lantern Moth (critter)      | 1.6          | 3.0       | 1 to 4     | 0            | 6       | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Barkback Beetle (common)    | 8.9          | 9.8       | 4 to 8     | 7            | 75      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Hollow Owl (common)         | 6.7          | 7.2       | 4 to 8     | 4            | 20      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Root Weasel (common)        | 7.1          | 8.0       | 4 to 8     | 7            | 38      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Mire Toad (common)          | 9.5          | 10.8      | 4 to 8     | 4            | 68      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Pale Crayfish (common)      | 8.6          | 10.8      | 4 to 8     | 7            | 74      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Stumpwalker (common)        | 8.3          | 9.1       | 4 to 8     | 7            | 71      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Sporeling (critter)         | 1.6          | 2.9       | 1 to 4     | 0            | 6       | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Fog Wolf (common)           | 8.2          | 8.8       | 4 to 8     | 5            | 53      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Briar Lynx (common)         | 7.8          | 11.7      | 4 to 8     | 10           | 45      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Gloom Spider (common)       | 7.9          | 8.9       | 4 to 8     | 6            | 40      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Sinkfly (critter)           | 1.6          | 2.4       | 1 to 4     | 0            | 5       | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Mireling (elite)            | 39.7         | 42.3      | 20 to 40   | 46           | 320     | 0     | 0.8  | 5      | n/a    |
| Blades (sword)        | Driftgull (critter)         | 1.0          | 2.7       | 1 to 4     | 0            | 6       | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Rootling (common)           | 6.6          | 10.8      | 4 to 8     | 5            | 68      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Hush Bat (critter)          | 1.6          | 3.0       | 1 to 4     | 0            | 5       | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Greymaw (miniboss)          | 98.3         | 164.2     | 60 to 90   | 80           | 1138    | 0     | 4.7  | 10     | n/a    |
| Blades (sword)        | the Mothwife (miniboss)     | 110.2        | 115.7     | 60 to 90   | 38           | 1403    | 0     | 1.9  | 0      | n/a    |
| Blades (sword)        | Mother Gloom (miniboss)     | 115.0        | 121.0     | 60 to 90   | 48           | 1903    | 0     | 3.0  | 2      | n/a    |
| Blades (sword)        | the Canopy Talon (miniboss) | 119.8        | 200.9     | 60 to 90   | 52           | 2051    | 0     | 2.4  | 1      | n/a    |
| Blades (sword)        | the Veiled Stag (boss)      | 225.0        | 225.0     | 180 to 300 | 82           | 1246    | 0     | 5.0  | 11     | n/a    |
| Blades (sword)        | Reef Eel (common)           | 8.8          | 10.1      | 4 to 8     | 10           | 50      | 0     | 0.1  | 0      | n/a    |
| Blades (sword)        | Jellyfloat (common)         | 8.0          | 9.0       | 4 to 8     | 5            | 75      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Reef Shark (elite)          | 34.0         | 35.4      | 20 to 40   | 28           | 263     | 0     | 0.7  | 0      | n/a    |
| Blades (sword)        | Coilback (elite)            | 53.1         | 55.4      | 20 to 40   | 65           | 400     | 0     | 0.8  | 7      | n/a    |
| Blades (sword)        | Sand Hopper (critter)       | 1.6          | 2.8       | 1 to 4     | 0            | 5       | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Shore Otter (critter)       | 3.8          | 5.8       | 1 to 4     | 1            | 33      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Shellback Tortoise (common) | 9.7          | 10.2      | 4 to 8     | 10           | 65      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Saltwisp (critter)          | 3.7          | 3.8       | 1 to 4     | 1            | 23      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Dune Jackal (common)        | 9.5          | 10.4      | 4 to 8     | 7            | 53      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Saltcrab (common)           | 10.4         | 11.3      | 4 to 8     | 7            | 89      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Brine Slug (common)         | 8.5          | 10.0      | 4 to 8     | 11           | 55      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Cliff Goat (common)         | 8.5          | 9.5       | 4 to 8     | 5            | 29      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Gull Raider (critter)       | 3.2          | 3.5       | 1 to 4     | 2            | 21      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Wreck Rat (critter)         | 2.5          | 3.4       | 1 to 4     | 0            | 8       | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Kelp Lurker (common)        | 9.8          | 12.1      | 4 to 8     | 8            | 76      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Drowned Sailor (common)     | 10.3         | 10.8      | 4 to 8     | 9            | 75      | 0     | 0.1  | 0      | n/a    |
| Blades (sword)        | Storm Petrel (critter)      | 1.6          | 3.2       | 1 to 4     | 0            | 8       | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Barnacle Brute (common)     | 9.9          | 10.4      | 4 to 8     | 4            | 61      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Razorbeak (common)          | 8.2          | 8.6       | 4 to 8     | 6            | 23      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Slagback (elite)            | 47.2         | 51.4      | 20 to 40   | 61           | 328     | 0     | 1.1  | 9      | n/a    |
| Blades (sword)        | Coral Crawler (common)      | 9.4          | 11.3      | 4 to 8     | 12           | 56      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Cave Shrieker (common)      | 5.9          | 6.5       | 4 to 8     | 3            | 25      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Fog Wolf Pup (critter)      | 2.7          | 2.9       | 1 to 4     | 1            | 23      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Meadow Hare (critter)       | 1.3          | 2.5       | 1 to 4     | 0            | 13      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Hedge Sparrow (critter)     | 1.3          | 2.4       | 1 to 4     | 0            | 5       | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Moor Wisp (critter)         | 2.8          | 3.2       | 1 to 4     | 0            | 26      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Downs Ram (common)          | 7.6          | 8.3       | 4 to 8     | 0            | 55      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Grain Rat (critter)         | 0.7          | 1.3       | 1 to 4     | 0            | 3       | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Fox (common)                | 5.1          | 7.2       | 4 to 8     | 0            | 30      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Strawman (common)           | 6.4          | 6.9       | 4 to 8     | 0            | 58      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Burrow Mole (common)        | 6.5          | 11.0      | 4 to 8     | 1            | 44      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Thistle Wasp (critter)      | 1.3          | 2.4       | 1 to 4     | 0            | 5       | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Barrow Bones (common)       | 6.9          | 7.5       | 4 to 8     | 0            | 59      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Reed Crab (common)          | 7.1          | 9.3       | 4 to 8     | 0            | 49      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Marsh Leech (common)        | 3.8          | 4.5       | 4 to 8     | 0            | 3       | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Rubblet (common)            | 7.8          | 8.9       | 4 to 8     | 0            | 54      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Crag Hawk (common)          | 4.6          | 6.2       | 4 to 8     | 1            | 25      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Moorhound (common)          | 5.9          | 6.8       | 4 to 8     | 0            | 55      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Thornling Scout (common)    | 6.3          | 8.7       | 4 to 8     | 0            | 50      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Hollowhorn (miniboss)       | 60.7         | 103.9     | 60 to 90   | 72           | 680     | 0     | 4.3  | 6      | ok     |
| Polearms (spear)      | Mossling (common)           | 5.8          | 6.6       | 4 to 8     | 0            | 59      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Spitbloom (common)          | 6.1          | 7.0       | 4 to 8     | 1            | 54      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Bramble Boar (common)       | 6.6          | 8.0       | 4 to 8     | 2            | 65      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Thornling (common)          | 9.9          | 10.9      | 4 to 8     | 0            | 104     | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Fogcap (common)             | 8.8          | 10.2      | 4 to 8     | 4            | 101     | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Cinderback Boar (common)    | 8.4          | 9.6       | 4 to 8     | 4            | 85      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Old Bramblehide (miniboss)  | 238.7        | 238.7     | 60 to 90   | 97           | 1213    | 0     | 6.5  | 18     | n/a    |
| Polearms (spear)      | Moss Deer (common)          | 7.2          | 8.1       | 4 to 8     | 0            | 68      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Nutcache Squirrel (critter) | 3.2          | 3.8       | 1 to 4     | 0            | 14      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Willow Wisp (critter)       | 3.4          | 3.8       | 1 to 4     | 1            | 26      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Lantern Moth (critter)      | 1.3          | 2.2       | 1 to 4     | 0            | 3       | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Barkback Beetle (common)    | 7.7          | 8.4       | 4 to 8     | 0            | 29      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Hollow Owl (common)         | 7.6          | 8.4       | 4 to 8     | 1            | 34      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Root Weasel (common)        | 6.3          | 7.7       | 4 to 8     | 0            | 29      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Mire Toad (common)          | 10.4         | 10.9      | 4 to 8     | 0            | 69      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Pale Crayfish (common)      | 8.2          | 8.3       | 4 to 8     | 0            | 26      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Stumpwalker (common)        | 8.7          | 9.4       | 4 to 8     | 0            | 74      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Sporeling (critter)         | 2.0          | 2.7       | 1 to 4     | 0            | 5       | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Fog Wolf (common)           | 9.0          | 9.5       | 4 to 8     | 0            | 74      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Briar Lynx (common)         | 9.5          | 12.1      | 4 to 8     | 0            | 65      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Gloom Spider (common)       | 9.1          | 9.6       | 4 to 8     | 0            | 58      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Sinkfly (critter)           | 1.3          | 2.0       | 1 to 4     | 0            | 3       | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Mireling (elite)            | 41.2         | 43.7      | 20 to 40   | 38           | 314     | 0     | 0.2  | 1      | n/a    |
| Polearms (spear)      | Driftgull (critter)         | 1.3          | 2.9       | 1 to 4     | 0            | 13      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Rootling (common)           | 12.8         | 19.5      | 4 to 8     | 8            | 123     | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Hush Bat (critter)          | 2.0          | 2.5       | 1 to 4     | 0            | 3       | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Greymaw (miniboss)          | 99.7         | 167.6     | 60 to 90   | 94           | 758     | 0     | 5.7  | 16     | n/a    |
| Polearms (spear)      | the Mothwife (miniboss)     | 99.4         | 103.6     | 60 to 90   | 46           | 1220    | 0     | 1.7  | 3      | n/a    |
| Polearms (spear)      | Mother Gloom (miniboss)     | 95.5         | 97.8      | 60 to 90   | 26           | 1394    | 0     | 0.2  | 0      | n/a    |
| Polearms (spear)      | the Canopy Talon (miniboss) | 97.7         | 103.5     | 60 to 90   | 28           | 1416    | 0     | 0.3  | 0      | n/a    |
| Polearms (spear)      | the Veiled Stag (boss)      | never        | never     | 180 to 300 | 98           | 998     | 0     | 5.3  | 19     | n/a    |
| Polearms (spear)      | Reef Eel (common)           | 10.6         | 11.4      | 4 to 8     | 21           | 95      | 0     | 0.2  | 0      | n/a    |
| Polearms (spear)      | Jellyfloat (common)         | 6.7          | 7.1       | 4 to 8     | 4            | 24      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Reef Shark (elite)          | 28.8         | 29.4      | 20 to 40   | 2            | 26      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Coilback (elite)            | 56.4         | 56.4      | 20 to 40   | 92           | 294     | 0     | 0.3  | 18     | n/a    |
| Polearms (spear)      | Sand Hopper (critter)       | 2.6          | 3.1       | 1 to 4     | 0            | 14      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Shore Otter (critter)       | 4.3          | 6.2       | 1 to 4     | 0            | 24      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Shellback Tortoise (common) | 7.9          | 8.8       | 4 to 8     | 0            | 11      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Saltwisp (critter)          | 3.4          | 3.8       | 1 to 4     | 1            | 26      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Dune Jackal (common)        | 10.4         | 11.8      | 4 to 8     | 0            | 79      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Saltcrab (common)           | 9.6          | 12.4      | 4 to 8     | 0            | 63      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Brine Slug (common)         | 7.4          | 8.2       | 4 to 8     | 0            | 10      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Cliff Goat (common)         | 11.6         | 12.5      | 4 to 8     | 0            | 93      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Gull Raider (critter)       | 3.5          | 3.7       | 1 to 4     | 0            | 18      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Wreck Rat (critter)         | 3.1          | 3.7       | 1 to 4     | 0            | 14      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Kelp Lurker (common)        | 8.5          | 9.4       | 4 to 8     | 0            | 9       | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Drowned Sailor (common)     | 10.0         | 10.9      | 4 to 8     | 0            | 73      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Storm Petrel (critter)      | 3.0          | 3.7       | 1 to 4     | 0            | 18      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Barnacle Brute (common)     | 10.1         | 10.8      | 4 to 8     | 0            | 48      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Razorbeak (common)          | 9.0          | 10.6      | 4 to 8     | 4            | 53      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Slagback (elite)            | 48.7         | 52.3      | 20 to 40   | 38           | 439     | 0     | 0.8  | 5      | n/a    |
| Polearms (spear)      | Coral Crawler (common)      | 9.7          | 11.4      | 4 to 8     | 6            | 39      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Cave Shrieker (common)      | 6.6          | 7.4       | 4 to 8     | 0            | 31      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Fog Wolf Pup (critter)      | 2.0          | 2.7       | 1 to 4     | 0            | 5       | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Meadow Hare (critter)       | 1.2          | 2.3       | 1 to 4     | 0            | 3       | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Hedge Sparrow (critter)     | 1.2          | 2.5       | 1 to 4     | 0            | 3       | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Moor Wisp (critter)         | 1.2          | 1.2       | 1 to 4     | 0            | 0       | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Downs Ram (common)          | 5.8          | 7.1       | 4 to 8     | 1            | 24      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Grain Rat (critter)         | 1.2          | 2.3       | 1 to 4     | 0            | 3       | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Fox (common)                | 3.3          | 6.9       | 4 to 8     | 0            | 9       | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Strawman (common)           | 4.8          | 6.2       | 4 to 8     | 1            | 28      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Burrow Mole (common)        | 6.4          | 9.5       | 4 to 8     | 2            | 51      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Thistle Wasp (critter)      | 1.2          | 3.7       | 1 to 4     | 0            | 5       | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Barrow Bones (common)       | 5.8          | 7.1       | 4 to 8     | 1            | 44      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Reed Crab (common)          | 5.8          | 9.1       | 4 to 8     | 1            | 28      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Marsh Leech (common)        | 4.2          | 4.2       | 4 to 8     | 0            | 0       | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Rubblet (common)            | 7.3          | 7.9       | 4 to 8     | 3            | 40      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Crag Hawk (common)          | 4.2          | 4.2       | 4 to 8     | 0            | 0       | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Moorhound (common)          | 4.7          | 6.0       | 4 to 8     | 2            | 33      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Thornling Scout (common)    | 8.3          | 12.9      | 4 to 8     | 7            | 59      | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Hollowhorn (miniboss)       | 56.4         | 103.2     | 60 to 90   | 57           | 521     | 0     | 2.9  | 0      | listed |
| Heavy Arms (maul)     | Mossling (common)           | 5.6          | 6.1       | 4 to 8     | 1            | 40      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Spitbloom (common)          | 4.8          | 6.0       | 4 to 8     | 1            | 28      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Bramble Boar (common)       | 4.8          | 6.2       | 4 to 8     | 1            | 30      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Thornling (common)          | 7.7          | 9.1       | 4 to 8     | 3            | 50      | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Fogcap (common)             | 5.8          | 7.0       | 4 to 8     | 2            | 28      | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Cinderback Boar (common)    | 6.9          | 10.9      | 4 to 8     | 11           | 64      | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Old Bramblehide (miniboss)  | 86.5         | 130.4     | 60 to 90   | 90           | 746     | 0     | 5.8  | 16     | n/a    |
| Heavy Arms (maul)     | Moss Deer (common)          | 5.8          | 6.2       | 4 to 8     | 2            | 31      | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Nutcache Squirrel (critter) | 2.3          | 5.9       | 1 to 4     | 0            | 6       | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Willow Wisp (critter)       | 2.3          | 2.3       | 1 to 4     | 0            | 0       | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Lantern Moth (critter)      | 1.2          | 2.4       | 1 to 4     | 0            | 3       | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Barkback Beetle (common)    | 9.2          | 9.5       | 4 to 8     | 15           | 56      | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Hollow Owl (common)         | 6.8          | 7.0       | 4 to 8     | 3            | 20      | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Root Weasel (common)        | 5.2          | 5.2       | 4 to 8     | 0            | 0       | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Mire Toad (common)          | 8.6          | 9.6       | 4 to 8     | 2            | 30      | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Pale Crayfish (common)      | 6.8          | 6.9       | 4 to 8     | 3            | 20      | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Stumpwalker (common)        | 7.6          | 8.1       | 4 to 8     | 6            | 43      | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Sporeling (critter)         | 2.3          | 2.4       | 1 to 4     | 0            | 5       | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Fog Wolf (common)           | 7.5          | 8.9       | 4 to 8     | 4            | 31      | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Briar Lynx (common)         | 7.4          | 9.9       | 4 to 8     | 8            | 33      | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Gloom Spider (common)       | 7.6          | 7.8       | 4 to 8     | 4            | 21      | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Sinkfly (critter)           | 1.2          | 2.4       | 1 to 4     | 0            | 3       | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Mireling (elite)            | 38.9         | 40.9      | 20 to 40   | 40           | 250     | 0     | 1.1  | 1      | n/a    |
| Heavy Arms (maul)     | Driftgull (critter)         | 1.2          | 2.5       | 1 to 4     | 0            | 3       | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Rootling (common)           | 8.3          | 16.4      | 4 to 8     | 9            | 101     | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Hush Bat (critter)          | 1.2          | 2.5       | 1 to 4     | 0            | 3       | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Greymaw (miniboss)          | 90.9         | 94.7      | 60 to 90   | 94           | 700     | 0     | 6.0  | 16     | n/a    |
| Heavy Arms (maul)     | the Mothwife (miniboss)     | 104.7        | 110.0     | 60 to 90   | 78           | 1074    | 0     | 5.1  | 9      | n/a    |
| Heavy Arms (maul)     | Mother Gloom (miniboss)     | 105.2        | 114.3     | 60 to 90   | 79           | 1475    | 0     | 4.8  | 9      | n/a    |
| Heavy Arms (maul)     | the Canopy Talon (miniboss) | 108.1        | 194.7     | 60 to 90   | 83           | 1524    | 0     | 5.2  | 10     | n/a    |
| Heavy Arms (maul)     | the Veiled Stag (boss)      | never        | never     | 180 to 300 | 90           | 500     | 0     | 4.9  | 14     | n/a    |
| Heavy Arms (maul)     | Reef Eel (common)           | 9.8          | 10.5      | 4 to 8     | 15           | 50      | 0     | 0.1  | 0      | n/a    |
| Heavy Arms (maul)     | Jellyfloat (common)         | 7.3          | 9.9       | 4 to 8     | 3            | 55      | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Reef Shark (elite)          | 31.8         | 35.2      | 20 to 40   | 17           | 148     | 0     | 0.3  | 0      | n/a    |
| Heavy Arms (maul)     | Coilback (elite)            | 49.9         | 56.6      | 20 to 40   | 95           | 195     | 0     | 0.1  | 17     | n/a    |
| Heavy Arms (maul)     | Sand Hopper (critter)       | 2.3          | 2.3       | 1 to 4     | 0            | 3       | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Shore Otter (critter)       | 3.3          | 6.7       | 1 to 4     | 0            | 9       | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Shellback Tortoise (common) | 9.7          | 10.6      | 4 to 8     | 11           | 53      | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Saltwisp (critter)          | 2.3          | 2.3       | 1 to 4     | 0            | 0       | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Dune Jackal (common)        | 8.7          | 10.9      | 4 to 8     | 5            | 39      | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Saltcrab (common)           | 8.7          | 9.1       | 4 to 8     | 3            | 29      | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Brine Slug (common)         | 7.7          | 10.0      | 4 to 8     | 3            | 46      | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Cliff Goat (common)         | 9.7          | 11.0      | 4 to 8     | 4            | 31      | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Gull Raider (critter)       | 2.3          | 3.5       | 1 to 4     | 0            | 5       | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Wreck Rat (critter)         | 3.3          | 3.3       | 1 to 4     | 0            | 3       | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Kelp Lurker (common)        | 8.7          | 10.2      | 4 to 8     | 3            | 38      | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Drowned Sailor (common)     | 8.7          | 8.9       | 4 to 8     | 4            | 33      | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Storm Petrel (critter)      | 2.3          | 2.5       | 1 to 4     | 0            | 5       | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Barnacle Brute (common)     | 10.0         | 10.7      | 4 to 8     | 13           | 63      | 0     | 0.1  | 0      | n/a    |
| Heavy Arms (maul)     | Razorbeak (common)          | 8.8          | 9.0       | 4 to 8     | 4            | 20      | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Slagback (elite)            | 43.4         | 44.1      | 20 to 40   | 84           | 186     | 0     | 0.8  | 14     | n/a    |
| Heavy Arms (maul)     | Coral Crawler (common)      | 7.5          | 8.5       | 4 to 8     | 3            | 28      | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Cave Shrieker (common)      | 5.2          | 6.4       | 4 to 8     | 0            | 4       | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Fog Wolf Pup (critter)      | 2.3          | 2.3       | 1 to 4     | 0            | 0       | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Meadow Hare (critter)       | 2.2          | 2.6       | 1 to 4     | 1            | 23      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Hedge Sparrow (critter)     | 2.3          | 2.5       | 1 to 4     | 1            | 19      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Moor Wisp (critter)         | 3.0          | 3.1       | 1 to 4     | 1            | 23      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Downs Ram (common)          | 7.0          | 7.8       | 4 to 8     | 2            | 54      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Grain Rat (critter)         | 1.6          | 1.9       | 1 to 4     | 1            | 20      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Fox (common)                | 4.9          | 6.1       | 4 to 8     | 1            | 29      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Strawman (common)           | 5.7          | 6.5       | 4 to 8     | 2            | 34      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Burrow Mole (common)        | 13.1         | 21.7      | 4 to 8     | 3            | 136     | 0     | 0.0  | 0      | listed |
| Archery (bow)         | Thistle Wasp (critter)      | 2.8          | 3.0       | 1 to 4     | 1            | 26      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Barrow Bones (common)       | 6.3          | 6.9       | 4 to 8     | 2            | 48      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Reed Crab (common)          | 7.8          | 8.1       | 4 to 8     | 1            | 43      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Marsh Leech (common)        | 4.5          | 4.8       | 4 to 8     | 1            | 25      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Rubblet (common)            | 5.6          | 6.6       | 4 to 8     | 2            | 25      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Crag Hawk (common)          | 5.7          | 7.0       | 4 to 8     | 2            | 33      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Moorhound (common)          | 5.8          | 6.1       | 4 to 8     | 2            | 49      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Thornling Scout (common)    | 5.4          | 6.3       | 4 to 8     | 3            | 35      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Hollowhorn (miniboss)       | 46.9         | 49.6      | 60 to 90   | 25           | 373     | 0     | 0.1  | 0      | listed |
| Archery (bow)         | Mossling (common)           | 5.9          | 6.3       | 4 to 8     | 2            | 51      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Spitbloom (common)          | 6.7          | 8.6       | 4 to 8     | 1            | 60      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Bramble Boar (common)       | 5.8          | 8.1       | 4 to 8     | 2            | 60      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Thornling (common)          | 8.8          | 10.3      | 4 to 8     | 8            | 89      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Fogcap (common)             | 11.4         | 14.1      | 4 to 8     | 7            | 143     | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Cinderback Boar (common)    | 7.8          | 8.3       | 4 to 8     | 12           | 74      | 0     | 0.1  | 0      | n/a    |
| Archery (bow)         | Old Bramblehide (miniboss)  | 65.9         | 71.3      | 60 to 90   | 29           | 508     | 0     | 0.6  | 0      | n/a    |
| Archery (bow)         | Moss Deer (common)          | 7.3          | 7.6       | 4 to 8     | 10           | 58      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Nutcache Squirrel (critter) | 3.5          | 3.7       | 1 to 4     | 1            | 21      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Willow Wisp (critter)       | 3.1          | 3.8       | 1 to 4     | 2            | 25      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Lantern Moth (critter)      | 2.9          | 3.3       | 1 to 4     | 1            | 21      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Barkback Beetle (common)    | 7.9          | 8.8       | 4 to 8     | 5            | 60      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Hollow Owl (common)         | 8.8          | 11.3      | 4 to 8     | 8            | 63      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Root Weasel (common)        | 5.7          | 7.8       | 4 to 8     | 4            | 30      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Mire Toad (common)          | 7.7          | 8.3       | 4 to 8     | 1            | 51      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Pale Crayfish (common)      | 9.3          | 10.2      | 4 to 8     | 7            | 49      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Stumpwalker (common)        | 7.2          | 7.3       | 4 to 8     | 7            | 44      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Sporeling (critter)         | 2.9          | 3.4       | 1 to 4     | 2            | 26      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Fog Wolf (common)           | 7.1          | 8.0       | 4 to 8     | 7            | 54      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Briar Lynx (common)         | 6.2          | 8.3       | 4 to 8     | 5            | 25      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Gloom Spider (common)       | 7.7          | 8.1       | 4 to 8     | 3            | 56      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Sinkfly (critter)           | 2.4          | 2.7       | 1 to 4     | 2            | 23      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Mireling (elite)            | 30.5         | 32.9      | 20 to 40   | 32           | 176     | 0     | 0.2  | 1      | n/a    |
| Archery (bow)         | Driftgull (critter)         | 2.8          | 3.3       | 1 to 4     | 1            | 21      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Rootling (common)           | 15.8         | 20.7      | 4 to 8     | 14           | 138     | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Hush Bat (critter)          | 3.3          | 3.5       | 1 to 4     | 1            | 23      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Greymaw (miniboss)          | 68.1         | 129.1     | 60 to 90   | 37           | 544     | 0     | 1.5  | 0      | n/a    |
| Archery (bow)         | the Mothwife (miniboss)     | 108.3        | 115.7     | 60 to 90   | 32           | 1619    | 0     | 0.4  | 0      | n/a    |
| Archery (bow)         | Mother Gloom (miniboss)     | 70.2         | 72.6      | 60 to 90   | 21           | 707     | 0     | 0.3  | 0      | n/a    |
| Archery (bow)         | the Canopy Talon (miniboss) | 73.2         | 75.7      | 60 to 90   | 25           | 724     | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | the Veiled Stag (boss)      | never        | never     | 180 to 300 | 73           | 1250    | 0     | 3.5  | 8      | n/a    |
| Archery (bow)         | Reef Eel (common)           | 7.8          | 8.3       | 4 to 8     | 6            | 20      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Jellyfloat (common)         | 6.1          | 6.4       | 4 to 8     | 1            | 29      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Reef Shark (elite)          | 23.1         | 23.8      | 20 to 40   | 5            | 23      | 0     | 0.1  | 0      | n/a    |
| Archery (bow)         | Coilback (elite)            | 36.2         | 38.7      | 20 to 40   | 36           | 95      | 0     | 0.0  | 2      | n/a    |
| Archery (bow)         | Sand Hopper (critter)       | 2.7          | 3.3       | 1 to 4     | 2            | 24      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Shore Otter (critter)       | 4.2          | 4.6       | 1 to 4     | 1            | 25      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Shellback Tortoise (common) | 8.5          | 8.9       | 4 to 8     | 11           | 38      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Saltwisp (critter)          | 3.6          | 3.8       | 1 to 4     | 2            | 26      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Dune Jackal (common)        | 9.9          | 10.2      | 4 to 8     | 16           | 86      | 0     | 0.1  | 0      | n/a    |
| Archery (bow)         | Saltcrab (common)           | 8.5          | 9.2       | 4 to 8     | 9            | 43      | 0     | 0.1  | 0      | n/a    |
| Archery (bow)         | Brine Slug (common)         | 7.5          | 7.9       | 4 to 8     | 3            | 23      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Cliff Goat (common)         | 10.6         | 11.5      | 4 to 8     | 21           | 74      | 0     | 0.1  | 1      | n/a    |
| Archery (bow)         | Gull Raider (critter)       | 4.0          | 5.5       | 1 to 4     | 1            | 39      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Wreck Rat (critter)         | 3.4          | 3.7       | 1 to 4     | 3            | 25      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Kelp Lurker (common)        | 8.5          | 10.7      | 4 to 8     | 3            | 46      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Drowned Sailor (common)     | 8.1          | 9.0       | 4 to 8     | 11           | 44      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Storm Petrel (critter)      | 3.3          | 3.8       | 1 to 4     | 2            | 28      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Barnacle Brute (common)     | 7.8          | 9.4       | 4 to 8     | 9            | 28      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Razorbeak (common)          | 12.3         | 14.9      | 4 to 8     | 11           | 84      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Slagback (elite)            | 37.3         | 38.8      | 20 to 40   | 33           | 244     | 0     | 0.6  | 4      | n/a    |
| Archery (bow)         | Coral Crawler (common)      | 21.4         | 26.5      | 4 to 8     | 20           | 188     | 0     | 0.1  | 0      | n/a    |
| Archery (bow)         | Cave Shrieker (common)      | 7.2          | 8.8       | 4 to 8     | 3            | 46      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Fog Wolf Pup (critter)      | 3.1          | 3.6       | 1 to 4     | 2            | 28      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Meadow Hare (critter)       | 2.2          | 2.5       | 1 to 4     | 0            | 21      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Hedge Sparrow (critter)     | 1.9          | 3.5       | 1 to 4     | 0            | 28      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Moor Wisp (critter)         | 3.0          | 3.3       | 1 to 4     | 0            | 20      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Downs Ram (common)          | 8.0          | 9.2       | 4 to 8     | 3            | 74      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Grain Rat (critter)         | 1.6          | 1.9       | 1 to 4     | 1            | 18      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Fox (common)                | 9.2          | 19.2      | 4 to 8     | 2            | 106     | 0     | 0.0  | 0      | listed |
| Unarmed (cloth wraps) | Strawman (common)           | 5.8          | 7.4       | 4 to 8     | 1            | 55      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Burrow Mole (common)        | 6.5          | 7.3       | 4 to 8     | 1            | 66      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Thistle Wasp (critter)      | 2.4          | 5.5       | 1 to 4     | 1            | 34      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Barrow Bones (common)       | 7.0          | 7.3       | 4 to 8     | 2            | 55      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Reed Crab (common)          | 6.8          | 8.3       | 4 to 8     | 2            | 61      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Marsh Leech (common)        | 4.7          | 6.0       | 4 to 8     | 1            | 26      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Rubblet (common)            | 8.0          | 8.4       | 4 to 8     | 1            | 81      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Crag Hawk (common)          | 5.1          | 5.6       | 4 to 8     | 1            | 24      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Moorhound (common)          | 5.9          | 6.7       | 4 to 8     | 3            | 55      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Thornling Scout (common)    | 12.9         | 16.2      | 4 to 8     | 8            | 138     | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Hollowhorn (miniboss)       | 77.7         | 134.4     | 60 to 90   | 45           | 745     | 0     | 2.3  | 2      | ok     |
| Unarmed (cloth wraps) | Mossling (common)           | 5.7          | 9.0       | 4 to 8     | 2            | 74      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Spitbloom (common)          | 5.1          | 5.4       | 4 to 8     | 0            | 26      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Bramble Boar (common)       | 9.0          | 11.8      | 4 to 8     | 6            | 105     | 0     | 0.0  | 0      | listed |
| Unarmed (cloth wraps) | Thornling (common)          | 12.6         | 13.9      | 4 to 8     | 19           | 178     | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Fogcap (common)             | 8.1          | 9.4       | 4 to 8     | 3            | 86      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Cinderback Boar (common)    | 13.1         | 18.1      | 4 to 8     | 14           | 186     | 0     | 0.1  | 0      | n/a    |
| Unarmed (cloth wraps) | Old Bramblehide (miniboss)  | 80.9         | 148.6     | 60 to 90   | 46           | 621     | 0     | 2.3  | 2      | n/a    |
| Unarmed (cloth wraps) | Moss Deer (common)          | 6.3          | 7.4       | 4 to 8     | 2            | 53      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Nutcache Squirrel (critter) | 3.1          | 8.1       | 1 to 4     | 1            | 36      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Willow Wisp (critter)       | 3.5          | 3.8       | 1 to 4     | 0            | 23      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Lantern Moth (critter)      | 2.4          | 3.9       | 1 to 4     | 1            | 29      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Barkback Beetle (common)    | 11.2         | 12.1      | 4 to 8     | 7            | 139     | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Hollow Owl (common)         | 7.0          | 9.3       | 4 to 8     | 1            | 28      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Root Weasel (common)        | 9.4          | 14.4      | 4 to 8     | 6            | 85      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Mire Toad (common)          | 10.4         | 11.8      | 4 to 8     | 9            | 85      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Pale Crayfish (common)      | 11.0         | 11.9      | 4 to 8     | 7            | 129     | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Stumpwalker (common)        | 8.4          | 8.9       | 4 to 8     | 6            | 70      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Sporeling (critter)         | 2.5          | 2.8       | 1 to 4     | 2            | 21      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Fog Wolf (common)           | 8.5          | 9.6       | 4 to 8     | 6            | 79      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Briar Lynx (common)         | 9.7          | 18.0      | 4 to 8     | 10           | 86      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Gloom Spider (common)       | 8.9          | 10.2      | 4 to 8     | 9            | 78      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Sinkfly (critter)           | 2.2          | 2.6       | 1 to 4     | 2            | 20      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Mireling (elite)            | 49.2         | 53.6      | 20 to 40   | 46           | 563     | 0     | 0.8  | 2      | n/a    |
| Unarmed (cloth wraps) | Driftgull (critter)         | 2.4          | 3.9       | 1 to 4     | 1            | 28      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Rootling (common)           | 6.8          | 8.3       | 4 to 8     | 4            | 70      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Hush Bat (critter)          | 2.8          | 4.0       | 1 to 4     | 1            | 26      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Greymaw (miniboss)          | 119.2        | 175.4     | 60 to 90   | 80           | 1379    | 0     | 4.7  | 10     | n/a    |
| Unarmed (cloth wraps) | the Mothwife (miniboss)     | 125.1        | 130.9     | 60 to 90   | 34           | 1688    | 0     | 1.3  | 0      | n/a    |
| Unarmed (cloth wraps) | Mother Gloom (miniboss)     | 129.0        | 131.6     | 60 to 90   | 83           | 1900    | 0     | 5.4  | 11     | n/a    |
| Unarmed (cloth wraps) | the Canopy Talon (miniboss) | 141.4        | 154.8     | 60 to 90   | 72           | 2281    | 0     | 4.9  | 5      | n/a    |
| Unarmed (cloth wraps) | the Veiled Stag (boss)      | never        | never     | 180 to 300 | 62           | 978     | 0     | 3.5  | 8      | n/a    |
| Unarmed (cloth wraps) | Reef Eel (common)           | 10.3         | 11.6      | 4 to 8     | 17           | 86      | 0     | 0.1  | 0      | n/a    |
| Unarmed (cloth wraps) | Jellyfloat (common)         | 7.7          | 9.4       | 4 to 8     | 7            | 70      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Reef Shark (elite)          | 37.3         | 38.2      | 20 to 40   | 35           | 338     | 0     | 0.1  | 1      | n/a    |
| Unarmed (cloth wraps) | Coilback (elite)            | 59.1         | 61.0      | 20 to 40   | 68           | 455     | 0     | 0.8  | 9      | n/a    |
| Unarmed (cloth wraps) | Sand Hopper (critter)       | 2.4          | 2.7       | 1 to 4     | 2            | 21      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Shore Otter (critter)       | 6.8          | 12.3      | 1 to 4     | 2            | 63      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Shellback Tortoise (common) | 10.9         | 11.9      | 4 to 8     | 12           | 90      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Saltwisp (critter)          | 3.9          | 5.4       | 1 to 4     | 0            | 25      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Dune Jackal (common)        | 10.7         | 11.1      | 4 to 8     | 16           | 90      | 0     | 0.2  | 0      | n/a    |
| Unarmed (cloth wraps) | Saltcrab (common)           | 9.7          | 10.9      | 4 to 8     | 9            | 75      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Brine Slug (common)         | 9.4          | 10.9      | 4 to 8     | 7            | 83      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Cliff Goat (common)         | 11.4         | 11.8      | 4 to 8     | 21           | 81      | 0     | 0.3  | 0      | n/a    |
| Unarmed (cloth wraps) | Gull Raider (critter)       | 3.3          | 5.8       | 1 to 4     | 2            | 34      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Wreck Rat (critter)         | 3.2          | 3.5       | 1 to 4     | 3            | 21      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Kelp Lurker (common)        | 10.1         | 13.7      | 4 to 8     | 13           | 89      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Drowned Sailor (common)     | 9.7          | 10.6      | 4 to 8     | 9            | 71      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Storm Petrel (critter)      | 2.8          | 4.4       | 1 to 4     | 2            | 25      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Barnacle Brute (common)     | 10.7         | 11.8      | 4 to 8     | 6            | 86      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Razorbeak (common)          | 10.1         | 14.2      | 4 to 8     | 10           | 58      | 0     | 0.1  | 0      | n/a    |
| Unarmed (cloth wraps) | Slagback (elite)            | 55.3         | 58.4      | 20 to 40   | 72           | 421     | 0     | 1.1  | 9      | n/a    |
| Unarmed (cloth wraps) | Coral Crawler (common)      | 9.4          | 10.8      | 4 to 8     | 13           | 83      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Cave Shrieker (common)      | 7.5          | 9.0       | 4 to 8     | 4            | 48      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Fog Wolf Pup (critter)      | 2.5          | 2.7       | 1 to 4     | 2            | 18      | 0     | 0.0  | 0      | n/a    |
| Ember (fire)          | Meadow Hare (critter)       | 1.9          | 2.2       | 1 to 4     | 0            | 28      | 47    | 0.0  | 0      | ok     |
| Ember (fire)          | Hedge Sparrow (critter)     | 1.8          | 2.3       | 1 to 4     | 0            | 15      | 47    | 0.0  | 0      | ok     |
| Ember (fire)          | Moor Wisp (critter)         | 2.3          | 2.6       | 1 to 4     | 1            | 24      | 73    | 0.0  | 0      | ok     |
| Ember (fire)          | Downs Ram (common)          | 6.6          | 7.1       | 4 to 8     | 2            | 35      | 125   | 0.4  | 0      | ok     |
| Ember (fire)          | Grain Rat (critter)         | 1.3          | 1.5       | 1 to 4     | 0            | 13      | 35    | 0.0  | 0      | ok     |
| Ember (fire)          | Fox (common)                | 4.1          | 4.7       | 4 to 8     | 1            | 25      | 87    | 0.1  | 0      | ok     |
| Ember (fire)          | Strawman (common)           | 5.4          | 5.8       | 4 to 8     | 1            | 23      | 95    | 0.0  | 0      | ok     |
| Ember (fire)          | Burrow Mole (common)        | 13.3         | 21.6      | 4 to 8     | 5            | 120     | 248   | 2.9  | 0      | listed |
| Ember (fire)          | Thistle Wasp (critter)      | 2.5          | 2.7       | 1 to 4     | 0            | 25      | 74    | 0.0  | 0      | ok     |
| Ember (fire)          | Barrow Bones (common)       | 6.1          | 6.6       | 4 to 8     | 1            | 41      | 115   | 0.1  | 0      | ok     |
| Ember (fire)          | Reed Crab (common)          | 6.1          | 7.7       | 4 to 8     | 1            | 25      | 125   | 0.1  | 0      | ok     |
| Ember (fire)          | Marsh Leech (common)        | 4.4          | 5.1       | 4 to 8     | 1            | 21      | 89    | 0.0  | 0      | ok     |
| Ember (fire)          | Rubblet (common)            | 6.4          | 7.1       | 4 to 8     | 2            | 25      | 124   | 0.2  | 0      | ok     |
| Ember (fire)          | Crag Hawk (common)          | 5.5          | 7.6       | 4 to 8     | 2            | 24      | 102   | 0.3  | 0      | ok     |
| Ember (fire)          | Moorhound (common)          | 5.1          | 5.9       | 4 to 8     | 1            | 30      | 94    | 0.1  | 0      | ok     |
| Ember (fire)          | Thornling Scout (common)    | 4.7          | 5.6       | 4 to 8     | 1            | 28      | 91    | 0.1  | 0      | n/a    |
| Ember (fire)          | Hollowhorn (miniboss)       | 56.5         | 62.0      | 60 to 90   | 31           | 415     | 617   | 6.5  | 0      | listed |
| Ember (fire)          | Mossling (common)           | 5.2          | 5.3       | 4 to 8     | 1            | 49      | 90    | 0.1  | 0      | ok     |
| Ember (fire)          | Spitbloom (common)          | 5.7          | 6.3       | 4 to 8     | 1            | 41      | 97    | 0.0  | 0      | ok     |
| Ember (fire)          | Bramble Boar (common)       | 7.0          | 7.4       | 4 to 8     | 3            | 73      | 119   | 0.6  | 0      | ok     |
| Ember (fire)          | Thornling (common)          | 8.0          | 8.6       | 4 to 8     | 6            | 59      | 140   | 0.9  | 0      | n/a    |
| Ember (fire)          | Fogcap (common)             | 7.4          | 10.4      | 4 to 8     | 3            | 89      | 131   | 0.8  | 0      | n/a    |
| Ember (fire)          | Cinderback Boar (common)    | 7.3          | 7.7       | 4 to 8     | 6            | 79      | 126   | 0.9  | 0      | n/a    |
| Ember (fire)          | Old Bramblehide (miniboss)  | 85.1         | 158.6     | 60 to 90   | 42           | 828     | 932   | 7.8  | 2      | n/a    |
| Ember (fire)          | Moss Deer (common)          | 6.2          | 6.5       | 4 to 8     | 7            | 34      | 114   | 0.1  | 0      | n/a    |
| Ember (fire)          | Nutcache Squirrel (critter) | 2.8          | 2.9       | 1 to 4     | 1            | 26      | 74    | 0.0  | 0      | n/a    |
| Ember (fire)          | Willow Wisp (critter)       | 2.8          | 2.8       | 1 to 4     | 1            | 24      | 73    | 0.0  | 0      | n/a    |
| Ember (fire)          | Lantern Moth (critter)      | 2.6          | 2.8       | 1 to 4     | 1            | 26      | 72    | 0.0  | 0      | n/a    |
| Ember (fire)          | Barkback Beetle (common)    | 7.5          | 8.1       | 4 to 8     | 6            | 39      | 131   | 0.8  | 0      | n/a    |
| Ember (fire)          | Hollow Owl (common)         | 9.2          | 10.9      | 4 to 8     | 4            | 64      | 171   | 1.4  | 0      | n/a    |
| Ember (fire)          | Root Weasel (common)        | 6.2          | 6.5       | 4 to 8     | 2            | 29      | 122   | 0.3  | 0      | n/a    |
| Ember (fire)          | Mire Toad (common)          | 8.8          | 9.8       | 4 to 8     | 2            | 59      | 161   | 1.1  | 0      | n/a    |
| Ember (fire)          | Pale Crayfish (common)      | 8.0          | 9.7       | 4 to 8     | 3            | 39      | 138   | 0.8  | 0      | n/a    |
| Ember (fire)          | Stumpwalker (common)        | 7.0          | 7.5       | 4 to 8     | 9            | 33      | 124   | 0.7  | 0      | n/a    |
| Ember (fire)          | Sporeling (critter)         | 2.7          | 3.2       | 1 to 4     | 0            | 31      | 69    | 0.0  | 0      | n/a    |
| Ember (fire)          | Fog Wolf (common)           | 7.6          | 8.3       | 4 to 8     | 5            | 49      | 139   | 1.0  | 0      | n/a    |
| Ember (fire)          | Briar Lynx (common)         | 6.6          | 7.1       | 4 to 8     | 3            | 21      | 130   | 0.1  | 0      | n/a    |
| Ember (fire)          | Gloom Spider (common)       | 8.2          | 8.9       | 4 to 8     | 8            | 46      | 149   | 0.9  | 0      | n/a    |
| Ember (fire)          | Sinkfly (critter)           | 2.2          | 2.4       | 1 to 4     | 1            | 19      | 55    | 0.0  | 0      | n/a    |
| Ember (fire)          | Mireling (elite)            | 38.2         | 41.9      | 20 to 40   | 44           | 168     | 475   | 5.7  | 5      | n/a    |
| Ember (fire)          | Driftgull (critter)         | 2.5          | 2.7       | 1 to 4     | 1            | 26      | 74    | 0.0  | 0      | n/a    |
| Ember (fire)          | Rootling (common)           | 13.2         | 26.0      | 4 to 8     | 14           | 123     | 242   | 2.9  | 0      | n/a    |
| Ember (fire)          | Hush Bat (critter)          | 2.6          | 2.7       | 1 to 4     | 1            | 26      | 73    | 0.0  | 0      | n/a    |
| Ember (fire)          | Greymaw (miniboss)          | 98.2         | 109.0     | 60 to 90   | 63           | 656     | 862   | 7.7  | 3      | n/a    |
| Ember (fire)          | the Mothwife (miniboss)     | 127.1        | 133.2     | 60 to 90   | 52           | 1725    | 961   | 9.1  | 1      | n/a    |
| Ember (fire)          | Mother Gloom (miniboss)     | 92.4         | 96.5      | 60 to 90   | 43           | 860     | 812   | 6.8  | 1      | n/a    |
| Ember (fire)          | the Canopy Talon (miniboss) | 107.5        | 112.4     | 60 to 90   | 33           | 973     | 910   | 6.7  | 0      | n/a    |
| Ember (fire)          | the Veiled Stag (boss)      | never        | never     | 180 to 300 | 62           | 1260    | 1425  | 8.4  | 6      | n/a    |
| Ember (fire)          | Reef Eel (common)           | 8.2          | 10.3      | 4 to 8     | 6            | 23      | 140   | 0.8  | 0      | n/a    |
| Ember (fire)          | Jellyfloat (common)         | 6.6          | 7.2       | 4 to 8     | 1            | 28      | 129   | 0.2  | 0      | n/a    |
| Ember (fire)          | Reef Shark (elite)          | 29.6         | 31.6      | 20 to 40   | 6            | 23      | 408   | 4.5  | 0      | n/a    |
| Ember (fire)          | Coilback (elite)            | 52.7         | 53.6      | 20 to 40   | 56           | 173     | 543   | 5.5  | 7      | n/a    |
| Ember (fire)          | Sand Hopper (critter)       | 2.6          | 2.8       | 1 to 4     | 2            | 29      | 70    | 0.0  | 0      | n/a    |
| Ember (fire)          | Shore Otter (critter)       | 3.4          | 4.0       | 1 to 4     | 1            | 28      | 79    | 0.0  | 0      | n/a    |
| Ember (fire)          | Shellback Tortoise (common) | 8.0          | 8.6       | 4 to 8     | 3            | 23      | 139   | 0.8  | 0      | n/a    |
| Ember (fire)          | Saltwisp (critter)          | 2.8          | 2.9       | 1 to 4     | 2            | 25      | 73    | 0.0  | 0      | n/a    |
| Ember (fire)          | Dune Jackal (common)        | 9.6          | 10.9      | 4 to 8     | 10           | 71      | 163   | 1.4  | 0      | n/a    |
| Ember (fire)          | Saltcrab (common)           | 8.6          | 9.3       | 4 to 8     | 3            | 34      | 144   | 0.8  | 0      | n/a    |
| Ember (fire)          | Brine Slug (common)         | 8.0          | 8.7       | 4 to 8     | 1            | 23      | 142   | 1.0  | 0      | n/a    |
| Ember (fire)          | Cliff Goat (common)         | 10.3         | 11.4      | 4 to 8     | 12           | 48      | 163   | 1.4  | 0      | n/a    |
| Ember (fire)          | Gull Raider (critter)       | 3.2          | 3.8       | 1 to 4     | 1            | 25      | 78    | 0.0  | 0      | n/a    |
| Ember (fire)          | Wreck Rat (critter)         | 3.0          | 3.3       | 1 to 4     | 2            | 29      | 76    | 0.0  | 0      | n/a    |
| Ember (fire)          | Kelp Lurker (common)        | 9.3          | 10.9      | 4 to 8     | 3            | 43      | 163   | 1.2  | 0      | n/a    |
| Ember (fire)          | Drowned Sailor (common)     | 8.8          | 10.1      | 4 to 8     | 8            | 54      | 160   | 0.9  | 0      | n/a    |
| Ember (fire)          | Storm Petrel (critter)      | 3.2          | 3.2       | 1 to 4     | 1            | 28      | 76    | 0.0  | 0      | n/a    |
| Ember (fire)          | Barnacle Brute (common)     | 8.7          | 9.6       | 4 to 8     | 7            | 20      | 161   | 0.8  | 0      | n/a    |
| Ember (fire)          | Razorbeak (common)          | 11.7         | 14.7      | 4 to 8     | 9            | 80      | 214   | 2.1  | 0      | n/a    |
| Ember (fire)          | Slagback (elite)            | 44.8         | 48.3      | 20 to 40   | 27           | 271     | 536   | 6.2  | 2      | n/a    |
| Ember (fire)          | Coral Crawler (common)      | 17.3         | 23.6      | 4 to 8     | 40           | 123     | 292   | 3.7  | 0      | n/a    |
| Ember (fire)          | Cave Shrieker (common)      | 6.4          | 7.2       | 4 to 8     | 3            | 30      | 122   | 0.3  | 0      | n/a    |
| Ember (fire)          | Fog Wolf Pup (critter)      | 2.6          | 3.0       | 1 to 4     | 1            | 24      | 72    | 0.0  | 0      | n/a    |
| Tide (water)          | Meadow Hare (critter)       | 2.0          | 2.2       | 1 to 4     | 1            | 21      | 42    | 0.0  | 0      | ok     |
| Tide (water)          | Hedge Sparrow (critter)     | 2.1          | 2.3       | 1 to 4     | 0            | 21      | 35    | 0.0  | 0      | ok     |
| Tide (water)          | Moor Wisp (critter)         | 2.2          | 2.9       | 1 to 4     | 1            | 24      | 44    | 0.0  | 0      | ok     |
| Tide (water)          | Downs Ram (common)          | 7.6          | 9.1       | 4 to 8     | 3            | 58      | 111   | 0.0  | 0      | ok     |
| Tide (water)          | Grain Rat (critter)         | 0.8          | 1.3       | 1 to 4     | 0            | 8       | 22    | 0.0  | 0      | ok     |
| Tide (water)          | Fox (common)                | 4.7          | 5.9       | 4 to 8     | 1            | 31      | 75    | 0.0  | 0      | ok     |
| Tide (water)          | Strawman (common)           | 6.0          | 7.8       | 4 to 8     | 2            | 51      | 98    | 0.1  | 0      | ok     |
| Tide (water)          | Burrow Mole (common)        | 11.2         | 15.0      | 4 to 8     | 4            | 94      | 164   | 1.1  | 0      | listed |
| Tide (water)          | Thistle Wasp (critter)      | 2.3          | 2.5       | 1 to 4     | 1            | 23      | 46    | 0.0  | 0      | ok     |
| Tide (water)          | Barrow Bones (common)       | 6.5          | 7.8       | 4 to 8     | 4            | 49      | 95    | 0.1  | 0      | ok     |
| Tide (water)          | Reed Crab (common)          | 8.0          | 9.1       | 4 to 8     | 2            | 49      | 117   | 0.3  | 0      | ok     |
| Tide (water)          | Marsh Leech (common)        | 4.6          | 5.4       | 4 to 8     | 1            | 28      | 72    | 0.0  | 0      | ok     |
| Tide (water)          | Rubblet (common)            | 7.3          | 8.3       | 4 to 8     | 2            | 41      | 109   | 0.1  | 0      | ok     |
| Tide (water)          | Crag Hawk (common)          | 6.1          | 7.2       | 4 to 8     | 3            | 28      | 92    | 0.1  | 0      | ok     |
| Tide (water)          | Moorhound (common)          | 5.6          | 7.5       | 4 to 8     | 5            | 49      | 89    | 0.0  | 0      | ok     |
| Tide (water)          | Thornling Scout (common)    | 5.8          | 6.4       | 4 to 8     | 3            | 46      | 76    | 0.0  | 0      | n/a    |
| Tide (water)          | Hollowhorn (miniboss)       | 58.7         | 64.2      | 60 to 90   | 43           | 588     | 609   | 6.7  | 0      | listed |
| Tide (water)          | Mossling (common)           | 5.4          | 6.8       | 4 to 8     | 3            | 43      | 78    | 0.0  | 0      | ok     |
| Tide (water)          | Spitbloom (common)          | 7.4          | 9.8       | 4 to 8     | 2            | 65      | 110   | 0.2  | 0      | ok     |
| Tide (water)          | Bramble Boar (common)       | 8.3          | 9.1       | 4 to 8     | 4            | 104     | 99    | 0.0  | 0      | ok     |
| Tide (water)          | Thornling (common)          | 9.5          | 10.9      | 4 to 8     | 9            | 85      | 128   | 0.3  | 0      | n/a    |
| Tide (water)          | Fogcap (common)             | 8.4          | 9.8       | 4 to 8     | 7            | 95      | 118   | 0.5  | 0      | n/a    |
| Tide (water)          | Cinderback Boar (common)    | 8.5          | 10.4      | 4 to 8     | 9            | 90      | 114   | 0.3  | 0      | n/a    |
| Tide (water)          | Old Bramblehide (miniboss)  | 97.7         | 200.6     | 60 to 90   | 61           | 1174    | 847   | 8.9  | 2      | n/a    |
| Tide (water)          | Moss Deer (common)          | 7.1          | 7.9       | 4 to 8     | 4            | 75      | 103   | 0.0  | 0      | n/a    |
| Tide (water)          | Nutcache Squirrel (critter) | 2.9          | 3.2       | 1 to 4     | 1            | 20      | 43    | 0.0  | 0      | n/a    |
| Tide (water)          | Willow Wisp (critter)       | 3.9          | 4.7       | 1 to 4     | 2            | 49      | 57    | 0.0  | 0      | n/a    |
| Tide (water)          | Lantern Moth (critter)      | 2.5          | 2.7       | 1 to 4     | 1            | 21      | 46    | 0.0  | 0      | n/a    |
| Tide (water)          | Barkback Beetle (common)    | 9.3          | 10.3      | 4 to 8     | 4            | 66      | 127   | 0.2  | 0      | n/a    |
| Tide (water)          | Hollow Owl (common)         | 11.9         | 15.6      | 4 to 8     | 4            | 99      | 175   | 1.4  | 0      | n/a    |
| Tide (water)          | Root Weasel (common)        | 6.0          | 8.2       | 4 to 8     | 6            | 31      | 90    | 0.0  | 0      | n/a    |
| Tide (water)          | Mire Toad (common)          | 10.4         | 11.6      | 4 to 8     | 3            | 75      | 134   | 0.5  | 0      | n/a    |
| Tide (water)          | Pale Crayfish (common)      | 9.7          | 12.0      | 4 to 8     | 4            | 66      | 138   | 0.4  | 0      | n/a    |
| Tide (water)          | Stumpwalker (common)        | 8.1          | 9.4       | 4 to 8     | 4            | 63      | 123   | 0.4  | 0      | n/a    |
| Tide (water)          | Sporeling (critter)         | 2.3          | 2.9       | 1 to 4     | 1            | 25      | 49    | 0.0  | 0      | n/a    |
| Tide (water)          | Fog Wolf (common)           | 8.7          | 9.7       | 4 to 8     | 11           | 70      | 116   | 0.1  | 0      | n/a    |
| Tide (water)          | Briar Lynx (common)         | 7.9          | 11.0      | 4 to 8     | 9            | 50      | 116   | 0.2  | 0      | n/a    |
| Tide (water)          | Gloom Spider (common)       | 9.3          | 10.9      | 4 to 8     | 12           | 73      | 128   | 0.2  | 0      | n/a    |
| Tide (water)          | Sinkfly (critter)           | 2.0          | 2.8       | 1 to 4     | 1            | 23      | 47    | 0.0  | 0      | n/a    |
| Tide (water)          | Mireling (elite)            | 41.9         | 46.8      | 20 to 40   | 53           | 274     | 451   | 5.5  | 6      | n/a    |
| Tide (water)          | Driftgull (critter)         | 2.2          | 2.5       | 1 to 4     | 1            | 20      | 43    | 0.0  | 0      | n/a    |
| Tide (water)          | Rootling (common)           | 15.1         | 19.3      | 4 to 8     | 9            | 138     | 212   | 1.9  | 0      | n/a    |
| Tide (water)          | Hush Bat (critter)          | 2.5          | 2.8       | 1 to 4     | 1            | 23      | 50    | 0.0  | 0      | n/a    |
| Tide (water)          | Greymaw (miniboss)          | 100.2        | 103.3     | 60 to 90   | 82           | 996     | 885   | 11.6 | 10     | n/a    |
| Tide (water)          | the Mothwife (miniboss)     | 142.8        | 150.2     | 60 to 90   | 58           | 1946    | 957   | 8.0  | 3      | n/a    |
| Tide (water)          | Mother Gloom (miniboss)     | 91.5         | 98.5      | 60 to 90   | 27           | 909     | 776   | 6.5  | 0      | n/a    |
| Tide (water)          | the Canopy Talon (miniboss) | 115.2        | 180.7     | 60 to 90   | 30           | 1308    | 976   | 6.8  | 0      | n/a    |
| Tide (water)          | the Veiled Stag (boss)      | never        | never     | 180 to 300 | 69           | 1572    | 1357  | 11.3 | 5      | n/a    |
| Tide (water)          | Reef Eel (common)           | 9.7          | 10.8      | 4 to 8     | 3            | 25      | 131   | 0.0  | 0      | n/a    |
| Tide (water)          | Jellyfloat (common)         | 8.1          | 9.1       | 4 to 8     | 4            | 26      | 117   | 0.0  | 0      | n/a    |
| Tide (water)          | Reef Shark (elite)          | 30.4         | 31.1      | 20 to 40   | 8            | 54      | 411   | 4.6  | 0      | n/a    |
| Tide (water)          | Coilback (elite)            | 52.3         | 60.4      | 20 to 40   | 71           | 226     | 464   | 4.8  | 10     | n/a    |
| Tide (water)          | Sand Hopper (critter)       | 2.2          | 2.7       | 1 to 4     | 3            | 21      | 46    | 0.0  | 0      | n/a    |
| Tide (water)          | Shore Otter (critter)       | 3.8          | 4.3       | 1 to 4     | 2            | 23      | 57    | 0.0  | 0      | n/a    |
| Tide (water)          | Shellback Tortoise (common) | 9.8          | 11.6      | 4 to 8     | 6            | 48      | 135   | 0.4  | 0      | n/a    |
| Tide (water)          | Saltwisp (critter)          | 4.4          | 5.5       | 1 to 4     | 2            | 48      | 64    | 0.0  | 0      | n/a    |
| Tide (water)          | Dune Jackal (common)        | 11.4         | 13.0      | 4 to 8     | 20           | 116     | 157   | 1.0  | 0      | n/a    |
| Tide (water)          | Saltcrab (common)           | 10.5         | 12.8      | 4 to 8     | 11           | 61      | 144   | 0.7  | 0      | n/a    |
| Tide (water)          | Brine Slug (common)         | 10.2         | 11.0      | 4 to 8     | 4            | 51      | 133   | 0.4  | 0      | n/a    |
| Tide (water)          | Cliff Goat (common)         | 12.0         | 13.8      | 4 to 8     | 17           | 106     | 166   | 1.1  | 0      | n/a    |
| Tide (water)          | Gull Raider (critter)       | 4.2          | 5.1       | 1 to 4     | 2            | 43      | 65    | 0.0  | 0      | n/a    |
| Tide (water)          | Wreck Rat (critter)         | 3.0          | 3.8       | 1 to 4     | 3            | 23      | 52    | 0.0  | 0      | n/a    |
| Tide (water)          | Kelp Lurker (common)        | 11.0         | 13.3      | 4 to 8     | 4            | 64      | 151   | 0.9  | 0      | n/a    |
| Tide (water)          | Drowned Sailor (common)     | 10.3         | 10.9      | 4 to 8     | 11           | 64      | 137   | 0.7  | 0      | n/a    |
| Tide (water)          | Storm Petrel (critter)      | 3.1          | 3.6       | 1 to 4     | 2            | 25      | 53    | 0.0  | 0      | n/a    |
| Tide (water)          | Barnacle Brute (common)     | 11.2         | 12.4      | 4 to 8     | 7            | 56      | 149   | 0.9  | 0      | n/a    |
| Tide (water)          | Razorbeak (common)          | 14.3         | 17.9      | 4 to 8     | 15           | 109     | 197   | 1.7  | 0      | n/a    |
| Tide (water)          | Slagback (elite)            | 51.4         | 56.0      | 20 to 40   | 39           | 500     | 548   | 6.7  | 3      | n/a    |
| Tide (water)          | Coral Crawler (common)      | 19.9         | 25.6      | 4 to 8     | 14           | 165     | 272   | 2.8  | 0      | n/a    |
| Tide (water)          | Cave Shrieker (common)      | 8.9          | 10.9      | 4 to 8     | 5            | 63      | 121   | 0.3  | 0      | n/a    |
| Tide (water)          | Fog Wolf Pup (critter)      | 2.2          | 2.9       | 1 to 4     | 1            | 25      | 49    | 0.0  | 0      | n/a    |
| Stone (earth)         | Meadow Hare (critter)       | 1.5          | 1.9       | 1 to 4     | 0            | 3       | 35    | 0.0  | 0      | ok     |
| Stone (earth)         | Hedge Sparrow (critter)     | 0.9          | 1.3       | 1 to 4     | 0            | 3       | 35    | 0.0  | 0      | ok     |
| Stone (earth)         | Moor Wisp (critter)         | 1.5          | 1.5       | 1 to 4     | 0            | 0       | 35    | 0.0  | 0      | ok     |
| Stone (earth)         | Downs Ram (common)          | 7.7          | 8.3       | 4 to 8     | 4            | 46      | 72    | 0.0  | 0      | ok     |
| Stone (earth)         | Grain Rat (critter)         | 0.9          | 1.3       | 1 to 4     | 0            | 3       | 35    | 0.0  | 0      | ok     |
| Stone (earth)         | Fox (common)                | 3.9          | 4.9       | 4 to 8     | 0            | 8       | 35    | 0.0  | 0      | ok     |
| Stone (earth)         | Strawman (common)           | 6.0          | 6.9       | 4 to 8     | 1            | 36      | 61    | 0.0  | 0      | ok     |
| Stone (earth)         | Burrow Mole (common)        | 5.0          | 7.2       | 4 to 8     | 2            | 33      | 68    | 0.0  | 0      | ok     |
| Stone (earth)         | Thistle Wasp (critter)      | 1.5          | 1.9       | 1 to 4     | 0            | 4       | 35    | 0.0  | 0      | ok     |
| Stone (earth)         | Barrow Bones (common)       | 6.4          | 6.8       | 4 to 8     | 1            | 49      | 58    | 0.0  | 0      | ok     |
| Stone (earth)         | Reed Crab (common)          | 7.0          | 8.6       | 4 to 8     | 3            | 45      | 72    | 0.0  | 0      | ok     |
| Stone (earth)         | Marsh Leech (common)        | 3.9          | 3.9       | 4 to 8     | 0            | 1       | 35    | 0.0  | 0      | ok     |
| Stone (earth)         | Rubblet (common)            | 7.9          | 9.0       | 4 to 8     | 3            | 61      | 67    | 0.0  | 0      | ok     |
| Stone (earth)         | Crag Hawk (common)          | 3.9          | 4.9       | 4 to 8     | 0            | 5       | 40    | 0.0  | 0      | ok     |
| Stone (earth)         | Moorhound (common)          | 5.5          | 6.4       | 4 to 8     | 1            | 39      | 44    | 0.0  | 0      | ok     |
| Stone (earth)         | Thornling Scout (common)    | 5.4          | 7.8       | 4 to 8     | 2            | 40      | 72    | 0.1  | 0      | n/a    |
| Stone (earth)         | Hollowhorn (miniboss)       | 65.5         | 142.3     | 60 to 90   | 68           | 790     | 624   | 4.5  | 3      | ok     |
| Stone (earth)         | Mossling (common)           | 5.3          | 5.9       | 4 to 8     | 1            | 38      | 49    | 0.0  | 0      | ok     |
| Stone (earth)         | Spitbloom (common)          | 4.5          | 5.5       | 4 to 8     | 0            | 5       | 40    | 0.0  | 0      | ok     |
| Stone (earth)         | Bramble Boar (common)       | 7.0          | 9.1       | 4 to 8     | 4            | 71      | 67    | 0.0  | 0      | ok     |
| Stone (earth)         | Thornling (common)          | 10.1         | 11.9      | 4 to 8     | 5            | 103     | 86    | 0.0  | 0      | n/a    |
| Stone (earth)         | Fogcap (common)             | 7.2          | 7.8       | 4 to 8     | 1            | 55      | 67    | 0.0  | 0      | n/a    |
| Stone (earth)         | Cinderback Boar (common)    | 8.5          | 10.0      | 4 to 8     | 13           | 93      | 86    | 0.1  | 0      | n/a    |
| Stone (earth)         | Old Bramblehide (miniboss)  | 101.1        | 151.1     | 60 to 90   | 94           | 940     | 746   | 7.8  | 17     | n/a    |
| Stone (earth)         | Moss Deer (common)          | 6.4          | 8.7       | 4 to 8     | 2            | 46      | 61    | 0.0  | 0      | n/a    |
| Stone (earth)         | Nutcache Squirrel (critter) | 2.1          | 2.5       | 1 to 4     | 0            | 3       | 35    | 0.0  | 0      | n/a    |
| Stone (earth)         | Willow Wisp (critter)       | 2.1          | 2.1       | 1 to 4     | 0            | 0       | 35    | 0.0  | 0      | n/a    |
| Stone (earth)         | Lantern Moth (critter)      | 1.5          | 1.9       | 1 to 4     | 0            | 3       | 35    | 0.0  | 0      | n/a    |
| Stone (earth)         | Barkback Beetle (common)    | 9.5          | 10.1      | 4 to 8     | 5            | 74      | 87    | 0.0  | 0      | n/a    |
| Stone (earth)         | Hollow Owl (common)         | 6.4          | 8.1       | 4 to 8     | 0            | 10      | 63    | 0.0  | 0      | n/a    |
| Stone (earth)         | Root Weasel (common)        | 5.1          | 6.2       | 4 to 8     | 0            | 3       | 37    | 0.0  | 0      | n/a    |
| Stone (earth)         | Mire Toad (common)          | 8.5          | 10.4      | 4 to 8     | 1            | 45      | 75    | 0.0  | 0      | n/a    |
| Stone (earth)         | Pale Crayfish (common)      | 9.0          | 10.7      | 4 to 8     | 5            | 69      | 79    | 0.0  | 0      | n/a    |
| Stone (earth)         | Stumpwalker (common)        | 8.5          | 9.0       | 4 to 8     | 9            | 64      | 70    | 0.0  | 0      | n/a    |
| Stone (earth)         | Sporeling (critter)         | 2.1          | 2.5       | 1 to 4     | 0            | 4       | 35    | 0.0  | 0      | n/a    |
| Stone (earth)         | Fog Wolf (common)           | 8.2          | 8.5       | 4 to 8     | 3            | 53      | 63    | 0.0  | 0      | n/a    |
| Stone (earth)         | Briar Lynx (common)         | 5.7          | 7.7       | 4 to 8     | 0            | 6       | 42    | 0.0  | 0      | n/a    |
| Stone (earth)         | Gloom Spider (common)       | 7.8          | 8.3       | 4 to 8     | 1            | 34      | 67    | 0.0  | 0      | n/a    |
| Stone (earth)         | Sinkfly (critter)           | 1.5          | 1.9       | 1 to 4     | 0            | 3       | 35    | 0.0  | 0      | n/a    |
| Stone (earth)         | Mireling (elite)            | 41.2         | 43.9      | 20 to 40   | 44           | 324     | 268   | 0.2  | 3      | n/a    |
| Stone (earth)         | Driftgull (critter)         | 1.5          | 1.9       | 1 to 4     | 0            | 3       | 35    | 0.0  | 0      | n/a    |
| Stone (earth)         | Rootling (common)           | 5.4          | 6.9       | 4 to 8     | 4            | 36      | 70    | 0.0  | 0      | n/a    |
| Stone (earth)         | Hush Bat (critter)          | 1.5          | 1.9       | 1 to 4     | 0            | 3       | 35    | 0.0  | 0      | n/a    |
| Stone (earth)         | Greymaw (miniboss)          | 96.9         | 98.1      | 60 to 90   | 95           | 950     | 650   | 6.4  | 17     | n/a    |
| Stone (earth)         | the Mothwife (miniboss)     | 110.7        | 118.7     | 60 to 90   | 58           | 1403    | 776   | 3.8  | 1      | n/a    |
| Stone (earth)         | Mother Gloom (miniboss)     | 116.3        | 121.4     | 60 to 90   | 70           | 1888    | 776   | 5.6  | 5      | n/a    |
| Stone (earth)         | the Canopy Talon (miniboss) | 114.0        | 177.9     | 60 to 90   | 50           | 1739    | 806   | 2.8  | 1      | n/a    |
| Stone (earth)         | the Veiled Stag (boss)      | never        | never     | 180 to 300 | 99           | 864     | 740   | 6.5  | 19     | n/a    |
| Stone (earth)         | Reef Eel (common)           | 9.7          | 10.6      | 4 to 8     | 8            | 51      | 87    | 0.0  | 0      | n/a    |
| Stone (earth)         | Jellyfloat (common)         | 6.8          | 7.1       | 4 to 8     | 1            | 29      | 67    | 0.0  | 0      | n/a    |
| Stone (earth)         | Reef Shark (elite)          | 35.7         | 37.3      | 20 to 40   | 41           | 263     | 251   | 0.8  | 0      | n/a    |
| Stone (earth)         | Coilback (elite)            | 54.9         | 56.3      | 20 to 40   | 90           | 283     | 225   | 0.0  | 17     | n/a    |
| Stone (earth)         | Sand Hopper (critter)       | 2.1          | 2.5       | 1 to 4     | 0            | 3       | 35    | 0.0  | 0      | n/a    |
| Stone (earth)         | Shore Otter (critter)       | 2.7          | 4.3       | 1 to 4     | 0            | 9       | 35    | 0.0  | 0      | n/a    |
| Stone (earth)         | Shellback Tortoise (common) | 9.5          | 10.2      | 4 to 8     | 10           | 49      | 84    | 0.1  | 0      | n/a    |
| Stone (earth)         | Saltwisp (critter)          | 2.1          | 2.1       | 1 to 4     | 0            | 0       | 35    | 0.0  | 0      | n/a    |
| Stone (earth)         | Dune Jackal (common)        | 10.0         | 11.2      | 4 to 8     | 2            | 64      | 73    | 0.0  | 0      | n/a    |
| Stone (earth)         | Saltcrab (common)           | 9.7          | 11.3      | 4 to 8     | 12           | 60      | 97    | 0.0  | 0      | n/a    |
| Stone (earth)         | Brine Slug (common)         | 8.9          | 10.2      | 4 to 8     | 5            | 55      | 77    | 0.0  | 0      | n/a    |
| Stone (earth)         | Cliff Goat (common)         | 10.6         | 12.1      | 4 to 8     | 4            | 53      | 82    | 0.0  | 0      | n/a    |
| Stone (earth)         | Gull Raider (critter)       | 2.1          | 3.1       | 1 to 4     | 0            | 4       | 35    | 0.0  | 0      | n/a    |
| Stone (earth)         | Wreck Rat (critter)         | 2.7          | 3.8       | 1 to 4     | 0            | 10      | 35    | 0.0  | 0      | n/a    |
| Stone (earth)         | Kelp Lurker (common)        | 10.0         | 10.8      | 4 to 8     | 1            | 68      | 79    | 0.0  | 0      | n/a    |
| Stone (earth)         | Drowned Sailor (common)     | 9.9          | 11.1      | 4 to 8     | 8            | 70      | 84    | 0.0  | 0      | n/a    |
| Stone (earth)         | Storm Petrel (critter)      | 2.1          | 2.5       | 1 to 4     | 0            | 4       | 35    | 0.0  | 0      | n/a    |
| Stone (earth)         | Barnacle Brute (common)     | 10.1         | 12.2      | 4 to 8     | 11           | 54      | 91    | 0.0  | 0      | n/a    |
| Stone (earth)         | Razorbeak (common)          | 8.4          | 10.2      | 4 to 8     | 4            | 31      | 77    | 0.0  | 0      | n/a    |
| Stone (earth)         | Slagback (elite)            | 48.0         | 52.3      | 20 to 40   | 62           | 335     | 284   | 1.1  | 7      | n/a    |
| Stone (earth)         | Coral Crawler (common)      | 8.8          | 9.7       | 4 to 8     | 9            | 51      | 79    | 0.1  | 0      | n/a    |
| Stone (earth)         | Cave Shrieker (common)      | 5.7          | 6.1       | 4 to 8     | 0            | 5       | 37    | 0.0  | 0      | n/a    |
| Stone (earth)         | Fog Wolf Pup (critter)      | 2.1          | 2.1       | 1 to 4     | 0            | 1       | 35    | 0.0  | 0      | n/a    |

## Tier 2 (par rank 15)

| Build                 | Creature                    | TTK median s | TTK p90 s | Target s   | Damage taken | Stamina | Focus | Food | Deaths | At par |
| --------------------- | --------------------------- | ------------ | --------- | ---------- | ------------ | ------- | ----- | ---- | ------ | ------ |
| Blades (sword)        | Meadow Hare (critter)       | 1.6          | 1.9       | 1 to 4     | 0            | 25      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Hedge Sparrow (critter)     | 0.6          | 2.0       | 1 to 4     | 0            | 8       | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Moor Wisp (critter)         | 2.6          | 2.8       | 1 to 4     | 0            | 23      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Downs Ram (common)          | 4.9          | 5.3       | 4 to 8     | 2            | 43      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Grain Rat (critter)         | 0.6          | 1.6       | 1 to 4     | 0            | 8       | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Fox (common)                | 3.5          | 6.8       | 4 to 8     | 1            | 36      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Strawman (common)           | 3.7          | 4.7       | 4 to 8     | 1            | 34      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Burrow Mole (common)        | 4.5          | 7.5       | 4 to 8     | 1            | 49      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Thistle Wasp (critter)      | 1.0          | 2.0       | 1 to 4     | 0            | 9       | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Barrow Bones (common)       | 4.5          | 4.9       | 4 to 8     | 1            | 41      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Reed Crab (common)          | 4.8          | 5.2       | 4 to 8     | 1            | 45      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Marsh Leech (common)        | 3.1          | 3.3       | 4 to 8     | 0            | 16      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Rubblet (common)            | 5.4          | 5.5       | 4 to 8     | 2            | 45      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Crag Hawk (common)          | 3.3          | 3.8       | 4 to 8     | 2            | 19      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Moorhound (common)          | 4.1          | 4.3       | 4 to 8     | 2            | 44      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Thornling Scout (common)    | 5.0          | 8.8       | 4 to 8     | 3            | 55      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Hollowhorn (miniboss)       | 36.1         | 41.8      | 60 to 90   | 25           | 345     | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Mossling (common)           | 4.0          | 4.5       | 4 to 8     | 1            | 46      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Spitbloom (common)          | 3.2          | 3.8       | 4 to 8     | 0            | 23      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Bramble Boar (common)       | 4.9          | 7.1       | 4 to 8     | 3            | 55      | 0     | 0.0  | 0      | n/a    |
| Blades (sword)        | Thornling (common)          | 6.1          | 7.1       | 4 to 8     | 4            | 75      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Fogcap (common)             | 3.7          | 5.4       | 4 to 8     | 1            | 33      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Cinderback Boar (common)    | 7.2          | 9.8       | 4 to 8     | 7            | 88      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Old Bramblehide (miniboss)  | 56.3         | 87.5      | 60 to 90   | 57           | 668     | 0     | 2.0  | 2      | listed |
| Blades (sword)        | Moss Deer (common)          | 4.3          | 4.5       | 4 to 8     | 4            | 34      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Nutcache Squirrel (critter) | 1.0          | 2.9       | 1 to 4     | 0            | 8       | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Willow Wisp (critter)       | 2.6          | 2.8       | 1 to 4     | 1            | 23      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Lantern Moth (critter)      | 1.0          | 2.2       | 1 to 4     | 0            | 6       | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Barkback Beetle (common)    | 5.4          | 6.5       | 4 to 8     | 6            | 48      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Hollow Owl (common)         | 4.3          | 4.9       | 4 to 8     | 3            | 19      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Root Weasel (common)        | 5.6          | 6.6       | 4 to 8     | 5            | 38      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Mire Toad (common)          | 6.3          | 7.1       | 4 to 8     | 4            | 50      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Pale Crayfish (common)      | 5.2          | 8.1       | 4 to 8     | 5            | 53      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Stumpwalker (common)        | 5.4          | 5.9       | 4 to 8     | 2            | 48      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Sporeling (critter)         | 1.0          | 2.0       | 1 to 4     | 0            | 6       | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Fog Wolf (common)           | 5.5          | 5.8       | 4 to 8     | 4            | 44      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Briar Lynx (common)         | 5.8          | 9.6       | 4 to 8     | 8            | 45      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Gloom Spider (common)       | 5.5          | 5.7       | 4 to 8     | 5            | 39      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Sinkfly (critter)           | 1.0          | 1.9       | 1 to 4     | 0            | 5       | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Mireling (elite)            | 24.5         | 26.5      | 20 to 40   | 26           | 220     | 0     | 0.1  | 0      | ok     |
| Blades (sword)        | Driftgull (critter)         | 1.0          | 2.0       | 1 to 4     | 0            | 6       | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Rootling (common)           | 5.7          | 9.3       | 4 to 8     | 4            | 66      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Hush Bat (critter)          | 1.0          | 2.6       | 1 to 4     | 0            | 5       | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Greymaw (miniboss)          | 59.7         | 66.7      | 60 to 90   | 59           | 691     | 0     | 1.3  | 0      | ok     |
| Blades (sword)        | the Mothwife (miniboss)     | 69.0         | 73.6      | 60 to 90   | 25           | 898     | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Mother Gloom (miniboss)     | 70.6         | 75.5      | 60 to 90   | 35           | 1178    | 0     | 0.2  | 0      | ok     |
| Blades (sword)        | the Canopy Talon (miniboss) | 73.7         | 78.8      | 60 to 90   | 38           | 1211    | 0     | 0.1  | 0      | ok     |
| Blades (sword)        | the Veiled Stag (boss)      | 193.4        | 235.7     | 180 to 300 | 77           | 1545    | 0     | 4.7  | 4      | ok     |
| Blades (sword)        | Reef Eel (common)           | 5.3          | 6.4       | 4 to 8     | 5            | 30      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Jellyfloat (common)         | 5.0          | 6.3       | 4 to 8     | 2            | 55      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Reef Shark (elite)          | 20.3         | 22.5      | 20 to 40   | 16           | 165     | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Coilback (elite)            | 31.7         | 34.6      | 20 to 40   | 49           | 286     | 0     | 0.4  | 1      | ok     |
| Blades (sword)        | Sand Hopper (critter)       | 1.0          | 1.9       | 1 to 4     | 0            | 5       | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Shore Otter (critter)       | 3.3          | 5.2       | 1 to 4     | 1            | 33      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Shellback Tortoise (common) | 5.9          | 6.4       | 4 to 8     | 7            | 38      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Saltwisp (critter)          | 3.0          | 3.1       | 1 to 4     | 1            | 23      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Dune Jackal (common)        | 6.1          | 6.6       | 4 to 8     | 5            | 36      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Saltcrab (common)           | 6.8          | 8.3       | 4 to 8     | 5            | 61      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Brine Slug (common)         | 5.8          | 6.3       | 4 to 8     | 5            | 38      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Cliff Goat (common)         | 5.6          | 6.3       | 4 to 8     | 4            | 25      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Gull Raider (critter)       | 2.6          | 2.7       | 1 to 4     | 2            | 21      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Wreck Rat (critter)         | 1.6          | 2.6       | 1 to 4     | 0            | 8       | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Kelp Lurker (common)        | 6.3          | 7.8       | 4 to 8     | 5            | 48      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Drowned Sailor (common)     | 6.9          | 7.5       | 4 to 8     | 6            | 56      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Storm Petrel (critter)      | 1.0          | 2.3       | 1 to 4     | 0            | 8       | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Barnacle Brute (common)     | 5.9          | 7.4       | 4 to 8     | 2            | 39      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Razorbeak (common)          | 5.7          | 6.3       | 4 to 8     | 5            | 23      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Slagback (elite)            | 28.7         | 31.0      | 20 to 40   | 40           | 238     | 0     | 0.7  | 1      | ok     |
| Blades (sword)        | Coral Crawler (common)      | 6.0          | 7.6       | 4 to 8     | 8            | 41      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Cave Shrieker (common)      | 4.0          | 5.0       | 4 to 8     | 3            | 25      | 0     | 0.0  | 0      | ok     |
| Blades (sword)        | Fog Wolf Pup (critter)      | 2.2          | 2.3       | 1 to 4     | 0            | 23      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Meadow Hare (critter)       | 0.8          | 1.4       | 1 to 4     | 0            | 5       | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Hedge Sparrow (critter)     | 0.8          | 1.9       | 1 to 4     | 0            | 5       | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Moor Wisp (critter)         | 1.7          | 2.1       | 1 to 4     | 0            | 25      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Downs Ram (common)          | 5.2          | 6.0       | 4 to 8     | 0            | 55      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Grain Rat (critter)         | 0.8          | 1.4       | 1 to 4     | 0            | 5       | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Fox (common)                | 4.0          | 5.3       | 4 to 8     | 0            | 28      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Strawman (common)           | 4.6          | 5.4       | 4 to 8     | 0            | 51      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Burrow Mole (common)        | 5.0          | 10.5      | 4 to 8     | 2            | 39      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Thistle Wasp (critter)      | 0.8          | 1.7       | 1 to 4     | 0            | 5       | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Barrow Bones (common)       | 4.6          | 4.8       | 4 to 8     | 0            | 55      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Reed Crab (common)          | 5.0          | 5.7       | 4 to 8     | 0            | 39      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Marsh Leech (common)        | 2.8          | 3.5       | 4 to 8     | 0            | 3       | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Rubblet (common)            | 5.2          | 6.1       | 4 to 8     | 0            | 45      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Crag Hawk (common)          | 3.6          | 5.5       | 4 to 8     | 1            | 29      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Moorhound (common)          | 4.3          | 5.4       | 4 to 8     | 0            | 60      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Thornling Scout (common)    | 4.3          | 5.9       | 4 to 8     | 0            | 46      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Hollowhorn (miniboss)       | 38.7         | 43.5      | 60 to 90   | 40           | 391     | 0     | 0.1  | 0      | n/a    |
| Polearms (spear)      | Mossling (common)           | 4.2          | 4.7       | 4 to 8     | 0            | 44      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Spitbloom (common)          | 4.4          | 5.3       | 4 to 8     | 1            | 49      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Bramble Boar (common)       | 4.3          | 7.2       | 4 to 8     | 1            | 49      | 0     | 0.0  | 0      | n/a    |
| Polearms (spear)      | Thornling (common)          | 6.9          | 8.0       | 4 to 8     | 0            | 86      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Fogcap (common)             | 6.0          | 7.5       | 4 to 8     | 1            | 93      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Cinderback Boar (common)    | 5.3          | 7.1       | 4 to 8     | 1            | 71      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Old Bramblehide (miniboss)  | 83.5         | 167.0     | 60 to 90   | 71           | 929     | 0     | 2.9  | 0      | ok     |
| Polearms (spear)      | Moss Deer (common)          | 4.4          | 4.8       | 4 to 8     | 0            | 58      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Nutcache Squirrel (critter) | 2.3          | 2.8       | 1 to 4     | 0            | 13      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Willow Wisp (critter)       | 2.4          | 2.8       | 1 to 4     | 1            | 26      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Lantern Moth (critter)      | 0.8          | 1.9       | 1 to 4     | 0            | 5       | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Barkback Beetle (common)    | 6.0          | 6.4       | 4 to 8     | 0            | 50      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Hollow Owl (common)         | 4.9          | 7.3       | 4 to 8     | 1            | 39      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Root Weasel (common)        | 5.5          | 6.6       | 4 to 8     | 0            | 40      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Mire Toad (common)          | 6.1          | 6.6       | 4 to 8     | 0            | 49      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Pale Crayfish (common)      | 6.4          | 6.8       | 4 to 8     | 0            | 53      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Stumpwalker (common)        | 5.4          | 5.8       | 4 to 8     | 0            | 38      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Sporeling (critter)         | 1.5          | 2.1       | 1 to 4     | 0            | 5       | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Fog Wolf (common)           | 5.6          | 6.4       | 4 to 8     | 0            | 58      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Briar Lynx (common)         | 6.5          | 9.7       | 4 to 8     | 0            | 59      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Gloom Spider (common)       | 5.8          | 6.3       | 4 to 8     | 0            | 46      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Sinkfly (critter)           | 1.5          | 2.1       | 1 to 4     | 0            | 5       | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Mireling (elite)            | 24.9         | 26.6      | 20 to 40   | 25           | 206     | 0     | 0.1  | 0      | ok     |
| Polearms (spear)      | Driftgull (critter)         | 0.8          | 1.8       | 1 to 4     | 0            | 5       | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Rootling (common)           | 6.0          | 13.1      | 4 to 8     | 6            | 56      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Hush Bat (critter)          | 1.5          | 2.5       | 1 to 4     | 0            | 13      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Greymaw (miniboss)          | 60.4         | 66.0      | 60 to 90   | 67           | 655     | 0     | 1.9  | 2      | ok     |
| Polearms (spear)      | the Mothwife (miniboss)     | 61.6         | 67.3      | 60 to 90   | 27           | 818     | 0     | 0.1  | 0      | ok     |
| Polearms (spear)      | Mother Gloom (miniboss)     | 57.9         | 61.1      | 60 to 90   | 15           | 898     | 0     | 0.0  | 0      | listed |
| Polearms (spear)      | the Canopy Talon (miniboss) | 59.6         | 64.1      | 60 to 90   | 15           | 903     | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | the Veiled Stag (boss)      | never        | never     | 180 to 300 | 108          | 1496    | 0     | 6.2  | 17     | listed |
| Polearms (spear)      | Reef Eel (common)           | 7.5          | 7.9       | 4 to 8     | 15           | 65      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Jellyfloat (common)         | 4.2          | 4.7       | 4 to 8     | 2            | 21      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Reef Shark (elite)          | 17.7         | 18.0      | 20 to 40   | 1            | 25      | 0     | 0.0  | 0      | listed |
| Polearms (spear)      | Coilback (elite)            | 34.5         | 37.4      | 20 to 40   | 78           | 274     | 0     | 1.3  | 7      | ok     |
| Polearms (spear)      | Sand Hopper (critter)       | 2.0          | 2.1       | 1 to 4     | 0            | 14      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Shore Otter (critter)       | 3.5          | 4.7       | 1 to 4     | 0            | 29      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Shellback Tortoise (common) | 5.7          | 6.5       | 4 to 8     | 0            | 25      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Saltwisp (critter)          | 2.4          | 2.8       | 1 to 4     | 1            | 26      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Dune Jackal (common)        | 6.7          | 7.6       | 4 to 8     | 0            | 66      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Saltcrab (common)           | 6.5          | 7.1       | 4 to 8     | 0            | 51      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Brine Slug (common)         | 4.8          | 5.7       | 4 to 8     | 0            | 11      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Cliff Goat (common)         | 7.3          | 7.8       | 4 to 8     | 0            | 71      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Gull Raider (critter)       | 2.5          | 3.1       | 1 to 4     | 0            | 26      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Wreck Rat (critter)         | 2.1          | 2.7       | 1 to 4     | 0            | 16      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Kelp Lurker (common)        | 5.5          | 6.2       | 4 to 8     | 0            | 11      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Drowned Sailor (common)     | 6.1          | 6.9       | 4 to 8     | 0            | 49      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Storm Petrel (critter)      | 2.5          | 2.7       | 1 to 4     | 0            | 24      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Barnacle Brute (common)     | 6.5          | 7.7       | 4 to 8     | 0            | 48      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Razorbeak (common)          | 6.3          | 6.9       | 4 to 8     | 3            | 44      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Slagback (elite)            | 31.2         | 34.0      | 20 to 40   | 19           | 335     | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Coral Crawler (common)      | 7.6          | 10.8      | 4 to 8     | 12           | 49      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Cave Shrieker (common)      | 4.5          | 5.4       | 4 to 8     | 0            | 34      | 0     | 0.0  | 0      | ok     |
| Polearms (spear)      | Fog Wolf Pup (critter)      | 2.1          | 2.3       | 1 to 4     | 0            | 15      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Meadow Hare (critter)       | 1.3          | 2.4       | 1 to 4     | 0            | 3       | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Hedge Sparrow (critter)     | 0.4          | 1.5       | 1 to 4     | 0            | 3       | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Moor Wisp (critter)         | 1.3          | 1.3       | 1 to 4     | 0            | 0       | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Downs Ram (common)          | 4.1          | 5.2       | 4 to 8     | 1            | 33      | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Grain Rat (critter)         | 0.4          | 1.3       | 1 to 4     | 0            | 3       | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Fox (common)                | 2.4          | 6.0       | 4 to 8     | 0            | 9       | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Strawman (common)           | 2.9          | 3.1       | 4 to 8     | 1            | 21      | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Burrow Mole (common)        | 4.5          | 5.9       | 4 to 8     | 1            | 43      | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Thistle Wasp (critter)      | 1.3          | 3.8       | 1 to 4     | 0            | 5       | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Barrow Bones (common)       | 2.9          | 5.2       | 4 to 8     | 1            | 23      | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Reed Crab (common)          | 4.1          | 5.2       | 4 to 8     | 1            | 33      | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Marsh Leech (common)        | 2.4          | 3.5       | 4 to 8     | 0            | 3       | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Rubblet (common)            | 6.0          | 6.3       | 4 to 8     | 1            | 36      | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Crag Hawk (common)          | 2.4          | 2.4       | 4 to 8     | 0            | 0       | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Moorhound (common)          | 2.8          | 5.2       | 4 to 8     | 1            | 21      | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Thornling Scout (common)    | 6.3          | 12.0      | 4 to 8     | 4            | 51      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Hollowhorn (miniboss)       | 35.3         | 41.8      | 60 to 90   | 41           | 304     | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Mossling (common)           | 2.8          | 4.4       | 4 to 8     | 1            | 24      | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Spitbloom (common)          | 2.9          | 3.1       | 4 to 8     | 1            | 24      | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Bramble Boar (common)       | 4.2          | 6.9       | 4 to 8     | 2            | 41      | 0     | 0.0  | 0      | n/a    |
| Heavy Arms (maul)     | Thornling (common)          | 5.8          | 8.5       | 4 to 8     | 3            | 53      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Fogcap (common)             | 5.0          | 5.7       | 4 to 8     | 1            | 43      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Cinderback Boar (common)    | 5.3          | 8.7       | 4 to 8     | 10           | 63      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Old Bramblehide (miniboss)  | 57.6         | 97.1      | 60 to 90   | 65           | 588     | 0     | 2.3  | 0      | listed |
| Heavy Arms (maul)     | Moss Deer (common)          | 2.9          | 3.0       | 4 to 8     | 1            | 21      | 0     | 0.0  | 0      | listed |
| Heavy Arms (maul)     | Nutcache Squirrel (critter) | 1.3          | 5.0       | 1 to 4     | 0            | 6       | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Willow Wisp (critter)       | 1.3          | 1.3       | 1 to 4     | 0            | 0       | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Lantern Moth (critter)      | 1.3          | 2.5       | 1 to 4     | 0            | 3       | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Barkback Beetle (common)    | 5.6          | 5.8       | 4 to 8     | 5            | 40      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Hollow Owl (common)         | 4.9          | 5.2       | 4 to 8     | 2            | 23      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Root Weasel (common)        | 3.4          | 7.3       | 4 to 8     | 0            | 9       | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Mire Toad (common)          | 5.9          | 7.3       | 4 to 8     | 2            | 38      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Pale Crayfish (common)      | 4.9          | 7.6       | 4 to 8     | 3            | 36      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Stumpwalker (common)        | 5.0          | 6.3       | 4 to 8     | 3            | 34      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Sporeling (critter)         | 1.3          | 2.4       | 1 to 4     | 0            | 5       | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Fog Wolf (common)           | 5.9          | 6.3       | 4 to 8     | 3            | 40      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Briar Lynx (common)         | 5.5          | 8.8       | 4 to 8     | 3            | 38      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Gloom Spider (common)       | 5.0          | 6.3       | 4 to 8     | 2            | 31      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Sinkfly (critter)           | 1.3          | 2.4       | 1 to 4     | 0            | 3       | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Mireling (elite)            | 24.3         | 28.0      | 20 to 40   | 18           | 175     | 0     | 0.1  | 0      | ok     |
| Heavy Arms (maul)     | Driftgull (critter)         | 1.3          | 2.5       | 1 to 4     | 0            | 3       | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Rootling (common)           | 6.4          | 10.7      | 4 to 8     | 9            | 86      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Hush Bat (critter)          | 1.3          | 2.5       | 1 to 4     | 0            | 3       | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Greymaw (miniboss)          | 60.2         | 165.0     | 60 to 90   | 80           | 698     | 0     | 2.8  | 6      | ok     |
| Heavy Arms (maul)     | the Mothwife (miniboss)     | 66.9         | 76.5      | 60 to 90   | 40           | 816     | 0     | 0.5  | 0      | ok     |
| Heavy Arms (maul)     | Mother Gloom (miniboss)     | 66.9         | 77.7      | 60 to 90   | 48           | 1144    | 0     | 0.1  | 0      | ok     |
| Heavy Arms (maul)     | the Canopy Talon (miniboss) | 68.0         | 79.5      | 60 to 90   | 64           | 1056    | 0     | 1.8  | 1      | ok     |
| Heavy Arms (maul)     | the Veiled Stag (boss)      | 175.1        | 220.0     | 180 to 300 | 96           | 730     | 0     | 5.0  | 11     | listed |
| Heavy Arms (maul)     | Reef Eel (common)           | 6.9          | 7.6       | 4 to 8     | 8            | 40      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Jellyfloat (common)         | 4.4          | 6.7       | 4 to 8     | 2            | 34      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Reef Shark (elite)          | 21.7         | 23.9      | 20 to 40   | 20           | 146     | 0     | 0.1  | 0      | ok     |
| Heavy Arms (maul)     | Coilback (elite)            | 32.3         | 33.7      | 20 to 40   | 78           | 208     | 0     | 1.9  | 4      | ok     |
| Heavy Arms (maul)     | Sand Hopper (critter)       | 1.3          | 2.4       | 1 to 4     | 0            | 3       | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Shore Otter (critter)       | 1.3          | 4.8       | 1 to 4     | 0            | 9       | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Shellback Tortoise (common) | 6.6          | 7.0       | 4 to 8     | 6            | 41      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Saltwisp (critter)          | 1.3          | 1.3       | 1 to 4     | 0            | 0       | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Dune Jackal (common)        | 6.1          | 7.4       | 4 to 8     | 4            | 41      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Saltcrab (common)           | 5.0          | 6.3       | 4 to 8     | 2            | 33      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Brine Slug (common)         | 6.1          | 7.1       | 4 to 8     | 2            | 48      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Cliff Goat (common)         | 6.1          | 8.4       | 4 to 8     | 3            | 40      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Gull Raider (critter)       | 1.3          | 2.6       | 1 to 4     | 0            | 5       | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Wreck Rat (critter)         | 1.3          | 2.4       | 1 to 4     | 0            | 3       | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Kelp Lurker (common)        | 5.5          | 7.7       | 4 to 8     | 1            | 35      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Drowned Sailor (common)     | 5.7          | 6.5       | 4 to 8     | 3            | 35      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Storm Petrel (critter)      | 1.3          | 2.6       | 1 to 4     | 0            | 5       | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Barnacle Brute (common)     | 6.6          | 7.1       | 4 to 8     | 5            | 43      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Razorbeak (common)          | 5.0          | 5.4       | 4 to 8     | 3            | 23      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Slagback (elite)            | 28.1         | 31.4      | 20 to 40   | 53           | 183     | 0     | 1.6  | 1      | ok     |
| Heavy Arms (maul)     | Coral Crawler (common)      | 5.8          | 5.9       | 4 to 8     | 2            | 24      | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Cave Shrieker (common)      | 3.4          | 5.9       | 4 to 8     | 0            | 6       | 0     | 0.0  | 0      | ok     |
| Heavy Arms (maul)     | Fog Wolf Pup (critter)      | 1.3          | 2.5       | 1 to 4     | 0            | 5       | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Meadow Hare (critter)       | 1.5          | 1.9       | 1 to 4     | 0            | 19      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Hedge Sparrow (critter)     | 2.2          | 2.5       | 1 to 4     | 0            | 18      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Moor Wisp (critter)         | 2.4          | 2.5       | 1 to 4     | 1            | 23      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Downs Ram (common)          | 4.7          | 5.2       | 4 to 8     | 4            | 34      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Grain Rat (critter)         | 1.5          | 1.7       | 1 to 4     | 0            | 19      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Fox (common)                | 3.7          | 4.1       | 4 to 8     | 1            | 25      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Strawman (common)           | 3.6          | 3.7       | 4 to 8     | 1            | 18      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Burrow Mole (common)        | 9.0          | 14.6      | 4 to 8     | 2            | 91      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Thistle Wasp (critter)      | 2.3          | 2.5       | 1 to 4     | 1            | 24      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Barrow Bones (common)       | 3.4          | 3.9       | 4 to 8     | 1            | 23      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Reed Crab (common)          | 3.7          | 4.3       | 4 to 8     | 1            | 21      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Marsh Leech (common)        | 3.4          | 3.6       | 4 to 8     | 0            | 24      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Rubblet (common)            | 3.7          | 4.2       | 4 to 8     | 1            | 20      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Crag Hawk (common)          | 4.4          | 4.7       | 4 to 8     | 2            | 29      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Moorhound (common)          | 4.4          | 4.6       | 4 to 8     | 2            | 44      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Thornling Scout (common)    | 3.5          | 4.2       | 4 to 8     | 1            | 24      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Hollowhorn (miniboss)       | 29.5         | 32.5      | 60 to 90   | 14           | 241     | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Mossling (common)           | 3.6          | 5.1       | 4 to 8     | 1            | 34      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Spitbloom (common)          | 4.8          | 5.6       | 4 to 8     | 1            | 48      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Bramble Boar (common)       | 4.5          | 5.4       | 4 to 8     | 2            | 49      | 0     | 0.0  | 0      | n/a    |
| Archery (bow)         | Thornling (common)          | 6.1          | 6.7       | 4 to 8     | 3            | 56      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Fogcap (common)             | 7.6          | 9.3       | 4 to 8     | 3            | 119     | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Cinderback Boar (common)    | 4.8          | 5.3       | 4 to 8     | 6            | 53      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Old Bramblehide (miniboss)  | 39.8         | 44.0      | 60 to 90   | 16           | 309     | 0     | 0.0  | 0      | listed |
| Archery (bow)         | Moss Deer (common)          | 4.6          | 5.0       | 4 to 8     | 3            | 48      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Nutcache Squirrel (critter) | 2.4          | 2.7       | 1 to 4     | 1            | 21      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Willow Wisp (critter)       | 2.4          | 2.5       | 1 to 4     | 2            | 23      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Lantern Moth (critter)      | 2.3          | 2.6       | 1 to 4     | 1            | 18      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Barkback Beetle (common)    | 5.3          | 5.6       | 4 to 8     | 3            | 41      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Hollow Owl (common)         | 7.1          | 9.2       | 4 to 8     | 7            | 50      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Root Weasel (common)        | 4.5          | 5.5       | 4 to 8     | 4            | 29      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Mire Toad (common)          | 5.8          | 6.4       | 4 to 8     | 2            | 51      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Pale Crayfish (common)      | 4.9          | 5.7       | 4 to 8     | 3            | 30      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Stumpwalker (common)        | 4.2          | 4.7       | 4 to 8     | 3            | 23      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Sporeling (critter)         | 2.1          | 2.4       | 1 to 4     | 1            | 25      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Fog Wolf (common)           | 5.8          | 6.1       | 4 to 8     | 4            | 54      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Briar Lynx (common)         | 4.9          | 6.3       | 4 to 8     | 3            | 25      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Gloom Spider (common)       | 5.6          | 5.9       | 4 to 8     | 2            | 51      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Sinkfly (critter)           | 2.1          | 2.4       | 1 to 4     | 1            | 21      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Mireling (elite)            | 19.7         | 20.4      | 20 to 40   | 16           | 120     | 0     | 0.2  | 0      | ok     |
| Archery (bow)         | Driftgull (critter)         | 2.3          | 2.5       | 1 to 4     | 1            | 19      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Rootling (common)           | 10.4         | 15.9      | 4 to 8     | 13           | 104     | 0     | 0.0  | 0      | listed |
| Archery (bow)         | Hush Bat (critter)          | 2.5          | 2.9       | 1 to 4     | 1            | 21      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Greymaw (miniboss)          | 40.9         | 45.2      | 60 to 90   | 30           | 319     | 0     | 0.3  | 0      | listed |
| Archery (bow)         | the Mothwife (miniboss)     | 63.7         | 68.0      | 60 to 90   | 21           | 955     | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Mother Gloom (miniboss)     | 41.7         | 45.5      | 60 to 90   | 16           | 404     | 0     | 0.0  | 0      | listed |
| Archery (bow)         | the Canopy Talon (miniboss) | 45.1         | 49.1      | 60 to 90   | 13           | 464     | 0     | 0.0  | 0      | listed |
| Archery (bow)         | the Veiled Stag (boss)      | 182.5        | 191.0     | 180 to 300 | 75           | 1363    | 0     | 3.0  | 3      | ok     |
| Archery (bow)         | Reef Eel (common)           | 5.2          | 5.9       | 4 to 8     | 5            | 23      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Jellyfloat (common)         | 4.3          | 4.9       | 4 to 8     | 1            | 29      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Reef Shark (elite)          | 14.8         | 15.2      | 20 to 40   | 4            | 23      | 0     | 0.0  | 0      | listed |
| Archery (bow)         | Coilback (elite)            | 24.4         | 25.7      | 20 to 40   | 16           | 93      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Sand Hopper (critter)       | 1.9          | 2.2       | 1 to 4     | 1            | 23      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Shore Otter (critter)       | 3.4          | 3.7       | 1 to 4     | 1            | 25      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Shellback Tortoise (common) | 5.0          | 5.2       | 4 to 8     | 4            | 24      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Saltwisp (critter)          | 2.5          | 3.2       | 1 to 4     | 2            | 24      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Dune Jackal (common)        | 6.8          | 7.8       | 4 to 8     | 8            | 74      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Saltcrab (common)           | 5.3          | 6.5       | 4 to 8     | 6            | 35      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Brine Slug (common)         | 4.9          | 5.2       | 4 to 8     | 2            | 23      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Cliff Goat (common)         | 7.5          | 7.8       | 4 to 8     | 12           | 60      | 0     | 0.1  | 0      | ok     |
| Archery (bow)         | Gull Raider (critter)       | 3.2          | 3.4       | 1 to 4     | 1            | 26      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Wreck Rat (critter)         | 2.8          | 3.0       | 1 to 4     | 3            | 25      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Kelp Lurker (common)        | 5.5          | 5.9       | 4 to 8     | 2            | 30      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Drowned Sailor (common)     | 5.8          | 6.2       | 4 to 8     | 7            | 45      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Storm Petrel (critter)      | 2.8          | 3.1       | 1 to 4     | 1            | 26      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Barnacle Brute (common)     | 5.6          | 5.8       | 4 to 8     | 5            | 21      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Razorbeak (common)          | 9.1          | 10.5      | 4 to 8     | 7            | 64      | 0     | 0.0  | 0      | listed |
| Archery (bow)         | Slagback (elite)            | 22.7         | 26.5      | 20 to 40   | 16           | 166     | 0     | 0.2  | 0      | ok     |
| Archery (bow)         | Coral Crawler (common)      | 11.8         | 18.4      | 4 to 8     | 20           | 118     | 0     | 0.0  | 0      | listed |
| Archery (bow)         | Cave Shrieker (common)      | 4.8          | 6.1       | 4 to 8     | 2            | 40      | 0     | 0.0  | 0      | ok     |
| Archery (bow)         | Fog Wolf Pup (critter)      | 2.2          | 2.5       | 1 to 4     | 1            | 26      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Meadow Hare (critter)       | 1.5          | 1.5       | 1 to 4     | 0            | 15      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Hedge Sparrow (critter)     | 0.5          | 1.6       | 1 to 4     | 0            | 3       | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Moor Wisp (critter)         | 2.1          | 2.4       | 1 to 4     | 0            | 19      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Downs Ram (common)          | 4.7          | 5.0       | 4 to 8     | 0            | 50      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Grain Rat (critter)         | 0.5          | 1.3       | 1 to 4     | 0            | 3       | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Fox (common)                | 4.8          | 7.9       | 4 to 8     | 0            | 51      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Strawman (common)           | 4.1          | 5.3       | 4 to 8     | 1            | 51      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Burrow Mole (common)        | 5.0          | 7.0       | 4 to 8     | 1            | 81      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Thistle Wasp (critter)      | 0.5          | 1.7       | 1 to 4     | 0            | 4       | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Barrow Bones (common)       | 4.4          | 5.5       | 4 to 8     | 0            | 60      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Reed Crab (common)          | 4.7          | 5.9       | 4 to 8     | 1            | 54      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Marsh Leech (common)        | 2.8          | 3.0       | 4 to 8     | 0            | 25      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Rubblet (common)            | 4.8          | 5.3       | 4 to 8     | 1            | 51      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Crag Hawk (common)          | 3.6          | 3.8       | 4 to 8     | 0            | 25      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Moorhound (common)          | 3.8          | 4.2       | 4 to 8     | 1            | 48      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Thornling Scout (common)    | 6.5          | 8.3       | 4 to 8     | 2            | 89      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Hollowhorn (miniboss)       | 37.2         | 61.5      | 60 to 90   | 30           | 396     | 0     | 0.1  | 0      | n/a    |
| Unarmed (cloth wraps) | Mossling (common)           | 4.0          | 5.2       | 4 to 8     | 1            | 69      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Spitbloom (common)          | 3.3          | 3.5       | 4 to 8     | 0            | 26      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Bramble Boar (common)       | 6.0          | 8.4       | 4 to 8     | 2            | 88      | 0     | 0.0  | 0      | n/a    |
| Unarmed (cloth wraps) | Thornling (common)          | 7.3          | 8.2       | 4 to 8     | 2            | 123     | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Fogcap (common)             | 4.8          | 6.2       | 4 to 8     | 0            | 61      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Cinderback Boar (common)    | 7.7          | 8.9       | 4 to 8     | 4            | 111     | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Old Bramblehide (miniboss)  | 57.7         | 92.3      | 60 to 90   | 42           | 605     | 0     | 0.5  | 0      | listed |
| Unarmed (cloth wraps) | Moss Deer (common)          | 4.2          | 5.1       | 4 to 8     | 3            | 49      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Nutcache Squirrel (critter) | 2.2          | 3.2       | 1 to 4     | 1            | 19      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Willow Wisp (critter)       | 2.5          | 2.9       | 1 to 4     | 0            | 19      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Lantern Moth (critter)      | 1.8          | 3.3       | 1 to 4     | 0            | 20      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Barkback Beetle (common)    | 6.2          | 7.3       | 4 to 8     | 3            | 88      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Hollow Owl (common)         | 4.7          | 6.9       | 4 to 8     | 0            | 29      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Root Weasel (common)        | 5.7          | 9.7       | 4 to 8     | 3            | 65      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Mire Toad (common)          | 5.5          | 6.7       | 4 to 8     | 2            | 56      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Pale Crayfish (common)      | 5.8          | 7.1       | 4 to 8     | 3            | 80      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Stumpwalker (common)        | 5.2          | 6.1       | 4 to 8     | 0            | 66      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Sporeling (critter)         | 1.5          | 1.8       | 1 to 4     | 0            | 18      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Fog Wolf (common)           | 4.9          | 5.9       | 4 to 8     | 3            | 59      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Briar Lynx (common)         | 7.4          | 12.6      | 4 to 8     | 3            | 81      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Gloom Spider (common)       | 5.1          | 5.8       | 4 to 8     | 3            | 54      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Sinkfly (critter)           | 1.5          | 1.8       | 1 to 4     | 0            | 18      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Mireling (elite)            | 24.4         | 28.8      | 20 to 40   | 18           | 290     | 0     | 0.1  | 0      | ok     |
| Unarmed (cloth wraps) | Driftgull (critter)         | 1.8          | 1.9       | 1 to 4     | 0            | 15      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Rootling (common)           | 5.3          | 7.2       | 4 to 8     | 3            | 71      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Hush Bat (critter)          | 1.8          | 2.0       | 1 to 4     | 0            | 19      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Greymaw (miniboss)          | 59.8         | 73.8      | 60 to 90   | 33           | 751     | 0     | 0.1  | 0      | ok     |
| Unarmed (cloth wraps) | the Mothwife (miniboss)     | 68.0         | 74.0      | 60 to 90   | 23           | 933     | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Mother Gloom (miniboss)     | 68.3         | 76.0      | 60 to 90   | 22           | 1274    | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | the Canopy Talon (miniboss) | 81.0         | 91.7      | 60 to 90   | 38           | 1500    | 0     | 0.3  | 0      | ok     |
| Unarmed (cloth wraps) | the Veiled Stag (boss)      | 171.4        | 194.2     | 180 to 300 | 65           | 1191    | 0     | 2.9  | 3      | listed |
| Unarmed (cloth wraps) | Reef Eel (common)           | 5.7          | 6.1       | 4 to 8     | 10           | 51      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Jellyfloat (common)         | 5.6          | 6.1       | 4 to 8     | 1            | 65      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Reef Shark (elite)          | 19.6         | 21.0      | 20 to 40   | 8            | 178     | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Coilback (elite)            | 31.5         | 32.8      | 20 to 40   | 47           | 316     | 0     | 0.6  | 0      | ok     |
| Unarmed (cloth wraps) | Sand Hopper (critter)       | 1.5          | 1.7       | 1 to 4     | 0            | 18      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Shore Otter (critter)       | 3.0          | 5.9       | 1 to 4     | 1            | 31      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Shellback Tortoise (common) | 5.6          | 6.9       | 4 to 8     | 2            | 53      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Saltwisp (critter)          | 2.7          | 2.9       | 1 to 4     | 0            | 19      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Dune Jackal (common)        | 5.8          | 6.6       | 4 to 8     | 1            | 60      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Saltcrab (common)           | 5.5          | 5.8       | 4 to 8     | 1            | 50      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Brine Slug (common)         | 5.2          | 5.9       | 4 to 8     | 2            | 54      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Cliff Goat (common)         | 6.2          | 6.5       | 4 to 8     | 1            | 48      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Gull Raider (critter)       | 2.3          | 3.4       | 1 to 4     | 0            | 21      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Wreck Rat (critter)         | 2.0          | 2.1       | 1 to 4     | 1            | 18      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Kelp Lurker (common)        | 5.6          | 7.2       | 4 to 8     | 3            | 53      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Drowned Sailor (common)     | 5.5          | 5.7       | 4 to 8     | 3            | 50      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Storm Petrel (critter)      | 1.9          | 2.1       | 1 to 4     | 0            | 18      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Barnacle Brute (common)     | 6.1          | 6.5       | 4 to 8     | 0            | 54      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Razorbeak (common)          | 5.5          | 7.8       | 4 to 8     | 0            | 36      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Slagback (elite)            | 29.9         | 32.4      | 20 to 40   | 50           | 305     | 0     | 0.6  | 2      | ok     |
| Unarmed (cloth wraps) | Coral Crawler (common)      | 5.6          | 7.2       | 4 to 8     | 4            | 60      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Cave Shrieker (common)      | 3.9          | 5.2       | 4 to 8     | 1            | 34      | 0     | 0.0  | 0      | ok     |
| Unarmed (cloth wraps) | Fog Wolf Pup (critter)      | 2.0          | 2.1       | 1 to 4     | 0            | 19      | 0     | 0.0  | 0      | ok     |
| Ember (fire)          | Meadow Hare (critter)       | 1.6          | 1.7       | 1 to 4     | 1            | 15      | 51    | 0.0  | 0      | n/a    |
| Ember (fire)          | Hedge Sparrow (critter)     | 2.3          | 2.5       | 1 to 4     | 0            | 21      | 66    | 0.0  | 0      | n/a    |
| Ember (fire)          | Moor Wisp (critter)         | 2.3          | 2.5       | 1 to 4     | 1            | 26      | 68    | 0.0  | 0      | n/a    |
| Ember (fire)          | Downs Ram (common)          | 5.0          | 5.2       | 4 to 8     | 2            | 40      | 115   | 0.0  | 0      | n/a    |
| Ember (fire)          | Grain Rat (critter)         | 1.6          | 1.8       | 1 to 4     | 0            | 21      | 51    | 0.0  | 0      | n/a    |
| Ember (fire)          | Fox (common)                | 3.2          | 3.4       | 4 to 8     | 1            | 25      | 94    | 0.0  | 0      | n/a    |
| Ember (fire)          | Strawman (common)           | 3.6          | 3.8       | 4 to 8     | 1            | 21      | 95    | 0.0  | 0      | n/a    |
| Ember (fire)          | Burrow Mole (common)        | 9.0          | 12.6      | 4 to 8     | 3            | 84      | 216   | 1.1  | 0      | n/a    |
| Ember (fire)          | Thistle Wasp (critter)      | 2.2          | 2.5       | 1 to 4     | 1            | 21      | 61    | 0.0  | 0      | n/a    |
| Ember (fire)          | Barrow Bones (common)       | 3.9          | 4.5       | 4 to 8     | 1            | 26      | 105   | 0.0  | 0      | n/a    |
| Ember (fire)          | Reed Crab (common)          | 3.9          | 4.9       | 4 to 8     | 1            | 23      | 105   | 0.0  | 0      | n/a    |
| Ember (fire)          | Marsh Leech (common)        | 3.1          | 3.4       | 4 to 8     | 1            | 23      | 96    | 0.0  | 0      | n/a    |
| Ember (fire)          | Rubblet (common)            | 4.0          | 4.3       | 4 to 8     | 2            | 21      | 103   | 0.0  | 0      | n/a    |
| Ember (fire)          | Crag Hawk (common)          | 3.9          | 4.6       | 4 to 8     | 1            | 21      | 102   | 0.0  | 0      | n/a    |
| Ember (fire)          | Moorhound (common)          | 4.1          | 4.5       | 4 to 8     | 2            | 41      | 105   | 0.0  | 0      | n/a    |
| Ember (fire)          | Thornling Scout (common)    | 3.2          | 3.4       | 4 to 8     | 1            | 24      | 95    | 0.0  | 0      | listed |
| Ember (fire)          | Hollowhorn (miniboss)       | 28.6         | 31.9      | 60 to 90   | 22           | 278     | 570   | 4.3  | 0      | n/a    |
| Ember (fire)          | Mossling (common)           | 3.1          | 4.1       | 4 to 8     | 1            | 26      | 94    | 0.0  | 0      | n/a    |
| Ember (fire)          | Spitbloom (common)          | 4.6          | 5.3       | 4 to 8     | 1            | 55      | 114   | 0.1  | 0      | n/a    |
| Ember (fire)          | Bramble Boar (common)       | 4.2          | 4.4       | 4 to 8     | 1            | 55      | 102   | 0.0  | 0      | n/a    |
| Ember (fire)          | Thornling (common)          | 5.2          | 6.2       | 4 to 8     | 4            | 54      | 136   | 0.1  | 0      | ok     |
| Ember (fire)          | Fogcap (common)             | 5.8          | 6.3       | 4 to 8     | 3            | 84      | 127   | 0.1  | 0      | ok     |
| Ember (fire)          | Cinderback Boar (common)    | 5.0          | 6.2       | 4 to 8     | 1            | 65      | 114   | 0.1  | 0      | ok     |
| Ember (fire)          | Old Bramblehide (miniboss)  | 40.9         | 95.5      | 60 to 90   | 22           | 458     | 799   | 5.9  | 0      | listed |
| Ember (fire)          | Moss Deer (common)          | 4.2          | 4.6       | 4 to 8     | 3            | 43      | 103   | 0.0  | 0      | ok     |
| Ember (fire)          | Nutcache Squirrel (critter) | 2.4          | 2.6       | 1 to 4     | 1            | 15      | 66    | 0.0  | 0      | ok     |
| Ember (fire)          | Willow Wisp (critter)       | 2.3          | 2.5       | 1 to 4     | 1            | 26      | 69    | 0.0  | 0      | ok     |
| Ember (fire)          | Lantern Moth (critter)      | 2.1          | 2.5       | 1 to 4     | 1            | 16      | 66    | 0.0  | 0      | ok     |
| Ember (fire)          | Barkback Beetle (common)    | 5.2          | 5.9       | 4 to 8     | 5            | 39      | 126   | 0.0  | 0      | ok     |
| Ember (fire)          | Hollow Owl (common)         | 5.5          | 7.2       | 4 to 8     | 2            | 45      | 141   | 0.2  | 0      | ok     |
| Ember (fire)          | Root Weasel (common)        | 3.9          | 4.4       | 4 to 8     | 4            | 24      | 102   | 0.0  | 0      | ok     |
| Ember (fire)          | Mire Toad (common)          | 5.9          | 6.7       | 4 to 8     | 2            | 46      | 155   | 0.4  | 0      | ok     |
| Ember (fire)          | Pale Crayfish (common)      | 5.0          | 6.3       | 4 to 8     | 3            | 35      | 134   | 0.0  | 0      | ok     |
| Ember (fire)          | Stumpwalker (common)        | 4.7          | 4.8       | 4 to 8     | 4            | 20      | 122   | 0.0  | 0      | ok     |
| Ember (fire)          | Sporeling (critter)         | 2.3          | 2.6       | 1 to 4     | 1            | 26      | 75    | 0.0  | 0      | ok     |
| Ember (fire)          | Fog Wolf (common)           | 4.9          | 5.7       | 4 to 8     | 6            | 45      | 130   | 0.1  | 0      | ok     |
| Ember (fire)          | Briar Lynx (common)         | 4.5          | 5.2       | 4 to 8     | 3            | 21      | 111   | 0.0  | 0      | ok     |
| Ember (fire)          | Gloom Spider (common)       | 5.3          | 6.0       | 4 to 8     | 5            | 34      | 129   | 0.0  | 0      | ok     |
| Ember (fire)          | Sinkfly (critter)           | 2.3          | 2.4       | 1 to 4     | 1            | 24      | 78    | 0.0  | 0      | ok     |
| Ember (fire)          | Mireling (elite)            | 22.4         | 23.7      | 20 to 40   | 30           | 149     | 449   | 3.4  | 1      | ok     |
| Ember (fire)          | Driftgull (critter)         | 2.3          | 2.5       | 1 to 4     | 1            | 19      | 70    | 0.0  | 0      | ok     |
| Ember (fire)          | Rootling (common)           | 10.3         | 19.5      | 4 to 8     | 9            | 118     | 277   | 1.6  | 0      | listed |
| Ember (fire)          | Hush Bat (critter)          | 2.5          | 2.8       | 1 to 4     | 1            | 24      | 82    | 0.0  | 0      | ok     |
| Ember (fire)          | Greymaw (miniboss)          | 45.4         | 52.1      | 60 to 90   | 46           | 424     | 834   | 6.0  | 0      | listed |
| Ember (fire)          | the Mothwife (miniboss)     | 65.4         | 69.4      | 60 to 90   | 29           | 914     | 936   | 6.1  | 0      | ok     |
| Ember (fire)          | Mother Gloom (miniboss)     | 41.4         | 44.9      | 60 to 90   | 19           | 429     | 811   | 6.0  | 0      | listed |
| Ember (fire)          | the Canopy Talon (miniboss) | 51.4         | 57.3      | 60 to 90   | 14           | 530     | 898   | 6.0  | 0      | listed |
| Ember (fire)          | the Veiled Stag (boss)      | never        | never     | 180 to 300 | 93           | 1595    | 2084  | 9.6  | 5      | listed |
| Ember (fire)          | Reef Eel (common)           | 5.8          | 6.4       | 4 to 8     | 4            | 23      | 138   | 0.0  | 0      | ok     |
| Ember (fire)          | Jellyfloat (common)         | 4.9          | 5.2       | 4 to 8     | 1            | 28      | 119   | 0.0  | 0      | ok     |
| Ember (fire)          | Reef Shark (elite)          | 17.3         | 18.1      | 20 to 40   | 2            | 28      | 363   | 2.0  | 0      | listed |
| Ember (fire)          | Coilback (elite)            | 27.8         | 29.3      | 20 to 40   | 40           | 168     | 539   | 4.2  | 1      | ok     |
| Ember (fire)          | Sand Hopper (critter)       | 2.1          | 3.1       | 1 to 4     | 2            | 21      | 69    | 0.0  | 0      | ok     |
| Ember (fire)          | Shore Otter (critter)       | 2.9          | 3.2       | 1 to 4     | 2            | 19      | 93    | 0.0  | 0      | ok     |
| Ember (fire)          | Shellback Tortoise (common) | 5.7          | 6.1       | 4 to 8     | 3            | 23      | 137   | 0.1  | 0      | ok     |
| Ember (fire)          | Saltwisp (critter)          | 2.8          | 3.0       | 1 to 4     | 1            | 26      | 89    | 0.0  | 0      | ok     |
| Ember (fire)          | Dune Jackal (common)        | 5.8          | 6.4       | 4 to 8     | 5            | 50      | 145   | 0.1  | 0      | ok     |
| Ember (fire)          | Saltcrab (common)           | 5.7          | 6.6       | 4 to 8     | 4            | 31      | 135   | 0.1  | 0      | ok     |
| Ember (fire)          | Brine Slug (common)         | 5.1          | 5.7       | 4 to 8     | 1            | 21      | 129   | 0.1  | 0      | ok     |
| Ember (fire)          | Cliff Goat (common)         | 6.3          | 6.5       | 4 to 8     | 7            | 45      | 144   | 0.1  | 0      | ok     |
| Ember (fire)          | Gull Raider (critter)       | 2.7          | 2.8       | 1 to 4     | 1            | 24      | 93    | 0.0  | 0      | ok     |
| Ember (fire)          | Wreck Rat (critter)         | 2.6          | 3.8       | 1 to 4     | 4            | 23      | 84    | 0.0  | 0      | ok     |
| Ember (fire)          | Kelp Lurker (common)        | 5.8          | 6.8       | 4 to 8     | 3            | 31      | 141   | 0.1  | 0      | ok     |
| Ember (fire)          | Drowned Sailor (common)     | 5.9          | 6.4       | 4 to 8     | 10           | 40      | 150   | 0.1  | 0      | ok     |
| Ember (fire)          | Storm Petrel (critter)      | 2.7          | 2.8       | 1 to 4     | 2            | 20      | 92    | 0.0  | 0      | ok     |
| Ember (fire)          | Barnacle Brute (common)     | 5.8          | 6.3       | 4 to 8     | 4            | 23      | 137   | 0.0  | 0      | ok     |
| Ember (fire)          | Razorbeak (common)          | 7.5          | 9.4       | 4 to 8     | 6            | 58      | 178   | 0.6  | 0      | ok     |
| Ember (fire)          | Slagback (elite)            | 24.6         | 27.1      | 20 to 40   | 25           | 226     | 499   | 4.0  | 1      | ok     |
| Ember (fire)          | Coral Crawler (common)      | 10.7         | 17.2      | 4 to 8     | 10           | 99      | 260   | 1.4  | 0      | listed |
| Ember (fire)          | Cave Shrieker (common)      | 4.3          | 5.1       | 4 to 8     | 2            | 26      | 115   | 0.0  | 0      | ok     |
| Ember (fire)          | Fog Wolf Pup (critter)      | 2.1          | 2.4       | 1 to 4     | 1            | 21      | 76    | 0.0  | 0      | ok     |
| Tide (water)          | Meadow Hare (critter)       | 1.7          | 2.0       | 1 to 4     | 0            | 21      | 42    | 0.0  | 0      | n/a    |
| Tide (water)          | Hedge Sparrow (critter)     | 1.3          | 1.9       | 1 to 4     | 0            | 21      | 37    | 0.0  | 0      | n/a    |
| Tide (water)          | Moor Wisp (critter)         | 1.8          | 2.0       | 1 to 4     | 1            | 26      | 41    | 0.0  | 0      | n/a    |
| Tide (water)          | Downs Ram (common)          | 4.9          | 5.3       | 4 to 8     | 2            | 45      | 100   | 0.0  | 0      | n/a    |
| Tide (water)          | Grain Rat (critter)         | 1.3          | 1.4       | 1 to 4     | 0            | 21      | 35    | 0.0  | 0      | n/a    |
| Tide (water)          | Fox (common)                | 3.0          | 3.8       | 4 to 8     | 1            | 29      | 69    | 0.0  | 0      | n/a    |
| Tide (water)          | Strawman (common)           | 3.8          | 5.0       | 4 to 8     | 1            | 26      | 84    | 0.0  | 0      | n/a    |
| Tide (water)          | Burrow Mole (common)        | 7.8          | 12.6      | 4 to 8     | 4            | 91      | 162   | 0.3  | 0      | n/a    |
| Tide (water)          | Thistle Wasp (critter)      | 1.3          | 1.9       | 1 to 4     | 0            | 24      | 35    | 0.0  | 0      | n/a    |
| Tide (water)          | Barrow Bones (common)       | 4.7          | 4.9       | 4 to 8     | 1            | 45      | 95    | 0.0  | 0      | n/a    |
| Tide (water)          | Reed Crab (common)          | 4.3          | 5.5       | 4 to 8     | 1            | 34      | 90    | 0.0  | 0      | n/a    |
| Tide (water)          | Marsh Leech (common)        | 3.1          | 3.6       | 4 to 8     | 1            | 24      | 68    | 0.0  | 0      | n/a    |
| Tide (water)          | Rubblet (common)            | 4.3          | 5.3       | 4 to 8     | 2            | 26      | 88    | 0.0  | 0      | n/a    |
| Tide (water)          | Crag Hawk (common)          | 5.4          | 6.5       | 4 to 8     | 1            | 39      | 94    | 0.0  | 0      | n/a    |
| Tide (water)          | Moorhound (common)          | 4.2          | 4.7       | 4 to 8     | 2            | 51      | 87    | 0.0  | 0      | n/a    |
| Tide (water)          | Thornling Scout (common)    | 3.0          | 3.6       | 4 to 8     | 1            | 24      | 68    | 0.0  | 0      | listed |
| Tide (water)          | Hollowhorn (miniboss)       | 35.8         | 38.5      | 60 to 90   | 25           | 359     | 519   | 3.0  | 0      | n/a    |
| Tide (water)          | Mossling (common)           | 3.8          | 4.0       | 4 to 8     | 0            | 23      | 82    | 0.0  | 0      | n/a    |
| Tide (water)          | Spitbloom (common)          | 5.1          | 5.7       | 4 to 8     | 1            | 61      | 96    | 0.0  | 0      | n/a    |
| Tide (water)          | Bramble Boar (common)       | 4.5          | 4.9       | 4 to 8     | 1            | 54      | 83    | 0.0  | 0      | n/a    |
| Tide (water)          | Thornling (common)          | 6.3          | 6.7       | 4 to 8     | 1            | 73      | 116   | 0.0  | 0      | ok     |
| Tide (water)          | Fogcap (common)             | 6.0          | 6.7       | 4 to 8     | 3            | 91      | 105   | 0.0  | 0      | ok     |
| Tide (water)          | Cinderback Boar (common)    | 5.0          | 6.3       | 4 to 8     | 3            | 65      | 90    | 0.0  | 0      | ok     |
| Tide (water)          | Old Bramblehide (miniboss)  | 53.1         | 113.1     | 60 to 90   | 52           | 714     | 888   | 6.0  | 0      | listed |
| Tide (water)          | Moss Deer (common)          | 4.4          | 5.0       | 4 to 8     | 5            | 43      | 93    | 0.0  | 0      | ok     |
| Tide (water)          | Nutcache Squirrel (critter) | 2.3          | 2.5       | 1 to 4     | 1            | 21      | 45    | 0.0  | 0      | ok     |
| Tide (water)          | Willow Wisp (critter)       | 2.3          | 3.0       | 1 to 4     | 1            | 26      | 60    | 0.0  | 0      | ok     |
| Tide (water)          | Lantern Moth (critter)      | 2.1          | 2.3       | 1 to 4     | 1            | 23      | 53    | 0.0  | 0      | ok     |
| Tide (water)          | Barkback Beetle (common)    | 5.6          | 6.4       | 4 to 8     | 5            | 51      | 104   | 0.0  | 0      | ok     |
| Tide (water)          | Hollow Owl (common)         | 7.6          | 9.2       | 4 to 8     | 5            | 58      | 136   | 0.0  | 0      | ok     |
| Tide (water)          | Root Weasel (common)        | 4.8          | 5.6       | 4 to 8     | 5            | 40      | 87    | 0.0  | 0      | ok     |
| Tide (water)          | Mire Toad (common)          | 6.8          | 7.2       | 4 to 8     | 4            | 68      | 123   | 0.0  | 0      | ok     |
| Tide (water)          | Pale Crayfish (common)      | 5.7          | 7.2       | 4 to 8     | 3            | 48      | 114   | 0.1  | 0      | ok     |
| Tide (water)          | Stumpwalker (common)        | 5.1          | 6.0       | 4 to 8     | 3            | 44      | 96    | 0.0  | 0      | ok     |
| Tide (water)          | Sporeling (critter)         | 2.1          | 2.2       | 1 to 4     | 1            | 24      | 57    | 0.0  | 0      | ok     |
| Tide (water)          | Fog Wolf (common)           | 5.9          | 6.5       | 4 to 8     | 5            | 64      | 107   | 0.0  | 0      | ok     |
| Tide (water)          | Briar Lynx (common)         | 5.9          | 6.3       | 4 to 8     | 9            | 50      | 97    | 0.0  | 0      | ok     |
| Tide (water)          | Gloom Spider (common)       | 6.6          | 7.0       | 4 to 8     | 5            | 71      | 120   | 0.0  | 0      | ok     |
| Tide (water)          | Sinkfly (critter)           | 1.7          | 1.9       | 1 to 4     | 1            | 23      | 42    | 0.0  | 0      | ok     |
| Tide (water)          | Mireling (elite)            | 27.3         | 29.1      | 20 to 40   | 39           | 216     | 419   | 2.4  | 2      | ok     |
| Tide (water)          | Driftgull (critter)         | 2.1          | 2.2       | 1 to 4     | 0            | 21      | 55    | 0.0  | 0      | ok     |
| Tide (water)          | Rootling (common)           | 7.8          | 14.2      | 4 to 8     | 4            | 94      | 167   | 0.3  | 0      | ok     |
| Tide (water)          | Hush Bat (critter)          | 2.1          | 2.3       | 1 to 4     | 1            | 23      | 56    | 0.0  | 0      | ok     |
| Tide (water)          | Greymaw (miniboss)          | 54.1         | 56.6      | 60 to 90   | 66           | 628     | 841   | 6.0  | 2      | listed |
| Tide (water)          | the Mothwife (miniboss)     | 64.7         | 69.5      | 60 to 90   | 37           | 874     | 894   | 6.0  | 0      | ok     |
| Tide (water)          | Mother Gloom (miniboss)     | 50.3         | 52.7      | 60 to 90   | 21           | 586     | 694   | 4.2  | 0      | listed |
| Tide (water)          | the Canopy Talon (miniboss) | 58.2         | 62.2      | 60 to 90   | 20           | 720     | 835   | 5.2  | 0      | listed |
| Tide (water)          | the Veiled Stag (boss)      | never        | never     | 180 to 300 | 101          | 1634    | 1799  | 10.2 | 7      | listed |
| Tide (water)          | Reef Eel (common)           | 6.5          | 6.9       | 4 to 8     | 5            | 23      | 111   | 0.0  | 0      | ok     |
| Tide (water)          | Jellyfloat (common)         | 5.1          | 5.3       | 4 to 8     | 1            | 24      | 95    | 0.0  | 0      | ok     |
| Tide (water)          | Reef Shark (elite)          | 19.3         | 21.6      | 20 to 40   | 2            | 48      | 340   | 1.6  | 0      | ok     |
| Tide (water)          | Coilback (elite)            | 32.8         | 36.0      | 20 to 40   | 61           | 213     | 447   | 3.0  | 3      | ok     |
| Tide (water)          | Sand Hopper (critter)       | 2.0          | 2.1       | 1 to 4     | 1            | 24      | 57    | 0.0  | 0      | ok     |
| Tide (water)          | Shore Otter (critter)       | 2.7          | 3.2       | 1 to 4     | 1            | 24      | 64    | 0.0  | 0      | ok     |
| Tide (water)          | Shellback Tortoise (common) | 6.4          | 6.9       | 4 to 8     | 7            | 46      | 110   | 0.0  | 0      | ok     |
| Tide (water)          | Saltwisp (critter)          | 2.3          | 3.0       | 1 to 4     | 1            | 26      | 62    | 0.0  | 0      | ok     |
| Tide (water)          | Dune Jackal (common)        | 6.9          | 7.9       | 4 to 8     | 12           | 80      | 126   | 0.0  | 0      | ok     |
| Tide (water)          | Saltcrab (common)           | 6.1          | 7.3       | 4 to 8     | 5            | 44      | 117   | 0.0  | 0      | ok     |
| Tide (water)          | Brine Slug (common)         | 5.6          | 7.2       | 4 to 8     | 2            | 31      | 105   | 0.0  | 0      | ok     |
| Tide (water)          | Cliff Goat (common)         | 7.2          | 7.8       | 4 to 8     | 15           | 64      | 131   | 0.0  | 0      | ok     |
| Tide (water)          | Gull Raider (critter)       | 2.4          | 2.4       | 1 to 4     | 1            | 25      | 62    | 0.0  | 0      | ok     |
| Tide (water)          | Wreck Rat (critter)         | 2.0          | 2.7       | 1 to 4     | 2            | 23      | 60    | 0.0  | 0      | ok     |
| Tide (water)          | Kelp Lurker (common)        | 6.8          | 7.9       | 4 to 8     | 1            | 55      | 122   | 0.0  | 0      | ok     |
| Tide (water)          | Drowned Sailor (common)     | 6.8          | 7.8       | 4 to 8     | 7            | 70      | 134   | 0.0  | 0      | ok     |
| Tide (water)          | Storm Petrel (critter)      | 2.2          | 2.4       | 1 to 4     | 1            | 24      | 60    | 0.0  | 0      | ok     |
| Tide (water)          | Barnacle Brute (common)     | 7.3          | 7.9       | 4 to 8     | 6            | 53      | 127   | 0.0  | 0      | ok     |
| Tide (water)          | Razorbeak (common)          | 9.8          | 12.2      | 4 to 8     | 8            | 76      | 168   | 0.4  | 0      | listed |
| Tide (water)          | Slagback (elite)            | 32.8         | 35.4      | 20 to 40   | 54           | 326     | 448   | 2.8  | 3      | ok     |
| Tide (water)          | Coral Crawler (common)      | 11.2         | 14.8      | 4 to 8     | 11           | 105     | 203   | 0.6  | 0      | listed |
| Tide (water)          | Cave Shrieker (common)      | 5.1          | 5.8       | 4 to 8     | 2            | 50      | 110   | 0.0  | 0      | ok     |
| Tide (water)          | Fog Wolf Pup (critter)      | 2.1          | 2.2       | 1 to 4     | 1            | 21      | 59    | 0.0  | 0      | ok     |
| Stone (earth)         | Meadow Hare (critter)       | 0.9          | 1.3       | 1 to 4     | 0            | 3       | 35    | 0.0  | 0      | n/a    |
| Stone (earth)         | Hedge Sparrow (critter)     | 0.4          | 0.4       | 1 to 4     | 0            | 3       | 35    | 0.0  | 0      | n/a    |
| Stone (earth)         | Moor Wisp (critter)         | 0.9          | 0.9       | 1 to 4     | 0            | 0       | 35    | 0.0  | 0      | n/a    |
| Stone (earth)         | Downs Ram (common)          | 4.3          | 5.3       | 4 to 8     | 1            | 29      | 59    | 0.0  | 0      | n/a    |
| Stone (earth)         | Grain Rat (critter)         | 0.4          | 0.4       | 1 to 4     | 0            | 3       | 35    | 0.0  | 0      | n/a    |
| Stone (earth)         | Fox (common)                | 2.1          | 2.5       | 4 to 8     | 0            | 4       | 35    | 0.0  | 0      | n/a    |
| Stone (earth)         | Strawman (common)           | 3.5          | 3.7       | 4 to 8     | 1            | 23      | 50    | 0.0  | 0      | n/a    |
| Stone (earth)         | Burrow Mole (common)        | 3.4          | 4.5       | 4 to 8     | 1            | 26      | 45    | 0.0  | 0      | n/a    |
| Stone (earth)         | Thistle Wasp (critter)      | 0.9          | 1.3       | 1 to 4     | 0            | 4       | 35    | 0.0  | 0      | n/a    |
| Stone (earth)         | Barrow Bones (common)       | 3.8          | 4.4       | 4 to 8     | 1            | 28      | 42    | 0.0  | 0      | n/a    |
| Stone (earth)         | Reed Crab (common)          | 4.2          | 5.9       | 4 to 8     | 1            | 35      | 63    | 0.0  | 0      | n/a    |
| Stone (earth)         | Marsh Leech (common)        | 2.1          | 2.1       | 4 to 8     | 0            | 1       | 35    | 0.0  | 0      | n/a    |
| Stone (earth)         | Rubblet (common)            | 4.8          | 5.2       | 4 to 8     | 2            | 40      | 49    | 0.0  | 0      | n/a    |
| Stone (earth)         | Crag Hawk (common)          | 2.1          | 2.1       | 4 to 8     | 0            | 0       | 35    | 0.0  | 0      | n/a    |
| Stone (earth)         | Moorhound (common)          | 3.3          | 3.7       | 4 to 8     | 1            | 25      | 38    | 0.0  | 0      | n/a    |
| Stone (earth)         | Thornling Scout (common)    | 3.9          | 6.4       | 4 to 8     | 1            | 39      | 68    | 0.0  | 0      | ok     |
| Stone (earth)         | Hollowhorn (miniboss)       | 38.5         | 67.1      | 60 to 90   | 40           | 394     | 305   | 0.1  | 0      | n/a    |
| Stone (earth)         | Mossling (common)           | 3.4          | 3.9       | 4 to 8     | 1            | 35      | 47    | 0.0  | 0      | n/a    |
| Stone (earth)         | Spitbloom (common)          | 2.7          | 3.9       | 4 to 8     | 0            | 5       | 40    | 0.0  | 0      | n/a    |
| Stone (earth)         | Bramble Boar (common)       | 4.1          | 5.2       | 4 to 8     | 3            | 44      | 63    | 0.0  | 0      | n/a    |
| Stone (earth)         | Thornling (common)          | 6.1          | 7.7       | 4 to 8     | 3            | 73      | 66    | 0.0  | 0      | ok     |
| Stone (earth)         | Fogcap (common)             | 4.0          | 5.2       | 4 to 8     | 1            | 33      | 52    | 0.0  | 0      | ok     |
| Stone (earth)         | Cinderback Boar (common)    | 4.9          | 7.5       | 4 to 8     | 7            | 61      | 70    | 0.0  | 0      | ok     |
| Stone (earth)         | Old Bramblehide (miniboss)  | 57.4         | 115.8     | 60 to 90   | 86           | 756     | 589   | 3.9  | 6      | listed |
| Stone (earth)         | Moss Deer (common)          | 3.9          | 4.4       | 4 to 8     | 2            | 24      | 47    | 0.0  | 0      | ok     |
| Stone (earth)         | Nutcache Squirrel (critter) | 0.9          | 1.3       | 1 to 4     | 0            | 3       | 35    | 0.0  | 0      | ok     |
| Stone (earth)         | Willow Wisp (critter)       | 1.5          | 1.5       | 1 to 4     | 0            | 0       | 35    | 0.0  | 0      | ok     |
| Stone (earth)         | Lantern Moth (critter)      | 0.9          | 1.3       | 1 to 4     | 0            | 3       | 35    | 0.0  | 0      | ok     |
| Stone (earth)         | Barkback Beetle (common)    | 5.3          | 5.7       | 4 to 8     | 3            | 45      | 63    | 0.0  | 0      | ok     |
| Stone (earth)         | Hollow Owl (common)         | 3.9          | 4.2       | 4 to 8     | 0            | 5       | 40    | 0.0  | 0      | ok     |
| Stone (earth)         | Root Weasel (common)        | 3.3          | 3.8       | 4 to 8     | 0            | 3       | 35    | 0.0  | 0      | ok     |
| Stone (earth)         | Mire Toad (common)          | 5.5          | 6.5       | 4 to 8     | 1            | 39      | 52    | 0.0  | 0      | ok     |
| Stone (earth)         | Pale Crayfish (common)      | 5.3          | 7.3       | 4 to 8     | 2            | 55      | 71    | 0.0  | 0      | ok     |
| Stone (earth)         | Stumpwalker (common)        | 5.2          | 5.6       | 4 to 8     | 4            | 44      | 54    | 0.0  | 0      | ok     |
| Stone (earth)         | Sporeling (critter)         | 0.9          | 1.3       | 1 to 4     | 0            | 4       | 35    | 0.0  | 0      | ok     |
| Stone (earth)         | Fog Wolf (common)           | 4.8          | 5.6       | 4 to 8     | 1            | 41      | 38    | 0.0  | 0      | ok     |
| Stone (earth)         | Briar Lynx (common)         | 3.3          | 5.0       | 4 to 8     | 0            | 4       | 37    | 0.0  | 0      | ok     |
| Stone (earth)         | Gloom Spider (common)       | 4.5          | 5.7       | 4 to 8     | 1            | 30      | 40    | 0.0  | 0      | ok     |
| Stone (earth)         | Sinkfly (critter)           | 0.9          | 1.3       | 1 to 4     | 0            | 3       | 35    | 0.0  | 0      | ok     |
| Stone (earth)         | Mireling (elite)            | 23.4         | 25.7      | 20 to 40   | 27           | 191     | 171   | 0.1  | 0      | ok     |
| Stone (earth)         | Driftgull (critter)         | 0.9          | 1.3       | 1 to 4     | 0            | 3       | 35    | 0.0  | 0      | ok     |
| Stone (earth)         | Rootling (common)           | 3.8          | 5.3       | 4 to 8     | 4            | 36      | 65    | 0.0  | 0      | ok     |
| Stone (earth)         | Hush Bat (critter)          | 0.9          | 1.3       | 1 to 4     | 0            | 3       | 35    | 0.0  | 0      | ok     |
| Stone (earth)         | Greymaw (miniboss)          | 61.0         | 66.2      | 60 to 90   | 83           | 689     | 484   | 2.1  | 4      | ok     |
| Stone (earth)         | the Mothwife (miniboss)     | 65.1         | 68.7      | 60 to 90   | 34           | 824     | 467   | 0.1  | 0      | ok     |
| Stone (earth)         | Mother Gloom (miniboss)     | 67.0         | 72.6      | 60 to 90   | 43           | 1140    | 474   | 0.5  | 0      | ok     |
| Stone (earth)         | the Canopy Talon (miniboss) | 65.8         | 72.6      | 60 to 90   | 32           | 1021    | 477   | 0.3  | 0      | ok     |
| Stone (earth)         | the Veiled Stag (boss)      | never        | never     | 180 to 300 | 119          | 1295    | 1068  | 6.5  | 16     | listed |
| Stone (earth)         | Reef Eel (common)           | 5.3          | 6.5       | 4 to 8     | 4            | 26      | 56    | 0.0  | 0      | ok     |
| Stone (earth)         | Jellyfloat (common)         | 4.3          | 4.6       | 4 to 8     | 1            | 26      | 37    | 0.0  | 0      | ok     |
| Stone (earth)         | Reef Shark (elite)          | 20.7         | 22.1      | 20 to 40   | 30           | 146     | 148   | 0.0  | 0      | ok     |
| Stone (earth)         | Coilback (elite)            | 32.3         | 35.2      | 20 to 40   | 64           | 268     | 221   | 0.6  | 4      | ok     |
| Stone (earth)         | Sand Hopper (critter)       | 0.9          | 1.3       | 1 to 4     | 0            | 3       | 35    | 0.0  | 0      | ok     |
| Stone (earth)         | Shore Otter (critter)       | 1.5          | 1.9       | 1 to 4     | 0            | 4       | 35    | 0.0  | 0      | ok     |
| Stone (earth)         | Shellback Tortoise (common) | 5.3          | 6.0       | 4 to 8     | 3            | 25      | 51    | 0.0  | 0      | ok     |
| Stone (earth)         | Saltwisp (critter)          | 1.5          | 1.5       | 1 to 4     | 0            | 0       | 35    | 0.0  | 0      | ok     |
| Stone (earth)         | Dune Jackal (common)        | 5.8          | 6.8       | 4 to 8     | 2            | 39      | 52    | 0.0  | 0      | ok     |
| Stone (earth)         | Saltcrab (common)           | 5.6          | 7.6       | 4 to 8     | 6            | 41      | 59    | 0.0  | 0      | ok     |
| Stone (earth)         | Brine Slug (common)         | 5.2          | 6.0       | 4 to 8     | 2            | 30      | 44    | 0.0  | 0      | ok     |
| Stone (earth)         | Cliff Goat (common)         | 6.2          | 7.2       | 4 to 8     | 3            | 33      | 62    | 0.0  | 0      | ok     |
| Stone (earth)         | Gull Raider (critter)       | 1.5          | 1.9       | 1 to 4     | 0            | 4       | 35    | 0.0  | 0      | ok     |
| Stone (earth)         | Wreck Rat (critter)         | 1.5          | 1.9       | 1 to 4     | 0            | 3       | 35    | 0.0  | 0      | ok     |
| Stone (earth)         | Kelp Lurker (common)        | 6.4          | 7.1       | 4 to 8     | 1            | 55      | 61    | 0.0  | 0      | ok     |
| Stone (earth)         | Drowned Sailor (common)     | 6.4          | 7.2       | 4 to 8     | 5            | 54      | 59    | 0.0  | 0      | ok     |
| Stone (earth)         | Storm Petrel (critter)      | 0.9          | 1.3       | 1 to 4     | 0            | 4       | 35    | 0.0  | 0      | ok     |
| Stone (earth)         | Barnacle Brute (common)     | 5.7          | 7.6       | 4 to 8     | 8            | 29      | 56    | 0.0  | 0      | ok     |
| Stone (earth)         | Razorbeak (common)          | 5.5          | 6.8       | 4 to 8     | 4            | 30      | 57    | 0.0  | 0      | ok     |
| Stone (earth)         | Slagback (elite)            | 27.0         | 32.4      | 20 to 40   | 45           | 235     | 204   | 0.3  | 1      | ok     |
| Stone (earth)         | Coral Crawler (common)      | 5.4          | 6.1       | 4 to 8     | 6            | 33      | 68    | 0.0  | 0      | ok     |
| Stone (earth)         | Cave Shrieker (common)      | 3.3          | 3.7       | 4 to 8     | 0            | 5       | 37    | 0.0  | 0      | ok     |
| Stone (earth)         | Fog Wolf Pup (critter)      | 1.5          | 1.5       | 1 to 4     | 0            | 1       | 35    | 0.0  | 0      | ok     |

## Packs: prepared (tier 2 builds, rank 15)

A pack is as many as the creature's spawner keeps standing together.

| Build                 | Pack               | TTK median s | Damage taken | Food | Fell |
| --------------------- | ------------------ | ------------ | ------------ | ---- | ---- |
| Blades (sword)        | Thornling x4       | 40.9         | 54           | 0.9  | 10%  |
| Blades (sword)        | Fogcap x3          | 15.3         | 52           | 0.6  | 0%   |
| Blades (sword)        | Cinderback Boar x2 | 14.5         | 45           | 0.5  | 10%  |
| Blades (sword)        | Lantern Moth x2    | 3.3          | 1            | 0.0  | 0%   |
| Polearms (spear)      | Thornling x4       | 12.3         | 11           | 0.0  | 0%   |
| Polearms (spear)      | Fogcap x3          | 13.2         | 26           | 0.1  | 0%   |
| Polearms (spear)      | Cinderback Boar x2 | 10.0         | 33           | 0.3  | 0%   |
| Polearms (spear)      | Lantern Moth x2    | 2.5          | 1            | 0.0  | 0%   |
| Heavy Arms (maul)     | Thornling x4       | 35.5         | 89           | 3.5  | 35%  |
| Heavy Arms (maul)     | Fogcap x3          | 16.2         | 67           | 1.1  | 10%  |
| Heavy Arms (maul)     | Cinderback Boar x2 | 12.4         | 51           | 0.5  | 10%  |
| Heavy Arms (maul)     | Lantern Moth x2    | 4.9          | 2            | 0.0  | 0%   |
| Archery (bow)         | Thornling x4       | 24.9         | 69           | 1.6  | 20%  |
| Archery (bow)         | Fogcap x3          | 26.0         | 50           | 0.6  | 5%   |
| Archery (bow)         | Cinderback Boar x2 | 10.2         | 26           | 0.1  | 5%   |
| Archery (bow)         | Lantern Moth x2    | 3.8          | 4            | 0.0  | 0%   |
| Unarmed (cloth wraps) | Thornling x4       | 44.2         | 65           | 2.1  | 15%  |
| Unarmed (cloth wraps) | Fogcap x3          | 15.2         | 35           | 0.1  | 0%   |
| Unarmed (cloth wraps) | Cinderback Boar x2 | 11.9         | 46           | 0.3  | 5%   |
| Unarmed (cloth wraps) | Lantern Moth x2    | 5.2          | 2            | 0.0  | 0%   |
| Ember (fire)          | Thornling x4       | 21.0         | 63           | 3.2  | 15%  |
| Ember (fire)          | Fogcap x3          | 16.2         | 32           | 1.9  | 0%   |
| Ember (fire)          | Cinderback Boar x2 | 10.0         | 17           | 0.9  | 5%   |
| Ember (fire)          | Lantern Moth x2    | 3.2          | 5            | 0.0  | 0%   |
| Tide (water)          | Thornling x4       | 18.8         | 49           | 1.3  | 5%   |
| Tide (water)          | Fogcap x3          | 18.1         | 30           | 0.9  | 0%   |
| Tide (water)          | Cinderback Boar x2 | 10.4         | 54           | 0.5  | 10%  |
| Tide (water)          | Lantern Moth x2    | 2.7          | 2            | 0.0  | 0%   |
| Stone (earth)         | Thornling x4       | 16.2         | 45           | 0.4  | 5%   |
| Stone (earth)         | Fogcap x3          | 12.4         | 48           | 0.3  | 0%   |
| Stone (earth)         | Cinderback Boar x2 | 12.2         | 37           | 0.3  | 0%   |
| Stone (earth)         | Lantern Moth x2    | 2.7          | 1            | 0.0  | 0%   |

## Packs: unprepared (tier 1 builds, rank 0)

The first map does not make a character ready by itself. These are what the outside does to one who walks out without the rank and the gear.

| Build                 | Pack               | TTK median s | Damage taken | Food | Fell |
| --------------------- | ------------------ | ------------ | ------------ | ---- | ---- |
| Blades (sword)        | Thornling x4       | 68.2         | 76           | 3.5  | 55%  |
| Blades (sword)        | Fogcap x3          | 22.9         | 91           | 2.4  | 75%  |
| Blades (sword)        | Cinderback Boar x2 | 18.5         | 68           | 1.6  | 40%  |
| Blades (sword)        | Lantern Moth x2    | 4.4          | 1            | 0.0  | 0%   |
| Polearms (spear)      | Thornling x4       | 18.9         | 18           | 0.1  | 5%   |
| Polearms (spear)      | Fogcap x3          | 20.3         | 48           | 1.0  | 15%  |
| Polearms (spear)      | Cinderback Boar x2 | 17.7         | 51           | 1.3  | 20%  |
| Polearms (spear)      | Lantern Moth x2    | 3.7          | 1            | 0.0  | 0%   |
| Heavy Arms (maul)     | Thornling x4       | 51.3         | 97           | 2.7  | 95%  |
| Heavy Arms (maul)     | Fogcap x3          | 31.3         | 96           | 2.4  | 90%  |
| Heavy Arms (maul)     | Cinderback Boar x2 | 18.3         | 83           | 1.7  | 60%  |
| Heavy Arms (maul)     | Lantern Moth x2    | 5.7          | 3            | 0.0  | 0%   |
| Archery (bow)         | Thornling x4       | 41.3         | 86           | 2.6  | 80%  |
| Archery (bow)         | Fogcap x3          | 45.8         | 57           | 1.8  | 30%  |
| Archery (bow)         | Cinderback Boar x2 | 14.9         | 62           | 1.6  | 30%  |
| Archery (bow)         | Lantern Moth x2    | 5.0          | 7            | 0.0  | 0%   |
| Unarmed (cloth wraps) | Thornling x4       | never        | 100          | 3.4  | 100% |
| Unarmed (cloth wraps) | Fogcap x3          | 30.7         | 88           | 3.3  | 70%  |
| Unarmed (cloth wraps) | Cinderback Boar x2 | 24.7         | 86           | 1.9  | 65%  |
| Unarmed (cloth wraps) | Lantern Moth x2    | 7.2          | 7            | 0.0  | 0%   |
| Ember (fire)          | Thornling x4       | 46.0         | 98           | 6.0  | 95%  |
| Ember (fire)          | Fogcap x3          | 29.7         | 72           | 4.7  | 45%  |
| Ember (fire)          | Cinderback Boar x2 | 16.9         | 73           | 3.1  | 45%  |
| Ember (fire)          | Lantern Moth x2    | 4.5          | 8            | 0.0  | 0%   |
| Tide (water)          | Thornling x4       | 29.8         | 65           | 4.8  | 35%  |
| Tide (water)          | Fogcap x3          | 38.0         | 43           | 4.9  | 15%  |
| Tide (water)          | Cinderback Boar x2 | 17.0         | 74           | 1.8  | 60%  |
| Tide (water)          | Lantern Moth x2    | 3.7          | 6            | 0.0  | 0%   |
| Stone (earth)         | Thornling x4       | 23.6         | 46           | 1.3  | 10%  |
| Stone (earth)         | Fogcap x3          | 18.5         | 83           | 2.1  | 50%  |
| Stone (earth)         | Cinderback Boar x2 | 18.7         | 54           | 1.6  | 10%  |
| Stone (earth)         | Lantern Moth x2    | 3.3          | 1            | 0.0  | 0%   |

## Listed deviations

- `archery|creature.hollowhorn`: A bow stands off a field boss whose melee reach is short, so its damage is not interrupted (about 50 s against a 60 to 90 s band). Fighting from a distance is what the family is for.
- `unarmed|creature.veiled_stag`: About 171 s against a 180 to 300 s band. A perfect dodge pays its Stamina back (POW-M8-23), and the wraps spend all of it on blows.
- `unarmed|creature.bramble_boar`: A boar gives ground before it charges (POW-M8-22) and wraps reach only a step, so part of the fight is spent closing in: about 9.0 s against a 4 to 8 s band.
- `archery|creature.razorbeak`: A Razorbeak swoops through and wheels round (POW-M8-22), so an arrow aimed where it was can miss: about 9.1 s against a 4 to 8 s band.
- `heavy|creature.hollowhorn`: The maul is the fastest melee family against Hollowhorn (about 55 s). A gap between builds, which is accepted (owner decision, see the report notes).
- `archery|creature.old_bramblehide`: A bow stands off a boss whose reach is short, so its damage is not interrupted. Fighting from a distance is what the family is for.
- `unarmed|creature.old_bramblehide`: Wraps give breath back on every hit, so an Unarmed fight is either a clean run (about 50 s) or a long one (over 100 s). The median sits under the band and the spread over it.
- `archery|creature.burrow_mole`: A Burrow Mole dives between strikes and an arrow cannot reach a diving target, so a bow spends most of the fight waiting for it to surface. Melee and spells punish the surface window.
- `unarmed|creature.fox`: Less knockback (knockPct 45): a Fox is skittish and wraps reach only a step, so the fight turns into a chase. Median 9.2 s against a 4 to 8 s band (6.3 s at full knockback).
- `archery|creature.rootling`: A Rootling burrows between strikes, as a Burrow Mole does, and an arrow cannot reach it underground, so a bow spends much of the fight waiting for it to surface. Melee and spells punish the surface window.
- `archery|creature.greymaw`: A bow stands off a field boss whose reach is short, so its damage is not interrupted (about 45 s against a 60 to 90 s band), as with Hollowhorn. Fighting from a distance is what the family is for.
- `archery|creature.mother_gloom`: A bow kites a chaser whose reach is short, so its damage is not interrupted (about 42 s against a 60 to 90 s band), as with Greymaw. Fighting from a distance is what the family is for.
- `archery|creature.canopy_talon`: A bow shoots the Talon on every dive and is never under it (about 45 s against a 60 to 90 s band), as with Greymaw. Fighting from a distance is what the family is for.
- `polearms|creature.mother_gloom`: The spear outreaches a chaser this low to the ground: about 58 s, a second under the band. Raising her Health to lift it pushes the maul and Stone over. A gap between builds, accepted as the others are.
- `blades|creature.old_bramblehide`: A clean run ends in about 56 s against a 60 to 90 s band, a rough one in about 88 s. The median sits just under and the spread fills the band, level with the wraps and the earth mage.
- `heavy|creature.old_bramblehide`: A clean run ends in about 58 s against a 60 to 90 s band, a rough one in about 97 s, level with the sword and the wraps. The maul took over 80 s before it hit harder.
- `heavy|creature.moss_deer`: A deer falls to two blows of a maul: about 2.9 s against a 4 to 8 s band. The same maul is level with the other weapons against everything that fights back.
- `heavy|creature.veiled_stag`: About 175 s against a 180 to 300 s band, level with the wraps. One won fight in ten runs past 220 s.
- `polearms|creature.veiled_stag`: Open: at par the spear build loses the Veiled Stag in most seeds. The fight runs past three minutes on six bread, and the charge outranges the poke. Raised as a design query in POW-M8-03B. The stag can also be calmed without a fight.
- `polearms|creature.reef_shark`: The spear outreaches a circling skirmisher that closes to bite: about 17.6 s against a 20 to 40 s band.
- `archery|creature.reef_shark`: A bow shoots a skirmisher on every pass: about 15 s against a 20 to 40 s band, as with Greymaw.
- `archery|creature.coral_crawler`: A Coral Crawler burrows between strikes, as a Burrow Mole does, and an arrow cannot reach it underground: about 12 s against a 4 to 8 s band.
- `ember|creature.hollowhorn`: A bolt strikes from outside its reach, so nothing interrupts it: about 40 to 58 s against a 60 to 90 s band, level with a bow. Fighting from a distance is what a wand and a staff are for.
- `ember|creature.old_bramblehide`: A bolt strikes from outside its reach, so nothing interrupts it: about 40 to 58 s against a 60 to 90 s band, level with a bow. Fighting from a distance is what a wand and a staff are for.
- `ember|creature.greymaw`: A bolt strikes from outside its reach, so nothing interrupts it: about 40 to 58 s against a 60 to 90 s band, level with a bow. Fighting from a distance is what a wand and a staff are for.
- `ember|creature.mother_gloom`: A bolt strikes from outside its reach, so nothing interrupts it: about 40 to 58 s against a 60 to 90 s band, level with a bow. Fighting from a distance is what a wand and a staff are for.
- `ember|creature.canopy_talon`: A bolt strikes from outside its reach, so nothing interrupts it: about 40 to 58 s against a 60 to 90 s band, level with a bow. Fighting from a distance is what a wand and a staff are for.
- `tide|creature.hollowhorn`: A bolt strikes from outside its reach, so nothing interrupts it: about 40 to 58 s against a 60 to 90 s band, level with a bow. Fighting from a distance is what a wand and a staff are for.
- `tide|creature.old_bramblehide`: A bolt strikes from outside its reach, so nothing interrupts it: about 40 to 58 s against a 60 to 90 s band, level with a bow. Fighting from a distance is what a wand and a staff are for.
- `tide|creature.greymaw`: A bolt strikes from outside its reach, so nothing interrupts it: about 40 to 58 s against a 60 to 90 s band, level with a bow. Fighting from a distance is what a wand and a staff are for.
- `tide|creature.mother_gloom`: A bolt strikes from outside its reach, so nothing interrupts it: about 40 to 58 s against a 60 to 90 s band, level with a bow. Fighting from a distance is what a wand and a staff are for.
- `tide|creature.canopy_talon`: A bolt strikes from outside its reach, so nothing interrupts it: about 40 to 58 s against a 60 to 90 s band, level with a bow. Fighting from a distance is what a wand and a staff are for.
- `ember|creature.burrow_mole`: It burrows between strikes, and a bolt cannot reach it underground, as an arrow cannot: about 10 to 13 s against a 4 to 8 s band. A spell rod or a spear punishes the surface window.
- `ember|creature.rootling`: It burrows between strikes, and a bolt cannot reach it underground, as an arrow cannot: about 10 to 13 s against a 4 to 8 s band. A spell rod or a spear punishes the surface window.
- `ember|creature.coral_crawler`: It burrows between strikes, and a bolt cannot reach it underground, as an arrow cannot: about 10 to 13 s against a 4 to 8 s band. A spell rod or a spear punishes the surface window.
- `tide|creature.burrow_mole`: It burrows between strikes, and a bolt cannot reach it underground, as an arrow cannot: about 10 to 13 s against a 4 to 8 s band. A spell rod or a spear punishes the surface window.
- `tide|creature.coral_crawler`: It burrows between strikes, and a bolt cannot reach it underground, as an arrow cannot: about 10 to 13 s against a 4 to 8 s band. A spell rod or a spear punishes the surface window.
- `ember|creature.veiled_stag`: The simulator has no arena walls: dodging the charges drifts past the leash and the stag heals to full. The blows a mage lands in four minutes come to about its whole Health, no more, and free bolts do not change that. A mage in cloth also falls more often than a fighter in iron. The stag can be calmed without a fight.
- `tide|creature.veiled_stag`: The simulator has no arena walls: dodging the charges drifts past the leash and the stag heals to full. The blows a mage lands in four minutes come to about its whole Health, no more, and free bolts do not change that. A mage in cloth also falls more often than a fighter in iron. The stag can be calmed without a fight.
- `stone|creature.veiled_stag`: The simulator has no arena walls: dodging the charges drifts past the leash and the stag heals to full. The blows a mage lands in four minutes come to about its whole Health, no more, and free bolts do not change that. A mage in cloth also falls more often than a fighter in iron. The stag can be calmed without a fight.
- `ember|creature.thornling_scout`: A staff opens on it before it closes, and it is the frailest of its kind: about 3.2 s against a 4 to 8 s band.
- `tide|creature.thornling_scout`: Splash and a bolt open on it before it closes, and it is the frailest of its kind: about 3.0 s against a 4 to 8 s band, as with a staff.
- `ember|creature.reef_shark`: A staff strikes it on every pass: about 17 s against a 20 to 40 s band, as with a bow.
- `tide|creature.razorbeak`: A Razorbeak wheels round after each swoop, so a bolt aimed where it was can miss: about 9.7 s against a 4 to 8 s band, as with a bow.
- `stone|creature.old_bramblehide`: Stone Fist staggers it on nearly every cast, and the rod keeps the Focus for the next: about 57 s against a 60 to 90 s band, level with the maul.

# Fight simulator report

Made by `npm run fight-sim` (POW-M3-12). Do not edit by hand. Headless fights on the real sim: 20 seeds per cell, 24960 fights. The avatar stands at the start of a fight with the creatures a tile or so away. The policy is the same for every build: lock the nearest, close in, swing, cast the best affordable spell, eat when hurt, and dodge a blow as its telegraph runs out (`tools/fight-sim/harness.ts`). The seed varies the starting distance and the first swing, so each cell is a spread.

- Par ranks (`balance/skills.ts`): tier 1 is 0, tier 2 is 15. Each build wears the best gear of its tier the content has. Mages carry Focus potions and everyone carries bread; both count under Food. Every family has a tier 2 weapon.
- Targets (design/04): common 4 to 8 s, elite 20 to 40 s, miniboss 60 to 90 s, regional boss 180 to 300 s, with 0.75 s of give on either side for a median of a spread. Targets are checked at par: a build of the creature's own tier against one creature. The cave miniboss is the gate out of the first map, so it is met by a tier 2 build (rank 15, tier 2 gear).
- **Outside the first map.** The 28 tier 2 creatures belong to Whisperwood (`content/world/regions.ts`). They are tuned for rank 15 and tier 2 gear, and they are not kind to anyone else: see the packs below.
- **Gaps between builds are accepted** (owner decision). A family that loses a pack fight that another wins is not a defect: each build is meant to help somewhere in its progression, and these tables show where it does not yet. The thresholds bound the average, not each family.
- Damage taken is Health lost. Stamina and Focus are whole points spent. Fell is the share of fights where the avatar went down before the creatures did.

**At par:** 537 of 592 cells are inside their target band. 55 are outside: 55 listed with a reason, 0 unlisted. A prepared character fell in 0 of 9440 fights against one common creature. Against a pack, prepared builds fell in 13% of fights and unprepared ones (tier 1 gear, rank 0) in 45%. 1468 of 24960 fights over all ended in a fall.

## Tier 1 (par rank 0)

| Build | Creature | TTK median s | TTK p90 s | Target s | Damage taken | Stamina | Focus | Food | Deaths | At par |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Blades (sword) | Meadow Hare (critter) | 2.2 | 2.4 | 1 to 4 | 0 | 26 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Hedge Sparrow (critter) | 1.0 | 2.0 | 1 to 4 | 0 | 8 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Moor Wisp (critter) | 2.7 | 2.8 | 1 to 4 | 0 | 23 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Downs Ram (common) | 7.8 | 8.4 | 4 to 8 | 2 | 69 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Grain Rat (critter) | 1.0 | 2.0 | 1 to 4 | 0 | 8 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Fox (common) | 4.9 | 7.7 | 4 to 8 | 1 | 36 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Strawman (common) | 5.9 | 7.0 | 4 to 8 | 2 | 43 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Burrow Mole (common) | 5.9 | 8.8 | 4 to 8 | 2 | 53 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Thistle Wasp (critter) | 1.0 | 2.2 | 1 to 4 | 0 | 9 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Barrow Bones (common) | 6.6 | 7.7 | 4 to 8 | 2 | 61 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Reed Crab (common) | 7.6 | 8.1 | 4 to 8 | 1 | 66 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Marsh Leech (common) | 4.6 | 4.8 | 4 to 8 | 1 | 20 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Rubblet (common) | 8.0 | 8.5 | 4 to 8 | 3 | 68 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Crag Hawk (common) | 4.3 | 4.9 | 4 to 8 | 2 | 20 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Moorhound (common) | 6.0 | 6.6 | 4 to 8 | 2 | 50 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Thornling Scout (common) | 6.5 | 9.8 | 4 to 8 | 4 | 58 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Hollowhorn (miniboss) | 62.0 | 109.4 | 60 to 90 | 53 | 801 | 0 | 2.9 | 2 | ok |
| Blades (sword) | Mossling (common) | 5.5 | 6.2 | 4 to 8 | 1 | 48 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Spitbloom (common) | 4.6 | 5.3 | 4 to 8 | 0 | 24 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Bramble Boar (common) | 6.2 | 8.5 | 4 to 8 | 5 | 70 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Thornling (common) | 9.2 | 10.4 | 4 to 8 | 5 | 113 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Fogcap (common) | 6.1 | 7.0 | 4 to 8 | 1 | 38 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Cinderback Boar (common) | 8.0 | 9.6 | 4 to 8 | 17 | 94 | 0 | 0.1 | 0 | n/a |
| Blades (sword) | Old Bramblehide (miniboss) | 115.1 | 159.6 | 60 to 90 | 54 | 888 | 0 | 3.1 | 1 | n/a |
| Blades (sword) | Moss Deer (common) | 6.4 | 7.0 | 4 to 8 | 5 | 48 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Nutcache Squirrel (critter) | 1.6 | 3.7 | 1 to 4 | 0 | 8 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Willow Wisp (critter) | 2.7 | 2.9 | 1 to 4 | 1 | 23 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Lantern Moth (critter) | 1.6 | 2.7 | 1 to 4 | 0 | 6 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Barkback Beetle (common) | 8.9 | 9.8 | 4 to 8 | 7 | 81 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Hollow Owl (common) | 6.7 | 7.2 | 4 to 8 | 4 | 21 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Root Weasel (common) | 7.6 | 8.5 | 4 to 8 | 7 | 40 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Mire Toad (common) | 9.5 | 10.8 | 4 to 8 | 4 | 73 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Pale Crayfish (common) | 8.6 | 10.8 | 4 to 8 | 7 | 76 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Stumpwalker (common) | 8.3 | 9.1 | 4 to 8 | 7 | 75 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Sporeling (critter) | 1.6 | 2.9 | 1 to 4 | 0 | 6 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Fog Wolf (common) | 8.2 | 8.8 | 4 to 8 | 5 | 54 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Briar Lynx (common) | 8.2 | 11.1 | 4 to 8 | 10 | 46 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Gloom Spider (common) | 7.9 | 8.9 | 4 to 8 | 6 | 41 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Sinkfly (critter) | 1.6 | 2.4 | 1 to 4 | 0 | 5 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Mireling (elite) | 39.7 | 42.3 | 20 to 40 | 45 | 335 | 0 | 0.9 | 5 | n/a |
| Blades (sword) | Driftgull (critter) | 1.0 | 2.3 | 1 to 4 | 0 | 6 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Rootling (common) | 6.6 | 10.8 | 4 to 8 | 5 | 71 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Hush Bat (critter) | 1.6 | 2.4 | 1 to 4 | 0 | 5 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Greymaw (miniboss) | 98.3 | 164.2 | 60 to 90 | 76 | 1310 | 0 | 5.0 | 8 | n/a |
| Blades (sword) | the Mothwife (miniboss) | 110.2 | 115.7 | 60 to 90 | 37 | 1428 | 0 | 2.1 | 0 | n/a |
| Blades (sword) | the Sea Hag's Crab (miniboss) | 106.0 | 164.3 | 60 to 90 | 83 | 1176 | 0 | 5.5 | 11 | n/a |
| Blades (sword) | the Drowned Captain (miniboss) | 116.3 | 116.3 | 60 to 90 | 98 | 1036 | 0 | 7.0 | 19 | n/a |
| Blades (sword) | the Razorbeak Queen (miniboss) | 104.5 | 183.1 | 60 to 90 | 38 | 974 | 0 | 1.3 | 0 | n/a |
| Blades (sword) | Mother Gloom (miniboss) | 115.0 | 121.0 | 60 to 90 | 47 | 1943 | 0 | 3.0 | 2 | n/a |
| Blades (sword) | the Canopy Talon (miniboss) | 119.8 | 200.9 | 60 to 90 | 51 | 2123 | 0 | 2.5 | 0 | n/a |
| Blades (sword) | the Veiled Stag (boss) | 225.0 | 225.0 | 180 to 300 | 81 | 1305 | 0 | 5.2 | 11 | n/a |
| Blades (sword) | Reef Eel (common) | 8.8 | 10.1 | 4 to 8 | 10 | 51 | 0 | 0.1 | 0 | n/a |
| Blades (sword) | Jellyfloat (common) | 8.0 | 9.0 | 4 to 8 | 5 | 79 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Reef Shark (elite) | 34.1 | 37.2 | 20 to 40 | 27 | 278 | 0 | 0.8 | 0 | n/a |
| Blades (sword) | Coilback (elite) | 53.1 | 55.4 | 20 to 40 | 65 | 423 | 0 | 0.8 | 7 | n/a |
| Blades (sword) | Sand Hopper (critter) | 1.6 | 2.8 | 1 to 4 | 0 | 5 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Shore Otter (critter) | 3.8 | 5.8 | 1 to 4 | 1 | 33 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Shellback Tortoise (common) | 9.7 | 10.2 | 4 to 8 | 10 | 69 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Saltwisp (critter) | 3.2 | 3.4 | 1 to 4 | 1 | 23 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Dune Jackal (common) | 9.5 | 10.4 | 4 to 8 | 7 | 55 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Saltcrab (common) | 10.4 | 11.3 | 4 to 8 | 7 | 91 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Brine Slug (common) | 8.5 | 10.0 | 4 to 8 | 11 | 58 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Cliff Goat (common) | 8.5 | 9.5 | 4 to 8 | 5 | 30 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Gull Raider (critter) | 2.9 | 3.1 | 1 to 4 | 2 | 21 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Wreck Rat (critter) | 2.5 | 3.4 | 1 to 4 | 0 | 8 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Kelp Lurker (common) | 9.8 | 12.1 | 4 to 8 | 8 | 78 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Drowned Sailor (common) | 10.3 | 10.8 | 4 to 8 | 9 | 85 | 0 | 0.1 | 0 | n/a |
| Blades (sword) | Storm Petrel (critter) | 1.6 | 2.8 | 1 to 4 | 0 | 8 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Barnacle Brute (common) | 9.9 | 10.4 | 4 to 8 | 4 | 66 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Razorbeak (common) | 8.1 | 10.0 | 4 to 8 | 6 | 41 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Slagback (elite) | 45.1 | 76.2 | 20 to 40 | 56 | 409 | 0 | 1.0 | 7 | n/a |
| Blades (sword) | Coral Crawler (common) | 9.4 | 11.3 | 4 to 8 | 12 | 58 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Cave Shrieker (common) | 5.8 | 6.6 | 4 to 8 | 3 | 29 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Kingclaw (miniboss) | 108.2 | 111.5 | 60 to 90 | 99 | 1244 | 0 | 5.7 | 17 | n/a |
| Polearms (spear) | Meadow Hare (critter) | 1.3 | 2.5 | 1 to 4 | 0 | 13 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Hedge Sparrow (critter) | 1.3 | 2.0 | 1 to 4 | 0 | 5 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Moor Wisp (critter) | 2.8 | 3.2 | 1 to 4 | 0 | 26 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Downs Ram (common) | 7.6 | 8.3 | 4 to 8 | 0 | 55 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Grain Rat (critter) | 0.7 | 1.3 | 1 to 4 | 0 | 3 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Fox (common) | 5.1 | 7.2 | 4 to 8 | 0 | 30 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Strawman (common) | 6.4 | 6.9 | 4 to 8 | 0 | 58 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Burrow Mole (common) | 6.5 | 11.0 | 4 to 8 | 1 | 51 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Thistle Wasp (critter) | 1.3 | 2.0 | 1 to 4 | 0 | 5 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Barrow Bones (common) | 6.9 | 7.5 | 4 to 8 | 0 | 59 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Reed Crab (common) | 7.1 | 9.3 | 4 to 8 | 0 | 49 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Marsh Leech (common) | 3.8 | 4.5 | 4 to 8 | 0 | 3 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Rubblet (common) | 7.8 | 8.9 | 4 to 8 | 0 | 54 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Crag Hawk (common) | 4.6 | 5.8 | 4 to 8 | 1 | 26 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Moorhound (common) | 5.9 | 6.8 | 4 to 8 | 0 | 55 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Thornling Scout (common) | 6.3 | 8.7 | 4 to 8 | 0 | 50 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Hollowhorn (miniboss) | 60.7 | 94.2 | 60 to 90 | 71 | 731 | 0 | 4.5 | 7 | ok |
| Polearms (spear) | Mossling (common) | 5.8 | 6.6 | 4 to 8 | 0 | 59 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Spitbloom (common) | 6.1 | 7.0 | 4 to 8 | 1 | 54 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Bramble Boar (common) | 6.6 | 9.2 | 4 to 8 | 2 | 70 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Thornling (common) | 9.9 | 10.9 | 4 to 8 | 0 | 104 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Fogcap (common) | 8.8 | 10.2 | 4 to 8 | 4 | 101 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Cinderback Boar (common) | 8.0 | 10.2 | 4 to 8 | 8 | 104 | 0 | 0.1 | 0 | n/a |
| Polearms (spear) | Old Bramblehide (miniboss) | 93.8 | 238.7 | 60 to 90 | 94 | 1424 | 0 | 6.8 | 17 | n/a |
| Polearms (spear) | Moss Deer (common) | 7.2 | 8.1 | 4 to 8 | 0 | 68 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Nutcache Squirrel (critter) | 3.2 | 3.8 | 1 to 4 | 0 | 14 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Willow Wisp (critter) | 3.4 | 3.8 | 1 to 4 | 1 | 26 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Lantern Moth (critter) | 1.3 | 2.0 | 1 to 4 | 0 | 3 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Barkback Beetle (common) | 7.7 | 8.4 | 4 to 8 | 0 | 29 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Hollow Owl (common) | 7.6 | 9.3 | 4 to 8 | 1 | 40 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Root Weasel (common) | 6.3 | 7.7 | 4 to 8 | 0 | 29 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Mire Toad (common) | 10.4 | 10.9 | 4 to 8 | 0 | 69 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Pale Crayfish (common) | 8.2 | 8.3 | 4 to 8 | 0 | 26 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Stumpwalker (common) | 8.7 | 9.4 | 4 to 8 | 0 | 74 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Sporeling (critter) | 2.0 | 2.7 | 1 to 4 | 0 | 5 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Fog Wolf (common) | 9.0 | 9.5 | 4 to 8 | 0 | 74 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Briar Lynx (common) | 9.5 | 12.1 | 4 to 8 | 0 | 65 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Gloom Spider (common) | 9.1 | 9.6 | 4 to 8 | 0 | 58 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Sinkfly (critter) | 1.3 | 2.0 | 1 to 4 | 0 | 3 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Mireling (elite) | 41.2 | 43.7 | 20 to 40 | 37 | 324 | 0 | 0.3 | 1 | n/a |
| Polearms (spear) | Driftgull (critter) | 1.3 | 2.5 | 1 to 4 | 0 | 13 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Rootling (common) | 12.8 | 19.5 | 4 to 8 | 8 | 128 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Hush Bat (critter) | 2.0 | 2.1 | 1 to 4 | 0 | 3 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Greymaw (miniboss) | 99.7 | 167.6 | 60 to 90 | 94 | 848 | 0 | 6.3 | 16 | n/a |
| Polearms (spear) | the Mothwife (miniboss) | 99.4 | 103.6 | 60 to 90 | 45 | 1301 | 0 | 2.1 | 2 | n/a |
| Polearms (spear) | the Sea Hag's Crab (miniboss) | 100.2 | 104.2 | 60 to 90 | 52 | 1618 | 0 | 2.6 | 2 | n/a |
| Polearms (spear) | the Drowned Captain (miniboss) | 97.6 | 99.0 | 60 to 90 | 78 | 1078 | 0 | 6.3 | 6 | n/a |
| Polearms (spear) | the Razorbeak Queen (miniboss) | 100.4 | 205.1 | 60 to 90 | 76 | 1333 | 0 | 3.6 | 8 | n/a |
| Polearms (spear) | Mother Gloom (miniboss) | 95.5 | 97.8 | 60 to 90 | 26 | 1394 | 0 | 0.2 | 0 | n/a |
| Polearms (spear) | the Canopy Talon (miniboss) | 97.7 | 103.5 | 60 to 90 | 28 | 1425 | 0 | 0.4 | 0 | n/a |
| Polearms (spear) | the Veiled Stag (boss) | never | never | 180 to 300 | 98 | 1254 | 0 | 6.5 | 19 | n/a |
| Polearms (spear) | Reef Eel (common) | 10.6 | 11.4 | 4 to 8 | 21 | 98 | 0 | 0.2 | 0 | n/a |
| Polearms (spear) | Jellyfloat (common) | 6.7 | 7.1 | 4 to 8 | 4 | 24 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Reef Shark (elite) | 28.8 | 29.4 | 20 to 40 | 2 | 26 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Coilback (elite) | 56.4 | 56.4 | 20 to 40 | 92 | 310 | 0 | 0.3 | 18 | n/a |
| Polearms (spear) | Sand Hopper (critter) | 2.6 | 3.1 | 1 to 4 | 0 | 14 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Shore Otter (critter) | 4.3 | 6.2 | 1 to 4 | 0 | 24 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Shellback Tortoise (common) | 7.9 | 8.8 | 4 to 8 | 0 | 11 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Saltwisp (critter) | 3.4 | 3.8 | 1 to 4 | 1 | 26 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Dune Jackal (common) | 10.4 | 11.8 | 4 to 8 | 0 | 79 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Saltcrab (common) | 9.6 | 12.4 | 4 to 8 | 0 | 63 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Brine Slug (common) | 7.4 | 8.2 | 4 to 8 | 0 | 10 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Cliff Goat (common) | 11.6 | 12.5 | 4 to 8 | 0 | 93 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Gull Raider (critter) | 3.1 | 3.3 | 1 to 4 | 0 | 18 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Wreck Rat (critter) | 3.1 | 3.7 | 1 to 4 | 0 | 14 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Kelp Lurker (common) | 8.5 | 9.4 | 4 to 8 | 0 | 9 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Drowned Sailor (common) | 10.0 | 10.9 | 4 to 8 | 0 | 73 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Storm Petrel (critter) | 2.6 | 3.1 | 1 to 4 | 0 | 18 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Barnacle Brute (common) | 10.1 | 10.8 | 4 to 8 | 0 | 48 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Razorbeak (common) | 9.1 | 12.7 | 4 to 8 | 2 | 61 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Slagback (elite) | 48.4 | 50.9 | 20 to 40 | 30 | 475 | 0 | 0.9 | 3 | n/a |
| Polearms (spear) | Coral Crawler (common) | 9.7 | 11.4 | 4 to 8 | 6 | 44 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Cave Shrieker (common) | 6.2 | 7.0 | 4 to 8 | 0 | 34 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Kingclaw (miniboss) | 85.5 | 92.2 | 60 to 90 | 5 | 905 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Meadow Hare (critter) | 1.2 | 2.3 | 1 to 4 | 0 | 3 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Hedge Sparrow (critter) | 1.2 | 2.3 | 1 to 4 | 0 | 3 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Moor Wisp (critter) | 1.2 | 1.2 | 1 to 4 | 0 | 0 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Downs Ram (common) | 5.8 | 7.1 | 4 to 8 | 1 | 26 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Grain Rat (critter) | 1.2 | 2.3 | 1 to 4 | 0 | 3 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Fox (common) | 3.3 | 6.9 | 4 to 8 | 0 | 9 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Strawman (common) | 4.8 | 6.2 | 4 to 8 | 1 | 30 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Burrow Mole (common) | 6.4 | 9.5 | 4 to 8 | 2 | 54 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Thistle Wasp (critter) | 1.2 | 2.4 | 1 to 4 | 0 | 5 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Barrow Bones (common) | 5.8 | 7.1 | 4 to 8 | 1 | 45 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Reed Crab (common) | 5.8 | 9.1 | 4 to 8 | 1 | 30 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Marsh Leech (common) | 4.2 | 4.2 | 4 to 8 | 0 | 0 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Rubblet (common) | 7.3 | 7.9 | 4 to 8 | 3 | 46 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Crag Hawk (common) | 4.2 | 4.2 | 4 to 8 | 0 | 0 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Moorhound (common) | 4.7 | 6.0 | 4 to 8 | 2 | 34 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Thornling Scout (common) | 8.3 | 12.9 | 4 to 8 | 7 | 65 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Hollowhorn (miniboss) | 56.4 | 103.2 | 60 to 90 | 56 | 559 | 0 | 3.0 | 0 | listed |
| Heavy Arms (maul) | Mossling (common) | 5.6 | 6.1 | 4 to 8 | 1 | 41 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Spitbloom (common) | 4.8 | 6.0 | 4 to 8 | 1 | 28 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Bramble Boar (common) | 6.0 | 10.8 | 4 to 8 | 3 | 66 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Thornling (common) | 7.7 | 9.1 | 4 to 8 | 3 | 51 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Fogcap (common) | 5.8 | 7.0 | 4 to 8 | 2 | 28 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Cinderback Boar (common) | 8.6 | 12.6 | 4 to 8 | 14 | 111 | 0 | 0.1 | 0 | n/a |
| Heavy Arms (maul) | Old Bramblehide (miniboss) | 86.5 | 170.7 | 60 to 90 | 90 | 863 | 0 | 6.0 | 14 | n/a |
| Heavy Arms (maul) | Moss Deer (common) | 5.8 | 6.2 | 4 to 8 | 2 | 34 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Nutcache Squirrel (critter) | 2.3 | 5.9 | 1 to 4 | 0 | 6 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Willow Wisp (critter) | 2.3 | 2.3 | 1 to 4 | 0 | 0 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Lantern Moth (critter) | 1.2 | 2.3 | 1 to 4 | 0 | 3 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Barkback Beetle (common) | 9.2 | 9.5 | 4 to 8 | 15 | 63 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Hollow Owl (common) | 6.9 | 8.9 | 4 to 8 | 3 | 34 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Root Weasel (common) | 5.2 | 5.2 | 4 to 8 | 0 | 0 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Mire Toad (common) | 8.6 | 9.6 | 4 to 8 | 2 | 31 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Pale Crayfish (common) | 6.8 | 6.9 | 4 to 8 | 3 | 23 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Stumpwalker (common) | 7.6 | 8.1 | 4 to 8 | 6 | 50 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Sporeling (critter) | 2.3 | 2.4 | 1 to 4 | 0 | 5 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Fog Wolf (common) | 7.5 | 8.9 | 4 to 8 | 4 | 33 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Briar Lynx (common) | 7.4 | 9.9 | 4 to 8 | 8 | 38 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Gloom Spider (common) | 7.6 | 7.8 | 4 to 8 | 4 | 24 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Sinkfly (critter) | 1.2 | 2.4 | 1 to 4 | 0 | 3 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Mireling (elite) | 38.9 | 40.9 | 20 to 40 | 39 | 259 | 0 | 1.1 | 1 | n/a |
| Heavy Arms (maul) | Driftgull (critter) | 1.2 | 2.3 | 1 to 4 | 0 | 3 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Rootling (common) | 8.3 | 16.4 | 4 to 8 | 9 | 114 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Hush Bat (critter) | 1.2 | 2.3 | 1 to 4 | 0 | 3 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Greymaw (miniboss) | 90.9 | 94.7 | 60 to 90 | 94 | 815 | 0 | 6.7 | 16 | n/a |
| Heavy Arms (maul) | the Mothwife (miniboss) | 104.7 | 110.0 | 60 to 90 | 75 | 1126 | 0 | 5.5 | 8 | n/a |
| Heavy Arms (maul) | the Sea Hag's Crab (miniboss) | 97.6 | 110.7 | 60 to 90 | 94 | 886 | 0 | 6.3 | 17 | n/a |
| Heavy Arms (maul) | the Drowned Captain (miniboss) | never | never | 60 to 90 | 100 | 671 | 0 | 7.0 | 20 | n/a |
| Heavy Arms (maul) | the Razorbeak Queen (miniboss) | 99.8 | 107.2 | 60 to 90 | 74 | 815 | 0 | 5.2 | 8 | n/a |
| Heavy Arms (maul) | Mother Gloom (miniboss) | 105.2 | 114.3 | 60 to 90 | 77 | 1570 | 0 | 5.5 | 8 | n/a |
| Heavy Arms (maul) | the Canopy Talon (miniboss) | 108.1 | 194.7 | 60 to 90 | 82 | 1643 | 0 | 5.8 | 10 | n/a |
| Heavy Arms (maul) | the Veiled Stag (boss) | never | never | 180 to 300 | 87 | 611 | 0 | 6.4 | 12 | n/a |
| Heavy Arms (maul) | Reef Eel (common) | 9.8 | 10.5 | 4 to 8 | 15 | 56 | 0 | 0.1 | 0 | n/a |
| Heavy Arms (maul) | Jellyfloat (common) | 7.3 | 9.9 | 4 to 8 | 3 | 56 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Reef Shark (elite) | 31.8 | 35.2 | 20 to 40 | 16 | 163 | 0 | 0.5 | 0 | n/a |
| Heavy Arms (maul) | Coilback (elite) | 49.9 | 56.6 | 20 to 40 | 95 | 215 | 0 | 0.1 | 17 | n/a |
| Heavy Arms (maul) | Sand Hopper (critter) | 2.3 | 2.3 | 1 to 4 | 0 | 3 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Shore Otter (critter) | 3.3 | 6.7 | 1 to 4 | 0 | 9 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Shellback Tortoise (common) | 9.7 | 10.6 | 4 to 8 | 11 | 59 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Saltwisp (critter) | 2.3 | 2.3 | 1 to 4 | 0 | 0 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Dune Jackal (common) | 8.7 | 10.9 | 4 to 8 | 5 | 40 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Saltcrab (common) | 8.7 | 9.1 | 4 to 8 | 3 | 31 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Brine Slug (common) | 7.7 | 10.0 | 4 to 8 | 3 | 48 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Cliff Goat (common) | 9.7 | 11.0 | 4 to 8 | 4 | 34 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Gull Raider (critter) | 2.3 | 3.3 | 1 to 4 | 0 | 5 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Wreck Rat (critter) | 3.3 | 3.3 | 1 to 4 | 0 | 3 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Kelp Lurker (common) | 8.7 | 10.2 | 4 to 8 | 3 | 39 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Drowned Sailor (common) | 8.7 | 8.9 | 4 to 8 | 4 | 34 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Storm Petrel (critter) | 2.3 | 2.3 | 1 to 4 | 0 | 5 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Barnacle Brute (common) | 10.0 | 10.7 | 4 to 8 | 12 | 71 | 0 | 0.1 | 0 | n/a |
| Heavy Arms (maul) | Razorbeak (common) | 8.8 | 9.0 | 4 to 8 | 4 | 25 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Slagback (elite) | 42.4 | 48.9 | 20 to 40 | 86 | 259 | 0 | 0.9 | 15 | n/a |
| Heavy Arms (maul) | Coral Crawler (common) | 7.5 | 8.5 | 4 to 8 | 3 | 29 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Cave Shrieker (common) | 5.2 | 6.3 | 4 to 8 | 0 | 4 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Kingclaw (miniboss) | 96.7 | 96.7 | 60 to 90 | 96 | 681 | 0 | 5.6 | 18 | n/a |
| Archery (bow) | Meadow Hare (critter) | 2.1 | 2.4 | 1 to 4 | 1 | 23 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Hedge Sparrow (critter) | 1.8 | 2.3 | 1 to 4 | 1 | 21 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Moor Wisp (critter) | 3.0 | 3.1 | 1 to 4 | 1 | 23 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Downs Ram (common) | 7.0 | 7.8 | 4 to 8 | 2 | 59 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Grain Rat (critter) | 1.6 | 1.9 | 1 to 4 | 1 | 23 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Fox (common) | 4.9 | 6.1 | 4 to 8 | 1 | 31 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Strawman (common) | 5.7 | 6.5 | 4 to 8 | 2 | 40 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Burrow Mole (common) | 13.1 | 21.7 | 4 to 8 | 3 | 143 | 0 | 0.0 | 0 | listed |
| Archery (bow) | Thistle Wasp (critter) | 2.0 | 2.3 | 1 to 4 | 1 | 25 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Barrow Bones (common) | 6.3 | 6.9 | 4 to 8 | 2 | 55 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Reed Crab (common) | 7.8 | 8.1 | 4 to 8 | 1 | 51 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Marsh Leech (common) | 4.5 | 4.8 | 4 to 8 | 1 | 26 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Rubblet (common) | 5.6 | 6.6 | 4 to 8 | 2 | 30 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Crag Hawk (common) | 4.3 | 6.2 | 4 to 8 | 2 | 26 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Moorhound (common) | 5.8 | 6.4 | 4 to 8 | 2 | 55 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Thornling Scout (common) | 5.4 | 6.3 | 4 to 8 | 3 | 38 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Hollowhorn (miniboss) | 46.6 | 48.9 | 60 to 90 | 27 | 385 | 0 | 0.1 | 0 | listed |
| Archery (bow) | Mossling (common) | 5.9 | 6.3 | 4 to 8 | 2 | 56 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Spitbloom (common) | 6.7 | 8.6 | 4 to 8 | 1 | 60 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Bramble Boar (common) | 5.9 | 7.4 | 4 to 8 | 2 | 68 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Thornling (common) | 8.8 | 10.3 | 4 to 8 | 7 | 96 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Fogcap (common) | 11.4 | 14.1 | 4 to 8 | 7 | 143 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Cinderback Boar (common) | 7.4 | 9.2 | 4 to 8 | 8 | 83 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Old Bramblehide (miniboss) | 63.9 | 113.5 | 60 to 90 | 26 | 546 | 0 | 0.6 | 0 | n/a |
| Archery (bow) | Moss Deer (common) | 7.3 | 7.6 | 4 to 8 | 10 | 70 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Nutcache Squirrel (critter) | 3.5 | 3.7 | 1 to 4 | 1 | 21 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Willow Wisp (critter) | 3.1 | 3.8 | 1 to 4 | 2 | 24 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Lantern Moth (critter) | 2.8 | 3.0 | 1 to 4 | 1 | 24 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Barkback Beetle (common) | 7.9 | 8.8 | 4 to 8 | 5 | 64 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Hollow Owl (common) | 7.4 | 8.5 | 4 to 8 | 7 | 54 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Root Weasel (common) | 5.7 | 7.8 | 4 to 8 | 4 | 31 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Mire Toad (common) | 7.7 | 8.3 | 4 to 8 | 1 | 53 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Pale Crayfish (common) | 9.3 | 10.2 | 4 to 8 | 7 | 51 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Stumpwalker (common) | 7.2 | 7.3 | 4 to 8 | 7 | 48 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Sporeling (critter) | 2.8 | 3.0 | 1 to 4 | 2 | 24 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Fog Wolf (common) | 7.1 | 8.0 | 4 to 8 | 7 | 58 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Briar Lynx (common) | 6.2 | 8.3 | 4 to 8 | 5 | 30 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Gloom Spider (common) | 7.7 | 8.1 | 4 to 8 | 3 | 59 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Sinkfly (critter) | 2.3 | 2.7 | 1 to 4 | 2 | 21 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Mireling (elite) | 30.6 | 32.9 | 20 to 40 | 30 | 184 | 0 | 0.2 | 0 | n/a |
| Archery (bow) | Driftgull (critter) | 2.1 | 2.3 | 1 to 4 | 1 | 21 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Rootling (common) | 12.7 | 20.5 | 4 to 8 | 13 | 119 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Hush Bat (critter) | 2.7 | 2.9 | 1 to 4 | 1 | 23 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Greymaw (miniboss) | 68.1 | 129.1 | 60 to 90 | 40 | 595 | 0 | 1.7 | 2 | n/a |
| Archery (bow) | the Mothwife (miniboss) | 108.3 | 115.7 | 60 to 90 | 32 | 1619 | 0 | 0.4 | 0 | n/a |
| Archery (bow) | the Sea Hag's Crab (miniboss) | 67.4 | 74.6 | 60 to 90 | 19 | 430 | 0 | 0.5 | 0 | n/a |
| Archery (bow) | the Drowned Captain (miniboss) | 63.7 | 65.2 | 60 to 90 | 39 | 374 | 0 | 1.4 | 0 | n/a |
| Archery (bow) | the Razorbeak Queen (miniboss) | 97.7 | 104.6 | 60 to 90 | 25 | 1231 | 0 | 0.3 | 0 | n/a |
| Archery (bow) | Mother Gloom (miniboss) | 70.2 | 72.6 | 60 to 90 | 21 | 712 | 0 | 0.3 | 0 | n/a |
| Archery (bow) | the Canopy Talon (miniboss) | 73.2 | 75.7 | 60 to 90 | 25 | 734 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | the Veiled Stag (boss) | never | never | 180 to 300 | 70 | 1355 | 0 | 4.8 | 7 | n/a |
| Archery (bow) | Reef Eel (common) | 7.7 | 8.3 | 4 to 8 | 8 | 25 | 0 | 0.1 | 0 | n/a |
| Archery (bow) | Jellyfloat (common) | 6.1 | 6.4 | 4 to 8 | 1 | 29 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Reef Shark (elite) | 23.1 | 23.9 | 20 to 40 | 5 | 29 | 0 | 0.1 | 0 | n/a |
| Archery (bow) | Coilback (elite) | 36.2 | 38.7 | 20 to 40 | 39 | 101 | 0 | 0.0 | 3 | n/a |
| Archery (bow) | Sand Hopper (critter) | 2.6 | 2.8 | 1 to 4 | 2 | 21 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Shore Otter (critter) | 4.1 | 4.6 | 1 to 4 | 1 | 24 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Shellback Tortoise (common) | 8.5 | 8.9 | 4 to 8 | 11 | 44 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Saltwisp (critter) | 3.6 | 3.8 | 1 to 4 | 2 | 24 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Dune Jackal (common) | 9.9 | 10.2 | 4 to 8 | 16 | 91 | 0 | 0.1 | 0 | n/a |
| Archery (bow) | Saltcrab (common) | 8.5 | 9.2 | 4 to 8 | 10 | 50 | 0 | 0.1 | 0 | n/a |
| Archery (bow) | Brine Slug (common) | 7.5 | 7.9 | 4 to 8 | 3 | 28 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Cliff Goat (common) | 10.6 | 11.5 | 4 to 8 | 19 | 90 | 0 | 0.3 | 0 | n/a |
| Archery (bow) | Gull Raider (critter) | 3.3 | 3.6 | 1 to 4 | 1 | 31 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Wreck Rat (critter) | 3.4 | 3.7 | 1 to 4 | 3 | 25 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Kelp Lurker (common) | 8.3 | 10.4 | 4 to 8 | 3 | 45 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Drowned Sailor (common) | 8.1 | 9.0 | 4 to 8 | 11 | 55 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Storm Petrel (critter) | 2.7 | 3.0 | 1 to 4 | 2 | 25 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Barnacle Brute (common) | 7.8 | 9.4 | 4 to 8 | 9 | 33 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Razorbeak (common) | 8.0 | 10.3 | 4 to 8 | 10 | 56 | 0 | 0.1 | 0 | n/a |
| Archery (bow) | Slagback (elite) | 37.4 | 38.6 | 20 to 40 | 28 | 251 | 0 | 0.7 | 2 | n/a |
| Archery (bow) | Coral Crawler (common) | 19.1 | 26.0 | 4 to 8 | 19 | 184 | 0 | 0.1 | 0 | n/a |
| Archery (bow) | Cave Shrieker (common) | 6.5 | 6.6 | 4 to 8 | 4 | 51 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Kingclaw (miniboss) | 107.9 | 114.7 | 60 to 90 | 66 | 593 | 0 | 4.0 | 5 | n/a |
| Unarmed (cloth wraps) | Meadow Hare (critter) | 2.2 | 2.5 | 1 to 4 | 0 | 23 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Hedge Sparrow (critter) | 1.6 | 1.9 | 1 to 4 | 0 | 23 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Moor Wisp (critter) | 2.5 | 2.8 | 1 to 4 | 0 | 20 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Downs Ram (common) | 8.0 | 9.2 | 4 to 8 | 3 | 78 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Grain Rat (critter) | 1.6 | 1.9 | 1 to 4 | 1 | 19 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Fox (common) | 9.2 | 19.2 | 4 to 8 | 2 | 113 | 0 | 0.0 | 0 | listed |
| Unarmed (cloth wraps) | Strawman (common) | 5.8 | 7.4 | 4 to 8 | 1 | 56 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Burrow Mole (common) | 6.5 | 7.3 | 4 to 8 | 1 | 70 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Thistle Wasp (critter) | 1.9 | 2.2 | 1 to 4 | 1 | 23 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Barrow Bones (common) | 7.0 | 7.3 | 4 to 8 | 2 | 60 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Reed Crab (common) | 6.8 | 8.3 | 4 to 8 | 2 | 64 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Marsh Leech (common) | 4.7 | 6.0 | 4 to 8 | 1 | 29 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Rubblet (common) | 8.0 | 8.4 | 4 to 8 | 1 | 85 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Crag Hawk (common) | 4.5 | 4.7 | 4 to 8 | 1 | 25 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Moorhound (common) | 5.9 | 6.7 | 4 to 8 | 3 | 58 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Thornling Scout (common) | 12.9 | 16.2 | 4 to 8 | 8 | 144 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Hollowhorn (miniboss) | 77.7 | 134.4 | 60 to 90 | 44 | 776 | 0 | 2.4 | 2 | ok |
| Unarmed (cloth wraps) | Mossling (common) | 5.7 | 9.0 | 4 to 8 | 2 | 76 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Spitbloom (common) | 5.1 | 5.4 | 4 to 8 | 0 | 26 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Bramble Boar (common) | 8.2 | 10.7 | 4 to 8 | 4 | 108 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Thornling (common) | 12.6 | 13.9 | 4 to 8 | 19 | 188 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Fogcap (common) | 8.1 | 9.4 | 4 to 8 | 3 | 86 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Cinderback Boar (common) | 13.3 | 18.3 | 4 to 8 | 14 | 211 | 0 | 0.1 | 0 | n/a |
| Unarmed (cloth wraps) | Old Bramblehide (miniboss) | 80.9 | 148.6 | 60 to 90 | 42 | 681 | 0 | 2.3 | 1 | n/a |
| Unarmed (cloth wraps) | Moss Deer (common) | 6.3 | 7.4 | 4 to 8 | 2 | 55 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Nutcache Squirrel (critter) | 3.1 | 8.1 | 1 to 4 | 1 | 38 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Willow Wisp (critter) | 3.0 | 3.1 | 1 to 4 | 0 | 20 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Lantern Moth (critter) | 2.1 | 2.3 | 1 to 4 | 1 | 23 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Barkback Beetle (common) | 11.2 | 12.1 | 4 to 8 | 7 | 145 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Hollow Owl (common) | 6.6 | 7.0 | 4 to 8 | 1 | 26 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Root Weasel (common) | 9.4 | 14.4 | 4 to 8 | 6 | 89 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Mire Toad (common) | 10.4 | 11.8 | 4 to 8 | 9 | 93 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Pale Crayfish (common) | 11.0 | 11.9 | 4 to 8 | 7 | 136 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Stumpwalker (common) | 8.4 | 8.9 | 4 to 8 | 6 | 79 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Sporeling (critter) | 2.5 | 2.8 | 1 to 4 | 2 | 23 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Fog Wolf (common) | 8.5 | 9.6 | 4 to 8 | 6 | 85 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Briar Lynx (common) | 9.7 | 18.0 | 4 to 8 | 10 | 93 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Gloom Spider (common) | 8.9 | 10.2 | 4 to 8 | 9 | 83 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Sinkfly (critter) | 2.2 | 2.6 | 1 to 4 | 2 | 21 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Mireling (elite) | 49.2 | 53.6 | 20 to 40 | 45 | 598 | 0 | 0.9 | 2 | n/a |
| Unarmed (cloth wraps) | Driftgull (critter) | 2.0 | 2.3 | 1 to 4 | 1 | 23 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Rootling (common) | 6.8 | 8.3 | 4 to 8 | 4 | 74 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Hush Bat (critter) | 2.3 | 2.6 | 1 to 4 | 1 | 21 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Greymaw (miniboss) | 117.8 | 175.4 | 60 to 90 | 81 | 1516 | 0 | 5.2 | 9 | n/a |
| Unarmed (cloth wraps) | the Mothwife (miniboss) | 125.1 | 130.9 | 60 to 90 | 34 | 1710 | 0 | 1.4 | 0 | n/a |
| Unarmed (cloth wraps) | the Sea Hag's Crab (miniboss) | 108.0 | 125.3 | 60 to 90 | 84 | 1228 | 0 | 5.8 | 12 | n/a |
| Unarmed (cloth wraps) | the Drowned Captain (miniboss) | 125.2 | 125.2 | 60 to 90 | 100 | 1035 | 0 | 7.0 | 19 | n/a |
| Unarmed (cloth wraps) | the Razorbeak Queen (miniboss) | 103.2 | 164.7 | 60 to 90 | 47 | 900 | 0 | 1.7 | 1 | n/a |
| Unarmed (cloth wraps) | Mother Gloom (miniboss) | 129.0 | 131.6 | 60 to 90 | 83 | 1947 | 0 | 5.6 | 11 | n/a |
| Unarmed (cloth wraps) | the Canopy Talon (miniboss) | 141.4 | 153.5 | 60 to 90 | 74 | 2371 | 0 | 5.2 | 6 | n/a |
| Unarmed (cloth wraps) | the Veiled Stag (boss) | never | never | 180 to 300 | 66 | 996 | 0 | 3.9 | 10 | n/a |
| Unarmed (cloth wraps) | Reef Eel (common) | 10.3 | 11.6 | 4 to 8 | 17 | 90 | 0 | 0.1 | 0 | n/a |
| Unarmed (cloth wraps) | Jellyfloat (common) | 7.7 | 9.4 | 4 to 8 | 7 | 73 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Reef Shark (elite) | 37.3 | 38.2 | 20 to 40 | 34 | 350 | 0 | 0.3 | 0 | n/a |
| Unarmed (cloth wraps) | Coilback (elite) | 59.1 | 61.0 | 20 to 40 | 67 | 485 | 0 | 1.0 | 9 | n/a |
| Unarmed (cloth wraps) | Sand Hopper (critter) | 2.4 | 2.7 | 1 to 4 | 2 | 23 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Shore Otter (critter) | 6.8 | 12.3 | 1 to 4 | 2 | 66 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Shellback Tortoise (common) | 10.9 | 11.9 | 4 to 8 | 12 | 94 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Saltwisp (critter) | 3.0 | 3.4 | 1 to 4 | 0 | 20 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Dune Jackal (common) | 10.7 | 11.1 | 4 to 8 | 16 | 96 | 0 | 0.2 | 0 | n/a |
| Unarmed (cloth wraps) | Saltcrab (common) | 9.7 | 10.9 | 4 to 8 | 9 | 79 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Brine Slug (common) | 9.4 | 10.9 | 4 to 8 | 7 | 86 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Cliff Goat (common) | 11.4 | 11.8 | 4 to 8 | 21 | 86 | 0 | 0.3 | 0 | n/a |
| Unarmed (cloth wraps) | Gull Raider (critter) | 2.9 | 4.2 | 1 to 4 | 2 | 29 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Wreck Rat (critter) | 3.2 | 3.5 | 1 to 4 | 3 | 23 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Kelp Lurker (common) | 10.1 | 13.7 | 4 to 8 | 13 | 93 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Drowned Sailor (common) | 9.7 | 10.6 | 4 to 8 | 9 | 78 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Storm Petrel (critter) | 2.4 | 2.7 | 1 to 4 | 2 | 21 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Barnacle Brute (common) | 10.7 | 11.8 | 4 to 8 | 6 | 91 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Razorbeak (common) | 8.9 | 10.3 | 4 to 8 | 11 | 50 | 0 | 0.1 | 0 | n/a |
| Unarmed (cloth wraps) | Slagback (elite) | 54.4 | 58.4 | 20 to 40 | 44 | 509 | 0 | 0.6 | 7 | n/a |
| Unarmed (cloth wraps) | Coral Crawler (common) | 9.4 | 10.8 | 4 to 8 | 13 | 85 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Cave Shrieker (common) | 5.9 | 7.1 | 4 to 8 | 3 | 33 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Kingclaw (miniboss) | 127.0 | 127.0 | 60 to 90 | 96 | 987 | 0 | 5.3 | 18 | n/a |
| Ember (fire) | Meadow Hare (critter) | 2.2 | 2.4 | 1 to 4 | 0 | 24 | 30 | 0.0 | 0 | ok |
| Ember (fire) | Hedge Sparrow (critter) | 1.7 | 1.8 | 1 to 4 | 0 | 23 | 30 | 0.0 | 0 | ok |
| Ember (fire) | Moor Wisp (critter) | 2.5 | 2.8 | 1 to 4 | 1 | 23 | 30 | 0.0 | 0 | ok |
| Ember (fire) | Downs Ram (common) | 7.7 | 8.2 | 4 to 8 | 3 | 64 | 38 | 0.0 | 0 | ok |
| Ember (fire) | Grain Rat (critter) | 1.1 | 1.8 | 1 to 4 | 0 | 6 | 30 | 0.0 | 0 | ok |
| Ember (fire) | Fox (common) | 5.0 | 9.9 | 4 to 8 | 1 | 46 | 37 | 0.0 | 0 | ok |
| Ember (fire) | Strawman (common) | 5.5 | 5.9 | 4 to 8 | 2 | 40 | 30 | 0.0 | 0 | ok |
| Ember (fire) | Burrow Mole (common) | 5.9 | 13.0 | 4 to 8 | 3 | 78 | 39 | 0.0 | 0 | ok |
| Ember (fire) | Thistle Wasp (critter) | 2.2 | 2.4 | 1 to 4 | 0 | 29 | 32 | 0.0 | 0 | ok |
| Ember (fire) | Barrow Bones (common) | 6.0 | 7.0 | 4 to 8 | 1 | 58 | 35 | 0.0 | 0 | ok |
| Ember (fire) | Reed Crab (common) | 7.3 | 8.1 | 4 to 8 | 2 | 70 | 36 | 0.0 | 0 | ok |
| Ember (fire) | Marsh Leech (common) | 4.2 | 4.4 | 4 to 8 | 1 | 23 | 30 | 0.0 | 0 | ok |
| Ember (fire) | Rubblet (common) | 6.8 | 8.0 | 4 to 8 | 2 | 56 | 38 | 0.0 | 0 | ok |
| Ember (fire) | Crag Hawk (common) | 4.4 | 4.6 | 4 to 8 | 3 | 20 | 30 | 0.0 | 0 | ok |
| Ember (fire) | Moorhound (common) | 5.2 | 7.0 | 4 to 8 | 3 | 48 | 35 | 0.0 | 0 | ok |
| Ember (fire) | Thornling Scout (common) | 8.0 | 10.1 | 4 to 8 | 5 | 70 | 52 | 0.0 | 0 | n/a |
| Ember (fire) | Hollowhorn (miniboss) | 66.6 | 136.9 | 60 to 90 | 67 | 963 | 327 | 4.4 | 6 | ok |
| Ember (fire) | Mossling (common) | 5.4 | 6.1 | 4 to 8 | 3 | 58 | 38 | 0.0 | 0 | ok |
| Ember (fire) | Spitbloom (common) | 5.0 | 5.2 | 4 to 8 | 1 | 24 | 30 | 0.0 | 0 | ok |
| Ember (fire) | Bramble Boar (common) | 6.2 | 9.0 | 4 to 8 | 5 | 76 | 42 | 0.0 | 0 | ok |
| Ember (fire) | Thornling (common) | 9.9 | 11.4 | 4 to 8 | 9 | 125 | 57 | 0.0 | 0 | n/a |
| Ember (fire) | Fogcap (common) | 6.7 | 7.5 | 4 to 8 | 3 | 53 | 30 | 0.0 | 0 | n/a |
| Ember (fire) | Cinderback Boar (common) | 8.1 | 10.8 | 4 to 8 | 17 | 103 | 48 | 0.1 | 0 | n/a |
| Ember (fire) | Old Bramblehide (miniboss) | 81.0 | 162.1 | 60 to 90 | 51 | 804 | 297 | 3.5 | 5 | n/a |
| Ember (fire) | Moss Deer (common) | 6.6 | 7.4 | 4 to 8 | 5 | 63 | 35 | 0.0 | 0 | n/a |
| Ember (fire) | Nutcache Squirrel (critter) | 3.0 | 3.3 | 1 to 4 | 1 | 24 | 30 | 0.0 | 0 | n/a |
| Ember (fire) | Willow Wisp (critter) | 3.0 | 3.2 | 1 to 4 | 2 | 23 | 30 | 0.0 | 0 | n/a |
| Ember (fire) | Lantern Moth (critter) | 2.2 | 2.4 | 1 to 4 | 2 | 21 | 30 | 0.0 | 0 | n/a |
| Ember (fire) | Barkback Beetle (common) | 9.3 | 10.6 | 4 to 8 | 15 | 88 | 44 | 0.0 | 0 | n/a |
| Ember (fire) | Hollow Owl (common) | 6.3 | 7.0 | 4 to 8 | 7 | 20 | 30 | 0.0 | 0 | n/a |
| Ember (fire) | Root Weasel (common) | 7.8 | 10.6 | 4 to 8 | 3 | 59 | 42 | 0.0 | 0 | n/a |
| Ember (fire) | Mire Toad (common) | 9.3 | 10.7 | 4 to 8 | 3 | 93 | 39 | 0.0 | 0 | n/a |
| Ember (fire) | Pale Crayfish (common) | 8.5 | 10.8 | 4 to 8 | 9 | 80 | 39 | 0.0 | 0 | n/a |
| Ember (fire) | Stumpwalker (common) | 7.9 | 9.7 | 4 to 8 | 6 | 75 | 44 | 0.0 | 0 | n/a |
| Ember (fire) | Sporeling (critter) | 2.2 | 2.9 | 1 to 4 | 1 | 24 | 30 | 0.0 | 0 | n/a |
| Ember (fire) | Fog Wolf (common) | 7.5 | 8.1 | 4 to 8 | 4 | 54 | 33 | 0.0 | 0 | n/a |
| Ember (fire) | Briar Lynx (common) | 8.4 | 19.2 | 4 to 8 | 8 | 84 | 57 | 0.1 | 0 | n/a |
| Ember (fire) | Gloom Spider (common) | 8.0 | 8.7 | 4 to 8 | 5 | 55 | 36 | 0.0 | 0 | n/a |
| Ember (fire) | Sinkfly (critter) | 1.6 | 2.3 | 1 to 4 | 0 | 6 | 30 | 0.0 | 0 | n/a |
| Ember (fire) | Mireling (elite) | 40.5 | 43.1 | 20 to 40 | 42 | 363 | 97 | 0.4 | 4 | n/a |
| Ember (fire) | Driftgull (critter) | 2.2 | 2.4 | 1 to 4 | 1 | 24 | 30 | 0.0 | 0 | n/a |
| Ember (fire) | Rootling (common) | 6.9 | 10.4 | 4 to 8 | 3 | 88 | 33 | 0.0 | 0 | n/a |
| Ember (fire) | Hush Bat (critter) | 2.2 | 2.3 | 1 to 4 | 1 | 25 | 30 | 0.0 | 0 | n/a |
| Ember (fire) | Greymaw (miniboss) | 101.4 | 116.1 | 60 to 90 | 67 | 1220 | 382 | 6.2 | 3 | n/a |
| Ember (fire) | the Mothwife (miniboss) | 113.3 | 122.4 | 60 to 90 | 47 | 1430 | 378 | 2.4 | 1 | n/a |
| Ember (fire) | the Sea Hag's Crab (miniboss) | 97.9 | 131.0 | 60 to 90 | 81 | 1051 | 312 | 6.7 | 11 | n/a |
| Ember (fire) | the Drowned Captain (miniboss) | never | never | 60 to 90 | 100 | 890 | 205 | 7.0 | 20 | n/a |
| Ember (fire) | the Razorbeak Queen (miniboss) | 106.2 | 176.4 | 60 to 90 | 48 | 1013 | 416 | 3.3 | 2 | n/a |
| Ember (fire) | Mother Gloom (miniboss) | 122.7 | 130.7 | 60 to 90 | 58 | 2150 | 568 | 6.5 | 2 | n/a |
| Ember (fire) | the Canopy Talon (miniboss) | 127.3 | 135.1 | 60 to 90 | 69 | 1994 | 537 | 7.1 | 6 | n/a |
| Ember (fire) | the Veiled Stag (boss) | 236.8 | 239.9 | 180 to 300 | 64 | 1340 | 619 | 7.5 | 9 | n/a |
| Ember (fire) | Reef Eel (common) | 9.5 | 10.1 | 4 to 8 | 11 | 63 | 57 | 0.1 | 0 | n/a |
| Ember (fire) | Jellyfloat (common) | 7.6 | 8.8 | 4 to 8 | 12 | 68 | 32 | 0.0 | 0 | n/a |
| Ember (fire) | Reef Shark (elite) | 33.6 | 37.0 | 20 to 40 | 15 | 278 | 91 | 0.3 | 0 | n/a |
| Ember (fire) | Coilback (elite) | 54.4 | 55.3 | 20 to 40 | 81 | 363 | 127 | 0.7 | 13 | n/a |
| Ember (fire) | Sand Hopper (critter) | 2.2 | 2.7 | 1 to 4 | 2 | 24 | 30 | 0.0 | 0 | n/a |
| Ember (fire) | Shore Otter (critter) | 4.0 | 5.6 | 1 to 4 | 1 | 34 | 36 | 0.0 | 0 | n/a |
| Ember (fire) | Shellback Tortoise (common) | 9.2 | 9.9 | 4 to 8 | 11 | 66 | 41 | 0.1 | 0 | n/a |
| Ember (fire) | Saltwisp (critter) | 3.2 | 3.6 | 1 to 4 | 2 | 23 | 30 | 0.0 | 0 | n/a |
| Ember (fire) | Dune Jackal (common) | 9.0 | 10.1 | 4 to 8 | 7 | 56 | 35 | 0.0 | 0 | n/a |
| Ember (fire) | Saltcrab (common) | 9.0 | 10.9 | 4 to 8 | 9 | 70 | 40 | 0.0 | 0 | n/a |
| Ember (fire) | Brine Slug (common) | 8.9 | 13.2 | 4 to 8 | 5 | 89 | 45 | 0.0 | 0 | n/a |
| Ember (fire) | Cliff Goat (common) | 9.2 | 9.7 | 4 to 8 | 9 | 46 | 30 | 0.0 | 0 | n/a |
| Ember (fire) | Gull Raider (critter) | 2.7 | 3.0 | 1 to 4 | 0 | 29 | 30 | 0.0 | 0 | n/a |
| Ember (fire) | Wreck Rat (critter) | 3.2 | 3.4 | 1 to 4 | 2 | 24 | 30 | 0.0 | 0 | n/a |
| Ember (fire) | Kelp Lurker (common) | 9.6 | 11.2 | 4 to 8 | 4 | 83 | 36 | 0.0 | 0 | n/a |
| Ember (fire) | Drowned Sailor (common) | 9.3 | 10.0 | 4 to 8 | 9 | 76 | 35 | 0.0 | 0 | n/a |
| Ember (fire) | Storm Petrel (critter) | 2.2 | 2.9 | 1 to 4 | 1 | 28 | 30 | 0.0 | 0 | n/a |
| Ember (fire) | Barnacle Brute (common) | 10.5 | 11.8 | 4 to 8 | 15 | 76 | 70 | 0.1 | 0 | n/a |
| Ember (fire) | Razorbeak (common) | 7.8 | 9.1 | 4 to 8 | 11 | 28 | 35 | 0.0 | 0 | n/a |
| Ember (fire) | Slagback (elite) | 47.5 | 51.6 | 20 to 40 | 61 | 420 | 123 | 0.8 | 9 | n/a |
| Ember (fire) | Coral Crawler (common) | 9.3 | 11.0 | 4 to 8 | 6 | 80 | 43 | 0.0 | 0 | n/a |
| Ember (fire) | Cave Shrieker (common) | 5.6 | 6.5 | 4 to 8 | 3 | 26 | 30 | 0.0 | 0 | n/a |
| Ember (fire) | Kingclaw (miniboss) | never | never | 60 to 90 | 100 | 956 | 258 | 6.7 | 20 | n/a |
| Tide (water) | Meadow Hare (critter) | 2.2 | 2.6 | 1 to 4 | 0 | 23 | 25 | 0.0 | 0 | ok |
| Tide (water) | Hedge Sparrow (critter) | 2.2 | 2.3 | 1 to 4 | 0 | 24 | 25 | 0.0 | 0 | ok |
| Tide (water) | Moor Wisp (critter) | 3.1 | 3.6 | 1 to 4 | 0 | 26 | 25 | 0.0 | 0 | ok |
| Tide (water) | Downs Ram (common) | 8.8 | 10.3 | 4 to 8 | 2 | 78 | 57 | 0.0 | 0 | listed |
| Tide (water) | Grain Rat (critter) | 1.7 | 2.0 | 1 to 4 | 0 | 14 | 25 | 0.0 | 0 | ok |
| Tide (water) | Fox (common) | 7.3 | 10.0 | 4 to 8 | 1 | 59 | 51 | 0.0 | 0 | ok |
| Tide (water) | Strawman (common) | 7.4 | 8.7 | 4 to 8 | 1 | 61 | 51 | 0.0 | 0 | ok |
| Tide (water) | Burrow Mole (common) | 7.1 | 10.8 | 4 to 8 | 2 | 90 | 52 | 0.1 | 0 | ok |
| Tide (water) | Thistle Wasp (critter) | 2.3 | 2.6 | 1 to 4 | 1 | 25 | 25 | 0.0 | 0 | ok |
| Tide (water) | Barrow Bones (common) | 7.4 | 8.7 | 4 to 8 | 2 | 69 | 36 | 0.0 | 0 | ok |
| Tide (water) | Reed Crab (common) | 8.4 | 68.8 | 4 to 8 | 2 | 98 | 64 | 0.0 | 0 | ok |
| Tide (water) | Marsh Leech (common) | 4.8 | 5.3 | 4 to 8 | 1 | 29 | 25 | 0.0 | 0 | ok |
| Tide (water) | Rubblet (common) | 8.4 | 12.1 | 4 to 8 | 3 | 78 | 51 | 0.0 | 0 | ok |
| Tide (water) | Crag Hawk (common) | 5.0 | 6.4 | 4 to 8 | 1 | 26 | 26 | 0.0 | 0 | ok |
| Tide (water) | Moorhound (common) | 6.2 | 6.6 | 4 to 8 | 2 | 53 | 25 | 0.0 | 0 | ok |
| Tide (water) | Thornling Scout (common) | 9.9 | 18.2 | 4 to 8 | 8 | 101 | 70 | 0.1 | 0 | n/a |
| Tide (water) | Hollowhorn (miniboss) | 79.3 | 161.9 | 60 to 90 | 59 | 993 | 364 | 4.5 | 4 | ok |
| Tide (water) | Mossling (common) | 6.0 | 6.7 | 4 to 8 | 2 | 55 | 25 | 0.0 | 0 | ok |
| Tide (water) | Spitbloom (common) | 5.4 | 6.9 | 4 to 8 | 0 | 30 | 25 | 0.0 | 0 | ok |
| Tide (water) | Bramble Boar (common) | 6.5 | 10.8 | 4 to 8 | 7 | 89 | 39 | 0.0 | 0 | ok |
| Tide (water) | Thornling (common) | 10.8 | 13.0 | 4 to 8 | 9 | 133 | 51 | 0.0 | 0 | n/a |
| Tide (water) | Fogcap (common) | 7.1 | 7.5 | 4 to 8 | 6 | 491 | 38 | 0.3 | 1 | n/a |
| Tide (water) | Cinderback Boar (common) | 10.1 | 11.9 | 4 to 8 | 28 | 111 | 42 | 0.3 | 0 | n/a |
| Tide (water) | Old Bramblehide (miniboss) | 122.3 | 214.2 | 60 to 90 | 66 | 1291 | 462 | 5.3 | 8 | n/a |
| Tide (water) | Moss Deer (common) | 7.8 | 8.7 | 4 to 8 | 2 | 68 | 40 | 0.0 | 0 | n/a |
| Tide (water) | Nutcache Squirrel (critter) | 3.5 | 5.6 | 1 to 4 | 1 | 28 | 30 | 0.0 | 0 | n/a |
| Tide (water) | Willow Wisp (critter) | 3.6 | 3.8 | 1 to 4 | 1 | 26 | 25 | 0.0 | 0 | n/a |
| Tide (water) | Lantern Moth (critter) | 2.2 | 2.6 | 1 to 4 | 1 | 25 | 25 | 0.0 | 0 | n/a |
| Tide (water) | Barkback Beetle (common) | 10.6 | 12.9 | 4 to 8 | 6 | 124 | 58 | 0.0 | 0 | n/a |
| Tide (water) | Hollow Owl (common) | 7.1 | 9.3 | 4 to 8 | 3 | 35 | 29 | 0.0 | 0 | n/a |
| Tide (water) | Root Weasel (common) | 8.5 | 11.2 | 4 to 8 | 7 | 54 | 45 | 0.0 | 0 | n/a |
| Tide (water) | Mire Toad (common) | 10.5 | 12.0 | 4 to 8 | 3 | 89 | 51 | 0.0 | 0 | n/a |
| Tide (water) | Pale Crayfish (common) | 10.1 | 70.3 | 4 to 8 | 7 | 145 | 81 | 0.1 | 0 | n/a |
| Tide (water) | Stumpwalker (common) | 9.9 | 11.6 | 4 to 8 | 3 | 88 | 62 | 0.0 | 0 | n/a |
| Tide (water) | Sporeling (critter) | 2.8 | 3.1 | 1 to 4 | 1 | 25 | 25 | 0.0 | 0 | n/a |
| Tide (water) | Fog Wolf (common) | 8.3 | 10.0 | 4 to 8 | 5 | 74 | 29 | 0.0 | 0 | n/a |
| Tide (water) | Briar Lynx (common) | 10.8 | 17.0 | 4 to 8 | 10 | 76 | 56 | 0.0 | 0 | n/a |
| Tide (water) | Gloom Spider (common) | 8.3 | 10.0 | 4 to 8 | 5 | 59 | 30 | 0.0 | 0 | n/a |
| Tide (water) | Sinkfly (critter) | 2.0 | 2.6 | 1 to 4 | 1 | 10 | 25 | 0.0 | 0 | n/a |
| Tide (water) | Mireling (elite) | 44.3 | 47.5 | 20 to 40 | 24 | 404 | 174 | 0.6 | 0 | n/a |
| Tide (water) | Driftgull (critter) | 2.2 | 2.6 | 1 to 4 | 1 | 25 | 25 | 0.0 | 0 | n/a |
| Tide (water) | Rootling (common) | 7.7 | 15.9 | 4 to 8 | 4 | 108 | 62 | 0.1 | 0 | n/a |
| Tide (water) | Hush Bat (critter) | 2.2 | 3.0 | 1 to 4 | 1 | 23 | 25 | 0.0 | 0 | n/a |
| Tide (water) | Greymaw (miniboss) | 120.7 | 149.7 | 60 to 90 | 87 | 1203 | 551 | 9.2 | 13 | n/a |
| Tide (water) | the Mothwife (miniboss) | 167.3 | 184.4 | 60 to 90 | 44 | 2191 | 252 | 3.0 | 3 | n/a |
| Tide (water) | the Sea Hag's Crab (miniboss) | 109.4 | 178.7 | 60 to 90 | 83 | 1164 | 306 | 6.2 | 12 | n/a |
| Tide (water) | the Drowned Captain (miniboss) | never | never | 60 to 90 | 100 | 950 | 289 | 8.1 | 20 | n/a |
| Tide (water) | the Razorbeak Queen (miniboss) | 138.1 | 157.3 | 60 to 90 | 55 | 1343 | 215 | 3.0 | 4 | n/a |
| Tide (water) | Mother Gloom (miniboss) | 142.7 | 152.6 | 60 to 90 | 78 | 2230 | 541 | 6.5 | 7 | n/a |
| Tide (water) | the Canopy Talon (miniboss) | 133.7 | 142.5 | 60 to 90 | 60 | 2054 | 430 | 4.5 | 2 | n/a |
| Tide (water) | the Veiled Stag (boss) | 232.3 | 232.3 | 180 to 300 | 81 | 1301 | 532 | 6.0 | 12 | n/a |
| Tide (water) | Reef Eel (common) | 9.4 | 10.5 | 4 to 8 | 12 | 63 | 29 | 0.1 | 0 | n/a |
| Tide (water) | Jellyfloat (common) | 8.5 | 10.6 | 4 to 8 | 5 | 73 | 39 | 0.0 | 0 | n/a |
| Tide (water) | Reef Shark (elite) | never | never | 20 to 40 | 0 | 98 | 42 | 0.1 | 0 | n/a |
| Tide (water) | Coilback (elite) | never | never | 20 to 40 | 100 | 576 | 40 | 2.3 | 20 | n/a |
| Tide (water) | Sand Hopper (critter) | 2.8 | 3.0 | 1 to 4 | 1 | 23 | 25 | 0.0 | 0 | n/a |
| Tide (water) | Shore Otter (critter) | 4.7 | 7.6 | 1 to 4 | 2 | 39 | 39 | 0.0 | 0 | n/a |
| Tide (water) | Shellback Tortoise (common) | 11.9 | 14.0 | 4 to 8 | 6 | 99 | 65 | 0.0 | 0 | n/a |
| Tide (water) | Saltwisp (critter) | 3.6 | 4.1 | 1 to 4 | 1 | 26 | 25 | 0.0 | 0 | n/a |
| Tide (water) | Dune Jackal (common) | 9.9 | 10.9 | 4 to 8 | 7 | 64 | 40 | 0.0 | 0 | n/a |
| Tide (water) | Saltcrab (common) | 11.6 | 14.4 | 4 to 8 | 7 | 100 | 58 | 0.0 | 0 | n/a |
| Tide (water) | Brine Slug (common) | 16.9 | 93.0 | 4 to 8 | 6 | 91 | 56 | 0.0 | 0 | n/a |
| Tide (water) | Cliff Goat (common) | 10.2 | 11.2 | 4 to 8 | 5 | 58 | 46 | 0.1 | 0 | n/a |
| Tide (water) | Gull Raider (critter) | 3.3 | 3.5 | 1 to 4 | 1 | 26 | 25 | 0.0 | 0 | n/a |
| Tide (water) | Wreck Rat (critter) | 3.2 | 4.1 | 1 to 4 | 2 | 25 | 25 | 0.0 | 0 | n/a |
| Tide (water) | Kelp Lurker (common) | 16.6 | 84.4 | 4 to 8 | 7 | 116 | 66 | 0.0 | 0 | n/a |
| Tide (water) | Drowned Sailor (common) | 11.1 | 12.8 | 4 to 8 | 15 | 90 | 66 | 0.0 | 0 | n/a |
| Tide (water) | Storm Petrel (critter) | 2.8 | 3.1 | 1 to 4 | 1 | 24 | 25 | 0.0 | 0 | n/a |
| Tide (water) | Barnacle Brute (common) | 11.0 | 17.8 | 4 to 8 | 9 | 90 | 49 | 0.2 | 0 | n/a |
| Tide (water) | Razorbeak (common) | 8.6 | 13.1 | 4 to 8 | 4 | 49 | 25 | 0.0 | 0 | n/a |
| Tide (water) | Slagback (elite) | 54.9 | 70.2 | 20 to 40 | 78 | 331 | 130 | 1.3 | 14 | n/a |
| Tide (water) | Coral Crawler (common) | 11.7 | 14.5 | 4 to 8 | 9 | 101 | 58 | 0.0 | 0 | n/a |
| Tide (water) | Cave Shrieker (common) | 6.4 | 7.4 | 4 to 8 | 2 | 39 | 29 | 0.0 | 0 | n/a |
| Tide (water) | Kingclaw (miniboss) | never | never | 60 to 90 | 100 | 941 | 476 | 6.2 | 20 | n/a |
| Stone (earth) | Meadow Hare (critter) | 1.3 | 1.7 | 1 to 4 | 0 | 3 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Hedge Sparrow (critter) | 0.9 | 1.3 | 1 to 4 | 0 | 3 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Moor Wisp (critter) | 1.8 | 1.8 | 1 to 4 | 0 | 0 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Downs Ram (common) | 7.2 | 7.6 | 4 to 8 | 1 | 55 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Grain Rat (critter) | 0.9 | 1.3 | 1 to 4 | 0 | 3 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Fox (common) | 3.2 | 3.7 | 4 to 8 | 0 | 4 | 35 | 0.0 | 0 | listed |
| Stone (earth) | Strawman (common) | 5.1 | 6.2 | 4 to 8 | 0 | 39 | 37 | 0.0 | 0 | ok |
| Stone (earth) | Burrow Mole (common) | 6.6 | 7.3 | 4 to 8 | 1 | 58 | 39 | 0.0 | 0 | ok |
| Stone (earth) | Thistle Wasp (critter) | 1.3 | 1.8 | 1 to 4 | 0 | 4 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Barrow Bones (common) | 5.4 | 6.4 | 4 to 8 | 1 | 35 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Reed Crab (common) | 6.9 | 8.6 | 4 to 8 | 0 | 59 | 39 | 0.0 | 0 | ok |
| Stone (earth) | Marsh Leech (common) | 3.2 | 3.2 | 4 to 8 | 0 | 1 | 35 | 0.0 | 0 | listed |
| Stone (earth) | Rubblet (common) | 8.3 | 9.1 | 4 to 8 | 2 | 73 | 51 | 0.0 | 0 | ok |
| Stone (earth) | Crag Hawk (common) | 3.2 | 3.2 | 4 to 8 | 0 | 0 | 35 | 0.0 | 0 | listed |
| Stone (earth) | Moorhound (common) | 5.0 | 5.6 | 4 to 8 | 1 | 34 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Thornling Scout (common) | 5.4 | 8.1 | 4 to 8 | 4 | 38 | 37 | 0.0 | 0 | n/a |
| Stone (earth) | Hollowhorn (miniboss) | 66.9 | 112.8 | 60 to 90 | 48 | 739 | 283 | 3.3 | 2 | ok |
| Stone (earth) | Mossling (common) | 4.8 | 5.8 | 4 to 8 | 1 | 31 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Spitbloom (common) | 3.8 | 3.8 | 4 to 8 | 0 | 0 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Bramble Boar (common) | 6.8 | 10.6 | 4 to 8 | 3 | 95 | 53 | 0.1 | 0 | ok |
| Stone (earth) | Thornling (common) | 9.5 | 10.9 | 4 to 8 | 6 | 105 | 51 | 0.0 | 0 | n/a |
| Stone (earth) | Fogcap (common) | 6.1 | 6.2 | 4 to 8 | 1 | 28 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Cinderback Boar (common) | 8.2 | 16.1 | 4 to 8 | 12 | 119 | 58 | 0.3 | 0 | n/a |
| Stone (earth) | Old Bramblehide (miniboss) | 92.5 | 149.4 | 60 to 90 | 43 | 699 | 246 | 2.9 | 4 | n/a |
| Stone (earth) | Moss Deer (common) | 5.6 | 6.5 | 4 to 8 | 1 | 34 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Nutcache Squirrel (critter) | 1.8 | 2.2 | 1 to 4 | 0 | 3 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Willow Wisp (critter) | 1.8 | 1.8 | 1 to 4 | 0 | 0 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Lantern Moth (critter) | 1.3 | 1.7 | 1 to 4 | 0 | 3 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Barkback Beetle (common) | 8.7 | 10.1 | 4 to 8 | 5 | 84 | 44 | 0.0 | 0 | n/a |
| Stone (earth) | Hollow Owl (common) | 5.7 | 7.7 | 4 to 8 | 0 | 10 | 39 | 0.0 | 0 | n/a |
| Stone (earth) | Root Weasel (common) | 4.7 | 5.2 | 4 to 8 | 0 | 3 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Mire Toad (common) | 8.7 | 9.0 | 4 to 8 | 2 | 51 | 37 | 0.0 | 0 | n/a |
| Stone (earth) | Pale Crayfish (common) | 8.4 | 10.7 | 4 to 8 | 3 | 79 | 51 | 0.0 | 0 | n/a |
| Stone (earth) | Stumpwalker (common) | 8.0 | 8.9 | 4 to 8 | 6 | 66 | 49 | 0.0 | 0 | n/a |
| Stone (earth) | Sporeling (critter) | 1.8 | 2.2 | 1 to 4 | 0 | 4 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Fog Wolf (common) | 7.1 | 8.7 | 4 to 8 | 3 | 40 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Briar Lynx (common) | 5.7 | 5.7 | 4 to 8 | 0 | 1 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Gloom Spider (common) | 7.1 | 8.3 | 4 to 8 | 3 | 41 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Sinkfly (critter) | 1.8 | 2.2 | 1 to 4 | 0 | 3 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Mireling (elite) | 40.4 | 44.0 | 20 to 40 | 34 | 381 | 115 | 0.3 | 1 | n/a |
| Stone (earth) | Driftgull (critter) | 1.3 | 1.7 | 1 to 4 | 0 | 3 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Rootling (common) | 5.2 | 10.2 | 4 to 8 | 2 | 58 | 46 | 0.1 | 0 | n/a |
| Stone (earth) | Hush Bat (critter) | 1.8 | 2.2 | 1 to 4 | 0 | 3 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Greymaw (miniboss) | 109.2 | 118.2 | 60 to 90 | 81 | 1309 | 443 | 8.1 | 10 | n/a |
| Stone (earth) | the Mothwife (miniboss) | 114.3 | 124.5 | 60 to 90 | 42 | 1406 | 354 | 1.9 | 2 | n/a |
| Stone (earth) | the Sea Hag's Crab (miniboss) | 109.0 | 128.1 | 60 to 90 | 73 | 1316 | 344 | 5.8 | 8 | n/a |
| Stone (earth) | the Drowned Captain (miniboss) | 120.6 | 120.6 | 60 to 90 | 98 | 991 | 222 | 7.0 | 19 | n/a |
| Stone (earth) | the Razorbeak Queen (miniboss) | 108.7 | 115.3 | 60 to 90 | 52 | 1011 | 330 | 2.5 | 2 | n/a |
| Stone (earth) | Mother Gloom (miniboss) | 122.7 | 130.3 | 60 to 90 | 53 | 2169 | 389 | 4.3 | 1 | n/a |
| Stone (earth) | the Canopy Talon (miniboss) | 128.2 | 186.8 | 60 to 90 | 61 | 2349 | 443 | 5.8 | 2 | n/a |
| Stone (earth) | the Veiled Stag (boss) | 224.4 | 224.4 | 180 to 300 | 77 | 1008 | 373 | 5.9 | 12 | n/a |
| Stone (earth) | Reef Eel (common) | 9.0 | 10.4 | 4 to 8 | 9 | 58 | 49 | 0.1 | 0 | n/a |
| Stone (earth) | Jellyfloat (common) | 7.3 | 9.3 | 4 to 8 | 5 | 60 | 39 | 0.0 | 0 | n/a |
| Stone (earth) | Reef Shark (elite) | 33.7 | 35.3 | 20 to 40 | 21 | 251 | 92 | 0.7 | 0 | n/a |
| Stone (earth) | Coilback (elite) | 54.4 | 60.1 | 20 to 40 | 77 | 386 | 124 | 0.8 | 13 | n/a |
| Stone (earth) | Sand Hopper (critter) | 1.8 | 2.2 | 1 to 4 | 0 | 3 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Shore Otter (critter) | 2.8 | 3.2 | 1 to 4 | 0 | 4 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Shellback Tortoise (common) | 9.4 | 10.4 | 4 to 8 | 1 | 66 | 60 | 0.0 | 0 | n/a |
| Stone (earth) | Saltwisp (critter) | 2.3 | 2.3 | 1 to 4 | 0 | 0 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Dune Jackal (common) | 8.9 | 9.9 | 4 to 8 | 3 | 41 | 39 | 0.0 | 0 | n/a |
| Stone (earth) | Saltcrab (common) | 10.4 | 11.7 | 4 to 8 | 1 | 88 | 56 | 0.0 | 0 | n/a |
| Stone (earth) | Brine Slug (common) | 9.0 | 9.8 | 4 to 8 | 4 | 73 | 44 | 0.0 | 0 | n/a |
| Stone (earth) | Cliff Goat (common) | 9.0 | 10.2 | 4 to 8 | 2 | 38 | 37 | 0.0 | 0 | n/a |
| Stone (earth) | Gull Raider (critter) | 1.8 | 2.8 | 1 to 4 | 0 | 4 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Wreck Rat (critter) | 2.8 | 3.2 | 1 to 4 | 0 | 3 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Kelp Lurker (common) | 10.4 | 11.8 | 4 to 8 | 4 | 85 | 51 | 0.0 | 0 | n/a |
| Stone (earth) | Drowned Sailor (common) | 9.8 | 10.4 | 4 to 8 | 4 | 80 | 49 | 0.0 | 0 | n/a |
| Stone (earth) | Storm Petrel (critter) | 1.8 | 2.2 | 1 to 4 | 0 | 4 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Barnacle Brute (common) | 9.8 | 10.6 | 4 to 8 | 11 | 51 | 47 | 0.0 | 0 | n/a |
| Stone (earth) | Razorbeak (common) | 7.6 | 8.3 | 4 to 8 | 2 | 26 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Slagback (elite) | 50.0 | 59.3 | 20 to 40 | 76 | 398 | 145 | 1.1 | 12 | n/a |
| Stone (earth) | Coral Crawler (common) | 8.2 | 10.4 | 4 to 8 | 5 | 54 | 40 | 0.0 | 0 | n/a |
| Stone (earth) | Cave Shrieker (common) | 5.9 | 6.0 | 4 to 8 | 0 | 23 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Kingclaw (miniboss) | 118.1 | 121.7 | 60 to 90 | 94 | 931 | 236 | 4.8 | 16 | n/a |

## Tier 2 (par rank 15)

| Build | Creature | TTK median s | TTK p90 s | Target s | Damage taken | Stamina | Focus | Food | Deaths | At par |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Blades (sword) | Meadow Hare (critter) | 1.6 | 1.9 | 1 to 4 | 0 | 26 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Hedge Sparrow (critter) | 0.6 | 1.6 | 1 to 4 | 0 | 8 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Moor Wisp (critter) | 1.7 | 2.3 | 1 to 4 | 0 | 23 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Downs Ram (common) | 5.2 | 5.4 | 4 to 8 | 2 | 45 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Grain Rat (critter) | 0.6 | 1.6 | 1 to 4 | 0 | 8 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Fox (common) | 3.6 | 6.8 | 4 to 8 | 1 | 36 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Strawman (common) | 3.8 | 4.8 | 4 to 8 | 1 | 35 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Burrow Mole (common) | 4.5 | 7.5 | 4 to 8 | 1 | 51 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Thistle Wasp (critter) | 1.0 | 1.6 | 1 to 4 | 0 | 9 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Barrow Bones (common) | 4.6 | 5.2 | 4 to 8 | 1 | 44 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Reed Crab (common) | 5.0 | 5.2 | 4 to 8 | 1 | 48 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Marsh Leech (common) | 3.1 | 3.3 | 4 to 8 | 0 | 19 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Rubblet (common) | 5.5 | 5.9 | 4 to 8 | 2 | 46 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Crag Hawk (common) | 3.3 | 3.5 | 4 to 8 | 2 | 20 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Moorhound (common) | 4.4 | 4.7 | 4 to 8 | 2 | 45 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Thornling Scout (common) | 5.4 | 9.0 | 4 to 8 | 3 | 58 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Hollowhorn (miniboss) | 37.7 | 44.2 | 60 to 90 | 23 | 374 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Mossling (common) | 4.1 | 4.7 | 4 to 8 | 1 | 48 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Spitbloom (common) | 3.2 | 3.8 | 4 to 8 | 0 | 23 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Bramble Boar (common) | 5.2 | 6.0 | 4 to 8 | 4 | 65 | 0 | 0.0 | 0 | n/a |
| Blades (sword) | Thornling (common) | 6.4 | 7.7 | 4 to 8 | 4 | 83 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Fogcap (common) | 4.2 | 5.4 | 4 to 8 | 1 | 33 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Cinderback Boar (common) | 6.6 | 8.6 | 4 to 8 | 14 | 93 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Old Bramblehide (miniboss) | 59.8 | 127.8 | 60 to 90 | 54 | 766 | 0 | 1.9 | 1 | ok |
| Blades (sword) | Moss Deer (common) | 4.6 | 5.0 | 4 to 8 | 4 | 36 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Nutcache Squirrel (critter) | 1.0 | 2.9 | 1 to 4 | 0 | 8 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Willow Wisp (critter) | 2.3 | 2.4 | 1 to 4 | 1 | 23 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Lantern Moth (critter) | 1.0 | 1.9 | 1 to 4 | 0 | 6 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Barkback Beetle (common) | 5.8 | 6.9 | 4 to 8 | 6 | 54 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Hollow Owl (common) | 4.7 | 4.9 | 4 to 8 | 3 | 20 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Root Weasel (common) | 5.9 | 7.0 | 4 to 8 | 5 | 40 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Mire Toad (common) | 6.4 | 7.1 | 4 to 8 | 4 | 54 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Pale Crayfish (common) | 5.8 | 8.6 | 4 to 8 | 6 | 55 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Stumpwalker (common) | 5.4 | 5.9 | 4 to 8 | 2 | 50 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Sporeling (critter) | 1.0 | 2.0 | 1 to 4 | 0 | 6 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Fog Wolf (common) | 5.7 | 6.0 | 4 to 8 | 4 | 46 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Briar Lynx (common) | 6.2 | 9.6 | 4 to 8 | 8 | 46 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Gloom Spider (common) | 6.0 | 6.2 | 4 to 8 | 5 | 40 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Sinkfly (critter) | 1.0 | 2.0 | 1 to 4 | 0 | 5 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Mireling (elite) | 26.1 | 28.0 | 20 to 40 | 26 | 248 | 0 | 0.1 | 0 | ok |
| Blades (sword) | Driftgull (critter) | 1.0 | 1.9 | 1 to 4 | 0 | 6 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Rootling (common) | 5.7 | 9.9 | 4 to 8 | 4 | 70 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Hush Bat (critter) | 1.0 | 2.0 | 1 to 4 | 0 | 5 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Greymaw (miniboss) | 64.0 | 71.1 | 60 to 90 | 57 | 754 | 0 | 1.8 | 0 | ok |
| Blades (sword) | the Mothwife (miniboss) | 71.7 | 77.1 | 60 to 90 | 25 | 945 | 0 | 0.0 | 0 | ok |
| Blades (sword) | the Sea Hag's Crab (miniboss) | 72.7 | 83.6 | 60 to 90 | 62 | 943 | 0 | 2.0 | 1 | ok |
| Blades (sword) | the Drowned Captain (miniboss) | 74.8 | 77.7 | 60 to 90 | 88 | 1009 | 0 | 5.6 | 3 | ok |
| Blades (sword) | the Razorbeak Queen (miniboss) | 67.7 | 130.3 | 60 to 90 | 25 | 624 | 0 | 0.1 | 0 | ok |
| Blades (sword) | Mother Gloom (miniboss) | 73.9 | 78.2 | 60 to 90 | 38 | 1269 | 0 | 0.5 | 0 | ok |
| Blades (sword) | the Canopy Talon (miniboss) | 77.3 | 82.6 | 60 to 90 | 36 | 1301 | 0 | 0.1 | 0 | ok |
| Blades (sword) | the Veiled Stag (boss) | 199.7 | 221.7 | 180 to 300 | 84 | 1574 | 0 | 5.0 | 7 | ok |
| Blades (sword) | Reef Eel (common) | 5.7 | 6.4 | 4 to 8 | 5 | 34 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Jellyfloat (common) | 5.2 | 6.7 | 4 to 8 | 2 | 56 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Reef Shark (elite) | 22.3 | 25.8 | 20 to 40 | 16 | 196 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Coilback (elite) | 34.1 | 35.6 | 20 to 40 | 47 | 324 | 0 | 0.7 | 0 | ok |
| Blades (sword) | Sand Hopper (critter) | 1.0 | 1.9 | 1 to 4 | 0 | 5 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Shore Otter (critter) | 3.3 | 5.2 | 1 to 4 | 1 | 33 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Shellback Tortoise (common) | 6.4 | 7.3 | 4 to 8 | 7 | 50 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Saltwisp (critter) | 2.3 | 2.8 | 1 to 4 | 1 | 23 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Dune Jackal (common) | 6.2 | 7.0 | 4 to 8 | 5 | 39 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Saltcrab (common) | 7.0 | 8.3 | 4 to 8 | 5 | 71 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Brine Slug (common) | 5.8 | 6.5 | 4 to 8 | 5 | 40 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Cliff Goat (common) | 6.0 | 6.7 | 4 to 8 | 4 | 26 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Gull Raider (critter) | 2.3 | 2.4 | 1 to 4 | 2 | 21 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Wreck Rat (critter) | 1.6 | 2.6 | 1 to 4 | 0 | 8 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Kelp Lurker (common) | 6.8 | 8.2 | 4 to 8 | 5 | 55 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Drowned Sailor (common) | 7.3 | 7.8 | 4 to 8 | 6 | 66 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Storm Petrel (critter) | 1.0 | 1.9 | 1 to 4 | 0 | 8 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Barnacle Brute (common) | 6.3 | 7.9 | 4 to 8 | 2 | 43 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Razorbeak (common) | 5.8 | 6.8 | 4 to 8 | 5 | 36 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Slagback (elite) | 27.8 | 31.9 | 20 to 40 | 35 | 278 | 0 | 0.5 | 0 | ok |
| Blades (sword) | Coral Crawler (common) | 6.3 | 7.6 | 4 to 8 | 8 | 43 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Cave Shrieker (common) | 4.1 | 5.2 | 4 to 8 | 3 | 29 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Kingclaw (miniboss) | 71.4 | 74.4 | 60 to 90 | 75 | 991 | 0 | 3.4 | 5 | ok |
| Polearms (spear) | Meadow Hare (critter) | 0.8 | 1.4 | 1 to 4 | 0 | 5 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Hedge Sparrow (critter) | 0.8 | 1.4 | 1 to 4 | 0 | 5 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Moor Wisp (critter) | 1.7 | 2.1 | 1 to 4 | 0 | 25 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Downs Ram (common) | 5.2 | 6.0 | 4 to 8 | 0 | 55 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Grain Rat (critter) | 0.8 | 1.4 | 1 to 4 | 0 | 5 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Fox (common) | 4.0 | 5.3 | 4 to 8 | 0 | 28 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Strawman (common) | 4.6 | 5.4 | 4 to 8 | 0 | 51 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Burrow Mole (common) | 5.0 | 10.5 | 4 to 8 | 2 | 46 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Thistle Wasp (critter) | 0.8 | 1.4 | 1 to 4 | 0 | 5 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Barrow Bones (common) | 4.6 | 4.8 | 4 to 8 | 0 | 55 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Reed Crab (common) | 5.0 | 5.7 | 4 to 8 | 0 | 39 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Marsh Leech (common) | 2.8 | 3.5 | 4 to 8 | 0 | 3 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Rubblet (common) | 5.2 | 6.1 | 4 to 8 | 0 | 45 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Crag Hawk (common) | 3.6 | 4.3 | 4 to 8 | 1 | 26 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Moorhound (common) | 4.3 | 5.4 | 4 to 8 | 0 | 60 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Thornling Scout (common) | 4.3 | 5.9 | 4 to 8 | 0 | 46 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Hollowhorn (miniboss) | 38.7 | 43.5 | 60 to 90 | 39 | 416 | 0 | 0.2 | 0 | n/a |
| Polearms (spear) | Mossling (common) | 4.2 | 4.7 | 4 to 8 | 0 | 44 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Spitbloom (common) | 4.4 | 5.3 | 4 to 8 | 1 | 49 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Bramble Boar (common) | 4.0 | 7.4 | 4 to 8 | 1 | 60 | 0 | 0.0 | 0 | n/a |
| Polearms (spear) | Thornling (common) | 6.9 | 8.0 | 4 to 8 | 0 | 86 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Fogcap (common) | 6.0 | 7.5 | 4 to 8 | 1 | 93 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Cinderback Boar (common) | 5.8 | 7.3 | 4 to 8 | 4 | 83 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Old Bramblehide (miniboss) | 74.9 | 149.3 | 60 to 90 | 67 | 973 | 0 | 2.6 | 1 | ok |
| Polearms (spear) | Moss Deer (common) | 4.4 | 4.8 | 4 to 8 | 0 | 58 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Nutcache Squirrel (critter) | 2.3 | 2.8 | 1 to 4 | 0 | 13 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Willow Wisp (critter) | 2.4 | 2.8 | 1 to 4 | 1 | 26 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Lantern Moth (critter) | 0.8 | 1.4 | 1 to 4 | 0 | 5 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Barkback Beetle (common) | 6.0 | 6.4 | 4 to 8 | 0 | 50 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Hollow Owl (common) | 4.9 | 6.8 | 4 to 8 | 1 | 36 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Root Weasel (common) | 5.5 | 6.6 | 4 to 8 | 0 | 40 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Mire Toad (common) | 6.1 | 6.6 | 4 to 8 | 0 | 49 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Pale Crayfish (common) | 6.4 | 6.8 | 4 to 8 | 0 | 53 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Stumpwalker (common) | 5.4 | 5.8 | 4 to 8 | 0 | 38 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Sporeling (critter) | 1.5 | 2.1 | 1 to 4 | 0 | 5 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Fog Wolf (common) | 5.6 | 6.4 | 4 to 8 | 0 | 58 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Briar Lynx (common) | 6.5 | 9.7 | 4 to 8 | 0 | 59 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Gloom Spider (common) | 5.8 | 6.3 | 4 to 8 | 0 | 46 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Sinkfly (critter) | 1.5 | 2.1 | 1 to 4 | 0 | 5 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Mireling (elite) | 24.9 | 26.6 | 20 to 40 | 25 | 215 | 0 | 0.1 | 0 | ok |
| Polearms (spear) | Driftgull (critter) | 0.8 | 1.4 | 1 to 4 | 0 | 5 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Rootling (common) | 6.0 | 13.1 | 4 to 8 | 6 | 65 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Hush Bat (critter) | 1.5 | 2.1 | 1 to 4 | 0 | 13 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Greymaw (miniboss) | 59.7 | 66.0 | 60 to 90 | 67 | 693 | 0 | 1.9 | 1 | ok |
| Polearms (spear) | the Mothwife (miniboss) | 61.6 | 67.3 | 60 to 90 | 27 | 828 | 0 | 0.1 | 0 | ok |
| Polearms (spear) | the Sea Hag's Crab (miniboss) | 60.9 | 65.3 | 60 to 90 | 17 | 798 | 0 | 0.1 | 0 | ok |
| Polearms (spear) | the Drowned Captain (miniboss) | 59.9 | 62.5 | 60 to 90 | 64 | 715 | 0 | 1.6 | 0 | ok |
| Polearms (spear) | the Razorbeak Queen (miniboss) | 57.5 | 62.9 | 60 to 90 | 36 | 663 | 0 | 0.8 | 0 | listed |
| Polearms (spear) | Mother Gloom (miniboss) | 57.9 | 61.1 | 60 to 90 | 15 | 898 | 0 | 0.0 | 0 | listed |
| Polearms (spear) | the Canopy Talon (miniboss) | 59.6 | 64.1 | 60 to 90 | 15 | 913 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | the Veiled Stag (boss) | never | never | 180 to 300 | 111 | 1596 | 0 | 6.9 | 18 | listed |
| Polearms (spear) | Reef Eel (common) | 7.5 | 7.9 | 4 to 8 | 15 | 71 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Jellyfloat (common) | 4.2 | 4.7 | 4 to 8 | 2 | 23 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Reef Shark (elite) | 17.7 | 18.0 | 20 to 40 | 1 | 25 | 0 | 0.0 | 0 | listed |
| Polearms (spear) | Coilback (elite) | 34.5 | 37.4 | 20 to 40 | 76 | 297 | 0 | 2.1 | 6 | ok |
| Polearms (spear) | Sand Hopper (critter) | 2.0 | 2.1 | 1 to 4 | 0 | 14 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Shore Otter (critter) | 3.5 | 4.7 | 1 to 4 | 0 | 29 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Shellback Tortoise (common) | 5.7 | 6.5 | 4 to 8 | 0 | 25 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Saltwisp (critter) | 2.4 | 2.8 | 1 to 4 | 1 | 26 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Dune Jackal (common) | 6.7 | 7.6 | 4 to 8 | 0 | 66 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Saltcrab (common) | 6.5 | 7.1 | 4 to 8 | 0 | 51 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Brine Slug (common) | 4.8 | 5.7 | 4 to 8 | 0 | 11 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Cliff Goat (common) | 7.3 | 7.8 | 4 to 8 | 0 | 71 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Gull Raider (critter) | 2.1 | 2.7 | 1 to 4 | 0 | 26 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Wreck Rat (critter) | 2.1 | 2.7 | 1 to 4 | 0 | 16 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Kelp Lurker (common) | 5.5 | 6.2 | 4 to 8 | 0 | 11 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Drowned Sailor (common) | 6.1 | 6.9 | 4 to 8 | 0 | 49 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Storm Petrel (critter) | 2.1 | 2.3 | 1 to 4 | 0 | 24 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Barnacle Brute (common) | 6.5 | 7.7 | 4 to 8 | 0 | 48 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Razorbeak (common) | 6.3 | 8.1 | 4 to 8 | 3 | 48 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Slagback (elite) | 30.7 | 34.8 | 20 to 40 | 16 | 340 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Coral Crawler (common) | 7.6 | 10.8 | 4 to 8 | 12 | 54 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Cave Shrieker (common) | 4.1 | 5.4 | 4 to 8 | 0 | 36 | 0 | 0.0 | 0 | ok |
| Polearms (spear) | Kingclaw (miniboss) | 55.5 | 59.1 | 60 to 90 | 10 | 618 | 0 | 0.0 | 0 | listed |
| Heavy Arms (maul) | Meadow Hare (critter) | 1.3 | 2.4 | 1 to 4 | 0 | 3 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Hedge Sparrow (critter) | 1.3 | 2.4 | 1 to 4 | 0 | 3 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Moor Wisp (critter) | 1.3 | 1.3 | 1 to 4 | 0 | 0 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Downs Ram (common) | 5.0 | 6.2 | 4 to 8 | 1 | 35 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Grain Rat (critter) | 0.4 | 1.3 | 1 to 4 | 0 | 3 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Fox (common) | 3.4 | 7.1 | 4 to 8 | 0 | 9 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Strawman (common) | 4.1 | 5.2 | 4 to 8 | 1 | 35 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Burrow Mole (common) | 6.1 | 8.2 | 4 to 8 | 2 | 63 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Thistle Wasp (critter) | 1.3 | 2.4 | 1 to 4 | 0 | 5 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Barrow Bones (common) | 6.0 | 6.3 | 4 to 8 | 1 | 44 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Reed Crab (common) | 5.0 | 7.2 | 4 to 8 | 1 | 38 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Marsh Leech (common) | 3.4 | 4.5 | 4 to 8 | 0 | 3 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Rubblet (common) | 7.0 | 7.4 | 4 to 8 | 1 | 46 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Crag Hawk (common) | 3.4 | 3.4 | 4 to 8 | 0 | 0 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Moorhound (common) | 4.8 | 6.2 | 4 to 8 | 1 | 36 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Thornling Scout (common) | 6.7 | 13.0 | 4 to 8 | 4 | 59 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Hollowhorn (miniboss) | 47.6 | 80.8 | 60 to 90 | 39 | 421 | 0 | 0.6 | 0 | n/a |
| Heavy Arms (maul) | Mossling (common) | 3.9 | 5.3 | 4 to 8 | 1 | 29 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Spitbloom (common) | 5.0 | 5.7 | 4 to 8 | 1 | 43 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Bramble Boar (common) | 6.5 | 10.2 | 4 to 8 | 3 | 81 | 0 | 0.0 | 0 | n/a |
| Heavy Arms (maul) | Thornling (common) | 6.8 | 9.9 | 4 to 8 | 2 | 66 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Fogcap (common) | 6.1 | 6.8 | 4 to 8 | 1 | 45 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Cinderback Boar (common) | 7.7 | 10.8 | 4 to 8 | 6 | 94 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Old Bramblehide (miniboss) | 81.3 | 138.2 | 60 to 90 | 65 | 946 | 0 | 4.0 | 5 | ok |
| Heavy Arms (maul) | Moss Deer (common) | 5.0 | 6.2 | 4 to 8 | 1 | 34 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Nutcache Squirrel (critter) | 1.3 | 5.0 | 1 to 4 | 0 | 6 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Willow Wisp (critter) | 1.3 | 1.3 | 1 to 4 | 0 | 0 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Lantern Moth (critter) | 1.3 | 2.4 | 1 to 4 | 0 | 3 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Barkback Beetle (common) | 7.4 | 7.7 | 4 to 8 | 5 | 55 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Hollow Owl (common) | 6.1 | 6.8 | 4 to 8 | 2 | 34 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Root Weasel (common) | 4.4 | 8.3 | 4 to 8 | 0 | 9 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Mire Toad (common) | 8.1 | 9.4 | 4 to 8 | 2 | 49 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Pale Crayfish (common) | 6.0 | 9.5 | 4 to 8 | 2 | 46 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Stumpwalker (common) | 6.7 | 7.4 | 4 to 8 | 3 | 51 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Sporeling (critter) | 1.3 | 2.4 | 1 to 4 | 0 | 5 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Fog Wolf (common) | 8.0 | 8.3 | 4 to 8 | 3 | 60 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Briar Lynx (common) | 6.6 | 10.0 | 4 to 8 | 4 | 46 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Gloom Spider (common) | 6.8 | 8.3 | 4 to 8 | 2 | 40 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Sinkfly (critter) | 1.3 | 2.4 | 1 to 4 | 0 | 3 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Mireling (elite) | 31.9 | 35.5 | 20 to 40 | 23 | 220 | 0 | 0.1 | 0 | ok |
| Heavy Arms (maul) | Driftgull (critter) | 1.3 | 2.4 | 1 to 4 | 0 | 3 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Rootling (common) | 8.4 | 11.8 | 4 to 8 | 9 | 109 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Hush Bat (critter) | 1.3 | 2.4 | 1 to 4 | 0 | 3 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Greymaw (miniboss) | 77.6 | 80.2 | 60 to 90 | 79 | 919 | 0 | 6.2 | 8 | ok |
| Heavy Arms (maul) | the Mothwife (miniboss) | 87.5 | 95.7 | 60 to 90 | 45 | 1068 | 0 | 1.8 | 0 | ok |
| Heavy Arms (maul) | the Sea Hag's Crab (miniboss) | 84.3 | 95.4 | 60 to 90 | 72 | 1139 | 0 | 4.7 | 6 | ok |
| Heavy Arms (maul) | the Drowned Captain (miniboss) | 83.8 | 87.5 | 60 to 90 | 95 | 954 | 0 | 7.0 | 15 | ok |
| Heavy Arms (maul) | the Razorbeak Queen (miniboss) | 82.9 | 90.9 | 60 to 90 | 58 | 800 | 0 | 3.5 | 1 | ok |
| Heavy Arms (maul) | Mother Gloom (miniboss) | 89.8 | 99.7 | 60 to 90 | 49 | 1533 | 0 | 2.5 | 0 | ok |
| Heavy Arms (maul) | the Canopy Talon (miniboss) | 91.0 | 103.6 | 60 to 90 | 56 | 1449 | 0 | 2.9 | 0 | listed |
| Heavy Arms (maul) | the Veiled Stag (boss) | 216.3 | 234.6 | 180 to 300 | 79 | 791 | 0 | 5.7 | 12 | ok |
| Heavy Arms (maul) | Reef Eel (common) | 7.9 | 8.5 | 4 to 8 | 8 | 51 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Jellyfloat (common) | 6.4 | 7.6 | 4 to 8 | 2 | 50 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Reef Shark (elite) | 29.0 | 31.2 | 20 to 40 | 22 | 206 | 0 | 0.3 | 0 | ok |
| Heavy Arms (maul) | Coilback (elite) | 42.8 | 45.2 | 20 to 40 | 68 | 296 | 0 | 4.4 | 6 | listed |
| Heavy Arms (maul) | Sand Hopper (critter) | 1.3 | 2.4 | 1 to 4 | 0 | 3 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Shore Otter (critter) | 2.4 | 5.8 | 1 to 4 | 0 | 9 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Shellback Tortoise (common) | 7.8 | 9.7 | 4 to 8 | 6 | 54 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Saltwisp (critter) | 2.4 | 2.4 | 1 to 4 | 0 | 0 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Dune Jackal (common) | 8.5 | 9.5 | 4 to 8 | 4 | 56 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Saltcrab (common) | 7.2 | 9.3 | 4 to 8 | 2 | 41 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Brine Slug (common) | 8.0 | 8.8 | 4 to 8 | 2 | 65 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Cliff Goat (common) | 8.3 | 9.5 | 4 to 8 | 3 | 48 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Gull Raider (critter) | 2.4 | 2.4 | 1 to 4 | 0 | 5 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Wreck Rat (critter) | 2.4 | 2.4 | 1 to 4 | 0 | 3 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Kelp Lurker (common) | 7.5 | 9.4 | 4 to 8 | 1 | 41 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Drowned Sailor (common) | 7.7 | 9.4 | 4 to 8 | 3 | 50 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Storm Petrel (critter) | 1.3 | 2.4 | 1 to 4 | 0 | 5 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Barnacle Brute (common) | 8.6 | 10.2 | 4 to 8 | 7 | 54 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Razorbeak (common) | 7.3 | 10.5 | 4 to 8 | 3 | 45 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Slagback (elite) | 37.7 | 42.2 | 20 to 40 | 52 | 274 | 0 | 0.3 | 7 | ok |
| Heavy Arms (maul) | Coral Crawler (common) | 5.9 | 6.7 | 4 to 8 | 2 | 26 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Cave Shrieker (common) | 4.4 | 5.6 | 4 to 8 | 0 | 13 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Kingclaw (miniboss) | 82.1 | 90.2 | 60 to 90 | 94 | 864 | 0 | 5.7 | 15 | ok |
| Archery (bow) | Meadow Hare (critter) | 1.5 | 1.9 | 1 to 4 | 0 | 21 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Hedge Sparrow (critter) | 1.4 | 1.7 | 1 to 4 | 0 | 19 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Moor Wisp (critter) | 2.4 | 2.5 | 1 to 4 | 1 | 23 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Downs Ram (common) | 4.7 | 5.2 | 4 to 8 | 4 | 39 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Grain Rat (critter) | 1.5 | 1.7 | 1 to 4 | 0 | 20 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Fox (common) | 3.7 | 4.1 | 4 to 8 | 1 | 26 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Strawman (common) | 3.6 | 3.7 | 4 to 8 | 1 | 24 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Burrow Mole (common) | 9.0 | 14.6 | 4 to 8 | 2 | 95 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Thistle Wasp (critter) | 1.5 | 1.7 | 1 to 4 | 1 | 25 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Barrow Bones (common) | 3.4 | 3.9 | 4 to 8 | 1 | 28 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Reed Crab (common) | 3.7 | 4.3 | 4 to 8 | 1 | 26 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Marsh Leech (common) | 3.4 | 3.6 | 4 to 8 | 0 | 25 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Rubblet (common) | 3.7 | 3.9 | 4 to 8 | 1 | 26 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Crag Hawk (common) | 3.6 | 3.8 | 4 to 8 | 2 | 23 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Moorhound (common) | 4.2 | 4.6 | 4 to 8 | 1 | 49 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Thornling Scout (common) | 3.5 | 4.1 | 4 to 8 | 1 | 25 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Hollowhorn (miniboss) | 29.5 | 32.5 | 60 to 90 | 14 | 255 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Mossling (common) | 3.6 | 5.1 | 4 to 8 | 1 | 40 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Spitbloom (common) | 4.8 | 5.6 | 4 to 8 | 1 | 48 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Bramble Boar (common) | 4.5 | 4.7 | 4 to 8 | 2 | 54 | 0 | 0.0 | 0 | n/a |
| Archery (bow) | Thornling (common) | 6.1 | 6.7 | 4 to 8 | 3 | 68 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Fogcap (common) | 7.6 | 9.3 | 4 to 8 | 3 | 119 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Cinderback Boar (common) | 4.6 | 6.3 | 4 to 8 | 4 | 59 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Old Bramblehide (miniboss) | 39.5 | 43.9 | 60 to 90 | 15 | 318 | 0 | 0.0 | 0 | listed |
| Archery (bow) | Moss Deer (common) | 4.6 | 5.0 | 4 to 8 | 3 | 56 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Nutcache Squirrel (critter) | 2.2 | 2.7 | 1 to 4 | 1 | 21 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Willow Wisp (critter) | 2.4 | 2.5 | 1 to 4 | 2 | 23 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Lantern Moth (critter) | 1.6 | 1.9 | 1 to 4 | 1 | 20 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Barkback Beetle (common) | 5.3 | 5.6 | 4 to 8 | 3 | 41 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Hollow Owl (common) | 5.8 | 6.5 | 4 to 8 | 3 | 46 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Root Weasel (common) | 4.5 | 5.5 | 4 to 8 | 4 | 30 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Mire Toad (common) | 5.8 | 6.4 | 4 to 8 | 2 | 50 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Pale Crayfish (common) | 4.9 | 5.7 | 4 to 8 | 3 | 33 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Stumpwalker (common) | 4.2 | 4.7 | 4 to 8 | 4 | 28 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Sporeling (critter) | 2.1 | 2.4 | 1 to 4 | 1 | 23 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Fog Wolf (common) | 5.8 | 6.1 | 4 to 8 | 4 | 58 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Briar Lynx (common) | 4.9 | 6.3 | 4 to 8 | 3 | 30 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Gloom Spider (common) | 5.6 | 5.9 | 4 to 8 | 2 | 53 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Sinkfly (critter) | 1.9 | 2.4 | 1 to 4 | 1 | 21 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Mireling (elite) | 19.6 | 20.4 | 20 to 40 | 15 | 120 | 0 | 0.3 | 0 | ok |
| Archery (bow) | Driftgull (critter) | 1.5 | 1.9 | 1 to 4 | 1 | 21 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Rootling (common) | 10.2 | 15.9 | 4 to 8 | 12 | 100 | 0 | 0.0 | 0 | listed |
| Archery (bow) | Hush Bat (critter) | 1.9 | 2.3 | 1 to 4 | 1 | 21 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Greymaw (miniboss) | 40.6 | 44.8 | 60 to 90 | 31 | 315 | 0 | 0.3 | 0 | listed |
| Archery (bow) | the Mothwife (miniboss) | 63.7 | 68.0 | 60 to 90 | 21 | 955 | 0 | 0.0 | 0 | ok |
| Archery (bow) | the Sea Hag's Crab (miniboss) | 41.6 | 45.7 | 60 to 90 | 10 | 293 | 0 | 0.1 | 0 | listed |
| Archery (bow) | the Drowned Captain (miniboss) | 39.6 | 41.4 | 60 to 90 | 18 | 240 | 0 | 0.0 | 0 | listed |
| Archery (bow) | the Razorbeak Queen (miniboss) | 58.8 | 70.0 | 60 to 90 | 22 | 651 | 0 | 0.0 | 0 | listed |
| Archery (bow) | Mother Gloom (miniboss) | 41.7 | 45.5 | 60 to 90 | 16 | 409 | 0 | 0.0 | 0 | listed |
| Archery (bow) | the Canopy Talon (miniboss) | 45.1 | 49.1 | 60 to 90 | 13 | 468 | 0 | 0.0 | 0 | listed |
| Archery (bow) | the Veiled Stag (boss) | 181.5 | 182.6 | 180 to 300 | 77 | 1396 | 0 | 3.1 | 2 | ok |
| Archery (bow) | Reef Eel (common) | 5.2 | 5.9 | 4 to 8 | 5 | 28 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Jellyfloat (common) | 4.3 | 4.9 | 4 to 8 | 1 | 29 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Reef Shark (elite) | 14.8 | 15.2 | 20 to 40 | 4 | 29 | 0 | 0.0 | 0 | listed |
| Archery (bow) | Coilback (elite) | 24.4 | 25.7 | 20 to 40 | 16 | 99 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Sand Hopper (critter) | 1.9 | 2.2 | 1 to 4 | 1 | 20 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Shore Otter (critter) | 3.4 | 3.7 | 1 to 4 | 1 | 24 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Shellback Tortoise (common) | 5.0 | 5.2 | 4 to 8 | 4 | 29 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Saltwisp (critter) | 2.4 | 3.2 | 1 to 4 | 2 | 24 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Dune Jackal (common) | 6.8 | 7.8 | 4 to 8 | 8 | 81 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Saltcrab (common) | 5.2 | 6.5 | 4 to 8 | 6 | 41 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Brine Slug (common) | 4.9 | 5.2 | 4 to 8 | 2 | 28 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Cliff Goat (common) | 7.5 | 7.8 | 4 to 8 | 12 | 73 | 0 | 0.1 | 0 | ok |
| Archery (bow) | Gull Raider (critter) | 2.1 | 2.8 | 1 to 4 | 1 | 28 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Wreck Rat (critter) | 2.8 | 3.0 | 1 to 4 | 3 | 25 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Kelp Lurker (common) | 5.5 | 5.9 | 4 to 8 | 2 | 30 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Drowned Sailor (common) | 5.8 | 6.2 | 4 to 8 | 7 | 49 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Storm Petrel (critter) | 1.9 | 2.2 | 1 to 4 | 1 | 24 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Barnacle Brute (common) | 5.7 | 5.8 | 4 to 8 | 5 | 26 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Razorbeak (common) | 6.1 | 7.2 | 4 to 8 | 8 | 51 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Slagback (elite) | 22.2 | 25.8 | 20 to 40 | 23 | 176 | 0 | 0.6 | 0 | ok |
| Archery (bow) | Coral Crawler (common) | 10.6 | 18.3 | 4 to 8 | 17 | 94 | 0 | 0.0 | 0 | listed |
| Archery (bow) | Cave Shrieker (common) | 4.6 | 5.2 | 4 to 8 | 3 | 51 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Kingclaw (miniboss) | 64.9 | 76.1 | 60 to 90 | 51 | 401 | 0 | 0.9 | 0 | ok |
| Unarmed (cloth wraps) | Meadow Hare (critter) | 1.5 | 1.5 | 1 to 4 | 0 | 15 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Hedge Sparrow (critter) | 0.5 | 1.3 | 1 to 4 | 0 | 3 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Moor Wisp (critter) | 1.6 | 2.0 | 1 to 4 | 0 | 19 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Downs Ram (common) | 4.7 | 5.0 | 4 to 8 | 0 | 53 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Grain Rat (critter) | 0.5 | 1.3 | 1 to 4 | 0 | 3 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Fox (common) | 4.8 | 7.9 | 4 to 8 | 0 | 55 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Strawman (common) | 4.1 | 5.3 | 4 to 8 | 1 | 56 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Burrow Mole (common) | 5.0 | 7.0 | 4 to 8 | 1 | 83 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Thistle Wasp (critter) | 0.5 | 1.3 | 1 to 4 | 0 | 3 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Barrow Bones (common) | 4.4 | 5.5 | 4 to 8 | 0 | 63 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Reed Crab (common) | 4.7 | 5.9 | 4 to 8 | 1 | 56 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Marsh Leech (common) | 2.8 | 3.0 | 4 to 8 | 0 | 25 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Rubblet (common) | 4.8 | 5.3 | 4 to 8 | 1 | 54 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Crag Hawk (common) | 3.0 | 3.3 | 4 to 8 | 0 | 26 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Moorhound (common) | 3.8 | 4.2 | 4 to 8 | 1 | 48 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Thornling Scout (common) | 6.5 | 8.3 | 4 to 8 | 2 | 90 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Hollowhorn (miniboss) | 37.2 | 61.5 | 60 to 90 | 30 | 405 | 0 | 0.1 | 0 | n/a |
| Unarmed (cloth wraps) | Mossling (common) | 4.0 | 5.2 | 4 to 8 | 1 | 69 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Spitbloom (common) | 3.3 | 3.5 | 4 to 8 | 0 | 26 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Bramble Boar (common) | 5.2 | 8.0 | 4 to 8 | 2 | 86 | 0 | 0.0 | 0 | n/a |
| Unarmed (cloth wraps) | Thornling (common) | 7.3 | 8.2 | 4 to 8 | 2 | 125 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Fogcap (common) | 4.8 | 6.2 | 4 to 8 | 0 | 61 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Cinderback Boar (common) | 6.7 | 9.9 | 4 to 8 | 8 | 113 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Old Bramblehide (miniboss) | 57.7 | 92.3 | 60 to 90 | 39 | 633 | 0 | 0.5 | 0 | listed |
| Unarmed (cloth wraps) | Moss Deer (common) | 4.2 | 5.1 | 4 to 8 | 3 | 51 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Nutcache Squirrel (critter) | 2.2 | 3.2 | 1 to 4 | 1 | 19 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Willow Wisp (critter) | 2.1 | 2.4 | 1 to 4 | 0 | 19 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Lantern Moth (critter) | 1.5 | 1.7 | 1 to 4 | 0 | 18 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Barkback Beetle (common) | 6.2 | 7.3 | 4 to 8 | 3 | 89 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Hollow Owl (common) | 4.2 | 4.6 | 4 to 8 | 0 | 26 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Root Weasel (common) | 5.7 | 9.7 | 4 to 8 | 3 | 66 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Mire Toad (common) | 5.5 | 6.7 | 4 to 8 | 2 | 56 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Pale Crayfish (common) | 5.8 | 7.1 | 4 to 8 | 3 | 83 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Stumpwalker (common) | 5.2 | 6.1 | 4 to 8 | 0 | 71 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Sporeling (critter) | 1.5 | 1.8 | 1 to 4 | 0 | 18 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Fog Wolf (common) | 4.9 | 5.9 | 4 to 8 | 3 | 60 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Briar Lynx (common) | 7.4 | 12.6 | 4 to 8 | 3 | 85 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Gloom Spider (common) | 5.1 | 5.8 | 4 to 8 | 3 | 54 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Sinkfly (critter) | 1.5 | 1.8 | 1 to 4 | 0 | 18 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Mireling (elite) | 24.4 | 28.8 | 20 to 40 | 18 | 300 | 0 | 0.1 | 0 | ok |
| Unarmed (cloth wraps) | Driftgull (critter) | 1.5 | 1.5 | 1 to 4 | 0 | 15 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Rootling (common) | 5.3 | 7.2 | 4 to 8 | 3 | 74 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Hush Bat (critter) | 1.5 | 1.7 | 1 to 4 | 0 | 18 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Greymaw (miniboss) | 59.8 | 73.8 | 60 to 90 | 33 | 779 | 0 | 0.1 | 0 | ok |
| Unarmed (cloth wraps) | the Mothwife (miniboss) | 68.0 | 74.0 | 60 to 90 | 23 | 949 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | the Sea Hag's Crab (miniboss) | 66.0 | 76.6 | 60 to 90 | 54 | 928 | 0 | 0.7 | 0 | ok |
| Unarmed (cloth wraps) | the Drowned Captain (miniboss) | 64.8 | 70.4 | 60 to 90 | 89 | 948 | 0 | 5.6 | 4 | ok |
| Unarmed (cloth wraps) | the Razorbeak Queen (miniboss) | 59.7 | 107.9 | 60 to 90 | 24 | 563 | 0 | 0.2 | 0 | ok |
| Unarmed (cloth wraps) | Mother Gloom (miniboss) | 67.9 | 76.0 | 60 to 90 | 23 | 1295 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | the Canopy Talon (miniboss) | 81.0 | 91.7 | 60 to 90 | 37 | 1549 | 0 | 0.5 | 0 | ok |
| Unarmed (cloth wraps) | the Veiled Stag (boss) | 171.4 | 194.2 | 180 to 300 | 68 | 1244 | 0 | 3.3 | 3 | listed |
| Unarmed (cloth wraps) | Reef Eel (common) | 5.7 | 6.1 | 4 to 8 | 10 | 54 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Jellyfloat (common) | 5.6 | 6.1 | 4 to 8 | 1 | 69 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Reef Shark (elite) | 19.6 | 21.0 | 20 to 40 | 8 | 181 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Coilback (elite) | 31.5 | 32.8 | 20 to 40 | 46 | 331 | 0 | 0.7 | 0 | ok |
| Unarmed (cloth wraps) | Sand Hopper (critter) | 1.5 | 1.7 | 1 to 4 | 0 | 18 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Shore Otter (critter) | 3.0 | 5.9 | 1 to 4 | 1 | 31 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Shellback Tortoise (common) | 5.6 | 6.9 | 4 to 8 | 2 | 55 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Saltwisp (critter) | 2.1 | 2.4 | 1 to 4 | 0 | 19 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Dune Jackal (common) | 5.8 | 6.6 | 4 to 8 | 1 | 60 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Saltcrab (common) | 5.5 | 5.8 | 4 to 8 | 1 | 53 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Brine Slug (common) | 5.2 | 5.9 | 4 to 8 | 2 | 54 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Cliff Goat (common) | 6.2 | 6.5 | 4 to 8 | 1 | 53 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Gull Raider (critter) | 1.9 | 2.1 | 1 to 4 | 0 | 18 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Wreck Rat (critter) | 2.0 | 2.1 | 1 to 4 | 1 | 18 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Kelp Lurker (common) | 5.6 | 7.2 | 4 to 8 | 3 | 54 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Drowned Sailor (common) | 5.5 | 5.7 | 4 to 8 | 3 | 50 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Storm Petrel (critter) | 1.5 | 1.7 | 1 to 4 | 0 | 18 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Barnacle Brute (common) | 6.1 | 6.5 | 4 to 8 | 0 | 58 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Razorbeak (common) | 4.7 | 5.1 | 4 to 8 | 0 | 28 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Slagback (elite) | 29.1 | 31.3 | 20 to 40 | 43 | 315 | 0 | 1.1 | 1 | ok |
| Unarmed (cloth wraps) | Coral Crawler (common) | 5.6 | 7.2 | 4 to 8 | 4 | 61 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Cave Shrieker (common) | 3.5 | 3.7 | 4 to 8 | 1 | 24 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Kingclaw (miniboss) | 66.9 | 71.7 | 60 to 90 | 57 | 1150 | 0 | 1.0 | 0 | ok |
| Ember (fire) | Meadow Hare (critter) | 2.3 | 2.4 | 1 to 4 | 0 | 24 | 45 | 0.0 | 0 | n/a |
| Ember (fire) | Hedge Sparrow (critter) | 1.6 | 1.8 | 1 to 4 | 0 | 25 | 45 | 0.0 | 0 | n/a |
| Ember (fire) | Moor Wisp (critter) | 2.8 | 3.1 | 1 to 4 | 1 | 26 | 45 | 0.0 | 0 | n/a |
| Ember (fire) | Downs Ram (common) | 5.6 | 6.1 | 4 to 8 | 2 | 49 | 45 | 0.0 | 0 | n/a |
| Ember (fire) | Grain Rat (critter) | 1.5 | 1.6 | 1 to 4 | 0 | 23 | 45 | 0.0 | 0 | n/a |
| Ember (fire) | Fox (common) | 7.8 | 11.8 | 4 to 8 | 1 | 83 | 87 | 0.4 | 0 | n/a |
| Ember (fire) | Strawman (common) | 5.2 | 5.7 | 4 to 8 | 1 | 50 | 45 | 0.0 | 0 | n/a |
| Ember (fire) | Burrow Mole (common) | 6.7 | 9.2 | 4 to 8 | 0 | 99 | 64 | 0.1 | 0 | n/a |
| Ember (fire) | Thistle Wasp (critter) | 2.0 | 3.0 | 1 to 4 | 0 | 34 | 45 | 0.0 | 0 | n/a |
| Ember (fire) | Barrow Bones (common) | 5.4 | 6.5 | 4 to 8 | 1 | 61 | 47 | 0.0 | 0 | n/a |
| Ember (fire) | Reed Crab (common) | 5.6 | 9.1 | 4 to 8 | 3 | 55 | 55 | 0.1 | 0 | n/a |
| Ember (fire) | Marsh Leech (common) | 3.9 | 4.7 | 4 to 8 | 0 | 34 | 45 | 0.0 | 0 | n/a |
| Ember (fire) | Rubblet (common) | 6.9 | 7.7 | 4 to 8 | 2 | 66 | 65 | 0.1 | 0 | n/a |
| Ember (fire) | Crag Hawk (common) | 4.1 | 5.0 | 4 to 8 | 1 | 26 | 50 | 0.0 | 0 | n/a |
| Ember (fire) | Moorhound (common) | 4.7 | 5.1 | 4 to 8 | 1 | 54 | 45 | 0.0 | 0 | n/a |
| Ember (fire) | Thornling Scout (common) | 11.2 | 13.8 | 4 to 8 | 3 | 118 | 110 | 0.7 | 0 | listed |
| Ember (fire) | Hollowhorn (miniboss) | 52.7 | 99.7 | 60 to 90 | 36 | 586 | 381 | 3.0 | 0 | n/a |
| Ember (fire) | Mossling (common) | 5.4 | 5.8 | 4 to 8 | 2 | 66 | 62 | 0.1 | 0 | n/a |
| Ember (fire) | Spitbloom (common) | 4.0 | 5.9 | 4 to 8 | 0 | 29 | 48 | 0.0 | 0 | n/a |
| Ember (fire) | Bramble Boar (common) | 5.8 | 9.4 | 4 to 8 | 3 | 86 | 74 | 0.2 | 0 | n/a |
| Ember (fire) | Thornling (common) | 9.3 | 11.0 | 4 to 8 | 2 | 139 | 111 | 0.6 | 0 | listed |
| Ember (fire) | Fogcap (common) | 6.0 | 22.6 | 4 to 8 | 4 | 95 | 74 | 0.1 | 0 | ok |
| Ember (fire) | Cinderback Boar (common) | 9.9 | 13.1 | 4 to 8 | 9 | 146 | 96 | 0.3 | 0 | listed |
| Ember (fire) | Old Bramblehide (miniboss) | 82.9 | 130.8 | 60 to 90 | 57 | 1131 | 621 | 6.7 | 5 | ok |
| Ember (fire) | Moss Deer (common) | 5.3 | 6.1 | 4 to 8 | 2 | 55 | 45 | 0.0 | 0 | ok |
| Ember (fire) | Nutcache Squirrel (critter) | 3.4 | 6.6 | 1 to 4 | 0 | 45 | 71 | 0.1 | 0 | ok |
| Ember (fire) | Willow Wisp (critter) | 2.8 | 3.5 | 1 to 4 | 1 | 26 | 45 | 0.0 | 0 | ok |
| Ember (fire) | Lantern Moth (critter) | 2.2 | 2.5 | 1 to 4 | 0 | 26 | 45 | 0.0 | 0 | ok |
| Ember (fire) | Barkback Beetle (common) | 7.4 | 8.5 | 4 to 8 | 7 | 78 | 61 | 0.0 | 0 | ok |
| Ember (fire) | Hollow Owl (common) | 5.6 | 6.5 | 4 to 8 | 2 | 29 | 51 | 0.0 | 0 | ok |
| Ember (fire) | Root Weasel (common) | 7.0 | 12.6 | 4 to 8 | 3 | 63 | 78 | 0.3 | 0 | ok |
| Ember (fire) | Mire Toad (common) | 7.9 | 9.0 | 4 to 8 | 1 | 74 | 51 | 0.0 | 0 | ok |
| Ember (fire) | Pale Crayfish (common) | 7.3 | 11.7 | 4 to 8 | 6 | 96 | 65 | 0.1 | 0 | ok |
| Ember (fire) | Stumpwalker (common) | 7.1 | 7.7 | 4 to 8 | 4 | 68 | 54 | 0.0 | 0 | ok |
| Ember (fire) | Sporeling (critter) | 2.4 | 3.7 | 1 to 4 | 0 | 31 | 45 | 0.0 | 0 | ok |
| Ember (fire) | Fog Wolf (common) | 6.1 | 7.2 | 4 to 8 | 1 | 65 | 56 | 0.0 | 0 | ok |
| Ember (fire) | Briar Lynx (common) | 11.0 | 16.3 | 4 to 8 | 8 | 116 | 117 | 0.8 | 0 | listed |
| Ember (fire) | Gloom Spider (common) | 6.2 | 7.3 | 4 to 8 | 2 | 56 | 48 | 0.0 | 0 | ok |
| Ember (fire) | Sinkfly (critter) | 2.0 | 2.2 | 1 to 4 | 0 | 24 | 45 | 0.0 | 0 | ok |
| Ember (fire) | Mireling (elite) | 31.2 | 41.8 | 20 to 40 | 34 | 298 | 171 | 1.8 | 0 | ok |
| Ember (fire) | Driftgull (critter) | 2.1 | 2.2 | 1 to 4 | 0 | 24 | 45 | 0.0 | 0 | ok |
| Ember (fire) | Rootling (common) | 7.5 | 12.8 | 4 to 8 | 2 | 114 | 70 | 0.1 | 0 | ok |
| Ember (fire) | Hush Bat (critter) | 2.4 | 3.6 | 1 to 4 | 0 | 30 | 45 | 0.0 | 0 | ok |
| Ember (fire) | Greymaw (miniboss) | 86.2 | 143.6 | 60 to 90 | 60 | 1131 | 648 | 7.7 | 4 | ok |
| Ember (fire) | the Mothwife (miniboss) | 103.8 | 118.6 | 60 to 90 | 26 | 1400 | 582 | 2.8 | 0 | listed |
| Ember (fire) | the Sea Hag's Crab (miniboss) | 90.3 | 163.2 | 60 to 90 | 59 | 1230 | 591 | 6.8 | 2 | ok |
| Ember (fire) | the Drowned Captain (miniboss) | 90.5 | 93.5 | 60 to 90 | 82 | 1205 | 466 | 7.8 | 8 | ok |
| Ember (fire) | the Razorbeak Queen (miniboss) | 83.1 | 154.1 | 60 to 90 | 44 | 823 | 490 | 3.3 | 0 | ok |
| Ember (fire) | Mother Gloom (miniboss) | 103.4 | 110.4 | 60 to 90 | 49 | 1748 | 835 | 7.9 | 0 | listed |
| Ember (fire) | the Canopy Talon (miniboss) | 97.3 | 119.1 | 60 to 90 | 42 | 1705 | 696 | 6.5 | 0 | listed |
| Ember (fire) | the Veiled Stag (boss) | 225.8 | 228.6 | 180 to 300 | 81 | 1620 | 1031 | 11.8 | 11 | ok |
| Ember (fire) | Reef Eel (common) | 8.0 | 9.4 | 4 to 8 | 8 | 64 | 72 | 0.0 | 0 | ok |
| Ember (fire) | Jellyfloat (common) | 5.9 | 13.4 | 4 to 8 | 4 | 68 | 60 | 0.1 | 0 | ok |
| Ember (fire) | Reef Shark (elite) | 31.1 | 38.3 | 20 to 40 | 26 | 244 | 162 | 0.3 | 0 | ok |
| Ember (fire) | Coilback (elite) | 48.1 | 61.2 | 20 to 40 | 57 | 436 | 260 | 3.6 | 5 | listed |
| Ember (fire) | Sand Hopper (critter) | 2.3 | 2.6 | 1 to 4 | 0 | 25 | 45 | 0.0 | 0 | ok |
| Ember (fire) | Shore Otter (critter) | 5.3 | 9.2 | 1 to 4 | 1 | 68 | 79 | 0.3 | 0 | listed |
| Ember (fire) | Shellback Tortoise (common) | 8.2 | 8.8 | 4 to 8 | 3 | 78 | 54 | 0.0 | 0 | ok |
| Ember (fire) | Saltwisp (critter) | 3.0 | 3.6 | 1 to 4 | 1 | 26 | 45 | 0.0 | 0 | ok |
| Ember (fire) | Dune Jackal (common) | 7.5 | 8.3 | 4 to 8 | 1 | 60 | 45 | 0.0 | 0 | ok |
| Ember (fire) | Saltcrab (common) | 7.9 | 8.2 | 4 to 8 | 7 | 66 | 50 | 0.1 | 0 | ok |
| Ember (fire) | Brine Slug (common) | 7.9 | 15.9 | 4 to 8 | 2 | 93 | 65 | 0.1 | 0 | ok |
| Ember (fire) | Cliff Goat (common) | 7.8 | 8.2 | 4 to 8 | 4 | 53 | 45 | 0.0 | 0 | ok |
| Ember (fire) | Gull Raider (critter) | 2.4 | 2.8 | 1 to 4 | 1 | 25 | 45 | 0.0 | 0 | ok |
| Ember (fire) | Wreck Rat (critter) | 2.9 | 3.2 | 1 to 4 | 1 | 26 | 45 | 0.0 | 0 | ok |
| Ember (fire) | Kelp Lurker (common) | 8.2 | 12.1 | 4 to 8 | 7 | 86 | 62 | 0.1 | 0 | ok |
| Ember (fire) | Drowned Sailor (common) | 7.9 | 8.4 | 4 to 8 | 3 | 76 | 45 | 0.0 | 0 | ok |
| Ember (fire) | Storm Petrel (critter) | 2.3 | 2.6 | 1 to 4 | 0 | 26 | 45 | 0.0 | 0 | ok |
| Ember (fire) | Barnacle Brute (common) | 8.2 | 9.7 | 4 to 8 | 5 | 70 | 75 | 0.1 | 0 | ok |
| Ember (fire) | Razorbeak (common) | 6.7 | 10.2 | 4 to 8 | 3 | 39 | 58 | 0.1 | 0 | ok |
| Ember (fire) | Slagback (elite) | 37.8 | 41.7 | 20 to 40 | 40 | 379 | 178 | 1.0 | 3 | ok |
| Ember (fire) | Coral Crawler (common) | 7.1 | 9.0 | 4 to 8 | 3 | 65 | 57 | 0.0 | 0 | ok |
| Ember (fire) | Cave Shrieker (common) | 4.8 | 5.5 | 4 to 8 | 1 | 31 | 45 | 0.0 | 0 | ok |
| Ember (fire) | Kingclaw (miniboss) | 108.0 | 119.9 | 60 to 90 | 84 | 1284 | 708 | 10.4 | 12 | listed |
| Tide (water) | Meadow Hare (critter) | 3.0 | 3.3 | 1 to 4 | 0 | 49 | 40 | 0.0 | 0 | n/a |
| Tide (water) | Hedge Sparrow (critter) | 1.9 | 2.0 | 1 to 4 | 0 | 26 | 40 | 0.0 | 0 | n/a |
| Tide (water) | Moor Wisp (critter) | 2.5 | 3.4 | 1 to 4 | 1 | 26 | 43 | 0.0 | 0 | n/a |
| Tide (water) | Downs Ram (common) | 6.2 | 7.7 | 4 to 8 | 1 | 55 | 63 | 0.0 | 0 | n/a |
| Tide (water) | Grain Rat (critter) | 1.9 | 2.0 | 1 to 4 | 0 | 26 | 40 | 0.0 | 0 | n/a |
| Tide (water) | Fox (common) | 6.5 | 10.7 | 4 to 8 | 1 | 65 | 74 | 0.1 | 0 | n/a |
| Tide (water) | Strawman (common) | 5.8 | 8.2 | 4 to 8 | 1 | 65 | 64 | 0.1 | 0 | n/a |
| Tide (water) | Burrow Mole (common) | 6.5 | 11.6 | 4 to 8 | 1 | 104 | 62 | 0.1 | 0 | n/a |
| Tide (water) | Thistle Wasp (critter) | 2.3 | 2.5 | 1 to 4 | 0 | 29 | 40 | 0.0 | 0 | n/a |
| Tide (water) | Barrow Bones (common) | 5.4 | 6.8 | 4 to 8 | 1 | 68 | 46 | 0.0 | 0 | n/a |
| Tide (water) | Reed Crab (common) | 6.1 | 17.3 | 4 to 8 | 3 | 65 | 73 | 0.1 | 0 | n/a |
| Tide (water) | Marsh Leech (common) | 4.1 | 5.4 | 4 to 8 | 0 | 40 | 43 | 0.0 | 0 | n/a |
| Tide (water) | Rubblet (common) | 8.6 | 11.0 | 4 to 8 | 1 | 86 | 84 | 0.0 | 0 | n/a |
| Tide (water) | Crag Hawk (common) | 4.1 | 7.2 | 4 to 8 | 1 | 29 | 48 | 0.0 | 0 | n/a |
| Tide (water) | Moorhound (common) | 5.7 | 6.2 | 4 to 8 | 0 | 71 | 40 | 0.0 | 0 | n/a |
| Tide (water) | Thornling Scout (common) | 9.6 | 14.9 | 4 to 8 | 3 | 115 | 110 | 0.3 | 0 | listed |
| Tide (water) | Hollowhorn (miniboss) | 57.1 | 159.5 | 60 to 90 | 36 | 706 | 393 | 3.0 | 0 | n/a |
| Tide (water) | Mossling (common) | 5.4 | 5.8 | 4 to 8 | 1 | 68 | 40 | 0.0 | 0 | n/a |
| Tide (water) | Spitbloom (common) | 4.5 | 4.8 | 4 to 8 | 0 | 28 | 43 | 0.0 | 0 | n/a |
| Tide (water) | Bramble Boar (common) | 6.0 | 8.5 | 4 to 8 | 4 | 86 | 47 | 0.0 | 0 | n/a |
| Tide (water) | Thornling (common) | 9.4 | 13.3 | 4 to 8 | 4 | 141 | 72 | 0.1 | 0 | listed |
| Tide (water) | Fogcap (common) | 6.2 | 16.0 | 4 to 8 | 1 | 89 | 60 | 0.1 | 0 | ok |
| Tide (water) | Cinderback Boar (common) | 8.3 | 13.3 | 4 to 8 | 12 | 126 | 55 | 0.0 | 0 | ok |
| Tide (water) | Old Bramblehide (miniboss) | 77.8 | 132.3 | 60 to 90 | 38 | 876 | 495 | 4.8 | 0 | ok |
| Tide (water) | Moss Deer (common) | 6.6 | 7.0 | 4 to 8 | 2 | 74 | 54 | 0.0 | 0 | ok |
| Tide (water) | Nutcache Squirrel (critter) | 4.7 | 5.9 | 1 to 4 | 1 | 39 | 59 | 0.0 | 0 | ok |
| Tide (water) | Willow Wisp (critter) | 3.0 | 3.4 | 1 to 4 | 1 | 26 | 43 | 0.0 | 0 | ok |
| Tide (water) | Lantern Moth (critter) | 2.3 | 2.5 | 1 to 4 | 1 | 26 | 40 | 0.0 | 0 | ok |
| Tide (water) | Barkback Beetle (common) | 7.6 | 9.8 | 4 to 8 | 3 | 93 | 54 | 0.0 | 0 | ok |
| Tide (water) | Hollow Owl (common) | 6.1 | 8.2 | 4 to 8 | 2 | 35 | 45 | 0.0 | 0 | ok |
| Tide (water) | Root Weasel (common) | 8.1 | 12.1 | 4 to 8 | 6 | 56 | 76 | 0.1 | 0 | ok |
| Tide (water) | Mire Toad (common) | 8.0 | 9.8 | 4 to 8 | 1 | 74 | 57 | 0.0 | 0 | ok |
| Tide (water) | Pale Crayfish (common) | 8.1 | 14.3 | 4 to 8 | 4 | 100 | 69 | 0.1 | 0 | ok |
| Tide (water) | Stumpwalker (common) | 8.4 | 11.1 | 4 to 8 | 5 | 88 | 89 | 0.1 | 0 | ok |
| Tide (water) | Sporeling (critter) | 2.4 | 2.5 | 1 to 4 | 1 | 26 | 40 | 0.0 | 0 | ok |
| Tide (water) | Fog Wolf (common) | 7.3 | 7.8 | 4 to 8 | 4 | 81 | 44 | 0.0 | 0 | ok |
| Tide (water) | Briar Lynx (common) | 9.1 | 14.4 | 4 to 8 | 10 | 94 | 94 | 0.3 | 0 | listed |
| Tide (water) | Gloom Spider (common) | 7.2 | 7.9 | 4 to 8 | 1 | 73 | 43 | 0.0 | 0 | ok |
| Tide (water) | Sinkfly (critter) | 2.4 | 2.5 | 1 to 4 | 1 | 26 | 40 | 0.0 | 0 | ok |
| Tide (water) | Mireling (elite) | 34.3 | 38.5 | 20 to 40 | 26 | 330 | 192 | 0.6 | 0 | ok |
| Tide (water) | Driftgull (critter) | 2.3 | 2.5 | 1 to 4 | 0 | 25 | 40 | 0.0 | 0 | ok |
| Tide (water) | Rootling (common) | 7.7 | 12.6 | 4 to 8 | 3 | 104 | 69 | 0.1 | 0 | ok |
| Tide (water) | Hush Bat (critter) | 2.4 | 3.2 | 1 to 4 | 1 | 30 | 40 | 0.0 | 0 | ok |
| Tide (water) | Greymaw (miniboss) | 88.9 | 98.1 | 60 to 90 | 58 | 1089 | 630 | 7.0 | 1 | ok |
| Tide (water) | the Mothwife (miniboss) | 111.2 | 122.6 | 60 to 90 | 34 | 1465 | 522 | 1.9 | 0 | listed |
| Tide (water) | the Sea Hag's Crab (miniboss) | 87.5 | 98.6 | 60 to 90 | 59 | 1089 | 470 | 6.0 | 2 | ok |
| Tide (water) | the Drowned Captain (miniboss) | 93.0 | 107.6 | 60 to 90 | 85 | 1185 | 506 | 8.8 | 10 | listed |
| Tide (water) | the Razorbeak Queen (miniboss) | 101.3 | 232.6 | 60 to 90 | 37 | 1111 | 546 | 2.4 | 0 | listed |
| Tide (water) | Mother Gloom (miniboss) | 107.0 | 119.0 | 60 to 90 | 52 | 1840 | 689 | 6.3 | 0 | listed |
| Tide (water) | the Canopy Talon (miniboss) | 98.2 | 110.4 | 60 to 90 | 38 | 1661 | 608 | 4.1 | 0 | listed |
| Tide (water) | the Veiled Stag (boss) | 209.8 | 226.2 | 180 to 300 | 73 | 1567 | 967 | 10.0 | 8 | ok |
| Tide (water) | Reef Eel (common) | 8.9 | 26.2 | 4 to 8 | 8 | 71 | 315 | 0.1 | 0 | listed |
| Tide (water) | Jellyfloat (common) | 6.1 | 24.4 | 4 to 8 | 9 | 71 | 256 | 0.2 | 0 | ok |
| Tide (water) | Reef Shark (elite) | 27.3 | 32.1 | 20 to 40 | 3 | 144 | 827 | 0.1 | 0 | ok |
| Tide (water) | Coilback (elite) | 39.3 | 39.3 | 20 to 40 | 92 | 720 | 642 | 5.8 | 17 | ok |
| Tide (water) | Sand Hopper (critter) | 2.3 | 2.5 | 1 to 4 | 1 | 25 | 40 | 0.0 | 0 | ok |
| Tide (water) | Shore Otter (critter) | 5.8 | 8.9 | 1 to 4 | 2 | 54 | 68 | 0.1 | 0 | listed |
| Tide (water) | Shellback Tortoise (common) | 10.1 | 13.3 | 4 to 8 | 5 | 94 | 86 | 0.0 | 0 | listed |
| Tide (water) | Saltwisp (critter) | 3.4 | 3.5 | 1 to 4 | 1 | 26 | 43 | 0.0 | 0 | ok |
| Tide (water) | Dune Jackal (common) | 7.7 | 9.1 | 4 to 8 | 4 | 70 | 53 | 0.0 | 0 | ok |
| Tide (water) | Saltcrab (common) | 8.7 | 13.2 | 4 to 8 | 3 | 84 | 85 | 0.1 | 0 | ok |
| Tide (water) | Brine Slug (common) | 9.0 | 10.6 | 4 to 8 | 1 | 83 | 72 | 0.0 | 0 | listed |
| Tide (water) | Cliff Goat (common) | 8.3 | 9.4 | 4 to 8 | 7 | 63 | 61 | 0.0 | 0 | ok |
| Tide (water) | Gull Raider (critter) | 3.6 | 3.8 | 1 to 4 | 1 | 50 | 40 | 0.0 | 0 | ok |
| Tide (water) | Wreck Rat (critter) | 2.9 | 3.1 | 1 to 4 | 1 | 25 | 40 | 0.0 | 0 | ok |
| Tide (water) | Kelp Lurker (common) | 8.7 | 26.8 | 4 to 8 | 2 | 88 | 88 | 0.1 | 0 | ok |
| Tide (water) | Drowned Sailor (common) | 8.7 | 9.8 | 4 to 8 | 6 | 76 | 78 | 0.0 | 0 | ok |
| Tide (water) | Storm Petrel (critter) | 2.3 | 2.5 | 1 to 4 | 1 | 26 | 40 | 0.0 | 0 | ok |
| Tide (water) | Barnacle Brute (common) | 8.9 | 12.5 | 4 to 8 | 3 | 78 | 67 | 0.1 | 0 | listed |
| Tide (water) | Razorbeak (common) | 7.3 | 11.3 | 4 to 8 | 5 | 43 | 50 | 0.0 | 0 | ok |
| Tide (water) | Slagback (elite) | 39.9 | 43.6 | 20 to 40 | 63 | 324 | 222 | 2.3 | 7 | ok |
| Tide (water) | Coral Crawler (common) | 10.1 | 15.7 | 4 to 8 | 8 | 103 | 83 | 0.1 | 0 | listed |
| Tide (water) | Cave Shrieker (common) | 5.3 | 6.2 | 4 to 8 | 1 | 39 | 40 | 0.0 | 0 | ok |
| Tide (water) | Kingclaw (miniboss) | 156.7 | 169.6 | 60 to 90 | 83 | 1485 | 774 | 9.4 | 13 | listed |
| Stone (earth) | Meadow Hare (critter) | 0.9 | 1.3 | 1 to 4 | 0 | 3 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Hedge Sparrow (critter) | 0.9 | 1.3 | 1 to 4 | 0 | 3 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Moor Wisp (critter) | 1.3 | 1.3 | 1 to 4 | 0 | 0 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Downs Ram (common) | 5.6 | 6.1 | 4 to 8 | 0 | 43 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Grain Rat (critter) | 0.9 | 1.3 | 1 to 4 | 0 | 3 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Fox (common) | 2.3 | 3.2 | 4 to 8 | 0 | 4 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Strawman (common) | 4.0 | 4.3 | 4 to 8 | 0 | 28 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Burrow Mole (common) | 5.7 | 6.7 | 4 to 8 | 1 | 58 | 39 | 0.0 | 0 | n/a |
| Stone (earth) | Thistle Wasp (critter) | 0.9 | 1.3 | 1 to 4 | 0 | 4 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Barrow Bones (common) | 3.9 | 4.3 | 4 to 8 | 1 | 26 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Reed Crab (common) | 4.7 | 6.1 | 4 to 8 | 0 | 40 | 37 | 0.0 | 0 | n/a |
| Stone (earth) | Marsh Leech (common) | 2.8 | 2.8 | 4 to 8 | 0 | 1 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Rubblet (common) | 5.3 | 6.2 | 4 to 8 | 1 | 43 | 40 | 0.0 | 0 | n/a |
| Stone (earth) | Crag Hawk (common) | 2.3 | 2.3 | 4 to 8 | 0 | 0 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Moorhound (common) | 4.1 | 4.7 | 4 to 8 | 1 | 34 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Thornling Scout (common) | 4.1 | 7.1 | 4 to 8 | 3 | 38 | 37 | 0.0 | 0 | ok |
| Stone (earth) | Hollowhorn (miniboss) | 43.2 | 107.5 | 60 to 90 | 27 | 488 | 187 | 0.4 | 0 | n/a |
| Stone (earth) | Mossling (common) | 3.4 | 4.5 | 4 to 8 | 1 | 31 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Spitbloom (common) | 3.2 | 3.2 | 4 to 8 | 0 | 0 | 35 | 0.0 | 0 | n/a |
| Stone (earth) | Bramble Boar (common) | 5.0 | 9.6 | 4 to 8 | 2 | 75 | 46 | 0.1 | 0 | n/a |
| Stone (earth) | Thornling (common) | 7.8 | 9.3 | 4 to 8 | 3 | 95 | 49 | 0.0 | 0 | ok |
| Stone (earth) | Fogcap (common) | 4.6 | 4.7 | 4 to 8 | 1 | 28 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Cinderback Boar (common) | 7.3 | 15.1 | 4 to 8 | 8 | 108 | 56 | 0.1 | 0 | ok |
| Stone (earth) | Old Bramblehide (miniboss) | 82.2 | 123.3 | 60 to 90 | 53 | 891 | 295 | 3.9 | 6 | ok |
| Stone (earth) | Moss Deer (common) | 4.5 | 5.5 | 4 to 8 | 1 | 33 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Nutcache Squirrel (critter) | 1.3 | 1.7 | 1 to 4 | 0 | 3 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Willow Wisp (critter) | 1.3 | 1.3 | 1 to 4 | 0 | 0 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Lantern Moth (critter) | 1.3 | 1.7 | 1 to 4 | 0 | 3 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Barkback Beetle (common) | 7.5 | 8.6 | 4 to 8 | 3 | 79 | 44 | 0.0 | 0 | ok |
| Stone (earth) | Hollow Owl (common) | 3.8 | 3.8 | 4 to 8 | 0 | 0 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Root Weasel (common) | 3.2 | 3.7 | 4 to 8 | 0 | 3 | 35 | 0.0 | 0 | listed |
| Stone (earth) | Mire Toad (common) | 5.9 | 6.9 | 4 to 8 | 1 | 36 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Pale Crayfish (common) | 7.3 | 8.9 | 4 to 8 | 2 | 78 | 51 | 0.0 | 0 | ok |
| Stone (earth) | Stumpwalker (common) | 5.6 | 5.8 | 4 to 8 | 3 | 40 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Sporeling (critter) | 1.3 | 1.8 | 1 to 4 | 0 | 4 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Fog Wolf (common) | 5.2 | 6.0 | 4 to 8 | 2 | 38 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Briar Lynx (common) | 3.8 | 3.8 | 4 to 8 | 0 | 1 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Gloom Spider (common) | 5.6 | 6.4 | 4 to 8 | 2 | 40 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Sinkfly (critter) | 1.3 | 1.7 | 1 to 4 | 0 | 3 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Mireling (elite) | 29.6 | 32.5 | 20 to 40 | 19 | 288 | 94 | 0.1 | 0 | ok |
| Stone (earth) | Driftgull (critter) | 0.9 | 1.3 | 1 to 4 | 0 | 3 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Rootling (common) | 3.7 | 9.7 | 4 to 8 | 2 | 50 | 44 | 0.0 | 0 | ok |
| Stone (earth) | Hush Bat (critter) | 1.3 | 1.7 | 1 to 4 | 0 | 3 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Greymaw (miniboss) | 75.0 | 100.3 | 60 to 90 | 53 | 939 | 291 | 3.6 | 0 | ok |
| Stone (earth) | the Mothwife (miniboss) | 82.3 | 90.5 | 60 to 90 | 27 | 1069 | 272 | 1.1 | 0 | ok |
| Stone (earth) | the Sea Hag's Crab (miniboss) | 85.5 | 130.2 | 60 to 90 | 50 | 1141 | 286 | 3.2 | 1 | ok |
| Stone (earth) | the Drowned Captain (miniboss) | 88.1 | 92.2 | 60 to 90 | 79 | 1161 | 253 | 6.9 | 7 | ok |
| Stone (earth) | the Razorbeak Queen (miniboss) | 81.2 | 146.2 | 60 to 90 | 25 | 751 | 258 | 0.6 | 0 | ok |
| Stone (earth) | Mother Gloom (miniboss) | 90.6 | 96.1 | 60 to 90 | 40 | 1604 | 298 | 1.2 | 0 | ok |
| Stone (earth) | the Canopy Talon (miniboss) | 94.5 | 151.5 | 60 to 90 | 42 | 1646 | 323 | 2.2 | 0 | listed |
| Stone (earth) | the Veiled Stag (boss) | 198.6 | 239.1 | 180 to 300 | 68 | 1429 | 515 | 5.6 | 6 | ok |
| Stone (earth) | Reef Eel (common) | 7.1 | 7.6 | 4 to 8 | 6 | 51 | 42 | 0.0 | 0 | ok |
| Stone (earth) | Jellyfloat (common) | 5.5 | 6.9 | 4 to 8 | 3 | 48 | 37 | 0.0 | 0 | ok |
| Stone (earth) | Reef Shark (elite) | 24.0 | 25.3 | 20 to 40 | 15 | 175 | 72 | 0.2 | 0 | ok |
| Stone (earth) | Coilback (elite) | 39.5 | 41.6 | 20 to 40 | 39 | 348 | 105 | 1.4 | 2 | ok |
| Stone (earth) | Sand Hopper (critter) | 1.3 | 1.7 | 1 to 4 | 0 | 3 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Shore Otter (critter) | 1.8 | 2.8 | 1 to 4 | 0 | 4 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Shellback Tortoise (common) | 7.2 | 7.8 | 4 to 8 | 1 | 55 | 53 | 0.0 | 0 | ok |
| Stone (earth) | Saltwisp (critter) | 1.8 | 1.8 | 1 to 4 | 0 | 0 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Dune Jackal (common) | 6.4 | 7.5 | 4 to 8 | 3 | 36 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Saltcrab (common) | 7.0 | 7.6 | 4 to 8 | 1 | 56 | 37 | 0.0 | 0 | ok |
| Stone (earth) | Brine Slug (common) | 6.7 | 7.2 | 4 to 8 | 3 | 53 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Cliff Goat (common) | 6.9 | 7.9 | 4 to 8 | 1 | 33 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Gull Raider (critter) | 1.8 | 2.3 | 1 to 4 | 0 | 4 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Wreck Rat (critter) | 1.8 | 2.2 | 1 to 4 | 0 | 3 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Kelp Lurker (common) | 7.2 | 9.9 | 4 to 8 | 3 | 61 | 37 | 0.0 | 0 | ok |
| Stone (earth) | Drowned Sailor (common) | 7.0 | 7.3 | 4 to 8 | 3 | 53 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Storm Petrel (critter) | 1.3 | 1.8 | 1 to 4 | 0 | 4 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Barnacle Brute (common) | 7.7 | 8.3 | 4 to 8 | 8 | 41 | 47 | 0.0 | 0 | ok |
| Stone (earth) | Razorbeak (common) | 6.2 | 6.3 | 4 to 8 | 2 | 26 | 35 | 0.0 | 0 | ok |
| Stone (earth) | Slagback (elite) | 35.7 | 41.2 | 20 to 40 | 44 | 363 | 138 | 1.5 | 2 | ok |
| Stone (earth) | Coral Crawler (common) | 6.8 | 8.5 | 4 to 8 | 3 | 53 | 40 | 0.0 | 0 | ok |
| Stone (earth) | Cave Shrieker (common) | 3.2 | 4.3 | 4 to 8 | 0 | 4 | 35 | 0.0 | 0 | listed |
| Stone (earth) | Kingclaw (miniboss) | 83.8 | 87.2 | 60 to 90 | 78 | 1202 | 291 | 5.4 | 7 | ok |

## Packs: prepared (tier 2 builds, rank 15)

A pack is as many as the creature's spawner keeps standing together.

| Build | Pack | TTK median s | Damage taken | Food | Fell |
| --- | --- | --- | --- | --- | --- |
| Blades (sword) | Thornling x4 | 43.4 | 65 | 1.0 | 30% |
| Blades (sword) | Fogcap x3 | 16.6 | 59 | 1.3 | 5% |
| Blades (sword) | Cinderback Boar x2 | 13.7 | 40 | 0.7 | 0% |
| Blades (sword) | Lantern Moth x2 | 3.7 | 1 | 0.0 | 0% |
| Polearms (spear) | Thornling x4 | 11.6 | 14 | 0.1 | 0% |
| Polearms (spear) | Fogcap x3 | 14.5 | 20 | 0.0 | 0% |
| Polearms (spear) | Cinderback Boar x2 | 10.9 | 24 | 0.3 | 0% |
| Polearms (spear) | Lantern Moth x2 | 2.4 | 1 | 0.0 | 0% |
| Heavy Arms (maul) | Thornling x4 | 46.7 | 95 | 3.5 | 85% |
| Heavy Arms (maul) | Fogcap x3 | 22.5 | 69 | 4.3 | 20% |
| Heavy Arms (maul) | Cinderback Boar x2 | 15.3 | 61 | 2.5 | 15% |
| Heavy Arms (maul) | Lantern Moth x2 | 5.1 | 2 | 0.0 | 0% |
| Archery (bow) | Thornling x4 | 24.3 | 67 | 1.1 | 30% |
| Archery (bow) | Fogcap x3 | 26.7 | 44 | 0.4 | 0% |
| Archery (bow) | Cinderback Boar x2 | 10.0 | 16 | 0.2 | 0% |
| Archery (bow) | Lantern Moth x2 | 3.0 | 4 | 0.0 | 0% |
| Unarmed (cloth wraps) | Thornling x4 | 44.1 | 73 | 2.4 | 35% |
| Unarmed (cloth wraps) | Fogcap x3 | 15.4 | 36 | 0.1 | 0% |
| Unarmed (cloth wraps) | Cinderback Boar x2 | 13.1 | 53 | 1.6 | 10% |
| Unarmed (cloth wraps) | Lantern Moth x2 | 3.4 | 3 | 0.0 | 0% |
| Ember (fire) | Thornling x4 | 40.8 | 53 | 3.9 | 20% |
| Ember (fire) | Fogcap x3 | 22.0 | 45 | 2.0 | 0% |
| Ember (fire) | Cinderback Boar x2 | 16.4 | 65 | 2.4 | 25% |
| Ember (fire) | Lantern Moth x2 | 4.1 | 2 | 0.0 | 0% |
| Tide (water) | Thornling x4 | 52.1 | 72 | 5.2 | 40% |
| Tide (water) | Fogcap x3 | 29.7 | 58 | 3.0 | 5% |
| Tide (water) | Cinderback Boar x2 | 18.6 | 56 | 2.3 | 10% |
| Tide (water) | Lantern Moth x2 | 5.5 | 5 | 0.0 | 0% |
| Stone (earth) | Thornling x4 | 56.2 | 81 | 2.6 | 65% |
| Stone (earth) | Fogcap x3 | 17.8 | 61 | 2.4 | 15% |
| Stone (earth) | Cinderback Boar x2 | 18.0 | 50 | 2.6 | 0% |
| Stone (earth) | Lantern Moth x2 | 4.1 | 1 | 0.0 | 0% |

## Packs: unprepared (tier 1 builds, rank 0)

The first map does not make a character ready by itself. These are what the outside does to one who walks out without the rank and the gear.

| Build | Pack | TTK median s | Damage taken | Food | Fell |
| --- | --- | --- | --- | --- | --- |
| Blades (sword) | Thornling x4 | 74.9 | 82 | 2.4 | 70% |
| Blades (sword) | Fogcap x3 | 24.4 | 89 | 3.8 | 70% |
| Blades (sword) | Cinderback Boar x2 | 20.7 | 66 | 3.1 | 40% |
| Blades (sword) | Lantern Moth x2 | 4.4 | 1 | 0.0 | 0% |
| Polearms (spear) | Thornling x4 | 19.4 | 22 | 0.7 | 10% |
| Polearms (spear) | Fogcap x3 | 20.4 | 44 | 1.9 | 5% |
| Polearms (spear) | Cinderback Boar x2 | 16.7 | 43 | 1.4 | 15% |
| Polearms (spear) | Lantern Moth x2 | 3.3 | 1 | 0.0 | 0% |
| Heavy Arms (maul) | Thornling x4 | 51.3 | 97 | 4.0 | 95% |
| Heavy Arms (maul) | Fogcap x3 | 28.8 | 97 | 4.6 | 90% |
| Heavy Arms (maul) | Cinderback Boar x2 | 18.5 | 85 | 2.7 | 60% |
| Heavy Arms (maul) | Lantern Moth x2 | 5.0 | 2 | 0.0 | 0% |
| Archery (bow) | Thornling x4 | 40.1 | 84 | 2.0 | 75% |
| Archery (bow) | Fogcap x3 | 48.1 | 56 | 1.6 | 30% |
| Archery (bow) | Cinderback Boar x2 | 14.9 | 71 | 2.7 | 45% |
| Archery (bow) | Lantern Moth x2 | 5.1 | 15 | 0.0 | 0% |
| Unarmed (cloth wraps) | Thornling x4 | never | 100 | 2.5 | 100% |
| Unarmed (cloth wraps) | Fogcap x3 | 29.7 | 88 | 3.9 | 65% |
| Unarmed (cloth wraps) | Cinderback Boar x2 | 25.0 | 85 | 1.5 | 75% |
| Unarmed (cloth wraps) | Lantern Moth x2 | 5.4 | 6 | 0.0 | 0% |
| Ember (fire) | Thornling x4 | 71.9 | 77 | 3.5 | 60% |
| Ember (fire) | Fogcap x3 | 25.2 | 89 | 4.5 | 70% |
| Ember (fire) | Cinderback Boar x2 | 21.4 | 68 | 3.5 | 35% |
| Ember (fire) | Lantern Moth x2 | 5.0 | 8 | 0.0 | 0% |
| Tide (water) | Thornling x4 | 74.6 | 84 | 2.5 | 70% |
| Tide (water) | Fogcap x3 | 25.5 | 90 | 4.5 | 75% |
| Tide (water) | Cinderback Boar x2 | 26.1 | 96 | 3.5 | 90% |
| Tide (water) | Lantern Moth x2 | 5.7 | 4 | 0.0 | 0% |
| Stone (earth) | Thornling x4 | 83.9 | 96 | 3.3 | 90% |
| Stone (earth) | Fogcap x3 | 23.2 | 84 | 4.5 | 55% |
| Stone (earth) | Cinderback Boar x2 | 22.2 | 67 | 3.9 | 35% |
| Stone (earth) | Lantern Moth x2 | 5.1 | 2 | 0.0 | 0% |

## Listed deviations

- `stone|creature.fox`: Stone Fist is a point-blank burst on a fixed cadence, so a creature this small dies to the same number of casts whatever its Health within a few points (3.2 s, just under the band). A gap between builds, accepted (owner decision, see the report notes).
- `stone|creature.marsh_leech`: Stone Fist is a point-blank burst on a fixed cadence, so a creature this small dies to the same number of casts whatever its Health within a few points (3.2 s, just under the band). A gap between builds, accepted (owner decision, see the report notes).
- `stone|creature.crag_hawk`: Stone Fist is a point-blank burst on a fixed cadence, so a creature this small dies to the same number of casts whatever its Health within a few points (3.2 s, just under the band). A gap between builds, accepted (owner decision, see the report notes).
- `archery|creature.hollowhorn`: A bow stands off a field boss whose melee reach is short, so its damage is not interrupted (about 50 s against a 60 to 90 s band). Fighting from a distance is what the family is for.
- `heavy|creature.hollowhorn`: The maul is the fastest melee family against Hollowhorn (about 55 s). A gap between builds, which is accepted (owner decision, see the report notes).
- `archery|creature.old_bramblehide`: A bow stands off a boss whose reach is short, so its damage is not interrupted. Fighting from a distance is what the family is for.
- `unarmed|creature.old_bramblehide`: Wraps give breath back on every hit, so an Unarmed fight is either a clean run (about 50 s) or a long one (over 100 s). The median sits under the band and the spread over it.
- `archery|creature.burrow_mole`: A Burrow Mole dives between strikes and an arrow cannot reach a diving target, so a bow spends most of the fight waiting for it to surface. Melee and spells punish the surface window.
- `ember|creature.thornling_scout`: Less knockback (knockPct 45) lets the Scout reach the caster, and Flame Ring buys little room: median 11.2 s at tier 2 against a 4 to 8 s band (Ember Bolt alone is 7.0 s). A tier 2 creature met early on purpose. Retune casters with Whisperwood.
- `ember|creature.thornling`: Less knockback (knockPct 45) lets it reach the caster: median 9.3 s at tier 2 against a 4 to 8 s band. Whisperwood has no map yet. Retune casters with it.
- `ember|creature.cinderback_boar`: Less knockback (knockPct 45) lets it reach the caster: median 9.9 s at tier 2 against a 4 to 8 s band. Whisperwood has no map yet. Retune casters with it.
- `tide|creature.thornling_scout`: Less knockback (knockPct 45), and Splash is a short arc, so the caster stands where the Scout can reach: median 9.6 s at tier 2 against a 4 to 8 s band. A tier 2 creature met early on purpose. Retune casters with Whisperwood.
- `tide|creature.thornling`: Less knockback (knockPct 45) lets it reach the caster: median 9.4 s at tier 2 against a 4 to 8 s band. Whisperwood has no map yet. Retune casters with it.
- `tide|creature.downs_ram`: Less knockback (knockPct 45) lets the Ram reach the caster between Splashes: median 8.8 s against a 4 to 8 s band, 0.05 s past the tolerance.
- `unarmed|creature.fox`: Less knockback (knockPct 45): a Fox is skittish and wraps reach only a step, so the fight turns into a chase. Median 9.2 s against a 4 to 8 s band (6.3 s at full knockback).
- `stone|creature.root_weasel`: Stone Fist is a point-blank burst on a fixed cadence, so a creature this small dies to the same number of casts whatever its Health within a few points (3.2 s, just under the band). A gap between builds, accepted (owner decision, see the report notes).
- `archery|creature.rootling`: A Rootling burrows between strikes, as a Burrow Mole does, and an arrow cannot reach it underground, so a bow spends much of the fight waiting for it to surface. Melee and spells punish the surface window.
- `archery|creature.greymaw`: A bow stands off a field boss whose reach is short, so its damage is not interrupted (about 45 s against a 60 to 90 s band), as with Hollowhorn. Fighting from a distance is what the family is for.
- `ember|creature.briar_lynx`: Less knockback (knockPct 45) lets the Lynx reach the caster: median about 11 s at step c against a 4 to 8 s band. The same case as the Thornling. Retune casters (owner decision, still open).
- `tide|creature.briar_lynx`: Less knockback (knockPct 45) lets the Lynx reach the caster: median about 9 s at step c against a 4 to 8 s band. The same case as the Thornling. Retune casters (owner decision, still open).
- `ember|creature.mothwife`: Less knockback (knockPct 45) lets the Mothwife reach the caster: median about 104 s against a 60 to 90 s band. The same case as the Thornling. Retune casters (owner decision, still open).
- `tide|creature.mothwife`: Less knockback (knockPct 45) lets the Mothwife reach the caster: median about 111 s against a 60 to 90 s band. The same case as the Thornling. Retune casters (owner decision, still open).
- `ember|creature.mother_gloom`: Less knockback (knockPct 45) lets Mother Gloom reach the caster: median about 103 s against a 60 to 90 s band. The same case as the Thornling. Retune casters (owner decision, still open).
- `tide|creature.mother_gloom`: Less knockback (knockPct 45) lets Mother Gloom reach the caster: median about 107 s against a 60 to 90 s band. The same case as the Thornling. Retune casters (owner decision, still open).
- `ember|creature.canopy_talon`: Less knockback (knockPct 45) lets the Talon reach the caster: median about 97 s against a 60 to 90 s band. The same case as the Thornling. Retune casters (owner decision, still open).
- `tide|creature.canopy_talon`: Less knockback (knockPct 45) lets the Talon reach the caster: median about 98 s against a 60 to 90 s band. The same case as the Thornling. Retune casters (owner decision, still open).
- `archery|creature.mother_gloom`: A bow kites a chaser whose reach is short, so its damage is not interrupted (about 42 s against a 60 to 90 s band), as with Greymaw. Fighting from a distance is what the family is for.
- `archery|creature.canopy_talon`: A bow shoots the Talon on every dive and is never under it (about 45 s against a 60 to 90 s band), as with Greymaw. Fighting from a distance is what the family is for.
- `polearms|creature.mother_gloom`: The spear outreaches a chaser this low to the ground: about 58 s, a second under the band. Raising her Health to lift it pushes the maul and Stone over. A gap between builds, accepted as the others are.
- `stone|creature.canopy_talon`: Stone Fist is point-blank and the Talon spends its dives out of reach, so the median sits just over the band (about 94 s) and the spread is wide. A gap between builds, accepted as the others are.
- `heavy|creature.canopy_talon`: The maul swings late at a diving flyer: about 91 s, a quarter second past the give on a 60 to 90 s band. Lowering the Talon's Health to bring it in drops the spear under. A gap between builds, accepted as the others are.
- `unarmed|creature.veiled_stag`: Wraps give breath back on every hit, so an Unarmed fight runs short: about 171 s against a 180 to 300 s band, as with Old Bramblehide.
- `polearms|creature.veiled_stag`: Open: at par the spear build loses the Veiled Stag in most seeds. The fight runs past three minutes on six bread, and the charge outranges the poke. Raised as a design query in POW-M8-03B. The stag can also be calmed without a fight.
- `tide|creature.reef_eel`: Less knockback (knockPct 45) lets it reach the caster: median 8 to 12 s against a 4 to 8 s band at step b or c. The same case as the Thornling. Retune casters (open, see above).
- `tide|creature.shore_otter`: Less knockback (knockPct 45) lets it reach the caster: median 8 to 12 s against a 4 to 8 s band at step b or c. The same case as the Thornling. Retune casters (open, see above).
- `tide|creature.shellback_tortoise`: Less knockback (knockPct 45) lets it reach the caster: median 8 to 12 s against a 4 to 8 s band at step b or c. The same case as the Thornling. Retune casters (open, see above).
- `tide|creature.brine_slug`: Less knockback (knockPct 45) lets it reach the caster: median 8 to 12 s against a 4 to 8 s band at step b or c. The same case as the Thornling. Retune casters (open, see above).
- `tide|creature.barnacle_brute`: Less knockback (knockPct 45) lets it reach the caster: median 8 to 12 s against a 4 to 8 s band at step b or c. The same case as the Thornling. Retune casters (open, see above).
- `tide|creature.coral_crawler`: Less knockback (knockPct 45) lets it reach the caster: median 8 to 12 s against a 4 to 8 s band at step b or c. The same case as the Thornling. Retune casters (open, see above).
- `tide|creature.kingclaw`: Splash cannot reach a crab that digs in and erupts, and less knockback lets it close on the caster: about 165 s against a 60 to 90 s band. The same case as the Mothwife. Retune casters (open).
- `ember|creature.kingclaw`: Less knockback lets Kingclaw reach the caster and its burrowing phase is out of reach of a bolt: about 104 s against a 60 to 90 s band. The same case as the Mothwife.
- `polearms|creature.kingclaw`: The spear outreaches the claws: about 55 s, just under the band, as with Mother Gloom. Raising its Health to lift it pushes the other builds over.
- `archery|creature.sea_hags_crab`: A bow stands off a chaser with a short reach, and the crab walks slowly on dry sand: about 42 s against a 60 to 90 s band, as with Greymaw. Fighting from a distance is what the family is for.
- `archery|creature.drowned_captain`: A bow stands off a swordsman whose deck slides him about: about 40 s against a 60 to 90 s band, as with Greymaw. Fighting from a distance is what the family is for.
- `tide|creature.drowned_captain`: Splash is a short arc and the captain closes on the caster between tips: about 93 s against a 60 to 90 s band, 3 s past the give. The same case as the Thornling. Retune casters (open).
- `polearms|creature.razorbeak_queen`: The spear outreaches a diver and strikes at the top of every stoop: about 58 s, just under a 60 to 90 s band. Raising her Health to lift it pushes Tide and the maul over.
- `archery|creature.razorbeak_queen`: A bow shoots a flyer on every dive and is never under it: about 59 s, just under the band, as with the Canopy Talon.
- `tide|creature.razorbeak_queen`: Splash is a short arc and a diver is out of reach between stoops, and less knockback lets her close: about 101 s against a 60 to 90 s band. Retune casters (open).
- `ember|creature.coilback`: Less knockback lets the Coilback reach the caster: about 53 s against a 20 to 40 s band. The same case as the Thornling.
- `heavy|creature.coilback`: The maul swings late at a fast serpent: about 43 s against a 20 to 40 s band.
- `polearms|creature.reef_shark`: The spear outreaches a circling skirmisher that closes to bite: about 17.6 s against a 20 to 40 s band.
- `archery|creature.reef_shark`: A bow shoots a skirmisher on every pass: about 15 s against a 20 to 40 s band, as with Greymaw.
- `archery|creature.coral_crawler`: A Coral Crawler burrows between strikes, as a Burrow Mole does, and an arrow cannot reach it underground: about 12 s against a 4 to 8 s band.
- `ember|creature.shore_otter`: Less knockback (knockPct 45) lets a curious skirmisher reach the caster: about 4.8 s against a 1 to 4 s critter band.
- `stone|creature.cave_shrieker`: Stone Fist is point-blank on a fixed cadence, so a creature this small dies to the same number of casts: about 3.2 s, just under the band.

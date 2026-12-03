# Fight simulator report

Made by `npm run fight-sim` (POW-M3-12). Do not edit by hand. Headless fights on the real sim: 20 seeds per cell, 8640 fights. The avatar stands at the start of a fight with the creatures a tile or so away. The policy is the same for every build: lock the nearest, close in, swing, cast the best affordable spell, eat when hurt, and dodge a blow as its telegraph runs out (`tools/fight-sim/harness.ts`). The seed varies the starting distance and the first swing, so each cell is a spread.

- Par ranks (`balance/skills.ts`): tier 1 is 0, tier 2 is 15. Each build wears the best gear of its tier the content has. Mages carry Focus potions and everyone carries bread; both count under Food. Every family has a tier 2 weapon.
- Targets (design/04): common 4 to 8 s, elite 20 to 40 s, miniboss 60 to 90 s, regional boss 180 to 300 s, with 0.75 s of give on either side for a median of a spread. Targets are checked at par: a build of the creature's own tier against one creature. The cave miniboss is the gate out of the first map, so it is met by a tier 2 build (rank 15, tier 2 gear).
- **Outside the first map.** The 4 tier 2 creatures belong to Whisperwood (`content/world/regions.ts`), which has no map yet. They are tuned for rank 15 and tier 2 gear, and they are not kind to anyone else: see the packs below.
- **Gaps between builds are accepted** (owner decision). A family that loses a pack fight that another wins is not a defect: each build is meant to help somewhere in its progression, and these tables show where it does not yet. The thresholds bound the average, not each family.
- Damage taken is Health lost. Stamina and Focus are whole points spent. Fell is the share of fights where the avatar went down before the creatures did.

**At par:** 177 of 192 cells are inside their target band. 15 are outside: 15 listed with a reason, 0 unlisted. A prepared character fell in 0 of 3520 fights against one common creature. Against a pack, prepared builds fell in 17% of fights and unprepared ones (tier 1 gear, rank 0) in 58%. 453 of 8640 fights over all ended in a fall.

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
| Heavy Arms (maul) | Cinderback Boar (common) | 8.6 | 12.1 | 4 to 8 | 13 | 111 | 0 | 0.1 | 0 | n/a |
| Heavy Arms (maul) | Old Bramblehide (miniboss) | 86.5 | 170.7 | 60 to 90 | 90 | 863 | 0 | 6.0 | 14 | n/a |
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
| Ember (fire) | Cinderback Boar (common) | 8.1 | 10.8 | 4 to 8 | 16 | 103 | 48 | 0.1 | 0 | n/a |
| Ember (fire) | Old Bramblehide (miniboss) | 81.0 | 162.1 | 60 to 90 | 51 | 804 | 297 | 3.5 | 5 | n/a |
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
| Tide (water) | Cinderback Boar (common) | 10.1 | 11.9 | 4 to 8 | 27 | 111 | 42 | 0.3 | 0 | n/a |
| Tide (water) | Old Bramblehide (miniboss) | 122.3 | 214.2 | 60 to 90 | 66 | 1291 | 462 | 5.3 | 8 | n/a |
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
| Stone (earth) | Cinderback Boar (common) | 8.2 | 16.1 | 4 to 8 | 11 | 118 | 58 | 0.3 | 0 | n/a |
| Stone (earth) | Old Bramblehide (miniboss) | 92.5 | 149.4 | 60 to 90 | 43 | 699 | 246 | 2.9 | 4 | n/a |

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
| Blades (sword) | Cinderback Boar (common) | 6.6 | 8.6 | 4 to 8 | 13 | 93 | 0 | 0.0 | 0 | ok |
| Blades (sword) | Old Bramblehide (miniboss) | 59.8 | 127.8 | 60 to 90 | 54 | 766 | 0 | 1.9 | 1 | ok |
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
| Heavy Arms (maul) | Cinderback Boar (common) | 7.7 | 10.1 | 4 to 8 | 6 | 93 | 0 | 0.0 | 0 | ok |
| Heavy Arms (maul) | Old Bramblehide (miniboss) | 81.3 | 138.2 | 60 to 90 | 65 | 946 | 0 | 4.0 | 5 | ok |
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
| Archery (bow) | Cinderback Boar (common) | 4.6 | 6.3 | 4 to 8 | 3 | 59 | 0 | 0.0 | 0 | ok |
| Archery (bow) | Old Bramblehide (miniboss) | 39.5 | 43.9 | 60 to 90 | 15 | 318 | 0 | 0.0 | 0 | listed |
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
| Unarmed (cloth wraps) | Cinderback Boar (common) | 6.7 | 9.9 | 4 to 8 | 7 | 113 | 0 | 0.0 | 0 | ok |
| Unarmed (cloth wraps) | Old Bramblehide (miniboss) | 57.7 | 92.3 | 60 to 90 | 39 | 633 | 0 | 0.5 | 0 | listed |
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
| Ember (fire) | Cinderback Boar (common) | 9.9 | 13.1 | 4 to 8 | 8 | 146 | 96 | 0.3 | 0 | listed |
| Ember (fire) | Old Bramblehide (miniboss) | 82.9 | 130.8 | 60 to 90 | 57 | 1131 | 621 | 6.7 | 5 | ok |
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
| Tide (water) | Cinderback Boar (common) | 8.3 | 13.3 | 4 to 8 | 11 | 126 | 55 | 0.0 | 0 | ok |
| Tide (water) | Old Bramblehide (miniboss) | 77.8 | 132.3 | 60 to 90 | 38 | 876 | 495 | 4.8 | 0 | ok |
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
| Stone (earth) | Cinderback Boar (common) | 6.9 | 15.1 | 4 to 8 | 8 | 108 | 56 | 0.1 | 0 | ok |
| Stone (earth) | Old Bramblehide (miniboss) | 82.2 | 123.3 | 60 to 90 | 53 | 891 | 295 | 3.9 | 6 | ok |

## Packs: prepared (tier 2 builds, rank 15)

A pack is as many as the creature's spawner keeps standing together.

| Build | Pack | TTK median s | Damage taken | Food | Fell |
| --- | --- | --- | --- | --- | --- |
| Blades (sword) | Thornling x4 | 43.4 | 65 | 1.0 | 30% |
| Blades (sword) | Fogcap x3 | 16.6 | 59 | 1.3 | 5% |
| Blades (sword) | Cinderback Boar x2 | 13.7 | 40 | 0.5 | 0% |
| Polearms (spear) | Thornling x4 | 11.6 | 14 | 0.1 | 0% |
| Polearms (spear) | Fogcap x3 | 14.5 | 20 | 0.0 | 0% |
| Polearms (spear) | Cinderback Boar x2 | 10.9 | 24 | 0.1 | 0% |
| Heavy Arms (maul) | Thornling x4 | 46.7 | 95 | 3.5 | 85% |
| Heavy Arms (maul) | Fogcap x3 | 22.5 | 69 | 4.3 | 20% |
| Heavy Arms (maul) | Cinderback Boar x2 | 15.3 | 59 | 2.5 | 15% |
| Archery (bow) | Thornling x4 | 24.3 | 67 | 1.1 | 30% |
| Archery (bow) | Fogcap x3 | 26.7 | 44 | 0.4 | 0% |
| Archery (bow) | Cinderback Boar x2 | 10.2 | 13 | 0.2 | 0% |
| Unarmed (cloth wraps) | Thornling x4 | 44.1 | 73 | 2.4 | 35% |
| Unarmed (cloth wraps) | Fogcap x3 | 15.4 | 36 | 0.1 | 0% |
| Unarmed (cloth wraps) | Cinderback Boar x2 | 12.9 | 50 | 1.6 | 5% |
| Ember (fire) | Thornling x4 | 40.8 | 53 | 3.9 | 20% |
| Ember (fire) | Fogcap x3 | 22.0 | 45 | 2.0 | 0% |
| Ember (fire) | Cinderback Boar x2 | 16.4 | 63 | 2.1 | 25% |
| Tide (water) | Thornling x4 | 52.1 | 72 | 5.2 | 40% |
| Tide (water) | Fogcap x3 | 29.7 | 58 | 3.0 | 5% |
| Tide (water) | Cinderback Boar x2 | 18.6 | 52 | 2.1 | 10% |
| Stone (earth) | Thornling x4 | 56.2 | 81 | 2.6 | 65% |
| Stone (earth) | Fogcap x3 | 17.8 | 61 | 2.4 | 15% |
| Stone (earth) | Cinderback Boar x2 | 18.0 | 49 | 2.4 | 0% |

## Packs: unprepared (tier 1 builds, rank 0)

The first map does not make a character ready by itself. These are what the outside does to one who walks out without the rank and the gear.

| Build | Pack | TTK median s | Damage taken | Food | Fell |
| --- | --- | --- | --- | --- | --- |
| Blades (sword) | Thornling x4 | 74.9 | 82 | 2.4 | 70% |
| Blades (sword) | Fogcap x3 | 24.4 | 89 | 3.8 | 70% |
| Blades (sword) | Cinderback Boar x2 | 20.7 | 64 | 3.5 | 30% |
| Polearms (spear) | Thornling x4 | 19.4 | 22 | 0.7 | 10% |
| Polearms (spear) | Fogcap x3 | 20.4 | 44 | 1.9 | 5% |
| Polearms (spear) | Cinderback Boar x2 | 16.7 | 43 | 1.4 | 15% |
| Heavy Arms (maul) | Thornling x4 | 51.3 | 97 | 4.0 | 95% |
| Heavy Arms (maul) | Fogcap x3 | 28.8 | 97 | 4.6 | 90% |
| Heavy Arms (maul) | Cinderback Boar x2 | 18.4 | 81 | 3.0 | 55% |
| Archery (bow) | Thornling x4 | 40.1 | 84 | 2.0 | 75% |
| Archery (bow) | Fogcap x3 | 48.1 | 56 | 1.6 | 30% |
| Archery (bow) | Cinderback Boar x2 | 14.9 | 70 | 3.0 | 45% |
| Unarmed (cloth wraps) | Thornling x4 | never | 100 | 2.5 | 100% |
| Unarmed (cloth wraps) | Fogcap x3 | 29.7 | 88 | 3.9 | 65% |
| Unarmed (cloth wraps) | Cinderback Boar x2 | 25.0 | 81 | 1.7 | 70% |
| Ember (fire) | Thornling x4 | 71.9 | 77 | 3.5 | 60% |
| Ember (fire) | Fogcap x3 | 25.2 | 89 | 4.5 | 70% |
| Ember (fire) | Cinderback Boar x2 | 21.4 | 67 | 3.5 | 35% |
| Tide (water) | Thornling x4 | 74.6 | 84 | 2.5 | 70% |
| Tide (water) | Fogcap x3 | 25.5 | 90 | 4.5 | 75% |
| Tide (water) | Cinderback Boar x2 | 24.9 | 93 | 4.2 | 85% |
| Stone (earth) | Thornling x4 | 83.9 | 96 | 3.3 | 90% |
| Stone (earth) | Fogcap x3 | 23.2 | 84 | 4.5 | 55% |
| Stone (earth) | Cinderback Boar x2 | 22.2 | 65 | 3.9 | 35% |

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

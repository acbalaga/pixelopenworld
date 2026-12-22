# Rootway fight simulator report

Made by `npm run fight-sim:rootway` (POW-M4-21). Do not edit by hand. 40 runs per row on the real sim. Each run is the cave's two hard fights back to back: the snare chamber (R5: three Root Grubs, then a Bramble Boar) and, after a rest at the R7 rest spot, Old Bramblehide in the den (R8). Health and bread carry over between fights; the policy is the one of `npm run fight-sim`.

- **Bare kit** (wooden dagger, ragged clothes, one bread, Blades 0). Design: lost, under 20% won.
- **Target loadout** (any weapon at rank 8, crafted tier 1 leather armor, three dishes). Design: 65 to 80% won, taken over all eight builds.

**Bare kit:** 13% won (5 of 40).
**Target loadout:** 79% won over all builds (252 of 320).

| Character | Won | Win % | Fell in R5 | Fell in R8 | Median clear s |
| --- | --- | --- | --- | --- | --- |
| Bare kit (wooden dagger, rags, one bread) | 5 of 40 | 13% | 5 | 30 | 176.3 |
| Blades (sword), rank 8, leather, three dishes | 30 of 40 | 75% | 0 | 10 | 103.8 |
| Polearms (spear), rank 8, leather, three dishes | 34 of 40 | 85% | 0 | 6 | 89.5 |
| Heavy Arms (maul), rank 8, leather, three dishes | 24 of 40 | 60% | 0 | 16 | 108.3 |
| Archery (bow), rank 8, leather, three dishes | 37 of 40 | 93% | 0 | 3 | 90.4 |
| Unarmed (cloth wraps), rank 8, leather, three dishes | 24 of 40 | 60% | 0 | 16 | 109.9 |
| Ember (fire), rank 8, leather, three dishes | 35 of 40 | 88% | 0 | 5 | 98.1 |
| Tide (water), rank 8, leather, three dishes | 34 of 40 | 85% | 0 | 6 | 102.9 |
| Stone (earth), rank 8, leather, three dishes | 34 of 40 | 85% | 0 | 6 | 100.3 |

## Clear time (estimate)

There is no bot that walks a dungeon, so this is built from measured parts, not a run (see the header of `tools/fight-sim/rootway.ts`). The whole Root Hall route as one script, target loadout, 160 runs: 111 cleared it (69%).

| Part | Seconds |
| --- | --- |
| fights, lit rooms (R3a, R5, R8) | 136 |
| fights, dark gallery (R4, x2) | 23 |
| walking the portals | 28 |
| stump puzzle (R6) | 90 |
| reading 8 rooms | 64 |
| rest (R7) | 20 |

**Estimated clear: 6.0 minutes** for a character that does not fail and does not wander (design: 12 to 18 for a person). This line is informational: it is not held by `--check`.

Where the full Root Hall route is lost (runs that fell, by the room of the fight they fell in): R8 15, R5 19, R3A 15.

A build that wins less than another is accepted (owner decision, as in the main report): the bound is on the average.

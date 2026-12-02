# Rootway fight simulator report

Made by `npm run fight-sim:rootway` (POW-M4-21). Do not edit by hand. 40 runs per row on the real sim. Each run is the cave's two hard fights back to back: the snare chamber (R5: three Root Grubs, then a Bramble Boar) and, after a rest at the R7 rest spot, Old Bramblehide in the den (R8). Health and bread carry over between fights; the policy is the one of `npm run fight-sim`.

- **Bare kit** (wooden dagger, ragged clothes, one bread, Blades 0). Design: lost, under 20% won.
- **Target loadout** (any weapon at rank 8, crafted tier 1 leather armor, three dishes). Design: 65 to 80% won, taken over all eight builds.

**Bare kit:** 15% won (6 of 40).
**Target loadout:** 76% won over all builds (244 of 320).

| Character | Won | Win % | Fell in R5 | Fell in R8 | Median clear s |
| --- | --- | --- | --- | --- | --- |
| Bare kit (wooden dagger, rags, one bread) | 6 of 40 | 15% | 3 | 31 | 193.5 |
| Blades (sword), rank 8, leather, three dishes | 33 of 40 | 83% | 0 | 7 | 101.0 |
| Polearms (spear), rank 8, leather, three dishes | 36 of 40 | 90% | 0 | 4 | 89.0 |
| Heavy Arms (maul), rank 8, leather, three dishes | 30 of 40 | 75% | 0 | 10 | 104.4 |
| Archery (bow), rank 8, leather, three dishes | 37 of 40 | 93% | 0 | 3 | 86.8 |
| Unarmed (cloth wraps), rank 8, leather, three dishes | 24 of 40 | 60% | 0 | 16 | 104.9 |
| Ember (fire), rank 8, leather, three dishes | 31 of 40 | 78% | 0 | 9 | 101.5 |
| Tide (water), rank 8, leather, three dishes | 27 of 40 | 68% | 0 | 13 | 122.4 |
| Stone (earth), rank 8, leather, three dishes | 26 of 40 | 65% | 0 | 14 | 107.6 |

## Clear time (estimate)

There is no bot that walks a dungeon, so this is built from measured parts, not a run (see the header of `tools/fight-sim/rootway.ts`). The whole Root Hall route as one script, target loadout, 160 runs: 71 cleared it (44%).

| Part | Seconds |
| --- | --- |
| fights, lit rooms (R3a, R5, R8) | 136 |
| fights, dark gallery (R4, x2) | 24 |
| walking the portals | 28 |
| stump puzzle (R6) | 90 |
| reading 8 rooms | 64 |
| rest (R7) | 20 |

**Estimated clear: 6.0 minutes** for a character that does not fail and does not wander (design: 12 to 18 for a person). This line is informational: it is not held by `--check`.

Where the full Root Hall route is lost (runs that fell, by the room of the fight they fell in): R3A 42, R8 20, R5 20, R4 7.

A build that wins less than another is accepted (owner decision, as in the main report): the bound is on the average.

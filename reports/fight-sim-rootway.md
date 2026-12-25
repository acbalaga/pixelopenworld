# Rootway fight simulator report

Made by `npm run fight-sim:rootway` (POW-M4-21). Do not edit by hand. 40 runs per row on the real sim. Each run is the cave's two hard fights back to back: the snare chamber (R5: three Root Grubs, then a Bramble Boar) and, after a rest at the R7 rest spot, Old Bramblehide in the den (R8). Health and bread carry over between fights; the policy is the one of `npm run fight-sim`.

- **Bare kit** (wooden dagger, ragged clothes, one bread, Blades 0). Design: lost, under 20% won.
- **Target loadout** (any weapon at rank 8, crafted tier 1 leather armor, three dishes). Design: 65 to 80% won, taken over all eight builds.

**Bare kit:** 8% won (3 of 40).
**Target loadout:** 76% won over all builds (242 of 320).

| Character                                            | Won      | Win % | Fell in R5 | Fell in R8 | Median clear s |
| ---------------------------------------------------- | -------- | ----- | ---------- | ---------- | -------------- |
| Bare kit (wooden dagger, rags, one bread)            | 3 of 40  | 8%    | 5          | 32         | 176.5          |
| Blades (sword), rank 8, leather, three dishes        | 28 of 40 | 70%   | 0          | 12         | 106.3          |
| Polearms (spear), rank 8, leather, three dishes      | 34 of 40 | 85%   | 0          | 6          | 89.5           |
| Heavy Arms (maul), rank 8, leather, three dishes     | 24 of 40 | 60%   | 0          | 16         | 108.3          |
| Archery (bow), rank 8, leather, three dishes         | 36 of 40 | 90%   | 0          | 4          | 90.4           |
| Unarmed (cloth wraps), rank 8, leather, three dishes | 17 of 40 | 43%   | 0          | 23         | 110.4          |
| Ember (fire), rank 8, leather, three dishes          | 35 of 40 | 88%   | 0          | 5          | 95.9           |
| Tide (water), rank 8, leather, three dishes          | 37 of 40 | 93%   | 0          | 3          | 99.5           |
| Stone (earth), rank 8, leather, three dishes         | 31 of 40 | 78%   | 0          | 9          | 86.5           |

## Clear time (estimate)

There is no bot that walks a dungeon, so this is built from measured parts, not a run (see the header of `tools/fight-sim/rootway.ts`). The whole Root Hall route as one script, target loadout, 160 runs: 109 cleared it (68%).

| Part                            | Seconds |
| ------------------------------- | ------- |
| fights, lit rooms (R3a, R5, R8) | 131     |
| fights, dark gallery (R4, x2)   | 25      |
| walking the portals             | 24      |
| stump puzzle (R6)               | 90      |
| reading 8 rooms                 | 64      |
| rest (R7)                       | 20      |

**Estimated clear: 5.9 minutes** for a character that does not fail and does not wander (design: 12 to 18 for a person). This line is informational: it is not held by `--check`.

Where the full Root Hall route is lost (runs that fell, by the room of the fight they fell in): R8 23, R5 11, R3A 17.

A build that wins less than another is accepted (owner decision, as in the main report): the bound is on the average.

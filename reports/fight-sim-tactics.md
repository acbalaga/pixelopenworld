# Fight simulator: Tactics against the scripted policy

Made by `npm run fight-sim -- --tactics` (POW-M7-05). Do not edit by hand. The tier 1 par cells (rank 0) against one common creature, 20 seeds each, fought twice: by the scripted policy of `reports/fight-sim.md`, and by the default Tactics set (`eat` at Health 40, `dodgeAway` on `telegraphNear`, `technique` 1 when affordable for magic builds, ELSE `attack`) through `src/sim/tactics/decide.ts`. Tactics reads a creature `reactionTicks` late and its dodges land off by a seeded error, so it fights worse than the script by design.

**Totals.** Median time to kill: script 5.9 s, Tactics 7.7 s (+30%, at least +10% wanted). Health lost: script 3135, Tactics 37925 (+1110%, at least +20% wanted). Falls: script 0 of 2080, Tactics 10 of 2080 (0.5%, at most 2% wanted).

## Scripted policy

| Build                 | Creature     | TTK median s | Damage taken | Food | Fell    |
| --------------------- | ------------ | ------------ | ------------ | ---- | ------- |
| Blades (sword)        | Downs Ram    | 7.8          | 2            | 0.0  | 0 of 20 |
| Blades (sword)        | Fox          | 4.8          | 1            | 0.0  | 0 of 20 |
| Blades (sword)        | Strawman     | 5.9          | 2            | 0.0  | 0 of 20 |
| Blades (sword)        | Burrow Mole  | 5.9          | 2            | 0.0  | 0 of 20 |
| Blades (sword)        | Barrow Bones | 6.6          | 2            | 0.0  | 0 of 20 |
| Blades (sword)        | Reed Crab    | 7.6          | 1            | 0.0  | 0 of 20 |
| Blades (sword)        | Marsh Leech  | 4.6          | 1            | 0.0  | 0 of 20 |
| Blades (sword)        | Rubblet      | 8.0          | 3            | 0.0  | 0 of 20 |
| Blades (sword)        | Crag Hawk    | 4.3          | 2            | 0.0  | 0 of 20 |
| Blades (sword)        | Moorhound    | 6.0          | 2            | 0.0  | 0 of 20 |
| Blades (sword)        | Mossling     | 5.5          | 1            | 0.0  | 0 of 20 |
| Blades (sword)        | Spitbloom    | 4.6          | 0            | 0.0  | 0 of 20 |
| Blades (sword)        | Bramble Boar | 5.8          | 3            | 0.0  | 0 of 20 |
| Polearms (spear)      | Downs Ram    | 7.6          | 0            | 0.0  | 0 of 20 |
| Polearms (spear)      | Fox          | 5.1          | 0            | 0.0  | 0 of 20 |
| Polearms (spear)      | Strawman     | 6.4          | 0            | 0.0  | 0 of 20 |
| Polearms (spear)      | Burrow Mole  | 6.5          | 1            | 0.0  | 0 of 20 |
| Polearms (spear)      | Barrow Bones | 6.9          | 0            | 0.0  | 0 of 20 |
| Polearms (spear)      | Reed Crab    | 7.1          | 0            | 0.0  | 0 of 20 |
| Polearms (spear)      | Marsh Leech  | 3.8          | 0            | 0.0  | 0 of 20 |
| Polearms (spear)      | Rubblet      | 7.8          | 0            | 0.0  | 0 of 20 |
| Polearms (spear)      | Crag Hawk    | 4.6          | 1            | 0.0  | 0 of 20 |
| Polearms (spear)      | Moorhound    | 5.9          | 0            | 0.0  | 0 of 20 |
| Polearms (spear)      | Mossling     | 5.8          | 0            | 0.0  | 0 of 20 |
| Polearms (spear)      | Spitbloom    | 6.1          | 1            | 0.0  | 0 of 20 |
| Polearms (spear)      | Bramble Boar | 6.6          | 2            | 0.0  | 0 of 20 |
| Heavy Arms (maul)     | Downs Ram    | 5.8          | 1            | 0.0  | 0 of 20 |
| Heavy Arms (maul)     | Fox          | 3.3          | 0            | 0.0  | 0 of 20 |
| Heavy Arms (maul)     | Strawman     | 4.8          | 1            | 0.0  | 0 of 20 |
| Heavy Arms (maul)     | Burrow Mole  | 6.4          | 2            | 0.0  | 0 of 20 |
| Heavy Arms (maul)     | Barrow Bones | 5.8          | 1            | 0.0  | 0 of 20 |
| Heavy Arms (maul)     | Reed Crab    | 5.8          | 1            | 0.0  | 0 of 20 |
| Heavy Arms (maul)     | Marsh Leech  | 4.2          | 0            | 0.0  | 0 of 20 |
| Heavy Arms (maul)     | Rubblet      | 7.3          | 3            | 0.0  | 0 of 20 |
| Heavy Arms (maul)     | Crag Hawk    | 4.2          | 0            | 0.0  | 0 of 20 |
| Heavy Arms (maul)     | Moorhound    | 4.7          | 2            | 0.0  | 0 of 20 |
| Heavy Arms (maul)     | Mossling     | 5.6          | 1            | 0.0  | 0 of 20 |
| Heavy Arms (maul)     | Spitbloom    | 4.8          | 1            | 0.0  | 0 of 20 |
| Heavy Arms (maul)     | Bramble Boar | 4.8          | 1            | 0.0  | 0 of 20 |
| Archery (bow)         | Downs Ram    | 7.0          | 2            | 0.0  | 0 of 20 |
| Archery (bow)         | Fox          | 4.9          | 1            | 0.0  | 0 of 20 |
| Archery (bow)         | Strawman     | 5.7          | 2            | 0.0  | 0 of 20 |
| Archery (bow)         | Burrow Mole  | 13.1         | 3            | 0.0  | 0 of 20 |
| Archery (bow)         | Barrow Bones | 6.3          | 2            | 0.0  | 0 of 20 |
| Archery (bow)         | Reed Crab    | 7.8          | 1            | 0.0  | 0 of 20 |
| Archery (bow)         | Marsh Leech  | 4.5          | 1            | 0.0  | 0 of 20 |
| Archery (bow)         | Rubblet      | 5.6          | 2            | 0.0  | 0 of 20 |
| Archery (bow)         | Crag Hawk    | 5.7          | 2            | 0.0  | 0 of 20 |
| Archery (bow)         | Moorhound    | 5.8          | 2            | 0.0  | 0 of 20 |
| Archery (bow)         | Mossling     | 5.9          | 2            | 0.0  | 0 of 20 |
| Archery (bow)         | Spitbloom    | 6.7          | 1            | 0.0  | 0 of 20 |
| Archery (bow)         | Bramble Boar | 5.8          | 2            | 0.0  | 0 of 20 |
| Unarmed (cloth wraps) | Downs Ram    | 8.0          | 3            | 0.0  | 0 of 20 |
| Unarmed (cloth wraps) | Fox          | 9.2          | 2            | 0.0  | 0 of 20 |
| Unarmed (cloth wraps) | Strawman     | 5.8          | 1            | 0.0  | 0 of 20 |
| Unarmed (cloth wraps) | Burrow Mole  | 6.5          | 1            | 0.0  | 0 of 20 |
| Unarmed (cloth wraps) | Barrow Bones | 7.0          | 2            | 0.0  | 0 of 20 |
| Unarmed (cloth wraps) | Reed Crab    | 6.8          | 2            | 0.0  | 0 of 20 |
| Unarmed (cloth wraps) | Marsh Leech  | 4.7          | 1            | 0.0  | 0 of 20 |
| Unarmed (cloth wraps) | Rubblet      | 8.0          | 1            | 0.0  | 0 of 20 |
| Unarmed (cloth wraps) | Crag Hawk    | 5.1          | 1            | 0.0  | 0 of 20 |
| Unarmed (cloth wraps) | Moorhound    | 5.9          | 3            | 0.0  | 0 of 20 |
| Unarmed (cloth wraps) | Mossling     | 5.7          | 2            | 0.0  | 0 of 20 |
| Unarmed (cloth wraps) | Spitbloom    | 5.1          | 0            | 0.0  | 0 of 20 |
| Unarmed (cloth wraps) | Bramble Boar | 9.0          | 6            | 0.0  | 0 of 20 |
| Ember (fire)          | Downs Ram    | 6.6          | 2            | 0.0  | 0 of 20 |
| Ember (fire)          | Fox          | 4.1          | 1            | 0.0  | 0 of 20 |
| Ember (fire)          | Strawman     | 5.4          | 1            | 0.0  | 0 of 20 |
| Ember (fire)          | Burrow Mole  | 12.7         | 5            | 0.9  | 0 of 20 |
| Ember (fire)          | Barrow Bones | 6.1          | 1            | 0.0  | 0 of 20 |
| Ember (fire)          | Reed Crab    | 6.1          | 1            | 0.1  | 0 of 20 |
| Ember (fire)          | Marsh Leech  | 4.4          | 1            | 0.0  | 0 of 20 |
| Ember (fire)          | Rubblet      | 6.4          | 2            | 0.0  | 0 of 20 |
| Ember (fire)          | Crag Hawk    | 5.5          | 2            | 0.0  | 0 of 20 |
| Ember (fire)          | Moorhound    | 5.1          | 1            | 0.0  | 0 of 20 |
| Ember (fire)          | Mossling     | 5.2          | 1            | 0.0  | 0 of 20 |
| Ember (fire)          | Spitbloom    | 5.7          | 1            | 0.0  | 0 of 20 |
| Ember (fire)          | Bramble Boar | 7.0          | 3            | 0.0  | 0 of 20 |
| Tide (water)          | Downs Ram    | 8.2          | 3            | 0.0  | 0 of 20 |
| Tide (water)          | Fox          | 4.7          | 1            | 0.0  | 0 of 20 |
| Tide (water)          | Strawman     | 6.6          | 2            | 0.0  | 0 of 20 |
| Tide (water)          | Burrow Mole  | 11.3         | 4            | 0.0  | 0 of 20 |
| Tide (water)          | Barrow Bones | 6.9          | 4            | 0.0  | 0 of 20 |
| Tide (water)          | Reed Crab    | 8.3          | 2            | 0.0  | 0 of 20 |
| Tide (water)          | Marsh Leech  | 5.0          | 1            | 0.0  | 0 of 20 |
| Tide (water)          | Rubblet      | 7.5          | 2            | 0.0  | 0 of 20 |
| Tide (water)          | Crag Hawk    | 6.2          | 3            | 0.0  | 0 of 20 |
| Tide (water)          | Moorhound    | 6.1          | 5            | 0.0  | 0 of 20 |
| Tide (water)          | Mossling     | 6.1          | 3            | 0.0  | 0 of 20 |
| Tide (water)          | Spitbloom    | 7.4          | 2            | 0.0  | 0 of 20 |
| Tide (water)          | Bramble Boar | 8.4          | 5            | 0.0  | 0 of 20 |
| Stone (earth)         | Downs Ram    | 7.7          | 4            | 0.0  | 0 of 20 |
| Stone (earth)         | Fox          | 3.9          | 0            | 0.0  | 0 of 20 |
| Stone (earth)         | Strawman     | 6.0          | 1            | 0.0  | 0 of 20 |
| Stone (earth)         | Burrow Mole  | 5.0          | 2            | 0.0  | 0 of 20 |
| Stone (earth)         | Barrow Bones | 6.4          | 1            | 0.0  | 0 of 20 |
| Stone (earth)         | Reed Crab    | 7.0          | 3            | 0.0  | 0 of 20 |
| Stone (earth)         | Marsh Leech  | 3.9          | 0            | 0.0  | 0 of 20 |
| Stone (earth)         | Rubblet      | 7.9          | 3            | 0.0  | 0 of 20 |
| Stone (earth)         | Crag Hawk    | 3.9          | 0            | 0.0  | 0 of 20 |
| Stone (earth)         | Moorhound    | 5.5          | 1            | 0.0  | 0 of 20 |
| Stone (earth)         | Mossling     | 5.3          | 1            | 0.0  | 0 of 20 |
| Stone (earth)         | Spitbloom    | 4.5          | 0            | 0.0  | 0 of 20 |
| Stone (earth)         | Bramble Boar | 7.0          | 4            | 0.0  | 0 of 20 |

## Tactics, default set

| Build                 | Creature     | TTK median s | Damage taken | Food | Fell    |
| --------------------- | ------------ | ------------ | ------------ | ---- | ------- |
| Blades (sword)        | Downs Ram    | 9.2          | 27           | 0.0  | 0 of 20 |
| Blades (sword)        | Fox          | 5.2          | 4            | 0.0  | 0 of 20 |
| Blades (sword)        | Strawman     | 8.0          | 15           | 0.0  | 0 of 20 |
| Blades (sword)        | Burrow Mole  | 12.4         | 41           | 0.4  | 0 of 20 |
| Blades (sword)        | Barrow Bones | 8.4          | 19           | 0.0  | 0 of 20 |
| Blades (sword)        | Reed Crab    | 12.7         | 33           | 0.0  | 0 of 20 |
| Blades (sword)        | Marsh Leech  | 5.0          | 2            | 0.0  | 0 of 20 |
| Blades (sword)        | Rubblet      | 16.3         | 51           | 0.5  | 0 of 20 |
| Blades (sword)        | Crag Hawk    | 5.2          | 9            | 0.0  | 0 of 20 |
| Blades (sword)        | Moorhound    | 6.7          | 22           | 0.0  | 0 of 20 |
| Blades (sword)        | Mossling     | 7.6          | 18           | 0.0  | 0 of 20 |
| Blades (sword)        | Spitbloom    | 5.6          | 4            | 0.0  | 0 of 20 |
| Blades (sword)        | Bramble Boar | 18.9         | 56           | 1.7  | 0 of 20 |
| Polearms (spear)      | Downs Ram    | 8.1          | 0            | 0.0  | 0 of 20 |
| Polearms (spear)      | Fox          | 5.4          | 0            | 0.0  | 0 of 20 |
| Polearms (spear)      | Strawman     | 7.0          | 0            | 0.0  | 0 of 20 |
| Polearms (spear)      | Burrow Mole  | 7.2          | 17           | 0.1  | 0 of 20 |
| Polearms (spear)      | Barrow Bones | 6.8          | 0            | 0.0  | 0 of 20 |
| Polearms (spear)      | Reed Crab    | 9.1          | 0            | 0.0  | 0 of 20 |
| Polearms (spear)      | Marsh Leech  | 3.8          | 0            | 0.0  | 0 of 20 |
| Polearms (spear)      | Rubblet      | 9.3          | 0            | 0.0  | 0 of 20 |
| Polearms (spear)      | Crag Hawk    | 8.3          | 20           | 0.0  | 0 of 20 |
| Polearms (spear)      | Moorhound    | 6.0          | 0            | 0.0  | 0 of 20 |
| Polearms (spear)      | Mossling     | 6.0          | 0            | 0.0  | 0 of 20 |
| Polearms (spear)      | Spitbloom    | 7.3          | 6            | 0.0  | 0 of 20 |
| Polearms (spear)      | Bramble Boar | 13.1         | 16           | 0.0  | 0 of 20 |
| Heavy Arms (maul)     | Downs Ram    | 6.4          | 9            | 0.0  | 0 of 20 |
| Heavy Arms (maul)     | Fox          | 3.3          | 0            | 0.0  | 0 of 20 |
| Heavy Arms (maul)     | Strawman     | 5.4          | 5            | 0.0  | 0 of 20 |
| Heavy Arms (maul)     | Burrow Mole  | 12.6         | 19           | 0.0  | 0 of 20 |
| Heavy Arms (maul)     | Barrow Bones | 6.3          | 8            | 0.0  | 0 of 20 |
| Heavy Arms (maul)     | Reed Crab    | 7.7          | 13           | 0.0  | 0 of 20 |
| Heavy Arms (maul)     | Marsh Leech  | 4.2          | 0            | 0.0  | 0 of 20 |
| Heavy Arms (maul)     | Rubblet      | 9.7          | 17           | 0.0  | 0 of 20 |
| Heavy Arms (maul)     | Crag Hawk    | 4.2          | 0            | 0.0  | 0 of 20 |
| Heavy Arms (maul)     | Moorhound    | 5.2          | 12           | 0.0  | 0 of 20 |
| Heavy Arms (maul)     | Mossling     | 5.2          | 7            | 0.0  | 0 of 20 |
| Heavy Arms (maul)     | Spitbloom    | 5.9          | 3            | 0.0  | 0 of 20 |
| Heavy Arms (maul)     | Bramble Boar | 25.1         | 77           | 3.9  | 3 of 20 |
| Archery (bow)         | Downs Ram    | 8.1          | 20           | 0.0  | 0 of 20 |
| Archery (bow)         | Fox          | 5.2          | 5            | 0.0  | 0 of 20 |
| Archery (bow)         | Strawman     | 5.9          | 7            | 0.0  | 0 of 20 |
| Archery (bow)         | Burrow Mole  | 13.4         | 33           | 0.0  | 0 of 20 |
| Archery (bow)         | Barrow Bones | 7.0          | 16           | 0.0  | 0 of 20 |
| Archery (bow)         | Reed Crab    | 8.2          | 11           | 0.0  | 0 of 20 |
| Archery (bow)         | Marsh Leech  | 4.9          | 5            | 0.0  | 0 of 20 |
| Archery (bow)         | Rubblet      | 6.9          | 9            | 0.0  | 0 of 20 |
| Archery (bow)         | Crag Hawk    | 8.4          | 21           | 0.0  | 0 of 20 |
| Archery (bow)         | Moorhound    | 6.5          | 26           | 0.0  | 0 of 20 |
| Archery (bow)         | Mossling     | 7.4          | 16           | 0.0  | 0 of 20 |
| Archery (bow)         | Spitbloom    | 8.6          | 7            | 0.0  | 0 of 20 |
| Archery (bow)         | Bramble Boar | 9.7          | 31           | 0.0  | 0 of 20 |
| Unarmed (cloth wraps) | Downs Ram    | 11.0         | 36           | 0.0  | 0 of 20 |
| Unarmed (cloth wraps) | Fox          | 20.3         | 29           | 0.0  | 0 of 20 |
| Unarmed (cloth wraps) | Strawman     | 14.6         | 29           | 0.0  | 0 of 20 |
| Unarmed (cloth wraps) | Burrow Mole  | 18.8         | 52           | 1.1  | 0 of 20 |
| Unarmed (cloth wraps) | Barrow Bones | 10.9         | 39           | 0.1  | 0 of 20 |
| Unarmed (cloth wraps) | Reed Crab    | 14.3         | 44           | 0.0  | 0 of 20 |
| Unarmed (cloth wraps) | Marsh Leech  | 7.9          | 13           | 0.0  | 0 of 20 |
| Unarmed (cloth wraps) | Rubblet      | 20.6         | 47           | 0.7  | 0 of 20 |
| Unarmed (cloth wraps) | Crag Hawk    | 8.6          | 14           | 0.0  | 0 of 20 |
| Unarmed (cloth wraps) | Moorhound    | 9.1          | 40           | 0.0  | 0 of 20 |
| Unarmed (cloth wraps) | Mossling     | 11.3         | 41           | 0.0  | 0 of 20 |
| Unarmed (cloth wraps) | Spitbloom    | 7.3          | 10           | 0.0  | 0 of 20 |
| Unarmed (cloth wraps) | Bramble Boar | 22.7         | 44           | 4.0  | 7 of 20 |
| Ember (fire)          | Downs Ram    | 8.2          | 17           | 0.0  | 0 of 20 |
| Ember (fire)          | Fox          | 4.7          | 5            | 0.0  | 0 of 20 |
| Ember (fire)          | Strawman     | 6.0          | 8            | 0.0  | 0 of 20 |
| Ember (fire)          | Burrow Mole  | 15.7         | 44           | 0.3  | 0 of 20 |
| Ember (fire)          | Barrow Bones | 6.4          | 16           | 0.0  | 0 of 20 |
| Ember (fire)          | Reed Crab    | 8.9          | 15           | 0.0  | 0 of 20 |
| Ember (fire)          | Marsh Leech  | 5.1          | 5            | 0.0  | 0 of 20 |
| Ember (fire)          | Rubblet      | 7.6          | 11           | 0.0  | 0 of 20 |
| Ember (fire)          | Crag Hawk    | 7.6          | 21           | 0.0  | 0 of 20 |
| Ember (fire)          | Moorhound    | 6.2          | 17           | 0.0  | 0 of 20 |
| Ember (fire)          | Mossling     | 6.1          | 14           | 0.0  | 0 of 20 |
| Ember (fire)          | Spitbloom    | 6.2          | 12           | 0.0  | 0 of 20 |
| Ember (fire)          | Bramble Boar | 8.5          | 34           | 0.0  | 0 of 20 |
| Tide (water)          | Downs Ram    | 12.4         | 37           | 0.0  | 0 of 20 |
| Tide (water)          | Fox          | 7.4          | 10           | 0.0  | 0 of 20 |
| Tide (water)          | Strawman     | 9.7          | 12           | 0.0  | 0 of 20 |
| Tide (water)          | Burrow Mole  | 20.4         | 43           | 0.0  | 0 of 20 |
| Tide (water)          | Barrow Bones | 9.4          | 25           | 0.0  | 0 of 20 |
| Tide (water)          | Reed Crab    | 10.6         | 19           | 0.0  | 0 of 20 |
| Tide (water)          | Marsh Leech  | 5.9          | 5            | 0.0  | 0 of 20 |
| Tide (water)          | Rubblet      | 10.4         | 17           | 0.0  | 0 of 20 |
| Tide (water)          | Crag Hawk    | 12.1         | 30           | 0.0  | 0 of 20 |
| Tide (water)          | Moorhound    | 8.1          | 28           | 0.0  | 0 of 20 |
| Tide (water)          | Mossling     | 8.7          | 20           | 0.0  | 0 of 20 |
| Tide (water)          | Spitbloom    | 11.2         | 14           | 0.0  | 0 of 20 |
| Tide (water)          | Bramble Boar | 14.3         | 37           | 0.1  | 0 of 20 |
| Stone (earth)         | Downs Ram    | 9.3          | 25           | 0.0  | 0 of 20 |
| Stone (earth)         | Fox          | 4.1          | 0            | 0.0  | 0 of 20 |
| Stone (earth)         | Strawman     | 7.3          | 12           | 0.0  | 0 of 20 |
| Stone (earth)         | Burrow Mole  | 9.0          | 25           | 0.1  | 0 of 20 |
| Stone (earth)         | Barrow Bones | 8.7          | 21           | 0.0  | 0 of 20 |
| Stone (earth)         | Reed Crab    | 11.3         | 27           | 0.0  | 0 of 20 |
| Stone (earth)         | Marsh Leech  | 4.0          | 0            | 0.0  | 0 of 20 |
| Stone (earth)         | Rubblet      | 14.4         | 38           | 0.0  | 0 of 20 |
| Stone (earth)         | Crag Hawk    | 4.0          | 0            | 0.0  | 0 of 20 |
| Stone (earth)         | Moorhound    | 5.7          | 11           | 0.0  | 0 of 20 |
| Stone (earth)         | Mossling     | 6.6          | 11           | 0.0  | 0 of 20 |
| Stone (earth)         | Spitbloom    | 4.6          | 0            | 0.0  | 0 of 20 |
| Stone (earth)         | Bramble Boar | 10.9         | 39           | 1.2  | 0 of 20 |

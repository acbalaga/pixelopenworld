# Fight simulator: tiers 3 and 4

Made by `npm run fight-sim -- --tier34` (POW-M8-09A). Do not edit by hand. 10 seeds per cell. Each tier 3 creature with a role, met alone by every build at the par rank of tiers 2, 3 and 4 (15, 22, 30) in that tier's gear (`tools/fight-sim/builds.ts`). Each cell is the median time to kill in seconds, then fights lost over fights. Magic builds cast their tier 2 spells at tiers 2 and 3; at tier 4 (rank 30) Ember and Tide add their rank 30 spell (POW-M8-09B).

**At tier 3 par:** 181 of 216 cells inside the target band (0.75 s of give). The avatar fell in 63 of 2160 fights.

| Build                 | Creature                       | Target s   | Tier 2        | Tier 3       | Tier 4       |
| --------------------- | ------------------------------ | ---------- | ------------- | ------------ | ------------ |
| Blades (sword)        | Mireling (elite)               | 20 to 40   | 26.3 (0/10)   | 19.0 (0/10)  | 14.4 (0/10)  |
| Blades (sword)        | the Sea Hag's Crab (miniboss)  | 60 to 90   | 94.3 (1/10)   | 71.9 (0/10)  | 53.3 (0/10)  |
| Blades (sword)        | the Drowned Captain (miniboss) | 60 to 90   | 96.7 (3/10)   | 74.4 (2/10)  | 55.4 (0/10)  |
| Blades (sword)        | the Razorbeak Queen (miniboss) | 60 to 90   | 91.5 (0/10)   | 67.7 (0/10)  | 50.6 (0/10)  |
| Blades (sword)        | Old Coil (boss)                | 180 to 300 | never (5/10)  | 222.2 (2/10) | 170.7 (1/10) |
| Blades (sword)        | Reef Eel (common)              | 4 to 8     | 5.7 (0/10)    | 4.7 (0/10)   | 3.8 (0/10)   |
| Blades (sword)        | Jellyfloat (common)            | 4 to 8     | 5.2 (0/10)    | 4.4 (0/10)   | 3.8 (0/10)   |
| Blades (sword)        | Reef Shark (elite)             | 20 to 40   | 22.4 (0/10)   | 16.3 (0/10)  | 13.5 (0/10)  |
| Blades (sword)        | Coilback (elite)               | 20 to 40   | 33.6 (1/10)   | 25.6 (0/10)  | 18.6 (0/10)  |
| Blades (sword)        | Sand Hopper (critter)          | 1 to 4     | 1.0 (0/10)    | 1.0 (0/10)   | 1.0 (0/10)   |
| Blades (sword)        | Shore Otter (critter)          | 1 to 4     | 3.3 (0/10)    | 2.8 (0/10)   | 2.3 (0/10)   |
| Blades (sword)        | Shellback Tortoise (common)    | 4 to 8     | 6.0 (0/10)    | 5.1 (0/10)   | 4.5 (0/10)   |
| Blades (sword)        | Saltwisp (critter)             | 1 to 4     | 3.0 (0/10)    | 2.6 (0/10)   | 2.2 (0/10)   |
| Blades (sword)        | Dune Jackal (common)           | 4 to 8     | 6.3 (0/10)    | 5.3 (0/10)   | 3.6 (0/10)   |
| Blades (sword)        | Saltcrab (common)              | 4 to 8     | 7.3 (0/10)    | 5.2 (0/10)   | 4.6 (0/10)   |
| Blades (sword)        | Brine Slug (common)            | 4 to 8     | 5.8 (0/10)    | 4.8 (0/10)   | 4.3 (0/10)   |
| Blades (sword)        | Cliff Goat (common)            | 4 to 8     | 6.0 (0/10)    | 4.8 (0/10)   | 3.7 (0/10)   |
| Blades (sword)        | Gull Raider (critter)          | 1 to 4     | 2.6 (0/10)    | 2.5 (0/10)   | 2.0 (0/10)   |
| Blades (sword)        | Wreck Rat (critter)            | 1 to 4     | 1.6 (0/10)    | 1.0 (0/10)   | 1.0 (0/10)   |
| Blades (sword)        | Kelp Lurker (common)           | 4 to 8     | 6.8 (0/10)    | 5.4 (0/10)   | 4.7 (0/10)   |
| Blades (sword)        | Drowned Sailor (common)        | 4 to 8     | 7.3 (0/10)    | 5.2 (0/10)   | 4.5 (0/10)   |
| Blades (sword)        | Storm Petrel (critter)         | 1 to 4     | 1.0 (0/10)    | 1.0 (0/10)   | 1.0 (0/10)   |
| Blades (sword)        | Barnacle Brute (common)        | 4 to 8     | 6.3 (0/10)    | 5.3 (0/10)   | 4.6 (0/10)   |
| Blades (sword)        | Razorbeak (common)             | 4 to 8     | 5.4 (0/10)    | 4.3 (0/10)   | 3.4 (0/10)   |
| Blades (sword)        | Coral Crawler (common)         | 4 to 8     | 6.3 (0/10)    | 5.4 (0/10)   | 4.9 (0/10)   |
| Blades (sword)        | Cave Shrieker (common)         | 4 to 8     | 4.4 (0/10)    | 3.4 (0/10)   | 3.0 (0/10)   |
| Blades (sword)        | Kingclaw (miniboss)            | 60 to 90   | 97.9 (3/10)   | 67.6 (2/10)  | 50.0 (1/10)  |
| Polearms (spear)      | Mireling (elite)               | 20 to 40   | 25.2 (0/10)   | 18.5 (0/10)  | 13.0 (0/10)  |
| Polearms (spear)      | the Sea Hag's Crab (miniboss)  | 60 to 90   | 85.3 (0/10)   | 60.5 (0/10)  | 43.9 (0/10)  |
| Polearms (spear)      | the Drowned Captain (miniboss) | 60 to 90   | 76.6 (0/10)   | 58.6 (0/10)  | 42.9 (0/10)  |
| Polearms (spear)      | the Razorbeak Queen (miniboss) | 60 to 90   | 81.1 (1/10)   | 57.6 (0/10)  | 42.9 (0/10)  |
| Polearms (spear)      | Old Coil (boss)                | 180 to 300 | never (4/10)  | 204.1 (1/10) | 153.5 (0/10) |
| Polearms (spear)      | Reef Eel (common)              | 4 to 8     | 7.5 (0/10)    | 4.9 (0/10)   | 4.0 (0/10)   |
| Polearms (spear)      | Jellyfloat (common)            | 4 to 8     | 4.2 (0/10)    | 3.3 (0/10)   | 2.8 (0/10)   |
| Polearms (spear)      | Reef Shark (elite)             | 20 to 40   | 17.6 (0/10)   | 12.9 (0/10)  | 9.7 (0/10)   |
| Polearms (spear)      | Coilback (elite)               | 20 to 40   | 34.5 (4/10)   | 25.1 (2/10)  | 17.8 (0/10)  |
| Polearms (spear)      | Sand Hopper (critter)          | 1 to 4     | 1.5 (0/10)    | 0.8 (0/10)   | 0.8 (0/10)   |
| Polearms (spear)      | Shore Otter (critter)          | 1 to 4     | 3.5 (0/10)    | 2.8 (0/10)   | 0.8 (0/10)   |
| Polearms (spear)      | Shellback Tortoise (common)    | 4 to 8     | 5.6 (0/10)    | 3.7 (0/10)   | 2.8 (0/10)   |
| Polearms (spear)      | Saltwisp (critter)             | 1 to 4     | 2.4 (0/10)    | 1.7 (0/10)   | 1.7 (0/10)   |
| Polearms (spear)      | Dune Jackal (common)           | 4 to 8     | 6.4 (0/10)    | 5.2 (0/10)   | 4.1 (0/10)   |
| Polearms (spear)      | Saltcrab (common)              | 4 to 8     | 6.7 (0/10)    | 5.3 (0/10)   | 3.5 (0/10)   |
| Polearms (spear)      | Brine Slug (common)            | 4 to 8     | 4.8 (0/10)    | 3.5 (0/10)   | 2.8 (0/10)   |
| Polearms (spear)      | Cliff Goat (common)            | 4 to 8     | 6.9 (0/10)    | 5.6 (0/10)   | 4.3 (0/10)   |
| Polearms (spear)      | Gull Raider (critter)          | 1 to 4     | 2.5 (0/10)    | 2.5 (0/10)   | 0.8 (0/10)   |
| Polearms (spear)      | Wreck Rat (critter)            | 1 to 4     | 2.1 (0/10)    | 2.1 (0/10)   | 0.8 (0/10)   |
| Polearms (spear)      | Kelp Lurker (common)           | 4 to 8     | 5.5 (0/10)    | 4.2 (0/10)   | 2.8 (0/10)   |
| Polearms (spear)      | Drowned Sailor (common)        | 4 to 8     | 6.1 (0/10)    | 5.0 (0/10)   | 3.5 (0/10)   |
| Polearms (spear)      | Storm Petrel (critter)         | 1 to 4     | 2.5 (0/10)    | 0.8 (0/10)   | 0.8 (0/10)   |
| Polearms (spear)      | Barnacle Brute (common)        | 4 to 8     | 6.7 (0/10)    | 4.9 (0/10)   | 3.5 (0/10)   |
| Polearms (spear)      | Razorbeak (common)             | 4 to 8     | 6.3 (0/10)    | 5.0 (0/10)   | 3.6 (0/10)   |
| Polearms (spear)      | Coral Crawler (common)         | 4 to 8     | 7.6 (0/10)    | 6.1 (0/10)   | 3.9 (0/10)   |
| Polearms (spear)      | Cave Shrieker (common)         | 4 to 8     | 4.4 (0/10)    | 3.8 (0/10)   | 3.1 (0/10)   |
| Polearms (spear)      | Kingclaw (miniboss)            | 60 to 90   | 74.9 (0/10)   | 52.6 (0/10)  | 39.2 (0/10)  |
| Heavy Arms (maul)     | Mireling (elite)               | 20 to 40   | 31.9 (0/10)   | 25.6 (0/10)  | 19.6 (0/10)  |
| Heavy Arms (maul)     | the Sea Hag's Crab (miniboss)  | 60 to 90   | 113.9 (6/10)  | 86.9 (4/10)  | 72.1 (1/10)  |
| Heavy Arms (maul)     | the Drowned Captain (miniboss) | 60 to 90   | 114.8 (7/10)  | 91.1 (8/10)  | 69.1 (3/10)  |
| Heavy Arms (maul)     | the Razorbeak Queen (miniboss) | 60 to 90   | 110.4 (3/10)  | 88.5 (0/10)  | 71.0 (0/10)  |
| Heavy Arms (maul)     | Old Coil (boss)                | 180 to 300 | never (4/10)  | never (7/10) | 216.1 (3/10) |
| Heavy Arms (maul)     | Reef Eel (common)              | 4 to 8     | 7.9 (0/10)    | 7.0 (0/10)   | 4.9 (0/10)   |
| Heavy Arms (maul)     | Jellyfloat (common)            | 4 to 8     | 6.5 (0/10)    | 5.4 (0/10)   | 4.4 (0/10)   |
| Heavy Arms (maul)     | Reef Shark (elite)             | 20 to 40   | 28.9 (0/10)   | 22.0 (0/10)  | 17.7 (0/10)  |
| Heavy Arms (maul)     | Coilback (elite)               | 20 to 40   | 43.4 (3/10)   | 33.5 (1/10)  | 25.7 (1/10)  |
| Heavy Arms (maul)     | Sand Hopper (critter)          | 1 to 4     | 1.3 (0/10)    | 1.3 (0/10)   | 1.3 (0/10)   |
| Heavy Arms (maul)     | Shore Otter (critter)          | 1 to 4     | 2.4 (0/10)    | 2.4 (0/10)   | 1.3 (0/10)   |
| Heavy Arms (maul)     | Shellback Tortoise (common)    | 4 to 8     | 7.7 (0/10)    | 6.6 (0/10)   | 4.9 (0/10)   |
| Heavy Arms (maul)     | Saltwisp (critter)             | 1 to 4     | 2.4 (0/10)    | 1.3 (0/10)   | 1.3 (0/10)   |
| Heavy Arms (maul)     | Dune Jackal (common)           | 4 to 8     | 8.4 (0/10)    | 5.9 (0/10)   | 4.8 (0/10)   |
| Heavy Arms (maul)     | Saltcrab (common)              | 4 to 8     | 7.1 (0/10)    | 5.9 (0/10)   | 4.0 (0/10)   |
| Heavy Arms (maul)     | Brine Slug (common)            | 4 to 8     | 7.9 (0/10)    | 6.0 (0/10)   | 4.9 (0/10)   |
| Heavy Arms (maul)     | Cliff Goat (common)            | 4 to 8     | 8.9 (0/10)    | 7.2 (0/10)   | 5.2 (0/10)   |
| Heavy Arms (maul)     | Gull Raider (critter)          | 1 to 4     | 2.4 (0/10)    | 1.3 (0/10)   | 1.3 (0/10)   |
| Heavy Arms (maul)     | Wreck Rat (critter)            | 1 to 4     | 2.4 (0/10)    | 2.4 (0/10)   | 1.3 (0/10)   |
| Heavy Arms (maul)     | Kelp Lurker (common)           | 4 to 8     | 7.5 (0/10)    | 5.9 (0/10)   | 5.1 (0/10)   |
| Heavy Arms (maul)     | Drowned Sailor (common)        | 4 to 8     | 7.7 (0/10)    | 5.9 (0/10)   | 4.7 (0/10)   |
| Heavy Arms (maul)     | Storm Petrel (critter)         | 1 to 4     | 1.3 (0/10)    | 1.3 (0/10)   | 1.3 (0/10)   |
| Heavy Arms (maul)     | Barnacle Brute (common)        | 4 to 8     | 8.5 (0/10)    | 6.5 (0/10)   | 5.0 (0/10)   |
| Heavy Arms (maul)     | Razorbeak (common)             | 4 to 8     | 7.1 (0/10)    | 6.0 (0/10)   | 4.0 (0/10)   |
| Heavy Arms (maul)     | Coral Crawler (common)         | 4 to 8     | 5.9 (0/10)    | 5.8 (0/10)   | 4.8 (0/10)   |
| Heavy Arms (maul)     | Cave Shrieker (common)         | 4 to 8     | 4.4 (0/10)    | 3.4 (0/10)   | 2.4 (0/10)   |
| Heavy Arms (maul)     | Kingclaw (miniboss)            | 60 to 90   | never (10/10) | 82.7 (8/10)  | 69.9 (6/10)  |
| Archery (bow)         | Mireling (elite)               | 20 to 40   | 19.7 (0/10)   | 13.6 (0/10)  | 11.4 (0/10)  |
| Archery (bow)         | the Sea Hag's Crab (miniboss)  | 60 to 90   | 54.6 (0/10)   | 39.4 (0/10)  | 29.7 (0/10)  |
| Archery (bow)         | the Drowned Captain (miniboss) | 60 to 90   | 51.7 (0/10)   | 37.8 (0/10)  | 29.0 (0/10)  |
| Archery (bow)         | the Razorbeak Queen (miniboss) | 60 to 90   | 78.6 (0/10)   | 57.2 (0/10)  | 44.5 (0/10)  |
| Archery (bow)         | Old Coil (boss)                | 180 to 300 | 214.2 (0/10)  | 156.2 (0/10) | 119.3 (0/10) |
| Archery (bow)         | Reef Eel (common)              | 4 to 8     | 5.5 (0/10)    | 4.2 (0/10)   | 3.5 (0/10)   |
| Archery (bow)         | Jellyfloat (common)            | 4 to 8     | 4.2 (0/10)    | 3.4 (0/10)   | 2.9 (0/10)   |
| Archery (bow)         | Reef Shark (elite)             | 20 to 40   | 14.9 (0/10)   | 11.6 (0/10)  | 9.1 (0/10)   |
| Archery (bow)         | Coilback (elite)               | 20 to 40   | 22.2 (0/10)   | 17.4 (0/10)  | 13.8 (0/10)  |
| Archery (bow)         | Sand Hopper (critter)          | 1 to 4     | 1.9 (0/10)    | 1.4 (0/10)   | 1.4 (0/10)   |
| Archery (bow)         | Shore Otter (critter)          | 1 to 4     | 3.3 (0/10)    | 2.4 (0/10)   | 2.1 (0/10)   |
| Archery (bow)         | Shellback Tortoise (common)    | 4 to 8     | 5.0 (0/10)    | 3.7 (0/10)   | 3.4 (0/10)   |
| Archery (bow)         | Saltwisp (critter)             | 1 to 4     | 3.0 (0/10)    | 2.4 (0/10)   | 1.6 (0/10)   |
| Archery (bow)         | Dune Jackal (common)           | 4 to 8     | 6.8 (0/10)    | 5.0 (0/10)   | 4.1 (0/10)   |
| Archery (bow)         | Saltcrab (common)              | 4 to 8     | 5.3 (0/10)    | 4.4 (0/10)   | 3.5 (0/10)   |
| Archery (bow)         | Brine Slug (common)            | 4 to 8     | 4.9 (0/10)    | 3.6 (0/10)   | 3.0 (0/10)   |
| Archery (bow)         | Cliff Goat (common)            | 4 to 8     | 7.5 (0/10)    | 5.1 (0/10)   | 4.5 (0/10)   |
| Archery (bow)         | Gull Raider (critter)          | 1 to 4     | 3.4 (0/10)    | 2.6 (0/10)   | 2.2 (0/10)   |
| Archery (bow)         | Wreck Rat (critter)            | 1 to 4     | 2.9 (0/10)    | 2.2 (0/10)   | 1.6 (0/10)   |
| Archery (bow)         | Kelp Lurker (common)           | 4 to 8     | 5.5 (0/10)    | 4.1 (0/10)   | 3.4 (0/10)   |
| Archery (bow)         | Drowned Sailor (common)        | 4 to 8     | 5.8 (0/10)    | 4.6 (0/10)   | 3.4 (0/10)   |
| Archery (bow)         | Storm Petrel (critter)         | 1 to 4     | 2.8 (0/10)    | 2.2 (0/10)   | 2.2 (0/10)   |
| Archery (bow)         | Barnacle Brute (common)        | 4 to 8     | 5.6 (0/10)    | 4.4 (0/10)   | 3.6 (0/10)   |
| Archery (bow)         | Razorbeak (common)             | 4 to 8     | 8.0 (0/10)    | 6.9 (0/10)   | 4.4 (0/10)   |
| Archery (bow)         | Coral Crawler (common)         | 4 to 8     | 14.0 (0/10)   | 8.7 (0/10)   | 8.0 (0/10)   |
| Archery (bow)         | Cave Shrieker (common)         | 4 to 8     | 5.6 (0/10)    | 3.7 (0/10)   | 3.4 (0/10)   |
| Archery (bow)         | Kingclaw (miniboss)            | 60 to 90   | 89.8 (0/10)   | 62.2 (0/10)  | 51.0 (0/10)  |
| Unarmed (cloth wraps) | Mireling (elite)               | 20 to 40   | 25.0 (0/10)   | 18.7 (0/10)  | 14.6 (0/10)  |
| Unarmed (cloth wraps) | the Sea Hag's Crab (miniboss)  | 60 to 90   | 81.6 (0/10)   | 62.7 (0/10)  | 50.0 (0/10)  |
| Unarmed (cloth wraps) | the Drowned Captain (miniboss) | 60 to 90   | 89.4 (5/10)   | 65.2 (2/10)  | 49.0 (0/10)  |
| Unarmed (cloth wraps) | the Razorbeak Queen (miniboss) | 60 to 90   | 77.4 (1/10)   | 56.4 (0/10)  | 45.3 (0/10)  |
| Unarmed (cloth wraps) | Old Coil (boss)                | 180 to 300 | 223.3 (9/10)  | 184.2 (2/10) | 139.6 (0/10) |
| Unarmed (cloth wraps) | Reef Eel (common)              | 4 to 8     | 5.7 (0/10)    | 4.9 (0/10)   | 3.3 (0/10)   |
| Unarmed (cloth wraps) | Jellyfloat (common)            | 4 to 8     | 5.6 (0/10)    | 4.0 (0/10)   | 2.4 (0/10)   |
| Unarmed (cloth wraps) | Reef Shark (elite)             | 20 to 40   | 19.3 (0/10)   | 15.4 (0/10)  | 10.7 (0/10)  |
| Unarmed (cloth wraps) | Coilback (elite)               | 20 to 40   | 31.4 (0/10)   | 23.1 (0/10)  | 17.5 (0/10)  |
| Unarmed (cloth wraps) | Sand Hopper (critter)          | 1 to 4     | 1.5 (0/10)    | 1.5 (0/10)   | 0.5 (0/10)   |
| Unarmed (cloth wraps) | Shore Otter (critter)          | 1 to 4     | 4.5 (0/10)    | 2.7 (0/10)   | 2.2 (0/10)   |
| Unarmed (cloth wraps) | Shellback Tortoise (common)    | 4 to 8     | 5.6 (0/10)    | 4.7 (0/10)   | 2.8 (0/10)   |
| Unarmed (cloth wraps) | Saltwisp (critter)             | 1 to 4     | 2.8 (0/10)    | 2.4 (0/10)   | 2.1 (0/10)   |
| Unarmed (cloth wraps) | Dune Jackal (common)           | 4 to 8     | 5.8 (0/10)    | 4.8 (0/10)   | 4.0 (0/10)   |
| Unarmed (cloth wraps) | Saltcrab (common)              | 4 to 8     | 5.5 (0/10)    | 4.7 (0/10)   | 3.9 (0/10)   |
| Unarmed (cloth wraps) | Brine Slug (common)            | 4 to 8     | 5.2 (0/10)    | 4.3 (0/10)   | 2.8 (0/10)   |
| Unarmed (cloth wraps) | Cliff Goat (common)            | 4 to 8     | 6.3 (0/10)    | 5.1 (0/10)   | 4.3 (0/10)   |
| Unarmed (cloth wraps) | Gull Raider (critter)          | 1 to 4     | 2.3 (0/10)    | 1.9 (0/10)   | 1.9 (0/10)   |
| Unarmed (cloth wraps) | Wreck Rat (critter)            | 1 to 4     | 2.0 (0/10)    | 1.9 (0/10)   | 1.5 (0/10)   |
| Unarmed (cloth wraps) | Kelp Lurker (common)           | 4 to 8     | 5.6 (0/10)    | 4.7 (0/10)   | 4.0 (0/10)   |
| Unarmed (cloth wraps) | Drowned Sailor (common)        | 4 to 8     | 5.4 (0/10)    | 4.6 (0/10)   | 3.8 (0/10)   |
| Unarmed (cloth wraps) | Storm Petrel (critter)         | 1 to 4     | 1.9 (0/10)    | 1.9 (0/10)   | 0.5 (0/10)   |
| Unarmed (cloth wraps) | Barnacle Brute (common)        | 4 to 8     | 6.1 (0/10)    | 5.2 (0/10)   | 3.3 (0/10)   |
| Unarmed (cloth wraps) | Razorbeak (common)             | 4 to 8     | 7.6 (0/10)    | 6.7 (0/10)   | 4.2 (0/10)   |
| Unarmed (cloth wraps) | Coral Crawler (common)         | 4 to 8     | 5.9 (0/10)    | 5.0 (0/10)   | 4.0 (0/10)   |
| Unarmed (cloth wraps) | Cave Shrieker (common)         | 4 to 8     | 3.8 (0/10)    | 3.1 (0/10)   | 2.7 (0/10)   |
| Unarmed (cloth wraps) | Kingclaw (miniboss)            | 60 to 90   | 88.1 (0/10)   | 67.8 (0/10)  | 49.0 (0/10)  |
| Ember (fire)          | Mireling (elite)               | 20 to 40   | 21.7 (1/10)   | 15.5 (0/10)  | 11.9 (0/10)  |
| Ember (fire)          | the Sea Hag's Crab (miniboss)  | 60 to 90   | 59.7 (0/10)   | 43.0 (0/10)  | 32.0 (0/10)  |
| Ember (fire)          | the Drowned Captain (miniboss) | 60 to 90   | 60.6 (0/10)   | 43.5 (0/10)  | 32.8 (0/10)  |
| Ember (fire)          | the Razorbeak Queen (miniboss) | 60 to 90   | 72.3 (0/10)   | 52.3 (0/10)  | 40.9 (0/10)  |
| Ember (fire)          | Old Coil (boss)                | 180 to 300 | 227.3 (0/10)  | 161.8 (0/10) | 126.5 (0/10) |
| Ember (fire)          | Reef Eel (common)              | 4 to 8     | 5.3 (0/10)    | 4.2 (0/10)   | 3.4 (0/10)   |
| Ember (fire)          | Jellyfloat (common)            | 4 to 8     | 4.8 (0/10)    | 3.4 (0/10)   | 2.8 (0/10)   |
| Ember (fire)          | Reef Shark (elite)             | 20 to 40   | 17.3 (0/10)   | 12.7 (0/10)  | 10.1 (0/10)  |
| Ember (fire)          | Coilback (elite)               | 20 to 40   | 26.6 (1/10)   | 19.9 (1/10)  | 14.6 (1/10)  |
| Ember (fire)          | Sand Hopper (critter)          | 1 to 4     | 2.2 (0/10)    | 1.6 (0/10)   | 1.6 (0/10)   |
| Ember (fire)          | Shore Otter (critter)          | 1 to 4     | 2.8 (0/10)    | 2.6 (0/10)   | 2.5 (0/10)   |
| Ember (fire)          | Shellback Tortoise (common)    | 4 to 8     | 5.6 (0/10)    | 4.1 (0/10)   | 3.3 (0/10)   |
| Ember (fire)          | Saltwisp (critter)             | 1 to 4     | 2.8 (0/10)    | 2.4 (0/10)   | 1.6 (0/10)   |
| Ember (fire)          | Dune Jackal (common)           | 4 to 8     | 5.8 (0/10)    | 4.6 (0/10)   | 4.0 (0/10)   |
| Ember (fire)          | Saltcrab (common)              | 4 to 8     | 5.6 (0/10)    | 4.2 (0/10)   | 3.2 (0/10)   |
| Ember (fire)          | Brine Slug (common)            | 4 to 8     | 5.1 (0/10)    | 3.8 (0/10)   | 3.2 (0/10)   |
| Ember (fire)          | Cliff Goat (common)            | 4 to 8     | 6.1 (0/10)    | 4.8 (0/10)   | 4.2 (0/10)   |
| Ember (fire)          | Gull Raider (critter)          | 1 to 4     | 2.7 (0/10)    | 2.5 (0/10)   | 2.3 (0/10)   |
| Ember (fire)          | Wreck Rat (critter)            | 1 to 4     | 2.7 (0/10)    | 2.3 (0/10)   | 2.3 (0/10)   |
| Ember (fire)          | Kelp Lurker (common)           | 4 to 8     | 5.7 (0/10)    | 4.7 (0/10)   | 3.2 (0/10)   |
| Ember (fire)          | Drowned Sailor (common)        | 4 to 8     | 5.9 (0/10)    | 4.7 (0/10)   | 3.1 (0/10)   |
| Ember (fire)          | Storm Petrel (critter)         | 1 to 4     | 2.7 (0/10)    | 2.2 (0/10)   | 2.4 (0/10)   |
| Ember (fire)          | Barnacle Brute (common)        | 4 to 8     | 5.8 (0/10)    | 4.8 (0/10)   | 3.4 (0/10)   |
| Ember (fire)          | Razorbeak (common)             | 4 to 8     | 7.1 (0/10)    | 6.1 (0/10)   | 4.7 (0/10)   |
| Ember (fire)          | Coral Crawler (common)         | 4 to 8     | 9.9 (0/10)    | 8.7 (0/10)   | 6.5 (0/10)   |
| Ember (fire)          | Cave Shrieker (common)         | 4 to 8     | 4.4 (0/10)    | 3.7 (0/10)   | 3.1 (0/10)   |
| Ember (fire)          | Kingclaw (miniboss)            | 60 to 90   | 66.6 (0/10)   | 46.2 (0/10)  | 35.0 (0/10)  |
| Tide (water)          | Mireling (elite)               | 20 to 40   | 27.3 (1/10)   | 20.3 (0/10)  | 14.9 (0/10)  |
| Tide (water)          | the Sea Hag's Crab (miniboss)  | 60 to 90   | 70.2 (0/10)   | 49.8 (0/10)  | 40.0 (0/10)  |
| Tide (water)          | the Drowned Captain (miniboss) | 60 to 90   | 74.8 (1/10)   | 53.9 (0/10)  | 40.6 (0/10)  |
| Tide (water)          | the Razorbeak Queen (miniboss) | 60 to 90   | 89.6 (0/10)   | 64.9 (0/10)  | 48.2 (0/10)  |
| Tide (water)          | Old Coil (boss)                | 180 to 300 | never (1/10)  | 193.2 (2/10) | 148.5 (0/10) |
| Tide (water)          | Reef Eel (common)              | 4 to 8     | 6.8 (0/10)    | 5.1 (0/10)   | 4.2 (0/10)   |
| Tide (water)          | Jellyfloat (common)            | 4 to 8     | 5.6 (0/10)    | 4.1 (0/10)   | 3.6 (0/10)   |
| Tide (water)          | Reef Shark (elite)             | 20 to 40   | 19.9 (0/10)   | 14.4 (0/10)  | 11.8 (0/10)  |
| Tide (water)          | Coilback (elite)               | 20 to 40   | 32.4 (4/10)   | 23.2 (3/10)  | 19.2 (1/10)  |
| Tide (water)          | Sand Hopper (critter)          | 1 to 4     | 1.9 (0/10)    | 1.7 (0/10)   | 1.5 (0/10)   |
| Tide (water)          | Shore Otter (critter)          | 1 to 4     | 2.7 (0/10)    | 2.4 (0/10)   | 2.1 (0/10)   |
| Tide (water)          | Shellback Tortoise (common)    | 4 to 8     | 6.7 (0/10)    | 4.5 (0/10)   | 3.9 (0/10)   |
| Tide (water)          | Saltwisp (critter)             | 1 to 4     | 3.1 (0/10)    | 2.2 (0/10)   | 1.9 (0/10)   |
| Tide (water)          | Dune Jackal (common)           | 4 to 8     | 6.9 (0/10)    | 5.7 (0/10)   | 4.4 (0/10)   |
| Tide (water)          | Saltcrab (common)              | 4 to 8     | 7.0 (0/10)    | 4.9 (0/10)   | 3.9 (0/10)   |
| Tide (water)          | Brine Slug (common)            | 4 to 8     | 6.5 (0/10)    | 4.1 (0/10)   | 3.9 (0/10)   |
| Tide (water)          | Cliff Goat (common)            | 4 to 8     | 7.7 (0/10)    | 6.3 (0/10)   | 4.7 (0/10)   |
| Tide (water)          | Gull Raider (critter)          | 1 to 4     | 2.4 (0/10)    | 2.1 (0/10)   | 1.7 (0/10)   |
| Tide (water)          | Wreck Rat (critter)            | 1 to 4     | 2.7 (0/10)    | 2.0 (0/10)   | 2.0 (0/10)   |
| Tide (water)          | Kelp Lurker (common)           | 4 to 8     | 7.2 (0/10)    | 5.4 (0/10)   | 4.0 (0/10)   |
| Tide (water)          | Drowned Sailor (common)        | 4 to 8     | 7.4 (0/10)    | 5.5 (0/10)   | 4.0 (0/10)   |
| Tide (water)          | Storm Petrel (critter)         | 1 to 4     | 2.4 (0/10)    | 2.1 (0/10)   | 1.7 (0/10)   |
| Tide (water)          | Barnacle Brute (common)        | 4 to 8     | 7.5 (0/10)    | 6.0 (0/10)   | 4.3 (0/10)   |
| Tide (water)          | Razorbeak (common)             | 4 to 8     | 9.5 (0/10)    | 7.0 (0/10)   | 6.4 (0/10)   |
| Tide (water)          | Coral Crawler (common)         | 4 to 8     | 10.7 (0/10)   | 8.1 (0/10)   | 5.5 (0/10)   |
| Tide (water)          | Cave Shrieker (common)         | 4 to 8     | 5.2 (0/10)    | 4.3 (0/10)   | 3.3 (0/10)   |
| Tide (water)          | Kingclaw (miniboss)            | 60 to 90   | 71.8 (1/10)   | 52.1 (1/10)  | 42.4 (0/10)  |
| Stone (earth)         | Mireling (elite)               | 20 to 40   | 23.4 (0/10)   | 16.5 (0/10)  | 12.0 (0/10)  |
| Stone (earth)         | the Sea Hag's Crab (miniboss)  | 60 to 90   | 82.7 (5/10)   | 62.8 (1/10)  | 45.8 (0/10)  |
| Stone (earth)         | the Drowned Captain (miniboss) | 60 to 90   | 87.2 (3/10)   | 61.4 (0/10)  | 44.6 (1/10)  |
| Stone (earth)         | the Razorbeak Queen (miniboss) | 60 to 90   | 83.4 (1/10)   | 59.4 (0/10)  | 43.5 (0/10)  |
| Stone (earth)         | Old Coil (boss)                | 180 to 300 | never (7/10)  | 197.6 (8/10) | 145.9 (4/10) |
| Stone (earth)         | Reef Eel (common)              | 4 to 8     | 5.0 (0/10)    | 4.2 (0/10)   | 3.4 (0/10)   |
| Stone (earth)         | Jellyfloat (common)            | 4 to 8     | 4.3 (0/10)    | 3.2 (0/10)   | 2.6 (0/10)   |
| Stone (earth)         | Reef Shark (elite)             | 20 to 40   | 21.0 (0/10)   | 15.6 (0/10)  | 10.7 (0/10)  |
| Stone (earth)         | Coilback (elite)               | 20 to 40   | 32.0 (3/10)   | 23.2 (1/10)  | 16.8 (0/10)  |
| Stone (earth)         | Sand Hopper (critter)          | 1 to 4     | 0.9 (0/10)    | 0.9 (0/10)   | 0.4 (0/10)   |
| Stone (earth)         | Shore Otter (critter)          | 1 to 4     | 1.5 (0/10)    | 1.5 (0/10)   | 0.9 (0/10)   |
| Stone (earth)         | Shellback Tortoise (common)    | 4 to 8     | 5.3 (0/10)    | 3.9 (0/10)   | 3.5 (0/10)   |
| Stone (earth)         | Saltwisp (critter)             | 1 to 4     | 1.5 (0/10)    | 0.9 (0/10)   | 0.9 (0/10)   |
| Stone (earth)         | Dune Jackal (common)           | 4 to 8     | 5.8 (0/10)    | 4.3 (0/10)   | 3.3 (0/10)   |
| Stone (earth)         | Saltcrab (common)              | 4 to 8     | 5.7 (0/10)    | 4.2 (0/10)   | 3.7 (0/10)   |
| Stone (earth)         | Brine Slug (common)            | 4 to 8     | 5.5 (0/10)    | 3.7 (0/10)   | 3.0 (0/10)   |
| Stone (earth)         | Cliff Goat (common)            | 4 to 8     | 6.2 (0/10)    | 4.6 (0/10)   | 3.5 (0/10)   |
| Stone (earth)         | Gull Raider (critter)          | 1 to 4     | 1.5 (0/10)    | 0.9 (0/10)   | 0.9 (0/10)   |
| Stone (earth)         | Wreck Rat (critter)            | 1 to 4     | 1.5 (0/10)    | 0.9 (0/10)   | 0.9 (0/10)   |
| Stone (earth)         | Kelp Lurker (common)           | 4 to 8     | 6.4 (0/10)    | 4.3 (0/10)   | 3.4 (0/10)   |
| Stone (earth)         | Drowned Sailor (common)        | 4 to 8     | 6.4 (0/10)    | 4.3 (0/10)   | 3.3 (0/10)   |
| Stone (earth)         | Storm Petrel (critter)         | 1 to 4     | 0.9 (0/10)    | 0.9 (0/10)   | 0.9 (0/10)   |
| Stone (earth)         | Barnacle Brute (common)        | 4 to 8     | 5.6 (0/10)    | 4.6 (0/10)   | 3.7 (0/10)   |
| Stone (earth)         | Razorbeak (common)             | 4 to 8     | 5.1 (0/10)    | 3.9 (0/10)   | 3.2 (0/10)   |
| Stone (earth)         | Coral Crawler (common)         | 4 to 8     | 5.4 (0/10)    | 3.9 (0/10)   | 3.4 (0/10)   |
| Stone (earth)         | Cave Shrieker (common)         | 4 to 8     | 3.3 (0/10)    | 2.1 (0/10)   | 1.5 (0/10)   |
| Stone (earth)         | Kingclaw (miniboss)            | 60 to 90   | 86.6 (5/10)   | 62.7 (5/10)  | 42.0 (4/10)  |

## Ironvale at tier 4 par (POW-M8-08 part A)

Ironvale's roster met alone by every build at rank 30 in tier 4 gear, the region's par. The main report leaves these out, as it has no build that high.

**At tier 4 par:** 165 of 192 tier 4 cells inside the target band (0.75 s of give). The avatar fell in 116 of 1920 fights. The Rimeback is tier 5 and is shown for reference.

| Build                 | Creature                  | Target s | Tier 4        | Band |
| --------------------- | ------------------------- | -------- | ------------- | ---- |
| Blades (sword)        | Hill Pony (critter)       | 1 to 4   | 2.6 (0/10)    | ok   |
| Blades (sword)        | Fell Ibex (critter)       | 1 to 4   | 2.2 (0/10)    | ok   |
| Blades (sword)        | Rock Beetle (common)      | 4 to 8   | 5.4 (0/10)    | ok   |
| Blades (sword)        | Fell Wolf (common)        | 4 to 8   | 4.1 (0/10)    | ok   |
| Blades (sword)        | Glowworm Grub (critter)   | 1 to 4   | 1.0 (0/10)    | ok   |
| Blades (sword)        | Ore Hound (common)        | 4 to 8   | 3.6 (0/10)    | ok   |
| Blades (sword)        | Tunnel Rat (critter)      | 1 to 4   | 1.0 (0/10)    | ok   |
| Blades (sword)        | Soot Bat (critter)        | 1 to 4   | 1.0 (0/10)    | ok   |
| Blades (sword)        | Scree Snake (common)      | 4 to 8   | 4.1 (0/10)    | ok   |
| Blades (sword)        | Gravel Golem (common)     | 4 to 8   | 5.9 (0/10)    | ok   |
| Blades (sword)        | Ashhawk (common)          | 4 to 8   | 3.8 (0/10)    | ok   |
| Blades (sword)        | Furnace Toad (common)     | 4 to 8   | 5.6 (0/10)    | ok   |
| Blades (sword)        | Ember Sprite (common)     | 4 to 8   | 4.2 (0/10)    | ok   |
| Blades (sword)        | Sulfur Slime (critter)    | 1 to 4   | 2.2 (0/10)    | ok   |
| Blades (sword)        | Crag Bear (common)        | 4 to 8   | 6.5 (0/10)    | ok   |
| Blades (sword)        | Stone Sentinel (common)   | 4 to 8   | 6.1 (0/10)    | ok   |
| Blades (sword)        | Rimeback (elite)          | 20 to 40 | 30.6 (0/10)   | ok   |
| Blades (sword)        | Tunnel Crawler (common)   | 4 to 8   | 5.0 (0/10)    | ok   |
| Blades (sword)        | Deep Shrieker (common)    | 4 to 8   | 4.5 (0/10)    | ok   |
| Blades (sword)        | Cinderwing (miniboss)     | 60 to 90 | 64.1 (0/10)   | ok   |
| Blades (sword)        | the Firedamp (miniboss)   | 60 to 90 | 60.6 (3/10)   | ok   |
| Blades (sword)        | Firedamp Drift (common)   | 4 to 8   | 5.9 (0/10)    | ok   |
| Blades (sword)        | Clatterjaw (miniboss)     | 60 to 90 | 63.8 (0/10)   | ok   |
| Blades (sword)        | the Slag Golem (miniboss) | 60 to 90 | 154.7 (6/10)  | out  |
| Blades (sword)        | the Gatekeeper (miniboss) | 60 to 90 | 83.9 (6/10)   | ok   |
| Polearms (spear)      | Hill Pony (critter)       | 1 to 4   | 2.2 (0/10)    | ok   |
| Polearms (spear)      | Fell Ibex (critter)       | 1 to 4   | 2.1 (0/10)    | ok   |
| Polearms (spear)      | Rock Beetle (common)      | 4 to 8   | 4.3 (0/10)    | ok   |
| Polearms (spear)      | Fell Wolf (common)        | 4 to 8   | 4.4 (0/10)    | ok   |
| Polearms (spear)      | Glowworm Grub (critter)   | 1 to 4   | 0.8 (0/10)    | ok   |
| Polearms (spear)      | Ore Hound (common)        | 4 to 8   | 4.4 (0/10)    | ok   |
| Polearms (spear)      | Tunnel Rat (critter)      | 1 to 4   | 1.5 (0/10)    | ok   |
| Polearms (spear)      | Soot Bat (critter)        | 1 to 4   | 1.5 (0/10)    | ok   |
| Polearms (spear)      | Scree Snake (common)      | 4 to 8   | 5.0 (0/10)    | ok   |
| Polearms (spear)      | Gravel Golem (common)     | 4 to 8   | 5.1 (0/10)    | ok   |
| Polearms (spear)      | Ashhawk (common)          | 4 to 8   | 3.9 (0/10)    | ok   |
| Polearms (spear)      | Furnace Toad (common)     | 4 to 8   | 5.8 (0/10)    | ok   |
| Polearms (spear)      | Ember Sprite (common)     | 4 to 8   | 3.7 (0/10)    | ok   |
| Polearms (spear)      | Sulfur Slime (critter)    | 1 to 4   | 1.5 (0/10)    | ok   |
| Polearms (spear)      | Crag Bear (common)        | 4 to 8   | 5.0 (0/10)    | ok   |
| Polearms (spear)      | Stone Sentinel (common)   | 4 to 8   | 4.6 (0/10)    | ok   |
| Polearms (spear)      | Rimeback (elite)          | 20 to 40 | 30.9 (0/10)   | ok   |
| Polearms (spear)      | Tunnel Crawler (common)   | 4 to 8   | 5.4 (0/10)    | ok   |
| Polearms (spear)      | Deep Shrieker (common)    | 4 to 8   | 4.3 (0/10)    | ok   |
| Polearms (spear)      | Cinderwing (miniboss)     | 60 to 90 | 54.9 (0/10)   | out  |
| Polearms (spear)      | the Firedamp (miniboss)   | 60 to 90 | 57.3 (2/10)   | out  |
| Polearms (spear)      | Firedamp Drift (common)   | 4 to 8   | 4.4 (0/10)    | ok   |
| Polearms (spear)      | Clatterjaw (miniboss)     | 60 to 90 | 84.6 (1/10)   | ok   |
| Polearms (spear)      | the Slag Golem (miniboss) | 60 to 90 | never (10/10) | out  |
| Polearms (spear)      | the Gatekeeper (miniboss) | 60 to 90 | 82.6 (3/10)   | ok   |
| Heavy Arms (maul)     | Hill Pony (critter)       | 1 to 4   | 2.4 (0/10)    | ok   |
| Heavy Arms (maul)     | Fell Ibex (critter)       | 1 to 4   | 2.4 (0/10)    | ok   |
| Heavy Arms (maul)     | Rock Beetle (common)      | 4 to 8   | 6.6 (0/10)    | ok   |
| Heavy Arms (maul)     | Fell Wolf (common)        | 4 to 8   | 5.9 (0/10)    | ok   |
| Heavy Arms (maul)     | Glowworm Grub (critter)   | 1 to 4   | 1.3 (0/10)    | ok   |
| Heavy Arms (maul)     | Ore Hound (common)        | 4 to 8   | 5.7 (0/10)    | ok   |
| Heavy Arms (maul)     | Tunnel Rat (critter)      | 1 to 4   | 1.3 (0/10)    | ok   |
| Heavy Arms (maul)     | Soot Bat (critter)        | 1 to 4   | 1.3 (0/10)    | ok   |
| Heavy Arms (maul)     | Scree Snake (common)      | 4 to 8   | 6.0 (0/10)    | ok   |
| Heavy Arms (maul)     | Gravel Golem (common)     | 4 to 8   | 7.7 (0/10)    | ok   |
| Heavy Arms (maul)     | Ashhawk (common)          | 4 to 8   | 4.9 (0/10)    | ok   |
| Heavy Arms (maul)     | Furnace Toad (common)     | 4 to 8   | 6.5 (0/10)    | ok   |
| Heavy Arms (maul)     | Ember Sprite (common)     | 4 to 8   | 5.4 (0/10)    | ok   |
| Heavy Arms (maul)     | Sulfur Slime (critter)    | 1 to 4   | 2.4 (0/10)    | ok   |
| Heavy Arms (maul)     | Crag Bear (common)        | 4 to 8   | 7.8 (0/10)    | ok   |
| Heavy Arms (maul)     | Stone Sentinel (common)   | 4 to 8   | 7.4 (0/10)    | ok   |
| Heavy Arms (maul)     | Rimeback (elite)          | 20 to 40 | 45.2 (8/10)   | out  |
| Heavy Arms (maul)     | Tunnel Crawler (common)   | 4 to 8   | 5.8 (0/10)    | ok   |
| Heavy Arms (maul)     | Deep Shrieker (common)    | 4 to 8   | 6.3 (0/10)    | ok   |
| Heavy Arms (maul)     | Cinderwing (miniboss)     | 60 to 90 | 88.2 (6/10)   | ok   |
| Heavy Arms (maul)     | the Firedamp (miniboss)   | 60 to 90 | 83.1 (4/10)   | ok   |
| Heavy Arms (maul)     | Firedamp Drift (common)   | 4 to 8   | 6.1 (0/10)    | ok   |
| Heavy Arms (maul)     | Clatterjaw (miniboss)     | 60 to 90 | 100.0 (5/10)  | out  |
| Heavy Arms (maul)     | the Slag Golem (miniboss) | 60 to 90 | never (9/10)  | out  |
| Heavy Arms (maul)     | the Gatekeeper (miniboss) | 60 to 90 | 100.9 (0/10)  | out  |
| Archery (bow)         | Hill Pony (critter)       | 1 to 4   | 2.7 (0/10)    | ok   |
| Archery (bow)         | Fell Ibex (critter)       | 1 to 4   | 2.2 (0/10)    | ok   |
| Archery (bow)         | Rock Beetle (common)      | 4 to 8   | 3.6 (0/10)    | ok   |
| Archery (bow)         | Fell Wolf (common)        | 4 to 8   | 4.8 (0/10)    | ok   |
| Archery (bow)         | Glowworm Grub (critter)   | 1 to 4   | 1.8 (0/10)    | ok   |
| Archery (bow)         | Ore Hound (common)        | 4 to 8   | 4.0 (0/10)    | ok   |
| Archery (bow)         | Tunnel Rat (critter)      | 1 to 4   | 1.8 (0/10)    | ok   |
| Archery (bow)         | Soot Bat (critter)        | 1 to 4   | 2.7 (0/10)    | ok   |
| Archery (bow)         | Scree Snake (common)      | 4 to 8   | 4.6 (0/10)    | ok   |
| Archery (bow)         | Gravel Golem (common)     | 4 to 8   | 4.4 (0/10)    | ok   |
| Archery (bow)         | Ashhawk (common)          | 4 to 8   | 7.0 (0/10)    | ok   |
| Archery (bow)         | Furnace Toad (common)     | 4 to 8   | 5.2 (0/10)    | ok   |
| Archery (bow)         | Ember Sprite (common)     | 4 to 8   | 5.3 (0/10)    | ok   |
| Archery (bow)         | Sulfur Slime (critter)    | 1 to 4   | 2.1 (0/10)    | ok   |
| Archery (bow)         | Crag Bear (common)        | 4 to 8   | 4.5 (0/10)    | ok   |
| Archery (bow)         | Stone Sentinel (common)   | 4 to 8   | 3.7 (0/10)    | ok   |
| Archery (bow)         | Rimeback (elite)          | 20 to 40 | 23.0 (1/10)   | ok   |
| Archery (bow)         | Tunnel Crawler (common)   | 4 to 8   | 8.7 (0/10)    | ok   |
| Archery (bow)         | Deep Shrieker (common)    | 4 to 8   | 4.4 (0/10)    | ok   |
| Archery (bow)         | Cinderwing (miniboss)     | 60 to 90 | 47.3 (0/10)   | out  |
| Archery (bow)         | the Firedamp (miniboss)   | 60 to 90 | 45.0 (0/10)   | out  |
| Archery (bow)         | Firedamp Drift (common)   | 4 to 8   | 4.7 (0/10)    | ok   |
| Archery (bow)         | Clatterjaw (miniboss)     | 60 to 90 | 43.6 (0/10)   | out  |
| Archery (bow)         | the Slag Golem (miniboss) | 60 to 90 | 180.5 (5/10)  | out  |
| Archery (bow)         | the Gatekeeper (miniboss) | 60 to 90 | 49.7 (0/10)   | out  |
| Unarmed (cloth wraps) | Hill Pony (critter)       | 1 to 4   | 2.4 (0/10)    | ok   |
| Unarmed (cloth wraps) | Fell Ibex (critter)       | 1 to 4   | 2.1 (0/10)    | ok   |
| Unarmed (cloth wraps) | Rock Beetle (common)      | 4 to 8   | 4.8 (0/10)    | ok   |
| Unarmed (cloth wraps) | Fell Wolf (common)        | 4 to 8   | 4.5 (0/10)    | ok   |
| Unarmed (cloth wraps) | Glowworm Grub (critter)   | 1 to 4   | 1.6 (0/10)    | ok   |
| Unarmed (cloth wraps) | Ore Hound (common)        | 4 to 8   | 3.9 (0/10)    | ok   |
| Unarmed (cloth wraps) | Tunnel Rat (critter)      | 1 to 4   | 1.5 (0/10)    | ok   |
| Unarmed (cloth wraps) | Soot Bat (critter)        | 1 to 4   | 1.8 (0/10)    | ok   |
| Unarmed (cloth wraps) | Scree Snake (common)      | 4 to 8   | 3.7 (0/10)    | ok   |
| Unarmed (cloth wraps) | Gravel Golem (common)     | 4 to 8   | 5.2 (0/10)    | ok   |
| Unarmed (cloth wraps) | Ashhawk (common)          | 4 to 8   | 5.3 (0/10)    | ok   |
| Unarmed (cloth wraps) | Furnace Toad (common)     | 4 to 8   | 5.9 (0/10)    | ok   |
| Unarmed (cloth wraps) | Ember Sprite (common)     | 4 to 8   | 3.5 (0/10)    | ok   |
| Unarmed (cloth wraps) | Sulfur Slime (critter)    | 1 to 4   | 2.0 (0/10)    | ok   |
| Unarmed (cloth wraps) | Crag Bear (common)        | 4 to 8   | 6.0 (0/10)    | ok   |
| Unarmed (cloth wraps) | Stone Sentinel (common)   | 4 to 8   | 5.7 (0/10)    | ok   |
| Unarmed (cloth wraps) | Rimeback (elite)          | 20 to 40 | 30.9 (0/10)   | ok   |
| Unarmed (cloth wraps) | Tunnel Crawler (common)   | 4 to 8   | 4.9 (0/10)    | ok   |
| Unarmed (cloth wraps) | Deep Shrieker (common)    | 4 to 8   | 4.9 (0/10)    | ok   |
| Unarmed (cloth wraps) | Cinderwing (miniboss)     | 60 to 90 | 59.5 (0/10)   | ok   |
| Unarmed (cloth wraps) | the Firedamp (miniboss)   | 60 to 90 | 50.6 (2/10)   | out  |
| Unarmed (cloth wraps) | Firedamp Drift (common)   | 4 to 8   | 5.4 (0/10)    | ok   |
| Unarmed (cloth wraps) | Clatterjaw (miniboss)     | 60 to 90 | 60.4 (0/10)   | ok   |
| Unarmed (cloth wraps) | the Slag Golem (miniboss) | 60 to 90 | 144.9 (3/10)  | out  |
| Unarmed (cloth wraps) | the Gatekeeper (miniboss) | 60 to 90 | 68.0 (5/10)   | ok   |
| Ember (fire)          | Hill Pony (critter)       | 1 to 4   | 2.5 (0/10)    | ok   |
| Ember (fire)          | Fell Ibex (critter)       | 1 to 4   | 2.4 (0/10)    | ok   |
| Ember (fire)          | Rock Beetle (common)      | 4 to 8   | 4.3 (0/10)    | ok   |
| Ember (fire)          | Fell Wolf (common)        | 4 to 8   | 4.6 (0/10)    | ok   |
| Ember (fire)          | Glowworm Grub (critter)   | 1 to 4   | 2.1 (0/10)    | ok   |
| Ember (fire)          | Ore Hound (common)        | 4 to 8   | 4.0 (0/10)    | ok   |
| Ember (fire)          | Tunnel Rat (critter)      | 1 to 4   | 2.3 (0/10)    | ok   |
| Ember (fire)          | Soot Bat (critter)        | 1 to 4   | 2.4 (0/10)    | ok   |
| Ember (fire)          | Scree Snake (common)      | 4 to 8   | 4.7 (0/10)    | ok   |
| Ember (fire)          | Gravel Golem (common)     | 4 to 8   | 4.8 (0/10)    | ok   |
| Ember (fire)          | Ashhawk (common)          | 4 to 8   | 5.8 (0/10)    | ok   |
| Ember (fire)          | Furnace Toad (common)     | 4 to 8   | 5.5 (0/10)    | ok   |
| Ember (fire)          | Ember Sprite (common)     | 4 to 8   | 3.9 (0/10)    | ok   |
| Ember (fire)          | Sulfur Slime (critter)    | 1 to 4   | 2.1 (0/10)    | ok   |
| Ember (fire)          | Crag Bear (common)        | 4 to 8   | 4.4 (0/10)    | ok   |
| Ember (fire)          | Stone Sentinel (common)   | 4 to 8   | 4.6 (0/10)    | ok   |
| Ember (fire)          | Rimeback (elite)          | 20 to 40 | 26.3 (1/10)   | ok   |
| Ember (fire)          | Tunnel Crawler (common)   | 4 to 8   | 7.6 (0/10)    | ok   |
| Ember (fire)          | Deep Shrieker (common)    | 4 to 8   | 4.8 (0/10)    | ok   |
| Ember (fire)          | Cinderwing (miniboss)     | 60 to 90 | 44.5 (2/10)   | out  |
| Ember (fire)          | the Firedamp (miniboss)   | 60 to 90 | 91.6 (6/10)   | out  |
| Ember (fire)          | Firedamp Drift (common)   | 4 to 8   | 7.4 (0/10)    | ok   |
| Ember (fire)          | Clatterjaw (miniboss)     | 60 to 90 | 43.8 (0/10)   | out  |
| Ember (fire)          | the Slag Golem (miniboss) | 60 to 90 | 225.6 (7/10)  | out  |
| Ember (fire)          | the Gatekeeper (miniboss) | 60 to 90 | 73.5 (0/10)   | ok   |
| Tide (water)          | Hill Pony (critter)       | 1 to 4   | 2.4 (0/10)    | ok   |
| Tide (water)          | Fell Ibex (critter)       | 1 to 4   | 2.9 (0/10)    | ok   |
| Tide (water)          | Rock Beetle (common)      | 4 to 8   | 4.9 (0/10)    | ok   |
| Tide (water)          | Fell Wolf (common)        | 4 to 8   | 5.8 (0/10)    | ok   |
| Tide (water)          | Glowworm Grub (critter)   | 1 to 4   | 2.1 (0/10)    | ok   |
| Tide (water)          | Ore Hound (common)        | 4 to 8   | 4.3 (0/10)    | ok   |
| Tide (water)          | Tunnel Rat (critter)      | 1 to 4   | 2.0 (0/10)    | ok   |
| Tide (water)          | Soot Bat (critter)        | 1 to 4   | 2.1 (0/10)    | ok   |
| Tide (water)          | Scree Snake (common)      | 4 to 8   | 5.2 (0/10)    | ok   |
| Tide (water)          | Gravel Golem (common)     | 4 to 8   | 5.5 (0/10)    | ok   |
| Tide (water)          | Ashhawk (common)          | 4 to 8   | 5.8 (0/10)    | ok   |
| Tide (water)          | Furnace Toad (common)     | 4 to 8   | 6.2 (0/10)    | ok   |
| Tide (water)          | Ember Sprite (common)     | 4 to 8   | 6.1 (0/10)    | ok   |
| Tide (water)          | Sulfur Slime (critter)    | 1 to 4   | 2.0 (0/10)    | ok   |
| Tide (water)          | Crag Bear (common)        | 4 to 8   | 4.8 (0/10)    | ok   |
| Tide (water)          | Stone Sentinel (common)   | 4 to 8   | 4.7 (1/10)    | ok   |
| Tide (water)          | Rimeback (elite)          | 20 to 40 | 29.3 (2/10)   | ok   |
| Tide (water)          | Tunnel Crawler (common)   | 4 to 8   | 8.9 (0/10)    | out  |
| Tide (water)          | Deep Shrieker (common)    | 4 to 8   | 5.0 (0/10)    | ok   |
| Tide (water)          | Cinderwing (miniboss)     | 60 to 90 | 54.7 (0/10)   | out  |
| Tide (water)          | the Firedamp (miniboss)   | 60 to 90 | 64.3 (4/10)   | ok   |
| Tide (water)          | Firedamp Drift (common)   | 4 to 8   | 5.5 (0/10)    | ok   |
| Tide (water)          | Clatterjaw (miniboss)     | 60 to 90 | 51.5 (0/10)   | out  |
| Tide (water)          | the Slag Golem (miniboss) | 60 to 90 | 62.9 (4/10)   | ok   |
| Tide (water)          | the Gatekeeper (miniboss) | 60 to 90 | 87.6 (2/10)   | ok   |
| Stone (earth)         | Hill Pony (critter)       | 1 to 4   | 1.5 (0/10)    | ok   |
| Stone (earth)         | Fell Ibex (critter)       | 1 to 4   | 1.5 (0/10)    | ok   |
| Stone (earth)         | Rock Beetle (common)      | 4 to 8   | 4.7 (0/10)    | ok   |
| Stone (earth)         | Fell Wolf (common)        | 4 to 8   | 3.8 (0/10)    | ok   |
| Stone (earth)         | Glowworm Grub (critter)   | 1 to 4   | 0.9 (0/10)    | ok   |
| Stone (earth)         | Ore Hound (common)        | 4 to 8   | 3.3 (0/10)    | ok   |
| Stone (earth)         | Tunnel Rat (critter)      | 1 to 4   | 0.9 (0/10)    | ok   |
| Stone (earth)         | Soot Bat (critter)        | 1 to 4   | 0.9 (0/10)    | ok   |
| Stone (earth)         | Scree Snake (common)      | 4 to 8   | 3.5 (0/10)    | ok   |
| Stone (earth)         | Gravel Golem (common)     | 4 to 8   | 5.5 (0/10)    | ok   |
| Stone (earth)         | Ashhawk (common)          | 4 to 8   | 3.5 (0/10)    | ok   |
| Stone (earth)         | Furnace Toad (common)     | 4 to 8   | 4.8 (0/10)    | ok   |
| Stone (earth)         | Ember Sprite (common)     | 4 to 8   | 2.7 (0/10)    | out  |
| Stone (earth)         | Sulfur Slime (critter)    | 1 to 4   | 1.5 (0/10)    | ok   |
| Stone (earth)         | Crag Bear (common)        | 4 to 8   | 5.5 (0/10)    | ok   |
| Stone (earth)         | Stone Sentinel (common)   | 4 to 8   | 5.8 (0/10)    | ok   |
| Stone (earth)         | Rimeback (elite)          | 20 to 40 | 26.0 (3/10)   | ok   |
| Stone (earth)         | Tunnel Crawler (common)   | 4 to 8   | 5.2 (0/10)    | ok   |
| Stone (earth)         | Deep Shrieker (common)    | 4 to 8   | 2.7 (0/10)    | out  |
| Stone (earth)         | Cinderwing (miniboss)     | 60 to 90 | 56.5 (3/10)   | out  |
| Stone (earth)         | the Firedamp (miniboss)   | 60 to 90 | 52.6 (6/10)   | out  |
| Stone (earth)         | Firedamp Drift (common)   | 4 to 8   | 4.0 (0/10)    | ok   |
| Stone (earth)         | Clatterjaw (miniboss)     | 60 to 90 | 55.3 (1/10)   | out  |
| Stone (earth)         | the Slag Golem (miniboss) | 60 to 90 | 150.7 (9/10)  | out  |
| Stone (earth)         | the Gatekeeper (miniboss) | 60 to 90 | 67.6 (1/10)   | ok   |

## Technique lines (POW-M8-09B)

One cast at rank 30 in tier 4 gear on a Mireling that stands still, with the damage its statuses do over the next 10 s, beside the band 15 technique of the same skill. Cost is in whole points.

| Technique        | Band | Damage in 10 s | Cost       | Damage per 100 | Cooldown |
| ---------------- | ---- | -------------- | ---------- | -------------- | -------- |
| blades_rend      | 30   | 47             | 35 Stamina | 134.3          | 3.0 s    |
| blades_crosscut  | 15   | 44             | 30 Stamina | 146.7          | 2.0 s    |
| heavy_quake      | 30   | 57             | 55 Stamina | 103.6          | 5.0 s    |
| heavy_whirl      | 15   | 40             | 50 Stamina | 80.0           | 4.0 s    |
| polearms_vault   | 30   | 37             | 40 Stamina | 92.5           | 4.0 s    |
| polearms_sweep   | 15   | 32             | 30 Stamina | 106.7          | 2.3 s    |
| archery_pinning  | 30   | 38             | 40 Stamina | 95.0           | 4.0 s    |
| archery_scatter  | 15   | 17             | 40 Stamina | 42.5           | 3.0 s    |
| ember_fire_field | 30   | 20             | 55 Focus   | 36.4           | 8.0 s    |
| ember_flame_ring | 15   | 34             | 45 Focus   | 75.6           | 5.0 s    |
| tide_bubble      | 30   | 11             | 40 Focus   | 27.5           | 4.0 s    |
| tide_undertow    | 15   | 24             | 40 Focus   | 60.0           | 4.0 s    |
| gale_cyclone     | 30   | 19             | 50 Focus   | 38.0           | 6.0 s    |
| gale_gust        | 0    | 13             | 25 Focus   | 52.0           | 2.0 s    |

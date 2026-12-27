# Fight simulator: tiers 3 and 4

Made by `npm run fight-sim -- --tier34` (POW-M8-09A). Do not edit by hand. 20 seeds per cell. Each tier 3 creature with a role, met alone by every build at the par rank of tiers 2, 3 and 4 (15, 22, 30) in that tier's gear (`tools/fight-sim/builds.ts`). Each cell is the median time to kill in seconds, then fights lost over fights. Magic builds cast their tier 2 spells at tiers 2 and 3; at tier 4 (rank 30) Ember and Tide add their rank 30 spell (POW-M8-09B).

**At tier 3 par:** 202 of 240 cells inside the target band (0.75 s of give). The avatar fell in 64 of 4800 fights.

| Build                 | Creature                       | Target s   | Tier 2        | Tier 3       | Tier 4       |
| --------------------- | ------------------------------ | ---------- | ------------- | ------------ | ------------ |
| Blades (sword)        | Mireling (elite)               | 20 to 40   | 24.5 (0/20)   | 17.3 (0/20)  | 13.4 (0/20)  |
| Blades (sword)        | the Sea Hag's Crab (miniboss)  | 60 to 90   | 81.3 (4/20)   | 65.0 (1/20)  | 51.5 (0/20)  |
| Blades (sword)        | the Drowned Captain (miniboss) | 60 to 90   | 93.3 (6/20)   | 65.7 (1/20)  | 50.9 (0/20)  |
| Blades (sword)        | the Razorbeak Queen (miniboss) | 60 to 90   | 84.7 (0/20)   | 60.3 (0/20)  | 49.2 (0/20)  |
| Blades (sword)        | Old Coil (boss)                | 180 to 300 | never (9/20)  | 197.2 (6/20) | 154.5 (1/20) |
| Blades (sword)        | Reef Eel (common)              | 4 to 8     | 5.3 (0/20)    | 4.2 (0/20)   | 3.8 (0/20)   |
| Blades (sword)        | Jellyfloat (common)            | 4 to 8     | 5.0 (0/20)    | 4.4 (0/20)   | 3.7 (0/20)   |
| Blades (sword)        | Reef Shark (elite)             | 20 to 40   | 20.3 (0/20)   | 14.7 (0/20)  | 12.6 (0/20)  |
| Blades (sword)        | Coilback (elite)               | 20 to 40   | 31.7 (1/20)   | 23.8 (0/20)  | 17.4 (0/20)  |
| Blades (sword)        | Sand Hopper (critter)          | 1 to 4     | 1.0 (0/20)    | 1.0 (0/20)   | 0.6 (0/20)   |
| Blades (sword)        | Shore Otter (critter)          | 1 to 4     | 3.3 (0/20)    | 2.8 (0/20)   | 2.3 (0/20)   |
| Blades (sword)        | Shellback Tortoise (common)    | 4 to 8     | 5.9 (0/20)    | 4.7 (0/20)   | 4.4 (0/20)   |
| Blades (sword)        | Saltwisp (critter)             | 1 to 4     | 3.0 (0/20)    | 2.6 (0/20)   | 2.2 (0/20)   |
| Blades (sword)        | Dune Jackal (common)           | 4 to 8     | 6.1 (0/20)    | 4.1 (0/20)   | 3.3 (0/20)   |
| Blades (sword)        | Saltcrab (common)              | 4 to 8     | 6.8 (0/20)    | 4.8 (0/20)   | 4.3 (0/20)   |
| Blades (sword)        | Brine Slug (common)            | 4 to 8     | 5.8 (0/20)    | 4.8 (0/20)   | 4.3 (0/20)   |
| Blades (sword)        | Cliff Goat (common)            | 4 to 8     | 5.6 (0/20)    | 4.1 (0/20)   | 3.7 (0/20)   |
| Blades (sword)        | Gull Raider (critter)          | 1 to 4     | 2.6 (0/20)    | 2.1 (0/20)   | 1.7 (0/20)   |
| Blades (sword)        | Wreck Rat (critter)            | 1 to 4     | 1.6 (0/20)    | 1.0 (0/20)   | 1.0 (0/20)   |
| Blades (sword)        | Kelp Lurker (common)           | 4 to 8     | 6.3 (0/20)    | 4.9 (0/20)   | 4.4 (0/20)   |
| Blades (sword)        | Drowned Sailor (common)        | 4 to 8     | 6.9 (0/20)    | 4.8 (0/20)   | 4.4 (0/20)   |
| Blades (sword)        | Storm Petrel (critter)         | 1 to 4     | 1.0 (0/20)    | 1.0 (0/20)   | 0.6 (0/20)   |
| Blades (sword)        | Barnacle Brute (common)        | 4 to 8     | 5.9 (0/20)    | 5.3 (0/20)   | 4.4 (0/20)   |
| Blades (sword)        | Razorbeak (common)             | 4 to 8     | 5.7 (0/20)    | 4.2 (0/20)   | 3.8 (0/20)   |
| Blades (sword)        | Coral Crawler (common)         | 4 to 8     | 6.0 (0/20)    | 5.1 (0/20)   | 4.9 (0/20)   |
| Blades (sword)        | Cave Shrieker (common)         | 4 to 8     | 4.0 (0/20)    | 3.3 (0/20)   | 3.0 (0/20)   |
| Blades (sword)        | Kingclaw (miniboss)            | 60 to 90   | 92.6 (9/20)   | 64.6 (5/20)  | 46.7 (1/20)  |
| Blades (sword)        | Cellar Cat (critter)           | 1 to 4     | 3.7 (0/20)    | 2.9 (0/20)   | 2.8 (0/20)   |
| Blades (sword)        | Cellar Rat (critter)           | 1 to 4     | 1.0 (0/20)    | 1.0 (0/20)   | 1.0 (0/20)   |
| Blades (sword)        | Vault Shrieker (common)        | 4 to 8     | 4.2 (0/20)    | 3.4 (0/20)   | 3.0 (0/20)   |
| Polearms (spear)      | Mireling (elite)               | 20 to 40   | 24.9 (0/20)   | 18.7 (0/20)  | 13.3 (0/20)  |
| Polearms (spear)      | the Sea Hag's Crab (miniboss)  | 60 to 90   | 84.5 (0/20)   | 59.5 (0/20)  | 44.5 (0/20)  |
| Polearms (spear)      | the Drowned Captain (miniboss) | 60 to 90   | 77.6 (0/20)   | 58.3 (0/20)  | 42.2 (0/20)  |
| Polearms (spear)      | the Razorbeak Queen (miniboss) | 60 to 90   | 81.1 (2/20)   | 57.2 (0/20)  | 43.0 (0/20)  |
| Polearms (spear)      | Old Coil (boss)                | 180 to 300 | never (5/20)  | 205.9 (2/20) | 153.5 (0/20) |
| Polearms (spear)      | Reef Eel (common)              | 4 to 8     | 7.5 (0/20)    | 5.0 (0/20)   | 4.0 (0/20)   |
| Polearms (spear)      | Jellyfloat (common)            | 4 to 8     | 4.2 (0/20)    | 3.4 (0/20)   | 2.8 (0/20)   |
| Polearms (spear)      | Reef Shark (elite)             | 20 to 40   | 17.7 (0/20)   | 12.9 (0/20)  | 9.7 (0/20)   |
| Polearms (spear)      | Coilback (elite)               | 20 to 40   | 34.5 (7/20)   | 25.9 (3/20)  | 18.9 (1/20)  |
| Polearms (spear)      | Sand Hopper (critter)          | 1 to 4     | 2.0 (0/20)    | 0.8 (0/20)   | 0.8 (0/20)   |
| Polearms (spear)      | Shore Otter (critter)          | 1 to 4     | 3.5 (0/20)    | 2.8 (0/20)   | 0.8 (0/20)   |
| Polearms (spear)      | Shellback Tortoise (common)    | 4 to 8     | 5.7 (0/20)    | 4.4 (0/20)   | 3.6 (0/20)   |
| Polearms (spear)      | Saltwisp (critter)             | 1 to 4     | 2.4 (0/20)    | 1.7 (0/20)   | 1.7 (0/20)   |
| Polearms (spear)      | Dune Jackal (common)           | 4 to 8     | 6.7 (0/20)    | 5.5 (0/20)   | 4.5 (0/20)   |
| Polearms (spear)      | Saltcrab (common)              | 4 to 8     | 6.5 (0/20)    | 5.3 (0/20)   | 3.6 (0/20)   |
| Polearms (spear)      | Brine Slug (common)            | 4 to 8     | 4.8 (0/20)    | 3.5 (0/20)   | 2.8 (0/20)   |
| Polearms (spear)      | Cliff Goat (common)            | 4 to 8     | 7.3 (0/20)    | 6.0 (0/20)   | 4.4 (0/20)   |
| Polearms (spear)      | Gull Raider (critter)          | 1 to 4     | 2.5 (0/20)    | 2.5 (0/20)   | 0.8 (0/20)   |
| Polearms (spear)      | Wreck Rat (critter)            | 1 to 4     | 2.1 (0/20)    | 2.0 (0/20)   | 0.8 (0/20)   |
| Polearms (spear)      | Kelp Lurker (common)           | 4 to 8     | 5.5 (0/20)    | 4.2 (0/20)   | 2.8 (0/20)   |
| Polearms (spear)      | Drowned Sailor (common)        | 4 to 8     | 6.1 (0/20)    | 4.8 (0/20)   | 3.6 (0/20)   |
| Polearms (spear)      | Storm Petrel (critter)         | 1 to 4     | 2.5 (0/20)    | 0.8 (0/20)   | 0.8 (0/20)   |
| Polearms (spear)      | Barnacle Brute (common)        | 4 to 8     | 6.5 (0/20)    | 5.0 (0/20)   | 3.7 (0/20)   |
| Polearms (spear)      | Razorbeak (common)             | 4 to 8     | 6.3 (0/20)    | 5.0 (0/20)   | 3.6 (0/20)   |
| Polearms (spear)      | Coral Crawler (common)         | 4 to 8     | 7.6 (0/20)    | 5.5 (0/20)   | 3.9 (0/20)   |
| Polearms (spear)      | Cave Shrieker (common)         | 4 to 8     | 4.5 (0/20)    | 3.8 (0/20)   | 3.1 (0/20)   |
| Polearms (spear)      | Kingclaw (miniboss)            | 60 to 90   | 74.9 (0/20)   | 54.0 (0/20)  | 39.3 (0/20)  |
| Polearms (spear)      | Cellar Cat (critter)           | 1 to 4     | 4.3 (0/20)    | 2.9 (0/20)   | 2.8 (0/20)   |
| Polearms (spear)      | Cellar Rat (critter)           | 1 to 4     | 2.0 (0/20)    | 1.6 (0/20)   | 0.8 (0/20)   |
| Polearms (spear)      | Vault Shrieker (common)        | 4 to 8     | 4.5 (0/20)    | 3.8 (0/20)   | 3.2 (0/20)   |
| Heavy Arms (maul)     | Mireling (elite)               | 20 to 40   | 24.3 (0/20)   | 17.6 (0/20)  | 12.9 (0/20)  |
| Heavy Arms (maul)     | the Sea Hag's Crab (miniboss)  | 60 to 90   | 84.9 (6/20)   | 66.9 (2/20)  | 48.9 (0/20)  |
| Heavy Arms (maul)     | the Drowned Captain (miniboss) | 60 to 90   | 83.8 (13/20)  | 64.1 (0/20)  | 46.7 (0/20)  |
| Heavy Arms (maul)     | the Razorbeak Queen (miniboss) | 60 to 90   | 84.5 (1/20)   | 63.6 (0/20)  | 46.9 (0/20)  |
| Heavy Arms (maul)     | Old Coil (boss)                | 180 to 300 | never (15/20) | 216.5 (8/20) | 154.0 (1/20) |
| Heavy Arms (maul)     | Reef Eel (common)              | 4 to 8     | 6.9 (0/20)    | 4.1 (0/20)   | 3.0 (0/20)   |
| Heavy Arms (maul)     | Jellyfloat (common)            | 4 to 8     | 4.4 (0/20)    | 3.5 (0/20)   | 3.0 (0/20)   |
| Heavy Arms (maul)     | Reef Shark (elite)             | 20 to 40   | 21.7 (0/20)   | 16.7 (0/20)  | 12.7 (0/20)  |
| Heavy Arms (maul)     | Coilback (elite)               | 20 to 40   | 32.3 (4/20)   | 23.4 (0/20)  | 16.5 (0/20)  |
| Heavy Arms (maul)     | Sand Hopper (critter)          | 1 to 4     | 1.3 (0/20)    | 1.3 (0/20)   | 0.4 (0/20)   |
| Heavy Arms (maul)     | Shore Otter (critter)          | 1 to 4     | 1.3 (0/20)    | 1.3 (0/20)   | 1.3 (0/20)   |
| Heavy Arms (maul)     | Shellback Tortoise (common)    | 4 to 8     | 6.6 (0/20)    | 4.0 (0/20)   | 3.0 (0/20)   |
| Heavy Arms (maul)     | Saltwisp (critter)             | 1 to 4     | 1.3 (0/20)    | 1.3 (0/20)   | 1.3 (0/20)   |
| Heavy Arms (maul)     | Dune Jackal (common)           | 4 to 8     | 6.1 (0/20)    | 5.7 (0/20)   | 2.8 (0/20)   |
| Heavy Arms (maul)     | Saltcrab (common)              | 4 to 8     | 5.0 (0/20)    | 4.1 (0/20)   | 2.9 (0/20)   |
| Heavy Arms (maul)     | Brine Slug (common)            | 4 to 8     | 6.1 (0/20)    | 2.9 (0/20)   | 2.9 (0/20)   |
| Heavy Arms (maul)     | Cliff Goat (common)            | 4 to 8     | 6.1 (0/20)    | 5.0 (0/20)   | 2.9 (0/20)   |
| Heavy Arms (maul)     | Gull Raider (critter)          | 1 to 4     | 1.3 (0/20)    | 1.3 (0/20)   | 1.3 (0/20)   |
| Heavy Arms (maul)     | Wreck Rat (critter)            | 1 to 4     | 1.3 (0/20)    | 1.3 (0/20)   | 1.3 (0/20)   |
| Heavy Arms (maul)     | Kelp Lurker (common)           | 4 to 8     | 5.5 (0/20)    | 4.5 (0/20)   | 2.9 (0/20)   |
| Heavy Arms (maul)     | Drowned Sailor (common)        | 4 to 8     | 5.7 (0/20)    | 4.6 (0/20)   | 2.9 (0/20)   |
| Heavy Arms (maul)     | Storm Petrel (critter)         | 1 to 4     | 1.3 (0/20)    | 1.3 (0/20)   | 0.4 (0/20)   |
| Heavy Arms (maul)     | Barnacle Brute (common)        | 4 to 8     | 6.6 (0/20)    | 4.1 (0/20)   | 4.0 (0/20)   |
| Heavy Arms (maul)     | Razorbeak (common)             | 4 to 8     | 5.0 (0/20)    | 4.1 (0/20)   | 3.0 (0/20)   |
| Heavy Arms (maul)     | Coral Crawler (common)         | 4 to 8     | 5.8 (0/20)    | 3.9 (0/20)   | 3.8 (0/20)   |
| Heavy Arms (maul)     | Cave Shrieker (common)         | 4 to 8     | 3.4 (0/20)    | 2.4 (0/20)   | 2.4 (0/20)   |
| Heavy Arms (maul)     | Kingclaw (miniboss)            | 60 to 90   | 85.7 (17/20)  | 65.0 (6/20)  | 44.8 (2/20)  |
| Heavy Arms (maul)     | Cellar Cat (critter)           | 1 to 4     | 2.4 (0/20)    | 1.3 (0/20)   | 1.3 (0/20)   |
| Heavy Arms (maul)     | Cellar Rat (critter)           | 1 to 4     | 1.3 (0/20)    | 1.3 (0/20)   | 1.3 (0/20)   |
| Heavy Arms (maul)     | Vault Shrieker (common)        | 4 to 8     | 3.4 (0/20)    | 2.4 (0/20)   | 2.4 (0/20)   |
| Archery (bow)         | Mireling (elite)               | 20 to 40   | 19.7 (0/20)   | 13.6 (0/20)  | 11.4 (0/20)  |
| Archery (bow)         | the Sea Hag's Crab (miniboss)  | 60 to 90   | 55.0 (0/20)   | 40.2 (0/20)  | 30.3 (0/20)  |
| Archery (bow)         | the Drowned Captain (miniboss) | 60 to 90   | 53.3 (0/20)   | 38.0 (0/20)  | 29.6 (0/20)  |
| Archery (bow)         | the Razorbeak Queen (miniboss) | 60 to 90   | 79.2 (0/20)   | 57.2 (0/20)  | 44.2 (0/20)  |
| Archery (bow)         | Old Coil (boss)                | 180 to 300 | 215.3 (0/20)  | 156.2 (0/20) | 120.3 (0/20) |
| Archery (bow)         | Reef Eel (common)              | 4 to 8     | 5.2 (0/20)    | 4.0 (0/20)   | 3.6 (0/20)   |
| Archery (bow)         | Jellyfloat (common)            | 4 to 8     | 4.3 (0/20)    | 3.6 (0/20)   | 3.0 (0/20)   |
| Archery (bow)         | Reef Shark (elite)             | 20 to 40   | 14.8 (0/20)   | 11.4 (0/20)  | 9.0 (0/20)   |
| Archery (bow)         | Coilback (elite)               | 20 to 40   | 24.4 (0/20)   | 17.7 (0/20)  | 14.2 (0/20)  |
| Archery (bow)         | Sand Hopper (critter)          | 1 to 4     | 1.9 (0/20)    | 1.4 (0/20)   | 1.3 (0/20)   |
| Archery (bow)         | Shore Otter (critter)          | 1 to 4     | 3.4 (0/20)    | 2.8 (0/20)   | 2.1 (0/20)   |
| Archery (bow)         | Shellback Tortoise (common)    | 4 to 8     | 5.0 (0/20)    | 3.7 (0/20)   | 3.5 (0/20)   |
| Archery (bow)         | Saltwisp (critter)             | 1 to 4     | 2.5 (0/20)    | 2.4 (0/20)   | 1.7 (0/20)   |
| Archery (bow)         | Dune Jackal (common)           | 4 to 8     | 6.8 (0/20)    | 5.0 (0/20)   | 4.2 (0/20)   |
| Archery (bow)         | Saltcrab (common)              | 4 to 8     | 5.3 (0/20)    | 4.3 (0/20)   | 3.5 (0/20)   |
| Archery (bow)         | Brine Slug (common)            | 4 to 8     | 4.9 (0/20)    | 3.6 (0/20)   | 3.5 (0/20)   |
| Archery (bow)         | Cliff Goat (common)            | 4 to 8     | 7.5 (0/20)    | 5.2 (0/20)   | 4.6 (0/20)   |
| Archery (bow)         | Gull Raider (critter)          | 1 to 4     | 3.2 (0/20)    | 2.8 (0/20)   | 2.2 (0/20)   |
| Archery (bow)         | Wreck Rat (critter)            | 1 to 4     | 2.8 (0/20)    | 2.1 (0/20)   | 1.6 (0/20)   |
| Archery (bow)         | Kelp Lurker (common)           | 4 to 8     | 5.5 (0/20)    | 4.2 (0/20)   | 3.5 (0/20)   |
| Archery (bow)         | Drowned Sailor (common)        | 4 to 8     | 5.8 (0/20)    | 4.3 (0/20)   | 3.4 (0/20)   |
| Archery (bow)         | Storm Petrel (critter)         | 1 to 4     | 2.8 (0/20)    | 2.2 (0/20)   | 2.2 (0/20)   |
| Archery (bow)         | Barnacle Brute (common)        | 4 to 8     | 5.6 (0/20)    | 4.4 (0/20)   | 3.6 (0/20)   |
| Archery (bow)         | Razorbeak (common)             | 4 to 8     | 9.1 (0/20)    | 7.0 (0/20)   | 4.5 (0/20)   |
| Archery (bow)         | Coral Crawler (common)         | 4 to 8     | 11.8 (0/20)   | 8.7 (0/20)   | 6.9 (0/20)   |
| Archery (bow)         | Cave Shrieker (common)         | 4 to 8     | 4.8 (0/20)    | 3.5 (0/20)   | 3.4 (0/20)   |
| Archery (bow)         | Kingclaw (miniboss)            | 60 to 90   | 90.6 (0/20)   | 62.1 (0/20)  | 49.9 (0/20)  |
| Archery (bow)         | Cellar Cat (critter)           | 1 to 4     | 3.6 (0/20)    | 3.3 (0/20)   | 2.7 (0/20)   |
| Archery (bow)         | Cellar Rat (critter)           | 1 to 4     | 2.6 (0/20)    | 2.1 (0/20)   | 1.5 (0/20)   |
| Archery (bow)         | Vault Shrieker (common)        | 4 to 8     | 5.4 (0/20)    | 3.5 (0/20)   | 3.4 (0/20)   |
| Unarmed (cloth wraps) | Mireling (elite)               | 20 to 40   | 24.4 (0/20)   | 18.7 (0/20)  | 14.7 (0/20)  |
| Unarmed (cloth wraps) | the Sea Hag's Crab (miniboss)  | 60 to 90   | 84.9 (2/20)   | 66.4 (0/20)  | 50.0 (0/20)  |
| Unarmed (cloth wraps) | the Drowned Captain (miniboss) | 60 to 90   | 89.4 (12/20)  | 66.0 (2/20)  | 50.3 (0/20)  |
| Unarmed (cloth wraps) | the Razorbeak Queen (miniboss) | 60 to 90   | 76.5 (1/20)   | 59.3 (0/20)  | 45.2 (0/20)  |
| Unarmed (cloth wraps) | Old Coil (boss)                | 180 to 300 | 227.1 (16/20) | 187.3 (6/20) | 140.3 (1/20) |
| Unarmed (cloth wraps) | Reef Eel (common)              | 4 to 8     | 5.7 (0/20)    | 4.9 (0/20)   | 3.3 (0/20)   |
| Unarmed (cloth wraps) | Jellyfloat (common)            | 4 to 8     | 5.6 (0/20)    | 4.0 (0/20)   | 2.4 (0/20)   |
| Unarmed (cloth wraps) | Reef Shark (elite)             | 20 to 40   | 19.6 (0/20)   | 15.6 (0/20)  | 10.7 (0/20)  |
| Unarmed (cloth wraps) | Coilback (elite)               | 20 to 40   | 31.5 (0/20)   | 23.2 (0/20)  | 17.6 (0/20)  |
| Unarmed (cloth wraps) | Sand Hopper (critter)          | 1 to 4     | 1.5 (0/20)    | 1.5 (0/20)   | 0.5 (0/20)   |
| Unarmed (cloth wraps) | Shore Otter (critter)          | 1 to 4     | 3.0 (0/20)    | 2.6 (0/20)   | 2.2 (0/20)   |
| Unarmed (cloth wraps) | Shellback Tortoise (common)    | 4 to 8     | 5.6 (0/20)    | 4.8 (0/20)   | 2.8 (0/20)   |
| Unarmed (cloth wraps) | Saltwisp (critter)             | 1 to 4     | 2.7 (0/20)    | 2.4 (0/20)   | 2.1 (0/20)   |
| Unarmed (cloth wraps) | Dune Jackal (common)           | 4 to 8     | 5.8 (0/20)    | 4.8 (0/20)   | 4.0 (0/20)   |
| Unarmed (cloth wraps) | Saltcrab (common)              | 4 to 8     | 5.5 (0/20)    | 4.8 (0/20)   | 4.0 (0/20)   |
| Unarmed (cloth wraps) | Brine Slug (common)            | 4 to 8     | 5.2 (0/20)    | 4.4 (0/20)   | 2.8 (0/20)   |
| Unarmed (cloth wraps) | Cliff Goat (common)            | 4 to 8     | 6.2 (0/20)    | 5.0 (0/20)   | 4.2 (0/20)   |
| Unarmed (cloth wraps) | Gull Raider (critter)          | 1 to 4     | 2.3 (0/20)    | 1.9 (0/20)   | 1.8 (0/20)   |
| Unarmed (cloth wraps) | Wreck Rat (critter)            | 1 to 4     | 2.0 (0/20)    | 1.9 (0/20)   | 1.5 (0/20)   |
| Unarmed (cloth wraps) | Kelp Lurker (common)           | 4 to 8     | 5.6 (0/20)    | 4.9 (0/20)   | 4.0 (0/20)   |
| Unarmed (cloth wraps) | Drowned Sailor (common)        | 4 to 8     | 5.5 (0/20)    | 4.7 (0/20)   | 3.9 (0/20)   |
| Unarmed (cloth wraps) | Storm Petrel (critter)         | 1 to 4     | 1.9 (0/20)    | 1.9 (0/20)   | 0.5 (0/20)   |
| Unarmed (cloth wraps) | Barnacle Brute (common)        | 4 to 8     | 6.1 (0/20)    | 5.1 (0/20)   | 3.3 (0/20)   |
| Unarmed (cloth wraps) | Razorbeak (common)             | 4 to 8     | 5.5 (0/20)    | 4.8 (0/20)   | 4.0 (0/20)   |
| Unarmed (cloth wraps) | Coral Crawler (common)         | 4 to 8     | 5.6 (0/20)    | 4.8 (0/20)   | 3.9 (0/20)   |
| Unarmed (cloth wraps) | Cave Shrieker (common)         | 4 to 8     | 3.9 (0/20)    | 3.1 (0/20)   | 2.7 (0/20)   |
| Unarmed (cloth wraps) | Kingclaw (miniboss)            | 60 to 90   | 88.8 (1/20)   | 67.3 (0/20)  | 48.3 (0/20)  |
| Unarmed (cloth wraps) | Cellar Cat (critter)           | 1 to 4     | 4.8 (0/20)    | 4.2 (0/20)   | 2.7 (0/20)   |
| Unarmed (cloth wraps) | Cellar Rat (critter)           | 1 to 4     | 2.0 (0/20)    | 1.5 (0/20)   | 1.5 (0/20)   |
| Unarmed (cloth wraps) | Vault Shrieker (common)        | 4 to 8     | 3.9 (0/20)    | 3.1 (0/20)   | 2.7 (0/20)   |
| Ember (fire)          | Mireling (elite)               | 20 to 40   | 22.4 (1/20)   | 16.3 (1/20)  | 13.0 (0/20)  |
| Ember (fire)          | the Sea Hag's Crab (miniboss)  | 60 to 90   | 73.4 (0/20)   | 43.8 (0/20)  | 35.4 (0/20)  |
| Ember (fire)          | the Drowned Captain (miniboss) | 60 to 90   | 72.3 (0/20)   | 45.0 (0/20)  | 35.7 (0/20)  |
| Ember (fire)          | the Razorbeak Queen (miniboss) | 60 to 90   | 95.4 (2/20)   | 57.1 (0/20)  | 43.9 (0/20)  |
| Ember (fire)          | Old Coil (boss)                | 180 to 300 | never (0/20)  | 233.9 (0/20) | 187.5 (0/20) |
| Ember (fire)          | Reef Eel (common)              | 4 to 8     | 5.8 (0/20)    | 4.2 (0/20)   | 3.4 (0/20)   |
| Ember (fire)          | Jellyfloat (common)            | 4 to 8     | 4.9 (0/20)    | 3.4 (0/20)   | 2.9 (0/20)   |
| Ember (fire)          | Reef Shark (elite)             | 20 to 40   | 17.3 (0/20)   | 13.0 (0/20)  | 10.2 (0/20)  |
| Ember (fire)          | Coilback (elite)               | 20 to 40   | 27.8 (1/20)   | 20.5 (1/20)  | 16.3 (0/20)  |
| Ember (fire)          | Sand Hopper (critter)          | 1 to 4     | 2.1 (0/20)    | 1.5 (0/20)   | 1.6 (0/20)   |
| Ember (fire)          | Shore Otter (critter)          | 1 to 4     | 2.9 (0/20)    | 2.3 (0/20)   | 2.4 (0/20)   |
| Ember (fire)          | Shellback Tortoise (common)    | 4 to 8     | 5.7 (0/20)    | 4.0 (0/20)   | 4.1 (0/20)   |
| Ember (fire)          | Saltwisp (critter)             | 1 to 4     | 2.8 (0/20)    | 2.3 (0/20)   | 1.6 (0/20)   |
| Ember (fire)          | Dune Jackal (common)           | 4 to 8     | 5.8 (0/20)    | 4.8 (0/20)   | 4.6 (0/20)   |
| Ember (fire)          | Saltcrab (common)              | 4 to 8     | 5.7 (0/20)    | 4.1 (0/20)   | 4.0 (0/20)   |
| Ember (fire)          | Brine Slug (common)            | 4 to 8     | 5.1 (0/20)    | 3.8 (0/20)   | 3.3 (0/20)   |
| Ember (fire)          | Cliff Goat (common)            | 4 to 8     | 6.3 (0/20)    | 4.8 (0/20)   | 4.9 (0/20)   |
| Ember (fire)          | Gull Raider (critter)          | 1 to 4     | 2.7 (0/20)    | 2.6 (0/20)   | 2.2 (0/20)   |
| Ember (fire)          | Wreck Rat (critter)            | 1 to 4     | 2.6 (0/20)    | 2.2 (0/20)   | 2.1 (0/20)   |
| Ember (fire)          | Kelp Lurker (common)           | 4 to 8     | 5.8 (0/20)    | 4.6 (0/20)   | 4.0 (0/20)   |
| Ember (fire)          | Drowned Sailor (common)        | 4 to 8     | 5.9 (0/20)    | 4.9 (0/20)   | 3.9 (0/20)   |
| Ember (fire)          | Storm Petrel (critter)         | 1 to 4     | 2.7 (0/20)    | 2.2 (0/20)   | 2.3 (0/20)   |
| Ember (fire)          | Barnacle Brute (common)        | 4 to 8     | 5.8 (0/20)    | 4.8 (0/20)   | 4.0 (0/20)   |
| Ember (fire)          | Razorbeak (common)             | 4 to 8     | 7.5 (0/20)    | 6.1 (0/20)   | 4.5 (0/20)   |
| Ember (fire)          | Coral Crawler (common)         | 4 to 8     | 10.7 (0/20)   | 8.1 (0/20)   | 6.6 (0/20)   |
| Ember (fire)          | Cave Shrieker (common)         | 4 to 8     | 4.3 (0/20)    | 3.6 (0/20)   | 3.1 (0/20)   |
| Ember (fire)          | Kingclaw (miniboss)            | 60 to 90   | 96.7 (1/20)   | 48.2 (1/20)  | 38.2 (0/20)  |
| Ember (fire)          | Cellar Cat (critter)           | 1 to 4     | 3.2 (0/20)    | 2.8 (0/20)   | 2.5 (0/20)   |
| Ember (fire)          | Cellar Rat (critter)           | 1 to 4     | 2.5 (0/20)    | 2.2 (0/20)   | 1.6 (0/20)   |
| Ember (fire)          | Vault Shrieker (common)        | 4 to 8     | 4.4 (0/20)    | 3.6 (0/20)   | 3.1 (0/20)   |
| Tide (water)          | Mireling (elite)               | 20 to 40   | 27.3 (2/20)   | 21.4 (1/20)  | 14.5 (0/20)  |
| Tide (water)          | the Sea Hag's Crab (miniboss)  | 60 to 90   | 78.3 (0/20)   | 53.1 (0/20)  | 43.4 (0/20)  |
| Tide (water)          | the Drowned Captain (miniboss) | 60 to 90   | 80.2 (1/20)   | 55.1 (0/20)  | 42.5 (0/20)  |
| Tide (water)          | the Razorbeak Queen (miniboss) | 60 to 90   | 107.1 (1/20)  | 68.5 (0/20)  | 51.7 (0/20)  |
| Tide (water)          | Old Coil (boss)                | 180 to 300 | never (0/20)  | never (0/20) | 192.9 (0/20) |
| Tide (water)          | Reef Eel (common)              | 4 to 8     | 6.5 (0/20)    | 4.8 (0/20)   | 4.1 (0/20)   |
| Tide (water)          | Jellyfloat (common)            | 4 to 8     | 5.1 (0/20)    | 4.1 (0/20)   | 3.6 (0/20)   |
| Tide (water)          | Reef Shark (elite)             | 20 to 40   | 19.3 (0/20)   | 15.0 (0/20)  | 11.5 (0/20)  |
| Tide (water)          | Coilback (elite)               | 20 to 40   | 32.8 (3/20)   | 22.9 (1/20)  | 18.3 (0/20)  |
| Tide (water)          | Sand Hopper (critter)          | 1 to 4     | 2.0 (0/20)    | 1.6 (0/20)   | 1.2 (0/20)   |
| Tide (water)          | Shore Otter (critter)          | 1 to 4     | 2.7 (0/20)    | 2.3 (0/20)   | 1.7 (0/20)   |
| Tide (water)          | Shellback Tortoise (common)    | 4 to 8     | 6.4 (0/20)    | 4.1 (0/20)   | 3.9 (0/20)   |
| Tide (water)          | Saltwisp (critter)             | 1 to 4     | 2.3 (0/20)    | 1.9 (0/20)   | 1.9 (0/20)   |
| Tide (water)          | Dune Jackal (common)           | 4 to 8     | 6.9 (0/20)    | 4.8 (0/20)   | 4.1 (0/20)   |
| Tide (water)          | Saltcrab (common)              | 4 to 8     | 6.1 (0/20)    | 4.6 (0/20)   | 3.6 (0/20)   |
| Tide (water)          | Brine Slug (common)            | 4 to 8     | 5.6 (0/20)    | 4.1 (0/20)   | 3.3 (0/20)   |
| Tide (water)          | Cliff Goat (common)            | 4 to 8     | 7.2 (0/20)    | 5.9 (0/20)   | 4.5 (0/20)   |
| Tide (water)          | Gull Raider (critter)          | 1 to 4     | 2.4 (0/20)    | 2.2 (0/20)   | 1.8 (0/20)   |
| Tide (water)          | Wreck Rat (critter)            | 1 to 4     | 2.0 (0/20)    | 2.0 (0/20)   | 1.7 (0/20)   |
| Tide (water)          | Kelp Lurker (common)           | 4 to 8     | 6.8 (0/20)    | 4.6 (0/20)   | 3.9 (0/20)   |
| Tide (water)          | Drowned Sailor (common)        | 4 to 8     | 6.8 (0/20)    | 5.0 (0/20)   | 3.7 (0/20)   |
| Tide (water)          | Storm Petrel (critter)         | 1 to 4     | 2.2 (0/20)    | 2.1 (0/20)   | 1.7 (0/20)   |
| Tide (water)          | Barnacle Brute (common)        | 4 to 8     | 7.3 (0/20)    | 5.2 (0/20)   | 4.0 (0/20)   |
| Tide (water)          | Razorbeak (common)             | 4 to 8     | 9.8 (0/20)    | 7.2 (0/20)   | 5.7 (0/20)   |
| Tide (water)          | Coral Crawler (common)         | 4 to 8     | 11.2 (0/20)   | 6.9 (0/20)   | 5.4 (0/20)   |
| Tide (water)          | Cave Shrieker (common)         | 4 to 8     | 5.1 (0/20)    | 4.3 (0/20)   | 2.4 (0/20)   |
| Tide (water)          | Kingclaw (miniboss)            | 60 to 90   | 79.9 (2/20)   | 56.5 (1/20)  | 43.8 (0/20)  |
| Tide (water)          | Cellar Cat (critter)           | 1 to 4     | 3.0 (0/20)    | 2.8 (0/20)   | 2.2 (0/20)   |
| Tide (water)          | Cellar Rat (critter)           | 1 to 4     | 2.0 (0/20)    | 1.7 (0/20)   | 1.7 (0/20)   |
| Tide (water)          | Vault Shrieker (common)        | 4 to 8     | 5.1 (0/20)    | 4.3 (0/20)   | 2.4 (0/20)   |
| Stone (earth)         | Mireling (elite)               | 20 to 40   | 23.4 (0/20)   | 16.9 (0/20)  | 12.2 (0/20)  |
| Stone (earth)         | the Sea Hag's Crab (miniboss)  | 60 to 90   | 85.5 (9/20)   | 62.3 (0/20)  | 45.8 (0/20)  |
| Stone (earth)         | the Drowned Captain (miniboss) | 60 to 90   | 87.3 (4/20)   | 61.5 (0/20)  | 44.4 (0/20)  |
| Stone (earth)         | the Razorbeak Queen (miniboss) | 60 to 90   | 84.6 (0/20)   | 59.4 (0/20)  | 45.3 (0/20)  |
| Stone (earth)         | Old Coil (boss)                | 180 to 300 | never (13/20) | 190.1 (9/20) | 145.9 (4/20) |
| Stone (earth)         | Reef Eel (common)              | 4 to 8     | 5.3 (0/20)    | 4.2 (0/20)   | 3.7 (0/20)   |
| Stone (earth)         | Jellyfloat (common)            | 4 to 8     | 4.3 (0/20)    | 3.3 (0/20)   | 2.7 (0/20)   |
| Stone (earth)         | Reef Shark (elite)             | 20 to 40   | 20.7 (0/20)   | 15.5 (0/20)  | 11.1 (0/20)  |
| Stone (earth)         | Coilback (elite)               | 20 to 40   | 32.3 (4/20)   | 23.4 (1/20)  | 16.8 (0/20)  |
| Stone (earth)         | Sand Hopper (critter)          | 1 to 4     | 0.9 (0/20)    | 0.9 (0/20)   | 0.4 (0/20)   |
| Stone (earth)         | Shore Otter (critter)          | 1 to 4     | 1.5 (0/20)    | 1.5 (0/20)   | 0.9 (0/20)   |
| Stone (earth)         | Shellback Tortoise (common)    | 4 to 8     | 5.3 (0/20)    | 4.0 (0/20)   | 3.5 (0/20)   |
| Stone (earth)         | Saltwisp (critter)             | 1 to 4     | 1.5 (0/20)    | 0.9 (0/20)   | 0.9 (0/20)   |
| Stone (earth)         | Dune Jackal (common)           | 4 to 8     | 5.8 (0/20)    | 4.3 (0/20)   | 3.3 (0/20)   |
| Stone (earth)         | Saltcrab (common)              | 4 to 8     | 5.6 (0/20)    | 4.2 (0/20)   | 3.7 (0/20)   |
| Stone (earth)         | Brine Slug (common)            | 4 to 8     | 5.2 (0/20)    | 3.8 (0/20)   | 3.2 (0/20)   |
| Stone (earth)         | Cliff Goat (common)            | 4 to 8     | 6.2 (0/20)    | 4.8 (0/20)   | 3.5 (0/20)   |
| Stone (earth)         | Gull Raider (critter)          | 1 to 4     | 1.5 (0/20)    | 0.9 (0/20)   | 0.9 (0/20)   |
| Stone (earth)         | Wreck Rat (critter)            | 1 to 4     | 1.5 (0/20)    | 0.9 (0/20)   | 0.9 (0/20)   |
| Stone (earth)         | Kelp Lurker (common)           | 4 to 8     | 6.4 (0/20)    | 4.4 (0/20)   | 3.4 (0/20)   |
| Stone (earth)         | Drowned Sailor (common)        | 4 to 8     | 6.4 (0/20)    | 4.3 (0/20)   | 3.4 (0/20)   |
| Stone (earth)         | Storm Petrel (critter)         | 1 to 4     | 0.9 (0/20)    | 0.9 (0/20)   | 0.9 (0/20)   |
| Stone (earth)         | Barnacle Brute (common)        | 4 to 8     | 5.7 (0/20)    | 4.8 (0/20)   | 3.7 (0/20)   |
| Stone (earth)         | Razorbeak (common)             | 4 to 8     | 5.5 (0/20)    | 4.1 (0/20)   | 3.3 (0/20)   |
| Stone (earth)         | Coral Crawler (common)         | 4 to 8     | 5.4 (0/20)    | 3.9 (0/20)   | 3.3 (0/20)   |
| Stone (earth)         | Cave Shrieker (common)         | 4 to 8     | 3.3 (0/20)    | 2.1 (0/20)   | 1.5 (0/20)   |
| Stone (earth)         | Kingclaw (miniboss)            | 60 to 90   | 86.6 (10/20)  | 62.7 (6/20)  | 42.0 (1/20)  |
| Stone (earth)         | Cellar Cat (critter)           | 1 to 4     | 2.1 (0/20)    | 1.5 (0/20)   | 0.9 (0/20)   |
| Stone (earth)         | Cellar Rat (critter)           | 1 to 4     | 1.5 (0/20)    | 0.9 (0/20)   | 0.9 (0/20)   |
| Stone (earth)         | Vault Shrieker (common)        | 4 to 8     | 3.3 (0/20)    | 2.1 (0/20)   | 1.5 (0/20)   |

## Ironvale at tier 4 par (POW-M8-08 part A)

Ironvale's roster met alone by every build at rank 30 in tier 4 gear, the region's par. The main report leaves these out, as it has no build that high.

**At tier 4 par:** 159 of 192 tier 4 cells inside the target band (0.75 s of give). The avatar fell in 182 of 3840 fights. The Rimeback is tier 5 and is shown for reference.

| Build                 | Creature                  | Target s | Tier 4        | Band |
| --------------------- | ------------------------- | -------- | ------------- | ---- |
| Blades (sword)        | Hill Pony (critter)       | 1 to 4   | 2.3 (0/20)    | ok   |
| Blades (sword)        | Fell Ibex (critter)       | 1 to 4   | 2.2 (0/20)    | ok   |
| Blades (sword)        | Rock Beetle (common)      | 4 to 8   | 5.1 (0/20)    | ok   |
| Blades (sword)        | Fell Wolf (common)        | 4 to 8   | 3.8 (0/20)    | ok   |
| Blades (sword)        | Glowworm Grub (critter)   | 1 to 4   | 1.0 (0/20)    | ok   |
| Blades (sword)        | Ore Hound (common)        | 4 to 8   | 3.3 (0/20)    | ok   |
| Blades (sword)        | Tunnel Rat (critter)      | 1 to 4   | 1.0 (0/20)    | ok   |
| Blades (sword)        | Soot Bat (critter)        | 1 to 4   | 1.0 (0/20)    | ok   |
| Blades (sword)        | Scree Snake (common)      | 4 to 8   | 3.8 (0/20)    | ok   |
| Blades (sword)        | Gravel Golem (common)     | 4 to 8   | 5.9 (0/20)    | ok   |
| Blades (sword)        | Ashhawk (common)          | 4 to 8   | 4.2 (0/20)    | ok   |
| Blades (sword)        | Furnace Toad (common)     | 4 to 8   | 5.3 (0/20)    | ok   |
| Blades (sword)        | Ember Sprite (common)     | 4 to 8   | 3.7 (0/20)    | ok   |
| Blades (sword)        | Sulfur Slime (critter)    | 1 to 4   | 2.2 (0/20)    | ok   |
| Blades (sword)        | Crag Bear (common)        | 4 to 8   | 6.5 (0/20)    | ok   |
| Blades (sword)        | Stone Sentinel (common)   | 4 to 8   | 6.0 (0/20)    | ok   |
| Blades (sword)        | Rimeback (elite)          | 20 to 40 | 28.7 (0/20)   | ok   |
| Blades (sword)        | Tunnel Crawler (common)   | 4 to 8   | 5.5 (0/20)    | ok   |
| Blades (sword)        | Deep Shrieker (common)    | 4 to 8   | 4.0 (0/20)    | ok   |
| Blades (sword)        | Cinderwing (miniboss)     | 60 to 90 | 61.0 (0/20)   | ok   |
| Blades (sword)        | the Firedamp (miniboss)   | 60 to 90 | 56.5 (2/20)   | out  |
| Blades (sword)        | Firedamp Drift (common)   | 4 to 8   | 5.2 (0/20)    | ok   |
| Blades (sword)        | Clatterjaw (miniboss)     | 60 to 90 | 64.1 (0/20)   | ok   |
| Blades (sword)        | the Slag Golem (miniboss) | 60 to 90 | 166.8 (12/20) | out  |
| Blades (sword)        | the Gatekeeper (miniboss) | 60 to 90 | 77.0 (15/20)  | ok   |
| Polearms (spear)      | Hill Pony (critter)       | 1 to 4   | 2.2 (0/20)    | ok   |
| Polearms (spear)      | Fell Ibex (critter)       | 1 to 4   | 2.2 (0/20)    | ok   |
| Polearms (spear)      | Rock Beetle (common)      | 4 to 8   | 4.4 (0/20)    | ok   |
| Polearms (spear)      | Fell Wolf (common)        | 4 to 8   | 5.1 (0/20)    | ok   |
| Polearms (spear)      | Glowworm Grub (critter)   | 1 to 4   | 0.8 (0/20)    | ok   |
| Polearms (spear)      | Ore Hound (common)        | 4 to 8   | 4.4 (0/20)    | ok   |
| Polearms (spear)      | Tunnel Rat (critter)      | 1 to 4   | 2.0 (0/20)    | ok   |
| Polearms (spear)      | Soot Bat (critter)        | 1 to 4   | 1.5 (0/20)    | ok   |
| Polearms (spear)      | Scree Snake (common)      | 4 to 8   | 5.0 (0/20)    | ok   |
| Polearms (spear)      | Gravel Golem (common)     | 4 to 8   | 5.1 (0/20)    | ok   |
| Polearms (spear)      | Ashhawk (common)          | 4 to 8   | 3.9 (0/20)    | ok   |
| Polearms (spear)      | Furnace Toad (common)     | 4 to 8   | 5.8 (0/20)    | ok   |
| Polearms (spear)      | Ember Sprite (common)     | 4 to 8   | 4.0 (0/20)    | ok   |
| Polearms (spear)      | Sulfur Slime (critter)    | 1 to 4   | 1.5 (0/20)    | ok   |
| Polearms (spear)      | Crag Bear (common)        | 4 to 8   | 4.8 (0/20)    | ok   |
| Polearms (spear)      | Stone Sentinel (common)   | 4 to 8   | 4.6 (0/20)    | ok   |
| Polearms (spear)      | Rimeback (elite)          | 20 to 40 | 30.8 (0/20)   | ok   |
| Polearms (spear)      | Tunnel Crawler (common)   | 4 to 8   | 5.5 (0/20)    | ok   |
| Polearms (spear)      | Deep Shrieker (common)    | 4 to 8   | 4.5 (0/20)    | ok   |
| Polearms (spear)      | Cinderwing (miniboss)     | 60 to 90 | 55.6 (0/20)   | out  |
| Polearms (spear)      | the Firedamp (miniboss)   | 60 to 90 | 57.6 (3/20)   | out  |
| Polearms (spear)      | Firedamp Drift (common)   | 4 to 8   | 4.5 (0/20)    | ok   |
| Polearms (spear)      | Clatterjaw (miniboss)     | 60 to 90 | 55.5 (1/20)   | out  |
| Polearms (spear)      | the Slag Golem (miniboss) | 60 to 90 | never (20/20) | out  |
| Polearms (spear)      | the Gatekeeper (miniboss) | 60 to 90 | 84.0 (7/20)   | ok   |
| Heavy Arms (maul)     | Hill Pony (critter)       | 1 to 4   | 1.3 (0/20)    | ok   |
| Heavy Arms (maul)     | Fell Ibex (critter)       | 1 to 4   | 1.3 (0/20)    | ok   |
| Heavy Arms (maul)     | Rock Beetle (common)      | 4 to 8   | 4.0 (0/20)    | ok   |
| Heavy Arms (maul)     | Fell Wolf (common)        | 4 to 8   | 4.7 (0/20)    | ok   |
| Heavy Arms (maul)     | Glowworm Grub (critter)   | 1 to 4   | 1.3 (0/20)    | ok   |
| Heavy Arms (maul)     | Ore Hound (common)        | 4 to 8   | 2.8 (0/20)    | out  |
| Heavy Arms (maul)     | Tunnel Rat (critter)      | 1 to 4   | 1.3 (0/20)    | ok   |
| Heavy Arms (maul)     | Soot Bat (critter)        | 1 to 4   | 1.3 (0/20)    | ok   |
| Heavy Arms (maul)     | Scree Snake (common)      | 4 to 8   | 4.1 (0/20)    | ok   |
| Heavy Arms (maul)     | Gravel Golem (common)     | 4 to 8   | 4.1 (0/20)    | ok   |
| Heavy Arms (maul)     | Ashhawk (common)          | 4 to 8   | 3.0 (0/20)    | out  |
| Heavy Arms (maul)     | Furnace Toad (common)     | 4 to 8   | 5.4 (0/20)    | ok   |
| Heavy Arms (maul)     | Ember Sprite (common)     | 4 to 8   | 3.4 (0/20)    | ok   |
| Heavy Arms (maul)     | Sulfur Slime (critter)    | 1 to 4   | 1.3 (0/20)    | ok   |
| Heavy Arms (maul)     | Crag Bear (common)        | 4 to 8   | 4.7 (0/20)    | ok   |
| Heavy Arms (maul)     | Stone Sentinel (common)   | 4 to 8   | 4.9 (0/20)    | ok   |
| Heavy Arms (maul)     | Rimeback (elite)          | 20 to 40 | 28.6 (5/20)   | ok   |
| Heavy Arms (maul)     | Tunnel Crawler (common)   | 4 to 8   | 3.9 (0/20)    | ok   |
| Heavy Arms (maul)     | Deep Shrieker (common)    | 4 to 8   | 4.3 (0/20)    | ok   |
| Heavy Arms (maul)     | Cinderwing (miniboss)     | 60 to 90 | 61.0 (1/20)   | ok   |
| Heavy Arms (maul)     | the Firedamp (miniboss)   | 60 to 90 | 57.1 (4/20)   | out  |
| Heavy Arms (maul)     | Firedamp Drift (common)   | 4 to 8   | 3.0 (0/20)    | out  |
| Heavy Arms (maul)     | Clatterjaw (miniboss)     | 60 to 90 | 68.2 (0/20)   | ok   |
| Heavy Arms (maul)     | the Slag Golem (miniboss) | 60 to 90 | 161.6 (13/20) | out  |
| Heavy Arms (maul)     | the Gatekeeper (miniboss) | 60 to 90 | 69.2 (0/20)   | ok   |
| Archery (bow)         | Hill Pony (critter)       | 1 to 4   | 2.7 (0/20)    | ok   |
| Archery (bow)         | Fell Ibex (critter)       | 1 to 4   | 2.2 (0/20)    | ok   |
| Archery (bow)         | Rock Beetle (common)      | 4 to 8   | 3.7 (0/20)    | ok   |
| Archery (bow)         | Fell Wolf (common)        | 4 to 8   | 4.8 (0/20)    | ok   |
| Archery (bow)         | Glowworm Grub (critter)   | 1 to 4   | 1.9 (0/20)    | ok   |
| Archery (bow)         | Ore Hound (common)        | 4 to 8   | 4.1 (0/20)    | ok   |
| Archery (bow)         | Tunnel Rat (critter)      | 1 to 4   | 1.9 (0/20)    | ok   |
| Archery (bow)         | Soot Bat (critter)        | 1 to 4   | 2.8 (0/20)    | ok   |
| Archery (bow)         | Scree Snake (common)      | 4 to 8   | 4.4 (0/20)    | ok   |
| Archery (bow)         | Gravel Golem (common)     | 4 to 8   | 4.3 (0/20)    | ok   |
| Archery (bow)         | Ashhawk (common)          | 4 to 8   | 6.6 (0/20)    | ok   |
| Archery (bow)         | Furnace Toad (common)     | 4 to 8   | 5.2 (0/20)    | ok   |
| Archery (bow)         | Ember Sprite (common)     | 4 to 8   | 5.3 (0/20)    | ok   |
| Archery (bow)         | Sulfur Slime (critter)    | 1 to 4   | 2.3 (0/20)    | ok   |
| Archery (bow)         | Crag Bear (common)        | 4 to 8   | 4.5 (0/20)    | ok   |
| Archery (bow)         | Stone Sentinel (common)   | 4 to 8   | 3.7 (0/20)    | ok   |
| Archery (bow)         | Rimeback (elite)          | 20 to 40 | 22.4 (1/20)   | ok   |
| Archery (bow)         | Tunnel Crawler (common)   | 4 to 8   | 9.3 (0/20)    | out  |
| Archery (bow)         | Deep Shrieker (common)    | 4 to 8   | 4.1 (0/20)    | ok   |
| Archery (bow)         | Cinderwing (miniboss)     | 60 to 90 | 47.1 (0/20)   | out  |
| Archery (bow)         | the Firedamp (miniboss)   | 60 to 90 | 44.9 (0/20)   | out  |
| Archery (bow)         | Firedamp Drift (common)   | 4 to 8   | 4.9 (0/20)    | ok   |
| Archery (bow)         | Clatterjaw (miniboss)     | 60 to 90 | 44.0 (0/20)   | out  |
| Archery (bow)         | the Slag Golem (miniboss) | 60 to 90 | 182.7 (10/20) | out  |
| Archery (bow)         | the Gatekeeper (miniboss) | 60 to 90 | 49.7 (0/20)   | out  |
| Unarmed (cloth wraps) | Hill Pony (critter)       | 1 to 4   | 2.4 (0/20)    | ok   |
| Unarmed (cloth wraps) | Fell Ibex (critter)       | 1 to 4   | 2.0 (0/20)    | ok   |
| Unarmed (cloth wraps) | Rock Beetle (common)      | 4 to 8   | 4.8 (0/20)    | ok   |
| Unarmed (cloth wraps) | Fell Wolf (common)        | 4 to 8   | 4.6 (0/20)    | ok   |
| Unarmed (cloth wraps) | Glowworm Grub (critter)   | 1 to 4   | 1.6 (0/20)    | ok   |
| Unarmed (cloth wraps) | Ore Hound (common)        | 4 to 8   | 3.9 (0/20)    | ok   |
| Unarmed (cloth wraps) | Tunnel Rat (critter)      | 1 to 4   | 1.5 (0/20)    | ok   |
| Unarmed (cloth wraps) | Soot Bat (critter)        | 1 to 4   | 1.8 (0/20)    | ok   |
| Unarmed (cloth wraps) | Scree Snake (common)      | 4 to 8   | 3.7 (0/20)    | ok   |
| Unarmed (cloth wraps) | Gravel Golem (common)     | 4 to 8   | 5.2 (0/20)    | ok   |
| Unarmed (cloth wraps) | Ashhawk (common)          | 4 to 8   | 5.6 (0/20)    | ok   |
| Unarmed (cloth wraps) | Furnace Toad (common)     | 4 to 8   | 5.9 (0/20)    | ok   |
| Unarmed (cloth wraps) | Ember Sprite (common)     | 4 to 8   | 3.5 (0/20)    | ok   |
| Unarmed (cloth wraps) | Sulfur Slime (critter)    | 1 to 4   | 2.0 (0/20)    | ok   |
| Unarmed (cloth wraps) | Crag Bear (common)        | 4 to 8   | 5.8 (0/20)    | ok   |
| Unarmed (cloth wraps) | Stone Sentinel (common)   | 4 to 8   | 5.7 (0/20)    | ok   |
| Unarmed (cloth wraps) | Rimeback (elite)          | 20 to 40 | 31.0 (0/20)   | ok   |
| Unarmed (cloth wraps) | Tunnel Crawler (common)   | 4 to 8   | 4.9 (0/20)    | ok   |
| Unarmed (cloth wraps) | Deep Shrieker (common)    | 4 to 8   | 5.0 (0/20)    | ok   |
| Unarmed (cloth wraps) | Cinderwing (miniboss)     | 60 to 90 | 59.3 (0/20)   | ok   |
| Unarmed (cloth wraps) | the Firedamp (miniboss)   | 60 to 90 | 50.6 (2/20)   | out  |
| Unarmed (cloth wraps) | Firedamp Drift (common)   | 4 to 8   | 5.4 (0/20)    | ok   |
| Unarmed (cloth wraps) | Clatterjaw (miniboss)     | 60 to 90 | 61.4 (0/20)   | ok   |
| Unarmed (cloth wraps) | the Slag Golem (miniboss) | 60 to 90 | 144.9 (8/20)  | out  |
| Unarmed (cloth wraps) | the Gatekeeper (miniboss) | 60 to 90 | 69.4 (13/20)  | ok   |
| Ember (fire)          | Hill Pony (critter)       | 1 to 4   | 2.5 (0/20)    | ok   |
| Ember (fire)          | Fell Ibex (critter)       | 1 to 4   | 2.4 (0/20)    | ok   |
| Ember (fire)          | Rock Beetle (common)      | 4 to 8   | 5.0 (0/20)    | ok   |
| Ember (fire)          | Fell Wolf (common)        | 4 to 8   | 5.2 (0/20)    | ok   |
| Ember (fire)          | Glowworm Grub (critter)   | 1 to 4   | 2.1 (0/20)    | ok   |
| Ember (fire)          | Ore Hound (common)        | 4 to 8   | 4.6 (0/20)    | ok   |
| Ember (fire)          | Tunnel Rat (critter)      | 1 to 4   | 2.1 (0/20)    | ok   |
| Ember (fire)          | Soot Bat (critter)        | 1 to 4   | 2.4 (0/20)    | ok   |
| Ember (fire)          | Scree Snake (common)      | 4 to 8   | 5.2 (0/20)    | ok   |
| Ember (fire)          | Gravel Golem (common)     | 4 to 8   | 5.2 (0/20)    | ok   |
| Ember (fire)          | Ashhawk (common)          | 4 to 8   | 5.8 (0/20)    | ok   |
| Ember (fire)          | Furnace Toad (common)     | 4 to 8   | 5.6 (0/20)    | ok   |
| Ember (fire)          | Ember Sprite (common)     | 4 to 8   | 3.9 (0/20)    | ok   |
| Ember (fire)          | Sulfur Slime (critter)    | 1 to 4   | 2.2 (0/20)    | ok   |
| Ember (fire)          | Crag Bear (common)        | 4 to 8   | 4.8 (0/20)    | ok   |
| Ember (fire)          | Stone Sentinel (common)   | 4 to 8   | 5.2 (0/20)    | ok   |
| Ember (fire)          | Rimeback (elite)          | 20 to 40 | 26.1 (0/20)   | ok   |
| Ember (fire)          | Tunnel Crawler (common)   | 4 to 8   | 8.4 (0/20)    | ok   |
| Ember (fire)          | Deep Shrieker (common)    | 4 to 8   | 5.0 (0/20)    | ok   |
| Ember (fire)          | Cinderwing (miniboss)     | 60 to 90 | 49.9 (1/20)   | out  |
| Ember (fire)          | the Firedamp (miniboss)   | 60 to 90 | 212.2 (18/20) | out  |
| Ember (fire)          | Firedamp Drift (common)   | 4 to 8   | 7.8 (0/20)    | ok   |
| Ember (fire)          | Clatterjaw (miniboss)     | 60 to 90 | 45.0 (0/20)   | out  |
| Ember (fire)          | the Slag Golem (miniboss) | 60 to 90 | never (15/20) | out  |
| Ember (fire)          | the Gatekeeper (miniboss) | 60 to 90 | 97.1 (1/20)   | out  |
| Tide (water)          | Hill Pony (critter)       | 1 to 4   | 2.3 (0/20)    | ok   |
| Tide (water)          | Fell Ibex (critter)       | 1 to 4   | 2.3 (0/20)    | ok   |
| Tide (water)          | Rock Beetle (common)      | 4 to 8   | 4.4 (0/20)    | ok   |
| Tide (water)          | Fell Wolf (common)        | 4 to 8   | 4.6 (0/20)    | ok   |
| Tide (water)          | Glowworm Grub (critter)   | 1 to 4   | 1.8 (0/20)    | ok   |
| Tide (water)          | Ore Hound (common)        | 4 to 8   | 4.1 (0/20)    | ok   |
| Tide (water)          | Tunnel Rat (critter)      | 1 to 4   | 2.0 (0/20)    | ok   |
| Tide (water)          | Soot Bat (critter)        | 1 to 4   | 2.0 (0/20)    | ok   |
| Tide (water)          | Scree Snake (common)      | 4 to 8   | 4.9 (0/20)    | ok   |
| Tide (water)          | Gravel Golem (common)     | 4 to 8   | 5.4 (0/20)    | ok   |
| Tide (water)          | Ashhawk (common)          | 4 to 8   | 5.8 (0/20)    | ok   |
| Tide (water)          | Furnace Toad (common)     | 4 to 8   | 5.9 (0/20)    | ok   |
| Tide (water)          | Ember Sprite (common)     | 4 to 8   | 5.7 (0/20)    | ok   |
| Tide (water)          | Sulfur Slime (critter)    | 1 to 4   | 2.1 (0/20)    | ok   |
| Tide (water)          | Crag Bear (common)        | 4 to 8   | 4.5 (0/20)    | ok   |
| Tide (water)          | Stone Sentinel (common)   | 4 to 8   | 4.8 (0/20)    | ok   |
| Tide (water)          | Rimeback (elite)          | 20 to 40 | 31.2 (0/20)   | ok   |
| Tide (water)          | Tunnel Crawler (common)   | 4 to 8   | 7.8 (0/20)    | ok   |
| Tide (water)          | Deep Shrieker (common)    | 4 to 8   | 5.0 (0/20)    | ok   |
| Tide (water)          | Cinderwing (miniboss)     | 60 to 90 | 57.2 (0/20)   | out  |
| Tide (water)          | the Firedamp (miniboss)   | 60 to 90 | 63.9 (7/20)   | ok   |
| Tide (water)          | Firedamp Drift (common)   | 4 to 8   | 4.9 (0/20)    | ok   |
| Tide (water)          | Clatterjaw (miniboss)     | 60 to 90 | 55.0 (0/20)   | out  |
| Tide (water)          | the Slag Golem (miniboss) | 60 to 90 | 66.1 (3/20)   | ok   |
| Tide (water)          | the Gatekeeper (miniboss) | 60 to 90 | 97.3 (3/20)   | out  |
| Stone (earth)         | Hill Pony (critter)       | 1 to 4   | 1.5 (0/20)    | ok   |
| Stone (earth)         | Fell Ibex (critter)       | 1 to 4   | 1.5 (0/20)    | ok   |
| Stone (earth)         | Rock Beetle (common)      | 4 to 8   | 4.8 (0/20)    | ok   |
| Stone (earth)         | Fell Wolf (common)        | 4 to 8   | 3.8 (0/20)    | ok   |
| Stone (earth)         | Glowworm Grub (critter)   | 1 to 4   | 0.9 (0/20)    | ok   |
| Stone (earth)         | Ore Hound (common)        | 4 to 8   | 3.3 (0/20)    | ok   |
| Stone (earth)         | Tunnel Rat (critter)      | 1 to 4   | 0.9 (0/20)    | ok   |
| Stone (earth)         | Soot Bat (critter)        | 1 to 4   | 0.9 (0/20)    | ok   |
| Stone (earth)         | Scree Snake (common)      | 4 to 8   | 3.7 (0/20)    | ok   |
| Stone (earth)         | Gravel Golem (common)     | 4 to 8   | 5.5 (0/20)    | ok   |
| Stone (earth)         | Ashhawk (common)          | 4 to 8   | 3.8 (0/20)    | ok   |
| Stone (earth)         | Furnace Toad (common)     | 4 to 8   | 4.8 (0/20)    | ok   |
| Stone (earth)         | Ember Sprite (common)     | 4 to 8   | 2.7 (0/20)    | out  |
| Stone (earth)         | Sulfur Slime (critter)    | 1 to 4   | 1.5 (0/20)    | ok   |
| Stone (earth)         | Crag Bear (common)        | 4 to 8   | 5.3 (0/20)    | ok   |
| Stone (earth)         | Stone Sentinel (common)   | 4 to 8   | 4.7 (0/20)    | ok   |
| Stone (earth)         | Rimeback (elite)          | 20 to 40 | 26.1 (2/20)   | ok   |
| Stone (earth)         | Tunnel Crawler (common)   | 4 to 8   | 5.2 (0/20)    | ok   |
| Stone (earth)         | Deep Shrieker (common)    | 4 to 8   | 2.7 (0/20)    | out  |
| Stone (earth)         | Cinderwing (miniboss)     | 60 to 90 | 54.7 (0/20)   | out  |
| Stone (earth)         | the Firedamp (miniboss)   | 60 to 90 | 54.6 (6/20)   | out  |
| Stone (earth)         | Firedamp Drift (common)   | 4 to 8   | 4.2 (0/20)    | ok   |
| Stone (earth)         | Clatterjaw (miniboss)     | 60 to 90 | 55.3 (0/20)   | out  |
| Stone (earth)         | the Slag Golem (miniboss) | 60 to 90 | 150.7 (14/20) | out  |
| Stone (earth)         | the Gatekeeper (miniboss) | 60 to 90 | 67.6 (3/20)   | ok   |

## Technique lines (POW-M8-09B)

One cast at rank 30 in tier 4 gear on a Mireling that stands still, with the damage its statuses do over the next 10 s, beside the band 15 technique of the same skill. Cost is in whole points.

| Technique        | Band | Damage in 10 s | Cost       | Damage per 100 | Cooldown |
| ---------------- | ---- | -------------- | ---------- | -------------- | -------- |
| blades_rend      | 30   | 49             | 35 Stamina | 140.0          | 3.0 s    |
| blades_crosscut  | 15   | 48             | 30 Stamina | 160.0          | 2.0 s    |
| heavy_quake      | 30   | 67             | 55 Stamina | 121.8          | 5.0 s    |
| heavy_whirl      | 15   | 47             | 50 Stamina | 94.0           | 4.0 s    |
| polearms_vault   | 30   | 37             | 40 Stamina | 92.5           | 4.0 s    |
| polearms_sweep   | 15   | 32             | 30 Stamina | 106.7          | 2.3 s    |
| archery_pinning  | 30   | 38             | 40 Stamina | 95.0           | 4.0 s    |
| archery_scatter  | 15   | 17             | 40 Stamina | 42.5           | 3.0 s    |
| ember_fire_field | 30   | 20             | 55 Focus   | 36.4           | 8.0 s    |
| ember_flame_ring | 15   | 34             | 45 Focus   | 75.6           | 5.0 s    |
| tide_bubble      | 30   | 20             | 40 Focus   | 50.0           | 4.0 s    |
| tide_undertow    | 15   | 31             | 40 Focus   | 77.5           | 4.0 s    |
| gale_cyclone     | 30   | 40             | 50 Focus   | 80.0           | 6.0 s    |
| gale_gust        | 0    | 40             | 25 Focus   | 160.0          | 2.0 s    |

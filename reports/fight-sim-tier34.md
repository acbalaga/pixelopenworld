# Fight simulator: tiers 3 and 4

Made by `npm run fight-sim -- --tier34` (POW-M8-09A). Do not edit by hand. 20 seeds per cell. Each tier 3 creature with a role, met alone by every build at the par rank of tiers 2, 3 and 4 (15, 22, 30) in that tier's gear (`tools/fight-sim/builds.ts`). Each cell is the median time to kill in seconds, then fights lost over fights. Magic builds cast their tier 2 spells at tiers 2 and 3; at tier 4 (rank 30) Ember and Tide add their rank 30 spell (POW-M8-09B).

**At tier 3 par:** 177 of 216 cells inside the target band (0.75 s of give). The avatar fell in 47 of 4320 fights.

| Build | Creature | Target s | Tier 2 | Tier 3 | Tier 4 |
| --- | --- | --- | --- | --- | --- |
| Blades (sword) | Mireling (elite) | 20 to 40 | 26.1 (0/20) | 19.0 (0/20) | 14.4 (0/20) |
| Blades (sword) | the Sea Hag's Crab (miniboss) | 60 to 90 | 72.7 (1/20) | 56.4 (0/20) | 44.3 (0/20) |
| Blades (sword) | the Drowned Captain (miniboss) | 60 to 90 | 74.7 (3/20) | 56.0 (0/20) | 40.0 (0/20) |
| Blades (sword) | the Razorbeak Queen (miniboss) | 60 to 90 | 67.7 (0/20) | 52.1 (0/20) | 36.5 (0/20) |
| Blades (sword) | Old Coil (boss) | 180 to 300 | 201.5 (4/20) | 159.2 (1/20) | 121.4 (0/20) |
| Blades (sword) | Reef Eel (common) | 4 to 8 | 5.7 (0/20) | 4.6 (0/20) | 3.8 (0/20) |
| Blades (sword) | Jellyfloat (common) | 4 to 8 | 5.2 (0/20) | 4.4 (0/20) | 3.7 (0/20) |
| Blades (sword) | Reef Shark (elite) | 20 to 40 | 22.4 (0/20) | 16.4 (0/20) | 13.2 (0/20) |
| Blades (sword) | Coilback (elite) | 20 to 40 | 34.1 (0/20) | 25.3 (0/20) | 19.3 (0/20) |
| Blades (sword) | Sand Hopper (critter) | 1 to 4 | 1.0 (0/20) | 1.0 (0/20) | 1.0 (0/20) |
| Blades (sword) | Shore Otter (critter) | 1 to 4 | 3.3 (0/20) | 2.9 (0/20) | 2.3 (0/20) |
| Blades (sword) | Shellback Tortoise (common) | 4 to 8 | 6.4 (0/20) | 5.1 (0/20) | 4.5 (0/20) |
| Blades (sword) | Saltwisp (critter) | 1 to 4 | 3.0 (0/20) | 2.6 (0/20) | 2.2 (0/20) |
| Blades (sword) | Dune Jackal (common) | 4 to 8 | 6.2 (0/20) | 5.1 (0/20) | 3.8 (0/20) |
| Blades (sword) | Saltcrab (common) | 4 to 8 | 7.0 (0/20) | 5.3 (0/20) | 4.4 (0/20) |
| Blades (sword) | Brine Slug (common) | 4 to 8 | 5.8 (0/20) | 4.8 (0/20) | 4.3 (0/20) |
| Blades (sword) | Cliff Goat (common) | 4 to 8 | 6.0 (0/20) | 4.6 (0/20) | 3.7 (0/20) |
| Blades (sword) | Gull Raider (critter) | 1 to 4 | 2.6 (0/20) | 2.3 (0/20) | 2.0 (0/20) |
| Blades (sword) | Wreck Rat (critter) | 1 to 4 | 1.6 (0/20) | 1.0 (0/20) | 1.0 (0/20) |
| Blades (sword) | Kelp Lurker (common) | 4 to 8 | 6.8 (0/20) | 5.2 (0/20) | 4.6 (0/20) |
| Blades (sword) | Drowned Sailor (common) | 4 to 8 | 7.3 (0/20) | 5.3 (0/20) | 4.5 (0/20) |
| Blades (sword) | Storm Petrel (critter) | 1 to 4 | 1.0 (0/20) | 1.0 (0/20) | 1.0 (0/20) |
| Blades (sword) | Barnacle Brute (common) | 4 to 8 | 6.3 (0/20) | 5.3 (0/20) | 4.6 (0/20) |
| Blades (sword) | Razorbeak (common) | 4 to 8 | 5.7 (0/20) | 4.7 (0/20) | 3.8 (0/20) |
| Blades (sword) | Coral Crawler (common) | 4 to 8 | 6.3 (0/20) | 5.5 (0/20) | 4.9 (0/20) |
| Blades (sword) | Cave Shrieker (common) | 4 to 8 | 4.4 (0/20) | 3.5 (0/20) | 3.0 (0/20) |
| Blades (sword) | Kingclaw (miniboss) | 60 to 90 | 72.0 (5/20) | 51.2 (3/20) | 39.0 (1/20) |
| Polearms (spear) | Mireling (elite) | 20 to 40 | 24.9 (0/20) | 18.7 (0/20) | 13.3 (0/20) |
| Polearms (spear) | the Sea Hag's Crab (miniboss) | 60 to 90 | 60.9 (0/20) | 44.5 (0/20) | 36.0 (0/20) |
| Polearms (spear) | the Drowned Captain (miniboss) | 60 to 90 | 59.9 (0/20) | 43.2 (0/20) | 33.4 (0/20) |
| Polearms (spear) | the Razorbeak Queen (miniboss) | 60 to 90 | 57.5 (0/20) | 43.8 (0/20) | 32.4 (0/20) |
| Polearms (spear) | Old Coil (boss) | 180 to 300 | 192.1 (3/20) | 140.4 (0/20) | 105.2 (0/20) |
| Polearms (spear) | Reef Eel (common) | 4 to 8 | 7.5 (0/20) | 5.0 (0/20) | 4.0 (0/20) |
| Polearms (spear) | Jellyfloat (common) | 4 to 8 | 4.2 (0/20) | 3.4 (0/20) | 2.8 (0/20) |
| Polearms (spear) | Reef Shark (elite) | 20 to 40 | 17.7 (0/20) | 12.9 (0/20) | 9.7 (0/20) |
| Polearms (spear) | Coilback (elite) | 20 to 40 | 34.5 (6/20) | 25.9 (2/20) | 18.9 (0/20) |
| Polearms (spear) | Sand Hopper (critter) | 1 to 4 | 2.0 (0/20) | 0.8 (0/20) | 0.8 (0/20) |
| Polearms (spear) | Shore Otter (critter) | 1 to 4 | 3.5 (0/20) | 2.8 (0/20) | 0.8 (0/20) |
| Polearms (spear) | Shellback Tortoise (common) | 4 to 8 | 5.7 (0/20) | 4.4 (0/20) | 3.6 (0/20) |
| Polearms (spear) | Saltwisp (critter) | 1 to 4 | 2.4 (0/20) | 1.7 (0/20) | 1.7 (0/20) |
| Polearms (spear) | Dune Jackal (common) | 4 to 8 | 6.7 (0/20) | 5.5 (0/20) | 4.5 (0/20) |
| Polearms (spear) | Saltcrab (common) | 4 to 8 | 6.5 (0/20) | 5.3 (0/20) | 3.6 (0/20) |
| Polearms (spear) | Brine Slug (common) | 4 to 8 | 4.8 (0/20) | 3.5 (0/20) | 2.8 (0/20) |
| Polearms (spear) | Cliff Goat (common) | 4 to 8 | 7.3 (0/20) | 6.0 (0/20) | 4.4 (0/20) |
| Polearms (spear) | Gull Raider (critter) | 1 to 4 | 2.5 (0/20) | 2.5 (0/20) | 0.8 (0/20) |
| Polearms (spear) | Wreck Rat (critter) | 1 to 4 | 2.1 (0/20) | 2.0 (0/20) | 0.8 (0/20) |
| Polearms (spear) | Kelp Lurker (common) | 4 to 8 | 5.5 (0/20) | 4.2 (0/20) | 2.8 (0/20) |
| Polearms (spear) | Drowned Sailor (common) | 4 to 8 | 6.1 (0/20) | 4.8 (0/20) | 3.6 (0/20) |
| Polearms (spear) | Storm Petrel (critter) | 1 to 4 | 2.5 (0/20) | 0.8 (0/20) | 0.8 (0/20) |
| Polearms (spear) | Barnacle Brute (common) | 4 to 8 | 6.5 (0/20) | 5.0 (0/20) | 3.7 (0/20) |
| Polearms (spear) | Razorbeak (common) | 4 to 8 | 6.3 (0/20) | 5.0 (0/20) | 3.6 (0/20) |
| Polearms (spear) | Coral Crawler (common) | 4 to 8 | 7.6 (0/20) | 5.5 (0/20) | 3.9 (0/20) |
| Polearms (spear) | Cave Shrieker (common) | 4 to 8 | 4.5 (0/20) | 3.8 (0/20) | 3.1 (0/20) |
| Polearms (spear) | Kingclaw (miniboss) | 60 to 90 | 55.5 (0/20) | 39.3 (0/20) | 31.8 (0/20) |
| Heavy Arms (maul) | Mireling (elite) | 20 to 40 | 31.9 (0/20) | 25.5 (0/20) | 19.5 (0/20) |
| Heavy Arms (maul) | the Sea Hag's Crab (miniboss) | 60 to 90 | 84.3 (6/20) | 67.6 (1/20) | 57.2 (0/20) |
| Heavy Arms (maul) | the Drowned Captain (miniboss) | 60 to 90 | 83.9 (13/20) | 67.8 (5/20) | 51.5 (1/20) |
| Heavy Arms (maul) | the Razorbeak Queen (miniboss) | 60 to 90 | 82.9 (1/20) | 67.7 (0/20) | 51.9 (0/20) |
| Heavy Arms (maul) | Old Coil (boss) | 180 to 300 | 232.6 (14/20) | 191.0 (5/20) | 151.9 (5/20) |
| Heavy Arms (maul) | Reef Eel (common) | 4 to 8 | 7.9 (0/20) | 7.0 (0/20) | 5.0 (0/20) |
| Heavy Arms (maul) | Jellyfloat (common) | 4 to 8 | 6.4 (0/20) | 4.4 (0/20) | 4.1 (0/20) |
| Heavy Arms (maul) | Reef Shark (elite) | 20 to 40 | 29.0 (0/20) | 22.2 (0/20) | 18.0 (0/20) |
| Heavy Arms (maul) | Coilback (elite) | 20 to 40 | 42.8 (6/20) | 32.4 (1/20) | 25.7 (0/20) |
| Heavy Arms (maul) | Sand Hopper (critter) | 1 to 4 | 1.3 (0/20) | 1.3 (0/20) | 1.3 (0/20) |
| Heavy Arms (maul) | Shore Otter (critter) | 1 to 4 | 2.4 (0/20) | 2.4 (0/20) | 1.3 (0/20) |
| Heavy Arms (maul) | Shellback Tortoise (common) | 4 to 8 | 7.8 (0/20) | 6.6 (0/20) | 4.9 (0/20) |
| Heavy Arms (maul) | Saltwisp (critter) | 1 to 4 | 2.4 (0/20) | 1.3 (0/20) | 1.3 (0/20) |
| Heavy Arms (maul) | Dune Jackal (common) | 4 to 8 | 8.5 (0/20) | 6.1 (0/20) | 5.8 (0/20) |
| Heavy Arms (maul) | Saltcrab (common) | 4 to 8 | 7.2 (0/20) | 6.0 (0/20) | 4.1 (0/20) |
| Heavy Arms (maul) | Brine Slug (common) | 4 to 8 | 8.0 (0/20) | 6.1 (0/20) | 4.9 (0/20) |
| Heavy Arms (maul) | Cliff Goat (common) | 4 to 8 | 8.3 (0/20) | 6.9 (0/20) | 5.0 (0/20) |
| Heavy Arms (maul) | Gull Raider (critter) | 1 to 4 | 2.4 (0/20) | 1.3 (0/20) | 1.3 (0/20) |
| Heavy Arms (maul) | Wreck Rat (critter) | 1 to 4 | 2.4 (0/20) | 2.4 (0/20) | 1.3 (0/20) |
| Heavy Arms (maul) | Kelp Lurker (common) | 4 to 8 | 7.5 (0/20) | 5.9 (0/20) | 5.1 (0/20) |
| Heavy Arms (maul) | Drowned Sailor (common) | 4 to 8 | 7.7 (0/20) | 5.9 (0/20) | 4.8 (0/20) |
| Heavy Arms (maul) | Storm Petrel (critter) | 1 to 4 | 1.3 (0/20) | 1.3 (0/20) | 1.3 (0/20) |
| Heavy Arms (maul) | Barnacle Brute (common) | 4 to 8 | 8.6 (0/20) | 6.6 (0/20) | 5.0 (0/20) |
| Heavy Arms (maul) | Razorbeak (common) | 4 to 8 | 7.1 (0/20) | 6.0 (0/20) | 4.1 (0/20) |
| Heavy Arms (maul) | Coral Crawler (common) | 4 to 8 | 5.9 (0/20) | 5.8 (0/20) | 4.8 (0/20) |
| Heavy Arms (maul) | Cave Shrieker (common) | 4 to 8 | 4.4 (0/20) | 3.4 (0/20) | 2.4 (0/20) |
| Heavy Arms (maul) | Kingclaw (miniboss) | 60 to 90 | 82.1 (15/20) | 65.1 (7/20) | 51.1 (3/20) |
| Archery (bow) | Mireling (elite) | 20 to 40 | 19.7 (0/20) | 13.6 (0/20) | 11.4 (0/20) |
| Archery (bow) | the Sea Hag's Crab (miniboss) | 60 to 90 | 41.6 (0/20) | 30.3 (0/20) | 22.0 (0/20) |
| Archery (bow) | the Drowned Captain (miniboss) | 60 to 90 | 39.6 (0/20) | 29.6 (0/20) | 22.3 (0/20) |
| Archery (bow) | the Razorbeak Queen (miniboss) | 60 to 90 | 59.4 (0/20) | 43.8 (0/20) | 33.8 (0/20) |
| Archery (bow) | Old Coil (boss) | 180 to 300 | 150.1 (0/20) | 109.3 (0/20) | 82.9 (0/20) |
| Archery (bow) | Reef Eel (common) | 4 to 8 | 5.2 (0/20) | 4.0 (0/20) | 3.6 (0/20) |
| Archery (bow) | Jellyfloat (common) | 4 to 8 | 4.3 (0/20) | 3.6 (0/20) | 3.0 (0/20) |
| Archery (bow) | Reef Shark (elite) | 20 to 40 | 14.8 (0/20) | 11.4 (0/20) | 9.0 (0/20) |
| Archery (bow) | Coilback (elite) | 20 to 40 | 24.4 (0/20) | 17.7 (0/20) | 14.2 (0/20) |
| Archery (bow) | Sand Hopper (critter) | 1 to 4 | 1.9 (0/20) | 1.4 (0/20) | 1.3 (0/20) |
| Archery (bow) | Shore Otter (critter) | 1 to 4 | 3.4 (0/20) | 2.8 (0/20) | 2.1 (0/20) |
| Archery (bow) | Shellback Tortoise (common) | 4 to 8 | 5.0 (0/20) | 3.7 (0/20) | 3.5 (0/20) |
| Archery (bow) | Saltwisp (critter) | 1 to 4 | 2.5 (0/20) | 2.4 (0/20) | 1.7 (0/20) |
| Archery (bow) | Dune Jackal (common) | 4 to 8 | 6.8 (0/20) | 5.0 (0/20) | 4.2 (0/20) |
| Archery (bow) | Saltcrab (common) | 4 to 8 | 5.3 (0/20) | 4.3 (0/20) | 3.5 (0/20) |
| Archery (bow) | Brine Slug (common) | 4 to 8 | 4.9 (0/20) | 3.6 (0/20) | 3.5 (0/20) |
| Archery (bow) | Cliff Goat (common) | 4 to 8 | 7.5 (0/20) | 5.2 (0/20) | 4.6 (0/20) |
| Archery (bow) | Gull Raider (critter) | 1 to 4 | 3.2 (0/20) | 2.8 (0/20) | 2.2 (0/20) |
| Archery (bow) | Wreck Rat (critter) | 1 to 4 | 2.8 (0/20) | 2.1 (0/20) | 1.6 (0/20) |
| Archery (bow) | Kelp Lurker (common) | 4 to 8 | 5.5 (0/20) | 4.2 (0/20) | 3.5 (0/20) |
| Archery (bow) | Drowned Sailor (common) | 4 to 8 | 5.8 (0/20) | 4.3 (0/20) | 3.4 (0/20) |
| Archery (bow) | Storm Petrel (critter) | 1 to 4 | 2.8 (0/20) | 2.2 (0/20) | 2.2 (0/20) |
| Archery (bow) | Barnacle Brute (common) | 4 to 8 | 5.6 (0/20) | 4.4 (0/20) | 3.6 (0/20) |
| Archery (bow) | Razorbeak (common) | 4 to 8 | 9.1 (0/20) | 7.0 (0/20) | 4.5 (0/20) |
| Archery (bow) | Coral Crawler (common) | 4 to 8 | 11.8 (0/20) | 8.7 (0/20) | 6.9 (0/20) |
| Archery (bow) | Cave Shrieker (common) | 4 to 8 | 4.8 (0/20) | 3.5 (0/20) | 3.4 (0/20) |
| Archery (bow) | Kingclaw (miniboss) | 60 to 90 | 66.4 (0/20) | 48.4 (0/20) | 35.0 (0/20) |
| Unarmed (cloth wraps) | Mireling (elite) | 20 to 40 | 24.4 (0/20) | 18.7 (0/20) | 14.7 (0/20) |
| Unarmed (cloth wraps) | the Sea Hag's Crab (miniboss) | 60 to 90 | 66.0 (0/20) | 50.0 (0/20) | 37.1 (0/20) |
| Unarmed (cloth wraps) | the Drowned Captain (miniboss) | 60 to 90 | 65.2 (4/20) | 52.5 (0/20) | 37.3 (0/20) |
| Unarmed (cloth wraps) | the Razorbeak Queen (miniboss) | 60 to 90 | 59.7 (0/20) | 45.7 (0/20) | 33.3 (0/20) |
| Unarmed (cloth wraps) | Old Coil (boss) | 180 to 300 | 167.3 (2/20) | 133.6 (0/20) | 103.8 (0/20) |
| Unarmed (cloth wraps) | Reef Eel (common) | 4 to 8 | 5.7 (0/20) | 4.9 (0/20) | 3.3 (0/20) |
| Unarmed (cloth wraps) | Jellyfloat (common) | 4 to 8 | 5.6 (0/20) | 4.0 (0/20) | 2.4 (0/20) |
| Unarmed (cloth wraps) | Reef Shark (elite) | 20 to 40 | 19.6 (0/20) | 15.6 (0/20) | 10.7 (0/20) |
| Unarmed (cloth wraps) | Coilback (elite) | 20 to 40 | 31.5 (0/20) | 23.2 (0/20) | 17.6 (0/20) |
| Unarmed (cloth wraps) | Sand Hopper (critter) | 1 to 4 | 1.5 (0/20) | 1.5 (0/20) | 0.5 (0/20) |
| Unarmed (cloth wraps) | Shore Otter (critter) | 1 to 4 | 3.0 (0/20) | 2.6 (0/20) | 2.2 (0/20) |
| Unarmed (cloth wraps) | Shellback Tortoise (common) | 4 to 8 | 5.6 (0/20) | 4.8 (0/20) | 2.8 (0/20) |
| Unarmed (cloth wraps) | Saltwisp (critter) | 1 to 4 | 2.7 (0/20) | 2.4 (0/20) | 2.1 (0/20) |
| Unarmed (cloth wraps) | Dune Jackal (common) | 4 to 8 | 5.8 (0/20) | 4.8 (0/20) | 4.0 (0/20) |
| Unarmed (cloth wraps) | Saltcrab (common) | 4 to 8 | 5.5 (0/20) | 4.8 (0/20) | 4.0 (0/20) |
| Unarmed (cloth wraps) | Brine Slug (common) | 4 to 8 | 5.2 (0/20) | 4.4 (0/20) | 2.8 (0/20) |
| Unarmed (cloth wraps) | Cliff Goat (common) | 4 to 8 | 6.2 (0/20) | 5.0 (0/20) | 4.2 (0/20) |
| Unarmed (cloth wraps) | Gull Raider (critter) | 1 to 4 | 2.3 (0/20) | 1.9 (0/20) | 1.8 (0/20) |
| Unarmed (cloth wraps) | Wreck Rat (critter) | 1 to 4 | 2.0 (0/20) | 1.9 (0/20) | 1.5 (0/20) |
| Unarmed (cloth wraps) | Kelp Lurker (common) | 4 to 8 | 5.6 (0/20) | 4.9 (0/20) | 4.0 (0/20) |
| Unarmed (cloth wraps) | Drowned Sailor (common) | 4 to 8 | 5.5 (0/20) | 4.7 (0/20) | 3.9 (0/20) |
| Unarmed (cloth wraps) | Storm Petrel (critter) | 1 to 4 | 1.9 (0/20) | 1.9 (0/20) | 0.5 (0/20) |
| Unarmed (cloth wraps) | Barnacle Brute (common) | 4 to 8 | 6.1 (0/20) | 5.1 (0/20) | 3.3 (0/20) |
| Unarmed (cloth wraps) | Razorbeak (common) | 4 to 8 | 5.5 (0/20) | 4.8 (0/20) | 4.0 (0/20) |
| Unarmed (cloth wraps) | Coral Crawler (common) | 4 to 8 | 5.6 (0/20) | 4.8 (0/20) | 3.9 (0/20) |
| Unarmed (cloth wraps) | Cave Shrieker (common) | 4 to 8 | 3.9 (0/20) | 3.1 (0/20) | 2.7 (0/20) |
| Unarmed (cloth wraps) | Kingclaw (miniboss) | 60 to 90 | 66.3 (0/20) | 48.7 (1/20) | 38.5 (0/20) |
| Ember (fire) | Mireling (elite) | 20 to 40 | 28.1 (0/20) | 22.7 (0/20) | 18.5 (0/20) |
| Ember (fire) | the Sea Hag's Crab (miniboss) | 60 to 90 | 67.2 (0/20) | 57.6 (0/20) | 50.4 (0/20) |
| Ember (fire) | the Drowned Captain (miniboss) | 60 to 90 | 75.6 (2/20) | 60.9 (1/20) | 48.4 (2/20) |
| Ember (fire) | the Razorbeak Queen (miniboss) | 60 to 90 | 72.9 (0/20) | 57.1 (0/20) | 47.2 (0/20) |
| Ember (fire) | Old Coil (boss) | 180 to 300 | 210.9 (8/20) | 160.9 (1/20) | 134.3 (7/20) |
| Ember (fire) | Reef Eel (common) | 4 to 8 | 7.0 (0/20) | 6.1 (0/20) | 5.3 (0/20) |
| Ember (fire) | Jellyfloat (common) | 4 to 8 | 6.7 (0/20) | 5.9 (0/20) | 4.3 (0/20) |
| Ember (fire) | Reef Shark (elite) | 20 to 40 | 23.6 (0/20) | 19.3 (0/20) | 15.6 (0/20) |
| Ember (fire) | Coilback (elite) | 20 to 40 | 36.7 (5/20) | 29.2 (1/20) | 23.7 (0/20) |
| Ember (fire) | Sand Hopper (critter) | 1 to 4 | 2.3 (0/20) | 2.3 (0/20) | 1.8 (0/20) |
| Ember (fire) | Shore Otter (critter) | 1 to 4 | 4.7 (0/20) | 4.6 (0/20) | 2.9 (0/20) |
| Ember (fire) | Shellback Tortoise (common) | 4 to 8 | 7.0 (0/20) | 6.1 (0/20) | 5.3 (0/20) |
| Ember (fire) | Saltwisp (critter) | 1 to 4 | 3.4 (0/20) | 2.9 (0/20) | 2.6 (0/20) |
| Ember (fire) | Dune Jackal (common) | 4 to 8 | 7.6 (0/20) | 6.7 (0/20) | 5.3 (0/20) |
| Ember (fire) | Saltcrab (common) | 4 to 8 | 7.2 (0/20) | 5.9 (0/20) | 5.3 (0/20) |
| Ember (fire) | Brine Slug (common) | 4 to 8 | 7.3 (0/20) | 5.7 (0/20) | 5.0 (0/20) |
| Ember (fire) | Cliff Goat (common) | 4 to 8 | 7.9 (0/20) | 6.6 (0/20) | 5.3 (0/20) |
| Ember (fire) | Gull Raider (critter) | 1 to 4 | 4.2 (0/20) | 3.7 (0/20) | 2.7 (0/20) |
| Ember (fire) | Wreck Rat (critter) | 1 to 4 | 2.8 (0/20) | 2.3 (0/20) | 2.3 (0/20) |
| Ember (fire) | Kelp Lurker (common) | 4 to 8 | 7.6 (0/20) | 5.9 (0/20) | 5.0 (0/20) |
| Ember (fire) | Drowned Sailor (common) | 4 to 8 | 7.4 (0/20) | 5.9 (0/20) | 4.9 (0/20) |
| Ember (fire) | Storm Petrel (critter) | 1 to 4 | 2.7 (0/20) | 2.7 (0/20) | 2.3 (0/20) |
| Ember (fire) | Barnacle Brute (common) | 4 to 8 | 7.3 (0/20) | 6.4 (0/20) | 5.7 (0/20) |
| Ember (fire) | Razorbeak (common) | 4 to 8 | 6.9 (0/20) | 5.9 (0/20) | 5.5 (0/20) |
| Ember (fire) | Coral Crawler (common) | 4 to 8 | 6.7 (0/20) | 6.4 (0/20) | 5.5 (0/20) |
| Ember (fire) | Cave Shrieker (common) | 4 to 8 | 5.8 (0/20) | 5.0 (0/20) | 4.5 (0/20) |
| Ember (fire) | Kingclaw (miniboss) | 60 to 90 | 73.3 (6/20) | 57.2 (2/20) | 45.0 (2/20) |
| Tide (water) | Mireling (elite) | 20 to 40 | 33.3 (0/20) | 26.0 (0/20) | 21.8 (0/20) |
| Tide (water) | the Sea Hag's Crab (miniboss) | 60 to 90 | 83.8 (2/20) | 68.3 (0/20) | 63.0 (0/20) |
| Tide (water) | the Drowned Captain (miniboss) | 60 to 90 | 85.9 (7/20) | 68.6 (1/20) | 57.3 (0/20) |
| Tide (water) | the Razorbeak Queen (miniboss) | 60 to 90 | 81.9 (0/20) | 68.7 (0/20) | 52.7 (0/20) |
| Tide (water) | Old Coil (boss) | 180 to 300 | 222.8 (5/20) | 180.3 (4/20) | 154.5 (0/20) |
| Tide (water) | Reef Eel (common) | 4 to 8 | 8.1 (0/20) | 7.2 (0/20) | 6.6 (0/20) |
| Tide (water) | Jellyfloat (common) | 4 to 8 | 7.3 (0/20) | 6.3 (0/20) | 5.6 (0/20) |
| Tide (water) | Reef Shark (elite) | 20 to 40 | 27.4 (0/20) | 22.5 (0/20) | 19.1 (0/20) |
| Tide (water) | Coilback (elite) | 20 to 40 | 42.3 (5/20) | 32.8 (3/20) | 26.9 (1/20) |
| Tide (water) | Sand Hopper (critter) | 1 to 4 | 2.2 (0/20) | 2.0 (0/20) | 2.0 (0/20) |
| Tide (water) | Shore Otter (critter) | 1 to 4 | 5.4 (0/20) | 5.0 (0/20) | 2.7 (0/20) |
| Tide (water) | Shellback Tortoise (common) | 4 to 8 | 8.3 (0/20) | 7.3 (0/20) | 6.9 (0/20) |
| Tide (water) | Saltwisp (critter) | 1 to 4 | 3.5 (0/20) | 2.9 (0/20) | 2.6 (0/20) |
| Tide (water) | Dune Jackal (common) | 4 to 8 | 8.4 (0/20) | 7.4 (0/20) | 5.9 (0/20) |
| Tide (water) | Saltcrab (common) | 4 to 8 | 8.3 (0/20) | 7.0 (0/20) | 6.7 (0/20) |
| Tide (water) | Brine Slug (common) | 4 to 8 | 7.9 (0/20) | 6.9 (0/20) | 6.1 (0/20) |
| Tide (water) | Cliff Goat (common) | 4 to 8 | 8.9 (0/20) | 7.7 (0/20) | 5.9 (0/20) |
| Tide (water) | Gull Raider (critter) | 1 to 4 | 4.0 (0/20) | 3.7 (0/20) | 3.0 (0/20) |
| Tide (water) | Wreck Rat (critter) | 1 to 4 | 3.3 (0/20) | 3.3 (0/20) | 3.0 (0/20) |
| Tide (water) | Kelp Lurker (common) | 4 to 8 | 8.7 (0/20) | 7.4 (0/20) | 6.5 (0/20) |
| Tide (water) | Drowned Sailor (common) | 4 to 8 | 8.4 (0/20) | 7.1 (0/20) | 6.6 (0/20) |
| Tide (water) | Storm Petrel (critter) | 1 to 4 | 3.9 (0/20) | 3.7 (0/20) | 2.1 (0/20) |
| Tide (water) | Barnacle Brute (common) | 4 to 8 | 8.5 (0/20) | 7.5 (0/20) | 6.6 (0/20) |
| Tide (water) | Razorbeak (common) | 4 to 8 | 7.7 (0/20) | 6.1 (0/20) | 5.3 (0/20) |
| Tide (water) | Coral Crawler (common) | 4 to 8 | 8.3 (0/20) | 7.4 (0/20) | 6.9 (0/20) |
| Tide (water) | Cave Shrieker (common) | 4 to 8 | 7.2 (0/20) | 6.9 (0/20) | 4.8 (0/20) |
| Tide (water) | Kingclaw (miniboss) | 60 to 90 | 85.0 (12/20) | 64.2 (3/20) | 55.0 (2/20) |
| Stone (earth) | Mireling (elite) | 20 to 40 | 27.6 (0/20) | 22.0 (0/20) | 17.5 (0/20) |
| Stone (earth) | the Sea Hag's Crab (miniboss) | 60 to 90 | 77.1 (0/20) | 61.2 (0/20) | 52.0 (0/20) |
| Stone (earth) | the Drowned Captain (miniboss) | 60 to 90 | 79.2 (5/20) | 62.7 (1/20) | 48.7 (0/20) |
| Stone (earth) | the Razorbeak Queen (miniboss) | 60 to 90 | 72.9 (0/20) | 59.4 (0/20) | 47.2 (0/20) |
| Stone (earth) | Old Coil (boss) | 180 to 300 | 217.9 (5/20) | 162.9 (3/20) | 141.6 (1/20) |
| Stone (earth) | Reef Eel (common) | 4 to 8 | 6.9 (0/20) | 5.1 (0/20) | 3.9 (0/20) |
| Stone (earth) | Jellyfloat (common) | 4 to 8 | 5.5 (0/20) | 4.0 (0/20) | 3.5 (0/20) |
| Stone (earth) | Reef Shark (elite) | 20 to 40 | 23.5 (0/20) | 18.3 (0/20) | 15.8 (0/20) |
| Stone (earth) | Coilback (elite) | 20 to 40 | 35.7 (2/20) | 28.3 (0/20) | 22.7 (0/20) |
| Stone (earth) | Sand Hopper (critter) | 1 to 4 | 1.3 (0/20) | 0.9 (0/20) | 0.9 (0/20) |
| Stone (earth) | Shore Otter (critter) | 1 to 4 | 1.8 (0/20) | 1.8 (0/20) | 1.3 (0/20) |
| Stone (earth) | Shellback Tortoise (common) | 4 to 8 | 6.9 (0/20) | 5.1 (0/20) | 4.0 (0/20) |
| Stone (earth) | Saltwisp (critter) | 1 to 4 | 1.8 (0/20) | 1.3 (0/20) | 1.3 (0/20) |
| Stone (earth) | Dune Jackal (common) | 4 to 8 | 6.4 (0/20) | 5.2 (0/20) | 4.4 (0/20) |
| Stone (earth) | Saltcrab (common) | 4 to 8 | 7.0 (0/20) | 5.9 (0/20) | 4.0 (0/20) |
| Stone (earth) | Brine Slug (common) | 4 to 8 | 6.7 (0/20) | 5.5 (0/20) | 3.8 (0/20) |
| Stone (earth) | Cliff Goat (common) | 4 to 8 | 7.0 (0/20) | 5.4 (0/20) | 4.5 (0/20) |
| Stone (earth) | Gull Raider (critter) | 1 to 4 | 1.8 (0/20) | 1.3 (0/20) | 1.3 (0/20) |
| Stone (earth) | Wreck Rat (critter) | 1 to 4 | 1.8 (0/20) | 1.3 (0/20) | 1.3 (0/20) |
| Stone (earth) | Kelp Lurker (common) | 4 to 8 | 7.3 (0/20) | 6.4 (0/20) | 4.0 (0/20) |
| Stone (earth) | Drowned Sailor (common) | 4 to 8 | 6.9 (0/20) | 6.1 (0/20) | 3.9 (0/20) |
| Stone (earth) | Storm Petrel (critter) | 1 to 4 | 1.3 (0/20) | 1.3 (0/20) | 0.9 (0/20) |
| Stone (earth) | Barnacle Brute (common) | 4 to 8 | 7.3 (0/20) | 5.4 (0/20) | 4.5 (0/20) |
| Stone (earth) | Razorbeak (common) | 4 to 8 | 6.6 (0/20) | 5.4 (0/20) | 4.6 (0/20) |
| Stone (earth) | Coral Crawler (common) | 4 to 8 | 5.8 (0/20) | 4.9 (0/20) | 4.3 (0/20) |
| Stone (earth) | Cave Shrieker (common) | 4 to 8 | 3.2 (0/20) | 2.8 (0/20) | 2.3 (0/20) |
| Stone (earth) | Kingclaw (miniboss) | 60 to 90 | 73.3 (5/20) | 54.9 (1/20) | 45.7 (0/20) |

## Technique lines (POW-M8-09B)

One cast at rank 30 in tier 4 gear on a Mireling that stands still, with the damage its statuses do over the next 10 s, beside the band 15 technique of the same skill. Cost is in whole points.

| Technique | Band | Damage in 10 s | Cost | Damage per 100 | Cooldown |
| --- | --- | --- | --- | --- | --- |
| blades_rend | 30 | 47 | 35 Stamina | 134.3 | 3.0 s |
| blades_crosscut | 15 | 44 | 30 Stamina | 146.7 | 2.0 s |
| heavy_quake | 30 | 57 | 55 Stamina | 103.6 | 5.0 s |
| heavy_whirl | 15 | 40 | 50 Stamina | 80.0 | 4.0 s |
| polearms_vault | 30 | 37 | 40 Stamina | 92.5 | 4.0 s |
| polearms_sweep | 15 | 32 | 30 Stamina | 106.7 | 2.3 s |
| archery_pinning | 30 | 38 | 40 Stamina | 95.0 | 4.0 s |
| archery_scatter | 15 | 17 | 40 Stamina | 42.5 | 3.0 s |
| ember_fire_field | 30 | 20 | 55 Focus | 36.4 | 8.0 s |
| ember_flame_ring | 15 | 25 | 45 Focus | 55.6 | 5.0 s |
| tide_bubble | 30 | 8 | 40 Focus | 20.0 | 4.0 s |
| tide_undertow | 15 | 19 | 40 Focus | 47.5 | 4.0 s |
| gale_cyclone | 30 | 12 | 50 Focus | 24.0 | 6.0 s |
| gale_gust | 0 | 8 | 25 Focus | 32.0 | 2.0 s |

# Automation against play by hand (POW-M7-17)

Written by `npm run automation-report`. Do not edit by hand. Every figure is per real hour.

**Verdict:** automation is below play by hand in all 39 rows, Patrol included.

## Routines

From `reports/manual-rates.json` (the M7-13 bot by hand). Coin is net of inputs, at the shop's sell price. Online a Routine makes the tier's share of the manual units and pays its XP share on each unit; offline it runs at the worker's efficiency (500 per mille, 750 with both upgrades). Expert rows use the 30 point manual rate. "Expert, upgraded" is the most a Routine can reach: 80% with both worker upgrades.

| Activity | Tier             | By hand coin | By hand XP | Online coin | Online XP | Offline coin | Offline XP | Online coin of by hand | Below |
| -------- | ---------------- | ------------ | ---------- | ----------- | --------- | ------------ | ---------- | ---------------------- | ----- |
| mine     | Apprentice       | 365          | 87         | 146         | 5         | 73           | 3          | 40%                    | yes   |
| mine     | Journeyman       | 407          | 87         | 203         | 9         | 102          | 4          | 50%                    | yes   |
| mine     | Expert           | 407          | 87         | 244         | 13        | 122          | 7          | 60%                    | yes   |
| mine     | Expert, upgraded | 407          | 87         | 325         | 17        | 244          | 13         | 80%                    | yes   |
| log      | Apprentice       | 296          | 360        | 118         | 22        | 59           | 11         | 40%                    | yes   |
| log      | Journeyman       | 296          | 360        | 148         | 36        | 74           | 18         | 50%                    | yes   |
| log      | Expert           | 296          | 360        | 178         | 54        | 89           | 27         | 60%                    | yes   |
| log      | Expert, upgraded | 296          | 360        | 237         | 72        | 178          | 54         | 80%                    | yes   |
| farm     | Apprentice       | 56           | 0          | 23          | 0         | 11           | 0          | 40%                    | yes   |
| farm     | Journeyman       | 56           | 0          | 28          | 0         | 14           | 0          | 50%                    | yes   |
| farm     | Expert           | 56           | 0          | 34          | 0         | 17           | 0          | 60%                    | yes   |
| farm     | Expert, upgraded | 56           | 0          | 45          | 0         | 34           | 0          | 80%                    | yes   |
| pens     | Apprentice       | 51           | 0          | 21          | 0         | 10           | 0          | 40%                    | yes   |
| pens     | Journeyman       | 51           | 0          | 26          | 0         | 13           | 0          | 50%                    | yes   |
| pens     | Expert           | 51           | 0          | 31          | 0         | 15           | 0          | 60%                    | yes   |
| pens     | Expert, upgraded | 51           | 0          | 41          | 0         | 31           | 0          | 80%                    | yes   |
| workshop | Apprentice       | 2212         | 18863      | 885         | 1132      | 442          | 566        | 40%                    | yes   |
| workshop | Journeyman       | 2212         | 18863      | 1106        | 1886      | 553          | 943        | 50%                    | yes   |
| workshop | Expert           | 2212         | 18863      | 1327        | 2829      | 664          | 1415       | 60%                    | yes   |
| workshop | Expert, upgraded | 2212         | 18863      | 1770        | 3773      | 1327         | 2829       | 80%                    | yes   |
| stall    | Apprentice       | 898          | 0          | 359         | 0         | 180          | 0          | 40%                    | yes   |
| stall    | Journeyman       | 898          | 0          | 449         | 0         | 224          | 0          | 50%                    | yes   |
| stall    | Expert           | 898          | 0          | 539         | 0         | 269          | 0          | 60%                    | yes   |
| stall    | Expert, upgraded | 898          | 0          | 718         | 0         | 539          | 0          | 80%                    | yes   |
| gather   | Apprentice       | 118          | 1811       | 47          | 109       | 24           | 54         | 40%                    | yes   |
| gather   | Journeyman       | 118          | 1811       | 59          | 181       | 29           | 91         | 50%                    | yes   |
| gather   | Expert           | 118          | 1811       | 71          | 272       | 35           | 136        | 60%                    | yes   |
| gather   | Expert, upgraded | 118          | 1811       | 94          | 362       | 71           | 272        | 80%                    | yes   |
| fish     | Apprentice       | 52           | 1656       | 21          | 99        | 10           | 50         | 40%                    | yes   |
| fish     | Journeyman       | 56           | 1656       | 28          | 166       | 14           | 83         | 50%                    | yes   |
| fish     | Expert           | 56           | 1656       | 34          | 248       | 17           | 124        | 60%                    | yes   |
| fish     | Expert, upgraded | 56           | 1656       | 45          | 331       | 34           | 248        | 80%                    | yes   |

## Patrol

From `reports/patrol-rates.json`. By hand is the scripted fight-sim policy at the zone's par rank (3 fights per build and creature), over the creatures Patrol met there (its kill mix: by hand fights whatever is near, as Patrol does), with the same walk seconds as Patrol, every drop at the shop's sell price (coin at face) and the skill XP a kill paid once the creature's first-time bonus is spent. Patrol kills at its measured rate, rolls only drops of 15% or more over its kill mix, and pays no XP. Offline Patrol runs at 500 per mille.

| Activity         | Tier          | By hand coin | By hand XP | Online coin | Online XP | Offline coin | Offline XP | Online coin of by hand | Below |
| ---------------- | ------------- | ------------ | ---------- | ----------- | --------- | ------------ | ---------- | ---------------------- | ----- |
| commons          | region tier 1 | 910          | 20771      | 807         | 0         | 404          | 0          | 89%                    | yes   |
| millbrook_fields | region tier 1 | 624          | 19269      | 606         | 0         | 303          | 0          | 97%                    | yes   |
| hollow_downs     | region tier 1 | 540          | 12431      | 399         | 0         | 199          | 0          | 74%                    | yes   |
| reedmouth        | region tier 1 | 553          | 20758      | 527         | 0         | 264          | 0          | 95%                    | yes   |
| stonecrop        | region tier 1 | 537          | 15441      | 470         | 0         | 235          | 0          | 88%                    | yes   |
| fernside         | region tier 1 | 510          | 20058      | 476         | 0         | 238          | 0          | 93%                    | yes   |
| cairnmoor        | region tier 1 | 419          | 12842      | 405         | 0         | 202          | 0          | 97%                    | yes   |

| Zone             | By hand time to kill (s) | Walk (s) | By hand kills an hour | Patrol kills an hour | Coin a kill by hand | Coin a Patrol kill |
| ---------------- | ------------------------ | -------- | --------------------- | -------------------- | ------------------- | ------------------ |
| commons          | 2.9                      | 7.6      | 342                   | 303                  | 2.7                 | 2.7                |
| millbrook_fields | 6.2                      | 11.9     | 199                   | 193                  | 3.1                 | 3.1                |
| hollow_downs     | 6.0                      | 20.8     | 134                   | 99                   | 4.0                 | 4.0                |
| reedmouth        | 4.9                      | 10.5     | 234                   | 224                  | 2.4                 | 2.4                |
| stonecrop        | 6.6                      | 17.8     | 147                   | 129                  | 3.6                 | 3.6                |
| fernside         | 5.7                      | 11.2     | 214                   | 199                  | 2.4                 | 2.4                |
| cairnmoor        | 5.6                      | 20.6     | 137                   | 133                  | 3.0                 | 3.0                |

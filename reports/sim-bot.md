# Sim bot report

Made by `npm run sim-bot` (POW-M3-12). Do not edit by hand. Four v1 policies drive the real sim in the slice's own supply (three herb patches, two berry bushes, a camp pot, a shopkeeper, the guard). Each reports over 60 sim minutes. The bots take every sweet spot and never miss, so these are a fast player's numbers. Every minute the bot saves, and every snapshot is loaded back through the integrity validator.

- Policies: **gather** (Forage the herb patches and berry bushes, sell what is gathered); **fight** (Fight Mosslings with the sword, sell the loot); **craft** (Forage, cook at the camp pot, sell the dishes); **request** (Take Orla's and Wren's requests, then the board's gathering jobs); **fish** (Fish a stretch of river bank, sell the catch); **survive** (Walk a circuit of camps, sleep out at each and stand there a while).
- Snapshots validated: 337. Flagged: **0**.

## Time to rank 15

"Time to 15" is when the skill has 14 points and a full bar: the next point waits on a Trial (design/03). The target is derived from the curve: `4 h * xpTo(15) / xpTo(50)`, about 27 minutes. The band is 20 to 40 minutes (M3-02) for combat. Foraging and Cooking are slower on purpose, 35 to 70 minutes: on the first map they are paced by how fast the nodes come back, and the slow pace pays in kind (a large first-time bonus for every new herb and dish, and a sale price for what is made).

| Loop                                                               | Skill    | Minutes to 15 | Band     | In band |
| ------------------------------------------------------------------ | -------- | ------------- | -------- | ------- |
| Forage the herb patches and berry bushes, sell what is gathered    | Foraging | 51.7          | 35 to 70 | yes     |
| Fight Mosslings with the sword, sell the loot                      | Blades   | 27.3          | 20 to 40 | yes     |
| Forage, cook at the camp pot, sell the dishes                      | Cooking  | 41.9          | 35 to 70 | yes     |
| Fish a stretch of river bank, sell the catch                       | Fishing  | 47.3          | 35 to 70 | yes     |
| Walk a circuit of camps, sleep out at each and stand there a while | Survival | 42.0          | 35 to 70 | yes     |

## XP per hour, top four skills of each policy

| Policy  | Skill       | XP per hour |
| ------- | ----------- | ----------- |
| gather  | Foraging    | 4650        |
| gather  | Survival    | 300         |
| gather  | Bartering   | 111         |
| fight   | Blades      | 6632        |
| fight   | Evasion     | 3130        |
| fight   | Survival    | 240         |
| fight   | Cartography | 159         |
| craft   | Cooking     | 5115        |
| craft   | Foraging    | 4659        |
| craft   | Survival    | 300         |
| craft   | Bartering   | 60          |
| request | Foraging    | 4650        |
| request | Blades      | 642         |
| request | Survival    | 300         |
| fish    | Fishing     | 4830        |
| fish    | Survival    | 300         |
| fish    | Bartering   | 132         |
| survive | Survival    | 6350        |
| survive | Cartography | 291         |

## Coin per hour, by activity

Coin per hour is the coin held at the end plus the coin spent, over the window. By source is coin earned.

| Policy  | Coin per hour | By source                    | Deaths | Requests done |
| ------- | ------------- | ---------------------------- | ------ | ------------- |
| gather  | 224           | sale 224                     | 0      | 0             |
| fight   | 393           | loot 214, echo 619, sale 179 | 1      | 0             |
| craft   | 225           | sale 225                     | 0      | 0             |
| request | 79            | loot 4, request 75           | 0      | 2             |
| fish    | 220           | sale 220                     | 0      | 0             |
| survive | 0             | none                         | 0      | 0             |

## Manual rates (POW-M7-13)

Made by the rate runner in `tools/sim-bot/rates.ts`. Each loop runs for one real hour (the farm and the pens for three in-game days, the stall for one) at 15 and at 30 skill points, with the Trial flags set up to that rank so XP never carries it past. The bot never misses and takes every sweet spot. Walking is a fixed 45 active ticks per action. Coin is the output at Brin's sell price (50% of value); his purse caps what he pays in one visit, so the bot values the stack and drops it. For the stall, coin is what the stall paid. Input cost is what the inputs would have sold for (or what they cost to buy). Routine values are units per hour / coin per hour at 40%, 50%, 60%.

| Loop     | Points | Units per hour | Active share | Coin per hour | Input cost per hour | Routine 40%  | Routine 50%  | Routine 60%  |
| -------- | ------ | -------------- | ------------ | ------------- | ------------------- | ------------ | ------------ | ------------ |
| mine     | 15     | 166.9          | 2%           | 365           | 0                   | 66.8 / 146   | 83.5 / 182   | 100.1 / 219  |
| mine     | 30     | 166.9          | 2%           | 407           | 0                   | 66.8 / 163   | 83.5 / 203   | 100.1 / 244  |
| log      | 15     | 148            | 5%           | 296           | 0                   | 59.2 / 118   | 74 / 148     | 88.8 / 178   |
| log      | 30     | 148            | 5%           | 296           | 0                   | 59.2 / 118   | 74 / 148     | 88.8 / 178   |
| farm     | 15     | 18.3           | 23%          | 73            | 17                  | 7.3 / 29     | 9.1 / 37     | 11 / 44      |
| farm     | 30     | 18.3           | 23%          | 73            | 17                  | 7.3 / 29     | 9.1 / 37     | 11 / 44      |
| pens     | 15     | 17.9           | 8%           | 51            | 0                   | 7.2 / 21     | 9 / 26       | 10.8 / 31    |
| pens     | 30     | 17.9           | 8%           | 51            | 0                   | 7.2 / 21     | 9 / 26       | 10.8 / 31    |
| workshop | 15     | 1109.6         | 100%         | 5919          | 3707                | 443.8 / 2368 | 554.8 / 2959 | 665.8 / 3551 |
| workshop | 30     | 1109.6         | 100%         | 5919          | 3707                | 443.8 / 2368 | 554.8 / 2959 | 665.8 / 3551 |
| stall    | 15     | 130            | 100%         | 898           | 0                   | 52 / 359     | 65 / 449     | 78 / 539     |
| stall    | 30     | 130            | 100%         | 898           | 0                   | 52 / 359     | 65 / 449     | 78 / 539     |
| gather   | 15     | 208.9          | 100%         | 118           | 0                   | 83.6 / 47    | 104.5 / 59   | 125.3 / 71   |
| gather   | 30     | 208.9          | 100%         | 118           | 0                   | 83.6 / 47    | 104.5 / 59   | 125.3 / 71   |
| fish     | 15     | 77.9           | 100%         | 52            | 0                   | 31.2 / 21    | 39 / 26      | 46.7 / 31    |
| fish     | 30     | 77.9           | 100%         | 56            | 0                   | 31.2 / 22    | 39 / 28      | 46.7 / 34    |

### Wage check

Coin per in-game day (0.8 real hours) of an Apprentice Routine (40%, online, from the 15 point rate) against the starting hand's wage of 20. "Net" takes off the input cost. A NO is a Design Query for the planning agent, not tuning.

| Loop     | Routine coin per day | Net of inputs | Wage | Covers the wage |
| -------- | -------------------- | ------------- | ---- | --------------- |
| mine     | 117                  | 117           | 20   | yes             |
| log      | 95                   | 95            | 20   | yes             |
| farm     | 23                   | 18            | 20   | yes             |
| pens     | 16                   | 16            | 20   | NO              |
| workshop | 1894                 | 708           | 20   | yes             |
| stall    | 287                  | 287           | 20   | yes             |
| gather   | 38                   | 38            | 20   | yes             |
| fish     | 17                   | 17            | 20   | NO              |

## Save summaries

The summary of every snapshot is in `reports/sim-bot-summaries.json` (one per sim minute, per policy).

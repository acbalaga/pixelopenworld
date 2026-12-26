# House pricing report

Made by `tsx tools/endurance-bot/housing.ts` (POW-M6-13). Do not edit by hand. It is a model, not a playtest: Renown comes from the real request table, coin from the loops the sim bot measured (`reports/sim-bot.md`), and the three mixes are stated play styles.

The house costs **10,000 coin** and **Renown 20** in dawnmeadow. `HOUSING.price` is pinned by a test.

## Inputs

- Coin per hour, measured: fight 801, gather 224, craft 225, fish 220.
- Renown work: the 48 requests of Dawnmeadow that pay Renown, best Renown per minute first, then Rank 15 Trials at 1 each (6.1 min each).
- "With spending" assumes 40% of all coin earned goes on gear, food, leases and furniture before the player saves for the house.

## Results

| Mix         | Hour at Renown 20 | Coin held then | Hour the player can pay (no spending) | Hour the player can pay (with spending) |
| ----------- | ----------------- | -------------- | ------------------------------------- | --------------------------------------- |
| quest-first | 1.9               | 1,047          | 15.0                                  | 24.7                                    |
| mixed       | 3.8               | 1,780          | 21.9                                  | 36.6                                    |
| trader      | 13.3              | 4,030          | 34.6                                  | 58.3                                    |

- **quest-first**: Quest-first: requests and Trials whenever one is open, fights for the rest. 70% of time on Renown work.
- **mixed**: Mixed: a bit of everything, the way most players spend a week. 35% of time on Renown work.
- **trader**: Trader: gather, craft and sell, a request only now and then. 10% of time on Renown work.

## Verdict

**Design Query.** The mixed player can pay on hour 21.9 if they spend nothing, but on hour 36.6 if 40% of their coin goes on gear, food and leases, which is past the 30 hour line in the ticket. Renown is not the gate: it comes by hour 3.8. Coin is.

Options: keep 10,000 and accept a goal of about 37 hours for a mixed player (the house is a late purchase and the price is a statement of that); lower the price to about 8,200 to land the mixed player on hour 30 with spending; or keep the price and add a coin source. Recommendation: keep 10,000 until an owner playtest says the goal feels far, because the model is generous (it counts every hour as earning at the sim bot's rate, with no travel or waiting) and the test pins the price so a change is a planning decision.

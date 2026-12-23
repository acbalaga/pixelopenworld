# 15 Tiers 5 and 6: shared systems content

The shared content that tiers 5 and 6 need and that no single region owns: materials, gear and consumables. POW-M9-10 part A builds it. Region tickets build region-owned content (creatures and their drops, region fish, dishes, request items, uniques).

**Approved by the owner on December 23, 2026.** This document is authoritative for names, counts and rules. Numbers are starting values in `src/content/balance/`; fight-sim and the bot tune them. Regions: [05 Sunken Mire](regions/05-sunken-mire.md) gives tier 5, [06 Frostspine](regions/06-frostspine.md) gives tier 6.

## 1. Decisions

1. **Items in the whole game:** there is no stop at 900. The estimate is about 1,050, and it is not a cap.
2. **Techniques in the whole game:** 120 first. Going back up to 220 stays open once 120 has been felt in play.
3. **Elixirs and bombs:** built with the gear, in M9's first PR.

## 2. Materials

17 for each tier. Every raw one has a source in its region (a node, a creature or a plant), listed in `src/content/items/sources.ts` until the region is built.

| Family  | Tier 5, Sunken Mire                       | Tier 6, Frostspine               |
| ------- | ----------------------------------------- | -------------------------------- |
| Metal   | Bog iron ore, bog iron ingot              | Rime ore, froststeel ingot       |
| Fuel    | Peat brick                                | Blue coal                        |
| Wood    | Bog oak log, bog oak plank                | Cloud pine log, cloud pine plank |
| Hide    | Eelskin, eelskin leather                  | Rimehide, rime leather           |
| Cloth   | Bog cotton, waxed cloth                   | Snow wool, snowfelt              |
| Gem     | Amber, jet                                | Blue topaz, moonstone            |
| Essence | Ember, tide, gale and stone, old strength | The same four, high strength     |
| Binding | Bog tar, reed cord                        | Horn glue, ice rope              |

Refining recipes are known from the first day, as in the tiers below. **Froststeel is worked only at the great hearth** of Highhearth (`fixture.great_hearth`), which comes with Frostspine. Everything else uses the stations every hub has.

Until its region opens, nobody in the world has a tier's goods: Travelers do not make, sell or talk about them, and the market does not trade them (`NOT_YET` in `src/content/items/tier56.ts`). The ticket that builds a region's land takes it off that list.

## 3. Gear

Two weapons per family, a common one and a finer one.

| Family      | Tier 5                                          | Tier 6                                               |
| ----------- | ----------------------------------------------- | ---------------------------------------------------- |
| Sword       | Bog iron sword, reed blade                      | Froststeel sword, ice saber                          |
| Maul        | Bog iron maul, sluice hammer                    | Froststeel maul, avalanche hammer                    |
| Spear       | Bog iron spear, eel fork                        | Froststeel spear, ice pike                           |
| Bow         | Bog oak bow, heron bow                          | Cloud pine bow, summit bow                           |
| Wraps       | Eelskin wraps, toad knuckles                    | Rime wraps, claw wraps                               |
| Shield      | Bog iron shield, snapback shield                | Froststeel shield, gate shield                       |
| Cloth set   | Waxed hood, robe, skirt                         | Snowfelt hood, robe, skirt                           |
| Leather set | Eelskin cap, jerkin, chaps                      | Rime leather cap, jerkin, chaps                      |
| Metal set   | Bog iron helm, cuirass, greaves                 | Froststeel helm, cuirass, greaves                    |
| Accessories | Amber ring, jet charm, reed belt                | Topaz ring, moonstone amulet, ice-rope belt          |
| Tools       | Bog iron pick, axe, sickle, hammer; bog oak rod | Froststeel pick, axe, sickle, hammer; cloud pine rod |
| Special     | Stilts, waxed waders                            | Ice spikes, hand warmer, sled                        |

The special pieces exist from this ticket and get their rules with their region: stilts and waders with the Mire's water (POW-M9-02), ice spikes and the hand warmer with climbing and cold (POW-M9-04). The sled is built with its runs (POW-M9-04).

Each piece is its family's tier 2 piece moved along `ITEMS_BALANCE.gearCurve`. A tier is about a quarter stronger than the one before.

|                            | Tier 3 | Tier 4 | Tier 5 | Tier 6 |
| -------------------------- | ------ | ------ | ------ | ------ |
| Common sword, power        | 18     | 23     | 29     | 35     |
| Metal chest piece, defense | 10     | 13     | 16     | 20     |
| Weapon durability          | 130    | 160    | 190    | 220    |

Par rank is 40 for tier 5 and 50 for tier 6 (`parRank` in `balance/skills.ts`).

## 4. Consumables

| Kind    | Tier 5                                                         | Tier 6                                                        |
| ------- | -------------------------------------------------------------- | ------------------------------------------------------------- |
| Potions | Health, Stamina, Focus, Ward and Clarity Brew, Strong Antidote | Health, Stamina, Focus, Ward and Vigor Cordial, Warming Tonic |
| Elixirs | Stillwater Draught, Long Breath, Quiet Step                    | Steady Hands, Cold Blood                                      |
| Bombs   | Fire Flask, Smoke Flask                                        | Frost Flask, Flash Flask                                      |
| Other   | Pool Cleanser (rule with POW-M9-02)                            |                                                               |
| Arrows  | Bog iron, +30% damage                                          | Froststeel, +40% damage                                       |

The tier 5 elixirs and bombs are made from what the first four regions already give, so they can be made and used before the Mire opens.

### Elixirs

An elixir changes one number for five minutes. One runs at a time: drinking another replaces it. It leaves a meal's Fed buff alone, and a fall does not take it, as with a meal. It counts as a drink, so the once-a-second rule in a fight holds.

| Elixir             | Effect                                                                     |
| ------------------ | -------------------------------------------------------------------------- |
| Stillwater Draught | Focus comes back 50% faster                                                |
| Long Breath        | Swimming costs half the Stamina (and diving, with POW-M9-02)               |
| Quiet Step         | Creatures notice you from 40% closer                                       |
| Steady Hands       | A wider sweet window on every gathering sweep                              |
| Cold Blood         | You cannot be Chilled (and Frostspine's cold fills slower, with POW-M9-04) |

### Bombs

A bomb is thrown with Use or the quick slot. It breaks on the nearest foe ahead within 96 px, or 56 px ahead when there is none, short of the first wall. It is used up. Townsfolk, Travelers and your own party are never hurt by one.

| Bomb        | What it does where it breaks                                                                                                |
| ----------- | --------------------------------------------------------------------------------------------------------------------------- |
| Fire Flask  | The ground burns for 5 s, and burns you too if you stand in it. It lights torches and burns brush, as any Ember hit does.   |
| Smoke Flask | A cloud for 7 s that nothing sees through. Creatures caught in it lose the chase and go home. Minibosses and bosses do not. |
| Frost Flask | Chills what it hits for 6 s. What is already Wet is held in place for 1.5 s.                                                |
| Flash Flask | Dazes what it hits for 1.5 s, minibosses and bosses for 0.4 s.                                                              |

### Dishes

Twelve per tier. They are cooked from fish, game and plants that only the regions have, so each set ships with its region's land (POW-M9-02 and POW-M9-04).

## 5. Count

|                                 | Tier 5 | Tier 6 |
| ------------------------------- | ------ | ------ |
| Materials                       | 17     | 17     |
| Weapons, armor, tools           | 31     | 32     |
| Potions, elixirs, bombs, arrows | 13     | 11     |
| Dishes                          | 12     | 12     |
| **Total**                       | **73** | **72** |

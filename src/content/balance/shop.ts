/** Shop, trade and dialogue tunables. Starting values for M3-12 to tune. */
export const SHOP_BALANCE = {
  /** Buying costs this percent of an item's value, rounded, at least 1 coin. */
  buyPct: 150,
  /** Selling pays this percent of an item's value, rounded down. */
  sellPct: 50,
  /** Percent of the price by region. Prices differ a little between hubs. */
  // Whisperwood (POW-M8-03C): a tier 2 region, a little dearer (design/05: small regional differences). Saltreach (POW-M8-06) is dearer again, a port that ships its goods in. Ironvale (POW-M8-08 part C1) follows the tier step, and so does Sunken Mire (POW-M9-02).
  regionPct: {
    dawnmeadow: 100,
    whisperwood: 105,
    saltreach: 110,
    ironvale: 115,
    sunken_mire: 120,
    frostspine: 125,
    glass_desert: 130,
    crown: 160,
  } as Readonly<Record<string, number>>,
  /** Percent of the price by item quality (Common, Fine, Superior, Masterwork). Buy and sell alike. */
  qualityPct: [100, 125, 160, 250] as readonly number[],
  /**
   * What a land's shopkeepers hold, as a percent of the purse in their shop's own line, and so the
   * most they can pay out. Goods grow dearer faster than the lines did: in the Glass Desert most
   * shops could not pay for one piece of the land's own gear (POW-M12-23).
   */
  pursePct: {
    saltreach: 150,
    ironvale: 225,
    sunken_mire: 250,
    frostspine: 300,
    glass_desert: 400,
  } as Readonly<Record<string, number>>,
  /** A shopkeeper who holds less than their starting coin earns back this much every interval. */
  purseRegen: 5,
  /** ...or this percent of their starting coin when that is more: every purse is full in 32 minutes. */
  purseRegenPct: 6.25,
  /** Ticks between those top ups (30 per second): one every two minutes. */
  purseRegenEvery: 30 * 120,
  /** The avatar must be this close to the NPC (px) for dialogue and shopping to count. */
  talkRangePx: 56,

  /** Haggling. Exchanges a shopkeeper takes, and one more once Bartering reaches `readTheRoomPoints`. */
  haggleRounds: 2,
  readTheRoomPoints: 15,
  /** The price moves at most this percent from the opening price, in the player's favor. */
  haggleMaxPct: 10,
  /** Offer fair asks for this share of the most, offer low asks for all of it. Percent. */
  fairShare: 50,
  /**
   * The chance, percent, that the shopkeeper takes an offer: `base + points * perPoint - firmness`,
   * kept between `floor` and `ceil`. A counter comes from the next `counterPct` of the roll.
   */
  accept: { low: 30, fair: 60, perPoint: 0.4, floor: 5, ceil: 90 },
  counterPct: 35,
  /** The Haggler Path (M3-08) lowers shop buy prices by this percent. Reserved here for the bound. */
  hagglerPathPct: 5,

  /** Buyback keeps this many of the last sold stacks until the next restock. */
  buybackSlots: 10,
  /**
   * The value of Pell's pattern books (POW-M6-30). Buying costs `buyPct` of it, so 120 and 90 coin.
   * Reading one is a coin sink (the shop ledger's `recipe` sink).
   */
  patternBookValue: { carpenter: 80, weaver: 60 },
  /**
   * A recipe's price in coin, for tiers 1 to 8 (POW-M9-23). Gear and runes cost it all; food, drink,
   * furniture and materials this share of it. An hour's fighting earns about 800 coin, so a tier 1
   * sword's is two minutes of it, and a full set of the last tier's a few hours.
   */
  recipePrice: { byTier: [30, 60, 100, 150, 220, 300, 400, 520], plainPct: 50 },
  /** Repair costs `value * (1 - dur / max) * repairPct / 100`, at least 1 coin. */
  repairPct: 60,
} as const;

/*
 * The bound (checked for every item and quality in tests/sim/economy.test.ts): the lowest buy
 * price reachable (opening price, a full haggle, the Haggler Path) is above the highest sell
 * price reachable (opening price, a full haggle). With 150 and 50, that is 150 * 0.90 * 0.95 =
 * 128 against 50 * 1.10 = 55 for each 100 of value, so no loop of buy and sell makes coin.
 */

/**
 * The player's own shop (POW-M6-11, design/05 Economy). A day stall on the market street and a
 * counter in the house. Sales accrue on the world clock, hour by hour, from foot traffic times the
 * market's demand times a price factor, so online and offline play sell the same.
 *
 * The bound: a sale pays the price less the market's cut, and a price cannot be set above what keeps
 * a sale under the cheapest an NPC shop ever sells the item for. So buying from a shop to sell from
 * a stall never gains coin (checked for every item in tests/sim/shop.test.ts).
 */
export const PLAYER_SHOP = {
  /** One-time license from Brin, in coin. */
  licenseCost: 250,
  /** Rent for one market-street day stall for one in-game day, in coin. */
  stallRent: 40,
  /** A stall can be booked this many days ahead (today included). */
  stallDaysAhead: 3,
  /** The share of days a Traveler already holds each of the two stalls, in percent. */
  stallTakenPct: 35,
  /** Bartering points that unlock the counter in the house. */
  counterBartering: 15,
  /** Lines of stock each venue holds. */
  lines: { stall: 8, counter: 12 },
  /**
   * Buyers an in-game hour brings: a base for the people passing, and a share for each Traveler
   * typically online in the hub (the population holds 18 to 48 online, so 30 is the middle).
   */
  traffic: { stall: 3.0, counter: 1.2 },
  perOnline: { stall: 0.1, counter: 0.04 },
  onlineAvg: 30,
  /** A market day multiplies the traffic of the stall and the counter alike. */
  marketDayTraffic: 1.6,
  /**
   * The price factor is 1 at or under the market price and falls smoothly to 0 at `cutoff` times it:
   * `((cutoff - r) / (cutoff - 1)) ** steep` for a price `r` times the market's.
   */
  priceCutoff: 1.6,
  priceSteep: 2,
  /**
   * The coin a passer-by has on them, on average. Something dearer sells as seldom as fewer carry
   * its price: at twice this, half as often. Without it a stall moved a 900 coin flask as fast as a
   * 9 coin loaf, and brewing for it made 213,000 coin an hour (POW-M12-23).
   */
  buyerCoin: 80,
  /** Demand follows the market price against its base, kept between these. */
  demandRange: [0.6, 1.6] as readonly [number, number],
  /** A maker's mark sells this much faster. */
  markBoost: 1.5,
  /** Fine, Superior and Masterwork goods sell this much faster. */
  qualityBoost: [1, 1.1, 1.25, 1.5] as readonly number[],
  /** The clerk's wage per in-game day, and how many days can be paid ahead. */
  clerkWage: 30,
  clerkDaysAhead: 7,
  /** Hours of an away gap the clerk sells through (the rest are lost, as with the market). */
  clerkCatchUpHours: 24 * 7,
  /** A listing on the terminal stays up this many in-game days, then goes to the collection box. */
  listingDays: 3,
  /** The box holds this many stacks. */
  boxSlots: 24,
  /** The sales log keeps this many lines. */
  logLines: 20,
  /** The hub: Hearthford, in region tiles. The player must be inside it for the shop to sell without a clerk. */
  hub: { x0: 164, y0: 164, x1: 164 + 56, y1: 164 + 56 },
} as const;

import type { Season, Weather } from './time';

/**
 * The market (POW-M5-10, design/05 Economy, design/07 Market). Every number is data. A price lives
 * between a floor just above the most an NPC shop ever pays and a ceiling where listing nets less
 * than the cheapest an NPC shop ever sells for, so no loop between the two gains coin.
 */
export const MARKET = {
  /** Percent of a listing's price paid up front to list, at least 1 coin, never returned. */
  feePct: 3,
  /** Percent of the price the market keeps from a sale, rounded up. */
  cutPct: 8,
  /**
   * The most the player may ask, as a percent of the item's average price over the days in the
   * history, or of today's when that is lower. Of today's alone, buying the stock up would raise it.
   * Less the fee and the cut it has to stay under 100, or buying here to list here pays.
   */
  askPct: 110,
  /** The most listings the player can have up at once. */
  maxListings: 12,
  /** Each in-game hour the price moves back toward its target by this share of the gap. */
  decay: 0.02,
  /** Pressure (demand minus supply, in units) moves the price by this share of base per unit... */
  pressurePerUnit: 0.012,
  /** ...and no more than this share of base in one hour. */
  pressureCap: 0.25,
  /** A player listing at the market price sells with this chance in an in-game hour. */
  saleChance: 0.18,
  /** How fast the chance falls with a price above the market (exponent on market / price). */
  saleSteep: 3,
  /** The most a listing's chance can be, however cheap. */
  saleMax: 0.85,
  /**
   * The coin a Traveler spends on one listing. A buyer takes no more units than this pays for, and
   * the rest stay up. Something dearer sells one at a time, as seldom as fewer carry its price.
   */
  buyerCoin: 300,
  /** Days of price history the sparkline shows (in-game days). */
  historyDays: 14,
  /** A price that moves this share from the last one announced makes chat talk about it. */
  announcePct: 12,
  /** Hours of an offline gap played out one by one. The rest decay in one step, with no sales. */
  catchUpHours: 48,
  /** How many Traveler listings the terminal shows for an item, and the stock each offers. */
  travelerListings: 4,
  travelerQty: [1, 6] as readonly [number, number],
  /** Each Traveler under the one before undercuts by about this share of the price. */
  undercutPct: 3,
  /** Market day (M5-11): demand and Traveler stock on the day it runs. */
  marketDayDemand: 1.6,
  marketDayListings: 7,
} as const;

/**
 * Buy orders (POW-M8-06 part C2d). Each in-game day a few Travelers post orders for tradeable items
 * at every town's terminal (POW-M12-14), more on a market day, each for the market price. Only the
 * Market Hall at Port Brine takes the player's own. The player who fills one is paid that price plus a premium, which is coin the
 * order creates, so it is bounded here and in the integrity check.
 */
export const BUY_ORDERS = {
  /** The region whose terminal takes the player's own orders. */
  hall: 'saltreach',
  /**
   * The towns with Traveler orders, and the highest tier of goods each asks for: its land's, and
   * anything at the Hall. `n` is saved in an order's key, so a town keeps its number.
   */
  towns: {
    saltreach: { n: 0, tier: 8 },
    dawnmeadow: { n: 1, tier: 1 },
    whisperwood: { n: 2, tier: 2 },
    ironvale: { n: 3, tier: 4 },
    sunken_mire: { n: 4, tier: 5 },
    frostspine: { n: 5, tier: 6 },
    glass_desert: { n: 6, tier: 7 },
  } as Readonly<Record<string, { n: number; tier: number }>>,
  /** Traveler orders posted in a town in a day, and on a market day. Under ten: see the key. */
  perDay: 3,
  marketDayPerDay: 7,
  /** Units each Traveler order wants, inclusive. */
  qty: [2, 6] as readonly [number, number],
  /** Percent of the order's value paid on top when the player fills it, rounded up. */
  premiumPct: 12,
  /** The most open orders the player can have posted. */
  maxPlayerOrders: 6,
} as const;

/** Target price factors by season and by weather, per item category. 1 is the base price. */
export const SEASON_FACTOR: Readonly<Record<Season, { material: number; consumable: number }>> = {
  spring: { material: 1, consumable: 0.95 },
  summer: { material: 0.95, consumable: 0.9 },
  autumn: { material: 1, consumable: 1.05 },
  winter: { material: 1.08, consumable: 1.12 },
};
export const WEATHER_FACTOR: Readonly<Partial<Record<Weather, number>>> = {
  rain: 1.03,
  storm: 1.08,
  snow: 1.06,
};

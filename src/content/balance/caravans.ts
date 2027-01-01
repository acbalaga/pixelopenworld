/**
 * Caravans (POW-M11-09, design/17, Caravans): a hired hand with a cart between two ends, each a town where
 * the player is known or a claimed outpost with a storehouse.
 *
 * What a town pays is held under the cheapest the same thing can be bought for at the time (`sim/caravan`),
 * so no circle of buying and selling gains coin. What it takes is held by `dayCoin`, so a caravan never
 * beats selling by hand (`reports/automation-vs-manual.md`).
 */
export const CARAVANS = {
  /** Bartering the player needs, and Renown in the land of each town on the route. */
  bartering: 30,
  renown: 10,
  /** Stacks a cart holds. */
  slots: 20,
  /**
   * Ticks a tile of road takes, one way. Two towns in lands side by side are about 400 tiles apart, so
   * there and back is about an in-game day. No trip is shorter than `least`.
   */
  ticksPerTile: 110,
  least: 20_000,
  /** Percent longer a leg takes that is begun in a storm. */
  stormPct: 50,
  /** Goods a town is short of in a season: this many materials, and this many things to eat or drink. */
  short: { material: 2, consumable: 1 },
  /** A town is short of goods from its own tier up to this many over it, in the middle of this price range. */
  tiersOver: 2,
  price: [24, 260] as readonly [number, number],
  /** About what a town buys of each of them in an in-game day, in coin, and how many days of it wait. */
  dayCoin: 100,
  waits: 4,
} as const;

/**
 * The towns caravans go to, and where each land lies on the map of the Continent, in lands across and down
 * (`FAR.footprint`). A town is at its land's first Waystone (`HUB_STONES`).
 */
export const CARAVAN_TOWNS: readonly { region: string; col: number; row: number }[] = [
  { region: 'dawnmeadow', col: 2, row: 2 },
  { region: 'whisperwood', col: 1, row: 2 },
  { region: 'saltreach', col: 3, row: 2 },
  { region: 'ironvale', col: 3, row: 1 },
  { region: 'sunken_mire', col: 0, row: 2 },
  { region: 'frostspine', col: 3, row: 0 },
  { region: 'glass_desert', col: 0, row: 1 },
];

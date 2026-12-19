/**
 * How the Travelers' days touch Port Brine (POW-M8-06 C2e): on a market day part of their social
 * stretches go to the Market Hall, and Travelers who fish spend the dawn by the harbor.
 */
export const COAST_HOOKS = {
  /** The hooks apply only while this region's pack is loaded: the crowd names its places. */
  region: 'saltreach',
  marketDayPull: 0.45,
  marketPlace: 'portbrine.market_hall',
  seaFishPull: 0.3,
  seaPlace: 'portbrine.harbor_square',
  seaFishPhase: 'dawn',
} as const;

/**
 * Port Brine's quay stalls (POW-M8-06 part C2e, regions/03-saltreach section 4). Eight day stalls
 * on the quay: four general stalls on the north boardwalk and four fish stalls on the fish market
 * quay. Each general stall holds a pool of goods and puts a few on the table each weekday; the
 * fish stalls sell the night's catch at dawn only. A market day doubles every stock. Prices are the
 * shops' opening price in this region, so no stall is a way to make coin off the shops.
 */
export const QUAY = {
  /** Goods on a general stall's table in a day. */
  goodsPerDay: 3,
  /** Units of one good on a table, inclusive. Rolled from the seed, the day and the stall. */
  qty: [4, 10] as readonly [number, number],
  /** Fish on a fish stall's table at dawn, and their units. */
  fishPerDawn: 4,
  fishQty: [6, 14] as readonly [number, number],
  /** Stock is multiplied by this on a market day. */
  marketDayFactor: 2,
  /** The stall at this position and after (sorted north to south) are the fish stalls. */
  fishFrom: 4,
  /** The phase of the day the fish market is open. */
  fishPhases: ['dawn'] as readonly string[],
  /** The region whose price table applies. */
  region: 'saltreach',
} as const;

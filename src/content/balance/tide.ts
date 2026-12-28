/**
 * The tide (POW-M8-04 part C, regions/03-saltreach section 3). A pure function of the world tick, so
 * nothing about it is saved. One in-game minute is 60 sim ticks (a day is 1440 of them in 86400
 * ticks), so every figure below is in in-game minutes unless it says ticks.
 */
export const TIDE_CLOCK = {
  /** Sim ticks in one in-game minute. */
  minuteTicks: 60,
  /**
   * Minutes from one low to the next: 745, so the tide is low twice in 24 h 50 min and each low
   * falls about 50 minutes later each day.
   */
  periodMinutes: 745,
  /** Height runs 0 (lowest) to 100 (highest), the middle at 50. */
  mid: 50,
  /**
   * How far the range swells and shrinks over the in-game week (spring and neap), as a share of the
   * full range: 1 at the spring end (low 0, high 100), `neap` at the neap end (low 30, high 70).
   */
  neap: 0.4,
  /** Tick, within the week, of the spring peak: mid week, so the week's lowest low is never cut off. */
  springAtDays: 3.5,
  /** A tile of band `b` floods while the height is at least `b * floodStep`. */
  floodStep: 10,
  /** The lowest tide window opens and closes this many in-game minutes either side of the low. */
  lowestWindowMinutes: 60,
  /** Minutes either side of a tide turn that count as standing at the turn (a Singular asks this). */
  turnWindowMinutes: 20,
  /**
   * Ground the sea sets a tired swimmer down on has at least this many dry tiles together, so it is a
   * shore to walk on and never a rock in the flats (POW-M9-28).
   */
  shoreTiles: 24,
  /** Tiles searched for one, and ticks before a search that found nothing is made again. */
  shoreSearch: 16_384,
  shoreRetryTicks: 30,
  /** Lampwick's bell rings this many in-game minutes before the causeway floods. */
  warnMinutes: 60,
  /** The causeway's band, and the others the map names. */
  bands: { causeway: 6, flats: 6, lowerBeach: 7, tidePool: 3, lowest: 1 },
} as const;

/**
 * Fishing by the tide (regions/03 section 3). The percent added to a bite's chance at each tide
 * state. POW-M8-06 filled them: the sea bites sooner as the tide comes in (the wait for a bite is that many percent shorter), most near high water and not at all near low.
 */
export const TIDE_FISHING = {
  /** Within this much of the top or bottom of the range the tide counts as high or low. */
  nearPct: 20,
  fishingBitePct: { low: 0, rising: 20, high: 35, falling: 15 },
} as const;

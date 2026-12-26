/** The Undercroft (POW-M9-09, regions/09-the-undercroft): lamps, roots, rope, the shoal and what it is all worth. */

/** Fires and lights that go out, in ticks. */
export const UC_FLAME = {
  /** A bowl of oil in the Taproot's bed. */
  bowlTicks: 30 * 40,
  /** The shoal over the deep basin, on one handful of crumbs. */
  shoalTicks: 30 * 40,
} as const;

export const UNDERCROFT = {
  /** Things of the dark: they won't step into a lit ring, nor see whoever stands in one. */
  dark: [
    'creature.vault_shrieker',
    'creature.root_crawler',
    'creature.night_porter',
    'creature.rootlet',
    'creature.snuffer',
  ] as readonly string[],
  /** How fast one of them goes from a lamp lit on it, sub-pixels a tick. */
  flight: 320,
  /** Old Lanternjaw's light, percent of a walk: it can be walked against. */
  drawPct: 40,
  /** The Long Rope: how far it is thrown, px, its rest, in ticks, and the widest thing it will pull. */
  line: { px: 96, rest: 30 * 3, bodyW: 14 },
  /** A Snuffer's touch: ticks a hand light stays out. */
  snuffTicks: 30 * 5,
  /** The Cellar Lantern lights a lamp from this far, in tiles. */
  lanternReach: 7,
  /** A swing on a hook, and the rope's give before it slips. */
  rope: { giveTiles: 1.5, haulTicks: 4 },
  /** Whoever jumps off the Crown lands on the Halfway Houses with this much less, percent. */
  fallPct: 25,
} as const;

/**
 * Housing tunables (POW-M6-13, design/05 Housing, design/13 sections 1 and 6). The price is a
 * planning decision, not a tuning knob: a test pins it, and `reports/housing-pricing.md` shows what
 * it means in play.
 */
export const HOUSING = {
  /** Coin for a house plot, and the Renown in Dawnmeadow it needs. One house per player, kept forever. */
  price: 10_000,
  renown: 20,
  region: 'dawnmeadow',
  /** House plots in Hearthford. */
  plots: 2,
  /** Interior floor tiles across and down. */
  interior: { w: 8, h: 6 },
  /** Rested from a bed in your own house lasts this percent longer than at the inn. */
  ownBedRestedPct: 25,
  /** More, by bed, on top of `ownBedRestedPct` (percent of a night's Rested). */
  bedRestedPct: { straw_bed: 0, oak_bed: 10, quilted_bed: 20, four_poster: 35 } as Readonly<
    Record<string, number>
  >,
  /** A lit fireplace in the room you sleep in adds this percent of a night's Rested (`cozyRested`). */
  cozyRestedPct: 15,
  /** A planted pot grows one tier 1 herb in this many in-game days. */
  potHerbDays: 3,
  /** Visitors: a Traveler at Friend or better calls about once an in-game week while you are at home. */
  visit: {
    everyDays: 7,
    /** Real minutes a visit lasts. */
    minutes: 4,
    /** Lines a visitor says, and the most pieces they name in one visit. */
    lines: [1, 3] as readonly [number, number],
    /** The relationship tier that counts as Friend (design/07). */
    friendTier: 'friend',
  },
} as const;

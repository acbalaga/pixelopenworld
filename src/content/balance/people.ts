/**
 * How people move between places (POW-M4-12). A person whose schedule slot changes goes to the new
 * place only when neither spot can be seen, so no one is ever seen to jump.
 */
export const PEOPLE_BALANCE = {
  /** How often the schedule is checked, in ticks. */
  checkTicks: 30,
  /**
   * Half the area an avatar can see, in px, with a margin: a phone held upright shows about 22 x 50
   * tiles, the wide layout about 40 x 22.
   */
  viewHalfXPx: 336,
  viewHalfYPx: 416,
  /** A person within this many tiles of their slot counts as being at the place. */
  atPlaceTiles: 1,
} as const;

/**
 * Friendship (POW-M6-09, design/13 section 7). Points never decay. Hearts are the number of
 * thresholds reached, so five hearts at `heartAt[4]` points. Every number can be retuned here.
 */
export const FRIENDSHIP = {
  /** Points needed for hearts 1 to 5. */
  heartAt: [10, 40, 90, 160, 250],
  /** A talk, once per in-game day. */
  talk: 2,
  /** A gift, once per person per in-game day: by how the person takes it. */
  gift: { loved: 16, liked: 8, neutral: 1, disliked: -4 },
  /** A finished request of theirs. */
  request: 20,
  /** Showing up at the festival (POW-M6-10 calls `friendFair`). */
  fair: 15,
  /** At this many hearts a partner scene plays and a partner can be asked. */
  partnerHearts: 5,
  /** Hearts that unlock: a price cut, a gift of goods, a help. */
  unlockHearts: [1, 3, 5],
  /** The price cut at the first unlock, in percent. */
  discountPct: 5,
  /** Help is claimed at most once per period, in in-game days. */
  helpDays: { day: 1, week: 7, season: 28 },
  /** The partner's morning gifts that wait in the basket at most. */
  basketMax: 6,
  /** Most days of the partner's routine settled in one catch-up. */
  partnerCatchUpDays: 14,
  /** The item that asks a partner to move in. */
  hearthToken: 'item.hearth_token',
} as const;

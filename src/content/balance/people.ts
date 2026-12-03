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
 * Friendship (POW-M6-09, design/13 section 7). Points per person, five hearts, never decaying.
 * Every number the friendship rules use is here.
 */
export const FRIENDSHIP = {
  /** Points needed for heart 1 to 5. */
  hearts: [20, 60, 120, 200, 300] as readonly number[],
  /** A talk, once per in-game day. */
  talk: 2,
  /** A gift they love, like, and dislike (a small minus). Once per person per in-game day. */
  gift: { loved: 16, liked: 8, neutral: 1, disliked: -4 },
  /** A finished request of theirs. */
  request: 20,
  /** Showing up at the festival, once per festival (POW-M6-10 sends it). */
  fair: 20,
  /** Heart 1: their shop is this many percent cheaper. Heart 5 help may add `helpDiscountPct`. */
  discountPct: 5,
  helpDiscountPct: 5,
  /** The Bag has to hold this many of an item to give it: one goes. */
  giftQty: 1,
  /** A person's help can be used once per this many in-game days. */
  helpDays: { day: 1, week: 7, season: 7 },
  /** The item a person is asked to share a home with (Woodworking, tier 2). */
  token: 'item.hearth_token',
  /** Partner routine: the dawn hour it runs, and the longest gap it catches up (in-game days). */
  partner: { catchUpDays: 28, restedPct: 50 },
} as const;

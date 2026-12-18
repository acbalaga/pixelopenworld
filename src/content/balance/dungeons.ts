/**
 * Dungeon rule tunables (POW-M4-11). Times are in-game minutes; a day is 48.
 */
export const TIDE = {
  /** The tide turns every this many minutes, so it is low twice a day. */
  periodMinutes: 24,
  /** It is low (the cave drains) for this many minutes at the start of each period. */
  lowMinutes: 10,
} as const;

/**
 * Tilting decks (POW-M8-06 part B1). Weight is a number a thing puts on the side of the deck it
 * stands on. A deck tips toward the heavier side once that side outweighs the other by `margin`.
 */
export const TILT = {
  weight: {
    /** The avatar's own weight: enough to tip a bare deck on its own (the smallest boats). */
    avatar: 2,
    /** A pushed cargo block or barrel. */
    block: 3,
    /** A creature standing on the deck. */
    creature: 1,
  },
  /** How much more one side must weigh than the other for the deck to tip. */
  margin: 2,
  /** Loose blocks and creatures slide this many px a tick toward the low side of a tipped deck. */
  slidePx: 2,
} as const;

/**
 * The old keeper's sluice in the Tidewell (POW-M8-06 part B1): throwing it holds the water in the
 * well's rooms where it stands for this many tide turns. It can be thrown once a visit.
 */
export const SLUICE = {
  holdTurns: 1,
} as const;

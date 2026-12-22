/** Mines (POW-M8-07 part C), in ticks (30 a second). */
export const MINES_BALANCE = {
  lift: {
    /** A ride between two levels. */
    rideTicks: 45,
    /** How long a cage called from the other end takes to come. */
    callTicks: 45,
  },
  /** How long casting any Ember technique lights the dark room the caster stands in. */
  emberLightTicks: 30 * 45,
} as const;

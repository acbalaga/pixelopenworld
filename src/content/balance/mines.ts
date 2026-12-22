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
  /**
   * Delving XP for the first entry of each room of a claimable shaft (owner's yes, 2026-12-22): a
   * little, beside a dungeon room's 40, so a shaft is worth a look and no replacement for a dungeon.
   */
  shaftRoomXp: 10,
} as const;

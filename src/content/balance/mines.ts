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
  /**
   * Firedamp (POW-M8-08 part B1): an open flame within `radius` px sets a pocket off; the blast
   * takes `damage` Health from every unit within `radius` and clears breakable walls there; the
   * pocket fills again `refillTicks` later. Checked `everyTicks`, so a flame passing through counts.
   */
  firedamp: { radius: 40, damage: 60, refillTicks: 30 * 120, everyTicks: 3 },
  /**
   * Off-hand items that are an open flame near firedamp. A guarded lantern (Tinkering) keeps its
   * flame behind glass and is safe.
   */
  openFlames: ['item.lantern'] as readonly string[],
} as const;

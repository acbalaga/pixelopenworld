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
  /**
   * Heat rooms (POW-M8-08 part B2a): in a `hot` room Stamina does not come back, and `drain` goes
   * every `everyTicks`, down to zero and never into Health. Each piece in `cloth` worn takes off
   * one share in `cloth.length`, so the full set stops it. 1000 Stamina lasts about 48 s bare.
   */
  /**
   * Molten flows (POW-M8-08 part B2a): a crust lasts `crustTicks`; a Tide technique crusts flows
   * within `tideReach` px of the caster. While molten a flow burns units within `edge` px of its
   * centre for `burn` Health every `burnEvery` ticks. A unit on a crust when it melts is moved off
   * and loses `meltBurn` Health, never below 1: the melt alone does not kill.
   */
  molten: { crustTicks: 30 * 8, tideReach: 64, edge: 12, burn: 6, burnEvery: 15, meltBurn: 25 },
  /**
   * The Slag Golem (POW-M8-08 part B2a): hot, it takes `hotTakePct` of a blow; wet, `quenchedTakePct`.
   * Passing within `tubReach` px of a quench tub wets it.
   */
  /** Watching statues (part B2c): how far an avatar's look holds one, and the cone (cos x 256). */
  unseen: { reach: 176, cos256: 128 },
  slag: { hotTakePct: 35, quenchedTakePct: 125, tubReach: 22 },
  heat: {
    everyTicks: 30,
    drain: 21,
    cloth: ['item.hood_heat', 'item.robe_heat', 'item.skirt_heat'] as readonly string[],
  },
} as const;

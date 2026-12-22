/** Temperament tunables (design/04, D20). Times are sim ticks (30 per second). */
export const TEMPERAMENT = {
  /** The shortest territorial warning at tier 1: one second, long enough to read and back off. */
  warnMinTicksTier1: 30,
  /** How long a skittish creature runs after it notices. */
  fleeTicks: 90,
  /**
   * A guard heals to full on its way home only if it has not been hit for this long (5 s). A
   * ranged fighter who keeps chipping at it from past its tether never lets it recover.
   */
  guardHealAfterTicks: 150,
  /** Feeding a creature (M4-05): how near the avatar must be, and how long a fed creature stays calm. */
  feed: { reachPx: 28, calmTicks: 1800 },
  /**
   * Cinderwing, calmed on its roost with a whole roast by a Taming 30 hand (POW-M8-08 part A): it
   * stays calm the rest of the roost, dusk to the end of dawn, 16 minutes of the 48 minute day.
   */
  roostCalmTicks: 16 * 1800,
  /** A creature this many tiers above the avatar's proven tier steps one rung more aggressive. */
  tierGap: 2,
  /**
   * A thief (POW-M4-11, m6) takes one unit from a bag slot of these categories, never gear, tools
   * or the plain keepsakes. It runs for `runTicks` at most before it turns on the avatar again.
   */
  thief: { categories: ['material', 'consumable'], runTicks: 240 },
  /** Rank at which a Trial proves a tier: the first threshold in `balance/skills`, tier 1. */
  provenTrialThresholds: [15, 30, 50, 75, 100],
} as const;

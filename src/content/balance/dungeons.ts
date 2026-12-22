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

/**
 * Gusts (POW-M8-06 part B2). A gust source blows on a beat: flags stream `warnTicks` before it,
 * then it pushes everything in its lane `pushPx` a tick for `blowTicks`. Rock and shelter block
 * it, and any Gale technique cast in the lane cancels the one beat.
 */
export const GUST = {
  /** Ticks from one beat to the next. */
  periodTicks: 180,
  /** The flags stream this long before the push starts. */
  warnTicks: 45,
  /** How long the push lasts. */
  blowTicks: 36,
  /** Pixels a tick a unit in the lane is pushed. */
  pushPx: 1.5,
  /** Skill name whose techniques cancel a gust. */
  cancelSkill: 'technique.gale_',
} as const;

/**
 * Moving platforms (POW-M8-06 part B2): they ride a tile path at `ticksPerTile`, pause at each end,
 * carry what stands on them, and wait (never crush) when something is in the way.
 */
export const MOVER = {
  ticksPerTile: 24,
  pauseTicks: 60,
} as const;

/**
 * Bolt throwers (POW-M8-12): pulled, one looses a bolt along the way it faces, then draws again. The
 * bolt breaks a target it reaches and strikes a creature about as hard as a plain arrow.
 */
export const BOLT_THROWER = {
  /** Ticks before it can be pulled again. */
  ticks: 45,
  /** Pixels a tick, and ticks in flight (about 22 tiles). */
  speed: 6,
  ttl: 60,
  power: 8,
  mult: 100,
  stagger: 10,
} as const;

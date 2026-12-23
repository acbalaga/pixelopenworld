/**
 * Mine carts (POW-M8-07 part D). Speeds are sub-pixel units a tick at 30 Hz, like `MOVEMENT` (a walk
 * is 640). The top speed stays at or under `TAMING.mountMaxSpeed`, so the streaming lead that holds
 * for a rider holds for a cart.
 */
export const RAILS_BALANCE = {
  topSpeed: 1160,
  /** Added a tick while setting off, and taken off a tick while braking. */
  accel: 26,
  brake: 48,
  /** The slowest a cart rolls while it still has somewhere to go. */
  crawl: 96,
  /** Ticks in the dark between a tunnel's two mouths. */
  tunnelTicks: 45,
  /** Tiles from a station's board, a stop or a cart that a press reaches. */
  reachTiles: 3,
  /** A cart left on the line goes back to its depot when its rider is this far from every rail. */
  leaveTiles: 14,
  /** Tiles of ground ahead of a cart that must be loaded, or it slows. */
  aheadTiles: 18,
  /** Sub-pixels between two ticks of the rails. */
  tickEvery: 256 * 40,
  /** Tiles around a rail with no creature spawner (regions/04 section 3). */
  spawnClear: 2,
  /**
   * A creature riding a cart (POW-M8-08 part B1): its top speed and how fast it gets there, and how
   * long it lies stunned (dazed and rooted) after a buffer throws it off. A rail charger (Clatterjaw)
   * sets off at a target within `chargeTiles` of it, no sooner than `chargeGapTicks` after its last
   * ride ended, and runs at most `chargeRunTiles` before it steps off; the crash at a buffer takes
   * `crashPct` of its full Health, so three crashes bring it down.
   */
  rider: {
    topSpeed: 900,
    accel: 30,
    stunTicks: 90,
    chargeTiles: 9,
    chargeGapTicks: 60,
    chargeRunTiles: 24,
    crashPct: 34,
  },
} as const;

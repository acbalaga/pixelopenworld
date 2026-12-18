/**
 * The sea (POW-M8-05 part C, regions/03-saltreach section 3). Every number a sail, a storm, a
 * reef or a hull hit uses. Boats are in `balance/boats.ts`.
 */
export const SEA = {
  /** Coastal water is within this many chunks of land (a chunk is 32 tiles). */
  coastalChunks: 2,
  /**
   * Hull lost by a boat that is not built for it, every `stormEvery` ticks (3 s) while the weather
   * is a storm and the boat is on open sea. The Cutter is built for it and loses nothing.
   */
  storm: { every: 90, loss: { skiff: 0, sloop: 2, cutter: 0 } },
  /** The swell turns a boat back: it is pushed out of the water it may not sail, never moved. */
  softWall: {
    /** Sub-pixel push per tick, away from the zone, while the boat presses against it. */
    push: 90,
    /** Ticks between two of the lines in the log. */
    lineEvery: 150,
  },
  /** A rock or a reef hits the hull and stops the boat. Hull points by hazard kind, then a pause. */
  hazard: { rock: 14, reef: 8, cooldown: 36 },
  /**
   * Breaking surf off the Shrieking Stacks pushes a boat toward the rocks on the gust beats. Data
   * only in M8: the dungeon that reads it is POW-M8-06. A box in region tiles, and the rhythm.
   */
  surf: {
    box: { x: 281, y: 96, w: 14, h: 32 },
    beatTicks: 240,
    pushTicks: 30,
    push: 160,
  },
  /**
   * What a creature's hit costs a hull, in percent of the damage it would do to a person. A hull is
   * 40, 80 or 140 points, so a tier 3 bite is a few hits to a skiff and many to a cutter.
   */
  hullHitPct: 60,
  /** No hostile spawner within this many tiles of a dock or a beach landing. */
  hostileClear: 12,
} as const;

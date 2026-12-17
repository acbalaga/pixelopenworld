/**
 * Swimming tunables (POW-M8-05 part A, regions/03-saltreach section 4). The speed and the stamina
 * cost both come from Athletics points. A table gives the anchor rows; points between them are
 * interpolated in a straight line and points past the last row hold its values. Times are real
 * seconds at the 30 Hz sim tick.
 */
export interface SwimRow {
  /** Athletics points this row is for. */
  points: number;
  /** Swim speed as a percent of walk speed. */
  speedPct: number;
  /** Seconds a full stamina bar lasts while swimming. */
  barSeconds: number;
}

export const SWIM = {
  /** Anchor rows, ascending by points. Rank 0 is slow and short winded, rank 50 strong. */
  table: [
    { points: 0, speedPct: 40, barSeconds: 20 },
    { points: 25, speedPct: 55, barSeconds: 55 },
    { points: 50, speedPct: 70, barSeconds: 90 },
  ] as readonly SwimRow[],
  /** Sim ticks per second, for turning `barSeconds` into ticks. */
  ticksPerSecond: 30,
  /** Athletics XP is paid for every this many tiles swum. */
  tilesPerXp: 6,
  /** XP paid each time. */
  xpPerAward: 1,
  /** Ticks between two splash sounds while stroking, and the stroke's two phases (ticks per phase). */
  splashEvery: 14,
  /** Ticks between two oar sounds while a boat moves (part B). */
  boatStrokeEvery: 22,
  strokeTicks: 8,
} as const;

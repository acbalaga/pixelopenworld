/**
 * The sled runs (POW-M9-04, regions/06-frostspine section 3): marked ways down packed snow, always
 * downhill, with rocks to steer round. A ride that starts at the top and reaches the foot is timed.
 * The same table draws each run's stamp, places it, and times it.
 */
export interface SledRun {
  id: string;
  name: string;
  region: string;
  /** Top left of its stamp, in region tiles, and the stamp's size. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** How far the chute swings either side, over how many rows, and its half width, in tiles. */
  swing: number;
  bend: number;
  half: number;
  /** Rows between two rocks. */
  rocks: number;
}

export const SLED_RUNS: readonly SledRun[] = [
  {
    id: 'long_white',
    name: 'The Long White',
    region: 'frostspine',
    x: 226,
    y: 72,
    w: 24,
    h: 74,
    swing: 6,
    bend: 9,
    half: 4,
    rocks: 9,
  },
  {
    id: 'short_drop',
    name: 'The Short Drop',
    region: 'frostspine',
    x: 200,
    y: 82,
    w: 18,
    h: 46,
    swing: 3,
    bend: 7,
    half: 4,
    rocks: 12,
  },
  {
    id: 'the_elbow',
    name: 'The Elbow',
    region: 'frostspine',
    x: 262,
    y: 84,
    w: 28,
    h: 56,
    swing: 9,
    bend: 13,
    half: 4,
    rocks: 8,
  },
];

/** Rows at the top of a run where a ride counts as begun there, and rows of loose snow at its foot. */
export const RUN_START_ROWS = 6;
export const RUN_FOOT_ROWS = 4;

/** The middle column of a run at a row of its stamp. */
export const runMid = (r: SledRun, row: number): number =>
  Math.floor(r.w / 2) + Math.round(Math.sin(row / r.bend) * r.swing);

/** True where a row of the stamp and a column of it are packed snow. */
export const onChute = (r: SledRun, col: number, row: number): boolean =>
  row >= 0 && row < r.h - RUN_FOOT_ROWS && Math.abs(col - runMid(r, row)) <= r.half;

/** The rocks on a run, in stamp tiles: one to a side by turns, never leaving under three tiles free. */
export function runRocks(r: SledRun): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  let side = 1;
  for (let row = RUN_START_ROWS + 4; row < r.h - RUN_FOOT_ROWS - 4; row += r.rocks) {
    const off = 1 + ((row * 7) % (r.half - 1));
    out.push({ x: runMid(r, row) + side * off, y: row });
    side = -side;
  }
  return out;
}

/** The row, in region tiles, that ends a run. */
export const runFoot = (r: SledRun): number => r.y + r.h - RUN_FOOT_ROWS;

/** The run whose top a tile is at, or null. */
export const runAtTop = (region: string | undefined, tx: number, ty: number): SledRun | null =>
  SLED_RUNS.find(
    (r) =>
      r.region === region &&
      ty >= r.y &&
      ty < r.y + RUN_START_ROWS &&
      onChute(r, tx - r.x, ty - r.y),
  ) ?? null;

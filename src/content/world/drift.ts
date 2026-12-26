/**
 * The drift (POW-M9-08, regions/08 "The drift"): pieces of the city that hang in the air over the
 * undercity and go back and forth on a timetable, like ferries. Everything here is data and pure
 * functions of the world clock, so the sim, the renderer, the map and the tests agree on where each
 * stone is.
 */
export const DRIFT_REGION = 'crown';

export interface DriftStone {
  id: string;
  /** Size in tiles, and which of the two pictures it has. */
  w: number;
  h: number;
  look: 0 | 1;
  /** Its two landings, as the stone's top left tile. */
  a: { x: number; y: number };
  b: { x: number; y: number };
  /** Ticks to cross a tile, and to wait at each landing. */
  perTile: number;
  wait: number;
  /** Where in its round it is at tick 0, in ticks, so no two leave together. */
  phase: number;
}

const stone = (
  id: string,
  a: readonly [number, number],
  b: readonly [number, number],
  phase: number,
  look: 0 | 1 = 0,
): DriftStone => ({
  id,
  w: look ? 4 : 3,
  h: 3,
  look,
  a: { x: a[0], y: a[1] },
  b: { x: b[0], y: b[1] },
  perTile: 14,
  wait: 100,
  phase,
});

/** The islands in the drift, as rectangles of tiles: what a stone can land beside. */
export const ISLANDS = {
  a: { x: 120, y: 118, w: 13, h: 11 },
  b: { x: 152, y: 84, w: 12, h: 10 },
  c: { x: 262, y: 62, w: 14, h: 11 },
  e: { x: 258, y: 128, w: 13, h: 12 },
  s: { x: 144, y: 164, w: 11, h: 9 },
  keep: { x: 188, y: 62, w: 41, h: 29 },
  palace: { x: 168, y: 110, w: 81, h: 69 },
  waystone: { x: 176, y: 46, w: 8, h: 7 },
  hester: { x: 258, y: 170, w: 12, h: 10 },
} as const;

/**
 * Fourteen stones. No place anybody needs is only across them. The one to the Waystone's isle stops two
 * tiles short of it, which is a leap for feather boots or a Skimmer.
 */
export const DRIFT_STONES: readonly DriftStone[] = [
  stone('west', [96, 122], [117, 122], 0),
  stone('terrace_walk', [133, 122], [165, 143], 90),
  stone('north_walk', [126, 115], [156, 94], 260),
  stone('rim', [128, 70], [149, 88], 40),
  stone('keep_west', [164, 87], [185, 75], 330),
  stone('keep_east', [229, 75], [259, 66], 150),
  stone('north_east', [276, 66], [285, 66], 20),
  stone('east', [271, 133], [285, 133], 210),
  stone('east_walk', [255, 133], [249, 141], 60),
  stone('south_west', [149, 189], [149, 173], 180),
  stone('small_walk', [155, 167], [165, 152], 300),
  stone('kings_ferry', [206, 189], [206, 179], 0, 1),
  stone('keep_south', [207, 91], [207, 107], 120),
  stone('high', [199, 59], [186, 49], 240),
];

/** Sub-pixels to a tile. */
const T = 16 * 256;

const span = (s: DriftStone): number =>
  Math.max(1, Math.round(Math.hypot(s.b.x - s.a.x, s.b.y - s.a.y) * s.perTile));

/** Ticks a stone takes to go there and back, its two waits included. */
export const roundOf = (s: DriftStone): number => 2 * (span(s) + s.wait);

/** Where a stone's top left is at a tick of the world, in whole sub-pixels, and whether it is landed. */
export function stoneAt(
  s: DriftStone,
  tick: number,
  ahead = 0,
): { x: number; y: number; at: 'a' | 'b' | null } {
  const go = span(s);
  const round = roundOf(s);
  const t = (((tick + ahead + s.phase) % round) + round) % round;
  const [k, at] =
    t < s.wait
      ? [0, 'a' as const]
      : t < s.wait + go
        ? [t - s.wait, null]
        : t < 2 * s.wait + go
          ? [go, 'b' as const]
          : [round - t, null];
  return {
    x: Math.round(s.a.x * T + ((s.b.x - s.a.x) * T * k) / go),
    y: Math.round(s.a.y * T + ((s.b.y - s.a.y) * T * k) / go),
    at,
  };
}

/** Ticks from a tick of the world until a stone is next at one of its landings (0 while it waits there). */
export function untilLanding(s: DriftStone, tick: number, end: 'a' | 'b', ahead = 0): number {
  const go = span(s);
  const round = roundOf(s);
  const t = (((tick + ahead + s.phase) % round) + round) % round;
  const from = end === 'a' ? 0 : s.wait + go;
  if (t >= from && t < from + s.wait) return 0;
  return (from - t + round) % round;
}

/**
 * Where a fall ends (POW-M9-08): the landing in the undercity that lies nearest under the place you
 * stepped off, and the head of the stair that leads up from beside it. Each stair goes both ways.
 */
export interface UnderSpot {
  id: string;
  /** The landing, in the undercity, and its stair's foot. */
  land: { x: number; y: number };
  foot: { x: number; y: number };
  /** The stair's head, on the land above. */
  head: { x: number; y: number };
}

/** The undercity's room, in the rows of rock under the land. */
export const UNDERCITY = { x: 96, y: 388, w: 192, h: 72 } as const;

const spot = (
  id: string,
  land: readonly [number, number],
  head: readonly [number, number],
): UnderSpot => ({
  id,
  land: { x: UNDERCITY.x + land[0], y: UNDERCITY.y + land[1] },
  foot: { x: UNDERCITY.x + land[0] + 3, y: UNDERCITY.y + land[1] - 4 },
  head: { x: head[0], y: head[1] },
});

export const UNDER_SPOTS: readonly UnderSpot[] = [
  spot('fishgate', [13, 11], [118, 56]),
  spot('ropewalk', [13, 45], [84, 142]),
  spot('chandlers', [51, 28], [112, 180]),
  spot('bellfounders', [70, 11], [96, 60]),
  spot('long_market', [89, 45], [176, 200]),
  spot('saddlers', [127, 28], [240, 200]),
  spot('candle_lane', [146, 11], [300, 74]),
  spot('waterside', [165, 45], [296, 176]),
];

/** The landing under a tile of the open sky. The land above is squeezed onto the streets below. */
export function spotUnder(tx: number, ty: number): UnderSpot {
  const x = tx;
  const y = UNDERCITY.y + ((ty - 32) * UNDERCITY.h) / 160;
  let best = UNDER_SPOTS[0] as UnderSpot;
  let bd = Infinity;
  for (const s of UNDER_SPOTS) {
    const d = Math.hypot(s.land.x - x, s.land.y - y);
    if (d < bd) {
      bd = d;
      best = s;
    }
  }
  return best;
}

export const stairHeadKind = (id: string): string => `fixture.cr_stair_head_${id}`;
export const stairFootKind = (id: string): string => `fixture.cr_stair_foot_${id}`;

import { FAR } from '../../../content/balance/unwritten';
import { FAR_KINDS, FAR_WALL_OF, type FarLand } from '../../../content/world/unwritten/lands';
import type { FarWay } from '../../../content/world/unwritten/ways';
import type { FarWall } from '../../../content/world/unwritten/fill';
import { h32 } from '../fill/roll';
import { farDistance, LANDINGS, nearLanding } from './edge';
import { sway } from './noise';

export { ashore, farDistance, nearLanding, trackAt, trackStray, type TrackAt } from './edge';

/**
 * Where things are in the Unwritten (POW-M11-02): the wall and the sea, how far out a place is, which land
 * it is in and where the old tracks run. Every answer comes from the tile alone.
 */

const { seed, footprint: F, lands: L } = FAR;
/** The footprint in tiles. */
const X0 = F.x * 32;
const Y0 = F.y * 32;
const W = F.w * 32;
const H = F.h * 32;
const SALT = { cell: 101, warpX: 102, warpY: 103, frayX: 104, frayY: 105 } as const;
const EDGE = { wall: 111 } as const;

const mod = (a: number, n: number): number => ((a % n) + n) % n;

/**
 * The way out nearest to where a tile lies off the Continent, for how hard the land beside it is. It goes by
 * the edge and not by the tile, so whoever walks straight out keeps the same one and it only gets harder.
 */
function nearestWay(tx: number, ty: number): FarWay {
  const x = Math.min(Math.max(tx, X0), X0 + W);
  const y = Math.min(Math.max(ty, Y0), Y0 + H);
  let best = LANDINGS[0] as (typeof LANDINGS)[number];
  let d = Infinity;
  for (const l of LANDINGS) {
    const to = Math.max(Math.abs(l.x - x), Math.abs(l.y - y));
    if (to < d) [best, d] = [l, to];
  }
  return best.way;
}

/**
 * How hard a chunk is, 5 to 10: as hard as the land beside it for the first two minutes' walk, up to 8 by
 * the fifth, and two steps past that. It gets no harder however far out it is.
 */
export function farTier(cx: number, cy: number): number {
  const { climb, eight, nine, ten } = FAR.bands;
  const d = farDistance(cx, cy);
  if (d >= ten) return 10;
  if (d >= nine) return 9;
  if (d >= eight) return 8;
  const base = nearestWay(cx * 32 + 16, cy * 32 + 16).from.tier;
  if (d < climb) return base;
  return Math.min(8, base + 1 + Math.floor(((d - climb) * (8 - base)) / (eight - climb)));
}

// ---- The wall and the sea

/** What the wall round the Continent is made of at a tile, or null where there is none. */
export function wallAt(x: number, y: number): FarWall | null {
  const u = x - X0;
  const v = y - Y0;
  const J = FAR.wall.jut;
  if (u < -J || v < -J || u >= W + J || v >= H + J) return null;
  if (u < 0 || v < 0 || u >= W || v >= H) {
    // It juts out here and there, and keeps clear of a way through it.
    if (nearLanding(x, y, FAR.wall.clear)) return null;
    const out = Math.max(-u, -v, u - W + 1, v - H + 1);
    if (out > sway(seed, x, y, FAR.wall.scale, EDGE.wall, J)) return null;
  }
  const col = Math.min(3, Math.max(0, Math.floor(u / FAR.cell)));
  const row = Math.min(2, Math.max(0, Math.floor(v / FAR.cell)));
  return (FAR_WALL_OF[row] as readonly FarWall[])[col] as FarWall;
}

// ---- The lands

/** The land of a cell before its neighbors have their say: set beside a way out, else from its hash. */
const kindOf = (col: number, row: number): readonly [FarLand, FarLand] =>
  FAR_KINDS[mod(col + (row & 1), 3)] as readonly [FarLand, FarLand];

const cellAt = (u: number, v: number): { col: number; row: number } => {
  const row = Math.floor((v - L.top) / L.h);
  return { row, col: Math.floor((u + (row & 1 ? L.w / 2 : 0)) / L.w) };
};
const cellKey = (col: number, row: number): string => `${col},${row}`;

/** How far inside the wall the land behind a way out is set too, so nothing else shows at its foot. */
const BEHIND = 64;
/** The cells the ways out come up in, and the land each is. */
const SET: ReadonlyMap<string, FarLand> = new Map(
  LANDINGS.flatMap(({ way, x, y }) =>
    [0, BEHIND].map((d): [string, FarLand] => {
      const c = cellAt(x - way.dir.x * d - X0, y - way.dir.y * d - Y0);
      return [cellKey(c.col, c.row), way.into];
    }),
  ),
);

/** The six cells that touch one. */
export function cellsBeside(col: number, row: number): readonly (readonly [number, number])[] {
  const b = row & 1 ? col - 1 : col;
  return [
    [col - 1, row],
    [col + 1, row],
    [b, row - 1],
    [b + 1, row - 1],
    [b, row + 1],
    [b + 1, row + 1],
  ];
}

const cells = new Map<string, FarLand>();
/** The land of a cell: never the land of a way out next to it, so none of them runs on. */
function landOfCell(col: number, row: number): FarLand {
  const key = cellKey(col, row);
  let land = SET.get(key) ?? cells.get(key);
  if (land) return land;
  const pair = kindOf(col, row);
  const pick = h32(seed, col, row, SALT.cell) & 1;
  land = pair[pick] as FarLand;
  for (const [c, r] of cellsBeside(col, row))
    if (SET.get(cellKey(c, r)) === land) land = pair[1 - pick] as FarLand;
  // A walk meets a handful at a time. The answer is the same if it is worked out again.
  if (cells.size > 512) cells.clear();
  cells.set(key, land);
  return land;
}

/** Which land a tile is in. Its edge wanders, and frays where two lands meet. */
export function landAt(x: number, y: number): FarLand {
  const wx =
    x +
    sway(seed, x, y, L.warpScale, SALT.warpX, L.warp) +
    sway(seed, x, y, L.frayScale, SALT.frayX, L.fray);
  const wy =
    y +
    sway(seed, x, y, L.warpScale, SALT.warpY, L.warp) +
    sway(seed, x, y, L.frayScale, SALT.frayY, L.fray);
  const c = cellAt(wx - X0, wy - Y0);
  return landOfCell(c.col, c.row);
}

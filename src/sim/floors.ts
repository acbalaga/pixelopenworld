/**
 * Floors that hang over a drop, or a punt on water (POW-M9-08, the Keep in Pieces): both are a wall to
 * anybody's feet, except where one of these is. `systems/mover` works out where they are each tick, and carries what is on one.
 */
import { Solid } from './world/chunk';
import { getComp, query } from './kernel/entities';
import { px as toPx, SUBPX, type Vec } from './kernel/fixed';
import type { SimState } from './state';
import { blocks, moveBoxSolid, TILE_FX, type Box, type CollisionGrid } from './systems/collision';

const NO_DROPS = new WeakMap<object, CollisionGrid>();

/**
 * The world with every drop and every pool filled in, and only its walls left. What holds a body up is
 * asked for by itself.
 */
export function noDrops(w: CollisionGrid): CollisionGrid {
  let g = NO_DROPS.get(w);
  if (!g) {
    g = {
      solidAt: (tx, ty) => {
        const v = w.solidAt(tx, ty);
        return v === Solid.Chasm || v === Solid.Water ? 0 : v;
      },
    };
    NO_DROPS.set(w, g);
  }
  return g;
}

/** True where a point, sub-pixels, has ground or a hanging floor under it. */
export function footing(state: SimState, w: CollisionGrid, x: number, y: number): boolean {
  if (!blocks(w.solidAt(Math.floor(x / TILE_FX), Math.floor(y / TILE_FX)))) return true;
  const px = x / SUBPX;
  const py = y / SUBPX;
  return (state.floors ?? []).some((f) => px >= f.x0 && px < f.x1 && py >= f.y0 && py < f.y1);
}

/** How many of a body's four corners have something under them. */
const corners = (state: SimState, w: CollisionGrid, b: Box): number =>
  [
    [b.x, b.y],
    [b.x + b.w - 1, b.y],
    [b.x, b.y + b.h - 1],
    [b.x + b.w - 1, b.y + b.h - 1],
  ].filter(([x, y]) => footing(state, w, x as number, y as number)).length;

/** True when every corner of a body has something under it. */
export const heldUp = (state: SimState, w: CollisionGrid, b: Box): boolean =>
  corners(state, w, b) === 4;

/** How finely a step that would go over an edge is cut short, sub-pixels. */
const CUT = 64;

/** Moves a body where floors hang: as far as it has something under it. Null where none do. */
export function floorMove(
  state: SimState,
  grid: CollisionGrid,
  from: Box,
  dx: number,
  dy: number,
  others: readonly Box[],
): Box | null {
  if (!state.floors) return null;
  // A floor that has just gone can leave a heel over the edge: it may not get worse. Whoever is over
  // nothing at all (a load, a shove) goes by the plain rule.
  const had = corners(state, grid, from);
  if (had === 0) return null;
  const open = noDrops(grid);
  const along = (b: Box, d: number, across: boolean): Box => {
    for (let left = Math.abs(d); left > 0; left -= CUT) {
      const n = left * Math.sign(d);
      const to = moveBoxSolid(open, b, across ? n : 0, across ? 0 : n, others);
      if (corners(state, grid, to) >= had) return to;
    }
    return b;
  };
  return along(along(from, dx, true), dy, false);
}

const at = (w: CollisionGrid, x: number, y: number): number =>
  w.solidAt(Math.floor(x / TILE_FX), Math.floor((y - 1) / TILE_FX));

/**
 * Where a climb comes out: the middle of the tile past a ledge, the way the climber faces. Null where
 * that is a wall or a drop, so nobody is set down in one (POW-M12-36).
 */
export function pastLedge(state: SimState, ledge: Vec, d: { x: number; y: number }): Vec | null {
  const to = { x: ledge.x + d.x * TILE_FX, y: ledge.y + d.y * TILE_FX - toPx(2) };
  return state.world && !footing(state, state.world, to.x, to.y - 1) ? null : to;
}

/** How finely the way from a drop to the avatar is looked along, sub-pixels. */
const LOOK = 4 * SUBPX;

/**
 * Where something let go over a drop comes to rest: on the first ground toward the avatar, who could not
 * walk out to it (POW-M12-36). Anything over ground stays where it is.
 */
export function landfall(state: SimState, x: number, y: number): Vec {
  const w = state.world;
  const me = query(state.entities, 'avatar', 'pos')[0];
  const to = me === undefined ? undefined : getComp(state.entities, me, 'pos');
  if (!w || !to || at(w, x, y) !== Solid.Chasm) return { x, y };
  const n = Math.ceil(Math.hypot(to.x - x, to.y - y) / LOOK);
  for (let i = 1; i <= n; i++) {
    const p = {
      x: Math.round(x + ((to.x - x) * i) / n),
      y: Math.round(y + ((to.y - y) * i) / n),
    };
    if (at(w, p.x, p.y) === Solid.None) return p;
  }
  return { x, y };
}

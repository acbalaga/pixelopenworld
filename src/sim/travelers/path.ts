import { Terrain } from '../../content/world/tileset';
import type { CollisionGrid } from '../systems/collision';
import { blocks } from '../systems/collision';

/**
 * A small A* over the tile collision grid for Travelers (POW-M5-04). Four-way moves, a bounded
 * search, and a path of tile coordinates from start to goal (both included). Returns null when the
 * goal cannot be reached inside the bound, and the caller then stands where it is. Pure.
 */

export interface Tile {
  x: number;
  y: number;
}

/** True where a Traveler may set foot: no wall, no water, and no tidal tile, flooded or not. */
const footing = (grid: CollisionGrid, x: number, y: number): boolean =>
  !blocks(grid.solidAt(x, y)) &&
  (grid.tideBandAt?.(x, y) ?? 0) === 0 &&
  grid.terrainAt?.(x, y, 0) !== Terrain.Shallows;

/**
 * True when a body's foot point can go straight from one px point to another (POW-M12-16), so nobody
 * needs a path for it. Looks at the ground every quarter tile, as wide as a Traveler's body and a little.
 */
export function openLine(
  grid: CollisionGrid,
  ax: number,
  ay: number,
  bx: number,
  by: number,
): boolean {
  const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 4));
  for (let i = 0; i <= n; i++) {
    const x = ax + ((bx - ax) * i) / n;
    const y = ay + ((by - ay) * i) / n;
    for (const dx of [-6, 6])
      for (const dy of [-9, -1])
        if (!footing(grid, Math.floor((x + dx) / 16), Math.floor((y + dy) / 16))) return false;
  }
  return true;
}

const DIRS: readonly (readonly [number, number])[] = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

/** Tiles run this far either side of zero, as chunks do (`world.ts`). */
const SPAN = 2 ** 25;

interface Open {
  x: number;
  y: number;
  g: number;
  f: number;
  /** The order it was found in. */
  n: number;
}

/** Most tiles one search may open. A trip across Hearthford is well under this. */
export const PATH_BUDGET = 3000;

export function findPath(
  grid: CollisionGrid,
  from: Tile,
  to: Tile,
  budget = PATH_BUDGET,
): Tile[] | null {
  if (from.x === to.x && from.y === to.y) return [from];
  // One number a tile, whichever side of zero it is on.
  const key = (x: number, y: number): number => (y + SPAN) * (2 * SPAN) + x + SPAN;
  const best = new Map<number, number>();
  const parent = new Map<number, number>();
  const h = (x: number, y: number): number => Math.abs(x - to.x) + Math.abs(y - to.y);
  // A binary heap: the lowest f, ties to the lowest g then the first found. Stable, so paths repeat.
  const open: Open[] = [];
  const before = (a: Open, b: Open): boolean =>
    a.f !== b.f ? a.f < b.f : a.g !== b.g ? a.g < b.g : a.n < b.n;
  let found = 0;
  const push = (x: number, y: number, g: number): void => {
    const e = { x, y, g, f: g + h(x, y), n: found++ };
    let i = open.length;
    while (i > 0) {
      const up = (i - 1) >> 1;
      if (!before(e, open[up]!)) break;
      open[i] = open[up]!;
      i = up;
    }
    open[i] = e;
  };
  const pop = (): Open => {
    const top = open[0]!;
    const e = open.pop()!;
    if (open.length > 0) {
      let i = 0;
      for (;;) {
        let c = 2 * i + 1;
        if (c >= open.length) break;
        if (c + 1 < open.length && before(open[c + 1]!, open[c]!)) c++;
        if (!before(open[c]!, e)) break;
        open[i] = open[c]!;
        i = c;
      }
      open[i] = e;
    }
    return top;
  };
  push(from.x, from.y, 0);
  best.set(key(from.x, from.y), 0);
  let opened = 0;
  while (open.length > 0 && opened < budget) {
    const cur = pop();
    opened++;
    if (cur.x === to.x && cur.y === to.y) {
      const out: Tile[] = [];
      let k: number | undefined = key(cur.x, cur.y);
      while (k !== undefined) {
        out.push({ x: (k % (2 * SPAN)) - SPAN, y: Math.floor(k / (2 * SPAN)) - SPAN });
        k = parent.get(k);
      }
      return out.reverse();
    }
    for (const [dx, dy] of DIRS) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      const goal = nx === to.x && ny === to.y;
      // A Traveler never walks a tidal tile, flooded or not (POW-M8-04 part C).
      if ((grid.tideBandAt?.(nx, ny) ?? 0) !== 0) continue;
      if (grid.terrainAt?.(nx, ny, 0) === Terrain.Shallows) continue;
      if (!goal && blocks(grid.solidAt(nx, ny))) continue;
      const g = cur.g + 1;
      const k = key(nx, ny);
      if (g >= (best.get(k) ?? Infinity)) continue;
      best.set(k, g);
      parent.set(k, key(cur.x, cur.y));
      push(nx, ny, g);
    }
  }
  return null;
}

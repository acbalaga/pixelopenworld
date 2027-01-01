import { Terrain } from '../../src/content/world/tileset';
import { FIXTURES } from '../../src/content/world/fixtures';
import { NODES } from '../../src/content/items/recipes';
import type { TileWorld } from '../../src/sim/world/world';

/** Finds the ways between a land's places over its baked ground (POW-M12-16). */

export type Xy = readonly [number, number];
export interface Ground {
  grid: TileWorld;
  /** Tiles something with a body stands on. */
  shut: ReadonlySet<string>;
  /** Tiles anything at all stands on. */
  taken: ReadonlySet<string>;
}

/** Fixtures a walker passes over. */
const FLAT = new Set(
  'portal arrival plate snare torch arena vigil vent firedamp tilt gust melt plot pen'.split(' '),
);

export function groundOf(
  grid: TileWorld,
  objects: Iterable<{ kind: string; x: number; y: number }>,
): Ground {
  const shut = new Set<string>();
  const taken = new Set<string>();
  for (const o of objects) {
    taken.add(`${o.x},${o.y}`);
    const d = FIXTURES[o.kind];
    if (d ? !FLAT.has(d.type) : NODES[o.kind]) shut.add(`${o.x},${o.y}`);
    if (d?.flood)
      for (let i = 0; i < d.flood.w; i++)
        for (let j = 0; j < d.flood.h; j++) shut.add(`${o.x + i},${o.y + j}`);
  }
  return { grid, shut, taken };
}

/** Made roads and streets: a way keeps to them where it can. */
const ROAD = new Set<number>([
  Terrain.Dirt,
  Terrain.Cobble,
  Terrain.Planks,
  Terrain.Deck,
  Terrain.Court,
  Terrain.Drove,
  Terrain.OldPaving,
  Terrain.WhitePave,
  Terrain.UnderCobble,
  Terrain.KingRoad,
]);
/** Ground that can be walked and nobody would choose. */
const POOR = new Set<number>([
  Terrain.Wade,
  Terrain.Murk,
  Terrain.LowBog,
  Terrain.DeepSnow,
  Terrain.Ice,
  Terrain.SledRun,
  Terrain.SaltPan,
  Terrain.Glass,
  Terrain.Dune,
]);
/** Ground that takes a climb, a swim or a slide. */
const NEVER = new Set<number>([
  Terrain.Shallows,
  Terrain.Holds,
  Terrain.IceHolds,
  Terrain.SlickIce,
  Terrain.Sky,
]);

/** What a step onto a tile costs, or Infinity where nobody walks. */
export function cost(g: Ground, x: number, y: number): number {
  if (g.grid.solidAt(x, y) !== 0 || g.shut.has(`${x},${y}`)) return Infinity;
  if (g.grid.tideBandAt(x, y) !== 0) return Infinity;
  const t = g.grid.terrainAt(x, y, 0);
  return NEVER.has(t) ? Infinity : ROAD.has(t) ? 1 : POOR.has(t) ? 6 : 2.5;
}

/** True when a body walks a straight line between two tiles and touches nothing. */
export function clear(g: Ground, a: Xy, b: Xy): boolean {
  const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 4));
  for (let i = 0; i <= n; i++) {
    const x = a[0] + 0.5 + ((b[0] - a[0]) * i) / n;
    const y = a[1] + 0.8 + ((b[1] - a[1]) * i) / n;
    for (const dx of [-0.35, 0.35])
      for (const dy of [-0.5, 0])
        if (cost(g, Math.floor(x + dx), Math.floor(y + dy)) === Infinity) return false;
  }
  return true;
}

/** The nearest open tile to a point, searched outward, with room round it. */
export function nearestOpen(g: Ground, x: number, y: number, reach = 12): Xy | null {
  for (let r = 0; r <= reach; r++) {
    let best: { p: Xy; d: number } | null = null;
    for (let a = x - r; a <= x + r; a++)
      for (let b = y - r; b <= y + r; b++) {
        if (Math.max(Math.abs(a - x), Math.abs(b - y)) !== r || cost(g, a, b) === Infinity)
          continue;
        const d = (a - x) ** 2 + (b - y) ** 2;
        if (!best || d < best.d) best = { p: [a, b], d };
      }
    if (best) return best.p;
  }
  return null;
}

/** Cheapest ways from a tile to everywhere within a cost, as a parent map. */
export function spread(
  g: Ground,
  from: Xy,
  within = Infinity,
): { dist: Map<number, number>; up: Map<number, number> } {
  const key = (x: number, y: number): number => y * 4096 + x;
  const dist = new Map<number, number>([[key(from[0], from[1]), 0]]);
  const up = new Map<number, number>();
  const heap: [number, number][] = [[0, key(from[0], from[1])]];
  const swap = (i: number, j: number): void => {
    [heap[i], heap[j]] = [heap[j]!, heap[i]!];
  };
  const push = (e: [number, number]): void => {
    let i = heap.push(e) - 1;
    while (i > 0 && heap[(i - 1) >> 1]![0] > heap[i]![0]) {
      swap(i, (i - 1) >> 1);
      i = (i - 1) >> 1;
    }
  };
  const pop = (): [number, number] => {
    const top = heap[0]!;
    const last = heap.pop()!;
    if (heap.length > 0) {
      heap[0] = last;
      for (let i = 0; ;) {
        let m = i;
        for (const c of [2 * i + 1, 2 * i + 2])
          if (c < heap.length && heap[c]![0] < heap[m]![0]) m = c;
        if (m === i) break;
        swap(i, m);
        i = m;
      }
    }
    return top;
  };
  while (heap.length > 0) {
    const [d, k] = pop();
    if (d > dist.get(k)!) continue;
    const x = k % 4096;
    const y = Math.floor(k / 4096);
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const) {
      const c = cost(g, x + dx, y + dy);
      if (c === Infinity) continue;
      const q = key(x + dx, y + dy);
      if (d + c > within || d + c >= (dist.get(q) ?? Infinity)) continue;
      dist.set(q, d + c);
      up.set(q, k);
      push([d + c, q]);
    }
  }
  return { dist, up };
}

/** The bends of a way from a spread's start to a tile: straight, open lines of `span` tiles at most. */
export function bends(g: Ground, up: ReadonlyMap<number, number>, to: Xy, span: number): Xy[] {
  const tiles: Xy[] = [];
  for (let k: number | undefined = to[1] * 4096 + to[0]; k !== undefined; k = up.get(k))
    tiles.push([k % 4096, Math.floor(k / 4096)]);
  tiles.reverse();
  const out: Xy[] = [tiles[0]!];
  for (let i = 0; i < tiles.length - 1;) {
    let j = i + 1;
    for (let n = i + 2; n < tiles.length && n - i <= span; n++)
      if (clear(g, tiles[i]!, tiles[n]!)) j = n;
    out.push(tiles[j]!);
    i = j;
  }
  return out;
}

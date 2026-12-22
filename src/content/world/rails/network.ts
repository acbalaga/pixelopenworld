import type { TilePoint } from '../regions/types';
import { IRONVALE_RAILS } from './ironvale';
import type { RailNode, RailSpec } from './types';

/** A length of track, tile by tile from node `a` to node `b`. A tunnel's is its two mouths. */
export interface Track {
  a: string;
  b: string;
  tiles: readonly TilePoint[];
  tunnel: boolean;
}

export interface RailNet {
  nodes: Readonly<Record<string, RailNode>>;
  tracks: readonly Track[];
  /** The tracks that meet at a node, as indexes. */
  at: Readonly<Record<string, readonly number[]>>;
}

/** Lays the track of a spec tile by tile. Throws for a stretch off the axis or an unknown node. */
export function layRails(spec: RailSpec): RailNet {
  const nodes: Record<string, RailNode> = {};
  const at: Record<string, number[]> = {};
  for (const n of spec.nodes) {
    nodes[n.id] = n;
    at[n.id] = [];
  }
  const tracks = spec.tracks.map((t, i): Track => {
    const a = nodes[t.a];
    const b = nodes[t.b];
    if (!a || !b) throw new Error(`rail ${t.a} to ${t.b}: unknown node`);
    at[t.a]?.push(i);
    at[t.b]?.push(i);
    const points: TilePoint[] = [{ x: a.x, y: a.y }, ...(t.via ?? []), { x: b.x, y: b.y }];
    if (t.tunnel) return { a: t.a, b: t.b, tiles: points, tunnel: true };
    const tiles: TilePoint[] = [points[0] as TilePoint];
    for (let k = 1; k < points.length; k++) {
      const p = points[k] as TilePoint;
      let c = tiles[tiles.length - 1] as TilePoint;
      if (c.x !== p.x && c.y !== p.y)
        throw new Error(`rail ${t.a} to ${t.b}: a stretch runs along one axis`);
      while (c.x !== p.x || c.y !== p.y) {
        c = { x: c.x + Math.sign(p.x - c.x), y: c.y + Math.sign(p.y - c.y) };
        tiles.push(c);
      }
    }
    return { a: t.a, b: t.b, tiles, tunnel: false };
  });
  return { nodes, tracks, at };
}

const NETS: Record<string, RailNet | undefined> = {};

/** A region's rail network, or undefined where there are no rails. */
export function railsOf(region: string): RailNet | undefined {
  if (region !== 'ironvale') return undefined;
  return (NETS[region] ??= layRails(IRONVALE_RAILS));
}

/** One length of a journey: a track and the way along it. */
export interface Leg {
  track: number;
  dir: 1 | -1;
}

/** The shortest way between two nodes, or null when no line joins them. It never doubles back. */
export function railRoute(net: RailNet, from: string, to: string): Leg[] | null {
  const cost: Record<string, number> = { [from]: 0 };
  const via: Record<string, Leg> = {};
  const done = new Set<string>();
  for (;;) {
    let n: string | null = null;
    for (const k of Object.keys(cost))
      if (!done.has(k) && (n === null || (cost[k] as number) < (cost[n] as number))) n = k;
    if (n === null) return null;
    if (n === to) break;
    done.add(n);
    for (const i of net.at[n] ?? []) {
      const t = net.tracks[i] as Track;
      const m = t.a === n ? t.b : t.a;
      const c = (cost[n] as number) + t.tiles.length;
      if (cost[m] !== undefined && cost[m] <= c) continue;
      cost[m] = c;
      via[m] = { track: i, dir: t.a === n ? 1 : -1 };
    }
  }
  const legs: Leg[] = [];
  for (let n = to; n !== from;) {
    const l = via[n] as Leg;
    legs.unshift(l);
    const t = net.tracks[l.track] as Track;
    n = l.dir > 0 ? t.a : t.b;
  }
  return legs;
}

/** Tiles of track along a journey. */
export const routeTiles = (net: RailNet, legs: readonly Leg[]): number =>
  legs.reduce((s, l) => s + (net.tracks[l.track] as Track).tiles.length - 1, 0);

/** Every tile with a rail on it, with the ways it joins: 1 north, 2 east, 4 south, 8 west. */
export function railTiles(net: RailNet): Map<string, TilePoint & { ways: number }> {
  const out = new Map<string, TilePoint & { ways: number }>();
  const add = (p: TilePoint, q: TilePoint): void => {
    const k = `${p.x},${p.y}`;
    const e = out.get(k) ?? { x: p.x, y: p.y, ways: 0 };
    e.ways |= q.y < p.y ? 1 : q.x > p.x ? 2 : q.y > p.y ? 4 : 8;
    out.set(k, e);
  };
  for (const t of net.tracks) {
    if (t.tunnel) continue;
    for (let i = 1; i < t.tiles.length; i++) {
      add(t.tiles[i - 1] as TilePoint, t.tiles[i] as TilePoint);
      add(t.tiles[i] as TilePoint, t.tiles[i - 1] as TilePoint);
    }
  }
  return out;
}

/** The tile past a dead end, where its buffer stands. */
export function bufferTiles(net: RailNet): TilePoint[] {
  const out: TilePoint[] = [];
  for (const [id, tracks] of Object.entries(net.at)) {
    if (tracks.length !== 1) continue;
    const t = net.tracks[tracks[0] as number] as Track;
    const n = t.tiles.length;
    const [p, q] = t.a === id ? [t.tiles[0], t.tiles[1]] : [t.tiles[n - 1], t.tiles[n - 2]];
    if (p && q) out.push({ x: 2 * p.x - q.x, y: 2 * p.y - q.y });
  }
  return out;
}

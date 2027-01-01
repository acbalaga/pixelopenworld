import { waysOf } from '../../content/registry';
import { TRAVEL_TILES_PER_MINUTE, WAY_REACH } from '../../content/balance/travelers';
import { PLACE_LIST } from './lists';
import { placeIfLoaded, placeRegion } from './regions';

/**
 * The ways between a land's places (POW-M12-16): the roads and tracks a Traveler walks. They are found
 * ahead of time over the baked map (`tools/crowd-ways`), because a search over the tiles reaches only
 * as far as the ground that is loaded, and a Traveler bound for somewhere past it used to stand still.
 * Each is a line of bends a straight, open walk apart.
 */
export interface Way {
  /** Foot points of the bends, px, and the tiles walked to reach each. */
  pts: readonly { x: number; y: number }[];
  at: readonly number[];
  tiles: number;
}

type Xy = readonly [number, number];
interface Net {
  nodes: ReadonlyMap<string, Xy>;
  /** From a place to each it is joined to: the bends, that place's own last. */
  next: ReadonlyMap<string, readonly { to: string; line: readonly Xy[]; tiles: number }[]>;
}

const TILE = 16;
const far = (a: Xy, b: Xy): number => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
const walked = (line: readonly Xy[]): number =>
  line.reduce((n, p, i) => (i > 0 ? n + far(line[i - 1]!, p) : 0), 0);

const nets = new Map<readonly string[], Net>();
function netOf(region: string): Net | null {
  const src = waysOf(region);
  if (src.length === 0) return null;
  let net = nets.get(src);
  if (!net) {
    const nodes = new Map<string, Xy>();
    const next = new Map<string, { to: string; line: readonly Xy[]; tiles: number }[]>();
    for (const w of src) {
      const [a, b, ...rest] = w.split(' ') as [string, string, ...string[]];
      const line = rest.map((p): Xy => {
        const [x, y] = p.split(',');
        return [Number(x), Number(y)];
      });
      const tiles = walked(line);
      nodes.set(a, line[0]!);
      nodes.set(b, line[line.length - 1]!);
      next.set(a, [...(next.get(a) ?? []), { to: b, line, tiles }]);
      next.set(b, [...(next.get(b) ?? []), { to: a, line: [...line].reverse(), tiles }]);
    }
    net = { nodes, next };
    nets.set(src, net);
  }
  return net;
}

/** The way's end a place is walked to from: its own, or the nearest within reach. */
function endOf(net: Net, place: number): { id: string; spot: Xy } | null {
  const id = PLACE_LIST[place] ?? '';
  const spot = placeIfLoaded(place)?.spot;
  if (!spot) return null;
  const at: Xy = spot.slots[0] ?? [spot.rect.x, spot.rect.y];
  if (net.nodes.has(id)) return { id, spot: at };
  let best: string | null = null;
  let bestD = WAY_REACH;
  for (const [n, p] of net.nodes) {
    const d = Math.hypot(p[0] - at[0], p[1] - at[1]);
    if (d < bestD) {
      best = n;
      bestD = d;
    }
  }
  return best === null ? null : { id: best, spot: at };
}

/** The shortest line of bends between two ends of a net, or null when nothing joins them. */
function lineBetween(net: Net, from: string, to: string): Xy[] | null {
  const dist = new Map<string, number>([[from, 0]]);
  const came = new Map<string, { from: string; line: readonly Xy[] }>();
  const open = new Set([from]);
  while (open.size > 0) {
    let cur = '';
    for (const n of open) if (cur === '' || dist.get(n)! < dist.get(cur)!) cur = n;
    if (cur === to) break;
    open.delete(cur);
    for (const e of net.next.get(cur) ?? []) {
      const d = dist.get(cur)! + e.tiles;
      if (d >= (dist.get(e.to) ?? Infinity)) continue;
      dist.set(e.to, d);
      came.set(e.to, { from: cur, line: e.line });
      open.add(e.to);
    }
  }
  if (!dist.has(to)) return null;
  const out: Xy[] = [];
  for (let n = to; n !== from;) {
    const c = came.get(n)!;
    out.unshift(...(n === to ? c.line : c.line.slice(0, -1)));
    n = c.from;
  }
  return out;
}

/** How a trip between two places is made. */
export type Trip = Way | 'near' | 'stone' | null;

const trips = new WeakMap<Net, Map<number, Trip>>();

/**
 * How a Traveler gets from one place to another: by a way; `near`, straight there, inside one town;
 * `stone`, by Waystone, when nothing joins them; or null where the land is not loaded or has no ways.
 */
export function tripBetween(from: number, to: number): Trip {
  const region = placeRegion(from);
  if (region === undefined || placeRegion(to) !== region) return null;
  const net = netOf(region);
  if (!net) return null;
  let known = trips.get(net);
  if (!known) trips.set(net, (known = new Map()));
  const key = from * 4096 + to;
  const had = known.get(key);
  if (had !== undefined) return had;
  const a = endOf(net, from);
  const b = endOf(net, to);
  let trip: Trip;
  if (!a && !b) trip = null;
  else if (!a || !b) trip = 'stone';
  else if (a.id === b.id) trip = 'near';
  else {
    const line = lineBetween(net, a.id, b.id);
    if (!line) trip = 'stone';
    else {
      if (far(line[0]!, a.spot) > 0) line.unshift(a.spot);
      if (far(line[line.length - 1]!, b.spot) > 0) line.push(b.spot);
      const at: number[] = [0];
      for (let i = 1; i < line.length; i++) at.push(at[i - 1]! + far(line[i - 1]!, line[i]!));
      trip = {
        pts: line.map(([x, y]) => ({ x: x * TILE + 8, y: y * TILE + 14 })),
        at,
        tiles: at[at.length - 1]!,
      };
    }
  }
  known.set(key, trip);
  return trip;
}

/** Minutes a way takes at a walk. */
export const wayMinutes = (w: Way): number => Math.ceil(w.tiles / TRAVEL_TILES_PER_MINUTE);

/** The first bend at or past a share of the way. */
export function bendAt(w: Way, share: number): number {
  const t = share * w.tiles;
  const i = w.at.findIndex((d) => d >= t);
  return i < 0 ? w.at.length - 1 : i;
}

/** The point a share of the way along, px. */
export function pointOn(w: Way, share: number): { x: number; y: number } {
  const i = bendAt(w, share);
  const b = w.pts[i]!;
  if (i === 0) return b;
  const a = w.pts[i - 1]!;
  const leg = w.at[i]! - w.at[i - 1]!;
  const f = leg > 0 ? (share * w.tiles - w.at[i - 1]!) / leg : 1;
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
}

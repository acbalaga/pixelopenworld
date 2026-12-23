import { RAILS_BALANCE as B } from '../../src/content/balance/rails';
import { CREATURES, SPAWNERS } from '../../tests/support/content';
import {
  bufferTiles,
  layRails,
  railRoute,
  railTiles,
  type RailNet,
} from '../../src/content/world/rails/network';
import type { RegionSpec, TilePoint } from '../../src/content/world/regions/types';
import { tilesetId } from '../../src/content/world/tileset';
import { collisionOfCell } from '../bake-assets/world';
import { Grid, Protect } from './grid';

/** The tile for the ways a rail joins: 1 north, 2 east, 4 south, 8 west. A dead end is straight. */
const TILE_FOR: Readonly<Record<number, string>> = {
  1: 'v',
  4: 'v',
  5: 'v',
  2: 'h',
  8: 'h',
  10: 'h',
  3: 'ne',
  6: 'se',
  12: 'sw',
  9: 'nw',
  7: 'frog_e',
  11: 'frog_n',
  13: 'frog_w',
  14: 'frog_s',
};

/** The tile past a tunnel mouth, where its track runs into the dark. */
function hatches(net: RailNet): (TilePoint & { way: 's' | 'e' | 'n' | 'w' })[] {
  return net.tracks.flatMap((t) => {
    if (t.tunnel) return [];
    const ends: [string, TilePoint | undefined, TilePoint | undefined][] = [
      [t.a, t.tiles[0], t.tiles[1]],
      [t.b, t.tiles[t.tiles.length - 1], t.tiles[t.tiles.length - 2]],
    ];
    return ends.flatMap(([id, p, q]) => {
      if (net.nodes[id]?.kind !== 'tunnel' || !p || !q) return [];
      const dx = p.x - q.x;
      const dy = p.y - q.y;
      return [
        {
          x: p.x + dx,
          y: p.y + dy,
          way: dy > 0 ? 's' : dy < 0 ? 'n' : dx > 0 ? 'e' : 'w',
        } as const,
      ];
    });
  });
}

const open = (g: Grid, t: TilePoint): boolean => {
  const i = g.at(t.x, t.y);
  return (
    g.inside(t.x, t.y) &&
    g.ground[i] !== 0 &&
    collisionOfCell({ ground: g.ground[i] as number, object: g.object[i] as number }) === 0
  );
};

/** Lays a region's track, its buffers and its tunnel mouths (POW-M8-07 part D). */
export function layRailTiles(spec: RegionSpec, g: Grid): void {
  if (!spec.rails) return;
  const net = layRails(spec.rails);
  for (const t of railTiles(net).values()) {
    if (!g.inside(t.x, t.y)) continue;
    const i = g.at(t.x, t.y);
    g.detail[i] = tilesetId(`tile.rail_${TILE_FOR[t.ways] ?? 'h'}`);
    g.mark(i, Protect.Rail);
  }
  const block = (t: TilePoint, tile: string): void => {
    if (!g.inside(t.x, t.y)) return;
    const i = g.at(t.x, t.y);
    g.clearAbove(t.x, t.y);
    g.object[i] = tilesetId(tile);
    g.mark(i, Protect.Rail | Protect.Stamp);
  };
  for (const t of bufferTiles(net)) block(t, 'tile.buffer_stop');
  // Underground the mouth is an arch in the wall, which the shaft's own stamp has.
  for (const h of hatches(net))
    if (h.way === 's' || h.way === 'e') block(h, `tile.rail_incline_${h.way}`);
  // The ground a rider steps onto, and what stands by the track, is kept clear of the scatter.
  for (const n of spec.rails.nodes)
    for (const t of [n.board, n.cart, n.stand, n.lever]) {
      if (!t || !g.inside(t.x, t.y) || g.has(g.at(t.x, t.y), Protect.Stamp)) continue;
      g.clearAbove(t.x, t.y);
      g.mark(g.at(t.x, t.y), Protect.Rail);
    }
}

/** Everything wrong with a region's rails, none when they are sound. Runs on the filled grid. */
export function validateRails(spec: RegionSpec, g: Grid): string[] {
  if (!spec.rails) return [];
  const net = layRails(spec.rails);
  const errors: string[] = [];
  const at = (m: string): number => errors.push(`${spec.id} rails: ${m}`);
  const rails = railTiles(net);
  // Riders and rail chargers (the Switchyard, POW-M8-08 part B1) are made on the track on purpose.
  const onRails = (kind: string): boolean => {
    const sp = SPAWNERS[kind];
    return sp !== undefined && (sp.rides === true || CREATURES[sp.creature]?.railCharger === true);
  };
  const standing = new Map(
    g.objects.filter((o) => !onRails(o.kind)).map((o) => [`${o.x},${o.y}`, o.kind]),
  );
  for (const t of rails.values()) {
    const what = standing.get(`${t.x},${t.y}`);
    if (!open(g, t)) at(`the track at ${t.x}, ${t.y} is not on open ground`);
    if (what) at(`${what} stands on the track at ${t.x}, ${t.y}`);
    if (!TILE_FOR[t.ways]) at(`no track joins as it does at ${t.x}, ${t.y}`);
  }
  for (const n of Object.values(net.nodes)) {
    const tracks = (net.at[n.id] ?? []).map((i) => net.tracks[i]);
    const ends = n.kind === 'station' || n.kind === 'stop' || n.kind === 'buffer';
    if (tracks.length === 0) at(`${n.id} is on no line`);
    if (tracks.length === 1 && !ends) at(`the line ends at ${n.id}, which is a ${n.kind}`);
    if (tracks.length > 2 && n.kind !== 'junction') at(`${n.id} joins ${tracks.length} lines`);
    if (n.kind === 'bend' && tracks.length !== 2) at(`bend ${n.id} does not join two lengths`);
    if (n.kind === 'station' && !n.board) at(`station ${n.id} has no board`);
    if ((n.kind === 'station' || n.kind === 'stop') && (!n.cart || !n.stand))
      at(`${n.id} has no waiting cart or nowhere to step off`);
    if (n.kind === 'tunnel' && tracks.filter((t) => t?.tunnel).length !== 1)
      at(`${n.id} is no tunnel's mouth`);
    if (n.kind === 'junction') {
      const next = tracks.map((t) => (t?.a === n.id ? t.b : t?.a)).sort();
      if (!n.lever) at(`junction ${n.id} has no lever`);
      if (JSON.stringify(next) !== JSON.stringify([...(n.arms ?? [])].sort()))
        at(`junction ${n.id} does not join the ways it names`);
    }
    for (const [what, t] of [
      ['board', n.board],
      ['cart', n.cart],
      ['stand', n.stand],
      ['lever', n.lever],
    ] as const) {
      if (!t) continue;
      if (rails.has(`${t.x},${t.y}`)) at(`the ${what} of ${n.id} is on the track`);
      if (!open(g, t)) at(`the ${what} of ${n.id} at ${t.x}, ${t.y} is not on open ground`);
      if (what === 'stand' && standing.has(`${t.x},${t.y}`))
        at(`${standing.get(`${t.x},${t.y}`)} is where ${n.id} sets a rider down`);
    }
  }
  const stations = Object.values(net.nodes).filter((n) => n.kind === 'station');
  for (const a of stations)
    for (const b of stations)
      if (a !== b && !railRoute(net, a.id, b.id)) at(`${a.id} does not reach ${b.id}`);
  const near = B.spawnClear;
  for (const o of g.objects) {
    if (!SPAWNERS[o.kind] || onRails(o.kind)) continue;
    for (let dy = -near; dy <= near; dy++)
      for (let dx = -near; dx <= near; dx++)
        if (rails.has(`${o.x + dx},${o.y + dy}`)) {
          at(`${o.kind} at ${o.x}, ${o.y} is within ${near} tiles of the track`);
          dx = dy = near;
        }
  }
  return errors;
}

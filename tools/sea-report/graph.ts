/**
 * Sea graph for Saltreach (POW-M8-05 part C): the baked water tiles a boat can sail, from the bake
 * itself. Shared by the reachability test and the sailing-time report.
 */
import { SALTREACH } from '../../src/content/world/regions/saltreach/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { CHUNK_TILES, decodeChunk, Solid, type Chunk } from '../../src/sim/world/chunk';
import { Terrain } from '../../src/content/world/tileset';
import { bakeRegion } from '../bake-world/bake';
import { HAZARDS, SEA_CHUNKS, seaZoneOfChunk, type SeaZone } from '../../src/content/sea';
import { BOATS_BALANCE, type BoatTierId as BoatTier } from '../../src/content/balance/boats';
import { DOCKS, type Dock } from '../../src/content/boats';

export const REGION = 'saltreach';
const files = bakeRegion(SALTREACH, STAMPS);
const chunks = new Map<string, Chunk>();
for (const [name, v] of files) {
  const m = /^saltreach\/chunk-(\d+)-(\d+)\.bin$/.exec(name);
  if (m) chunks.set(`${m[1]},${m[2]}`, decodeChunk(v as Uint8Array));
}
export const W = SALTREACH.chunks.w * CHUNK_TILES;
export const H = (SALTREACH.surfaceRows ?? SALTREACH.chunks.h) * CHUNK_TILES;
void SEA_CHUNKS;

const at = (x: number, y: number): { solid: number; ground: number } | null => {
  if (x < 0 || y < 0 || x >= W || y >= H) return null;
  const c = chunks.get(`${Math.floor(x / CHUNK_TILES)},${Math.floor(y / CHUNK_TILES)}`);
  if (!c) return null;
  const i = (y % CHUNK_TILES) * CHUNK_TILES + (x % CHUNK_TILES);
  return { solid: c.collision[i] as number, ground: c.ground[i] as number };
};

export const isWater = (x: number, y: number): boolean => {
  const t = at(x, y);
  return !!t && (t.solid === Solid.Water || t.ground === Terrain.Shallows);
};

const RANK: Record<SeaZone, number> = { coastal: 0, open: 1 };
const RANGE_RANK: Record<string, number> = { coastal: 0, open: 1, storm: 1 };

/** Can a boat of this tier sail onto this tile (hazards are blocking at their worst tide). */
export function sailable(x: number, y: number, tier: BoatTier): boolean {
  if (!isWater(x, y)) return false;
  if ((HAZARDS[REGION] ?? []).some((h) => h.x === x && h.y === y)) return false;
  const t = at(x, y);
  const shallow = t?.ground === Terrain.Shallows;
  const zone: SeaZone = shallow
    ? 'coastal'
    : (seaZoneOfChunk(REGION, Math.floor(x / CHUNK_TILES), Math.floor(y / CHUNK_TILES)) ??
      'coastal');
  return RANK[zone] <= (RANGE_RANK[BOATS_BALANCE[tier].range] ?? 0);
}

/** Water tiles beside a land position (where a boat lies for that dock). */
function berths(d: Dock, tier: BoatTier): number[] {
  const out: number[] = [];
  const R = 20;
  for (let dy = -R; dy <= R; dy++)
    for (let dx = -R; dx <= R; dx++)
      if (sailable(d.x + dx, d.y + dy, tier)) out.push((d.y + dy) * W + d.x + dx);
  return out;
}

/** Shortest sailing path in tiles from every berth tile of one dock to the nearest of another. */
export function sailTiles(a: Dock, b: Dock, tier: BoatTier): number | null {
  const goal = new Set(berths(b, tier));
  const start = berths(a, tier).filter((i) => {
    const x = i % W,
      y = (i - x) / W;
    return Math.abs(x - a.x) + Math.abs(y - a.y) <= 20;
  });
  if (!start.length || !goal.size) return null;
  // Start from the berth nearest the dock.
  start.sort((p, q) => dist(p, a) - dist(q, a));
  const seen = new Map<number, number>([[start[0] as number, 0]]);
  const queue = [start[0] as number];
  for (let h = 0; h < queue.length; h++) {
    const i = queue[h] as number;
    const d = seen.get(i) as number;
    if (goal.has(i)) return d;
    const x = i % W,
      y = (i - x) / W;
    for (const [nx, ny] of [
      [x + 1, y],
      [x - 1, y],
      [x, y + 1],
      [x, y - 1],
    ] as const) {
      const j = ny * W + nx;
      if (!seen.has(j) && sailable(nx, ny, tier)) {
        seen.set(j, d + 1);
        queue.push(j);
      }
    }
  }
  return null;
}
const dist = (i: number, d: Dock): number =>
  Math.abs((i % W) - d.x) + Math.abs(Math.floor(i / W) - d.y);

export { DOCKS };

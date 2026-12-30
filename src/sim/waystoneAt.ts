import { MAP_STRINGS } from '../content/strings/map';
import { UNWRITTEN } from '../content/world/unwritten/region';
import { stoneAtTile, WAYSTONES } from '../content/world/waystones';
import { nearestOutpost, outpostById, outpostIn } from './world/far/outposts';

/**
 * Where a Waystone is, and which one stands on a tile (POW-M11-06). The lands of the Continent list theirs;
 * the Unwritten's are too many to list, so an id there is worked out into its place. Trips, the map and the
 * save's checks all ask here.
 */
export interface StonePlace {
  id: string;
  x: number;
  y: number;
}

export const stoneIn = (region: string, id: string): StonePlace | null =>
  region === UNWRITTEN ? outpostById(id) : (WAYSTONES[region]?.find((w) => w.id === id) ?? null);

export function stoneOn(region: string, tx: number, ty: number): StonePlace | null {
  if (region !== UNWRITTEN) return stoneAtTile(region, tx, ty);
  const o = outpostIn(Math.floor(tx / 32), Math.floor(ty / 32));
  return o && o.x === tx && o.y === ty ? o : null;
}

/** The stone nearest to a tile, one the player builds aside. */
export function stoneNear(region: string, x: number, y: number): StonePlace | null {
  if (region === UNWRITTEN) return nearestOutpost(Math.floor(x), Math.floor(y));
  let best: StonePlace | null = null;
  let d = Infinity;
  for (const w of WAYSTONES[region] ?? []) {
    const to = w.built ? Infinity : (x - w.x) ** 2 + (y - w.y) ** 2;
    if (to < d) [best, d] = [w, to];
  }
  return best;
}

/** What a stone is called, or null for one with no name. */
export const stoneName = (region: string, id: string): string | null =>
  region === UNWRITTEN
    ? (outpostById(id)?.name ?? null)
    : ((MAP_STRINGS.waystones as Readonly<Record<string, string>>)[id] ?? null);

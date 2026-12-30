import {
  scatterIds,
  type FillBiome,
  type ScatterEntry,
  type ScatterTable,
} from '../../../content/world/fill';
import { Terrain, tilesetId } from '../../../content/world/tileset';
import { pickWeighted, roll } from './roll';

/** What grows and lies on a tile nothing else claimed, for the bake and for land made as you walk (POW-M11-02). */

const SALT = { detail: 11, detailPick: 12, object: 21, objectPick: 22, canopy: 31 } as const;

/** Tileset ids by entry: a scatter table is asked for thousands of tiles in a chunk. */
const ids = new WeakMap<ScatterEntry, ReturnType<typeof scatterIds>>();
function idsOf(e: ScatterEntry): ReturnType<typeof scatterIds> {
  let v = ids.get(e);
  if (!v) ids.set(e, (v = scatterIds(e)));
  return v;
}

/**
 * The table for a tile's ground. A biome's wading water has a table of its own, and so has other ground
 * its pools lay over it, if it asks for one: without it, such a pool grows nothing.
 */
function tableFor(biome: FillBiome, ground: number): ScatterTable | undefined {
  if (ground === biome.ground) return biome;
  if (ground === Terrain.Wade) return biome.wet;
  return biome.pools?.some((p) => p.ground === ground) ? biome.dry : undefined;
}

export interface Scattered {
  object: number;
  overhead: number;
  detail: number;
}
const NOTHING: Scattered = { object: 0, overhead: 0, detail: 0 };

/** The tree, bush, rock or flower of a tile. `bare` tiles, which hold a detail already, grow no flower. */
export function scatterAt(
  seed: number,
  x: number,
  y: number,
  biome: FillBiome,
  ground: number,
  bare = false,
): Scattered {
  const table = tableFor(biome, ground);
  if (!table) return NOTHING;
  if (roll(seed, x, y, SALT.object) < table.objectRate)
    return idsOf(pickWeighted(table.objects, roll(seed, x, y, SALT.objectPick)));
  if (!bare && roll(seed, x, y, SALT.detail) < table.detailRate)
    return idsOf(pickWeighted(table.details, roll(seed, x, y, SALT.detailPick)));
  return NOTHING;
}

/** The canopy tile over an open tile of a wood, picked from the biome's list. */
export const canopyAt = (seed: number, x: number, y: number, list: readonly string[]): number =>
  tilesetId(list[Math.floor(roll(seed, x, y, SALT.canopy) * list.length)] as string);

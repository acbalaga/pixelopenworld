import type { FillBiome } from '../../../content/world/fill';
import { roll } from './roll';

/**
 * What lies on one tile of ground where nobody has built (POW-M11-02): the water and the cliffs. The bake
 * lays the Continent with it, and the Unwritten is made with it as you walk.
 */

const POOL = { salt: 41, fine: 42, scale: 11 } as const;

/** One octave of smooth noise, 0 to 1: rolls on a lattice `s` tiles apart, eased between. */
export function octave(seed: number, x: number, y: number, s: number, salt: number): number {
  const ix = Math.floor(x / s);
  const iy = Math.floor(y / s);
  const ease = (t: number): number => t * t * (3 - 2 * t);
  const fx = ease(x / s - ix);
  const fy = ease(y / s - iy);
  const at = (dx: number, dy: number): number => roll(seed, ix + dx, iy + dy, salt);
  const top = at(0, 0) * (1 - fx) + at(1, 0) * fx;
  const low = at(0, 1) * (1 - fx) + at(1, 1) * fx;
  return top * (1 - fy) + low * fy;
}

/** The field a biome's pools are cut from, 0 to 1: broad pools with a ragged edge. */
function poolField(seed: number, x: number, y: number): number {
  return (
    octave(seed, x, y, POOL.scale, POOL.salt) * 0.8 +
    octave(seed, x, y, POOL.scale / 3, POOL.fine) * 0.2
  );
}

/** The biome's ground at a tile: its own, or the pool the field puts there. */
export function wetGround(seed: number, x: number, y: number, biome: FillBiome): number {
  if (!biome.pools) return biome.ground;
  const v = poolField(seed, x, y);
  let ground = biome.ground;
  for (const p of biome.pools) if (v >= p.above) ground = p.ground;
  return ground;
}

/**
 * The part of a cliff a tile is, from its height and its neighbors': a face where the lower tile is to
 * the south, a top piece for any other side, and nothing where no neighbor is lower.
 */
export function cliffPart(
  e: number,
  north: number,
  east: number,
  south: number,
  west: number,
): 'face' | 'top' | null {
  if (south < e) return 'face';
  return east < e || west < e || north < e ? 'top' : null;
}

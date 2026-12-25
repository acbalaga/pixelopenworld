import { CHUNKS } from './regions/frostspine/zones';
import { CHUNKS as DESERT_CHUNKS } from './regions/glass_desert/zones';

/** How high the ground is, for the cold: the lower slopes, the middle ground, the heights. */
export type ColdStep = 'a' | 'b' | 'c';

/**
 * The step of each sketch letter of Frostspine (regions/06 section 3). The road, the settlements and
 * the arrivals take the lower slopes' step; the summit and the White are the coldest.
 */
const STEP_OF: Readonly<Record<string, ColdStep>> = {
  t: 'b',
  T: 'b',
  v: 'b',
  V: 'b',
  s: 'b',
  g: 'c',
  G: 'c',
  c: 'c',
  C: 'c',
  w: 'c',
  B: 'c',
  i: 'c',
  I: 'c',
};

/** The cold step of a tile, or null where there is no cold: any other region, and under the ground. */
export function coldStepAt(region: string | undefined, tx: number, ty: number): ColdStep | null {
  if (region !== 'frostspine') return null;
  const letter = CHUNKS[Math.floor(ty / 32)]?.[Math.floor(tx / 32)];
  return letter === undefined ? null : (STEP_OF[letter] ?? 'a');
}

/** The Glass Desert's ground (POW-M9-06): salt and red rock are hotter than sand, and glass is worst. */
const HEAT_OF: Readonly<Record<string, ColdStep>> = {
  s: 'b',
  S: 'b',
  k: 'b',
  K: 'b',
  b: 'b',
  B: 'b',
  g: 'c',
  G: 'c',
};

/** The heat step of a tile of the Glass Desert's land, or null anywhere else. */
export function heatStepAt(region: string | undefined, tx: number, ty: number): ColdStep | null {
  if (region !== 'glass_desert') return null;
  const letter = DESERT_CHUNKS[Math.floor(ty / 32)]?.[Math.floor(tx / 32)];
  return letter === undefined ? null : (HEAT_OF[letter] ?? 'a');
}

/** How far each kind of warm thing reaches, tiles. A fixture's own `warm` wins over its type's. */
export const WARM_TYPES: Readonly<Record<string, number>> = {
  rest: 4,
  waystone: 4,
};

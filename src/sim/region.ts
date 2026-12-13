import type { SimState } from './state';

/**
 * The region being played (POW-M8-00). There is no default: a state with no region is a mistake
 * in whoever made it, so it fails loudly here instead of quietly reading another region's data.
 */
export function currentRegion(state: Pick<SimState, 'region'>): string {
  const r = state.region;
  if (r === undefined)
    throw new Error('sim: the state has no region (set it when the state is made)');
  return r;
}

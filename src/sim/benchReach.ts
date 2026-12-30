import { CRAFTING as C } from '../content/balance/crafting';
import { STATIONS } from '../content/items/stations';
import type { RecipeDef } from '../content/items/types';
import { INDEX_REGIONS, UNCOUNTED_REGIONS } from '../content/regionIndex';

/**
 * What a station can make (POW-M9-23, owner decision of 2026-12-26). Every station of a land works up
 * to `CRAFTING.reach` tiers above that land, whether it stands in a town, a camp or the player's own
 * house, so the best gear is made in the lands it belongs to.
 */
export const reachOf = (region: string): number =>
  C.reachAll.includes(region)
    ? Infinity
    : (INDEX_REGIONS.find((r) => r.id === region)?.tier ?? 1) + C.reach;

/** True if a recipe is past what the stations of `region` can make. */
export const pastBench = (region: string, recipe: Pick<RecipeDef, 'tier'>): boolean =>
  recipe.tier > reachOf(region);

/** The lands with towns or a camp to work in, lowest tier first. The Undercroft has none. */
const LANDS = INDEX_REGIONS.filter((r) => !UNCOUNTED_REGIONS.has(r.id) && r.id !== 'undercroft');

/** The first land where a recipe can be made, by id. */
export function landFor(recipe: Pick<RecipeDef, 'tier' | 'station'>): string {
  const lands = STATIONS[recipe.station]?.lands;
  return (
    LANDS.find((r) => (!lands || lands.includes(r.id)) && !pastBench(r.id, recipe))?.id ?? 'crown'
  );
}

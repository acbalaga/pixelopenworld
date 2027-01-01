import { STATIONS, type StationDef } from '../content/items/stations';
import { RECIPES, expand } from '../content/items/recipes';
import type { RecipeDef } from '../content/items/types';
import { pastBench } from './benchReach';
import type { EntityId } from './kernel/entities';
import { knowsRecipe } from './recipesKnown';
import { currentRegion } from './region';
import type { SimState } from './state';

/**
 * Finding a recipe by trying (POW-M12-15, owner decision of 2027-01-01): "no need to buy a recipe as
 * long as it can be experimented and it is in the workstation tier that can make it". The right things
 * at the right station make the thing, and the recipe is known from then on. A mix that makes nothing
 * costs nothing, and says how near it came. Which recipes there are is read from the table, so a new
 * one is found the same way.
 */

/** Every recipe a station of this land can make that the avatar has still to learn. */
export const toFind = (state: SimState, who: EntityId, station: string): RecipeDef[] => {
  const serves = STATIONS[station]?.serves ?? [];
  const region = currentRegion(state);
  return Object.values(RECIPES).filter(
    (r) => serves.includes(r.station) && !pastBench(region, r) && !knowsRecipe(state, who, r.id),
  );
};

/**
 * How near a mix that made nothing came to one still to be found.
 * - `more`: all of it belongs, and `n` more things go in.
 * - `less`: one thing too many.
 * - `swap`: one thing is wrong and the rest is right.
 * - `some`: two or more of them belong together.
 * - `none`: nothing to go on.
 */
export type TryHint =
  | { how: 'more'; n: number; recipe: RecipeDef }
  | { how: 'less' | 'swap' | 'some'; recipe: RecipeDef }
  | { how: 'none' };

/** How many units two mixes share, counting each. */
function shared(a: readonly string[], b: readonly string[]): number {
  const left = [...b];
  let n = 0;
  for (const u of a) {
    const i = left.indexOf(u);
    if (i < 0) continue;
    left.splice(i, 1);
    n++;
  }
  return n;
}

export function tryHint(
  state: SimState,
  who: EntityId,
  station: string,
  units: readonly string[],
): TryHint {
  let best: { recipe: RecipeDef; over: number; short: number } | null = null;
  for (const recipe of toFind(state, who, station)) {
    const want = expand(recipe.ingredients);
    const same = shared(units, want);
    if (same === 0) continue;
    const over = units.length - same;
    const short = want.length - same;
    // The nearest one, and among equals the easiest: what a beginner can make comes first.
    const far = over + short;
    const was = best ? best.over + best.short : Infinity;
    if (far < was || (far === was && recipe.tier < best!.recipe.tier))
      best = { recipe, over, short };
  }
  if (!best) return { how: 'none' };
  const { recipe, over, short } = best;
  if (over === 0) return { how: 'more', n: short, recipe };
  if (over === 1 && short === 0) return { how: 'less', recipe };
  if (over === 1 && short === 1 && units.length > 1) return { how: 'swap', recipe };
  return units.length - over >= 2 ? { how: 'some', recipe } : { how: 'none' };
}

/** One mix, whatever the order its things went in. */
export const mixKey = (station: Pick<StationDef, 'kind'>, units: readonly string[]): string =>
  `${station.kind}|${[...units].sort().join(',')}`;

import { CRAFTING as C } from '../../content/balance/crafting';
import { ITEMS } from '../../content/items';
import { AFFIXES } from '../../content/items/affixes';
import { RECIPES, expand, recipeFor } from '../../content/items/recipes';
import { STATIONS } from '../../content/items/stations';
import type { RecipeDef } from '../../content/items/types';
import { UI_STRINGS as S } from '../../content/strings/ui';
import { craftOdds, craftable, enchantRoom, stepOf } from '../../sim/crafting';
import { countItem } from '../../sim/items';
import type { SimState } from '../../sim/state';
import { itemName, recipeName } from './recipeModel';

/**
 * What a crafting station's sheet shows (POW-M9-12). Pure: it reads the sim and returns rows, the
 * odds and the counts. The sheet sends the same `craft` command for a known recipe and a try.
 */
export type RecipeKind =
  | 'weapon'
  | 'armor'
  | 'accessory'
  | 'tool'
  | 'material'
  | 'food'
  | 'potion'
  | 'furniture'
  | 'enchant'
  | 'other';
/** The order the kinds are offered in. */
export const RECIPE_KINDS: readonly RecipeKind[] = [
  'weapon',
  'armor',
  'accessory',
  'tool',
  'material',
  'food',
  'potion',
  'furniture',
  'enchant',
  'other',
];
export type RecipeShow = 'all' | 'ready' | RecipeKind;
export type RecipeSort = 'ready' | 'tier' | 'name';

export interface RecipeNeed {
  item: string;
  qty: number;
  held: number;
}
export interface RecipeRow {
  recipe: RecipeDef;
  /** One piece's ingredient units, as the command wants them. */
  units: string[];
  name: string;
  kind: RecipeKind;
  needs: RecipeNeed[];
  /** How many can be made now, up to the most one run holds. 0 is short of something. */
  can: number;
}

/** What sort of thing a recipe makes. */
export function kindOf(r: RecipeDef): RecipeKind {
  if (r.enchant) return 'enchant';
  const def = ITEMS[r.result];
  if (!def) return 'other';
  if (def.id.startsWith('item.furn_')) return 'furniture';
  if (def.equip?.slot === 'accessory') return 'accessory';
  if (def.category === 'weapon' || def.category === 'armor' || def.category === 'tool')
    return def.category;
  if (def.food) return 'food';
  if (def.category === 'consumable') return 'potion';
  return def.category === 'material' ? 'material' : 'other';
}

/** The recipes the player knows here. */
export function recipeRows(
  state: SimState,
  who: number,
  station: string,
  o: { show?: RecipeShow; sort?: RecipeSort } = {},
): RecipeRow[] {
  const inv = state.entities.comps.inventory[who];
  if (!inv) return [];
  const known = new Set(inv.recipes);
  const rows = Object.values(RECIPES)
    .filter((r) => r.station === station && known.has(r.id))
    .map((recipe): RecipeRow => {
      const units = expand(recipe.ingredients);
      return {
        recipe,
        units,
        name: recipeName(recipe),
        kind: kindOf(recipe),
        needs: recipe.ingredients.map((i) => ({ ...i, held: countItem(inv, i.item) })),
        can: craftable(inv, units),
      };
    });
  const show = o.show ?? 'all';
  const name = (a: RecipeRow, b: RecipeRow): number => a.name.localeCompare(b.name);
  const tier = (a: RecipeRow, b: RecipeRow): number => b.recipe.tier - a.recipe.tier || name(a, b);
  const by: Record<RecipeSort, (a: RecipeRow, b: RecipeRow) => number> = {
    ready: (a, b) => Number(b.can > 0) - Number(a.can > 0) || tier(a, b),
    tier,
    name,
  };
  return rows
    .filter((r) => show === 'all' || (show === 'ready' ? r.can > 0 : r.kind === show))
    .sort(by[o.sort ?? 'ready']);
}

/** What is missing for one piece, in words. Empty when nothing is. */
export const missingLine = (needs: readonly RecipeNeed[]): string =>
  needs
    .filter((n) => n.held < n.qty)
    .map((n) => `${n.qty - n.held} ${itemName(n.item)}`)
    .join(', ');

/** The known recipe a try would be, or null when the player has yet to find out. */
export function knownTry(
  state: SimState,
  who: number,
  station: string,
  units: readonly string[],
): RecipeDef | null {
  const inv = state.entities.comps.inventory[who];
  const r = units.length > 0 ? recipeFor(station, units) : undefined;
  return r && inv?.recipes.includes(r.id) ? r : null;
}

/** The pieces in the bag an enchant would go on: the right slot, and an affix slot free. */
export function enchantPieces(state: SimState, who: number, r: RecipeDef): string[] {
  const inv = state.entities.comps.inventory[who];
  const affix = r.enchant ? AFFIXES[r.enchant] : undefined;
  if (!inv || !affix) return [];
  const room = enchantRoom(state, who);
  const out = new Set<string>();
  for (const s of inv.slots) {
    const def = s ? ITEMS[s.item] : undefined;
    if (!s || !def?.affixSlots || !def.equip || !affix.slots.includes(def.equip.slot)) continue;
    if ((s.affixes?.length ?? 0) < Math.min(def.affixSlots, room)) out.add(s.item);
  }
  return [...out];
}

/** The chance of each quality with a flawless hand, or null for a thing that has none. */
export function bestOdds(
  state: SimState,
  who: number,
  r: RecipeDef,
  units: readonly string[],
): readonly number[] | null {
  return stepOf(r) === null ? null : craftOdds(state, who, r, units, C.step.grade);
}

/** Percents that add up to 100, one for each quality. */
export function percents(odds: readonly number[]): number[] {
  const out = odds.map((x) => Math.floor(x * 100));
  const order = odds
    .map((x, i) => ({ i, rest: x * 100 - Math.floor(x * 100) }))
    .sort((a, b) => b.rest - a.rest);
  let left = 100 - out.reduce((n, x) => n + x, 0);
  for (const { i } of order) if (left-- > 0) (out[i] as number)++;
  return out;
}

/** How a step went, in a few words. */
export function handWords(grade: number): string {
  const g = C.step.grade;
  const H = S.craft.hands;
  return grade >= g * 0.9 ? H.perfect : grade >= g * 0.6 ? H.steady : grade > 0 ? H.shaky : H.none;
}

/** "4 Common, 5 Fine +": a run told by quality, best first. One quality alone is only named. */
export function madeLine(made: readonly number[]): string {
  const parts = made
    .map((n, q) => ({ n, q }))
    .filter((x) => x.n > 0)
    .reverse();
  const word = (q: number): string => `${S.quality[q] ?? ''} ${S.qualityGlyph[q] ?? ''}`.trim();
  return parts.length === 1
    ? word((parts[0] as { q: number }).q)
    : parts.map((x) => `${x.n} ${word(x.q)}`).join(', ');
}

/** The skill a station works with. */
export const stationSkill = (station: string): string => `skill.${STATIONS[station]?.craft ?? ''}`;

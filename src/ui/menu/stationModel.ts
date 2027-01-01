import { CRAFTING as C } from '../../content/balance/crafting';
import { ITEMS } from '../../content/items';
import { AFFIXES } from '../../content/items/affixes';
import { RECIPES, expand } from '../../content/items/recipes';
import { STATIONS } from '../../content/items/stations';
import type { RecipeDef } from '../../content/items/types';
import { fill } from '../../content/strings/skills';
import { UI_STRINGS as S } from '../../content/strings/ui';
import { sellerOf } from '../../content/items/recipeSellers';
import { INDEX_REGIONS, indexed } from '../../content/regionIndex';
import { landFor, pastBench } from '../../sim/benchReach';
import { breakYield } from '../../sim/breakdown';
import { craftOdds, craftable, recipeAt, runePlace, stepOf } from '../../sim/crafting';
import { countItem } from '../../sim/items';
import { recipePrice } from '../../sim/recipeShop';
import { knowsRecipe } from '../../sim/recipesKnown';
import { currentRegion } from '../../sim/region';
import type { TryHint } from '../../sim/tryOut';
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
export type RecipeShow = 'all' | 'ready' | 'far' | 'sold' | RecipeKind;
export type RecipeSort = 'ready' | 'tier' | 'name';

export interface RecipeNeed {
  item: string;
  qty: number;
  held: number;
}
/** What a recipe still to be found tells of itself: one of its things, how many go in, and if the bag holds them all. */
export interface RecipeFind {
  first: string;
  n: number;
  all: boolean;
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
  /** Not learned yet: who has it, where, and for how much, in words. What goes into it stays hidden. */
  sold: { who: string; why: string } | null;
  /** Not learned yet and made here, so it can be found by trying: what is told of it (POW-M12-15). */
  find: RecipeFind | null;
  /** Not made at this station: the first land it can be made in, and why not here, in words. */
  far: { land: string; why: string } | null;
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

/** Who to buy a recipe from, or null when it is known (POW-M9-23). */
export function soldOf(state: SimState, who: number, r: RecipeDef): RecipeRow['sold'] {
  if (knowsRecipe(state, who, r.id)) return null;
  const by = indexed('npc', sellerOf(r) ?? '');
  if (!by) return { who: '', why: S.craft.taught };
  const land = INDEX_REGIONS.find((x) => x.id === by.region)?.name ?? by.region;
  const n = String(recipePrice(r));
  return { who: `${by.name}, ${land}`, why: fill(S.craft.sold, { name: by.name, land, n }) };
}

/** Why a station does not make a recipe, and where to take it instead, or null when it does (POW-M9-23). */
export function farOf(state: SimState, station: string, r: RecipeDef): RecipeRow['far'] {
  const served = STATIONS[station]?.serves.includes(r.station) ?? false;
  if (served && !pastBench(currentRegion(state), r)) return null;
  const id = landFor(r);
  const land = INDEX_REGIONS.find((x) => x.id === id)?.name ?? id;
  return {
    land,
    why: served
      ? fill(S.craft.past, { land })
      : fill(S.craft.elsewhere, { station: S.craft.title[r.station] ?? r.station, land }),
  };
}

/** A recipe of this station, or of a forge there is only one or two of, which nothing else would tell of. */
const listed = (station: string, r: RecipeDef): boolean => {
  const def = STATIONS[station];
  const own = STATIONS[r.station];
  return !!def && (def.serves.includes(r.station) || (own?.craft === def.craft && !!own.lands));
};

/**
 * Every recipe of the station's craft (POW-M9-23, owner decisions of 2026-12-26). What is known and made
 * here comes first, then what can be found here by trying (POW-M12-15), then what other lands make.
 */
export function recipeRows(
  state: SimState,
  who: number,
  station: string,
  o: { show?: RecipeShow; sort?: RecipeSort } = {},
): RecipeRow[] {
  const inv = state.entities.comps.inventory[who];
  if (!inv) return [];
  const rows = Object.values(RECIPES)
    .filter((r) => listed(station, r))
    .map((recipe): RecipeRow => {
      const units = expand(recipe.ingredients);
      const far = farOf(state, station, recipe);
      const sold = soldOf(state, who, recipe);
      const first = recipe.ingredients[0]?.item;
      return {
        recipe,
        units,
        name: recipeName(recipe),
        kind: kindOf(recipe),
        needs: recipe.ingredients.map((i) => ({ ...i, held: countItem(inv, i.item) })),
        can: far || sold ? 0 : craftable(inv, units),
        far,
        sold,
        find:
          sold && !far && first ? { first, n: units.length, all: craftable(inv, units) > 0 } : null,
      };
    });
  const show = o.show ?? 'all';
  const name = (a: RecipeRow, b: RecipeRow): number => a.name.localeCompare(b.name);
  const tier = (a: RecipeRow, b: RecipeRow): number => b.recipe.tier - a.recipe.tier || name(a, b);
  /** The share of the ingredients in the bag: what is nearly there comes before what is not begun. */
  const share = (r: RecipeRow): number =>
    r.needs.reduce((n, i) => n + Math.min(i.held, i.qty), 0) / Math.max(1, r.units.length);
  const by: Record<RecipeSort, (a: RecipeRow, b: RecipeRow) => number> = {
    ready: (a, b) =>
      Number(b.can > 0) - Number(a.can > 0) ||
      (a.can > 0 ? tier(a, b) : share(b) - share(a) || a.recipe.tier - b.recipe.tier || name(a, b)),
    tier,
    name,
  };
  const order = by[o.sort ?? 'ready'];
  const place = (r: RecipeRow): number => (r.far ? (r.sold ? 3 : 2) : r.find ? 1 : 0);
  return rows
    .filter((r) =>
      show === 'all'
        ? true
        : show === 'ready'
          ? r.can > 0
          : show === 'far'
            ? r.far !== null
            : show === 'sold'
              ? r.find !== null
              : r.kind === show,
    )
    .sort(
      (a, b) =>
        place(a) - place(b) ||
        // What the bag already holds first, among those to find. Then the nearest land.
        Number(b.find?.all ?? false) - Number(a.find?.all ?? false) ||
        (place(a) > 0 ? a.recipe.tier - b.recipe.tier || name(a, b) : order(a, b)),
    );
}

/** What is missing for one piece, in words. Empty when nothing is. */
export const missingLine = (needs: readonly RecipeNeed[]): string =>
  needs
    .filter((n) => n.held < n.qty)
    .map((n) => `${n.qty - n.held} ${itemName(n.item)}`)
    .join(', ');

/** How near a try came, in words: what sort of thing it nearly was, and never which (POW-M12-15). */
export function hintWords(h: TryHint): string {
  const H = S.craft.hints;
  if (h.how === 'none') return H.none;
  const kind = S.craft.kinds[kindOf(h.recipe)];
  return h.how === 'more' && h.n > 1
    ? fill(H.moreN, { kind, n: String(h.n) })
    : fill(H[h.how], { kind });
}

/** The recipe a try would be, or null when the things in the tray make nothing. */
export function tryOf(station: string, units: readonly string[]): RecipeDef | null {
  const def = STATIONS[station];
  return (def && units.length > 0 ? recipeAt(def, units) : undefined) ?? null;
}

/** The pieces in the bag that take a rune: room for it, or one of its line that it betters. */
export function enchantPieces(state: SimState, who: number, r: RecipeDef): string[] {
  const inv = state.entities.comps.inventory[who];
  const affix = r.enchant ? AFFIXES[r.enchant] : undefined;
  if (!inv || !affix) return [];
  const out = new Set<string>();
  for (const s of inv.slots) if (s && runePlace(state, who, s, affix) !== null) out.add(s.item);
  return [...out];
}

/** The gear in the bag that can be broken down, with what each gives, or the land that can do it. */
export function breakRows(
  state: SimState,
  who: number,
): { slot: number; item: string; got: { item: string; qty: number }[]; far: string | null }[] {
  const region = currentRegion(state);
  return (state.entities.comps.inventory[who]?.slots ?? []).flatMap((s, slot) => {
    const got = s && breakYield(s);
    if (!got) return [];
    const def = ITEMS[s.item]!;
    const id = pastBench(region, def) ? landFor({ station: BENCH, tier: def.tier }) : null;
    const land = INDEX_REGIONS.find((x) => x.id === id)?.name ?? id;
    return [{ slot, item: s.item, got, far: land && fill(S.craft.breakFar, { land }) }];
  });
}
const BENCH = 'fixture.tinker_bench';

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

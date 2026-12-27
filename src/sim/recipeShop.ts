import { SHOP_BALANCE } from '../content/balance/shop';
import { ITEMS } from '../content/items';
import { RECIPES } from '../content/items/recipes';
import { sellerOf } from '../content/items/recipeSellers';
import type { RecipeDef } from '../content/items/types';
import { learnRecipe } from './items';
import { getComp, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { spendCoin } from './ledger';
import type { SimState } from './state';
import { knowsRecipe } from './recipesKnown';
import { near } from './trade';

/**
 * Recipes bought from the people whose craft it is (POW-M9-23). Nothing is saved for it: what is
 * known is the avatar's recipes, and the coin is the ledger's `recipe`.
 */
const SOLD: ReadonlyMap<string, readonly RecipeDef[]> = (() => {
  const out = new Map<string, RecipeDef[]>();
  for (const r of Object.values(RECIPES)) {
    const npc = sellerOf(r);
    if (npc) out.set(npc, [...(out.get(npc) ?? []), r]);
  }
  return out;
})();

/** Everything a person sells the recipe of, known already or not. Empty for most people. */
export const soldBy = (npc: string): readonly RecipeDef[] => SOLD.get(npc) ?? [];

/** What a recipe costs: gear and runes the full price of their tier, the rest a share of it. */
export function recipePrice(r: RecipeDef): number {
  const p = SHOP_BALANCE.recipePrice;
  const full = p.byTier[Math.max(1, r.tier) - 1]!;
  const def = ITEMS[r.result];
  return r.enchant || def?.equip || def?.tool ? full : Math.round((full * p.plainPct) / 100);
}

/** Buys a recipe from the person in front: the coin leaves the purse, and it is known for good. */
export function buyRecipe(state: SimState, who: EntityId, npc: string, id: string): boolean {
  const r = RECIPES[id];
  if (!r || sellerOf(r) !== npc || knowsRecipe(state, who, id) || !near(state, who, npc))
    return false;
  const price = recipePrice(r);
  if ((getComp(state.entities, who, 'avatar')?.coin ?? 0) < price) return false;
  if (!learnRecipe(state, who, id)) return false;
  spendCoin(state, who, price, 'recipe');
  emit(state.events, { type: 'recipeBought', who, npc, recipe: id, price });
  return true;
}

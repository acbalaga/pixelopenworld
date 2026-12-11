import { CROP_BY_SEED } from '../farming/crops';
import { ITEMS } from '../items';
import { RECIPES } from '../items/recipes';
import type { Compartment } from './pieces';

/**
 * Storage compartments (POW-M7-15, design/05 Housing). `general` is the chest by the square
 * Waystone, the chests at home and the storehouse; it takes anything. The others take only what
 * their filter allows, read from the category, food and recipes already on items. A storage piece
 * names its compartment and slots in `pieces.ts` (`holds`, `slots`).
 */
export type { Compartment };

/** Every compartment, in the order the storage sheet shows them. */
export const COMPARTMENTS: readonly Compartment[] = ['general', 'pantry', 'wardrobe', 'seeds'];

/**
 * The order putting an item away tries them: the first that takes it, then `general`. Seeds come
 * before the pantry, so a seed that is also a cooking ingredient goes to the seed box.
 */
export const PUT_ORDER: readonly Compartment[] = ['seeds', 'pantry', 'wardrobe'];

let cookingInputs: Set<string> | null = null;

/** Every item a cooking recipe takes. */
function cookingIngredients(): Set<string> {
  if (!cookingInputs)
    cookingInputs = new Set(
      Object.values(RECIPES)
        .filter((r) => r.craft === 'cooking')
        .flatMap((r) => r.ingredients.map((i) => i.item)),
    );
  return cookingInputs;
}

/** True when a compartment's filter takes the item. `general` takes anything. */
export function compartmentTakes(c: Compartment, item: string): boolean {
  const def = ITEMS[item];
  if (!def) return c === 'general';
  switch (c) {
    case 'general':
      return true;
    case 'seeds':
      return CROP_BY_SEED[item] !== undefined;
    case 'pantry':
      // Food and drink, and cooking ingredients.
      return def.food !== undefined || def.bag === 'food' || cookingIngredients().has(item);
    case 'wardrobe':
      // Armor and clothing. No cosmetic-only item exists yet; one would be armor with no stats.
      return def.category === 'armor';
  }
}

import { getComp, type EntityId } from './kernel/entities';
import type { SimState } from './state';

/**
 * True if the avatar can make this: known from the start, bought, taught or read (POW-M9-23). One made
 * before counts too: a rune found by trying was never put on the list, only in the ledger.
 */
export const knowsRecipe = (state: SimState, who: EntityId, id: string): boolean =>
  (getComp(state.entities, who, 'inventory')?.recipes.includes(id) ?? false) ||
  (state.ledger.crafts[id] ?? 0) > 0;

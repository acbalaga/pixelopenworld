import { addStack } from './items';
import { getComp, type EntityId } from './kernel/entities';
import type { ItemStack, SimState } from './state';
import { fitStorage, putAway } from './storage';

/**
 * Puts the player's own goods back in their hands: in the bag, then the chest in the towns, then the
 * market's collection box. None are lost, and the ledger is untouched (POW-M11-06B).
 */
export function putBack(state: SimState, who: EntityId, s: ItemStack): void {
  const inv = getComp(state.entities, who, 'inventory');
  const store = getComp(state.entities, who, 'storage');
  let left = inv ? addStack(inv.slots, s) : s.qty;
  if (left > 0 && store) left = putAway(store, fitStorage(state, store), { ...s, qty: left });
  if (left > 0) state.shop.box.push({ ...s, qty: left });
}

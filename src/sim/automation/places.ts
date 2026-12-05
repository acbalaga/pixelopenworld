import { AUTOMATION as A } from '../../content/balance/automation';
import { ITEMS } from '../../content/items';
import type { EntityId } from '../kernel/entities';
import { getComp } from '../kernel/entities';
import { addStack, countItem, removeItem, stackSize } from '../items';
import type { Inventory, ItemStack, SimState } from '../state';

/**
 * The store of a place (POW-M7-02). A claim keeps a crate of its own. The homestead's plots, pens
 * and workshops, and the stall, draw on the storehouse the avatar already owns. A Routine takes its
 * inputs from the store and puts its output in it.
 */

export type Slots = (ItemStack | null)[];

/** The slots of a place's store, or null if there is no such place. */
export function storeOf(state: SimState, who: EntityId, place: string): Slots | null {
  if (place.startsWith('claim:')) {
    const c = state.automation.claims[place.slice(6)];
    if (!c) return null;
    while (c.crate.length < A.claim.crateSlots) c.crate.push(null);
    return c.crate as Slots;
  }
  const store = getComp(state.entities, who, 'storage');
  return store ? store.slots : null;
}

const asInv = (slots: Slots): Inventory => ({ slots }) as Inventory;

/** Units of `item` the store holds. */
export const held = (slots: Slots, item: string): number => countItem(asInv(slots), item);

/** Takes `qty` of `item` out of the store. The caller has checked it is there. */
export const take = (slots: Slots, item: string, qty: number): boolean =>
  removeItem(asInv(slots), item, qty);

/** Units of `item` that would still fit in the store, a stack at a time. */
export function room(slots: Slots, item: string): number {
  const max = stackSize(item);
  if (max === 0) return 0;
  let n = 0;
  for (const s of slots) {
    if (!s) n += max;
    else if (s.item === item && !s.q && !s.mark && !s.affixes?.length)
      n += Math.max(0, max - s.qty);
  }
  return n;
}

/** Puts `qty` of `item` in the store, at quality `q`. Returns how many did not fit. */
export function put(slots: Slots, item: string, qty: number, q = 0): number {
  const stack: ItemStack = { item, qty };
  if (q > 0 && ITEMS[item]?.quality) stack.q = q as 1 | 2 | 3;
  return addStack(slots, stack);
}

import { modAdd, pathMods } from '../mods';
import { AUTOMATION as A } from '../../content/balance/automation';
import { ITEMS } from '../../content/items';
import type { EntityId } from '../kernel/entities';
import { getComp } from '../kernel/entities';
import { addStack, countItem, removeItem, stackSize } from '../items';
import type { Inventory, ItemStack, SimState } from '../state';
import { siteOfPlace } from '../sites';
import { fitStorage, putAway, roomFor } from '../storage';

/**
 * The store of a place (POW-M7-02). A claim keeps a crate of its own. The homestead's plots, pens
 * and workshops, and the stall, draw on the storehouse the avatar already owns; an outpost's on the
 * storehouse built there (POW-M11-06B). A Routine takes its
 * inputs from the store and puts its output in it.
 */

export type Slots = (ItemStack | null)[];

/** A claim's crate and an outpost's storehouse stand apart from the chest the homestead shares. */
const ownStore = (place: string): boolean => /^(claim:|o\.)/.test(place);

/** The slots of a place's store, or null if there is no such place. */
export function storeOf(state: SimState, who: EntityId, place: string): Slots | null {
  if (place.startsWith('claim:')) {
    const c = state.automation.claims[place.slice(6)];
    if (!c) return null;
    // Shaftmaster adds slots while worn (POW-M8-09 part D). Taken off, the extra slots go once
    // they are empty, so nothing in them is ever lost.
    const cap = A.claim.crateSlots + modAdd(pathMods(state, who), 'claimCrateSlots');
    while (c.crate.length < cap) c.crate.push(null);
    while (c.crate.length > cap && c.crate[c.crate.length - 1] === null) c.crate.pop();
    return c.crate as Slots;
  }
  const on = siteOfPlace(state, place)?.site;
  if (on?.claim) return on.claim.store.length > 0 ? on.claim.store : null;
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

/**
 * Room for an output at a place: a claim's crate as it stands, the storehouse through its
 * compartments (POW-M7-15), so a crop counts the pantry and `general` both.
 */
export function roomAt(
  state: SimState,
  who: EntityId,
  place: string,
  slots: Slots,
  item: string,
): number {
  const store = ownStore(place) ? null : getComp(state.entities, who, 'storage');
  return store ? roomFor(store, fitStorage(state, store), item) : room(slots, item);
}

/** Puts an output in a place's store, through the compartments at the storehouse. */
export function putAt(
  state: SimState,
  who: EntityId,
  place: string,
  slots: Slots,
  item: string,
  qty: number,
  q = 0,
): number {
  const store = ownStore(place) ? null : getComp(state.entities, who, 'storage');
  if (!store) return put(slots, item, qty, q);
  const stack: ItemStack = { item, qty };
  if (q > 0 && ITEMS[item]?.quality) stack.q = q as 1 | 2 | 3;
  return putAway(store, fitStorage(state, store), stack);
}

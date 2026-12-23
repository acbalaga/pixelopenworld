import { ITEMS } from '../content/items';
import { EQUIP_SLOTS, type BagFilter } from '../content/items/types';
import { getComp, type EntityId } from './kernel/entities';
import { addStack, sameStack } from './stacks';
import type { ItemStack, SimState } from './state';

/**
 * Putting the Bag in order (POW-M8-29). `tidyBag` joins stacks that can be one, then lays them out
 * by kind, best first, with the empty slots at the end. Nothing is made, lost or changed: only the
 * slots move, so the save keeps its shape.
 */

/** The order kinds are laid out in, here and on the Bag tab. */
export const BAG_ORDER: readonly BagFilter[] = ['gear', 'tools', 'food', 'materials', 'other'];

/** Where a stack's kind comes: the Bag's group, then where gear is worn. */
export function kindRank(item: string): number {
  const def = ITEMS[item];
  const group = BAG_ORDER.indexOf(def?.bag ?? 'other');
  const slot = def?.equip ? EQUIP_SLOTS.indexOf(def.equip.slot) : 0;
  return group * 10 + slot;
}

/** By kind, then the higher tier, then the finer make, then the bigger stack. Stable by item id. */
export function byKind(a: ItemStack, b: ItemStack): number {
  return (
    kindRank(a.item) - kindRank(b.item) ||
    (ITEMS[b.item]?.tier ?? 0) - (ITEMS[a.item]?.tier ?? 0) ||
    (a.item < b.item ? -1 : a.item > b.item ? 1 : 0) ||
    (b.q ?? 0) - (a.q ?? 0) ||
    b.qty - a.qty
  );
}

/** Joins what stacks and lays the Bag out by kind. Returns false when there is no Bag. */
export function tidyBag(state: SimState, who: EntityId): boolean {
  const inv = getComp(state.entities, who, 'inventory');
  if (!inv) return false;
  const next: (ItemStack | null)[] = inv.slots.map(() => null);
  for (const s of inv.slots.filter((x) => x !== null).sort(byKind))
    // Joining stacks never needs more slots than they had, so this always fits. If it ever did
    // not, the Bag is left as it was.
    if (addStack(next, s) > 0) return false;
  // Each loadout knows the weapon and shield it left behind by bag slot: follow them there.
  const ld = getComp(state.entities, who, 'loadouts');
  for (const set of ld?.sets ?? [])
    for (const hand of ['main', 'off'] as const) {
      const left = set[hand] === null ? null : inv.slots[set[hand]];
      if (set[hand] === null) continue;
      const at = left ? next.findIndex((s) => s !== null && sameStack(s, left)) : -1;
      set[hand] = at >= 0 ? at : null;
    }
  inv.slots.splice(0, inv.slots.length, ...next);
  return true;
}

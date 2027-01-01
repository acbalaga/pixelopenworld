/**
 * Two accessories worn at once, never two of a kind (POW-M12-20, owner 2027-01-01). Where one goes when
 * it is put on, and whether a certain one is worn, whichever of the two slots it is in.
 */
import { ITEMS } from '../content/items';
import { ACCESSORY_SLOTS, type AccessorySlot, type EquipSlot } from '../content/items/types';
import { getComp, type EntityId } from './kernel/entities';
import type { Inventory, SimState } from './state';

/** An accessory's kind. One found once, a hat or a cloak, is a kind of its own. */
export const accessoryKind = (item: string): string => ITEMS[item]?.equip?.kind ?? item;

/** The slot that holds an accessory of this item's kind already, or null. */
export const kindWornIn = (equipment: Inventory['equipment'], item: string): AccessorySlot | null =>
  ACCESSORY_SLOTS.find((s) => {
    const worn = equipment[s];
    return !!worn && accessoryKind(worn.item) === accessoryKind(item);
  }) ?? null;

/**
 * The slot a piece of gear goes in. An accessory takes the place of one of its own kind; then the slot
 * it was `wanted` in; then an empty one; then the first.
 */
export function slotFor(
  equipment: Inventory['equipment'],
  item: string,
  wanted?: string,
): EquipSlot | null {
  const own = ITEMS[item]?.equip?.slot;
  if (own !== 'accessory') return own ?? null;
  return (
    kindWornIn(equipment, item) ??
    ACCESSORY_SLOTS.find((s) => s === wanted) ??
    ACCESSORY_SLOTS.find((s) => !equipment[s]) ??
    'accessory'
  );
}

/** True if this accessory is worn, in either slot. */
export function wearsAccessory(state: SimState, who: EntityId, item: string): boolean {
  const eq = getComp(state.entities, who, 'inventory')?.equipment;
  return !!eq && ACCESSORY_SLOTS.some((s) => eq[s]?.item === item);
}

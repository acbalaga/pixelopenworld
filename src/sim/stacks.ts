import { ITEMS } from '../content/items';
import type { ItemStack } from './state';

/**
 * Slot primitives shared by the bag, the storage compartments and crates. Pure, content only, so
 * `storage.ts` can use them without importing `items.ts`.
 */

/** Two stacks merge only if every field except `qty` is equal. */
export function sameStack(a: ItemStack, b: ItemStack): boolean {
  return (
    a.item === b.item &&
    (a.q ?? 0) === (b.q ?? 0) &&
    a.dur === b.dur &&
    (a.mark ?? 0) === (b.mark ?? 0) &&
    (a.affixes ?? []).join(',') === (b.affixes ?? []).join(',')
  );
}

/** Most of an item that fits in one slot. 0 for an unknown item. */
export function stackSize(item: string): number {
  return ITEMS[item]?.stack ?? 0;
}

/**
 * Adds a stack to a slot list: tops up equal stacks first, then fills empty slots from the first.
 * Returns how many did not fit. A stack with durability never merges, so it takes its own slot.
 */
export function addStack(slots: (ItemStack | null)[], add: ItemStack): number {
  const max = stackSize(add.item);
  if (max === 0 || add.qty <= 0) return Math.max(0, add.qty);
  let left = add.qty;
  for (const s of slots) {
    if (left === 0) break;
    if (s && s.qty < max && sameStack(s, add)) {
      const put = Math.min(max - s.qty, left);
      s.qty += put;
      left -= put;
    }
  }
  for (let i = 0; i < slots.length && left > 0; i++) {
    if (slots[i] !== null) continue;
    const put = Math.min(max, left);
    slots[i] = { ...add, qty: put, ...(add.affixes ? { affixes: [...add.affixes] } : {}) };
    left -= put;
  }
  return left;
}


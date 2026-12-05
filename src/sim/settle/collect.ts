import { addStack } from '../items';
import { getComp, type EntityId } from '../kernel/entities';
import type { SimState } from '../state';

/**
 * "Collect all" (POW-M7-07): moves every claim crate's goods into the storehouse, as many as fit.
 * Nothing is dropped; what does not fit stays in the crate. Returns the units moved.
 */
export function collectAll(state: SimState, who: EntityId): number {
  const store = getComp(state.entities, who, 'storage');
  if (!store) return 0;
  let moved = 0;
  for (const c of Object.values(state.automation.claims)) {
    for (let i = 0; i < c.crate.length; i++) {
      const stack = c.crate[i];
      if (!stack) continue;
      const before = stack.qty;
      const left = addStack(store.slots, { ...stack });
      moved += before - left;
      c.crate[i] = left > 0 ? { ...stack, qty: left } : null;
    }
  }
  return moved;
}

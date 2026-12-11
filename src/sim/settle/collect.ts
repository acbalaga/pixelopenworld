import { WORKERS as W } from '../../content/balance/automation';
import { ITEMS } from '../../content/items';
import { TAMEABLES } from '../../content/taming';
import { workerOf } from '../automation/workers';
import { fitStorage, putAway } from '../storage';
import { getComp, type EntityId } from '../kernel/entities';
import type { SimState } from '../state';

/**
 * What a claim's crate keeps when it is collected (POW-M7-20): the tools, and the fuel and feed of
 * the workers there. Without this the boot's collect took the pick out of the crate and every
 * Routine at the claim stopped, waiting for a tool.
 */
export function crateKeeps(state: SimState, claim: string): Set<string> {
  const keep = new Set<string>();
  for (const r of state.automation.routines) {
    if (r.place !== `claim:${claim}`) continue;
    const w = workerOf(state, r.worker);
    if (w?.kind === 'golem') keep.add(W.golem.fuelItem);
    const food = w?.species ? TAMEABLES[w.species]?.food : undefined;
    if (food) keep.add(food);
  }
  return keep;
}

/**
 * "Collect all" (POW-M7-07): moves every claim crate's goods into the storehouse, as many as fit.
 * Tools, fuel and feed stay where the workers need them (`crateKeeps`). Nothing is dropped; what
 * does not fit stays in the crate. Returns the units moved.
 */
export function collectAll(state: SimState, who: EntityId): number {
  const store = getComp(state.entities, who, 'storage');
  if (!store) return 0;
  const caps = fitStorage(state, store);
  let moved = 0;
  for (const c of Object.values(state.automation.claims)) {
    const keep = crateKeeps(state, c.id);
    for (let i = 0; i < c.crate.length; i++) {
      const stack = c.crate[i];
      if (!stack || ITEMS[stack.item]?.tool || keep.has(stack.item)) continue;
      const before = stack.qty;
      const left = putAway(store, caps, { ...stack });
      moved += before - left;
      c.crate[i] = left > 0 ? { ...stack, qty: left } : null;
    }
  }
  return moved;
}

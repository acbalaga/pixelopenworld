import type { Routine } from '../automationState';
import type { SimState } from '../state';
import { hash01 } from '../travelers/dice';

/** A roll in [0, 1) for unit `k` of a Routine, the same whatever the span it is made in. */
export const rollFor = (state: SimState, r: Routine, k: number, salt: number): number =>
  hash01(state.seed, r.id, salt, k);

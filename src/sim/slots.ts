/**
 * Slots (POW-M9-07): a hook that holds a sign, or a gap that holds a plank. What it
 * holds is in the fixture's `fed`, which is saved with it.
 */
import { getComp, query } from './kernel/entities';
import type { SimState } from './state';

/** True while a hook of this kind holds this sign. */
export const signOn = (state: SimState, rule: { hook: string; sign: string }): boolean =>
  query(state.entities, 'fixture').some((id) => {
    const f = getComp(state.entities, id, 'fixture');
    return f?.kind === rule.hook && f.fed?.[0] === rule.sign;
  });

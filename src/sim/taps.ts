import { getComp, query } from './kernel/entities';
import { emit } from './kernel/events';
import type { SimState } from './state';

/** Switches read and shut by kind (POW-M9-03 part A): the Still's taps, the Quiet Rows' lamps. */

/** Whether any fixture of this kind is on. */
export function tapOpen(state: SimState, kind: string): boolean {
  return query(state.entities, 'fixture').some((id) => {
    const f = getComp(state.entities, id, 'fixture');
    return f?.kind === kind && f.open;
  });
}

/** Shuts every tap of a kind. */
export function shutTap(state: SimState, kind: string): void {
  for (const id of query(state.entities, 'fixture')) {
    const f = getComp(state.entities, id, 'fixture');
    if (f?.kind !== kind || !f.open) continue;
    f.open = false;
    emit(state.events, { type: 'switchChanged', id, on: false });
  }
}

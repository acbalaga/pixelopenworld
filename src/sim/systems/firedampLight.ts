/**
 * An Ember hit landing in a firedamp pocket (POW-M8-08 part B1). Kept apart from `firedamp.ts` so
 * the elements can call it without the blast's own imports: it only marks the pockets it lands in,
 * and `firedampSystem` sets them off on its next run.
 */
import { MINES_BALANCE } from '../../content/balance/mines';
import { FIXTURES } from '../../content/world/fixtures';
import { getComp, query } from '../kernel/entities';
import { SUBPX, type Vec } from '../kernel/fixed';
import type { SimState } from '../state';

/** Marks every charged pocket within reach of `at` (px) to go off. Returns how many. */
export function igniteAt(state: SimState, at: Vec): number {
  let n = 0;
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    if (!f || f.open || FIXTURES[f.kind]?.type !== 'firedamp') continue;
    const p = getComp(state.entities, id, 'pos');
    if (!p) continue;
    const dx = p.x / SUBPX - at.x;
    const dy = p.y / SUBPX - 8 - at.y;
    if (Math.hypot(dx, dy) > MINES_BALANCE.firedamp.radius) continue;
    (state.firedampLit ??= []).push(id);
    n++;
  }
  return n;
}

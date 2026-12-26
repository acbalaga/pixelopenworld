/** The Drillmaster and whose orders your statues are under (POW-M9-08, regions/08-the-crown). */
import { findBoss } from '../content/registry';
import type { BossDef } from '../content/creatures/bosses/types';
import { getComp, type EntityId } from './kernel/entities';
import type { SimState } from './state';
import { dialAt } from './slots';

/** How many of the boards stand at its order, not yours. */
export const takenBy = (state: SimState, def: BossDef): number =>
  (def.drills?.boards ?? []).filter((k) => dialAt(state, k) !== 0).length;

/** Percent of a blow that lands on a boss with your statues round it: 100 for any other. */
export function drillTakePct(state: SimState, dst: EntityId): number {
  const b = getComp(state.entities, dst, 'boss');
  const def = b ? findBoss(b.id) : undefined;
  return def?.drills ? Math.max(10, 100 - def.drills.guardPct * takenBy(state, def)) : 100;
}

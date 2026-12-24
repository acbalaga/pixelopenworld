import type { EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import type { SimState } from './state';

/** Stilts (POW-M9-02): who is up on them. Kept apart from `mire.ts` so combat can knock them off. */

/** True while the avatar is up on its stilts. */
export const onStilts = (state: SimState, who: EntityId): boolean => state.stilts === who;

/** Off the stilts: by choice, or knocked off by a hit. */
export function stepDown(state: SimState, who: EntityId, knocked: boolean): void {
  if (!onStilts(state, who)) return;
  state.stilts = undefined;
  emit(state.events, { type: 'stilts', who, on: false, knocked });
}

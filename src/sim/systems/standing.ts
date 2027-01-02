import { getComp, isAlive, type EntityId } from '../kernel/entities';
import type { SimState } from '../state';

/** There, and not fallen. */
export const alive = (state: SimState, id: EntityId): boolean =>
  isAlive(state.entities, id) && getComp(state.entities, id, 'fighter')?.state !== 'dead';

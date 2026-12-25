import { getComp, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import type { SimState } from './state';
import { applyStatus } from './statuses';

/** Lays a boss open: off its feet for `ticks`, whatever it was doing. */
export function layOpen(state: SimState, id: EntityId, ticks: number): void {
  const f = getComp(state.entities, id, 'fighter');
  if (!f || f.state === 'dead') return;
  f.state = 'stagger';
  f.t = 0;
  f.atk = null;
  f.dv = { x: 0, y: 0 };
  applyStatus(state, id, 'dazed', id, { ticks });
  applyStatus(state, id, 'rooted', id, { ticks });
  emit(state.events, { type: 'staggerBreak', id });
}

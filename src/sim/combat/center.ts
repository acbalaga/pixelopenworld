import { getComp, type EntityId } from '../kernel/entities';
import { SUBPX, type Vec } from '../kernel/fixed';
import type { SimState } from '../state';

/** Center of the body in px, so aim and hit tests use the middle of the figure, not the feet. */
export function centerPx(state: SimState, id: EntityId): Vec | null {
  const p = getComp(state.entities, id, 'pos');
  const b = getComp(state.entities, id, 'body');
  if (!p) return null;
  return { x: Math.round(p.x / SUBPX), y: Math.round((p.y - (b ? b.h >> 1 : 0)) / SUBPX) };
}

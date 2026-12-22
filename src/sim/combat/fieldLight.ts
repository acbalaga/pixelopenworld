import { getComp, query } from '../kernel/entities';
import { SUBPX } from '../kernel/fixed';
import type { SimState } from '../state';
import type { Vec } from '../kernel/fixed';
import { len } from './geometry';

/** True if a burning field gives light at this point (px). A dark room reads it (POW-M8-07 C). */
export function lightAt(state: SimState, at: Vec): boolean {
  for (const id of query(state.entities, 'cloud', 'pos')) {
    const c = getComp(state.entities, id, 'cloud');
    const p = getComp(state.entities, id, 'pos');
    if (c?.kind !== 'fire' || !p) continue;
    if (len({ x: p.x / SUBPX - at.x, y: p.y / SUBPX - at.y }) <= c.radius) return true;
  }
  return false;
}

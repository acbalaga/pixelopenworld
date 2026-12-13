import { getComp, type EntityId } from './kernel/entities';
import { dirStep, SUBPX } from './kernel/fixed';
import type { SimState } from './state';

const TILE = 16;
/** How far ahead of the feet the tile ahead is read, px. */
const AHEAD_PX = 16;

/** The tile just ahead of the avatar's feet. A leaf module, so farming and lanterns can share it. */
export function tileAhead(state: SimState, who: EntityId): { tx: number; ty: number } | null {
  const a = getComp(state.entities, who, 'avatar');
  const p = getComp(state.entities, who, 'pos');
  if (!a || !p) return null;
  const f = dirStep(a.facing);
  return {
    tx: Math.floor((p.x / SUBPX + f.x * AHEAD_PX) / TILE),
    ty: Math.floor((p.y / SUBPX - 1 + f.y * AHEAD_PX) / TILE),
  };
}

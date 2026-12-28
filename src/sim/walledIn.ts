import { getComp } from './kernel/entities';
import { px } from './kernel/fixed';
import type { SimState } from './state';
import { Solid } from './world/chunk';

/** How far out open ground is looked for, in tiles. */
const REACH = 10;
/** Sub-pixels to a tile. */
const TILE = 16 * 256;

/**
 * A way out for somebody the map has built over (POW-M9-27). A save holds where its player stood, and an
 * update can put a wall there. Whoever stands in one can walk out of it to an open tile beside it, as the
 * collision only looks ahead; with a wall on every side there is no such tile, so their first push sets
 * them on the nearest open ground instead. Returns true if it moved them.
 */
export function outOfWall(state: SimState, id: number): boolean {
  const w = state.world;
  const p = getComp(state.entities, id, 'pos');
  const b = getComp(state.entities, id, 'body');
  if (!w || !p || !b) return false;
  const tx = Math.floor(p.x / TILE);
  const ty = Math.floor((p.y - (b.h >> 1)) / TILE);
  // Ground that has not loaded reads as solid too, and nobody is moved on its account.
  const walled = (x: number, y: number): boolean => w.solidAt(x, y) === Solid.Full;
  if (!walled(tx, ty) || (w.terrainAt?.(tx, ty, 0) ?? 0) === 0) return false;
  let best: { x: number; y: number; d: number } | null = null;
  for (let dy = -REACH; dy <= REACH; dy++)
    for (let dx = -REACH; dx <= REACH; dx++) {
      if (w.solidAt(tx + dx, ty + dy) !== Solid.None) continue;
      const d = dx * dx + dy * dy;
      if (!best || d < best.d) best = { x: tx + dx, y: ty + dy, d };
    }
  if (!best) return false;
  p.x = px(best.x * 16 + 8);
  p.y = px(best.y * 16 + 14);
  return true;
}

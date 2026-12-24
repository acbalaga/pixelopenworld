import { STEALTH_WATCH as W } from '../content/balance/watchers';
import { findPlace } from '../content/registry';
import { facingOf, hitAngle256 } from './combat/guard';
import { len } from './combat/geometry';
import { getComp, isAlive, query, type EntityId } from './kernel/entities';
import { SUBPX } from './kernel/fixed';
import type { SimState } from './state';
import { onStilts } from './stilts';
import { isTravelerEntity } from './travelers/kind';

/**
 * Who would see a parcel left on a step (POW-M9-03 part B, the Stiltwalkers' night post): a person or
 * a Traveler near enough, looking this way. People at a door look out from it, so the way round is
 * behind them or past their reach, and it is shorter for someone who walks than for someone who
 * runs. Stealth shortens it, a little for each point. Nothing here is a fight: nobody chases.
 */

/** True at a named place of this region, or on its step: its walls plus a tile, and two before the door. */
export function atPlace(state: SimState, who: EntityId, place: string): boolean {
  const rect = findPlace(place)?.spot?.rect;
  const pos = getComp(state.entities, who, 'pos');
  if (!rect || !pos) return false;
  const tx = Math.floor(pos.x / SUBPX / 16);
  const ty = Math.floor((pos.y / SUBPX - 1) / 16);
  return tx >= rect.x - 1 && tx <= rect.x + rect.w && ty >= rect.y - 1 && ty <= rect.y + rect.h + 2;
}

/** How far off, in px, the avatar can be seen just now. */
export function sightPx(state: SimState, who: EntityId): number {
  const pts = getComp(state.entities, who, 'skills')?.points['skill.stealth'] ?? 0;
  const near = Math.max(W.leastPx, W.reachPx - pts * W.perPointPx);
  const v = getComp(state.entities, who, 'vel');
  const fast = v ? Math.hypot(v.x, v.y) > W.fastSubPx : false;
  return near + (fast ? W.fastPx : 0) + (onStilts(state, who) ? W.stiltsPx : 0);
}

/** The nearest person or Traveler looking at `who` from within their sight, or null. */
export function watcherOf(state: SimState, who: EntityId): EntityId | null {
  const p = getComp(state.entities, who, 'pos');
  if (!p) return null;
  const me = { x: p.x / SUBPX, y: p.y / SUBPX };
  const reach = sightPx(state, who);
  let best: EntityId | null = null;
  let near = Infinity;
  const look = (id: EntityId): void => {
    const q = getComp(state.entities, id, 'pos');
    if (!q || id === who || !isAlive(state.entities, id)) return;
    const c = { x: q.x / SUBPX, y: q.y / SUBPX };
    const d = len({ x: me.x - c.x, y: me.y - c.y });
    if (d > reach || d >= near) return;
    if (hitAngle256(facingOf(state, id), c, me) < W.cos256) return;
    best = id;
    near = d;
  };
  for (const id of query(state.entities, 'npc', 'pos')) look(id);
  for (const id of query(state.entities, 'fighter', 'pos'))
    if (isTravelerEntity(state, id)) look(id);
  return best;
}

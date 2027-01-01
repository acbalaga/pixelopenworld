import { roomAt } from '../content/world/rooms';
import { getComp, type EntityId } from './kernel/entities';
import type { Vec } from './kernel/fixed';
import type { Body, SimState } from './state';
import { TILE_FX } from './systems/collision';
import { Solid } from './world/chunk';

/**
 * Walls with a roof over them (POW-M12-22). In the open a flyer goes over a wall and a burrower under it.
 * In a dungeon, a mine or a house the walls reach the ceiling, and hold whatever lives there.
 */

/** True for a creature whose home is in a room with a roof. Its home, so one stuck in a wall still counts. */
export function underRoof(state: SimState, id: EntityId): boolean {
  const at = getComp(state.entities, id, 'ai')?.home;
  if (!at || state.region === undefined) return false;
  const room = roomAt(Math.floor(at.x / TILE_FX), Math.floor((at.y - 1) / TILE_FX), state.region);
  return room !== null && !room.outdoors;
}

const wall = (state: SimState, x: number, y: number): boolean =>
  state.world?.solidAt(Math.floor(x / TILE_FX), Math.floor(y / TILE_FX)) === Solid.Full;

/** True where the middle of a body that stands at `at` is inside a wall. */
export const inRock = (state: SimState, at: Vec, b: Body): boolean =>
  wall(state, at.x, at.y - (b.h >> 1));

/** Sends a creature home that an older save holds inside a dungeon wall, where it could go nowhere. */
export function outOfRock(state: SimState, id: EntityId): void {
  const p = getComp(state.entities, id, 'pos');
  const b = getComp(state.entities, id, 'body');
  const home = getComp(state.entities, id, 'ai')?.home;
  if (!p || !b || !home || !inRock(state, p, b)) return;
  if (!underRoof(state, id) || inRock(state, home, b)) return;
  p.x = home.x;
  p.y = home.y;
}

/** The nearest place to `at` where a body whose middle is on open ground has no side of it in a wall. */
export function clearOfWalls(state: SimState, at: Vec, b: Body): Vec {
  const half = b.w >> 1;
  const mid = at.y - (b.h >> 1);
  const before = (v: number): number => Math.floor(v / TILE_FX) * TILE_FX;
  let { x, y } = at;
  if (wall(state, x - half, mid)) x = before(x - half) + TILE_FX + half;
  else if (wall(state, x + half - 1, mid)) x = before(x + half - 1) - half;
  // A wall's corner is met from the side it is nearer on, so the sides are looked at along the whole edge.
  const across = (edge: number): boolean =>
    wall(state, x - half, edge) || wall(state, x, edge) || wall(state, x + half - 1, edge);
  if (across(y - b.h)) y = before(y - b.h) + TILE_FX + b.h;
  else if (across(y - 1)) y = before(y - 1);
  return { x, y };
}

/** Stands a creature that has just appeared in a dungeon clear of the walls, and makes that its home. */
export function settle(state: SimState, id: EntityId): void {
  const p = getComp(state.entities, id, 'pos');
  const b = getComp(state.entities, id, 'body');
  const ai = getComp(state.entities, id, 'ai');
  if (!p || !b || !ai || !underRoof(state, id)) return;
  const to = clearOfWalls(state, p, b);
  p.x = to.x;
  p.y = to.y;
  ai.home = { ...to };
}

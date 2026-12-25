/**
 * Rooms with a wall of glass and another you behind it (POW-M9-07, regions/07-glass-desert, the Mirror
 * Stair). The other stands where you would in the glass, so a wall or a hole on its side stops you on
 * yours, and a plate under it is pressed. In some rooms it goes left as you go right. Where it stands is
 * worked out from where you stand, so nothing about it is saved.
 */
import type { RoomDef } from '../content/world/fixtures';
import { roomAt } from '../content/world/rooms';
import { SUBPX, type Vec } from './kernel/fixed';
import { currentRegion } from './region';
import type { SimState } from './state';
import { moveBoxSolid, type Box, type CollisionGrid } from './systems/collision';

const TILE = 16 * SUBPX;

/** The room with a glass in it under a feet position, or null. */
export function mirrorRoomAt(state: SimState, x: number, y: number): RoomDef | null {
  // Only the Desert has any, and a tick has no time to ask everywhere.
  if (state.region !== 'glass_desert') return null;
  const r = roomAt(Math.floor(x / TILE), Math.floor((y - SUBPX) / TILE), currentRegion(state));
  return r?.mirror ? r : null;
}

/** Where a box shows in a room's glass, sub-pixels. */
function inGlass(room: RoomDef, b: Box): Box {
  const m = room.mirror!;
  const over = m.row === undefined ? b.y : (2 * (room.y0 + m.row) + 1) * TILE - b.y - b.h;
  const across = m.col === undefined ? b.x : (2 * (room.x0 + m.col) + 1) * TILE - b.x - b.w;
  // Turned the wrong way round, it is also swapped end for end along the glass.
  const flipX = m.flip && m.row !== undefined;
  const flipY = m.flip && m.row === undefined;
  const x = flipX ? (room.x0 + room.x1) * TILE - b.x - b.w : across;
  const y = flipY ? (room.y0 + room.y1) * TILE - b.y - b.h : over;
  return { ...b, x, y };
}

/** Where the other's feet are, sub-pixels, for a body `h` tall with its feet at `p`. Null with no glass. */
export function otherAt(state: SimState, p: Vec, h: number): Vec | null {
  const room = mirrorRoomAt(state, p.x, p.y);
  if (!room) return null;
  const b = inGlass(room, { x: p.x, y: p.y - h, w: 0, h });
  return { x: b.x, y: b.y + h };
}

/** The tile the other stands on when somebody stands on this one, or null where there is no glass. */
export function otherTile(
  state: SimState,
  tx: number,
  ty: number,
): { x: number; y: number } | null {
  const room = mirrorRoomAt(state, tx * TILE, (ty + 1) * TILE);
  if (!room || room.mirror?.view) return null;
  const b = inGlass(room, { x: tx * TILE, y: ty * TILE, w: TILE, h: TILE });
  return { x: Math.floor(b.x / TILE), y: Math.floor(b.y / TILE) };
}

/**
 * Moves a body and the other in the glass together, one axis at a time, each no further than both can
 * go. Null in a room with no glass, or with one that is only to look at.
 */
export function moveWithOther(
  state: SimState,
  grid: CollisionGrid,
  from: Box,
  dx: number,
  dy: number,
  others: readonly Box[],
): Box | null {
  const room = mirrorRoomAt(state, from.x + from.w / 2, from.y + from.h);
  if (!room || room.mirror?.view) return null;
  const m = room.mirror;
  const sx = m?.col !== undefined || m?.flip ? -1 : 1;
  const sy = m?.row !== undefined || m?.flip ? -1 : 1;
  const least = (a: number, b: number): number => (Math.abs(a) < Math.abs(b) ? a : b);
  const at = { ...from };
  if (dx !== 0) {
    const g = inGlass(room, at);
    at.x += least(
      moveBoxSolid(grid, at, dx, 0, others).x - at.x,
      (moveBoxSolid(grid, g, dx * sx, 0, others).x - g.x) * sx,
    );
  }
  if (dy !== 0) {
    const g = inGlass(room, at);
    at.y += least(
      moveBoxSolid(grid, at, 0, dy, others).y - at.y,
      (moveBoxSolid(grid, g, 0, dy * sy, others).y - g.y) * sy,
    );
  }
  return at;
}

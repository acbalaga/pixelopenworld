import { FAR, FAR_BELOW as B, FAR_SITES } from '../../balance/unwritten';
import type { RoomDef } from '../fixtures';

/**
 * Where the rooms below lie (POW-M11-04): one slot to a group of blocks, far south of any land, and so far
 * apart that no two are ever loaded at once. All of them are one room to the game, since a player is only
 * ever in one.
 */
const T = 32;
const F = FAR.footprint;
/** Tiles from a slot's corner to the dungeon in it, and the most a dungeon is across. */
export const SLOT_IN = 6;
export const SLOT_SIZE = 52;
export const FAR_ROOM = 'room.far_below';

export interface Slot {
  gx: number;
  gy: number;
}

/** Whether a tile is below ground out there. */
export const isBelow = (ty: number): boolean => ty >= B.from * T;

export const slotOf = (tx: number, ty: number): Slot => ({
  gx: Math.floor((Math.floor(tx / T) - F.x) / B.apart),
  gy: Math.floor((Math.floor(ty / T) - B.top) / B.apart),
});
/** The tile of the top left of the dungeon in a slot. */
export const slotTile = (s: Slot): { x: number; y: number } => ({
  x: (F.x + s.gx * B.apart) * T + SLOT_IN,
  y: (B.top + s.gy * B.apart) * T + SLOT_IN,
});
/** The slot that belongs to a place: that of the group its block is in. */
export const slotUnder = (bx: number, by: number): Slot => ({
  gx: Math.floor(bx / FAR_SITES.under.w),
  gy: Math.floor(by / FAR_SITES.under.h),
});

/** The room a tile of the Unwritten is in: the whole dungeon round it, or the open. */
export function farRoomAt(tx: number, ty: number): RoomDef | null {
  if (!isBelow(ty)) return OPEN;
  const { x, y } = slotTile(slotOf(tx, ty));
  if (tx < x || ty < y || tx >= x + SLOT_SIZE || ty >= y + SLOT_SIZE) return null;
  return { id: FAR_ROOM, x0: x, y0: y, x1: x + SLOT_SIZE, y1: y + SLOT_SIZE, reset: true };
}
const OPEN: RoomDef = {
  ...{ id: 'room.region', x0: 0, y0: 0 },
  ...{ x1: B.from * T, y1: B.from * T },
  outdoors: true,
};

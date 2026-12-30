import { derived, packRooms } from '../registry';
import { builtDungeonsOf } from './dungeons/loaded';
import { minesOf } from './mines/registry';
import { interiorsOf } from './interiors';
import type { RoomDef } from './fixtures';
import { DRIFT_REGION, UNDERCITY } from './drift';
import { SHUT_ROOMS } from './shutRooms';
import { SHAFT, UNDERCROFT } from './undercroftStairs';
import { UNWRITTEN } from './unwritten/region';
import { farRoomAt } from './unwritten/slot';

/** The streets under the Crown's drift (POW-M9-08): one roof over all of them, and lamps of their own. */
export const UNDERCITY_ROOM: RoomDef = {
  id: 'room.cr_undercity',
  x0: UNDERCITY.x,
  y0: UNDERCITY.y,
  x1: UNDERCITY.x + UNDERCITY.w,
  y1: UNDERCITY.y + UNDERCITY.h,
};

/** The hall every lift of the Undercroft comes to (POW-M9-09): a room of its own, in no depth's dungeon. */
export const SHAFT_ROOM: RoomDef = {
  id: 'room.uc_shaft',
  x0: SHAFT.x,
  y0: SHAFT.y,
  x1: SHAFT.x + SHAFT.w,
  y1: SHAFT.y + SHAFT.h,
};

/**
 * Where things are in the slice world, in tiles. The outdoor area is chunks 0..2 on both axes
 * (96 x 96 tiles). The cave sits below it in chunk rows 3 and 4, on a grid of 32 tile cells, one
 * room per cell, so rooms never touch and nothing notices a creature through a wall.
 */
export const OUTDOORS: RoomDef = {
  id: 'room.outdoors',
  x0: 0,
  y0: 0,
  x1: 96,
  y1: 96,
  outdoors: true,
};

/** Cave rooms, walls included. The camera snaps to the one the avatar is in. */
export const CAVE_ROOMS: readonly RoomDef[] = [
  { id: 'room.a', x0: 3, y0: 99, x1: 21, y1: 113 },
  { id: 'room.b', x0: 34, y0: 98, x1: 56, y1: 118 },
  { id: 'room.c', x0: 68, y0: 98, x1: 88, y1: 118 },
  { id: 'room.d', x0: 36, y0: 130, x1: 54, y1: 144 },
  { id: 'room.e', x0: 66, y0: 128, x1: 90, y1: 150 },
];

export const ROOMS: readonly RoomDef[] = [OUTDOORS, ...CAVE_ROOMS];

/** By region, made again when a pack brings more dungeons. */
const regionRooms = derived((): Record<string, readonly RoomDef[]> => ({}));

/**
 * The rooms of a region (M4-21). The slice has its square and its cave, which come with its pack
 * (POW-M8-00). Dawnmeadow and Whisperwood have their dungeons' rooms (and Dawnmeadow its
 * interiors), and everything else in them is open ground. Another region is open ground all over. Rooms come before the open ground, so a room wins where
 * they overlap.
 */
export function roomsOf(region: string): readonly RoomDef[] {
  const own = packRooms(region);
  if (own) return own;
  const known = regionRooms();
  const cached = known[region];
  if (cached) return cached;
  const open: RoomDef = {
    id: 'room.region',
    x0: 0,
    y0: 0,
    x1: region === 'dawnmeadow' || region === 'whisperwood' ? 12 * 32 : 4096,
    y1: region === 'dawnmeadow' || region === 'whisperwood' ? 16 * 32 : 4096,
    outdoors: true,
  };
  const rooms = [
    ...builtDungeonsOf(region).flatMap((d) => d.rooms()),
    ...interiorsOf(region).flatMap((i) => i.rooms()),
    ...(region === DRIFT_REGION ? [UNDERCITY_ROOM] : []),
    ...(region === UNDERCROFT ? [SHAFT_ROOM, ...SHUT_ROOMS] : []),
    ...minesOf(region).flatMap((m) => m.rooms()),
    open,
  ];
  return (known[region] = rooms);
}

/** The room containing a tile in a region, or null in the rock between rooms. */
export function roomAt(tx: number, ty: number, region: string): RoomDef | null {
  if (region === UNWRITTEN) return farRoomAt(tx, ty);
  for (const r of roomsOf(region)) if (tx >= r.x0 && tx < r.x1 && ty >= r.y0 && ty < r.y1) return r;
  return null;
}

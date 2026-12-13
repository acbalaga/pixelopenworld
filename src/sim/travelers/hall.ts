import { currentRegion } from '../region';
import { PIT_DUELS } from '../../content/balance/pit';
import { PIT } from '../../content/balance/travelers';
import { HALL_LEDGE, PIT_HALL } from '../../content/world/interiors';
import { roomAt } from '../../content/world/rooms';
import { findAvatar } from '../../shared/summary';
import { SUBPX } from '../kernel/fixed';
import type { SimState } from '../state';
import { PLACE_LIST } from './lists';

/**
 * The Pit hall (POW-M6-21): where the Pit's bouts are fought. The hall is a room of its own, so the
 * Travelers who are at the Pit are shown in it only while the player is inside, walking in through the
 * arch and taking a place on the ledges or, to fight, the floor. Pure geometry and one predicate.
 */

const TILE = 16;
const W = PIT_HALL.w;
const H = PIT_HALL.h;

const PIT_IDX = (): number => PLACE_LIST.indexOf(PIT.place);

/** Is the player inside the hall. */
export function hallActive(state: SimState): boolean {
  const me = findAvatar(state);
  const p = me === null ? undefined : state.entities.comps.pos[me];
  if (!p) return false;
  const room = roomAt(
    Math.floor(p.x / SUBPX / TILE),
    Math.floor((p.y / SUBPX - 1) / TILE),
    currentRegion(state),
  );
  return room !== null && room.id === PIT_HALL.roomId;
}

const tilePx = (fx: number, fy: number): { x: number; y: number } => ({
  x: (PIT_HALL.floorOrigin.x + fx) * TILE + 8,
  y: (PIT_HALL.floorOrigin.y + fy) * TILE + 14,
});

/** The middle of the fighting floor, px: the point the two fighters stand either side of. */
export function hallCenterPx(): { x: number; y: number } {
  return {
    x: (PIT_HALL.floorOrigin.x + (HALL_LEDGE + (W - HALL_LEDGE)) / 2) * TILE,
    y: (PIT_HALL.floorOrigin.y + (HALL_LEDGE + H) / 2) * TILE + 6,
  };
}

/** True if a px point is on the fighting floor (the dirt, not the ledges). */
export function onHallFloor(x: number, y: number): boolean {
  const x0 = (PIT_HALL.floorOrigin.x + HALL_LEDGE) * TILE;
  const x1 = (PIT_HALL.floorOrigin.x + W - HALL_LEDGE) * TILE;
  const y0 = (PIT_HALL.floorOrigin.y + HALL_LEDGE) * TILE;
  const y1 = (PIT_HALL.floorOrigin.y + H) * TILE;
  return x >= x0 && x < x1 && y >= y0 && y <= y1;
}

/** True if a px point is anywhere in the hall, ledges included. */
export function inHall(x: number, y: number): boolean {
  const x0 = PIT_HALL.floorOrigin.x * TILE;
  const y0 = PIT_HALL.floorOrigin.y * TILE;
  return x >= x0 && x < x0 + W * TILE && y >= y0 && y <= y0 + H * TILE;
}

/** Where the crowd comes in: just inside the arch. */
export const hallDoorPx = (): { x: number; y: number } => tilePx(5, H - 2);

/** Ledge spots, floor tiles (west, east, then north), up to the most the ledges hold. */
const LEDGE_SPOTS: readonly (readonly [number, number])[] = [
  [0, 3],
  [0, 5],
  [0, 7],
  [0, 9],
  [0, 11],
  [W - 1, 3],
  [W - 1, 5],
  [W - 1, 7],
  [W - 1, 9],
  [W - 1, 11],
  [3, 0],
  [5, 0],
  [7, 0],
  [9, 0],
  [4, 1],
  [6, 1],
];

/** The spot of the `n`th person at the Pit in the hall, or null once the ledges are full. */
export function ledgeSpot(n: number): { x: number; y: number } | null {
  if (n >= PIT_DUELS.hallSpectators) return null;
  const s = LEDGE_SPOTS[n];
  return s ? tilePx(s[0], s[1]) : null;
}

/** Slots at the Pit, arrived, in slot order. */
export function atThePit(state: SimState): number[] {
  const crowd = state.crowd;
  if (!crowd) return [];
  const out: number[] = [];
  const idx = PIT_IDX();
  crowd.doing.forEach((d, slot) => {
    if (d && d.place === idx && d.eta === 0 && crowd.online[slot] === 1) out.push(slot);
  });
  return out;
}

/** Spots on the fighting floor where duelists wait their turn, floor tiles. */
const FLOOR_SPOTS: readonly (readonly [number, number])[] = [
  [3, 10],
  [8, 10],
  [3, 7],
  [8, 7],
  [3, 4],
  [8, 4],
];

/** The spot of the `n`th waiting duelist, on the fighting floor, or null once they are all taken. */
export function floorSpot(n: number): { x: number; y: number } | null {
  const s = FLOOR_SPOTS[n];
  return s ? tilePx(s[0], s[1]) : null;
}

/**
 * Heat rooms (POW-M8-08 part B2a, regions/04-ironvale section 8): a `hot` room drains Stamina while
 * the player stands in it, less for each piece of heat cloth gear worn. The pools system reads this
 * share: above zero, Stamina does not come back and drains by the share; zero is cool or covered.
 */
import { MINES_BALANCE } from '../content/balance/mines';
import type { RoomDef } from '../content/world/fixtures';
import { roomsOf } from '../content/world/rooms';
import { getComp, type EntityId } from './kernel/entities';
import { SUBPX } from './kernel/fixed';
import { currentRegion } from './region';
import type { SimState } from './state';

const B = MINES_BALANCE.heat;
const TILE = 16;

/** The share of the heat drain `who` takes now: 0 out of a hot room or in the full set, up to 1. */
export function heatShare(
  state: SimState,
  who: EntityId,
  rooms: readonly RoomDef[] = roomsOf(currentRegion(state)),
): number {
  const p = getComp(state.entities, who, 'pos');
  if (!p || !getComp(state.entities, who, 'avatar')) return 0;
  const tx = Math.floor(p.x / SUBPX / TILE);
  const ty = Math.floor((p.y / SUBPX - 1) / TILE);
  const room = rooms.find((r) => tx >= r.x0 && tx < r.x1 && ty >= r.y0 && ty < r.y1);
  if (!room?.hot) return 0;
  const eq = getComp(state.entities, who, 'inventory')?.equipment;
  const worn = eq ? Object.values(eq).filter((s) => s && B.cloth.includes(s.item)).length : 0;
  return Math.max(0, B.cloth.length - worn) / B.cloth.length;
}

/** Stamina the heat takes from `who` on this tick (0 off the beat, or when it takes none). */
export function heatDrain(
  state: SimState,
  who: EntityId,
  rooms: readonly RoomDef[] = roomsOf(currentRegion(state)),
): number {
  if (state.tick % B.everyTicks !== 0) return 0;
  return Math.round(heatShare(state, who, rooms) * B.drain);
}

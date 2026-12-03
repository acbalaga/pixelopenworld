import { HOUSING as H } from '../content/balance/housing';
import { PIECE_BY_ID } from '../content/furniture/pieces';
import { DAY_TICKS } from './farming';
import { INTERIORS } from '../content/world/interiors';
import { getComp, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { give } from './items';
import type { Placed } from './homeState';
import type { SimState } from './state';

/**
 * Pieces that do something when used (POW-M6-13): a planted pot grows a herb, and a trophy stand,
 * a fish tank and a bookshelf open a view of what the player has done. The views read state and
 * change nothing; only the pot gives anything.
 */

/** Ticks a pot takes to grow its herb. */
export const POT_TICKS = H.potHerbDays * DAY_TICKS;

/** The placed piece whose fixture entity is `id`, in any room. */
export function placedByEntity(state: SimState, id: EntityId): Placed | null {
  for (const room of INTERIORS)
    for (const o of state.home.rooms[room.id] ?? []) if (o.e === id) return o;
  return null;
}

/** Uses a piece. A pot with a herb ready gives it, and starts over. */
export function usePiece(state: SimState, who: EntityId, id: EntityId): void {
  const o = placedByEntity(state, id);
  const p = o ? PIECE_BY_ID[o.piece] : undefined;
  if (!o || !p) return;
  if (p.fn !== 'planter' || !p.herb) {
    emit(state.events, { type: 'pieceOpened', id, who, piece: p.id });
    return;
  }
  const since = o.t ?? state.tick;
  const left = since + POT_TICKS - state.tick;
  if (left > 0) {
    emit(state.events, { type: 'potGrowing', who, piece: p.id, ticksLeft: left });
    return;
  }
  if (!getComp(state.entities, who, 'inventory')) return;
  give(state, who, p.herb, 1, 'pot');
  o.t = state.tick;
  emit(state.events, { type: 'potHarvested', who, item: p.herb });
}

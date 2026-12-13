import { currentRegion } from './region';
import { FARMING as F } from '../content/balance/farming';
import { HOUSING as H } from '../content/balance/housing';
import { PIECE_BY_ID } from '../content/furniture/pieces';
import { HOUSES } from '../content/world/interiors';
import { roomAt } from '../content/world/rooms';
import { getComp, query, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { spendCoin } from './ledger';
import { renownIn } from './renown';
import type { SimState } from './state';

/**
 * Owning a house (POW-M6-13, design/05 Housing). Two plots stand empty in Hearthford. A player can
 * buy one, for good: `price` coin and `renown` Renown in Dawnmeadow. Nothing here reads a clock or
 * a random number.
 */

/** A kitchen garden is leased for as long as the house is the player's. */
export const FOREVER = Number.MAX_SAFE_INTEGER;

/** The interior id of house plot `plot` (1 or 2). */
export const houseRoom = (plot: number): string => HOUSES[plot - 1]?.id ?? '';

/** The house plot the player owns (1 or 2), or 0. */
export const ownedHouse = (state: SimState): number => state.home.house;

/** The index in `state.farm.plots` of kitchen garden plot `k` (0 or 1) of house plot `plot`. */
export const gardenPlot = (plot: number, k: number): number =>
  F.garden.first + (plot - 1) * F.garden.perHouse + k;

/** True if the interior is the player's own house, as opposed to the inn room. */
export const isOwnHouse = (state: SimState, room: string | undefined): boolean =>
  state.home.house > 0 && room === houseRoom(state.home.house);

/** Why `who` cannot buy house `plot` now, or null. */
export function whyNotHouse(state: SimState, who: EntityId, plot: number): string | null {
  if (!HOUSES[plot - 1]) return 'no such house';
  if (state.home.house > 0) return state.home.house === plot ? 'yours' : 'one house';
  const a = getComp(state.entities, who, 'avatar');
  if (!a) return 'no such house';
  if (renownIn(state, who, H.region) < H.renown) return 'renown';
  if (a.coin < H.price) return 'coin';
  return null;
}

/** Buys house `plot`: coin out (a sink in the ledger), the garden leased for good. */
export function buyHouse(state: SimState, who: EntityId, plot: number): boolean {
  const why = whyNotHouse(state, who, plot);
  if (why) {
    emit(state.events, { type: 'houseDenied', id: who, reason: why });
    return false;
  }
  spendCoin(state, who, H.price, 'house');
  state.home.house = plot;
  state.home.rooms[houseRoom(plot)] ??= [];
  for (let k = 0; k < F.garden.perHouse; k++) {
    const p = state.farm.plots[gardenPlot(plot, k)];
    if (p) p.paidUntil = FOREVER;
  }
  emit(state.events, { type: 'houseBought', id: who, plot });
  return true;
}

/**
 * The door of an unowned house offers it instead of opening. True if the portal may be used: the
 * door of the player's own house, any door that is not a house door, and every way out.
 */
export function houseDoorOpen(state: SimState, kind: string): boolean {
  const k = HOUSES.findIndex((h) => h.kinds.out === kind);
  return k < 0 || state.home.house === k + 1;
}

/** The house plot whose outer door is `kind`, or 0. */
export const housePlotOfDoor = (kind: string): number =>
  HOUSES.findIndex((h) => h.kinds.out === kind) + 1;

/** The door of the inn room: the stair house east of the inn. */
export const INN_STAIRS = 'fixture.innroom_stairs';

/**
 * The stair door of the inn room takes a fee, since the room is not the player's home. True if the
 * door may open: the fee is paid (a sink in the ledger), or the door is not the inn stair. Every way
 * out and every other door is free.
 */
export function payInnFee(state: SimState, who: EntityId, kind: string): boolean {
  if (kind !== INN_STAIRS) return true;
  const a = getComp(state.entities, who, 'avatar');
  if (!a) return false;
  if (a.coin < H.innFee) {
    emit(state.events, { type: 'houseDenied', id: who, reason: 'inn' });
    return false;
  }
  spendCoin(state, who, H.innFee, 'rent');
  emit(state.events, { type: 'innPaid', id: who, coin: H.innFee });
  return true;
}

const pieceOfKind = (kind: string | undefined): string | null => {
  const m = /^fixture\.furn_(.+?)(_s)?$/.exec(kind ?? '');
  return m ? (m[1] as string) : null;
};

/** The interior room id an entity stands in, or undefined outdoors. */
function roomIdOf(state: SimState, id: EntityId): string | undefined {
  const p = getComp(state.entities, id, 'pos');
  if (!p) return undefined;
  return roomAt(Math.floor(p.x / 256 / 16), Math.floor((p.y / 256 - 1) / 16), currentRegion(state))
    ?.id;
}

/**
 * How many percent longer a night's Rested lasts in bed `bed`: the bed's own bonus, plus the own
 * bed bonus if it stands in the player's house, plus the cozy bonus if a fireplace stands in the
 * same room. Only the player's own house counts, so a bed at the inn gives exactly what it did.
 */
export function restedBonusPct(state: SimState, bed: EntityId): number {
  const piece = pieceOfKind(getComp(state.entities, bed, 'fixture')?.kind);
  if (!piece || !PIECE_BY_ID[piece]) return 0;
  const roomId = roomIdOf(state, bed);
  const own =
    state.home.house > 0 && roomId !== undefined && roomId === HOUSES[state.home.house - 1]?.roomId;
  if (!own) return 0;
  let pct = H.ownBedRestedPct + (H.bedRestedPct[piece as keyof typeof H.bedRestedPct] ?? 0);
  for (const id of query(state.entities, 'fixture', 'pos'))
    if (
      pieceOfKind(getComp(state.entities, id, 'fixture')?.kind) === 'fireplace' &&
      roomIdOf(state, id) === roomId
    ) {
      pct += H.cozyRestedPct;
      break;
    }
  return pct;
}

import { currentRegion } from './region';
import { FARMING as F } from '../content/balance/farming';
import { HOUSING as H } from '../content/balance/housing';
import { PIECE_BY_ID } from '../content/furniture/pieces';
import { HOUSES, MIRAGE_WAGON } from '../content/world/interiors';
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

/**
 * The wagon in the caravan (POW-M9-07 part B) is sold like a third plot, beside a house and not in its
 * place. It is owned once its room is in the save, so the save needs no field for it.
 */
export const WAGON_PLOT = HOUSES.length + 1;
const SOLD = [...HOUSES, MIRAGE_WAGON];
export const ownsWagon = (state: SimState): boolean =>
  state.home.rooms[MIRAGE_WAGON.id] !== undefined;
/** What a plot costs, and the Renown it asks and where. */
export const offerOf = (plot: number): { price: number; renown: number; region: string } =>
  plot === WAGON_PLOT ? H.wagon : H;

/** The interior id of house plot `plot` (1 or 2), or of the wagon. */
export const houseRoom = (plot: number): string => SOLD[plot - 1]?.id ?? '';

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
  if (!SOLD[plot - 1]) return 'no such house';
  if (plot === WAGON_PLOT) {
    if (ownsWagon(state)) return 'your wagon';
  } else if (state.home.house > 0) return state.home.house === plot ? 'yours' : 'one house';
  const a = getComp(state.entities, who, 'avatar');
  if (!a) return 'no such house';
  const o = offerOf(plot);
  if (renownIn(state, who, o.region) < o.renown) return plot === WAGON_PLOT ? 'stranger' : 'renown';
  if (a.coin < o.price) return 'coin';
  return null;
}

/** Buys house `plot`: coin out (a sink in the ledger), the garden leased for good. */
export function buyHouse(state: SimState, who: EntityId, plot: number): boolean {
  const why = whyNotHouse(state, who, plot);
  if (why) {
    emit(state.events, { type: 'houseDenied', id: who, reason: why });
    return false;
  }
  spendCoin(state, who, offerOf(plot).price, 'house');
  state.home.rooms[houseRoom(plot)] ??= [];
  if (plot !== WAGON_PLOT) state.home.house = plot;
  for (let k = 0; plot !== WAGON_PLOT && k < F.garden.perHouse; k++) {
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
  const plot = housePlotOfDoor(kind);
  return plot === 0 || (plot === WAGON_PLOT ? ownsWagon(state) : state.home.house === plot);
}

/** The house plot whose outer door is `kind`, or 0. */
export const housePlotOfDoor = (kind: string): number =>
  SOLD.findIndex((h) => h.kinds.out === kind) + 1;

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
 * bed bonus if it stands in the player's house or wagon, plus the cozy bonus if a fireplace stands in the
 * same room. Only the player's own house counts, so a bed at the inn gives exactly what it did.
 */
export function restedBonusPct(state: SimState, bed: EntityId): number {
  const piece = pieceOfKind(getComp(state.entities, bed, 'fixture')?.kind);
  if (!piece || !PIECE_BY_ID[piece]) return 0;
  const roomId = roomIdOf(state, bed);
  const own =
    roomId !== undefined &&
    ((state.home.house > 0 && roomId === HOUSES[state.home.house - 1]?.roomId) ||
      (ownsWagon(state) && roomId === MIRAGE_WAGON.roomId));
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

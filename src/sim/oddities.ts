import { formFlag } from '../content/forms';
import { ODD } from '../content/lore/oddities';
import { roomAt } from '../content/world/rooms';
import { getComp, query, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { halfSee, loreFor, loreOf, seeSight } from './lore';
import type { SimState } from './state';
import { DAY_TICKS, dayIndex, dayPhase } from './time';
import { feetTile } from './tide';
import { hash01 } from './travelers/dice';

/**
 * The quiet oddities (POW-M10-06, design/08): what makes them happen, and when the player can be said to
 * have seen one. Nothing here tells the player anything.
 */

/** How much of a crowd there is, 0 to 1: all of it, until the player has asked for quiet (POW-M10-08). */
export function crowdShare(state: SimState): number {
  const k = state.lore?.keeper;
  if (!k) return 1;
  const days = state.worldTick / DAY_TICKS - k.day;
  return k.answer === 'rest'
    ? Math.max(0, k.from - days / ODD.restDays)
    : Math.min(1, k.from + days / ODD.returnDays);
}
/** True for a Traveler who no longer comes on. The one on the pier is the last to go. */
export function atRest(state: SimState, slot: number): boolean {
  const share = crowdShare(state);
  if (share >= 1) return false;
  return slot === ODD.mira.slot ? share <= 0 : hash01(state.seed, slot, 1090, 0) >= share;
}

/**
 * The answer at the last door (POW-M10-08). It is honored either way, bit by bit, and can be given again as
 * often as the player likes. Only whoever stands in that room can give it.
 */
export function answerKeeper(state: SimState, who: EntityId, answer: 'keep' | 'rest'): void {
  const p = getComp(state.entities, who, 'pos');
  if (!p || state.region !== 'undercroft') return;
  const t = feetTile(p);
  if (roomAt(t.x, t.y, 'undercroft')?.id !== KEEPER_ROOM) return;
  const from = crowdShare(state);
  const flags = getComp(state.entities, who, 'journal')?.flags;
  // Whichever it was, the last of the shapes is theirs (POW-M10-09).
  if (flags && !flags.includes(formFlag('echo'))) {
    flags.push(formFlag('echo'));
    emit(state.events, { type: 'flagSet', who, flag: formFlag('echo') });
  }
  loreFor(state).keeper = { answer, day: state.worldTick / DAY_TICKS, from };
  emit(state.events, { type: 'keeperAnswered', who, answer });
}
const KEEPER_ROOM = 'room.shut_8';

/** True for the few seconds everyone stands still, as "maintenance" begins. */
export function allStill(state: SimState): boolean {
  const from = state.worldEvents?.stillFrom;
  return from !== undefined && state.tick - from < ODD.still.ticks;
}

/** Sees what there is to see. Runs after the world events. */
export function odditiesSystem(state: SimState): void {
  for (const e of state.events.list)
    if (e.type === 'worldEventStarted' && e.kind === 'maintenance' && state.worldEvents)
      state.worldEvents.stillFrom = state.tick;
  if (state.tick % 30 !== 0 || !state.crowd) return;
  const still = allStill(state);
  const dusk = dayPhase(state.worldTick) === 'dusk' && state.region === ODD.mira.region;
  if (!still && !dusk) return;
  for (const who of query(state.entities, 'avatar', 'pos')) {
    const p = getComp(state.entities, who, 'pos')!;
    const near = (id: number, tiles: number): boolean => {
      const q = getComp(state.entities, id, 'pos');
      return !!q && Math.hypot(q.x - p.x, q.y - p.y) < tiles * 4096;
    };
    if (still) {
      const n = [...state.crowd.ents.keys()].filter((id) => near(id, ODD.still.seenTiles)).length;
      if (n >= ODD.still.few) seeSight(state, who, 'still');
    }
    const mira = state.crowd.entOf[ODD.mira.slot] ?? -1;
    if (dusk && mira >= 0 && near(mira, ODD.mira.seenTiles))
      halfSee(state, who, 'mira', ODD.mira.days, dayIndex(state.worldTick));
  }
}

/** True once a story would be told again: the first time, and then not for a good while. */
export function storyOpen(state: SimState, slot: number): boolean {
  const last = loreOf(state).told[slot];
  return last === undefined || dayIndex(state.worldTick) - last >= ODD.storyAgainDays;
}

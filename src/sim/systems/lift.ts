/**
 * Mine lifts (POW-M8-07 part C). A lift is a cage at each end of a shaft and a call lever beside
 * each. The end whose fixture is `open` has the cage. Stepping into it rides to the other end. Where
 * the cage is away its gate is shut, and the lever brings it. Which end has the cage is fixture
 * state, saved as a chunk delta like a gate's. A ride or a call under way is not saved: a save made
 * on a ride resumes in the cage at the end it left, and the ride starts again.
 */
import { MINES_BALANCE as B } from '../../content/balance/mines';
import { FIXTURES } from '../../content/world/fixtures';
import { getComp, isAlive, query, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { px } from '../kernel/fixed';
import { arriveAt, loadedIn, stepsInto } from '../doorstep';
import type { SimState } from '../state';
import { movedRooms, portalTarget, roomOfPos } from './fixtures';
import { fixtureOfKind, setCage, type LiftState } from './liftCage';

const TILE = 16;

/** Once per tick, after the fixtures system. */
export function liftSystem(state: SimState): void {
  const lift = state.lift;
  if (lift?.arrived && setCage(state, lift.arrived, true)) lift.arrived = undefined;
  if (lift?.call && state.tick >= lift.call.until) {
    const { who, to } = lift.call;
    const other = FIXTURES[to]?.to;
    if (other) setCage(state, other, false);
    if (!setCage(state, to, true)) lift.arrived = to;
    const lever = fixtureOfKind(state, `${to}_lever`);
    const f = lever === null ? undefined : getComp(state.entities, lever, 'fixture');
    if (f) f.open = false;
    lift.call = undefined;
    emit(state.events, { type: 'liftArrived', who, to });
  }
  if (lift?.ride) return ride(state, lift);
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    const def = f ? FIXTURES[f.kind] : undefined;
    const p = getComp(state.entities, id, 'pos');
    if (!f?.open || def?.type !== 'lift' || !def.to || !p) continue;
    // The far end's ground must be in, so the avatar never lands where there is none.
    if (!portalTarget(state, def.to)) continue;
    // The cage is being called away to the other end.
    if (state.lift?.call?.to === def.to) continue;
    for (const who of query(state.entities, 'avatar', 'pos')) {
      const q = getComp(state.entities, who, 'pos');
      if (!q || getComp(state.entities, who, 'fighter')?.state === 'dead') continue;
      // Just set down here: the cage stays shut until they walk clear or mean it (POW-M8-32).
      // One saved on a ride is in it already, and rides on.
      const middle = { x: p.x, y: p.y - px(TILE / 2) };
      if (!loadedIn(state, who, middle) && !stepsInto(state, who, middle)) continue;
      (state.lift ??= {}).ride = {
        who,
        from: f.kind,
        to: def.to,
        start: state.tick,
        until: state.tick + B.lift.rideTicks,
      };
      emit(state.events, { type: 'liftStarted', id, who });
      return;
    }
  }
}

/** Holds the rider in the cage, and sets them down a step out of it at the far end. */
function ride(state: SimState, lift: LiftState): void {
  const r = lift.ride;
  if (!r) return;
  const q = isAlive(state.entities, r.who) ? getComp(state.entities, r.who, 'pos') : undefined;
  if (!q || getComp(state.entities, r.who, 'fighter')?.state === 'dead') {
    lift.ride = undefined;
    return;
  }
  const v = getComp(state.entities, r.who, 'vel');
  if (v) {
    v.x = 0;
    v.y = 0;
  }
  const here = portalTarget(state, r.from);
  if (here) {
    q.x = here.x;
    q.y = here.y - px(TILE / 2);
  }
  const dest = portalTarget(state, r.to);
  if (state.tick < r.until || !dest) return;
  const off = FIXTURES[r.to]?.arrive ?? [0, 0];
  const from = roomOfPos(state, q.x, q.y);
  q.x = dest.x + px(off[0]);
  q.y = dest.y - px(TILE / 2) + px(off[1]);
  arriveAt(state, r.who);
  setCage(state, r.from, false);
  if (!setCage(state, r.to, true)) lift.arrived = r.to;
  lift.ride = undefined;
  emit(state.events, { type: 'liftArrived', who: r.who, to: r.to });
  movedRooms(state, r.who, from);
}

/** How far along a ride is, 0 to 1, or null when `who` rides none. For the picture. */
export function rideProgress(state: SimState, who: EntityId): number | null {
  const r = state.lift?.ride;
  if (!r || r.who !== who) return null;
  return Math.min(1, (state.tick - r.start) / Math.max(1, r.until - r.start));
}

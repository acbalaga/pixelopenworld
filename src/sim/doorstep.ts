/**
 * Stepping through a door once (POW-M8-32). Every way that moves the avatar (a doorway, a region
 * crossing, a lift, a trip, a load) sets it down a step or two from the way back, so a stick still
 * held, or the smallest nudge, used to send it straight back through.
 *
 * An arrival starts a doorstep. While it lasts, the ways close to it stay shut: they stop the avatar
 * as a wall does. It ends when the avatar has walked clear of where it arrived. So that nobody is
 * ever kept in, a shut way also opens for someone who means it: the stick let go or turned round
 * since the arrival, then held against the doorway for a moment.
 */
import { MOVEMENT as M } from '../content/balance/movement';
import { WORLD_TUNABLES as W } from '../content/balance/world';
import { getComp, query, type EntityId } from './kernel/entities';
import { px, SUBPX, type Direction, type Vec } from './kernel/fixed';
import type { SimState } from './state';
import { overlapsSolid } from './systems/collision';

export interface Doorstep {
  /** Where the avatar arrived, sub-pixel units. */
  at: Vec;
  /** Where it stood this tick and the one before, to be put back to when a shut way stops it. */
  last: Vec;
  prev: Vec;
  /** Which way the stick was held on arrival, or null. */
  heading: Direction | null;
  /** The stick was let go or turned round since. */
  fresh: boolean;
  /** Ticks in a row the stick has been held against a shut way, and the last of them. */
  pushed: number;
  tick: number;
  /**
   * Began with a load, as every arrival in another region does. A lift ride cut short by the save
   * goes on by itself, and a crossing waits for the stick to be let go however far they walk: two
   * regions do not share a compass, so holding on can lead straight back.
   */
  loaded?: true;
}

/** Starts a doorstep where `who` stands now. Call after moving an avatar anywhere it did not walk. */
export function arriveAt(state: SimState, who: EntityId, loaded = false): void {
  const p = getComp(state.entities, who, 'pos');
  const a = getComp(state.entities, who, 'avatar');
  if (!p || !a) return;
  (state.doorsteps ??= {})[who] = {
    at: { x: p.x, y: p.y },
    last: { x: p.x, y: p.y },
    prev: { x: p.x, y: p.y },
    heading: loaded ? null : a.intent,
    // A load has not seen the stick yet. The first tick says whether it is held.
    fresh: !loaded && a.intent === null,
    pushed: 0,
    tick: -1,
    ...(loaded ? { loaded } : {}),
  };
}

const isClear = (d: Doorstep, p: Vec): boolean =>
  Math.hypot(p.x - d.at.x, p.y - d.at.y) > W.doorClearPx * SUBPX;

/** Once per tick, before any way is asked: ends the doorsteps walked clear of, and reads the stick. */
export function doorstepSystem(state: SimState): void {
  if (!state.doorsteps) return;
  for (const who of query(state.entities, 'avatar', 'pos')) {
    const d = state.doorsteps[who];
    const p = getComp(state.entities, who, 'pos');
    const a = getComp(state.entities, who, 'avatar');
    if (!d || !p || !a) continue;
    d.prev = d.last;
    d.last = { x: p.x, y: p.y };
    if (a.intent === null) d.fresh = true;
    else if (d.heading === null) d.heading = a.intent;
    else {
      const turn = Math.abs(a.intent - d.heading);
      if (Math.min(turn, 8 - turn) >= 2) d.fresh = true;
    }
    if (isClear(d, p) && (d.fresh || !d.loaded)) delete state.doorsteps[who];
  }
}

const inside = (q: Vec, c: Vec): boolean =>
  Math.abs(q.x - c.x) <= W.portalRadius * SUBPX && Math.abs(q.y - c.y) <= W.portalRadius * SUBPX;

/**
 * Whether `who` goes through the way whose tile center is `c` this tick: they are in it, and it is
 * open to them. A way that is shut to them stops them at its edge. `cross` says that it leads to
 * another region.
 */
export function stepsInto(state: SimState, who: EntityId, c: Vec, cross = false): boolean {
  const q = getComp(state.entities, who, 'pos');
  if (!q || !inside(q, c)) return false;
  const d = state.doorsteps?.[who];
  if (!d || (!cross && isClear(d, q))) return true;
  if (getComp(state.entities, who, 'avatar')?.intent == null) d.pushed = 0;
  else if (d.fresh && d.tick !== state.tick) {
    d.pushed = d.tick === state.tick - 1 ? d.pushed + 1 : 1;
    d.tick = state.tick;
  }
  if (d.pushed >= W.doorPushTicks) return true;
  // Already in it (a save made in the doorway): free to walk out.
  if (!inside(d.prev, c)) stopAt(state, d, q, c);
  return false;
}

/** Whether `who` was in the way at `c` when the game was loaded, and still is. */
export function loadedIn(state: SimState, who: EntityId, c: Vec): boolean {
  const q = getComp(state.entities, who, 'pos');
  const d = state.doorsteps?.[who];
  return d?.loaded === true && inside(d.at, c) && q !== undefined && inside(q, c);
}

/** Puts `q` back out of the way at `c`, sliding along its edge where there is room to. */
function stopAt(state: SimState, d: Doorstep, q: Vec, c: Vec): void {
  const free = (t: Vec): boolean =>
    !inside(t, c) &&
    !(
      state.world &&
      overlapsSolid(state.world, {
        x: t.x - px(M.bodyW / 2),
        y: t.y - px(M.bodyH),
        w: px(M.bodyW),
        h: px(M.bodyH),
      })
    );
  const to =
    [
      { x: q.x, y: d.prev.y },
      { x: d.prev.x, y: q.y },
    ].find(free) ?? d.prev;
  q.x = to.x;
  q.y = to.y;
  d.last = { x: q.x, y: q.y };
}

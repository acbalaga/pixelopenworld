/**
 * Walks every creature that has a round (POW-M9-03 part A), just before the creatures' minds. One in
 * a fight leaves its round and takes it up again where it left it; the Sexton (`treads`) never does.
 * Following a treader one step behind, unseen, for long enough puts it to rest: it finds its niche.
 */
import { MIRE } from '../../content/balance/mire';
import { findCreature } from '../../content/registry';
import { centerPx } from '../combat/fighter';
import { len } from '../combat/geometry';
import { facingOf, hitAngle256 } from '../combat/guard';
import { getComp, isAlive, query, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { px } from '../kernel/fixed';
import { placeOn, roundOf, roundTicks } from '../rounds';
import { pointsOf } from '../skills';
import type { SimState } from '../state';
import { tapOpen } from '../taps';
import { litFor } from './dungeon';

const B = MIRE.rounds;
const S = MIRE.sexton;

/** The journal flag that following a creature to its niche sets. */
export const followedFlag = (creature: string): string => `followed:${creature}`;

/** A wall or a pillar stands on the straight line between two points, px. */
function walled(state: SimState, a: { x: number; y: number }, b: { x: number; y: number }) {
  if (!state.world) return false;
  const n = Math.max(1, Math.ceil(len({ x: b.x - a.x, y: b.y - a.y }) / 6));
  for (let i = 1; i < n; i++) {
    const x = Math.floor((a.x + ((b.x - a.x) * i) / n) / 16);
    const y = Math.floor((a.y + ((b.y - a.y) * i) / n) / 16);
    if (state.world.solidAt(x, y) !== 0) return true;
  }
  return false;
}

/** Whether a walker sees `who`: inside the cone ahead of it, near enough for the light, no wall between. */
function sees(state: SimState, by: EntityId, who: EntityId): boolean {
  const me = centerPx(state, by);
  const at = centerPx(state, who);
  if (!me || !at || hitAngle256(facingOf(state, by), me, at) < B.cos256) return false;
  const d = len({ x: at.x - me.x, y: at.y - me.y });
  if (d > B.sightPx || (d > B.darkPx && !litFor(state, who))) return false;
  return !walled(state, me, at);
}

export function roundsSystem(state: SimState): void {
  for (const id of query(state.entities, 'ai', 'fighter', 'pos')) {
    const round = roundOf(state, id);
    const ai = getComp(state.entities, id, 'ai');
    const f = getComp(state.entities, id, 'fighter');
    const pos = getComp(state.entities, id, 'pos');
    if (!round || !ai || !f || !pos || !isAlive(state.entities, id)) continue;
    const runs = (state.rounds ??= {});
    const lampOut = (): boolean => !!round.alt && !tapOpen(state, round.alt.lamp);
    const run = (runs[id] ??= { alt: lampOut(), t: 0, sees: [] });
    run.sees = query(state.entities, 'avatar', 'pos').filter((a) => sees(state, id, a));
    const treads = findCreature(ai.creature)?.treads === true;
    keepWatch(state, id, ai.target !== null, run.sees);
    if (f.state !== 'idle' || f.hitstop > 0) continue;
    if (!treads && (ai.target !== null || (ai.state !== 'idle' && ai.state !== 'wander'))) continue;
    // Round again: from the first point it takes the walk the lamp says.
    const path = (): typeof round.path => (run.alt && round.alt ? round.alt.path : round.path);
    run.t += treads ? 1 + (ai.phase * S.phasePct) / 100 : 1;
    if (run.t >= roundTicks(path())) {
      run.t = 0;
      roundDone(state, id, ai.creature);
    }
    if (run.t < 1.5) run.alt = lampOut();
    const at = placeOn(path(), run.t);
    pos.x = px(at.x * 16 + 8);
    pos.y = px(at.y * 16 + 14);
    ai.home = { x: pos.x, y: pos.y };
    ai.heading = at.heading;
    if (ai.state === 'wander') ai.state = 'idle';
    if (treads) follow(state, id, ai.creature);
  }
}

/**
 * Watching a whole round (POW-M9-03 part B, a hidden quest): from the moment a walker sets out till it
 * is back, near enough to follow it by eye and never seen. Losing it, or being seen, spoils that round.
 */
function keepWatch(state: SimState, id: EntityId, hunting: boolean, by: readonly EntityId[]): void {
  const on = state.roundWatch;
  if (!on) return;
  for (const a of query(state.entities, 'avatar', 'pos'))
    if (on[`${a}:${id}`] && (hunting || by.includes(a) || !inView(state, id, a)))
      delete on[`${a}:${id}`];
}

function inView(state: SimState, id: EntityId, who: EntityId): boolean {
  const me = centerPx(state, id);
  const at = centerPx(state, who);
  return !!me && !!at && len({ x: at.x - me.x, y: at.y - me.y }) <= B.watchPx;
}

/** A walker is back where it began: whoever watched it all the way has seen one round, and may start on the next. */
function roundDone(state: SimState, id: EntityId, kind: string): void {
  const on = (state.roundWatch ??= {});
  for (const a of query(state.entities, 'avatar', 'pos')) {
    const key = `${a}:${id}`;
    if (on[key]) emit(state.events, { type: 'roundWatched', who: a, id, kind });
    if (inView(state, id, a)) on[key] = true;
    else delete on[key];
  }
}

/** Counts the ticks an avatar with the skill keeps one step behind a treader, out of its sight. */
function follow(state: SimState, id: EntityId, creature: string): void {
  const me = centerPx(state, id);
  if (!me) return;
  for (const a of query(state.entities, 'avatar', 'pos')) {
    const at = centerPx(state, a);
    const n = (state.following ??= {});
    if (!at || pointsOf(state, a, S.follow.skill) < S.follow.points) continue;
    const behind =
      hitAngle256(facingOf(state, id), me, at) <= -128 &&
      len({ x: at.x - me.x, y: at.y - me.y }) <= S.follow.px;
    const was = n[a] ?? 0;
    n[a] = behind ? was + 1 : Math.max(0, was - 2);
    if (behind && was === 30)
      emit(state.events, { type: 'followed', who: a, creature, done: false });
    if (n[a] < S.follow.ticks) continue;
    n[a] = 0;
    const flags = getComp(state.entities, a, 'journal')?.flags;
    if (flags && !flags.includes(followedFlag(creature))) flags.push(followedFlag(creature));
    emit(state.events, { type: 'followed', who: a, creature, done: true });
  }
}

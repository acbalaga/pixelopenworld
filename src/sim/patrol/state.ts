import { getComp, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import type { SimState } from '../state';

/**
 * Patrol's switch (POW-M7-06), kept apart from its rules so combat can ask whether Patrol drives
 * the avatar without pulling them in.
 */

/** Is Patrol driving this avatar? */
export function isPatrolling(state: SimState, who: EntityId): boolean {
  return state.automation.patrol.zone !== null && !!getComp(state.entities, who, 'avatar');
}

/** Stops Patrol and says why. Does nothing when it is off. */
export function stopPatrol(state: SimState, who: EntityId, why: string): void {
  const p = state.automation.patrol;
  if (p.zone === null) return;
  p.zone = null;
  p.stop = why;
  p.low = 0;
  emit(state.events, { type: 'patrolStopped', who, why });
}

/** Ticks a blow that stopped Patrol keeps the avatar at 1 Health: a second to take over. */
export const GUARD_TICKS = 30;

/**
 * The lowest a blow can leave `who`: 1 while Patrol drives it, else 0. The avatar never falls
 * under Patrol: a blow that reaches the floor stops it, and blows leave 1 for a second more.
 */
export function patrolFloor(state: SimState, who: EntityId, hpAfter: number): number {
  if (hpAfter >= 1 || !getComp(state.entities, who, 'avatar')) return 0;
  const p = state.automation.patrol;
  if (p.zone === null) return state.tick < p.guard ? 1 : 0;
  stopPatrol(state, who, 'hurt');
  p.guard = state.tick + GUARD_TICKS;
  return 1;
}

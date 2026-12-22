/**
 * A mine lift's two cages and their levers (POW-M8-07 part C). The rides are in `lift.ts`. Apart
 * from it so the fixtures system can pull a lever without importing the ride back.
 */
import { MINES_BALANCE as B } from '../../content/balance/mines';
import { FIXTURES } from '../../content/world/fixtures';
import { getComp, query, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import type { SimState } from '../state';

export function fixtureOfKind(state: SimState, kind: string): EntityId | null {
  for (const id of query(state.entities, 'fixture')) {
    if (getComp(state.entities, id, 'fixture')?.kind === kind) return id;
  }
  return null;
}

/** Lifts at work. Transient. */
export interface LiftState {
  ride?: { who: EntityId; from: string; to: string; start: number; until: number } | undefined;
  call?: { who: EntityId; to: string; until: number } | undefined;
  /** An end the cage has reached whose chunk has not placed its fixture yet. */
  arrived?: string | undefined;
}

/** Stands the cage at an end, or takes it away and shuts the gate. False if the end is not placed. */
export function setCage(state: SimState, kind: string, here: boolean): boolean {
  const id = fixtureOfKind(state, kind);
  const f = id === null ? undefined : getComp(state.entities, id, 'fixture');
  if (id === null || !f) return false;
  f.open = here;
  const body = getComp(state.entities, id, 'body');
  if (body) body.solid = !here;
  return true;
}

/** The context button on a call lever: brings the cage, unless it is here or on its way. */
export function useLever(state: SimState, who: EntityId, id: EntityId): void {
  const f = getComp(state.entities, id, 'fixture');
  const kind = f ? FIXTURES[f.kind]?.lift : undefined;
  const cage = kind ? fixtureOfKind(state, kind) : null;
  if (!f || !kind || cage === null) return;
  const lift = (state.lift ??= {});
  if (lift.ride || lift.call) return;
  if (getComp(state.entities, cage, 'fixture')?.open) {
    emit(state.events, { type: 'liftHere', id: cage, who });
    return;
  }
  f.open = true;
  lift.call = { who, to: kind, until: state.tick + B.lift.callTicks };
  emit(state.events, { type: 'liftCalled', id: cage, who });
}

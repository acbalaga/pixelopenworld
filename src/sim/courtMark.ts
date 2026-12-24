/**
 * The Bog Court's mark (POW-M9-03 part A, regions/05-sunken-mire section 8): a curse you pass on. It
 * sits on one body and bites when its time runs out. A blow hands it to whoever is struck, a totem
 * holds it, and some gates open only to its carrier. Transient: a load finds nobody marked.
 */
import { MIRE } from '../content/balance/mire';
import { FIXTURES } from '../content/world/fixtures';
import { getComp, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import type { SimState } from './state';

const B = MIRE.mark;

/** Who carries the mark, and the tick it bites. */
export interface CourtMark {
  who: EntityId;
  until: number;
  /** Ticks it had when it was set, for the ring that shows what is left. */
  of: number;
}

export const isMarked = (state: SimState, who: EntityId): boolean => state.mark?.who === who;

/** Sets the mark on someone, with a full span or the shorter one of a mark handed on. */
export function setMark(state: SimState, who: EntityId, passed = false): void {
  const of = passed ? B.passedTicks : B.ticks;
  state.mark = { who, until: state.tick + of, of };
  emit(state.events, { type: 'mark', who, step: passed ? 'passed' : 'set' });
}

/** Touches a brand or a totem. */
export function touchMark(state: SimState, who: EntityId, id: EntityId): void {
  const f = getComp(state.entities, id, 'fixture');
  const role = f ? FIXTURES[f.kind]?.markRole : undefined;
  if (!f || !role) return;
  if (role === 'brand') return setMark(state, who);
  if (isMarked(state, who)) {
    // The totem takes it and holds it, for as long as it takes.
    state.mark = undefined;
    f.open = true;
    emit(state.events, { type: 'mark', who, step: 'held' });
  } else if (f.open) {
    f.open = false;
    setMark(state, who);
  } else emit(state.events, { type: 'denied', id: who, reason: 'requires' });
}

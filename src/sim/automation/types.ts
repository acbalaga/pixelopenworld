import type { Quality } from '../../content/items/types';
import type { EntityId } from '../kernel/entities';
import type { Routine, RoutineStop } from '../automationState';
import type { SimState } from '../state';

/** One unit of a Routine's work: what it takes from the store, and what it puts there. */
export interface UnitPlan {
  inputs: readonly { item: string; qty: number }[];
  outputs: readonly { item: string; qty: number; q?: Quality }[];
  /** The tool kind it wears, if it uses one. */
  tool?: string;
}

/** A unit that cannot be made, and why. */
export interface UnitStop {
  stop: RoutineStop;
  reason?: string;
}

export type Unit = UnitPlan | UnitStop;

/**
 * The rules of one family of activities. `k` is the index of the unit being made, so the dice are
 * repeatable whatever the span. `q` is the quality the Routine would make (0 to 2).
 */
export type ActivityImpl = (
  state: SimState,
  who: EntityId,
  routine: Routine,
  k: number,
  q: number,
) => Unit;

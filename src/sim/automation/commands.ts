import { WORKERS as W } from '../../content/balance/automation';
import { getComp, type EntityId } from '../kernel/entities';
import type { SimState } from '../state';
import { stationOf } from '../crafting';
import { pointsOf } from '../skills';
import { held, take } from './places';
import { startRoutine, stopRoutine } from './routine';
import { addGolem, enlistCompanion, payHand, upgradeWorker, workerOf } from './workers';

/**
 * What the player can ask of the workers (POW-M7-03). The Routines tab (M7-09) sends these. Hands
 * are hired and claims bought through Edda's talk (dialogue effects), not here.
 */
export interface WorkCommand {
  type: 'work';
  op: 'pay' | 'enlist' | 'golem' | 'upgrade' | 'dismiss' | 'assign' | 'unassign';
  worker?: number;
  companion?: number;
  days?: number;
  activity?: string;
  place?: string;
  routine?: number;
}

/** Applies a work command for `who`. Anything not allowed does nothing. */
export function workCommand(state: SimState, who: EntityId, c: WorkCommand): void {
  switch (c.op) {
    case 'pay':
      if (c.worker !== undefined && c.days !== undefined) payHand(state, who, c.worker, c.days);
      return;
    case 'enlist':
      if (c.companion !== undefined) enlistCompanion(state, c.companion);
      return;
    case 'golem':
      buildGolem(state, who);
      return;
    case 'upgrade':
      if (c.worker !== undefined) upgradeWorker(state, who, c.worker);
      return;
    case 'dismiss': {
      const a = state.automation;
      const w = c.worker === undefined ? undefined : workerOf(state, c.worker);
      // The clerk and a worker on a Routine stay until they are unassigned.
      if (!w || w.role === 'clerk' || a.routines.some((r) => r.worker === w.id)) return;
      a.workers = a.workers.filter((x) => x.id !== w.id);
      return;
    }
    case 'assign':
      if (c.worker !== undefined && c.activity && c.place)
        startRoutine(state, who, c.worker, c.activity, c.place);
      return;
    case 'unassign': {
      const r = state.automation.routines.find((x) => x.id === c.routine);
      const w = r ? workerOf(state, r.worker) : undefined;
      if (r && w?.role !== 'clerk') stopRoutine(state, r.id);
      return;
    }
  }
}

/**
 * Builds a golem at a tinker bench from raw materials (Design Query: the specified recipe has 9
 * ingredient units, the crafting step takes 1 to 4, so the bench takes the stock directly).
 */
function buildGolem(state: SimState, who: EntityId): void {
  const inv = getComp(state.entities, who, 'inventory');
  const bench = stationOf(state, who);
  if (!inv || bench?.craft !== 'tinkering') return;
  if (pointsOf(state, who, 'tinkering') < W.golem.tinkering) return;
  const need = Object.entries(W.golemRecipe);
  if (need.some(([item, qty]) => held(inv.slots, item) < qty)) return;
  for (const [item, qty] of need) take(inv.slots, item, qty);
  addGolem(state);
}

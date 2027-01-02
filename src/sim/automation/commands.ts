import { WORKERS as W } from '../../content/balance/automation';
import { getComp, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import type { SimState } from '../state';
import { stationOf } from '../crafting';
import { pointsOf } from '../skills';
import { startCaravan, type CaravanLoad } from './caravan';
import { emptyCrate, moveCrate } from './crate';
import { payHands } from './hands';
import { held, take } from './places';
import { startRoutine, stopRoutine } from './routine';
import { addGolem, enlistCompanion, payHand, upgradeWorker, workerOf } from './workers';

/**
 * What the player can ask of the workers (POW-M7-03). The Routines tab (M7-09) sends these. Hands
 * are hired and claims bought through Edda's talk (dialogue effects), not here.
 */
export interface WorkCommand {
  type: 'work';
  op:
    | 'pay'
    | 'enlist'
    | 'golem'
    | 'upgrade'
    | 'dismiss'
    | 'assign'
    | 'unassign'
    | 'crate'
    | 'emptyCrate'
    | 'payAll'
    | 'caravan';
  worker?: number;
  companion?: number;
  days?: number;
  activity?: string;
  place?: string;
  routine?: number;
  /** `crate` (M7-20): the claim's place name, which way the stack goes, and its slot. */
  dir?: 'in' | 'out';
  slot?: number;
  /** `caravan` (POW-M11-09): the two ends, and what to take along. */
  from?: string;
  to?: string;
  load?: CaravanLoad;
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
    case 'caravan': {
      if (c.worker === undefined || !c.from || !c.to) return;
      const r = startCaravan(state, who, c.worker, c.from, c.to, c.load ?? []);
      if (typeof r === 'string') emit(state.events, { type: 'caravanDenied', who, why: r });
      return;
    }
    case 'crate':
      if (c.place?.startsWith('claim:') && c.dir && c.slot !== undefined)
        moveCrate(state, who, c.place.slice(6), c.dir, c.slot);
      return;
    case 'emptyCrate':
      if (c.place?.startsWith('claim:')) emptyCrate(state, who, c.place.slice(6));
      return;
    case 'payAll':
      payHands(state, who);
      return;
    case 'unassign': {
      const r = state.automation.routines.find((x) => x.id === c.routine);
      const w = r ? workerOf(state, r.worker) : undefined;
      if (r && w?.role !== 'clerk') stopRoutine(state, who, r.id);
      return;
    }
  }
}

/** Joins a frame, limbs and a core into a golem, at a tinker bench with Tinkering 15. */
function buildGolem(state: SimState, who: EntityId): void {
  const inv = getComp(state.entities, who, 'inventory');
  const bench = stationOf(state, who);
  if (!inv || bench?.craft !== 'tinkering') return;
  if (pointsOf(state, who, 'skill.tinkering') < W.golem.tinkering) return;
  if (W.golemParts.some((item) => held(inv.slots, item) < 1)) return;
  for (const item of W.golemParts) take(inv.slots, item, 1);
  addGolem(state);
}

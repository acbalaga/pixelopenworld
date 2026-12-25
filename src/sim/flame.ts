/**
 * The carried flame (POW-M9-05, regions/06-frostspine section 8, the Pilgrims' Way): lit at a shrine,
 * given to a brazier, taken from one that burns. It keeps its carrier warm and lights the dark. Wind
 * and water put it out. Transient: a load finds nobody carrying it.
 */
import { FROST } from '../content/balance/frost';
import { FIXTURES } from '../content/world/fixtures';
import { getComp, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import type { SimState } from './state';

export const carriesFlame = (state: SimState, who: EntityId): boolean => state.flame === who;

export function flameOut(state: SimState, who: EntityId): void {
  if (!carriesFlame(state, who)) return;
  state.flame = undefined;
  emit(state.events, { type: 'flame', who, step: 'out' });
}

/** Touches a shrine or a brazier. */
export function touchFlame(state: SimState, who: EntityId, id: EntityId): void {
  const f = getComp(state.entities, id, 'fixture');
  const def = f ? FIXTURES[f.kind] : undefined;
  if (!f || !def?.flame) return;
  const carried = carriesFlame(state, who);
  if (!carried && (def.flame === 'shrine' || f.open)) {
    state.flame = who;
    emit(state.events, { type: 'flame', who, step: 'taken' });
  } else if (carried && def.flame === 'brazier') {
    // Lit again before it has burnt down, it burns its full time from now.
    const was = f.open;
    f.open = true;
    if (def.runs) f.until = state.worldTick + def.runs;
    if (!was) emit(state.events, { type: 'switchChanged', id, on: true });
    emit(state.events, { type: 'flame', who, step: 'given' });
    // A hearth that remembers the flame it was given (POW-M9-05 part B).
    const flags = getComp(state.entities, who, 'journal')?.flags;
    if (def.setsFlag && flags && !flags.includes(def.setsFlag)) {
      flags.push(def.setsFlag);
      emit(state.events, { type: 'flagSet', who, flag: def.setsFlag });
    }
  } else if (!carried) emit(state.events, { type: 'denied', id: who, reason: 'requires' });
}

/** Points a second a carried flame keeps off its carrier. */
export const flameKeeps = (state: SimState, who: EntityId): number =>
  carriesFlame(state, who) ? FROST.flame.keeps : 0;

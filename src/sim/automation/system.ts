import { AUTOMATION as A } from '../../content/balance/automation';
import { query } from '../kernel/entities';
import { emit } from '../kernel/events';
import type { SimState } from '../state';
import { advanceRoutine } from './routine';

/**
 * The online step of every Routine (POW-M7-02): once a second, each Routine is moved from where it
 * was to now at full efficiency. Offline gaps are settled by `settle` (M7-07) through the same
 * function, so playing and closing the game make the same goods apart from the efficiency.
 */
export function automationSystem(state: SimState): void {
  // Asleep is away: the span settles at the offline efficiency on waking (M7-14).
  if (
    state.automation.sleep ||
    state.automation.routines.length === 0 ||
    state.tick % A.stepTicks !== 0
  )
    return;
  const who = query(state.entities, 'avatar')[0];
  if (who === undefined) return;
  for (const r of [...state.automation.routines]) {
    const was = r.state;
    advanceRoutine(state, who, r, r.at, state.tick);
    if (was === 'running' && r.state !== 'running')
      emit(state.events, { type: 'workStopped', worker: r.worker });
  }
}

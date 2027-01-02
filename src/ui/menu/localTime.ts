import type { SimState } from '../../sim/state';
import { localMinute } from '../../sim/travelers/schedule';

/** The player's own time of day, in minutes, as the Travelers keep it. */
export const nowMin = (state: SimState): number =>
  state.clock ? localMinute(state.clock.nowMs, state.clock.tzOffsetMin) : 0;

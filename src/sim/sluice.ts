import { SLUICE } from '../content/balance/dungeons';
import { FIXTURES } from '../content/world/fixtures';
import { getComp, query } from './kernel/entities';
import type { SimState } from './state';
import { TIDE_HALF_TICKS, tideHeight } from './tide';
import { TileWorld } from './world/world';

/** Ticks a thrown sluice holds the water. */
export const SLUICE_HOLD_TICKS = SLUICE.holdTurns * TIDE_HALF_TICKS;

/** The held water of a thrown sluice: its rows and the height it holds, or null while none is held. */
export function sluiceHold(state: SimState): { y0: number; y1: number; height: number } | null {
  for (const id of query(state.entities, 'fixture')) {
    const f = getComp(state.entities, id, 'fixture');
    const rule = f ? FIXTURES[f.kind]?.sluice : undefined;
    if (!f || !rule || !f.open || f.until === undefined || state.worldTick >= f.until) continue;
    return {
      y0: rule.rows[0],
      y1: rule.rows[1],
      // The level the water stood at when the sluice was thrown.
      height: tideHeight(f.until - SLUICE_HOLD_TICKS),
    };
  }
  return null;
}

/** Runs before the tide system: sets the loaded world's held rows, so every query this tick agrees. */
export function sluiceSystem(state: SimState): void {
  const w = state.world;
  if (w instanceof TileWorld) w.hold = sluiceHold(state);
}

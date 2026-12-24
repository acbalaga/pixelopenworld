import { MIRE } from '../../content/balance/mire';
import { getComp, query } from '../kernel/entities';
import { emit } from '../kernel/events';
import { SUBPX } from '../kernel/fixed';
import { badWaterAt, badWaterProof, rippling, wadingAt } from '../mireWater';
import { hasStatus } from '../mods';
import type { SimState } from '../state';
import { applyStatus, drain } from '../statuses';
import { onStilts, stepDown } from '../stilts';
import { isSwimming } from '../swim';
import { feetTile } from '../tide';

/** Runs after movement: ripples, doses of bad water, and stilts that have met deep water or a saddle. */
export function mireSystem(state: SimState): void {
  for (const id of query(state.entities, 'avatar', 'pos', 'fighter')) {
    const f = getComp(state.entities, id, 'fighter');
    const p = getComp(state.entities, id, 'pos');
    if (!f || !p) continue;
    if (f.state === 'dead') {
      stepDown(state, id, false);
      continue;
    }
    if (
      onStilts(state, id) &&
      (state.boats?.aboard || state.taming?.mounted || state.crossing || isSwimming(state, id))
    )
      stepDown(state, id, false);
    if (state.dive?.who === id) continue;
    const t = feetTile(p);
    if (!wadingAt(state, t.x, t.y)) continue;
    if (state.tick % MIRE.wade.rippleEvery === 0 && rippling(state, id))
      emit(state.events, { type: 'ripple', who: id, x: p.x / SUBPX, y: p.y / SUBPX });
    if (state.tick % MIRE.bad.every !== 0) continue;
    if (badWaterAt(state, t.x, t.y) && !badWaterProof(state, id)) {
      if (!hasStatus(state, id, 'poisoned')) emit(state.events, { type: 'badWater', who: id });
      applyStatus(state, id, 'poisoned', -1, { ticks: MIRE.bad.statusTicks });
      const max = getComp(state.entities, id, 'pools')?.hpMax ?? 0;
      drain(state, id, Math.ceil((max * MIRE.bad.dosePct) / 100), -1, 'status.poisoned');
    }
  }
}

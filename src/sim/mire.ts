import { MIRE } from '../content/balance/mire';
import { TIME } from '../content/balance/time';
import { getComp, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { badWaterAt } from './mireWater';
import type { SimState } from './state';
import { onStilts, stepDown } from './stilts';
import { feetTile } from './tide';

/** What people do in Sunken Mire's water (POW-M9-02): antidotes, stilts and the cleanser. */

/** An antidote was drunk: the bad water does nothing for a while. */
export function drankAntidote(state: SimState, who: EntityId, item: string): void {
  const ticks = MIRE.bad.antidote[item];
  if (ticks !== undefined) (state.poisonProof ??= {})[who] = state.worldTick + ticks;
}

/** Steps up on the stilts, or down. Refused in deep water, aboard, in the saddle or in a fight's grip. */
export function useStilts(state: SimState, who: EntityId): boolean {
  if (onStilts(state, who)) {
    stepDown(state, who, false);
    return true;
  }
  const f = getComp(state.entities, who, 'fighter');
  if (state.boats?.aboard || state.taming?.mounted || state.rail?.rider === who || state.dive)
    return false;
  if (!f || f.state !== 'idle') return false;
  state.stilts = who;
  emit(state.events, { type: 'stilts', who, on: true, knocked: false });
  return true;
}

/** The nearest bad water to `who` within a cleanser's throw, or null. */
function badNear(state: SimState, who: EntityId): { x: number; y: number } | null {
  const p = getComp(state.entities, who, 'pos');
  if (!p) return null;
  const at = feetTile(p);
  const r = MIRE.bad.reach;
  let best: { x: number; y: number } | null = null;
  let bestD = Infinity;
  for (let dy = -r; dy <= r; dy++)
    for (let dx = -r; dx <= r; dx++) {
      const d = Math.hypot(dx, dy);
      if (d >= bestD || !badWaterAt(state, at.x + dx, at.y + dy)) continue;
      best = { x: at.x + dx, y: at.y + dy };
      bestD = d;
    }
  return best;
}

/** Clears the pool at hand for a day. False, and nothing used, with no bad water in reach. */
export function cleansePool(state: SimState, who: EntityId): boolean {
  const at = badNear(state, who);
  if (!at || state.region === undefined) {
    emit(state.events, { type: 'noBadWater', who });
    return false;
  }
  const list = state.mire.cleared.filter((c) => c.until > state.worldTick);
  while (list.length >= MIRE.bad.clearMax) list.shift();
  const until = state.worldTick + MIRE.bad.clearMinutes * TIME.ticksPerMinute;
  list.push({ region: state.region, ...at, until });
  state.mire.cleared = list;
  emit(state.events, { type: 'poolCleared', who, x: at.x, y: at.y });
  return true;
}

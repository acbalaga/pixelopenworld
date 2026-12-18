import { STATUSES } from '../../content/combat/statuses';
import { moorBoats } from '../boatMoor';
import { getComp, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { restedBonusPct } from '../housing';
import { settle } from '../settle';
import { applyStatus } from '../statuses';
import type { SimState } from '../state';
import { dayPhase } from '../time';
import { bedNear } from '../systems/fixtures';

const HOUR_MS = 3_600_000;
const TPS = 30;

/** Is the avatar in a chosen sleep? Input is held and the Routines do not step online. */
export const isAsleep = (state: SimState): boolean => state.automation.sleep !== null;

/** Real ms until the next dawn on the world clock. */
export function msToDawn(state: SimState): number {
  const step = 60;
  let t = state.worldTick;
  let was = dayPhase(t);
  for (let i = 0; i < 48 * 1800; i += 1) {
    t += step;
    const now = dayPhase(t);
    if (now === 'dawn' && was !== 'dawn') return Math.round(((t - state.worldTick) / TPS) * 1000);
    was = now;
  }
  return 8 * HOUR_MS;
}

/**
 * Goes to bed for a chosen time at a bed in reach (POW-M7-14). No time skip: the world clock keeps
 * real time. `hours` 0 is until dawn. Needs the real clock (`state.clock`) and an idle avatar.
 */
export function startSleep(state: SimState, who: EntityId, hours: number): boolean {
  const bed = bedNear(state, who);
  const now = state.clock?.nowMs;
  const avatar = getComp(state.entities, who, 'avatar');
  if (bed === null || now === undefined || !avatar || isAsleep(state)) return false;
  if (getComp(state.entities, who, 'fighter')?.state !== 'idle') return false;
  const span = hours === 0 ? msToDawn(state) : hours * HOUR_MS;
  state.automation.sleep = { from: now, until: now + span, bed };
  avatar.intent = null;
  avatar.full = false;
  emit(state.events, { type: 'sleepStarted', who });
  moorBoats(state, who);
  return true;
}

/**
 * Wakes the avatar. The span slept settles at the offline efficiency (asleep is away), and Rested
 * comes at full strength if the avatar slept the chosen time, scaled by the share slept if not.
 */
export function wake(state: SimState, who: EntityId): boolean {
  const sl = state.automation.sleep;
  if (!sl) return false;
  const now = Math.max(state.clock?.nowMs ?? sl.until, sl.from);
  const report = settle(state, sl.from, now);
  const share = Math.min(1, (now - sl.from) / Math.max(1, sl.until - sl.from));
  const bonus = restedBonusPct(state, sl.bed);
  const full = Math.floor((STATUSES.rested.ticks * (100 + Math.max(0, bonus))) / 100);
  const ticks = Math.floor(full * share);
  state.automation.sleep = null;
  if (ticks > 0) applyStatus(state, who, 'rested', -1, { ticks });
  emit(state.events, { type: 'slept', id: sl.bed, who });
  emit(state.events, { type: 'woke', who, report });
  return true;
}

/** The ms a sleep still has to run, or 0. */
export const sleepLeft = (state: SimState): number =>
  Math.max(0, (state.automation.sleep?.until ?? 0) - (state.clock?.nowMs ?? 0));

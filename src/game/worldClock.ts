import { TrustedClock, deviceTzOffsetMin } from '../platform/clock';
import { worldTickAt } from '../sim/time';

import { frozenTime, localShift } from './devStart';

/** The world's clock, and the real one the Travelers live by, both counted from trusted time. */
export function createWorldClock(params: URLSearchParams, clock: TrustedClock, epochMs: number) {
  // Dev builds can freeze the time of day (`?time=`).
  const frozenTick = import.meta.env.DEV ? frozenTime(params) : null;
  // Dev builds can put the crowd to sleep (`?crowd=0`), for frame-budget comparisons.
  const crowdOff = import.meta.env.DEV && params.get('crowd') === '0';
  // Dev builds can start the world part way through its day (`?tick=54000` is the start of dusk),
  // and the crowd and the chat keep running, unlike `?time=`, which freezes the clock.
  const devTickOffset = import.meta.env.DEV ? Math.max(0, Number(params.get('tick')) || 0) : 0;
  const tick = (): number => frozenTick ?? worldTickAt(clock.trustedNow(), epochMs) + devTickOffset;
  // The device's offset from UTC, looked up once a real minute: it only changes at a DST step.
  let tzAt = -Infinity;
  let tzMin = 0;
  const tzOffset = (nowMs: number): number => {
    if (nowMs - tzAt >= 60_000 || nowMs < tzAt) {
      tzMin = deviceTzOffsetMin(nowMs);
      tzAt = nowMs;
    }
    return tzMin;
  };
  const localShiftMs = import.meta.env.DEV
    ? localShift(params, clock.trustedNow(), tzOffset(clock.trustedNow()))
    : 0;
  /** The crowd's clock for one tick, or nothing while it sleeps. */
  const crowd = (): { clock?: { nowMs: number; epochMs: number; tzOffsetMin: number } } => {
    if (crowdOff) return {};
    const now = clock.trustedNow();
    return { clock: { nowMs: now + localShiftMs, epochMs, tzOffsetMin: tzOffset(now) } };
  };
  return { tick, crowd };
}

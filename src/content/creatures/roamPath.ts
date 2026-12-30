import type { RoamStop } from './types';

/** Stops along `legs` from minute `from` to `to`, timed by distance, with no wait between. */
export function along(
  legs: readonly (readonly [number, number])[],
  from: number,
  to: number,
): RoamStop[] {
  const len = (i: number): number =>
    Math.hypot(legs[i]![0] - legs[i - 1]![0], legs[i]![1] - legs[i - 1]![1]);
  let total = 0;
  for (let i = 1; i < legs.length; i++) total += len(i);
  let run = 0;
  const out: RoamStop[] = [];
  for (let i = 1; i < legs.length - 1; i++) {
    run += len(i);
    const at = Math.round((from + ((to - from) * run) / total) * 100) / 100;
    out.push({ x: legs[i]![0], y: legs[i]![1], arrive: at, leave: at });
  }
  return out;
}

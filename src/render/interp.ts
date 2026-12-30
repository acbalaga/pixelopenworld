import { SUBPX } from '../sim/kernel/fixed';

/** More than any walk, dash or leap covers in one tick, in sub-pixel units: eight tiles. */
const JUMP = 8 * 16 * SUBPX;

/** True when a tick moved something further than it can go by itself: it was set down there. */
export const isJump = (a: { x: number; y: number }, b: { x: number; y: number }): boolean =>
  Math.hypot(b.x - a.x, b.y - a.y) > JUMP;

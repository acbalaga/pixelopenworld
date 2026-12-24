import { SUBPX } from '../sim/kernel/fixed';

/** More than any walk, dash or leap covers in one tick, in sub-pixel units: eight tiles. */
const JUMP = 8 * 16 * SUBPX;

/** True when a tick moved something further than it can go by itself: it was set down there. */
export const isJump = (a: { x: number; y: number }, b: { x: number; y: number }): boolean =>
  Math.hypot(b.x - a.x, b.y - a.y) > JUMP;

/**
 * Keeps each entity's previous-tick position so drawing can blend between the last two sim
 * states. Call `capture` right before each tick. Arrays are reused, so no per-frame allocation.
 */
export class Interpolator {
  private px: number[] = [];
  private py: number[] = [];

  /** Records current positions (sub-pixel units) as "previous". */
  capture(pos: readonly ({ x: number; y: number } | null)[]): void {
    for (let i = 0; i < pos.length; i++) {
      const p = pos[i];
      if (p) {
        this.px[i] = p.x;
        this.py[i] = p.y;
      }
    }
  }

  /** Interpolated x in px for entity `id` whose current sub-pixel x is `cur`. */
  x(id: number, cur: number, alpha: number): number {
    const prev = this.px[id] ?? cur;
    return (prev + (cur - prev) * alpha) / SUBPX;
  }

  /** Interpolated y in px. */
  y(id: number, cur: number, alpha: number): number {
    const prev = this.py[id] ?? cur;
    return (prev + (cur - prev) * alpha) / SUBPX;
  }
}

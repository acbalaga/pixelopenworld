import { h32 } from '../fill/roll';

/** Smooth noise in whole numbers (POW-M11-02), so a tile is the same on every phone and in any order. */

/** One past the most a noise can be. */
export const FULL = 65536;

/** Eased steps of 1/256 along a lattice cell: t * t * (3 - 2t). */
const EASE = Uint16Array.from({ length: 257 }, (_, t) =>
  Math.floor((t * t * (768 - 2 * t)) / 65536),
);

/** Smooth noise, 0 to 65535: hashes on a lattice `s` tiles apart, eased between. */
export function noise(seed: number, x: number, y: number, s: number, salt: number): number {
  const ix = Math.floor(x / s);
  const iy = Math.floor(y / s);
  const fx = EASE[Math.floor(((x - ix * s) * 256) / s)] as number;
  const fy = EASE[Math.floor(((y - iy * s) * 256) / s)] as number;
  const at = (dx: number, dy: number): number => h32(seed, ix + dx, iy + dy, salt) >>> 16;
  const top = at(0, 0) * (256 - fx) + at(1, 0) * fx;
  const low = at(0, 1) * (256 - fx) + at(1, 1) * fx;
  return Math.floor((top * (256 - fy) + low * fy) / FULL);
}

/** Noise as a shift of up to `reach` either way. */
export const sway = (
  seed: number,
  x: number,
  y: number,
  s: number,
  salt: number,
  reach: number,
): number => Math.floor((noise(seed, x, y, s, salt) * (2 * reach + 1)) / FULL) - reach;

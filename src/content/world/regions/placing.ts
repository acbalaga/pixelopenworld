import type { Placement } from './types';

/** A thing of this kind on a tile. */
export const at = (kind: string, x: number, y: number): Placement => ({ kind, x, y });

/** Marks the mask cells (8 tiles a side, 48 to a row) that a box of tiles touches. */
export const keeper =
  (out: Set<number>) =>
  (x0: number, y0: number, x1: number, y1: number): void => {
    for (let y = Math.floor(y0 / 8); y <= Math.floor(y1 / 8); y++)
      for (let x = Math.floor(x0 / 8); x <= Math.floor(x1 / 8); x++) out.add(y * 48 + x);
  };

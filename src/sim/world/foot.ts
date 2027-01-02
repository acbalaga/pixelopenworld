import { SUBPX } from '../kernel/fixed';

const TILE = 16;

/** The tile the feet are on. They stand on the bottom edge of a box, so a px is taken off. */
export const footTile = (p: { x: number; y: number }): { tx: number; ty: number } => ({
  tx: Math.floor(p.x / SUBPX / TILE),
  ty: Math.floor((p.y / SUBPX - 1) / TILE),
});

/**
 * The Long Evening (POW-M9-08, regions/08-the-crown): the same minute of the same dinner, over and over.
 * It has four parts, told by the world's clock, so nothing about it is saved. In the palace they call it
 * soup, dancing, toasts and coats.
 */
import type { SimState } from './state';

/** Ticks in one part. The whole of it is four. */
export const PART_TICKS = 30 * 15;
export const PARTS = 4;

/** Which part of the evening it is, 0 to 3. */
export const partAt = (tick: number): number => Math.floor(tick / PART_TICKS) % PARTS;
export const partNow = (state: SimState): number => partAt(state.worldTick);

/** How far into its round the evening is, 0 to 1: the hand of the clock in the hall. */
export const eveningShare = (tick: number): number =>
  (tick % (PART_TICKS * PARTS)) / (PART_TICKS * PARTS);

import type { RequestDef } from '../../content/requests/types';
import type { SimState } from '../state';

/**
 * What the boards nearest the ways out post beside their own jobs (POW-M11-08). Working it out takes the
 * whole of the Unwritten's ground, so it comes with the packs of the three lands those boards stand in, and
 * the first download does not carry it.
 */
type Bounties = (state: SimState, board: string, day: number) => RequestDef[];

let post: Bounties | null = null;
export const bringBounties = (b: Bounties): void => {
  post = b;
};
export const bounties: Bounties = (state, board, day) => post?.(state, board, day) ?? [];

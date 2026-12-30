import type { FarTwist } from '../content/world/unwritten/twists';
import type { SimState } from '../sim/state';
import type { FxRoom } from './dungeonFx';
import type { Renderer } from './renderer';

/**
 * What the Unwritten draws of its own comes with its region (POW-M11-03), as its rules do (`sim/far/hook`).
 * Nothing has a twist, and no ground of it is under anyone, before the region is here.
 */
export type FarPen = Pick<Renderer, 'drawRect' | 'drawLight'>;

export interface TwistLook {
  /** How many times its own size it is drawn. */
  scale: number;
  /** It is not to be seen: whatever shows of it has been drawn. */
  hidden: boolean;
}

/** Draws what a creature's twists show, its feet at (x, y) world px and `tall` high as it is drawn. */
export type DrawTwists = (
  pen: FarPen,
  state: SimState,
  id: number,
  twists: readonly FarTwist[],
  at: { x: number; y: number; tall: number; facing: number },
  now: number,
) => TwistLook;

export interface FarView {
  twists: DrawTwists;
  /** What the ground is about to do, under whoever stands on it. */
  ground(pen: FarPen, state: SimState, now: number): void;
  /** The dungeon a tile below ground is in, for its floors, its air and its wires. */
  room(tx: number, ty: number): FxRoom | undefined;
}

let view: FarView | null = null;
export const bringFarView = (v: FarView): void => {
  view = v;
};
export const farView = (): FarView | null => view;

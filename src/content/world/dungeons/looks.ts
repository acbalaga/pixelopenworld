import type { FixtureDef } from '../fixtures';

/**
 * How a way in is drawn when it lies in the ground (POW-M9-35): in the middle of a street, a deck or a beach,
 * with no wall behind it to put a door in. They had no picture at all, and were walked into unseen.
 */
type Look = Pick<FixtureDef, 'sprite' | 'flat'>;
const lies = (id: string): Look => ({ sprite: `prop.way_${id}`, flat: true });

export const LOOKS = {
  trapdoor: lies('trapdoor'),
  steps: lies('steps'),
  stepsDirt: lies('steps_dirt'),
  stepsSlate: lies('steps_slate'),
  vault: lies('vault'),
  plate: lies('plate'),
  roots: lies('roots'),
  hold: lies('hold'),
  burrow: lies('burrow'),
  tidewell: lies('tidewell'),
  rope: lies('rope'),
  sluice: lies('sluice'),
  /** A gap in a wall, which showed the same floor as the street and read as more wall. */
  opening: lies('opening'),
  ladder: { sprite: 'prop.mine_ladder_down', flat: true },
} as const satisfies Record<string, Look>;

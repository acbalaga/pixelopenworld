/**
 * What the capital letters of a place's picture put there (POW-M11-04). The painter leaves a `far:` mark, and
 * `spawns.ts` turns each into the fixture, the node or the creature that fits where it is.
 */
export const FAR_THINGS = {
  F: 'fire',
  $: 'chest',
  s: 'pack',
  G: 'keeper',
  N: 'node',
  K: 'smoke',
  V: 'birds',
  M: 'mouth',
  P: 'stone',
  E: 'bed',
  C: 'clue',
  U: 'end',
  A: 'lamp',
} as const;
export type FarThing = (typeof FAR_THINGS)[keyof typeof FAR_THINGS];

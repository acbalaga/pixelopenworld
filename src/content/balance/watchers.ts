/**
 * How far people see someone who would rather not be seen (POW-M9-03 part B): the Stiltwalkers' night
 * post and the requests that ask for a quiet hand. Starting values, to be judged at gate G10.
 */
export const STEALTH_WATCH = {
  /** Px a person sees with no Stealth in the way: five tiles. */
  reachPx: 80,
  /** Px each point of Stealth takes off it, and the least that is left: a tile and a half. */
  perPointPx: 0.8,
  leastPx: 24,
  /** Px more for someone moving faster than a walk (640), or up on stilts. */
  fastPx: 48,
  stiltsPx: 32,
  /** The speed that counts as fast, in sub-pixels a tick. */
  fastSubPx: 760,
  /** Cosine times 256 of half the cone they see: 60 degrees either side. */
  cos256: 128,
} as const;

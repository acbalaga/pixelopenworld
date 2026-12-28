/** Reading the old script (POW-M10-03). */
export const LORE = {
  /** How often a letter's mark has to be seen, in different pieces of writing, before it is known. */
  letterSeen: 40,
  /** How much less for each point of Deciphering. */
  perPoint: 0.37,
  letterLeast: 3,
  /** Numerals are few, so they come sooner. */
  numeralSeen: 6,
  numeralPerPoint: 0.04,
  numeralLeast: 2,
} as const;

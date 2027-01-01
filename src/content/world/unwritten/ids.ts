/**
 * What the Unwritten's handmade places and the clues of its trails are called in a save (POW-M11-04): by
 * number, so a save says nothing of what they are, and can be checked without the region's pack.
 */
export const HANDMADE = 40;
export const TRAILS = 8;
export const CLUES = 3;
export const handmadeId = (n: number): string => `m.${n}`;
export const clueId = (trail: number, n: number): string => `c.${trail}.${n}`;
/** What a clue's fixture says it is, when it is read: this and its id. */
export const CLUE_LOOK = 'far.';
const IDS = new Set(Array.from({ length: HANDMADE }, (_, n) => handmadeId(n)));
const CLUE_IDS = new Set(
  Array.from({ length: TRAILS * CLUES }, (_, i) => clueId(Math.floor(i / CLUES), i % CLUES)),
);
export const isHandmade = (id: string): boolean => IDS.has(id);
export const isClue = (id: string): boolean => CLUE_IDS.has(id);

/** What a leaf says it is, and which. */
export const LEAF_LOOK = 'far.leaf.';
/** What a great foe's sign says it is when it is looked at (POW-M11-08): this, the land, the way it points by
 * eighths, and which of its words are on it. */
export const SIGN_LOOK = 'far.sign.';

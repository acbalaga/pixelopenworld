/**
 * The small walled yards that secrets are behind: their size, their way in and their chest, in the stamp's own
 * tiles. Kept apart from the stamps, which only the bake needs, so the game does not carry a region's whole
 * building plans to know where a chest stands.
 */

export const IV_YARD = {
  w: 7,
  h: 5,
  gap: { x: 3, y: 4 },
  chest: { x: 3, y: 2 },
  fragment: { x: 4, y: 2 },
} as const;

export const SM_YARD = { w: 7, h: 5, gap: { x: 3, y: 4 }, chest: { x: 3, y: 2 } } as const;

export const FS_CARVER_YARD = { w: 7, h: 6, door: { x: 3, y: 5 }, chest: { x: 3, y: 2 } } as const;

export const FS_ICE_ROOM = { w: 7, h: 6, gap: { x: 3, y: 4 }, chest: { x: 3, y: 2 } } as const;

export const GD_POTTER_YARD = { w: 7, h: 6, door: { x: 3, y: 5 }, chest: { x: 3, y: 2 } } as const;

export const CR_COOK_YARD = { w: 7, h: 6, door: { x: 3, y: 5 }, chest: { x: 3, y: 2 } } as const;

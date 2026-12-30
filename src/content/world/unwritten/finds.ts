import type { FarLand } from './lands';

/** The kinds of what is put in places (POW-M11-04). What each is comes with the region's pack (`fixtures.ts`). */
const T = (tier: number): number => Math.min(8, Math.max(5, tier));
export const farChest = (land: FarLand, tier: number): string =>
  `fixture.far_chest_${land}_${T(tier)}`;
/** The chest at the end of the rooms below. */
export const farHoard = (land: FarLand, tier: number): string =>
  `fixture.far_hoard_${land}_${T(tier)}`;
export const farPack = (tier: number): string => `fixture.far_pack_${T(tier)}`;

export const FAR_FIXTURE = {
  smoke: 'fixture.far_smoke',
  birds: 'fixture.far_birds',
  lamp: 'fixture.far_lamp',
  mouth: 'fixture.far_mouth',
  up: 'fixture.far_up',
  stone: 'fixture.far_stone',
} as const;

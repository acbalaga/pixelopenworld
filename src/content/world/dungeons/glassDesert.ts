/**
 * The Glass Desert's dungeons (POW-M9-07 part A, regions/07-glass-desert): the Burning Glass, the House of
 * Rules, the Hourglass and the Mirror Stair. Their rooms sit under the region on 32 tile cells, east of
 * Mirage: the first three in chunk rows 12 and 13, the Mirror Stair in row 14.
 */
import { burningGlassAt } from './burningGlass';
import { hourglassAt } from './hourglass';
import { houseOfRulesAt } from './houseOfRules';
import { mirrorStairAt } from './mirrorStair';

/** The mouth of each dungeon in the open world: region tiles of the portal. */
export const GD_DUNGEON_MOUTHS = {
  // The door in the foot of the tower (burning glass front at 292, 68).
  glass: { x: 303, y: 84 },
  // The hall's door in the buried city (rules front at 196, 196).
  rules: { x: 208, y: 204 },
  // The door in its foot, on the salt (hourglass front at 37, 166).
  hourglass: { x: 47, y: 176 },
  // The gate at the foot of the stair (mirror stair at 353, 130).
  stair: { x: 368, y: 139 },
} as const;

const AT = GD_DUNGEON_MOUTHS;
export const BURNING_GLASS_BUILT = burningGlassAt(AT.glass);
export const HOUSE_OF_RULES_BUILT = houseOfRulesAt(AT.rules);
export const HOURGLASS_BUILT = hourglassAt(AT.hourglass);
export const MIRROR_STAIR_BUILT = mirrorStairAt(AT.stair);

/** The Glass Desert's four main dungeons. */
export const GLASS_DESERT_MAIN_DUNGEONS = [
  BURNING_GLASS_BUILT,
  HOUSE_OF_RULES_BUILT,
  HOURGLASS_BUILT,
  MIRROR_STAIR_BUILT,
] as const;

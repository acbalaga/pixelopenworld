/**
 * Frostspine's dungeons (POW-M9-05 part A, regions/06-frostspine section 8): the Blue Stair,
 * Undersnow, the Thousand Steps and the Pilgrims' Way. Their rooms sit under the region from chunk row
 * 12, on 32 tile cells: the first three in rows 12 and 13, the Pilgrims' Way in rows 14 and 15.
 */
import { blueStairAt } from './blueStair';
import { pilgrimsWayAt } from './pilgrimsWay';
import { thousandStepsAt } from './thousandSteps';
import { undersnowAt } from './undersnow';

/** The mouth of each dungeon in the open world: region tiles of the portal. */
export const FS_DUNGEON_MOUTHS = {
  // The crack in the glacier's face (blue stair front at 70, 230).
  blue: { x: 79, y: 236 },
  // Beside the chimney still clear of the snow (undersnow front at 324, 264).
  undersnow: { x: 340, y: 273 },
  // The gate at the foot of the hollow peak (thousand steps front at 70, 132).
  steps: { x: 80, y: 139 },
  // The pass gate (pilgrims gate at 2, 164).
  pilgrims: { x: 14, y: 172 },
  // The old rope line's end, on a shelf in the pass's north cliff, up a fall of ice.
  rope: { x: 28, y: 166 },
} as const;

const AT = FS_DUNGEON_MOUTHS;
export const BLUE_STAIR_BUILT = blueStairAt(AT.blue);
export const UNDERSNOW_BUILT = undersnowAt(AT.undersnow);
export const THOUSAND_STEPS_BUILT = thousandStepsAt(AT.steps);
export const PILGRIMS_WAY_BUILT = pilgrimsWayAt(AT.pilgrims, { rope: AT.rope });

/** Frostspine's four main dungeons. */
export const FROSTSPINE_MAIN_DUNGEONS = [
  BLUE_STAIR_BUILT,
  UNDERSNOW_BUILT,
  THOUSAND_STEPS_BUILT,
  PILGRIMS_WAY_BUILT,
] as const;

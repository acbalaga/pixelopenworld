/**
 * The Undercroft's depths (POW-M9-09, regions/09-the-undercroft), one dungeon to each, a chunk to a room, side
 * by side in one region that is all rock. Depth 1 is chunk columns 0 to 4 and rows 0 to 4, 2 and 3 stand to
 * the right of it, and 4 and 5 under those. Each one's mouth is the stair in the last room of the one above.
 */
import { CELLARS, cellarsStone } from './cellars';
import { HALFWAY, HALFWAY_STONE } from './halfwayHouses';
import { DIGGINGS, DIGGINGS_STONE } from './oldDiggings';
import { TAPROOTS, TAPROOTS_STONE } from './taproots';
import { UNDERLAKE, UNDERLAKE_STONE } from './underlake';

export const UNDERCROFT_BUILT = [CELLARS, TAPROOTS, DIGGINGS, UNDERLAKE, HALFWAY] as const;

/** Every Waystone's tile, for the bake to hold `world/waystones` to. */
export const UNDERCROFT_STONES = {
  under_square: cellarsStone('u11'),
  under_crown: cellarsStone('u3'),
  under_mire: cellarsStone('u7'),
  taproots: TAPROOTS_STONE,
  old_diggings: DIGGINGS_STONE,
  underlake: UNDERLAKE_STONE,
  halfway_street: HALFWAY_STONE,
} as const;

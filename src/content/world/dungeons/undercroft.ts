/**
 * The Undercroft's depths (POW-M9-09, regions/09-the-undercroft), one dungeon to each, a chunk to a room, side
 * by side in one region that is all rock. Depth 1 is chunk columns 0 to 4 and rows 0 to 4, 2 and 3 stand to
 * the right of it, and 4 and 5 under those. The deeper five lie under them all: 6 to 9 in a row from chunk
 * row 6, and 10 from row 9. Each one's mouth is the stair in the last room of the one above.
 */
import { CELLARS, cellarsStone } from './cellars';
import { HALFWAY, HALFWAY_STONE } from './halfwayHouses';
import { LISTENING_DARK, LISTENING_STONE } from './listeningDark';
import { LODESTONE_HALLS, LODESTONE_STONE } from './lodestoneHalls';
import { LONG_STRAIGHT, STRAIGHT_STONE } from './longStraight';
import { DIGGINGS, DIGGINGS_STONE } from './oldDiggings';
import { TAPROOTS, TAPROOTS_STONE } from './taproots';
import { BOTTOM_STONE, THE_BOTTOM } from './theBottom';
import { UNDERLAKE, UNDERLAKE_STONE } from './underlake';
import { WEIGHING_ROOMS, WEIGHING_STONE } from './weighingRooms';

export const UNDERCROFT_BUILT = [
  CELLARS,
  TAPROOTS,
  DIGGINGS,
  UNDERLAKE,
  HALFWAY,
  LODESTONE_HALLS,
  LISTENING_DARK,
  WEIGHING_ROOMS,
  LONG_STRAIGHT,
  THE_BOTTOM,
] as const;

/** Every Waystone's tile, for the bake to hold `world/waystones` to. */
export const UNDERCROFT_STONES = {
  under_square: cellarsStone('u11'),
  under_crown: cellarsStone('u3'),
  under_mire: cellarsStone('u7'),
  taproots: TAPROOTS_STONE,
  old_diggings: DIGGINGS_STONE,
  underlake: UNDERLAKE_STONE,
  halfway_street: HALFWAY_STONE,
  lodestone_halls: LODESTONE_STONE,
  listening_dark: LISTENING_STONE,
  weighing_rooms: WEIGHING_STONE,
  long_straight: STRAIGHT_STONE,
  the_bottom: BOTTOM_STONE,
} as const;

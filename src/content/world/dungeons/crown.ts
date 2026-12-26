/**
 * The Crown's dungeons (POW-M9-08 part B, regions/08-the-crown): the Keep in Pieces, the Empty Garrison, the
 * Long Evening and the High Seat. Their rooms sit under the region in chunk rows 16 and 17, three chunks
 * wide each.
 */
import { emptyGarrisonAt } from './emptyGarrison';
import { highSeatAt } from './highSeat';
import { keepInPiecesAt } from './keepInPieces';
import { longEveningAt } from './longEvening';

/** The mouth of each dungeon in the open world: region tiles of the portal. */
export const CR_DUNGEON_MOUTHS = {
  // The one door on the Keep's island (keep front at 21, 12 of the island at 188, 62).
  keep: { x: 209, y: 75 },
  // The barracks door (garrison front at 98, 283).
  garrison: { x: 111, y: 292 },
  // The front door on the terraces (evening front at 66, 164).
  evening: { x: 78, y: 173 },
  // The palace door, at the head of the steps (40, 36 of the island at 168, 110).
  seat: { x: 208, y: 147 },
} as const;

const AT = CR_DUNGEON_MOUTHS;
export const KEEP_BUILT = keepInPiecesAt(AT.keep);
export const GARRISON_BUILT = emptyGarrisonAt(AT.garrison);
export const EVENING_BUILT = longEveningAt(AT.evening);
export const HIGH_SEAT_BUILT = highSeatAt(AT.seat);

/** The Crown's four main dungeons. */
export const CROWN_MAIN_DUNGEONS = [
  KEEP_BUILT,
  GARRISON_BUILT,
  EVENING_BUILT,
  HIGH_SEAT_BUILT,
] as const;

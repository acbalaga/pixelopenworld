/**
 * Ironvale's dungeons (POW-M8-08 part B1, regions/04-ironvale section 8): Number Nine and the
 * Switchyard so far. Their rooms sit in the rock under the region from chunk row 14 (the claimable
 * shafts fill rows 12 and 13), on 32 tile cells. The Forge of Ash and the Highgate are part B2.
 */
import { NUMBER_NINE_SEALED, numberNineAt } from './numberNine';
import { switchyardAt, TERMINUS_DOOR } from './switchyard';

/** The mouth of each dungeon in the open world: region tiles of the portal. */
export const IV_DUNGEON_MOUTHS = {
  // Number Nine's old adit above Copperbottom (stamps/ironvale `NUMBER_NINE_DOOR`, at 72, 166).
  numberNine: { x: 79, y: 169 },
  // The cage down beside the cart depot, on the rail yards' slate (rail yards at 224, 160).
  switchyard: { x: 258, y: 195 },
} as const;

export const NUMBER_NINE_BUILT = numberNineAt(IV_DUNGEON_MOUTHS.numberNine, {
  room: 'n8',
  tile: NUMBER_NINE_SEALED,
  at: TERMINUS_DOOR,
});
export const SWITCHYARD_BUILT = switchyardAt(IV_DUNGEON_MOUTHS.switchyard);

/** Ironvale's dungeons so far. */
export const IRONVALE_MAIN_DUNGEONS = [NUMBER_NINE_BUILT, SWITCHYARD_BUILT] as const;

/**
 * Sunken Mire's dungeons (POW-M9-03 part A, regions/05-sunken-mire section 8): the Still, the Bog
 * Court, the Quiet Rows and the Weir. Their rooms sit under the region from chunk row 12, on 32 tile
 * cells: the first three in rows 12 and 13, the Weir in rows 14 and 15.
 */
import { bogCourtAt } from './bogCourt';
import { quietRowsAt } from './quietRows';
import { stillAt } from './still';
import { weirAt } from './weir';

/** The mouth of each dungeon in the open world: region tiles of the portal. */
export const SM_DUNGEON_MOUTHS = {
  // The works' front door (still front at 166, 296).
  still: { x: 175, y: 304 },
  // The steps down under the pediment (court front at 70, 264).
  court: { x: 79, y: 268 },
  // The iron hatch in the straight ruins (rows front at 68, 70).
  rows: { x: 79, y: 72 },
  // The gatehouse door at the top of the steps (weir front at 160, 24).
  weir: { x: 176, y: 38 },
  // The Weir's other doors: the hatch on the desert road behind the wall, and the old culvert.
  weirYard: { x: 175, y: 29 },
  weirCulvert: { x: 188, y: 38 },
} as const;

const AT = SM_DUNGEON_MOUTHS;
export const STILL_BUILT = stillAt(AT.still);
export const BOG_COURT_BUILT = bogCourtAt(AT.court);
export const QUIET_ROWS_BUILT = quietRowsAt(AT.rows);
export const WEIR_BUILT = weirAt(AT.weir, {
  yard: AT.weirYard,
  culvert: AT.weirCulvert,
});

/** Sunken Mire's four main dungeons. */
export const SUNKEN_MIRE_MAIN_DUNGEONS = [
  STILL_BUILT,
  BOG_COURT_BUILT,
  QUIET_ROWS_BUILT,
  WEIR_BUILT,
] as const;

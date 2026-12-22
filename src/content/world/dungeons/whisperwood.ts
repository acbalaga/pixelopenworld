/**
 * Whisperwood's four dungeons (POW-M8-03 part B, regions/02-whisperwood section 8), on the M4-08
 * framework and built with `defineDungeon` as Dawnmeadow's are. Their rooms sit in the rock under
 * the region, in chunk rows 12 to 15, on 32 tile cells. Each teaches one idea, twists it, tests it
 * at the boss, and keeps one secret for a return visit.
 *
 * - The Wending: finding the way. Rooms loop on each other, and the fog lifts and falls on the
 *   tide's clock (`balance/dungeons` TIDE): passages that show while it is lifted, others while it
 *   is down, and a room that is there only while it is down. Boss: the Mothwife, in the dark.
 * - Spinner's Deep: sticking and cutting. Webs are cut (heavy) or burnt (Ember), or crept past
 *   (Stealth). Harvesting the right strands (Foraging 20) lets a rope down. Boss: Mother Gloom.
 * - The Hollow Oak: height and aim. Targets shot with an arrow or any bolt lower bridges and
 *   ladders. A fall drops one floor. Boss: the Canopy Talon, grounded by shooting its perch posts.
 * - The Greywater Causeway (the pass): fog and sound. Dark gatehouses, where only telegraphs show.
 *   Boss: the Veiled Stag. The other way: the six Warden's Lanterns lit in the song's order, then a
 *   Fine moss cake and Taming 30 at its resting stone.
 *
 * Ideas the framework has no rule for yet (a hung lantern marking a room as known, a Cartography
 * map of true links, webs that carry a tremor, the stag's hoofprints and its blinding fog) are
 * built as far as the rules reach. The PR lists them as follow-ups.
 */
import { greywaterAt } from './greywater';
import { hollowOakAt } from './hollowOak';
import { spinnersAt } from './spinners';
import { wendingAt } from './wending';

export { GREYWATER_ORIGIN, LANTERN_ORDER } from './greywater';
export { HOLLOW_OAK_ORIGIN } from './hollowOak';
export { SPINNERS_ORIGIN } from './spinners';
export { WENDING_ORIGIN } from './wending';

/** Mouths in the open world, region tiles of the portal, and the stamp that marks each. */
export const WW_DUNGEON_MOUTHS = {
  // Under the Wending's wood, north of Mossgate.
  wending: { stamp: 'dg_mouth_arch', x: 220, y: 99 },
  // Under the Hollow Oak's south roots.
  spinners: { stamp: 'dg_mouth_arch', x: 289, y: 226 },
} as const;
/**
 * The causeway's way in: midway along its stones, where they go down into a drowned gatehouse.
 * A portal on the causeway itself, with no stamp of its own (the causeway's stamp is there).
 */
export const GREYWATER_DOOR = { x: 45, y: 268 } as const;
/** The Hollow Oak's way in is the hollow at the foot of its trunk (the `hollow_oak` stamp's dirt). */
export const HOLLOW_OAK_DOOR = { x: 299, y: 211 } as const;
/** Where the causeway's way out comes into the landing yard, and the Reedwalk's door to the toll room. */
export const GREYWATER_YARD = { x: 10, y: 266 } as const;
export const TOLL_DOOR = { x: 46, y: 289 } as const;

/** A mouth stamp's portal: one tile in from its corner. */
const portalOf = (m: { x: number; y: number }) => ({ x: m.x + 1, y: m.y + 1 });

export const WENDING_BUILT = wendingAt(portalOf(WW_DUNGEON_MOUTHS.wending));
export const SPINNERS_BUILT = spinnersAt(portalOf(WW_DUNGEON_MOUTHS.spinners));
export const HOLLOW_OAK_BUILT = hollowOakAt(HOLLOW_OAK_DOOR);
export const GREYWATER_BUILT = greywaterAt({
  mouth: GREYWATER_DOOR,
  yard: GREYWATER_YARD,
  toll: TOLL_DOOR,
});

/** Whisperwood's four dungeons. */
export const WHISPERWOOD_MAIN_DUNGEONS = [
  WENDING_BUILT,
  SPINNERS_BUILT,
  HOLLOW_OAK_BUILT,
  GREYWATER_BUILT,
] as const;

/**
 * Lore fragment slots (POW-M4-11, regions/01-dawnmeadow section 13): eighteen, DM-F01
 * to DM-F18. What each says is in `strings/lore.ts` (POW-M10-04). Nothing here names or explains anything (design/08 "Delivery rules"). A slot is in the
 * open world at `at`, or in a dungeon room (a slot may be `pending` until its place is built).
 */
export interface FragmentSlot {
  /** `dm_f01`. The marker kind is `fixture.lore_<id>`. */
  id: string;
  /** Region tile, for a slot out in the open. */
  at?: { x: number; y: number };
  /** The dungeon whose rooms hold it, by dungeon id. */
  dungeon?: string;
  /** Not placed yet: the place that holds it is a later part of the ticket. This list only shrinks. */
  pending?: true;
}

const open = (id: string, x: number, y: number): FragmentSlot => ({ id, at: { x, y } });
const inside = (id: string, dungeon: string): FragmentSlot => ({ id, dungeon });

export const FRAGMENT_SLOTS: readonly FragmentSlot[] = [
  open('dm_f01', 170, 185), // Wren's study
  open('dm_f02', 186, 177), // the bell tower
  open('dm_f03', 199, 197), // the Pilgrim's bench
  open('dm_f04', 283, 113), // the mill loft
  inside('dm_f05', 'dungeon.m5'), // the chapel crypt
  inside('dm_f06', 'dungeon.m10'), // the Shepherd's Barrow
  inside('dm_f07', 'dungeon.rootway'), // Rootway R9
  inside('dm_f08', 'dungeon.undermill'), // the Undermill cistern
  inside('dm_f09', 'dungeon.deeps'), // Stonecrop Deeps, the sealed vein
  inside('dm_f10', 'dungeon.thornwall'), // the Thornwall keep, upper room
  open('dm_f11', 150, 266), // the stone circle
  open('dm_f12', 46, 50), // the Cairnmoor ring
  inside('dm_f13', 'dungeon.m9'), // Hermit's Well, the bottom
  open('dm_f14', 203, 239), // the sundial
  open('dm_f15', 60, 38), // the lit window sightline
  open('dm_f16', 309, 264), // the beached boat
  open('dm_f17', 142, 128), // the hedge maze centre
  open('dm_f18', 279, 47), // the Lark spring grotto
];

export const fragmentMarker = (id: string): string => `fixture.lore_${id}`;

/**
 * Whisperwood's lore fragment slots (POW-M8-03C3, regions/02-whisperwood section 13): WW-F01 to
 * WW-F18, one piece of old writing each like Dawnmeadow's. Four are in
 * dungeon rooms; the rest stand in the open.
 */
export const WW_FRAGMENT_SLOTS: readonly FragmentSlot[] = [
  open('ww_f01', 215, 201), // the Great Bole's crown
  open('ww_f02', 178, 190), // Thessaly's house
  open('ww_f03', 287, 50), // the Fog Ring
  open('ww_f04', 300, 143), // the stag stone
  inside('ww_f05', 'dungeon.wending'), // the Wending's fogless room
  inside('ww_f06', 'dungeon.spinners_deep'), // Spinner's Deep, the silk vault
  open('ww_f07', 109, 208), // the woodcarver's workshop
  inside('ww_f08', 'dungeon.hollow_oak'), // the Hollow Oak heartwood
  inside('ww_f09', 'dungeon.greywater'), // the causeway toll-keeper's room
  open('ww_f10', 51, 276), // the drowned gatehouse cellar
  open('ww_f11', 40, 81), // the abandoned Warden camp
  open('ww_f12', 260, 60), // the fallen giant tree
  open('ww_f13', 241, 271), // the echo stones' chamber
  open('ww_f14', 277, 236), // the Hushbrook falls cave
  open('ww_f15', 32, 240), // the drowned bell tower sightline
  open('ww_f16', 181, 333), // the beached longboat
  open('ww_f17', 362, 248), // the glade outside the map
  open('ww_f18', 134, 59), // the Lookout Pine top
];

/**
 * Saltreach's lore fragment slots (POW-M8-06 part C2c, regions/03-saltreach section 13): SR-F01 to
 * SR-F18, one piece of old writing each like the other regions'. SR-F06 to SR-F09 stand in the rooms of their
 * dungeons (the markers are in `world/dungeons`); the rest stand in the open.
 */
export const SR_FRAGMENT_SLOTS: readonly FragmentSlot[] = [
  open('sr_f01', 192, 128), // the harbor bell tower
  open('sr_f02', 157, 180), // the Market Hall cellar
  open('sr_f03', 204, 150), // the tide board
  open('sr_f04', 192, 172), // the Ledger house's doorless room
  open('sr_f05', 206, 244), // Lampwick lighthouse gallery
  inside('sr_f06', 'dungeon.tidewell'), // the Tidewell's deepest grotto
  inside('sr_f07', 'dungeon.merrow'), // the Merrow's captain's chest
  inside('sr_f08', 'dungeon.stacks'), // the eye of the stack
  inside('sr_f09', 'dungeon.wyrmstair'), // the Wyrmstair keepers' room
  open('sr_f10', 196, 225), // the sea shrine
  open('sr_f11', 52, 173), // the salt mine's crystal room
  open('sr_f12', 83, 252), // the whaler's ribs
  open('sr_f13', 340, 154), // the Twins' hidden cove
  open('sr_f14', 267, 263), // Gannet Rock's summit
  open('sr_f15', 315, 145), // the far lantern sightline
  open('sr_f16', 331, 151), // the capsized ferry
  open('sr_f17', 171, 237), // the drowned bell
  open('sr_f18', 122, 169), // the retired captain's house
];

/**
 * Ironvale's lore fragment slots (POW-M8-08 part C2, regions/04-ironvale section 13): IV-F01 to
 * IV-F18, one piece of old writing each like the other regions'. IV-F06 to IV-F09 stand inside Number Nine, the
 * Switchyard (part B1), the Forge of Ash (part B2a) and the Highgate (part B2b); the rest
 * stand in the open, beside the place each is named for.
 */
export const IV_FRAGMENT_SLOTS: readonly FragmentSlot[] = [
  open('iv_f01', 160, 211), // before the mayor's house
  open('iv_f02', 194, 164), // the stamp mill
  open('iv_f03', 191, 144), // beside the Brass Union works
  open('iv_f04', 291, 40), // beside Oathhold's chapel
  open('iv_f05', 281, 182), // behind the switch tower
  inside('iv_f06', 'dungeon.number_nine'), // Number Nine's sealed level
  inside('iv_f07', 'dungeon.switchyard'), // the Switchyard terminus
  inside('iv_f08', 'dungeon.forge_of_ash'), // the master smith's anvil
  inside('iv_f09', 'dungeon.highgate'), // the Highgate engineers' room
  open('iv_f10', 85, 152), // the miners' shrine
  open('iv_f11', 177, 230), // the derailed ore train
  open('iv_f12', 81, 264), // the gorge door
  open('iv_f13', 209, 106), // the engineer's workshop
  open('iv_f14', 345, 152), // the steam organ
  open('iv_f15', 40, 182), // the sealed iron door sightline
  open('iv_f16', 153, 116), // the burnt winding house
  open('iv_f17', 177, 80), // the frozen supply cart
  open('iv_f18', 229, 226), // the rail turntable's pit
];

/**
 * Sunken Mire's lore fragment slots (POW-M9-03 part B, regions/05-sunken-mire section 13): SM-F01 to
 * SM-F14, one piece of old writing each like the other regions'. SM-F11 to SM-F14 stand in the rooms of its four
 * dungeons (the region spec places them); the rest stand in the open, beside a place of interest.
 */
export const SM_FRAGMENT_SLOTS: readonly FragmentSlot[] = [
  open('sm_f01', 98, 60), // the straight ruins, by the north rows
  open('sm_f02', 236, 48), // the alder look-out
  open('sm_f03', 300, 108), // the leaning shrine
  open('sm_f04', 78, 235), // the floating stones
  open('sm_f05', 64, 114), // the sealed shaft
  open('sm_f06', 295, 146), // the chapel roof
  open('sm_f07', 349, 102), // the broken arch
  open('sm_f08', 38, 337), // the last plank
  open('sm_f09', 48, 216), // the cutting south of Peatcut
  open('sm_f10', 304, 262), // the shrine in the reeds
  inside('sm_f11', 'dungeon.the_still'),
  inside('sm_f12', 'dungeon.bog_court'),
  inside('sm_f13', 'dungeon.quiet_rows'),
  inside('sm_f14', 'dungeon.the_weir'),
];

/**
 * Frostspine's lore fragment slots (POW-M9-05 part B, regions/06-frostspine section 13): FS-F01 to
 * FS-F12, one piece of old writing each like the other regions'. FS-F09 to FS-F12 stand in the rooms of its four
 * dungeons (the region spec places them); the rest stand in the open, beside a place of interest.
 */
export const FS_FRAGMENT_SLOTS: readonly FragmentSlot[] = [
  open('fs_f01', 57, 190), // the fourth pilgrims' shrine
  open('fs_f02', 270, 82), // the frozen beacon
  open('fs_f03', 77, 72), // the sealed shaft
  open('fs_f04', 121, 91), // the frozen gate
  open('fs_f05', 57, 235), // the old camp in the ice
  open('fs_f06', 45, 77), // the echo wall
  open('fs_f07', 307, 210), // the crushed cart train
  open('fs_f08', 135, 299), // the house of the monk who left
  inside('fs_f09', 'dungeon.blue_stair'),
  inside('fs_f10', 'dungeon.undersnow'),
  inside('fs_f11', 'dungeon.thousand_steps'),
  inside('fs_f12', 'dungeon.pilgrims_way'),
];

/**
 * The Glass Desert's lore fragment slots (POW-M9-07 part B, regions/07-glass-desert section 13): GD-F01 to
 * GD-F18, one piece of old writing each like the other regions'. GD-F15 to GD-F18 stand in the rooms of its four
 * dungeons (the region spec places them); the rest stand in the open, beside a place of interest.
 */
export const GD_FRAGMENT_SLOTS: readonly FragmentSlot[] = [
  open('gd_f01', 201, 314), // the first well's shrine
  open('gd_f02', 185, 196), // the doorkeepers' shrine
  open('gd_f03', 243, 236), // the buried tower
  open('gd_f04', 209, 110), // the old gate
  open('gd_f05', 59, 287), // the door by itself
  open('gd_f06', 105, 179), // the sundial
  open('gd_f07', 227, 73), // the sand table
  open('gd_f08', 181, 206), // the four jars
  open('gd_f09', 299, 178), // the glass shrine
  open('gd_f10', 300, 46), // the prints in the glass
  open('gd_f11', 370, 146), // the foot of the Mirror Stair
  open('gd_f12', 103, 323), // the broken wagon
  open('gd_f13', 109, 121), // the canyon rim
  open('gd_f14', 263, 253), // the chair in the dunes
  inside('gd_f15', 'dungeon.burning_glass'),
  inside('gd_f16', 'dungeon.house_of_rules'),
  inside('gd_f17', 'dungeon.hourglass'),
  inside('gd_f18', 'dungeon.mirror_stair'),
];

/**
 * The Crown's slots (POW-M9-08, regions/08-the-crown): CR-F01 to CR-F18, one piece of old writing each like the rest.
 * Four are in its main dungeons' rooms, which come with part B.
 */
export const CR_FRAGMENT_SLOTS: readonly FragmentSlot[] = [
  open('cr_f01', 71, 198), // the threshold shrine
  open('cr_f02', 197, 210), // the ferrymen's shrine
  open('cr_f03', 210, 172), // the palace steps
  open('cr_f04', 187, 142), // the ballroom with no roof
  open('cr_f05', 117, 235), // the stair to nowhere
  open('cr_f06', 87, 234), // the lone plinth
  open('cr_f07', 141, 295), // the empty parade
  open('cr_f08', 253, 208), // the door in the sky
  open('cr_f09', 296, 259), // the dinner for one
  open('cr_f10', 281, 283), // the dropped bell
  open('cr_f11', 102, 44), // the weather vanes
  open('cr_f12', 191, 405), // the order desk
  open('cr_f13', 264, 178), // Hester's garden
  open('cr_f14', 215, 345), // where the glide starts
  inside('cr_f15', 'dungeon.keep_in_pieces'), // the Keep, on its loft
  inside('cr_f16', 'dungeon.empty_garrison'), // the Garrison, in the long drill
  inside('cr_f17', 'dungeon.long_evening'), // the Long Evening, in the kitchens
  inside('cr_f18', 'dungeon.high_seat'), // the High Seat, in the gallery
];

/** The Undercroft's slots (POW-M9-09): one to a depth, the last of the 144. */
export const UC_FRAGMENT_SLOTS: readonly FragmentSlot[] = [
  inside('uc_f1', 'dungeon.uc_cellars'), // the cats' cellar
  inside('uc_f2', 'dungeon.uc_taproots'), // the rootlets' hollow
  inside('uc_f3', 'dungeon.uc_diggings'), // the seam
  inside('uc_f4', 'dungeon.uc_underlake'), // the fishing shelf
  inside('uc_f5', 'dungeon.uc_halfway'), // a house on the third stretch
  inside('uc_f6', 'dungeon.uc_lodestone'), // the seam
  inside('uc_f7', 'dungeon.uc_listening'), // the shell
  inside('uc_f8', 'dungeon.uc_weighing'), // the counting house
  inside('uc_f9', 'dungeon.uc_straight'), // the lodge
  inside('uc_f10', 'dungeon.uc_bottom'), // the low aisle
];

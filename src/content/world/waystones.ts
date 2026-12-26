/**
 * Waystones by region (POW-M4-07), in tiles from the region's top left. The region spec reads its
 * Waystone list from here, so the sim can name a stone from the fixture it touched without
 * shipping the spec. The bake checks that a Waystone fixture stands on each of these tiles.
 */
export interface WaystoneDef {
  id: string;
  x: number;
  y: number;
  /** A stone the player builds (the homestead's, POW-M6-08). The map does not place it and the bake does not look for it. */
  built?: true;
}

/** The town's top left in Dawnmeadow, which the Hearthford stamp is placed from. */
const TOWN = { x: 164, y: 164 } as const;

export const WAYSTONES: Readonly<Record<string, readonly WaystoneDef[]>> = {
  dawnmeadow: [
    { id: 'hearthford', x: TOWN.x + 21, y: TOWN.y + 25 },
    { id: 'millbrook', x: 292, y: 113 },
    { id: 'reedmouth', x: 308, y: 251 },
    { id: 'stonecrop', x: 186, y: 51 },
    { id: 'fernside', x: 96, y: 172 },
    { id: 'cairnmoor', x: 49, y: 49 },
    // The homestead's own stone, lit when the player builds it (POW-M6-08).
    { id: 'homestead', x: 284, y: 156, built: true },
  ],
  // Whisperwood (POW-M8-02, regions/02 section 6). The tiles match the stamps that stand them.
  whisperwood: [
    { id: 'mossgate', x: 197, y: 198 },
    { id: 'barkhollow', x: 76, y: 170 },
    { id: 'glimmerpool', x: 126, y: 122 },
    { id: 'wardens_lodge', x: 122, y: 57 },
    { id: 'eaves', x: 300, y: 176 },
    { id: 'fog_ring', x: 278, y: 48 },
  ],
  // Saltreach (POW-M8-04, regions/03 section 6). The tiles match the stamps that stand them. The
  // Wreck Isle stone is placed but cannot be reached until boats (POW-M8-05); Lampwick's can be
  // walked to at low tide once part C floods the causeway.
  saltreach: [
    { id: 'harbor_square', x: 188, y: 144 },
    { id: 'brinefield', x: 86, y: 116 },
    { id: 'gullrock', x: 254, y: 40 },
    { id: 'lampwick', x: 212, y: 250 },
    { id: 'weigh_house', x: 98, y: 169 },
    { id: 'wreck_isle', x: 302, y: 212 },
  ],
  // Ironvale (POW-M8-07, regions/04 section 6). The tiles match the stamps that stand them. The
  // Highgate shelter's stone is off the road, behind rocks.
  ironvale: [
    { id: 'stamp_square', x: 171, y: 171 },
    { id: 'copperbottom', x: 99, y: 207 },
    { id: 'cinderwell', x: 299, y: 117 },
    { id: 'oathhold', x: 294, y: 54 },
    { id: 'quarry_cut', x: 113, y: 111 },
    { id: 'highgate_shelter', x: 212, y: 45 },
  ],
  // Sunken Mire (POW-M9-02, regions/05 section 6). The tiles match the stamps that stand them. The
  // bell tower's stone is reached by diving, on stilts, or in waxed waders.
  sunken_mire: [
    { id: 'lamp_deck', x: 168, y: 171 },
    { id: 'lowlight', x: 271, y: 243 },
    { id: 'peatcut', x: 48, y: 175 },
    { id: 'halfway_house', x: 246, y: 305 },
    { id: 'weir_steps', x: 181, y: 45 },
    { id: 'bell_tower', x: 275, y: 83 },
  ],
  // Frostspine (POW-M9-04, regions/06 section 6). The tiles match the stamps that stand them. The
  // frozen beacon's stone is up in the White, over a climbing wall or up a sled run.
  frostspine: [
    { id: 'hearth_court', x: 199, y: 203 },
    { id: 'snowline', x: 113, y: 335 },
    { id: 'base_camp', x: 180, y: 306 },
    { id: 'bell_court', x: 328, y: 179 },
    { id: 'pass_gate', x: 21, y: 175 },
    { id: 'frozen_beacon', x: 276, y: 79 },
  ],
  // The Glass Desert (POW-M9-06, regions/07). The tiles match the stamps that stand them. Mirage's is
  // in the caravan city itself, so it goes where the city goes (`camps`); the buried tower's is up a
  // climb.
  glass_desert: [
    { id: 'mirage', x: 40, y: 429 },
    { id: 'lantern_steps', x: 335, y: 246 },
    { id: 'saltcamp', x: 79, y: 206 },
    { id: 'map_hall', x: 85, y: 84 },
    { id: 'mirror_stair', x: 365, y: 147 },
    { id: 'buried_tower', x: 243, y: 234 },
  ],
  // The Crown (POW-M9-08, regions/08). The tiles match the stamps that stand them. The high stone's isle
  // is a leap from the nearest drifting stone.
  crown: [
    { id: 'west_gate', x: 17, y: 201 },
    { id: 'cold_forge', x: 183, y: 232 },
    { id: 'lodge', x: 343, y: 270 },
    { id: 'east_gate', x: 364, y: 137 },
    { id: 'palace_steps', x: 216, y: 160 },
    { id: 'high_stone', x: 180, y: 49 },
  ],
  // The Undercroft (POW-M9-09, regions/09-the-undercroft): three on the road that goes round, and one at the
  // bottom of each depth after it.
  undercroft: [
    { id: 'under_square', x: 80, y: 135 },
    { id: 'under_crown', x: 77, y: 7 },
    { id: 'under_mire', x: 137, y: 71 },
    { id: 'taproots', x: 230, y: 72 },
    { id: 'old_diggings', x: 303, y: 71 },
    { id: 'underlake', x: 230, y: 168 },
    { id: 'halfway_street', x: 271, y: 149 },
    { id: 'lodestone_halls', x: 70, y: 264 },
    { id: 'listening_dark', x: 111, y: 263 },
    { id: 'weighing_rooms', x: 262, y: 264 },
    { id: 'long_straight', x: 367, y: 231 },
    { id: 'the_bottom', x: 72, y: 360 },
  ],
};

/**
 * The stone a region starts a character at when there is no wake point and no saved place: its
 * hub's. Dawnmeadow's wake points come first (D19); Whisperwood has none, so arriving by
 * `?region=whisperwood` before the portals are joined (POW-M8-10) starts at Mossgate.
 */
export const HUB_STONES: Readonly<Record<string, string>> = {
  dawnmeadow: 'hearthford',
  whisperwood: 'mossgate',
  saltreach: 'harbor_square',
  ironvale: 'stamp_square',
  sunken_mire: 'lamp_deck',
  frostspine: 'hearth_court',
  glass_desert: 'mirage',
  crown: 'cold_forge',
  undercroft: 'under_square',
};

/** The key a stone is saved under: its region and id. */
export const stoneKey = (region: string, id: string): string => `${region}:${id}`;

/** The stone standing on a tile, if the region has one there. */
export function stoneAtTile(region: string, tx: number, ty: number): WaystoneDef | null {
  return WAYSTONES[region]?.find((w) => w.x === tx && w.y === ty) ?? null;
}

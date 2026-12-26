import { HOMESTEAD } from '../balance/housing';

/**
 * Named places the map marks once the player has uncovered their ground (G6a playtest: quests sent
 * people to the mill, the farms and the quarry, and the map did not say where those were). Tiles are
 * in the region's own coordinates, at the middle of each place, and come from the stamps in the
 * region spec. Names are in `strings/map.ts` under `named`. A place is only ever drawn after the
 * block under it is uncovered, so a quest still sends the player out to find it.
 */
/** A named place: its middle tile, and how far its ground reaches each way in tiles (`r`), for the outline. */
export interface MapPlace {
  id: string;
  x: number;
  y: number;
  r: number;
}

export const MAP_PLACES: Readonly<Record<string, readonly MapPlace[]>> = {
  dawnmeadow: [
    { id: 'hearthford', x: 192, y: 192, r: 32 },
    { id: 'reeve_field', x: 227, y: 202, r: 8 },
    { id: 'millbrook', x: 284, y: 110, r: 14 },
    { id: 'mill', x: 278, y: 112, r: 4 },
    { id: 'farm_one', x: 293, y: 99, r: 6 },
    { id: 'farm_two', x: 293, y: 120, r: 6 },
    { id: 'millbrook_fields', x: 293, y: 105, r: 10 },
    { id: 'barn', x: 279, y: 121, r: 4 },
    { id: 'reedmouth', x: 308, y: 245, r: 14 },
    { id: 'stonecrop', x: 177, y: 47, r: 12 },
    { id: 'quarry', x: 195, y: 35, r: 14 },
    // The plain way west (POW-M8-33), at each end of it.
    { id: 'wood_road', x: 12, y: 171, r: 4 },
  ],
  // The Fog Ring is a landmark, so it has its name on the map already and a request may mark it by
  // that. Nothing that is there to be found is in these lists: no old yew, no lost camp, no shortcut.
  whisperwood: [
    { id: 'mossgate', x: 208, y: 208, r: 40 },
    { id: 'root_walk', x: 196, y: 120, r: 5 },
    { id: 'barkhollow', x: 80, y: 176, r: 18 },
    { id: 'glimmerpool', x: 112, y: 133, r: 16 },
    { id: 'wardens_lodge', x: 120, y: 52, r: 18 },
    { id: 'sinks', x: 96, y: 264, r: 32 },
    // Ways in, at the arch or the door.
    { id: 'wending', x: 221, y: 100, r: 3 },
    { id: 'spinners_deep', x: 290, y: 227, r: 3 },
    { id: 'old_watchtower', x: 50, y: 49, r: 3 },
    { id: 'wood_road', x: 372, y: 169, r: 4 },
  ],
  saltreach: [
    { id: 'port_brine', x: 176, y: 144, r: 48 },
    { id: 'long_pier', x: 240, y: 150, r: 16 },
    { id: 'brinefield', x: 88, y: 116, r: 24 },
    { id: 'gullrock', x: 244, y: 47, r: 18 },
    { id: 'causeway', x: 184, y: 236, r: 10 },
    { id: 'lampwick', x: 212, y: 244, r: 12 },
    { id: 'twins', x: 333, y: 145, r: 10 },
    { id: 'wreck_isle', x: 304, y: 208, r: 14 },
    { id: 'gannet_rock', x: 272, y: 272, r: 10 },
    // Doors on the flats south of Port Brine.
    { id: 'harbor_cellar', x: 136, y: 205, r: 3 },
    { id: 'rope_loft', x: 161, y: 205, r: 3 },
    { id: 'customs_house', x: 186, y: 205, r: 3 },
  ],
  // The towns and the quarry, each about its Waystone or its square (POW-M8-29).
  ironvale: [
    { id: 'anvil_rest', x: 176, y: 176, r: 48 },
    { id: 'copperbottom', x: 99, y: 207, r: 14 },
    { id: 'cinderwell', x: 299, y: 113, r: 14 },
    { id: 'oathhold', x: 296, y: 50, r: 16 },
    { id: 'quarry_cut', x: 113, y: 111, r: 12 },
  ],
  // Stiltwater, the three smaller places, and the land's own names (POW-M9-02).
  sunken_mire: [
    { id: 'stiltwater', x: 176, y: 176, r: 48 },
    { id: 'lowlight', x: 272, y: 238, r: 16 },
    { id: 'peatcut', x: 52, y: 176, r: 16 },
    { id: 'halfway_house', x: 240, y: 302, r: 14 },
    { id: 'weir', x: 176, y: 38, r: 16 },
    { id: 'duckwalk', x: 316, y: 112, r: 6 },
    { id: 'straight_ruins', x: 64, y: 80, r: 24 },
    { id: 'quaking_bog', x: 60, y: 256, r: 24 },
    { id: 'last_posts', x: 60, y: 326, r: 16 },
  ],
  // Highhearth, the three smaller places, and the land's own names (POW-M9-04).
  frostspine: [
    { id: 'highhearth', x: 208, y: 208, r: 48 },
    { id: 'snowline', x: 112, y: 334, r: 14 },
    { id: 'base_camp', x: 176, y: 304, r: 14 },
    { id: 'bell_court', x: 336, y: 176, r: 14 },
    { id: 'pilgrims_way', x: 17, y: 175, r: 14 },
    { id: 'lantern_road', x: 104, y: 180, r: 6 },
    { id: 'high_pasture', x: 216, y: 300, r: 24 },
    { id: 'glacier', x: 64, y: 256, r: 24 },
    { id: 'avalanche_valley', x: 312, y: 240, r: 24 },
    { id: 'broken_crags', x: 48, y: 126, r: 24 },
    { id: 'snowfields', x: 256, y: 120, r: 24 },
    { id: 'the_white', x: 210, y: 56, r: 24 },
    { id: 'summit', x: 144, y: 76, r: 14 },
  ],
  // The three wells, the smaller places, and the land's own names (POW-M9-06). Mirage's name stands at
  // whichever well it is at, so it is not in this table (`ui/menu/mapModel`).
  glass_desert: [
    { id: 'south_well', x: 180, y: 336, r: 14 },
    { id: 'west_well', x: 116, y: 274, r: 14 },
    { id: 'old_gate_well', x: 212, y: 114, r: 14 },
    { id: 'lantern_steps', x: 335, y: 240, r: 14 },
    { id: 'saltcamp', x: 80, y: 206, r: 14 },
    { id: 'map_hall', x: 80, y: 80, r: 14 },
    { id: 'mirror_stair', x: 367, y: 144, r: 12 },
    { id: 'burning_glass', x: 303, y: 83, r: 12 },
    { id: 'drovers_line', x: 262, y: 270, r: 6 },
    { id: 'red_canyons', x: 144, y: 64, r: 24 },
    { id: 'salt_pan', x: 48, y: 224, r: 24 },
    { id: 'buried_city', x: 212, y: 200, r: 24 },
    { id: 'glass_flats', x: 326, y: 110, r: 24 },
    { id: 'shade_cliffs', x: 308, y: 280, r: 20 },
  ],
  // Four places with people, the forge, and the land's own names (POW-M9-08).
  crown: [
    { id: 'cold_forge', x: 191, y: 240, r: 16 },
    { id: 'first_camp', x: 58, y: 222, r: 12 },
    { id: 'woodwards_lodge', x: 336, y: 266, r: 12 },
    { id: 'lightning_house', x: 56, y: 76, r: 12 },
    { id: 'west_gate', x: 14, y: 208, r: 12 },
    { id: 'east_gate', x: 366, y: 144, r: 12 },
    { id: 'palace', x: 208, y: 144, r: 24 },
    { id: 'the_keep', x: 208, y: 76, r: 16 },
    { id: 'storm_rim', x: 80, y: 60, r: 24 },
    { id: 'hanging_terraces', x: 64, y: 156, r: 24 },
    { id: 'crownwood', x: 330, y: 226, r: 24 },
    { id: 'outer_courts', x: 200, y: 312, r: 24 },
    { id: 'lower_streets', x: 70, y: 334, r: 20 },
    { id: 'the_drift', x: 262, y: 100, r: 24 },
  ],
  // The Undercroft has no open land to name: its sheets carry their depth's name (`ui/menu/mapGround`).
  undercroft: [],
};

/**
 * The homestead land (POW-M8-10, Fred's playtest): 64 x 64 tiles south of Millbrook with only a
 * post at each corner, easy to miss in open field. Unlike the places above it is shown whether or
 * not its ground is uncovered, from the moment Edda will give the deed, and once it is the
 * player's, by its new name. It is Dawnmeadow's.
 */
export const HOMESTEAD_PLACE: MapPlace & { region: string } = {
  id: 'homestead',
  region: 'dawnmeadow',
  x: HOMESTEAD.site.x + HOMESTEAD.site.w / 2,
  y: HOMESTEAD.site.y + HOMESTEAD.site.h / 2,
  r: HOMESTEAD.site.w / 2,
};

/** The town each request board stands in, for the map mark of a job it posted (POW-M8-30). */
export const REQUEST_BOARD_PLACES: Readonly<
  Record<
    string,
    { region: string; place: string } | { region: string; at: { x: number; y: number } }
  >
> = {
  'board.square': { region: 'dawnmeadow', place: 'hearthford' },
  'board.mossgate': { region: 'whisperwood', place: 'mossgate' },
  'board.port_brine': { region: 'saltreach', place: 'port_brine' },
  'board.stiltwater': { region: 'sunken_mire', place: 'stiltwater' },
  'board.highhearth': { region: 'frostspine', place: 'highhearth' },
  // On the city's own ground: from out on the sand it is wherever the gate is (`camps`).
  'board.mirage': { region: 'glass_desert', at: { x: 40, y: 427 } },
};

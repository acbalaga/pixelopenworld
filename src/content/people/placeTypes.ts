/**
 * Place types (POW-M4-12). A region's places and where they stand are in its pack.
 */

/** Where a place stands, in region tiles: `rect` is the place, `slots` are open tiles in it. */
export interface PlaceSpot {
  rect: { x: number; y: number; w: number; h: number };
  slots: readonly (readonly [number, number])[];
  /** A tile the people at this place face and keep off: the fire or bedroll of a camp. */
  focus?: readonly [number, number];
}

/** A named spot in a settlement or the countryside where people spend their hours. */
export interface PlaceDef {
  id: string;
  /** The settlement or area it is in. */
  area:
    | 'hearthford'
    | 'millbrook'
    | 'reedmouth'
    | 'stonecrop'
    | 'cairnmoor'
    | 'wayside'
    // Whisperwood (POW-M8-03C): the hub, the two camps, the Lodge and the wood itself.
    | 'mossgate'
    | 'barkhollow'
    | 'glimmerpool'
    | 'lodge'
    | 'whisperwood'
    // Saltreach (POW-M8-06 part C1): the port, its piers and the shrine, and the three outlying places.
    | 'portbrine'
    | 'piers'
    | 'tideflats'
    | 'brinefield'
    | 'gullrock'
    | 'lampwick'
    // Ironvale (POW-M8-08 part C1): the hub and its rail yards, the three camps, the cut and the Fells.
    | 'anvilrest'
    | 'yards'
    | 'copperbottom'
    | 'cinderwell'
    | 'oathhold'
    | 'quarry'
    | 'fells'
    // Sunken Mire (POW-M9-03 part B): the hub, its three small places, the Weir and the Last Posts.
    | 'stiltwater'
    | 'lowlight'
    | 'peatcut'
    | 'halfway'
    | 'weir'
    | 'last_posts'
    // Frostspine (POW-M9-05 part B): the monastery, the three camps, the glacier's foot and the pass.
    | 'highhearth'
    | 'snowline'
    | 'base_camp'
    | 'bell_court'
    | 'glacier'
    | 'pass'
    // The Glass Desert (POW-M9-07 part B): the caravan city, its villages and what stands on the sand.
    | 'mirage'
    | 'lantern_steps'
    | 'saltcamp'
    | 'map_hall'
    | 'oasis'
    | 'buried_city'
    | 'glass_flats'
    | 'mirror_stair'
    | 'dunes'
    // The Crown (POW-M9-08): the gate, the two camps, and each hermit's own ground.
    | 'west_gate'
    | 'undercroft'
    | 'first_camp'
    | 'cold_forge'
    | 'woodwards_lodge'
    | 'lightning_house'
    | 'leaning_wall'
    | 'hesters_stone'
    | 'crown_courts'
    | 'lower_streets';
  /** Indoors places shelter from weather. */
  indoors: boolean;
  /** The stamp part that makes up a Hearthford place. Absent for the rest. */
  part?: string;
  /** Its tile rectangle and standing tiles in the region. Absent until the place is built. */
  spot?: PlaceSpot;
}

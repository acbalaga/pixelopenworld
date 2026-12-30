import type { FillBiome } from '../fill';
import { REGION_CLIFFS } from '../fill';
import { FAR_BIOMES, FAR_WALLS, type FarWall } from './fill';

/** The six lands of the Unwritten (POW-M11-02, design/17, Six lands). */
export type FarLand =
  'grey_marsh' | 'white_fells' | 'red_waste' | 'long_grass' | 'stone_wood' | 'warm_ground';

export interface FarLandDef {
  id: FarLand;
  name: string;
  /** The two kinds of ground it is made of: the second lies where the patch noise is above `second`. */
  ground: readonly [FillBiome, FillBiome];
  second: number;
  /** Raised ground: where the noise for it is `above`, and what its edge is made of. */
  rise?: { above: number; face: string; top: string };
  /** Old paths trodden through whatever grows: how far apart, and half their width, of 65536. */
  paths?: { scale: number; half: number };
}

const ground = (id: string): FillBiome => {
  const b = FAR_BIOMES[id];
  if (!b) throw new Error(`no ground ${id}`);
  return b;
};
const BLACK_CLIFF = { face: 'tile.black_cliff', top: 'tile.black_cliff_top' } as const;
const GREY_CLIFF = { face: 'tile.grey_cliff', top: 'tile.grey_cliff_top' } as const;
const RED_CLIFF = REGION_CLIFFS.glass_desert as { face: string; top: string };

export const FAR_LANDS: Readonly<Record<FarLand, FarLandDef>> = {
  grey_marsh: {
    id: 'grey_marsh',
    name: 'Grey Marsh',
    ground: [ground('far_reeds'), ground('far_flats')],
    second: 34500,
  },
  white_fells: {
    id: 'white_fells',
    name: 'White Fells',
    ground: [ground('far_snow'), ground('far_blackrock')],
    second: 38000,
    rise: { above: 35000, ...BLACK_CLIFF },
  },
  red_waste: {
    id: 'red_waste',
    name: 'Red Waste',
    ground: [ground('far_pillars'), ground('far_redsand')],
    second: 35500,
    rise: { above: 33500, ...RED_CLIFF },
  },
  long_grass: {
    id: 'long_grass',
    name: 'Long Grass',
    ground: [ground('far_grass'), ground('far_lawn')],
    second: 42000,
    rise: { above: 41000, ...GREY_CLIFF },
    paths: { scale: 34, half: 2600 },
  },
  stone_wood: {
    id: 'stone_wood',
    name: 'Stone Wood',
    ground: [ground('far_stonewood'), ground('far_stoneglade')],
    second: 40500,
    rise: { above: 39500, ...GREY_CLIFF },
  },
  warm_ground: {
    id: 'warm_ground',
    name: 'Warm Ground',
    ground: [ground('far_mud'), ground('far_crust')],
    second: 33500,
    rise: { above: 38500, ...RED_CLIFF },
  },
};

export const FAR_LAND_IDS = Object.keys(FAR_LANDS) as readonly FarLand[];

/**
 * The three kinds a cell of the land can be. Cells of one kind never touch, so a land always ends at the
 * edge of its cell. Which of its two lands a cell is comes from its hash.
 */
export const FAR_KINDS: readonly (readonly [FarLand, FarLand])[] = [
  ['grey_marsh', 'long_grass'],
  ['white_fells', 'stone_wood'],
  ['red_waste', 'warm_ground'],
];

/** What stands behind the wall round the Continent, twelve chunks to a letter, as a map of it lies. */
export const FAR_WALL_OF: readonly (readonly FarWall[])[] = [
  [FAR_WALLS.desert, FAR_WALLS.desert, FAR_WALLS.frost, FAR_WALLS.frost],
  [FAR_WALLS.desert, FAR_WALLS.desert, FAR_WALLS.frost, FAR_WALLS.frost],
  [FAR_WALLS.mire, FAR_WALLS.mire, FAR_WALLS.mire, FAR_WALLS.mire],
];

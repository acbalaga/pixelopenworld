import { FILL_BIOMES, REGION_CLIFFS, type FillBiome, type ScatterEntry } from '../fill';
import { Terrain } from '../tileset';

/** What the ground of the Unwritten's six lands looks like (POW-M11-02, design/17), in the bake's own terms. */

const CATTAILS: readonly ScatterEntry[] = [
  { object: 'tile.cattail_0', weight: 1 },
  { object: 'tile.cattail_1', weight: 1 },
];
/** Grass taller than whoever walks in it. It hides them, and it hides what else is in it (`sim/far`). */
const TALL_GRASS: readonly ScatterEntry[] = [
  { object: 'tile.long_grass_0', weight: 3 },
  { object: 'tile.long_grass_1', weight: 3 },
  { object: 'tile.long_grass_2', weight: 2 },
];
/** A tree of the Stone Wood and its crown. */
const STONE_TREE = (v: 0 | 1, weight: number): ScatterEntry => ({
  object: `tile.stone_trunk_${v}_trunk`,
  overhead: `tile.stone_trunk_${v}_canopy`,
  weight,
});
const NONE: readonly ScatterEntry[] = [];

/** Water with nothing standing in it: what is firm shows only by what grows on it. */
const BARE_WATER = {
  objectRate: 0,
  objects: NONE,
  detailRate: 0.012,
  details: [{ detail: 'tile.lilypad', weight: 1 }],
};

const biome = (b: Omit<FillBiome, 'id'> & { id: string }): [string, FillBiome] => [b.id, b];

export const FAR_BIOMES: Readonly<Record<string, FillBiome>> = Object.fromEntries([
  // Grey Marsh: the Mire with nobody in it. Reeds and tussocks only where a boot holds.
  biome({
    id: 'far_reeds',
    ground: Terrain.Sedge,
    detailRate: 0.16,
    details: [
      { detail: 'tile.tussock', weight: 5 },
      { detail: 'tile.moss_0', weight: 1 },
    ],
    objectRate: 0.19,
    objects: CATTAILS,
    pools: [
      { ground: Terrain.Wade, above: 0.5 },
      { ground: Terrain.BlackWater, above: 0.72 },
    ],
    wet: BARE_WATER,
  }),
  biome({
    id: 'far_flats',
    ground: Terrain.Peat,
    detailRate: 0.2,
    details: [{ detail: 'tile.tussock', weight: 1 }],
    objectRate: 0.035,
    objects: [
      { object: 'tile.snag_0', weight: 2 },
      { object: 'tile.snag_1', weight: 2 },
      { object: 'tile.bush_dry_0', weight: 1 },
    ],
    pools: [
      { ground: Terrain.LowBog, above: 0.44 },
      { ground: Terrain.Wade, above: 0.56 },
      { ground: Terrain.Murk, above: 0.7 },
    ],
    wet: BARE_WATER,
  }),
  // White Fells: bare snow and black rock.
  biome({
    id: 'far_snow',
    ground: Terrain.Snow,
    detailRate: 0.03,
    details: [
      { detail: 'tile.tracks', weight: 1 },
      { detail: 'tile.rubble_1', weight: 2 },
    ],
    objectRate: 0.022,
    objects: [
      { object: 'tile.black_rock_0', weight: 4 },
      { object: 'tile.black_rock_1', weight: 4 },
      { object: 'tile.ice_spire_1', weight: 1 },
    ],
    pools: [
      { ground: Terrain.DeepSnow, above: 0.5 },
      { ground: Terrain.Ice, above: 0.8 },
    ],
  }),
  biome({
    id: 'far_blackrock',
    ground: Terrain.Slate,
    detailRate: 0.24,
    details: [
      { detail: 'tile.snow_patch_0', weight: 4 },
      { detail: 'tile.snow_patch_1', weight: 4 },
      { detail: 'tile.rubble_0', weight: 2 },
    ],
    objectRate: 0.075,
    objects: [
      { object: 'tile.black_rock_0', weight: 5 },
      { object: 'tile.black_rock_1', weight: 5 },
      { object: 'tile.cairn', weight: 1 },
    ],
    pools: [{ ground: Terrain.Snow, above: 0.45 }],
  }),
  // Red Waste: old red stone and long shadows.
  biome({
    id: 'far_pillars',
    ground: Terrain.RedFloor,
    detailRate: 0.08,
    details: [
      { detail: 'tile.red_pebbles', weight: 5 },
      { detail: 'tile.old_bones', weight: 1 },
    ],
    objectRate: 0.042,
    objects: [
      { object: 'tile.red_pillar_0', weight: 4 },
      { object: 'tile.red_pillar_1', weight: 4 },
      { object: 'tile.red_rock_0', weight: 2 },
      { object: 'tile.red_rock_1', weight: 2 },
    ],
    pools: [{ ground: Terrain.Dune, above: 0.62 }],
  }),
  biome({
    id: 'far_redsand',
    ground: Terrain.Dune,
    detailRate: 0.05,
    details: [
      { detail: 'tile.red_pebbles', weight: 3 },
      { detail: 'tile.silk_grass_wild', weight: 2 },
      { detail: 'tile.old_bones', weight: 1 },
    ],
    objectRate: 0.024,
    objects: [
      { object: 'tile.red_pillar_1', weight: 4 },
      { object: 'tile.red_rock_0', weight: 3 },
      { object: 'tile.cactus_0', weight: 1 },
      { object: 'tile.sand_bank', weight: 2 },
    ],
    pools: [{ ground: Terrain.RedFloor, above: 0.5 }],
    dry: {
      objectRate: 0.05,
      objects: [
        { object: 'tile.red_pillar_0', weight: 3 },
        { object: 'tile.red_rock_1', weight: 3 },
      ],
      detailRate: 0.08,
      details: [{ detail: 'tile.red_pebbles', weight: 1 }],
    },
  }),
  // Long Grass: taller than you, to the skyline, with old paths and lawns through it.
  biome({
    id: 'far_grass',
    ground: Terrain.Grass,
    detailRate: 0.05,
    details: [
      { detail: 'tile.flower_ochre_0', weight: 2 },
      { detail: 'tile.flower_white_0', weight: 1 },
    ],
    objectRate: 0.97,
    objects: TALL_GRASS,
  }),
  biome({
    id: 'far_lawn',
    ground: Terrain.Grass,
    detailRate: 0.12,
    details: [
      { detail: 'tile.flower_ochre_0', weight: 3 },
      { detail: 'tile.flower_white_0', weight: 2 },
      { detail: 'tile.fern_0', weight: 1 },
    ],
    objectRate: 0.07,
    objects: [
      ...TALL_GRASS,
      { object: 'tile.bush_dry_0', weight: 1 },
      { object: 'tile.rock', weight: 1 },
    ],
  }),
  // Stone Wood: a forest turned to stone, its boughs close enough overhead to keep the weather out.
  biome({
    id: 'far_stonewood',
    ground: Terrain.Slate,
    detailRate: 0.1,
    details: [
      { detail: 'tile.rubble_0', weight: 3 },
      { detail: 'tile.rubble_1', weight: 3 },
      { detail: 'tile.moss_1', weight: 2 },
    ],
    objectRate: 0.12,
    objects: [
      STONE_TREE(0, 5),
      STONE_TREE(1, 5),
      { object: 'tile.stone_stump', weight: 2 },
      { object: 'tile.stone_log', weight: 1 },
    ],
    pools: [{ ground: Terrain.Scree, above: 0.6 }],
    dry: {
      objectRate: 0.06,
      objects: [STONE_TREE(0, 2), { object: 'tile.stone_stump', weight: 1 }],
      detailRate: 0.1,
      details: [{ detail: 'tile.moss_1', weight: 1 }],
    },
  }),
  biome({
    id: 'far_stoneglade',
    ground: Terrain.Scree,
    detailRate: 0.12,
    details: [
      { detail: 'tile.rubble_0', weight: 2 },
      { detail: 'tile.moss_0', weight: 2 },
    ],
    objectRate: 0.075,
    objects: [
      STONE_TREE(1, 4),
      { object: 'tile.stone_stump', weight: 3 },
      { object: 'tile.stone_log', weight: 3 },
      { object: 'tile.rock', weight: 1 },
    ],
  }),
  // Warm Ground: steam, hot pools, orange mud.
  biome({
    id: 'far_mud',
    ground: Terrain.OrangeMud,
    detailRate: 0.09,
    details: [
      { detail: 'tile.sulfur_crust', weight: 4 },
      { detail: 'tile.mud_pot', weight: 3 },
    ],
    objectRate: 0.02,
    objects: [
      { object: 'tile.steam_vent', weight: 2 },
      { object: 'tile.rock', weight: 2 },
      { object: 'tile.tree_dead_0_trunk', overhead: 'tile.tree_dead_0_canopy', weight: 1 },
    ],
    pools: [{ ground: Terrain.Spring, above: 0.72 }],
  }),
  biome({
    id: 'far_crust',
    ground: Terrain.Scree,
    detailRate: 0.16,
    details: [
      { detail: 'tile.sulfur_crust', weight: 5 },
      { detail: 'tile.tussock', weight: 1 },
    ],
    objectRate: 0.03,
    objects: [
      { object: 'tile.rock', weight: 3 },
      { object: 'tile.steam_vent', weight: 2 },
    ],
    pools: [
      { ground: Terrain.OrangeMud, above: 0.42 },
      { ground: Terrain.Spring, above: 0.68 },
    ],
  }),
]);

/** The wall round the Continent: the bake's own walls (`fill.ts`), and the face of it seen from the south. */
export interface FarWall {
  biome: FillBiome;
  face?: string;
}
const wall = (id: string, region?: string): FarWall => {
  const face = region ? REGION_CLIFFS[region]?.face : undefined;
  return { biome: FILL_BIOMES[id] as FillBiome, ...(face ? { face } : {}) };
};
/** By what stands behind it. */
export const FAR_WALLS = {
  mire: wall('greybank'),
  frost: wall('whitewall', 'frostspine'),
  desert: wall('redwall', 'glass_desert'),
} as const;

/** Objects out here that stand in nobody's way. Everything else on the object layer is solid. */
export const FAR_OPEN_OBJECTS: readonly string[] = [
  ...CATTAILS.map((e) => e.object as string),
  ...TALL_GRASS.map((e) => e.object as string),
  'tile.bush_dry_0',
  'tile.bush_berry_0',
  'tile.snow_bush',
  'tile.stump',
];

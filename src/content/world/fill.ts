import { Terrain, tilesetId } from './tileset';

/**
 * Fill tables (POW-M4-02): what a biome looks like where no stamp, road or river says otherwise.
 * Rates are the chance per tile, from a seeded hash, so a bake is repeatable. Tile ids are tile
 * definition ids. Content, so it is data here and not in the systems that read it.
 */
export interface ScatterEntry {
  /** Object layer tile (a trunk, a bush, a rock). */
  object?: string;
  /** Overhead layer tile (a canopy), drawn over the avatar. */
  overhead?: string;
  /** Detail layer tile (a flower). */
  detail?: string;
  weight: number;
}

/** What is strewn over one kind of ground, and how thickly. */
export interface ScatterTable {
  objectRate: number;
  objects: readonly ScatterEntry[];
  detailRate: number;
  details: readonly ScatterEntry[];
}

export interface FillBiome {
  id: string;
  ground: number;
  /** Chance a tile gets a detail (flowers). */
  detailRate: number;
  details: readonly ScatterEntry[];
  /** Chance a tile gets an object (trees, bushes, rocks). */
  objectRate: number;
  objects: readonly ScatterEntry[];
  /**
   * Canopy tiles (POW-M8-02 part B), laid overhead on every open tile of the biome that no tree
   * crown already covers. Roads, rivers, stamps and cliffs, and a tile either side of a road, stay
   * open to the sky.
   */
  canopy?: readonly string[];
  /**
   * Pools (POW-M9-02): wet ground laid over the biome's own by one smooth noise field, so a pool runs
   * on across a biome's edge. Each entry takes the tiles where the field is at least `above` (0 to
   * 1); the last that fits wins, so list the edges of a pool before its middle.
   */
  pools?: readonly { ground: number; above: number }[];
  /** What grows in the biome's wading water. */
  wet?: ScatterTable;
  /** What stands on a pool's dry ground (POW-M9-27). Without one, nothing does. */
  dry?: ScatterTable;
  /** A true wall: every tile is solid, and no one is meant to find anything in it. */
  wall?: true;
}

/** The forest canopy's variants, for the biomes that have one. */
const CANOPY = ['tile.canopy_0', 'tile.canopy_1', 'tile.canopy_2', 'tile.canopy_3'] as const;

const tree = (name: string, weight: number): ScatterEntry => ({
  object: `tile.tree_${name}_trunk`,
  overhead: `tile.tree_${name}_canopy`,
  weight,
});
const flower = (name: string, weight: number): ScatterEntry => ({
  detail: `tile.flower_${name}_0`,
  weight,
});

/** An alder and its hanging crown. */
const ALDER = (weight: number): ScatterEntry => ({
  object: 'tile.alder_trunk',
  overhead: 'tile.alder_canopy',
  weight,
});
/** An ironpalm and its fronds. */
const IRONPALM = (v: 0 | 1, weight: number): ScatterEntry => ({
  object: `tile.ironpalm_${v}_trunk`,
  overhead: `tile.ironpalm_${v}_canopy`,
  weight,
});
/** A crownwood: white bark and a crown of gold. */
const CROWNWOOD = (v: 0 | 1, weight: number): ScatterEntry => ({
  object: `tile.crownwood_${v}_trunk`,
  overhead: `tile.crownwood_${v}_canopy`,
  weight,
});
/** A cloud pine and its snowed crown. */
const CLOUD_PINE = (v: 0 | 1, weight: number): ScatterEntry => ({
  object: `tile.cloudpine_${v}_trunk`,
  overhead: `tile.cloudpine_${v}_canopy`,
  weight,
});
const CATTAILS: readonly ScatterEntry[] = [
  { object: 'tile.cattail_0', weight: 1 },
  { object: 'tile.cattail_1', weight: 1 },
];
const LILIES: readonly ScatterEntry[] = [{ detail: 'tile.lilypad', weight: 1 }];
/** What the Mire's open wading water holds: reeds at a rate, and lilies. */
const reedy = (objectRate: number): NonNullable<FillBiome['wet']> => ({
  objectRate,
  objects: CATTAILS,
  detailRate: 0.05,
  details: LILIES,
});

/** The Crown's paving, wherever it shows through the grass, and its grass wherever that shows through. */
const CROWN_PAVED: ScatterTable = {
  detailRate: 0.12,
  details: [
    { detail: 'tile.pave_weed_0', weight: 4 },
    { detail: 'tile.pave_weed_1', weight: 4 },
    { detail: 'tile.pave_crack', weight: 3 },
  ],
  objectRate: 0.026,
  objects: [
    { object: 'tile.crown_column', weight: 2 },
    { object: 'tile.crown_column_broken', weight: 4 },
    { object: 'tile.crown_urn', weight: 2 },
    { object: 'tile.statue_footman', weight: 1 },
    { object: 'tile.plinth_empty', weight: 1 },
    { object: 'tile.wall_crown_broken', weight: 2 },
    { object: 'tile.crown_rock_1', weight: 2 },
  ],
};
const CROWN_GRASSED: ScatterTable = {
  detailRate: 0.09,
  details: [flower('white', 3), flower('ochre', 2), flower('violet', 1)],
  objectRate: 0.034,
  objects: [
    { object: 'tile.hedge_ball', weight: 3 },
    { object: 'tile.hedge_block', weight: 2 },
    { object: 'tile.crown_rock_1', weight: 2 },
    { object: 'tile.stump', weight: 1 },
    CROWNWOOD(0, 2),
    CROWNWOOD(1, 2),
  ],
};

export const FILL_BIOMES: Readonly<Record<string, FillBiome>> = {
  // Sunken Mire (POW-M9-02, regions/05-sunken-mire). Its pools come from one field for the whole
  // region: a biome says how high the water stands in it, and what grows there.
  eelshallows: {
    id: 'eelshallows',
    ground: Terrain.Sedge,
    detailRate: 0.02,
    details: [flower('white', 1)],
    objectRate: 0.05,
    objects: [...CATTAILS, { object: 'tile.bush_green_0', weight: 1 }],
    pools: [
      { ground: Terrain.Wade, above: 0.44 },
      { ground: Terrain.BlackWater, above: 0.68 },
    ],
    wet: reedy(0.05),
  },
  lanternreeds: {
    id: 'lanternreeds',
    ground: Terrain.Sedge,
    detailRate: 0.02,
    details: [flower('ochre', 1)],
    objectRate: 0.16,
    objects: CATTAILS,
    pools: [
      { ground: Terrain.Wade, above: 0.42 },
      { ground: Terrain.BlackWater, above: 0.7 },
    ],
    wet: reedy(0.18),
  },
  drownedwood: {
    id: 'drownedwood',
    ground: Terrain.Peat,
    detailRate: 0.05,
    details: [{ detail: 'tile.moss_0', weight: 1 }],
    objectRate: 0.08,
    objects: [
      ALDER(3),
      { object: 'tile.snag_0', weight: 2 },
      { object: 'tile.snag_1', weight: 2 },
      { object: 'tile.bush_dry_0', weight: 1 },
    ],
    pools: [
      { ground: Terrain.Wade, above: 0.42 },
      { ground: Terrain.BlackWater, above: 0.7 },
    ],
    wet: {
      objectRate: 0.05,
      objects: [
        { object: 'tile.snag_0', weight: 3 },
        { object: 'tile.snag_1', weight: 3 },
        ...CATTAILS,
      ],
      detailRate: 0.04,
      details: LILIES,
    },
  },
  alderswamp: {
    id: 'alderswamp',
    ground: Terrain.Sedge,
    detailRate: 0.06,
    details: [
      { detail: 'tile.fern_0', weight: 2 },
      { detail: 'tile.moss_1', weight: 1 },
    ],
    objectRate: 0.13,
    objects: [ALDER(7), { object: 'tile.bush_green_0', weight: 2 }],
    pools: [
      { ground: Terrain.Wade, above: 0.52 },
      { ground: Terrain.BlackWater, above: 0.76 },
    ],
    wet: reedy(0.06),
  },
  peatfields: {
    id: 'peatfields',
    ground: Terrain.Peat,
    detailRate: 0.03,
    details: [{ detail: 'tile.tussock', weight: 1 }],
    objectRate: 0.012,
    objects: [
      { object: 'tile.bush_dry_0', weight: 3 },
      { object: 'tile.peat_stack', weight: 2 },
    ],
    pools: [
      { ground: Terrain.LowBog, above: 0.55 },
      { ground: Terrain.Wade, above: 0.7 },
    ],
    wet: reedy(0.06),
  },
  stillmarsh: {
    id: 'stillmarsh',
    ground: Terrain.Sedge,
    detailRate: 0.02,
    details: [{ detail: 'tile.mushroom_0', weight: 1 }],
    objectRate: 0.05,
    objects: [...CATTAILS, { object: 'tile.snag_1', weight: 1 }],
    pools: [
      { ground: Terrain.LowBog, above: 0.45 },
      { ground: Terrain.Murk, above: 0.66 },
    ],
  },
  quakingbog: {
    id: 'quakingbog',
    ground: Terrain.Peat,
    detailRate: 0.05,
    details: [
      { detail: 'tile.moss_0', weight: 2 },
      { detail: 'tile.tussock', weight: 1 },
    ],
    objectRate: 0.03,
    objects: [
      { object: 'tile.snag_0', weight: 1 },
      { object: 'tile.bush_dry_0', weight: 2 },
      ...CATTAILS,
    ],
    pools: [
      { ground: Terrain.LowBog, above: 0.48 },
      { ground: Terrain.Murk, above: 0.7 },
    ],
  },
  straightruins: {
    id: 'straightruins',
    ground: Terrain.Sedge,
    detailRate: 0.02,
    details: [{ detail: 'tile.rubble_0', weight: 1 }],
    objectRate: 0.012,
    objects: [
      { object: 'tile.row_ruin', weight: 2 },
      { object: 'tile.bush_dry_0', weight: 1 },
    ],
    pools: [{ ground: Terrain.Wade, above: 0.68 }],
    wet: reedy(0.03),
  },
  weirpools: {
    id: 'weirpools',
    ground: Terrain.Sedge,
    detailRate: 0.02,
    details: [flower('white', 1)],
    objectRate: 0.04,
    objects: [...CATTAILS, { object: 'tile.rock', weight: 1 }],
    pools: [
      { ground: Terrain.Wade, above: 0.44 },
      { ground: Terrain.BlackWater, above: 0.6 },
    ],
    wet: reedy(0.04),
  },
  lastposts: {
    id: 'lastposts',
    ground: Terrain.LowBog,
    detailRate: 0.03,
    details: [{ detail: 'tile.moss_0', weight: 1 }],
    objectRate: 0.05,
    objects: [...CATTAILS, { object: 'tile.snag_0', weight: 1 }],
    pools: [
      { ground: Terrain.Wade, above: 0.48 },
      { ground: Terrain.BlackWater, above: 0.74 },
    ],
    wet: reedy(0.1),
  },
  duckwalk: {
    id: 'duckwalk',
    ground: Terrain.Sedge,
    detailRate: 0.03,
    details: [flower('ochre', 1)],
    objectRate: 0.05,
    objects: [...CATTAILS, ALDER(1), { object: 'tile.bush_green_0', weight: 1 }],
    pools: [
      { ground: Terrain.Wade, above: 0.42 },
      { ground: Terrain.BlackWater, above: 0.66 },
    ],
    wet: reedy(0.07),
  },
  // The Grey Bank: the world's edge until M11. Reed too thick to pass, and fog.
  greybank: {
    id: 'greybank',
    ground: Terrain.LowBog,
    detailRate: 0,
    details: [],
    objectRate: 1,
    objects: [
      { object: 'tile.reedwall_0', weight: 1 },
      { object: 'tile.reedwall_1', weight: 1 },
    ],
    wall: true,
  },
  // Frostspine (POW-M9-04, regions/06-frostspine). Deep snow lies in one field across the region, and
  // ice shows through it on the glacier. The wall is the world's edge and every cliff's middle.
  whitewall: {
    id: 'whitewall',
    ground: Terrain.Snow,
    detailRate: 0,
    details: [],
    objectRate: 1,
    objects: [{ object: 'tile.snow_cliff_top', weight: 1 }],
    wall: true,
  },
  snowpasture: {
    id: 'snowpasture',
    ground: Terrain.Snow,
    detailRate: 0.05,
    details: [
      { detail: 'tile.tracks', weight: 2 },
      { detail: 'tile.tussock', weight: 3 },
    ],
    objectRate: 0.025,
    objects: [
      { object: 'tile.snow_bush', weight: 4 },
      { object: 'tile.snow_rock_0', weight: 1 },
      { object: 'tile.snow_rock_1', weight: 1 },
    ],
    pools: [{ ground: Terrain.DeepSnow, above: 0.62 }],
  },
  lanternroad: {
    id: 'lanternroad',
    ground: Terrain.Snow,
    detailRate: 0.03,
    details: [{ detail: 'tile.tracks', weight: 1 }],
    objectRate: 0.045,
    objects: [CLOUD_PINE(0, 2), CLOUD_PINE(1, 1), { object: 'tile.snow_bush', weight: 2 }],
    pools: [{ ground: Terrain.DeepSnow, above: 0.55 }],
  },
  cloudpines: {
    id: 'cloudpines',
    ground: Terrain.Needles,
    detailRate: 0.03,
    details: [{ detail: 'tile.tracks', weight: 1 }],
    objectRate: 0.16,
    objects: [
      CLOUD_PINE(0, 5),
      CLOUD_PINE(1, 5),
      { object: 'tile.snow_bush', weight: 2 },
      { object: 'tile.snow_rock_0', weight: 1 },
    ],
    pools: [{ ground: Terrain.Snow, above: 0.5 }],
  },
  glacier: {
    id: 'glacier',
    ground: Terrain.Snow,
    detailRate: 0.01,
    details: [{ detail: 'tile.tracks', weight: 1 }],
    objectRate: 0.035,
    objects: [
      { object: 'tile.ice_spire_0', weight: 2 },
      { object: 'tile.ice_spire_1', weight: 2 },
      { object: 'tile.snow_rock_1', weight: 1 },
    ],
    pools: [{ ground: Terrain.Ice, above: 0.38 }],
  },
  avalanchevalley: {
    id: 'avalanchevalley',
    ground: Terrain.DeepSnow,
    detailRate: 0.01,
    details: [{ detail: 'tile.tracks', weight: 1 }],
    objectRate: 0.05,
    objects: [
      { object: 'tile.snow_rock_0', weight: 3 },
      { object: 'tile.snow_rock_1', weight: 3 },
      { object: 'tile.snow_bush', weight: 1 },
    ],
    pools: [{ ground: Terrain.Snow, above: 0.56 }],
  },
  snowfields: {
    id: 'snowfields',
    ground: Terrain.DeepSnow,
    detailRate: 0.02,
    details: [{ detail: 'tile.tracks', weight: 1 }],
    objectRate: 0.012,
    objects: [
      { object: 'tile.snow_rock_1', weight: 1 },
      { object: 'tile.snow_bush', weight: 1 },
    ],
    pools: [{ ground: Terrain.Snow, above: 0.5 }],
  },
  crags: {
    id: 'crags',
    ground: Terrain.Scree,
    detailRate: 0.14,
    details: [
      { detail: 'tile.snow_patch_0', weight: 3 },
      { detail: 'tile.snow_patch_1', weight: 3 },
      { detail: 'tile.rubble_0', weight: 1 },
    ],
    objectRate: 0.07,
    objects: [
      { object: 'tile.snow_rock_0', weight: 4 },
      { object: 'tile.snow_rock_1', weight: 4 },
      { object: 'tile.cairn', weight: 1 },
    ],
    pools: [{ ground: Terrain.Snow, above: 0.48 }],
  },
  ledgewalk: {
    id: 'ledgewalk',
    ground: Terrain.Slate,
    detailRate: 0.12,
    details: [
      { detail: 'tile.snow_patch_0', weight: 2 },
      { detail: 'tile.snow_patch_1', weight: 2 },
      { detail: 'tile.rubble_1', weight: 1 },
    ],
    objectRate: 0.05,
    objects: [
      { object: 'tile.snow_rock_0', weight: 3 },
      { object: 'tile.snow_flags', weight: 1 },
      { object: 'tile.cairn', weight: 1 },
    ],
    pools: [{ ground: Terrain.Snow, above: 0.5 }],
  },
  thewhite: {
    id: 'thewhite',
    ground: Terrain.Snow,
    detailRate: 0.01,
    details: [{ detail: 'tile.tracks', weight: 1 }],
    objectRate: 0.014,
    objects: [
      { object: 'tile.snow_rock_1', weight: 2 },
      { object: 'tile.ice_spire_1', weight: 1 },
    ],
    pools: [{ ground: Terrain.DeepSnow, above: 0.42 }],
  },
  summitslopes: {
    id: 'summitslopes',
    ground: Terrain.Snow,
    detailRate: 0.04,
    details: [{ detail: 'tile.rubble_0', weight: 1 }],
    objectRate: 0.05,
    objects: [
      { object: 'tile.snow_rock_0', weight: 3 },
      { object: 'tile.snow_rock_1', weight: 3 },
      { object: 'tile.ice_spire_0', weight: 1 },
    ],
    pools: [
      { ground: Terrain.DeepSnow, above: 0.55 },
      { ground: Terrain.Ice, above: 0.74 },
    ],
  },
  // The Glass Desert (POW-M9-06, regions/07-glass-desert). Hard sand shows through the dunes, and the
  // glass comes up out of them in one field across the flats. The wall is red rock.
  redwall: {
    id: 'redwall',
    ground: Terrain.RedFloor,
    detailRate: 0,
    details: [],
    objectRate: 1,
    objects: [{ object: 'tile.red_cliff_top', weight: 1 }],
    wall: true,
  },
  softdunes: {
    id: 'softdunes',
    ground: Terrain.Dune,
    detailRate: 0.035,
    details: [
      { detail: 'tile.sand_tracks', weight: 4 },
      { detail: 'tile.silk_grass_wild', weight: 2 },
      { detail: 'tile.old_bones', weight: 1 },
    ],
    objectRate: 0.02,
    objects: [
      { object: 'tile.cactus_0', weight: 4 },
      { object: 'tile.cactus_1', weight: 4 },
      { object: 'tile.red_rock_0', weight: 2 },
      { object: 'tile.sand_bank', weight: 3 },
    ],
    pools: [{ ground: Terrain.Drove, above: 0.66 }],
  },
  droverline: {
    id: 'droverline',
    ground: Terrain.Dune,
    detailRate: 0.04,
    details: [
      { detail: 'tile.sand_tracks', weight: 5 },
      { detail: 'tile.silk_grass_wild', weight: 2 },
    ],
    objectRate: 0.014,
    objects: [
      { object: 'tile.cactus_1', weight: 2 },
      { object: 'tile.red_rock_1', weight: 1 },
      { object: 'tile.sand_bank', weight: 2 },
    ],
    pools: [{ ground: Terrain.Drove, above: 0.58 }],
  },
  oasis: {
    id: 'oasis',
    ground: Terrain.Dune,
    detailRate: 0.08,
    details: [
      { detail: 'tile.silk_grass_wild', weight: 4 },
      { detail: 'tile.sand_tracks', weight: 1 },
    ],
    objectRate: 0.05,
    objects: [IRONPALM(0, 4), IRONPALM(1, 4), { object: 'tile.cactus_1', weight: 1 }],
    pools: [{ ground: Terrain.Grass, above: 0.52 }],
  },
  whitepan: {
    id: 'whitepan',
    ground: Terrain.SaltPan,
    detailRate: 0.012,
    details: [
      { detail: 'tile.old_bones', weight: 1 },
      { detail: 'tile.sand_tracks', weight: 2 },
    ],
    objectRate: 0.012,
    objects: [
      { object: 'tile.salt_stack', weight: 1 },
      { object: 'tile.red_rock_1', weight: 1 },
    ],
    pools: [{ ground: Terrain.Dune, above: 0.68 }],
  },
  redcanyons: {
    id: 'redcanyons',
    ground: Terrain.RedFloor,
    detailRate: 0.09,
    details: [
      { detail: 'tile.red_pebbles', weight: 5 },
      { detail: 'tile.silk_grass_wild', weight: 1 },
    ],
    objectRate: 0.045,
    objects: [
      { object: 'tile.red_rock_0', weight: 4 },
      { object: 'tile.red_rock_1', weight: 4 },
      { object: 'tile.cactus_0', weight: 1 },
    ],
    pools: [{ ground: Terrain.Dune, above: 0.62 }],
  },
  glassflats: {
    id: 'glassflats',
    ground: Terrain.Dune,
    detailRate: 0.015,
    details: [
      { detail: 'tile.red_pebbles', weight: 1 },
      { detail: 'tile.sand_tracks', weight: 1 },
    ],
    objectRate: 0.03,
    objects: [
      { object: 'tile.glass_spire_0', weight: 3 },
      { object: 'tile.glass_spire_1', weight: 3 },
      { object: 'tile.red_rock_1', weight: 1 },
    ],
    pools: [{ ground: Terrain.Glass, above: 0.4 }],
  },
  buriedcity: {
    id: 'buriedcity',
    ground: Terrain.OldPaving,
    detailRate: 0.03,
    details: [
      { detail: 'tile.sand_tracks', weight: 2 },
      { detail: 'tile.red_pebbles', weight: 1 },
    ],
    objectRate: 0.045,
    objects: [
      { object: 'tile.old_column', weight: 2 },
      { object: 'tile.old_column_broken', weight: 3 },
      { object: 'tile.old_jars', weight: 2 },
      { object: 'tile.jar_fallen', weight: 2 },
      { object: 'tile.sand_bank', weight: 4 },
    ],
    pools: [{ ground: Terrain.Dune, above: 0.52 }],
  },
  shadecliffs: {
    id: 'shadecliffs',
    ground: Terrain.RedFloor,
    detailRate: 0.07,
    details: [
      { detail: 'tile.red_pebbles', weight: 4 },
      { detail: 'tile.silk_grass_wild', weight: 2 },
    ],
    objectRate: 0.03,
    objects: [
      { object: 'tile.red_rock_0', weight: 3 },
      { object: 'tile.red_rock_1', weight: 3 },
      { object: 'tile.cactus_0', weight: 1 },
      IRONPALM(0, 1),
    ],
    pools: [{ ground: Terrain.Dune, above: 0.6 }],
  },
  // The Crown (POW-M9-08, regions/08-the-crown). Meadow comes up through the paving wherever nobody has
  // swept it for a very long time, which is everywhere.
  crownscarp: {
    id: 'crownscarp',
    ground: Terrain.StormRock,
    detailRate: 0,
    details: [],
    objectRate: 1,
    objects: [{ object: 'tile.crown_cliff_top', weight: 1 }],
    wall: true,
  },
  opensky: {
    id: 'opensky',
    ground: Terrain.Sky,
    detailRate: 0,
    details: [],
    objectRate: 0,
    objects: [],
  },
  kingsverge: {
    id: 'kingsverge',
    ground: Terrain.Grass,
    detailRate: 0.09,
    details: [flower('white', 3), flower('ochre', 3), { detail: 'tile.gold_leaves', weight: 1 }],
    objectRate: 0.034,
    objects: [
      { object: 'tile.crown_rock_1', weight: 2 },
      { object: 'tile.crown_column_broken', weight: 1 },
      { object: 'tile.hedge_ball', weight: 2 },
      { object: 'tile.hedge_block', weight: 1 },
      { object: 'tile.crown_urn', weight: 1 },
      { object: 'tile.stump', weight: 1 },
      CROWNWOOD(0, 2),
      CROWNWOOD(1, 1),
    ],
    pools: [{ ground: Terrain.WhitePave, above: 0.62 }],
    dry: CROWN_PAVED,
  },
  outercourts: {
    id: 'outercourts',
    ground: Terrain.WhitePave,
    detailRate: 0.11,
    details: [
      { detail: 'tile.pave_weed_0', weight: 4 },
      { detail: 'tile.pave_weed_1', weight: 4 },
      { detail: 'tile.pave_crack', weight: 3 },
    ],
    objectRate: 0.036,
    objects: [
      { object: 'tile.crown_column', weight: 2 },
      { object: 'tile.crown_column_broken', weight: 3 },
      { object: 'tile.crown_urn', weight: 2 },
      { object: 'tile.statue_footman', weight: 2 },
      { object: 'tile.plinth_empty', weight: 1 },
      { object: 'tile.hedge_ball', weight: 1 },
      { object: 'tile.wall_crown_broken', weight: 2 },
      { object: 'tile.crown_rock_1', weight: 2 },
    ],
    pools: [{ ground: Terrain.Grass, above: 0.6 }],
    dry: CROWN_GRASSED,
  },
  hangingterraces: {
    id: 'hangingterraces',
    ground: Terrain.Grass,
    detailRate: 0.09,
    details: [flower('white', 2), flower('rose', 3), flower('violet', 2), flower('ochre', 1)],
    objectRate: 0.055,
    objects: [
      { object: 'tile.hedge_ball', weight: 4 },
      { object: 'tile.hedge_block', weight: 4 },
      { object: 'tile.hedge_spire', weight: 3 },
      { object: 'tile.hedge_stag', weight: 1 },
      { object: 'tile.crown_urn', weight: 1 },
    ],
    pools: [{ ground: Terrain.WhitePave, above: 0.66 }],
    dry: CROWN_PAVED,
  },
  crownwood: {
    id: 'crownwood',
    ground: Terrain.GoldLitter,
    detailRate: 0.06,
    details: [{ detail: 'tile.gold_leaves', weight: 4 }, flower('ochre', 1)],
    objectRate: 0.085,
    objects: [CROWNWOOD(0, 5), CROWNWOOD(1, 5), { object: 'tile.crown_rock_1', weight: 1 }],
    pools: [{ ground: Terrain.Grass, above: 0.62 }],
    dry: CROWN_GRASSED,
  },
  stormrim: {
    id: 'stormrim',
    ground: Terrain.StormRock,
    detailRate: 0.05,
    details: [{ detail: 'tile.storm_scorch', weight: 1 }],
    objectRate: 0.04,
    objects: [
      { object: 'tile.crown_rock_0', weight: 4 },
      { object: 'tile.crown_rock_1', weight: 4 },
      { object: 'tile.storm_spire_0', weight: 2 },
      { object: 'tile.storm_spire_1', weight: 2 },
    ],
    pools: [{ ground: Terrain.Grass, above: 0.7 }],
    // Flowers alone: Overcast lies low over it, and goes round it at night.
    dry: { ...CROWN_GRASSED, objectRate: 0 },
  },
  driftrim: {
    id: 'driftrim',
    ground: Terrain.Grass,
    detailRate: 0.09,
    details: [flower('white', 3), { detail: 'tile.pave_weed_0', weight: 1 }],
    objectRate: 0.032,
    objects: [
      { object: 'tile.crown_rock_1', weight: 2 },
      { object: 'tile.crown_column_broken', weight: 1 },
      { object: 'tile.hedge_ball', weight: 1 },
      { object: 'tile.wall_crown_broken', weight: 1 },
    ],
    pools: [{ ground: Terrain.WhitePave, above: 0.55 }],
    dry: CROWN_PAVED,
  },
  gildedhalls: {
    id: 'gildedhalls',
    ground: Terrain.GiltFloor,
    detailRate: 0.08,
    details: [
      { detail: 'tile.pave_weed_1', weight: 3 },
      { detail: 'tile.gold_leaves', weight: 2 },
    ],
    objectRate: 0.036,
    objects: [
      { object: 'tile.gilt_pillar', weight: 3 },
      { object: 'tile.gilt_pillar_scraped', weight: 3 },
      { object: 'tile.crown_urn', weight: 1 },
      { object: 'tile.chair_gilt', weight: 1 },
      { object: 'tile.crown_rock_1', weight: 1 },
    ],
    pools: [{ ground: Terrain.WhitePave, above: 0.5 }],
    dry: CROWN_PAVED,
  },
  lowerstreets: {
    id: 'lowerstreets',
    ground: Terrain.UnderCobble,
    detailRate: 0.09,
    details: [
      { detail: 'tile.pave_weed_0', weight: 3 },
      { detail: 'tile.pave_crack', weight: 2 },
    ],
    objectRate: 0.045,
    objects: [
      { object: 'tile.wall_crown_broken', weight: 3 },
      { object: 'tile.crown_rock_1', weight: 2 },
      { object: 'tile.crown_column_broken', weight: 2 },
      { object: 'tile.street_sign', weight: 1 },
    ],
    pools: [{ ground: Terrain.Grass, above: 0.6 }],
    dry: CROWN_GRASSED,
  },
  // Dawnmeadow (M4-04). Open downs: grass, a few bushes and rocks, wide views.
  downs: {
    id: 'downs',
    ground: Terrain.Grass,
    detailRate: 0.05,
    details: [flower('white', 3), flower('ochre', 2), flower('violet', 1)],
    objectRate: 0.012,
    objects: [
      { object: 'tile.bush_green_0', weight: 3 },
      { object: 'tile.rock', weight: 2 },
      tree('oak_0', 1),
    ],
  },
  // A rocky rise: bare earth, rock, dry scrub.
  rise: {
    id: 'rise',
    ground: Terrain.Dirt,
    detailRate: 0.005,
    details: [flower('ochre', 1)],
    objectRate: 0.06,
    objects: [
      { object: 'tile.rock', weight: 5 },
      { object: 'tile.bush_dry_0', weight: 2 },
    ],
  },
  // Moor: dirt, dry bush, dead trees.
  moor: {
    id: 'moor',
    ground: Terrain.Dirt,
    detailRate: 0.03,
    details: [flower('violet', 2), flower('rose', 1)],
    objectRate: 0.045,
    objects: [
      { object: 'tile.bush_dry_0', weight: 4 },
      tree('dead_0', 2),
      { object: 'tile.rock', weight: 2 },
    ],
  },
  // Marsh: wet grass, reeds as green bushes.
  marsh: {
    id: 'marsh',
    ground: Terrain.Grass,
    detailRate: 0.04,
    details: [flower('white', 2), flower('violet', 1)],
    objectRate: 0.07,
    objects: [
      { object: 'tile.bush_green_0', weight: 4 },
      { object: 'tile.reeds_0', weight: 3 },
      { object: 'tile.reeds_1', weight: 3 },
      tree('birch_0', 1),
    ],
  },
  // Open water.
  sea: { id: 'sea', ground: Terrain.Water, detailRate: 0, details: [], objectRate: 0, objects: [] },
  meadow: {
    id: 'meadow',
    ground: Terrain.Grass,
    detailRate: 0.06,
    details: [flower('white', 3), flower('rose', 2), flower('ochre', 2), flower('violet', 1)],
    objectRate: 0.025,
    objects: [
      tree('oak_0', 3),
      tree('oak_1', 3),
      tree('birch_0', 1),
      { object: 'tile.bush_green_0', weight: 3 },
      { object: 'tile.bush_berry_0', weight: 1 },
      { object: 'tile.rock', weight: 1 },
    ],
  },
  woodland: {
    id: 'woodland',
    ground: Terrain.Grass,
    detailRate: 0.02,
    details: [flower('white', 2), flower('violet', 1)],
    objectRate: 0.16,
    objects: [
      tree('oak_0', 4),
      tree('oak_1', 4),
      tree('birch_0', 2),
      tree('autumn_0', 1),
      { object: 'tile.bush_green_0', weight: 2 },
    ],
  },
  pinewood: {
    id: 'pinewood',
    ground: Terrain.Grass,
    detailRate: 0.01,
    details: [flower('violet', 1)],
    objectRate: 0.14,
    objects: [tree('pine_0', 4), tree('pine_1', 4), { object: 'tile.rock', weight: 1 }],
  },
  scrub: {
    id: 'scrub',
    ground: Terrain.Dirt,
    detailRate: 0.01,
    details: [flower('ochre', 1)],
    objectRate: 0.05,
    objects: [
      { object: 'tile.bush_dry_0', weight: 4 },
      tree('dead_0', 1),
      { object: 'tile.rock', weight: 2 },
    ],
  },
  // Whisperwood (POW-M8-02). Old wood: tall oaks over moss and ferns, light through the gaps.
  oldwood: {
    id: 'oldwood',
    canopy: CANOPY,
    ground: Terrain.Grass,
    detailRate: 0.09,
    details: [
      { detail: 'tile.moss_0', weight: 4 },
      { detail: 'tile.fern_0', weight: 3 },
      { detail: 'tile.fern_1', weight: 2 },
      { detail: 'tile.mushroom_0', weight: 1 },
      flower('white', 1),
    ],
    objectRate: 0.15,
    objects: [
      tree('oak_0', 3),
      tree('oak_1', 3),
      tree('oak_2', 3),
      tree('birch_1', 1),
      tree('pine_2', 1),
      { object: 'tile.bush_green_1', weight: 2 },
      { object: 'tile.bush_green_2', weight: 1 },
      { object: 'tile.stump', weight: 1 },
    ],
  },
  // Deep wood: the thickest part of the forest, more trunk than gap, ferns everywhere.
  deepwood: {
    id: 'deepwood',
    canopy: CANOPY,
    ground: Terrain.Grass,
    detailRate: 0.14,
    details: [
      { detail: 'tile.fern_0', weight: 4 },
      { detail: 'tile.fern_1', weight: 3 },
      { detail: 'tile.moss_1', weight: 3 },
      { detail: 'tile.mushroom_0', weight: 2 },
    ],
    objectRate: 0.21,
    objects: [
      tree('oak_2', 4),
      tree('pine_0', 2),
      tree('pine_1', 2),
      tree('pine_2', 3),
      tree('dead_1', 1),
      { object: 'tile.bush_green_2', weight: 2 },
    ],
  },
  // Greymaw's walk (POW-M8-03): the track the old bear treads every night through the old and deep
  // wood. Trampled bare of trees and open to the sky, so it shows from the Lookout Pine.
  bearwalk: {
    id: 'bearwalk',
    ground: Terrain.Grass,
    detailRate: 0.05,
    details: [
      { detail: 'tile.moss_0', weight: 3 },
      { detail: 'tile.moss_1', weight: 2 },
      { detail: 'tile.mushroom_0', weight: 1 },
    ],
    objectRate: 0,
    objects: [],
  },
  // The Eaves: the forest's sunny edge, thinner trees and berry bushes.
  eaves: {
    id: 'eaves',
    ground: Terrain.Grass,
    detailRate: 0.06,
    details: [flower('white', 2), flower('violet', 1), { detail: 'tile.fern_1', weight: 2 }],
    objectRate: 0.08,
    objects: [
      tree('oak_0', 2),
      tree('oak_1', 2),
      tree('birch_0', 2),
      tree('birch_1', 1),
      { object: 'tile.bush_berry_0', weight: 2 },
      { object: 'tile.bush_berry_1', weight: 1 },
      { object: 'tile.bush_green_1', weight: 1 },
    ],
  },
  // Barkhollow woods: worked forest, stumps and log piles between the standing trees.
  barkwood: {
    id: 'barkwood',
    ground: Terrain.Grass,
    detailRate: 0.05,
    details: [
      { detail: 'tile.moss_0', weight: 2 },
      { detail: 'tile.fern_0', weight: 1 },
    ],
    objectRate: 0.11,
    objects: [
      tree('oak_0', 2),
      tree('oak_2', 2),
      tree('pine_1', 2),
      { object: 'tile.stump', weight: 3 },
      { object: 'tile.log_pile', weight: 1 },
    ],
  },
  // The Sinks: wet ground between the trees, reeds, pale birch and dead snags.
  fen: {
    id: 'fen',
    ground: Terrain.Grass,
    detailRate: 0.06,
    details: [{ detail: 'tile.moss_1', weight: 3 }, flower('white', 1)],
    objectRate: 0.09,
    objects: [
      { object: 'tile.reeds_0', weight: 3 },
      { object: 'tile.reeds_1', weight: 3 },
      { object: 'tile.bush_green_1', weight: 2 },
      tree('birch_1', 1),
      tree('dead_1', 2),
    ],
  },
  // Shore: sand-coloured earth, driftwood and rocks.
  shore: {
    id: 'shore',
    ground: Terrain.Dirt,
    detailRate: 0.01,
    details: [flower('ochre', 1)],
    objectRate: 0.025,
    objects: [
      { object: 'tile.driftwood', weight: 3 },
      { object: 'tile.rock', weight: 2 },
    ],
  },
  // Saltreach (POW-M8-04). The sea: water with foam at the shore, sand under its edge.
  brine_sea: {
    id: 'brine_sea',
    ground: Terrain.Sea,
    detailRate: 0,
    details: [],
    objectRate: 0,
    objects: [],
  },
  // Dunes and the beach: sand, dune grass, driftwood and shells.
  dunes: {
    id: 'dunes',
    ground: Terrain.Sand,
    detailRate: 0.07,
    details: [
      { detail: 'tile.dune_grass_0', weight: 4 },
      { detail: 'tile.dune_grass_1', weight: 3 },
      { detail: 'tile.shell', weight: 1 },
    ],
    objectRate: 0.012,
    objects: [
      { object: 'tile.driftwood', weight: 3 },
      { object: 'tile.rock', weight: 2 },
      { object: 'tile.bush_dry_0', weight: 1 },
    ],
  },
  // Salt pans: white crust ground in the pans, a few heaps and rocks.
  saltpan: {
    id: 'saltpan',
    ground: Terrain.Salt,
    detailRate: 0.05,
    details: [
      { detail: 'tile.salt_crust', weight: 3 },
      { detail: 'tile.shell', weight: 1 },
    ],
    objectRate: 0.008,
    objects: [
      { object: 'tile.salt_heap', weight: 2 },
      { object: 'tile.rock', weight: 1 },
    ],
  },
  // Tide flats: wet sand, pools, kelp and shells, rock shelves.
  tideflat: {
    id: 'tideflat',
    ground: Terrain.WetSand,
    detailRate: 0.08,
    details: [
      { detail: 'tile.tide_pool', weight: 2 },
      { detail: 'tile.kelp', weight: 3 },
      { detail: 'tile.shell', weight: 3 },
    ],
    objectRate: 0.02,
    objects: [{ object: 'tile.rock_shelf', weight: 3 }],
  },
  // Heath: dry ground, heather and low scrub, rocks.
  heath: {
    id: 'heath',
    ground: Terrain.Grass,
    detailRate: 0.1,
    details: [
      { detail: 'tile.heather_0', weight: 4 },
      { detail: 'tile.heather_1', weight: 3 },
      flower('violet', 1),
    ],
    objectRate: 0.035,
    objects: [
      { object: 'tile.bush_dry_0', weight: 4 },
      { object: 'tile.rock', weight: 3 },
      tree('dead_0', 1),
    ],
  },
  // Brinefield: farmland fed with kelp, salt-wind grass and hedgerow.
  brinefarm: {
    id: 'brinefarm',
    ground: Terrain.Grass,
    detailRate: 0.06,
    details: [flower('white', 2), flower('ochre', 2), { detail: 'tile.dune_grass_0', weight: 2 }],
    objectRate: 0.02,
    objects: [
      { object: 'tile.bush_green_1', weight: 3 },
      { object: 'tile.rock', weight: 1 },
      tree('oak_1', 1),
    ],
  },
  // Cliff top: short turf and bare rock, gull perches, little cover.
  clifftop: {
    id: 'clifftop',
    ground: Terrain.Grass,
    detailRate: 0.05,
    details: [{ detail: 'tile.heather_0', weight: 2 }, flower('white', 2), flower('ochre', 1)],
    objectRate: 0.03,
    objects: [
      { object: 'tile.rock', weight: 4 },
      { object: 'tile.bush_dry_0', weight: 2 },
      { object: 'tile.gull_perch', weight: 1 },
    ],
  },
  // Cliffs and sea stacks: bare rock rising out of the water.
  stacks: {
    id: 'stacks',
    ground: Terrain.Dirt,
    detailRate: 0,
    details: [],
    objectRate: 0.09,
    objects: [
      { object: 'tile.sea_stack', weight: 3 },
      { object: 'tile.rock', weight: 3 },
      { object: 'tile.gull_perch', weight: 1 },
    ],
  },
  // Ironvale (POW-M8-07, regions/04). The peaks: bare slate and rock, snow in the hollows.
  peaks: {
    id: 'peaks',
    ground: Terrain.Slate,
    detailRate: 0.05,
    details: [
      { detail: 'tile.snow_patch_0', weight: 3 },
      { detail: 'tile.snow_patch_1', weight: 2 },
      { detail: 'tile.rubble_0', weight: 2 },
    ],
    objectRate: 0.07,
    objects: [{ object: 'tile.rock', weight: 1 }],
  },
  // The high pass approach: slate and snow, hardly a bush.
  highpass: {
    id: 'highpass',
    ground: Terrain.Slate,
    detailRate: 0.13,
    details: [
      { detail: 'tile.snow_patch_0', weight: 4 },
      { detail: 'tile.snow_patch_1', weight: 4 },
      { detail: 'tile.rubble_1', weight: 1 },
    ],
    objectRate: 0.03,
    objects: [
      { object: 'tile.rock', weight: 4 },
      { object: 'tile.bush_dry_0', weight: 1 },
    ],
  },
  // The Fells: tough grass and heather, stones, a wind-bent pine.
  fells: {
    id: 'fells',
    ground: Terrain.Grass,
    detailRate: 0.14,
    details: [
      { detail: 'tile.tussock', weight: 5 },
      { detail: 'tile.heather_0', weight: 4 },
      { detail: 'tile.heather_1', weight: 3 },
      { detail: 'tile.rubble_0', weight: 1 },
    ],
    objectRate: 0.03,
    objects: [
      { object: 'tile.rock', weight: 4 },
      { object: 'tile.bush_dry_0', weight: 2 },
      tree('pine_0', 1),
    ],
  },
  // The lower hills: grass over stone, scattered pines, wide views up to the town.
  lowhills: {
    id: 'lowhills',
    ground: Terrain.Grass,
    detailRate: 0.08,
    details: [{ detail: 'tile.tussock', weight: 4 }, flower('white', 1), flower('ochre', 2)],
    objectRate: 0.03,
    objects: [
      tree('pine_0', 2),
      tree('pine_1', 2),
      { object: 'tile.bush_green_1', weight: 2 },
      { object: 'tile.rock', weight: 2 },
    ],
  },
  // The quarries: split slate, squared blocks left behind.
  quarry: {
    id: 'quarry',
    ground: Terrain.Slate,
    detailRate: 0.07,
    details: [
      { detail: 'tile.rubble_0', weight: 3 },
      { detail: 'tile.rubble_1', weight: 3 },
    ],
    objectRate: 0.035,
    objects: [
      { object: 'tile.rock', weight: 4 },
      { object: 'tile.quarry_block', weight: 2 },
    ],
  },
  // The mine heads: gravel, spoil, dead scrub.
  minehead: {
    id: 'minehead',
    ground: Terrain.Scree,
    detailRate: 0.05,
    details: [
      { detail: 'tile.rubble_0', weight: 3 },
      { detail: 'tile.tussock', weight: 2 },
    ],
    objectRate: 0.032,
    objects: [
      { object: 'tile.spoil_heap', weight: 3 },
      { object: 'tile.rock', weight: 3 },
      { object: 'tile.bush_dry_0', weight: 2 },
      { object: 'tile.stump', weight: 1 },
    ],
  },
  // The old works: slate floors and fallen stone.
  oldworks: {
    id: 'oldworks',
    ground: Terrain.Slate,
    detailRate: 0.1,
    details: [
      { detail: 'tile.rubble_0', weight: 4 },
      { detail: 'tile.rubble_1', weight: 4 },
      { detail: 'tile.tussock', weight: 1 },
    ],
    objectRate: 0.03,
    objects: [
      { object: 'tile.quarry_block', weight: 2 },
      { object: 'tile.spoil_heap', weight: 2 },
      tree('dead_0', 1),
    ],
  },
  // The hot springs: gravel crusted yellow, vents.
  hotspring: {
    id: 'hotspring',
    ground: Terrain.Scree,
    detailRate: 0.07,
    details: [
      { detail: 'tile.sulfur_crust', weight: 4 },
      { detail: 'tile.tussock', weight: 1 },
    ],
    objectRate: 0.018,
    objects: [
      { object: 'tile.steam_vent', weight: 2 },
      { object: 'tile.rock', weight: 3 },
    ],
  },
  // The rail yards' surrounds: cinders and worn gravel.
  railyard: {
    id: 'railyard',
    ground: Terrain.Scree,
    detailRate: 0.04,
    details: [{ detail: 'tile.rubble_1', weight: 1 }],
    objectRate: 0.01,
    objects: [
      { object: 'tile.spoil_heap', weight: 1 },
      { object: 'tile.bush_dry_0', weight: 1 },
    ],
  },
  // The gorge: a dark slate floor, boulders, scrub by the stream.
  gorge: {
    id: 'gorge',
    ground: Terrain.Slate,
    detailRate: 0.06,
    details: [
      { detail: 'tile.rubble_0', weight: 3 },
      { detail: 'tile.moss_1', weight: 2 },
    ],
    objectRate: 0.055,
    objects: [
      { object: 'tile.rock', weight: 5 },
      { object: 'tile.bush_dry_0', weight: 2 },
      tree('dead_1', 1),
    ],
  },
  // A clearing for a settlement or camp: grass, flowers and moss, almost no trees.
  glade: {
    id: 'glade',
    ground: Terrain.Grass,
    detailRate: 0.06,
    details: [flower('white', 2), flower('violet', 1), { detail: 'tile.moss_0', weight: 2 }],
    objectRate: 0.01,
    objects: [{ object: 'tile.bush_green_1', weight: 2 }, tree('birch_1', 1)],
  },
};

/** Tiles a drop in elevation turns into. The face is the wall you see from the south. */
export const CLIFF_TILES = { face: 'tile.cave_wall_face', top: 'tile.cave_wall_top' } as const;
/** Regions whose cliffs are not the plain brown rock (POW-M9-04). */
export const REGION_CLIFFS: Readonly<Record<string, { face: string; top: string }>> = {
  frostspine: { face: 'tile.snow_cliff', top: 'tile.snow_cliff_top' },
  glass_desert: { face: 'tile.red_cliff', top: 'tile.red_cliff_top' },
  crown: { face: 'tile.crown_cliff', top: 'tile.crown_cliff_top' },
};

/** Resolved tileset ids, so the baker does not look names up per tile. */
export function scatterIds(e: ScatterEntry): { object: number; overhead: number; detail: number } {
  return {
    object: e.object ? tilesetId(e.object) : 0,
    overhead: e.overhead ? tilesetId(e.overhead) : 0,
    detail: e.detail ? tilesetId(e.detail) : 0,
  };
}

import { Terrain } from '../tileset';
import type { FarLand } from './lands';

/** What the characters of a place's picture are in each land (POW-M11-04, `stamps.ts`). */
export interface FarDress {
  /** What a path is trodden down to, and the theme of the rooms under this land. */
  path: number;
  /** Under a pond. Shallow: nobody is stopped by it. */
  pond: number;
  /** A wall by the tiles beside it: `low` runs along or down with piers, `high` has a face and a top. */
  wall:
    | { low: readonly [across: string, down: string, pier: string] }
    | { high: readonly [face: string, top: string] };
  fallen: readonly string[];
  column: string;
  stone: string;
  tent: string;
  seat: string;
  crates: string;
  barrel: string;
  jars: string;
  fuel: string;
  rack: string;
  well: string;
  wrecks: readonly string[];
  boulder: readonly string[];
  tree: readonly { object: string; overhead?: string }[];
  bush: string;
  cairn: string;
  pole: string;
  litter: readonly string[];
  bloom: readonly string[];
  /** Burns after dark (`atmosphere.ts` lights it). */
  light: string;
}

const LOW = { low: ['tile.wall_stone_h', 'tile.wall_stone_v', 'tile.wall_stone_post'] } as const;
const DEAD = [0, 1].map((v) => ({
  object: `tile.tree_dead_${v}_trunk`,
  overhead: `tile.tree_dead_${v}_canopy`,
}));
const PLAIN = {
  crates: 'tile.crate',
  barrel: 'tile.barrel',
  jars: 'tile.jars',
  fuel: 'tile.log_pile',
  rack: 'tile.drying_rack',
  seat: 'tile.stump',
  well: 'tile.cistern',
  cairn: 'tile.cairn',
  fallen: ['tile.rubble_0', 'tile.rubble_1'],
} as const;

export const FAR_DRESS: Readonly<Record<FarLand, FarDress>> = {
  grey_marsh: {
    ...PLAIN,
    path: Terrain.Deck,
    pond: Terrain.Wade,
    wall: { high: ['tile.wall_weir', 'tile.wall_weir_top'] },
    column: 'tile.reed_pole',
    stone: 'tile.white_stone',
    tent: 'tile.felt_tent',
    fuel: 'tile.peat_stack',
    rack: 'tile.eel_trap',
    wrecks: ['tile.punt', 'tile.crushed_cart'],
    boulder: ['tile.snag_0', 'tile.snag_1'],
    tree: DEAD,
    bush: 'tile.bush_dry_0',
    pole: 'tile.white_stake',
    litter: ['tile.tussock', 'tile.dg_l_reed', 'tile.dg_l_rope'],
    bloom: ['tile.tussock', 'tile.moss_0', 'tile.fern_0'],
    light: 'tile.lamp_pole',
  },
  white_fells: {
    ...PLAIN,
    path: Terrain.Court,
    pond: Terrain.Ice,
    wall: { high: ['tile.wall_dressed', 'tile.wall_dressed_rampart'] },
    fallen: ['tile.rubble_0', 'tile.snow_patch_0'],
    column: 'tile.ice_spire_1',
    stone: 'tile.cairn',
    tent: 'tile.felt_tent',
    fuel: 'tile.pine_logs',
    rack: 'tile.sled_rack',
    wrecks: ['tile.crushed_cart', 'tile.buried_roof'],
    boulder: ['tile.black_rock_0', 'tile.black_rock_1'],
    tree: [0, 1].map((v) => ({
      object: `tile.cloudpine_${v}_trunk`,
      overhead: `tile.cloudpine_${v}_canopy`,
    })),
    bush: 'tile.snow_bush',
    pole: 'tile.summit_flag',
    litter: ['tile.tracks', 'tile.rubble_1', 'tile.snow_patch_1'],
    bloom: ['tile.tussock', 'tile.snow_patch_0'],
    light: 'tile.brazier',
  },
  red_waste: {
    ...PLAIN,
    path: Terrain.Drove,
    pond: Terrain.WetSand,
    wall: { high: ['tile.old_wall', 'tile.old_wall_top'] },
    fallen: ['tile.red_pebbles', 'tile.rubble_0'],
    column: 'tile.old_column_broken',
    stone: 'tile.old_column',
    tent: 'tile.silk_tent_0',
    seat: 'tile.camel_saddle',
    jars: 'tile.old_jars',
    fuel: 'tile.salt_stack',
    rack: 'tile.sail_post',
    well: 'tile.water_jars',
    wrecks: ['tile.half_wheel', 'tile.wagon_store'],
    boulder: ['tile.red_rock_0', 'tile.red_rock_1'],
    tree: [0, 1].map((v) => ({
      object: `tile.ironpalm_${v}_trunk`,
      overhead: `tile.ironpalm_${v}_canopy`,
    })),
    bush: 'tile.cactus_1',
    pole: 'tile.drover_pole',
    litter: ['tile.red_pebbles', 'tile.old_bones', 'tile.sand_tracks'],
    bloom: ['tile.silk_grass_wild'],
    light: 'tile.lamp_row',
  },
  long_grass: {
    ...PLAIN,
    path: Terrain.Dirt,
    pond: Terrain.Wade,
    wall: LOW,
    column: 'tile.old_column_broken',
    stone: 'tile.white_stone',
    tent: 'tile.felt_tent',
    wrecks: ['tile.crushed_cart', 'tile.wagon_home'],
    boulder: ['tile.rock'],
    tree: [
      { object: 'tile.tree_oak_0_trunk', overhead: 'tile.tree_oak_0_canopy' },
      { object: 'tile.tree_birch_0_trunk', overhead: 'tile.tree_birch_0_canopy' },
      { object: 'tile.tree_blossom_0_trunk', overhead: 'tile.tree_blossom_0_canopy' },
    ],
    bush: 'tile.bush_berry_0',
    pole: 'tile.drover_pole',
    litter: ['tile.dg_l_straw', 'tile.dg_l_sack', 'tile.fern_0'],
    bloom: ['tile.flower_ochre_0', 'tile.flower_white_0', 'tile.flower_rose_0', 'tile.fern_1'],
    light: 'tile.lantern_post',
  },
  stone_wood: {
    ...PLAIN,
    path: Terrain.Cobble,
    pond: Terrain.Wade,
    wall: { high: ['tile.wall_dressed', 'tile.wall_dressed_rampart'] },
    column: 'tile.stone_stump',
    stone: 'tile.white_stone',
    tent: 'tile.felt_tent',
    seat: 'tile.stone_log',
    wrecks: ['tile.mine_cart_ore', 'tile.crushed_cart'],
    boulder: ['tile.rock', 'tile.stone_stump'],
    tree: [0, 1].map((v) => ({
      object: `tile.stone_trunk_${v}_trunk`,
      overhead: `tile.stone_trunk_${v}_canopy`,
    })),
    bush: 'tile.stone_stump',
    pole: 'tile.signal_post',
    litter: ['tile.rubble_0', 'tile.moss_1', 'tile.dg_l_shard'],
    bloom: ['tile.moss_0', 'tile.moss_1', 'tile.mushroom_0', 'tile.fern_1'],
    light: 'tile.lantern_post',
  },
  warm_ground: {
    ...PLAIN,
    path: Terrain.Scree,
    pond: Terrain.WetSand,
    wall: LOW,
    fallen: ['tile.rubble_0', 'tile.sulfur_crust'],
    column: 'tile.old_column_broken',
    stone: 'tile.cairn',
    tent: 'tile.felt_tent',
    wrecks: ['tile.crushed_cart', 'tile.half_wheel'],
    boulder: ['tile.rock', 'tile.red_rock_0'],
    tree: DEAD,
    bush: 'tile.bush_dry_0',
    pole: 'tile.drover_pole',
    litter: ['tile.sulfur_crust', 'tile.rubble_1', 'tile.old_bones'],
    bloom: ['tile.tussock', 'tile.moss_0'],
    light: 'tile.lantern_post',
  },
};
/** The same in every land. */
export const FAR_COMMON = {
  bigBones: 'tile.dg_p_ribs',
  bones: 'tile.old_bones',
  nest: 'tile.dg_p_eggs',
  ash: 'tile.dg_l_ash',
  fence: ['tile.fence_h', 'tile.fence_v', 'tile.fence_post'],
} as const;

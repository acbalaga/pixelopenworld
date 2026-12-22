import type { TileCollision } from '../sprites/types';
import type { TileFlag } from './fixtures';
import { DUNGEON_THEMES, FLOOR_TERRAIN_BASE, floorBases, themeTiles } from './dungeons/themes';
import { LITTER_IDS, PIECE_IDS, POOL_IDS } from './dungeons/setDressing';

/** Terrain ids stored in the chunk ground layer. 0 means nothing. */
export const Terrain = {
  None: 0,
  Grass: 1,
  Dirt: 2,
  Water: 3,
  Cobble: 4,
  Planks: 5,
  Cave: 6,
  // Saltreach (POW-M8-04): sand, wet sand, salt crust, and the sea (water with sand under its edge).
  Sand: 7,
  WetSand: 8,
  Salt: 9,
  Sea: 10,
  // Shallows (POW-M8-05): sea the avatar can swim, painted by a region's shallows mask.
  Shallows: 11,
  // Ironvale (POW-M8-07): hill gravel, split slate, and hot spring water.
  Scree: 12,
  Slate: 13,
  Spring: 14,
} as const;

/** How each terrain is drawn. Overlays are autotiled on top of the base grass. */
export interface TerrainInfo {
  id: number;
  key: string;
  collision: TileCollision;
  /** Overlay terrains draw a blob autotile sprite over the base. */
  overlay?: { sprite: string; phases: number };
  /** Drawn in place of grass as the base, picked per tile by a hash. */
  bases?: readonly string[];
}

export const TERRAINS: readonly TerrainInfo[] = [
  { id: Terrain.Grass, key: 'grass', collision: 'none' },
  { id: Terrain.Dirt, key: 'dirt', collision: 'none', overlay: { sprite: 'auto.dirt', phases: 1 } },
  {
    id: Terrain.Water,
    key: 'water',
    collision: 'water',
    overlay: { sprite: 'auto.water', phases: 2 },
  },
  {
    id: Terrain.Cobble,
    key: 'cobble',
    collision: 'none',
    bases: ['tile.cobble_0', 'tile.cobble_1'],
  },
  { id: Terrain.Planks, key: 'planks', collision: 'none', bases: ['tile.planks_0'] },
  {
    id: Terrain.Cave,
    key: 'cave',
    collision: 'none',
    bases: ['tile.cave_floor_0', 'tile.cave_floor_1'],
  },
  { id: Terrain.Sand, key: 'sand', collision: 'none', bases: ['tile.sand_0', 'tile.sand_1'] },
  {
    id: Terrain.WetSand,
    key: 'wetsand',
    collision: 'none',
    bases: ['tile.wetsand_0', 'tile.wetsand_1'],
  },
  { id: Terrain.Salt, key: 'salt', collision: 'none', bases: ['tile.salt_0', 'tile.salt_1'] },
  // The sea: water that foams at the shore over sand, two phases (surf).
  {
    id: Terrain.Sea,
    key: 'sea',
    collision: 'water',
    bases: ['tile.sand_0', 'tile.sand_1'],
    overlay: { sprite: 'auto.surf', phases: 2 },
  },
  // Shallows: light water over sand. Walkable, and walking in starts a swim (src/sim/swim.ts).
  {
    id: Terrain.Shallows,
    key: 'shallows',
    collision: 'none',
    bases: ['tile.sand_0', 'tile.sand_1'],
    overlay: { sprite: 'auto.shallows', phases: 2 },
  },
  { id: Terrain.Scree, key: 'scree', collision: 'none', bases: ['tile.scree_0', 'tile.scree_1'] },
  { id: Terrain.Slate, key: 'slate', collision: 'none', bases: ['tile.slate_0', 'tile.slate_1'] },
  // Hot spring water over gravel, steam in two phases. Water like any other: it stops a walker.
  {
    id: Terrain.Spring,
    key: 'spring',
    collision: 'water',
    bases: ['tile.scree_0', 'tile.scree_1'],
    overlay: { sprite: 'auto.spring', phases: 2 },
  },
  // The dungeons' own floors (POW-M8-12), one to a theme, from id 64 up.
  ...DUNGEON_THEMES.map((t, i) => ({
    id: FLOOR_TERRAIN_BASE + i,
    key: `dg_${t.id}`,
    collision: 'none' as const,
    bases: floorBases(t.id),
  })),
];

/** Water that lies below the ground beside it, so its banks are shaded (D38). */
export const BANKED_WATER: ReadonlySet<number> = new Set([Terrain.Water, Terrain.Spring]);
/** Built over the water, not beside it: no bank. */
export const OVER_WATER: ReadonlySet<number> = new Set([Terrain.Planks]);
/** Laid stone and bare rock, which grass grows over at the edge (POW-M12-07). */
export const GRASS_GROWS_OVER: ReadonlySet<number> = new Set([
  Terrain.Cobble,
  Terrain.Scree,
  Terrain.Slate,
]);

/** Sprite ids of the three grass variants, picked per tile by a hash. */
export const GRASS_VARIANTS: readonly string[] = ['tile.grass_0', 'tile.grass_1', 'tile.grass_2'];

/**
 * Tile ids for the detail, object and overhead layers. Id is index + 1 (0 is empty). Append only:
 * baked chunks store these numbers, so reordering would break them.
 */
export const TILESET: readonly string[] = [
  'tile.rock',
  'tile.tree_oak_0_trunk',
  'tile.tree_oak_0_canopy',
  'tile.tree_oak_1_trunk',
  'tile.tree_oak_1_canopy',
  'tile.tree_pine_0_trunk',
  'tile.tree_pine_0_canopy',
  'tile.tree_pine_1_trunk',
  'tile.tree_pine_1_canopy',
  'tile.tree_autumn_0_trunk',
  'tile.tree_autumn_0_canopy',
  'tile.tree_birch_0_trunk',
  'tile.tree_birch_0_canopy',
  'tile.tree_blossom_0_trunk',
  'tile.tree_blossom_0_canopy',
  'tile.tree_dead_0_trunk',
  'tile.tree_dead_0_canopy',
  'tile.bush_green_0',
  'tile.bush_berry_0',
  'tile.bush_dry_0',
  'tile.flower_white_0',
  'tile.flower_rose_0',
  'tile.flower_ochre_0',
  'tile.flower_violet_0',
  // The slice map (M1-07).
  'tile.cave_wall_top',
  'tile.cave_wall_face',
  'tile.torch',
  'tile.cave_arch',
  ...(['red', 'slate'] as const).flatMap((c) =>
    ([0, 1] as const).flatMap((row) =>
      (['l', 'm', 'r'] as const).map((col) => `tile.roof_${c}_${row}${col}`),
    ),
  ),
  'tile.wall_plaster',
  'tile.wall_window',
  'tile.wall_door',
  'tile.wall_shop',
  'tile.fence_h',
  'tile.fence_v',
  'tile.fence_post',
  'tile.crate',
  'tile.barrel',
  'tile.sign_post',
  'tile.board',
  // Dawnmeadow's own art (M4-04). Appended: chunk files store these ids by position.
  ...([0, 1] as const).flatMap((row) =>
    (['l', 'm', 'r'] as const).map((col) => `tile.roof_thatch_${row}${col}`),
  ),
  'tile.wall_timber',
  'tile.wall_timber_window',
  'tile.wall_timber_door',
  'tile.wall_stone_h',
  'tile.wall_stone_v',
  'tile.wall_stone_post',
  'tile.crop_barley_0',
  'tile.crop_barley_1',
  'tile.hay_bale',
  'tile.reeds_0',
  'tile.reeds_1',
  // Appended (G6a playtest): the lit doorway of the inn stairs.
  'tile.door_open',
  // Whisperwood (POW-M8-02): more of the generated trees and bushes for the old wood, then the
  // region's own art. Appended: chunk files store these ids by position.
  'tile.tree_oak_2_trunk',
  'tile.tree_oak_2_canopy',
  'tile.tree_pine_2_trunk',
  'tile.tree_pine_2_canopy',
  'tile.tree_birch_1_trunk',
  'tile.tree_birch_1_canopy',
  'tile.tree_dead_1_trunk',
  'tile.tree_dead_1_canopy',
  'tile.bush_green_1',
  'tile.bush_green_2',
  'tile.bush_berry_1',
  'tile.root_h',
  'tile.root_v',
  'tile.root_knot',
  'tile.root_arch',
  'tile.wall_bark',
  'tile.wall_bark_window',
  'tile.wall_bark_door',
  ...([0, 1] as const).flatMap((row) =>
    (['l', 'm', 'r'] as const).map((col) => `tile.roof_moss_${row}${col}`),
  ),
  'tile.moss_0',
  'tile.moss_1',
  'tile.fern_0',
  'tile.fern_1',
  'tile.mushroom_0',
  'tile.lantern_post',
  'tile.stilts',
  'tile.drying_rack',
  'tile.rack_fish',
  'tile.log_pile',
  'tile.stump',
  'tile.target_straw',
  'tile.loom_cloth',
  'tile.white_stone',
  'tile.driftwood',
  'tile.trough',
  'tile.reed_pole',
  'tile.bole_bark',
  'tile.bell_drowned',
  'tile.serpent_hump',
  'tile.ladder_bark',
  'tile.canopy_0',
  'tile.canopy_1',
  'tile.canopy_2',
  'tile.canopy_3',
  // Saltreach (POW-M8-04): its own art, after the canopy tiles. Appended: chunk files store these ids by position.
  'tile.dune_grass_0',
  'tile.dune_grass_1',
  'tile.heather_0',
  'tile.heather_1',
  'tile.salt_crust',
  'tile.tide_pool',
  'tile.kelp',
  'tile.shell',
  'tile.rock_shelf',
  'tile.sea_stack',
  'tile.net_rack',
  'tile.buoy',
  'tile.lobster_pot',
  'tile.wall_lime',
  'tile.wall_lime_window',
  'tile.wall_lime_door',
  'tile.lighthouse_band_a',
  'tile.lighthouse_band_b',
  'tile.lighthouse_lamp',
  'tile.sealed_gate',
  'tile.bollard',
  'tile.rope_ladder',
  'tile.pan_edge',
  'tile.salt_heap',
  'tile.kelp_rack',
  'tile.ship_lantern',
  'tile.far_furnace',
  'tile.gull_perch',
  // Port Brine (part B): the Market Hall's copper roof.
  ...([0, 1] as const).flatMap((row) =>
    (['l', 'm', 'r'] as const).map((col) => `tile.roof_copper_${row}${col}`),
  ),
  // Ironvale (POW-M8-07 part A). Appended: chunk files store these ids by position.
  'tile.rubble_0',
  'tile.rubble_1',
  'tile.sulfur_crust',
  'tile.snow_patch_0',
  'tile.snow_patch_1',
  'tile.tussock',
  'tile.rail_h',
  'tile.rail_v',
  'tile.steam_vent',
  'tile.quarry_face_0',
  'tile.quarry_face_1',
  'tile.quarry_block',
  'tile.spoil_heap',
  'tile.headframe',
  'tile.headframe_ruin',
  'tile.quarry_crane',
  'tile.wall_dressed',
  'tile.wall_dressed_window',
  'tile.wall_dressed_door',
  'tile.wall_dressed_rampart',
  'tile.gate_pier',
  'tile.wall_brick',
  'tile.wall_brick_mouth',
  'tile.wall_brick_door',
  'tile.brick_chimney',
  'tile.shift_bell',
  'tile.oath_banner',
  'tile.cairn',
  'tile.iron_door_l',
  'tile.iron_door_r',
  'tile.ice_wall',
  'tile.bath_rack',
  'tile.far_peaks',
  'tile.far_monastery',
  'tile.blizzard_beast',
  // Anvil Rest and the rail yards (part B).
  'tile.wall_dressed_counter',
  'tile.wall_dressed_shut',
  'tile.forge_chimney_l',
  'tile.forge_chimney_r',
  'tile.forge_chimney_cap_l',
  'tile.forge_chimney_cap_r',
  'tile.forge_smoke',
  'tile.mill_wheel',
  'tile.wall_tower_glass',
  'tile.wall_tower_gallery',
  'tile.wall_brick_shed',
  'tile.mine_cart_empty',
  'tile.mine_cart_ore',
  'tile.signal_post',
  'tile.buffer_stop',
  'tile.iron_lamp',
  'tile.stone_bench',
  'tile.coal_heap',
  // The shafts (part C).
  'tile.mine_puddle',
  'tile.mine_wall',
  'tile.mine_wall_timber',
  'tile.mine_seam_iron',
  'tile.mine_seam_cobalt',
  'tile.mine_seam_deepiron',
  'tile.mine_seam_ember',
  'tile.mine_rock_fall',
  'tile.mine_prop',
  // The rails (part D). A bend is named by the two ways it joins, a frog by the way its branch goes.
  'tile.rail_ne',
  'tile.rail_se',
  'tile.rail_sw',
  'tile.rail_nw',
  'tile.rail_frog_n',
  'tile.rail_frog_e',
  'tile.rail_frog_s',
  'tile.rail_frog_w',
  'tile.rail_incline_s',
  'tile.rail_incline_e',
  'tile.mine_cart_arch',
  // The dungeons (POW-M8-12): pools, loose things and furniture, then a set of walls for each of the
  // first 48 themes. Appended: chunk files store these ids by position. A theme added later goes in a
  // new block after this one, never inside it.
  ...POOL_IDS,
  ...LITTER_IDS,
  ...PIECE_IDS,
  ...DUNGEON_THEMES.slice(0, 48).flatMap((t) => themeTiles(t.id)),
  // Ironvale's dungeon themes (POW-M8-08 part B1): Number Nine and the Switchyard.
  ...DUNGEON_THEMES.slice(48).flatMap((t) => themeTiles(t.id)),
];

/**
 * The forest canopy's tiles (POW-M8-02 part B). They draw on their own layer under roofs and tree
 * crowns, fade over a wider ring round the avatar, and under them the map uncovers less.
 */
export const CANOPY_TILES: readonly string[] = [
  'tile.canopy_0',
  'tile.canopy_1',
  'tile.canopy_2',
  'tile.canopy_3',
];

/** Tile id for a tile definition id. Throws for unknown ids. */
export function tilesetId(defId: string): number {
  const i = TILESET.indexOf(defId);
  if (i < 0) throw new Error(`tile ${defId} is not in the tileset`);
  return i + 1;
}

const TRUNK_IDS = new Set(TILESET.filter((t) => t.endsWith('_trunk')).map(tilesetId));
/** True if a tile id (as the object layer holds it) is a tree's trunk: a hung lantern can go there. */
export function isTrunkTile(id: number): boolean {
  return TRUNK_IDS.has(id);
}

const CANOPY_IDS = new Set(CANOPY_TILES.map(tilesetId));
/** True if a tile id (as the overhead layer holds it) is the forest canopy. */
export function isCanopyTile(id: number): boolean {
  return CANOPY_IDS.has(id);
}

/**
 * Element flags (M3-09) for the tiles of the detail and object layers, by tile definition id, and
 * for terrains. `flammable` can burn, `water` douses and conducts, `frozen` melts to water.
 */
export const TILE_FLAGS: Readonly<Record<string, readonly TileFlag[]>> = {
  'tile.bush_green_0': ['flammable'],
  'tile.bush_berry_0': ['flammable'],
  'tile.bush_dry_0': ['flammable'],
  'tile.fence_h': ['flammable'],
  'tile.fence_v': ['flammable'],
  'tile.fence_post': ['flammable'],
  'tile.crate': ['flammable'],
  'tile.barrel': ['flammable'],
  'tile.crop_barley_0': ['flammable'],
  'tile.crop_barley_1': ['flammable'],
  'tile.hay_bale': ['flammable'],
  'tile.reeds_0': ['flammable'],
  'tile.reeds_1': ['flammable'],
  'tile.moss_0': ['flammable'],
  'tile.moss_1': ['flammable'],
  'tile.fern_0': ['flammable'],
  'tile.fern_1': ['flammable'],
  'tile.drying_rack': ['flammable'],
  'tile.rack_fish': ['flammable'],
  'tile.log_pile': ['flammable'],
  'tile.stump': ['flammable'],
  'tile.target_straw': ['flammable'],
  'tile.loom_cloth': ['flammable'],
  'tile.wall_bark': ['flammable'],
  'tile.wall_bark_window': ['flammable'],
  'tile.wall_bark_door': ['flammable'],
  'tile.bush_green_1': ['flammable'],
  'tile.bush_green_2': ['flammable'],
  'tile.bush_berry_1': ['flammable'],
  'tile.net_rack': ['flammable'],
  'tile.kelp_rack': ['flammable'],
  'tile.dune_grass_0': ['flammable'],
  'tile.dune_grass_1': ['flammable'],
  'tile.heather_0': ['flammable'],
  'tile.heather_1': ['flammable'],
  'tile.tussock': ['flammable'],
};

/** Flags of a terrain id. Water is `water`. */
export const TERRAIN_FLAGS: Readonly<Record<number, readonly TileFlag[]>> = {
  [Terrain.Water]: ['water'],
  [Terrain.Sea]: ['water'],
  [Terrain.Shallows]: ['water'],
  [Terrain.Spring]: ['water'],
};

/** True if the tile definition id carries the flag. */
export function tileHasFlag(defId: string, flag: TileFlag): boolean {
  return TILE_FLAGS[defId]?.includes(flag) === true;
}

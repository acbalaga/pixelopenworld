import type { TileDef } from '../types';
import { LITTER_IDS, PASSABLE_PIECES, PIECE_IDS, POOL_IDS } from '../../world/dungeons/setDressing';
import { DUNGEON_THEMES, FLOOR_FRAMES, floorTile, themeTiles } from '../../world/dungeons/themes';
import { BUSH_KINDS, FLOWER_COLORS, TREE_SPECIES, VARIANTS } from '../gen/nature';

const ground = { layer: 'ground', collision: 'none', tags: [] } as const;

const terrain: TileDef[] = [
  {
    ...ground,
    id: 'tile.grass_0',
    sprite: 'tile.grass_0',
    frame: 'base',
    tags: ['diggable', 'flammable'],
  },
  {
    ...ground,
    id: 'tile.grass_1',
    sprite: 'tile.grass_1',
    frame: 'base',
    tags: ['diggable', 'flammable'],
  },
  {
    ...ground,
    id: 'tile.grass_2',
    sprite: 'tile.grass_2',
    frame: 'base',
    tags: ['diggable', 'flammable'],
  },
  { ...ground, id: 'tile.dirt', sprite: 'tile.dirt', frame: 'base', tags: ['diggable'] },
  { ...ground, id: 'tile.dirt_1', sprite: 'tile.dirt_1', frame: 'base', tags: ['diggable'] },
  { ...ground, id: 'tile.dirt_2', sprite: 'tile.dirt_2', frame: 'base', tags: ['diggable'] },
  {
    ...ground,
    id: 'tile.water',
    sprite: 'tile.water',
    frame: 'flow',
    animated: true,
    collision: 'water',
  },
  {
    id: 'tile.rock',
    sprite: 'prop.rock',
    frame: 'base',
    layer: 'object',
    collision: 'full',
    tags: [],
  },
];

const generated: TileDef[] = [];
for (const sp of TREE_SPECIES) {
  const tags = sp === 'dead' ? (['flammable'] as const) : (['flammable'] as const);
  for (let v = 0; v < VARIANTS; v++) {
    generated.push({
      id: `tile.tree_${sp}_${v}_trunk`,
      sprite: `prop.tree_${sp}_${v}_trunk`,
      frame: 'base',
      layer: 'object',
      collision: 'full',
      tags,
    });
    generated.push({
      id: `tile.tree_${sp}_${v}_canopy`,
      sprite: `prop.tree_${sp}_${v}_canopy`,
      frame: 'base',
      layer: 'overhead',
      offset: [0, -8],
      collision: 'none',
      tags,
    });
  }
}
for (const k of BUSH_KINDS) {
  for (let v = 0; v < VARIANTS; v++) {
    generated.push({
      id: `tile.bush_${k}_${v}`,
      sprite: `prop.bush_${k}_${v}`,
      frame: 'base',
      layer: 'object',
      collision: 'half_bottom',
      tags: ['flammable'],
    });
  }
}
for (const c of FLOWER_COLORS) {
  for (let v = 0; v < 2; v++) {
    generated.push({
      id: `tile.flower_${c}_${v}`,
      sprite: `prop.flower_${c}_${v}`,
      frame: 'base',
      layer: 'detail',
      collision: 'none',
      tags: ['flammable'],
    });
  }
}

const baseTile = (id: string): TileDef => ({ ...ground, id, sprite: id, frame: 'base' });
const solidTile = (id: string, extra: Partial<TileDef> = {}): TileDef => ({
  id,
  sprite: id,
  frame: 'base',
  layer: 'object',
  collision: 'full',
  tags: [],
  ...extra,
});

/** Paving, bridge, cave rock, buildings, fences and props for the slice map. */
const slice: TileDef[] = [
  baseTile('tile.cobble_0'),
  baseTile('tile.cobble_1'),
  baseTile('tile.planks_0'),
  baseTile('tile.cave_floor_0'),
  baseTile('tile.cave_floor_1'),
  solidTile('tile.cave_wall_top'),
  solidTile('tile.cave_wall_face'),
  solidTile('tile.torch', { frame: 'flame', animated: true }),
  solidTile('tile.cave_arch', { collision: 'none' }),
  ...(['red', 'slate'] as const).flatMap((c) =>
    ([0, 1] as const).flatMap((row) =>
      (['l', 'm', 'r'] as const).map((col) => solidTile(`tile.roof_${c}_${row}${col}`)),
    ),
  ),
  ...['plaster', 'window', 'door', 'shop'].map((k) => solidTile(`tile.wall_${k}`)),
  ...['h', 'v', 'post'].map((k) => solidTile(`tile.fence_${k}`)),
  solidTile('tile.crate', { tags: ['flammable'] }),
  solidTile('tile.barrel', { tags: ['flammable'] }),
  solidTile('tile.sign_post', { tags: ['flammable'] }),
  solidTile('tile.board', { tags: ['flammable'] }),
  solidTile('tile.town_well'),
  solidTile('tile.solid'),
];

/** Dawnmeadow's own tiles (M4-04): thatch and timber, the town wall, barley, hay and reeds. */
const dawnmeadow: TileDef[] = [
  ...([0, 1] as const).flatMap((row) =>
    (['l', 'm', 'r'] as const).map((col) => solidTile(`tile.roof_thatch_${row}${col}`)),
  ),
  ...['', '_window', '_door'].map((k) => solidTile(`tile.wall_timber${k}`)),
  ...['h', 'v', 'post'].map((k) => solidTile(`tile.wall_stone_${k}`)),
  ...[0, 1].map((v): TileDef => ({
    id: `tile.crop_barley_${v}`,
    sprite: `tile.crop_barley_${v}`,
    frame: 'base',
    layer: 'detail',
    collision: 'none',
    tags: ['flammable'],
  })),
  solidTile('tile.hay_bale', { tags: ['flammable'] }),
  ...[0, 1].map((v) => solidTile(`tile.reeds_${v}`, { collision: 'none', tags: ['flammable'] })),
  solidTile('tile.door_open', { collision: 'none' }),
];

/**
 * Whisperwood's own tiles (POW-M8-02): the giant roots and their arches, bark walls under moss
 * roofs, moss, ferns and mushrooms, the Root Walk's lantern posts, camp props and the far sights.
 */
const detailTile = (id: string): TileDef => ({
  id,
  sprite: id,
  frame: 'base',
  layer: 'detail',
  collision: 'none',
  tags: ['flammable'],
});
const whisperwood: TileDef[] = [
  solidTile('tile.root_h'),
  solidTile('tile.root_v'),
  solidTile('tile.root_knot'),
  {
    id: 'tile.root_arch',
    sprite: 'tile.root_arch',
    frame: 'base',
    layer: 'overhead',
    collision: 'none',
    tags: [],
  },
  ...['', '_window', '_door'].map((k) => solidTile(`tile.wall_bark${k}`, { tags: ['flammable'] })),
  ...([0, 1] as const).flatMap((row) =>
    (['l', 'm', 'r'] as const).map((col) => solidTile(`tile.roof_moss_${row}${col}`)),
  ),
  detailTile('tile.moss_0'),
  detailTile('tile.moss_1'),
  detailTile('tile.fern_0'),
  detailTile('tile.fern_1'),
  { ...detailTile('tile.mushroom_0'), tags: [] },
  solidTile('tile.lantern_post'),
  solidTile('tile.stilts'),
  solidTile('tile.drying_rack', { tags: ['flammable'] }),
  solidTile('tile.rack_fish', { tags: ['flammable'] }),
  solidTile('tile.log_pile', { tags: ['flammable'] }),
  solidTile('tile.stump', { collision: 'half_bottom', tags: ['flammable'] }),
  solidTile('tile.target_straw', { tags: ['flammable'] }),
  solidTile('tile.loom_cloth', { tags: ['flammable'] }),
  solidTile('tile.white_stone'),
  solidTile('tile.driftwood', { collision: 'half_bottom' }),
  solidTile('tile.trough'),
  solidTile('tile.reed_pole'),
  solidTile('tile.bole_bark'),
  solidTile('tile.bell_drowned'),
  solidTile('tile.serpent_hump'),
  solidTile('tile.ladder_bark'),
  // The forest canopy (POW-M8-02 part B): leaves overhead that the avatar walks under.
  ...[0, 1, 2, 3].map((v): TileDef => ({
    id: `tile.canopy_${v}`,
    sprite: `tile.canopy_${v}`,
    frame: 'base',
    layer: 'overhead',
    collision: 'none',
    tags: [],
  })),
];

/** Terrain, props and generated nature tiles for the core group. */

/**
 * Saltreach's own tiles (POW-M8-04): sand, wet sand and salt ground, dune grass and heather, tide
 * pools, rock shelves and sea stacks, limewashed walls, the lighthouse, and the harbor's props.
 */
const saltreach: TileDef[] = [
  ...['sand_0', 'sand_1', 'wetsand_0', 'wetsand_1', 'salt_0', 'salt_1'].map((n) =>
    baseTile(`tile.${n}`),
  ),
  ...['dune_grass_0', 'dune_grass_1', 'heather_0', 'heather_1'].map((n) => ({
    ...detailTile(`tile.${n}`),
  })),
  { ...detailTile('tile.salt_crust'), tags: [] },
  { ...detailTile('tile.tide_pool'), tags: [] },
  { ...detailTile('tile.kelp'), tags: [] },
  { ...detailTile('tile.shell'), tags: [] },
  solidTile('tile.rock_shelf'),
  solidTile('tile.sea_stack'),
  solidTile('tile.net_rack', { tags: ['flammable'] }),
  solidTile('tile.buoy', { collision: 'half_bottom' }),
  solidTile('tile.lobster_pot', { collision: 'half_bottom' }),
  solidTile('tile.wall_lime'),
  solidTile('tile.wall_lime_window'),
  solidTile('tile.wall_lime_door'),
  solidTile('tile.lighthouse_band_a'),
  solidTile('tile.lighthouse_band_b'),
  solidTile('tile.lighthouse_lamp'),
  solidTile('tile.sealed_gate'),
  solidTile('tile.bollard', { collision: 'half_bottom' }),
  solidTile('tile.rope_ladder', { collision: 'none', tags: ['climbable'] }),
  solidTile('tile.pan_edge', { collision: 'half_bottom' }),
  solidTile('tile.salt_heap'),
  solidTile('tile.kelp_rack', { tags: ['flammable'] }),
  solidTile('tile.ship_lantern', { collision: 'none' }),
  solidTile('tile.far_furnace', { collision: 'none' }),
  solidTile('tile.gull_perch'),
  ...([0, 1] as const).flatMap((row) =>
    (['l', 'm', 'r'] as const).map((col) => solidTile(`tile.roof_copper_${row}${col}`)),
  ),
];

/**
 * Ironvale's own tiles (POW-M8-07 part A): scree, slate, quarry faces, mine and smelter props,
 * dressed stone and brick walls, and the far sights. Their sprites are in the `region-4` atlas.
 */
const ironvale: TileDef[] = [
  ...['scree_0', 'scree_1', 'slate_0', 'slate_1'].map((n) => baseTile(`tile.${n}`)),
  ...['rubble_0', 'rubble_1', 'sulfur_crust', 'snow_patch_0', 'snow_patch_1'].map((n): TileDef => ({
    ...detailTile(`tile.${n}`),
    tags: [],
  })),
  detailTile('tile.tussock'),
  { ...detailTile('tile.mine_puddle'), tags: [] },
  { ...detailTile('tile.rail_h'), tags: [] },
  { ...detailTile('tile.rail_v'), tags: [] },
  ...['ne', 'se', 'sw', 'nw', 'frog_n', 'frog_e', 'frog_s', 'frog_w'].map((k) => ({
    ...detailTile(`tile.rail_${k}`),
    tags: [],
  })),
  { ...solidTile('tile.steam_vent'), frame: 'vent', animated: true },
  ...[
    'quarry_face_0',
    'quarry_face_1',
    'quarry_block',
    'spoil_heap',
    'headframe',
    'headframe_ruin',
    'quarry_crane',
    'wall_dressed',
    'wall_dressed_window',
    'wall_dressed_door',
    'wall_dressed_rampart',
    'gate_pier',
    'wall_brick',
    'wall_brick_mouth',
    'wall_brick_door',
    'brick_chimney',
    'shift_bell',
    'oath_banner',
    'cairn',
    'iron_door_l',
    'iron_door_r',
    'ice_wall',
    'bath_rack',
    'far_peaks',
    'far_monastery',
    'blizzard_beast',
    'wall_dressed_counter',
    'wall_dressed_shut',
    'forge_chimney_l',
    'forge_chimney_r',
    'forge_chimney_cap_l',
    'forge_chimney_cap_r',
    'wall_tower_glass',
    'wall_tower_gallery',
    'wall_brick_shed',
    'mine_cart_empty',
    'mine_cart_ore',
    'signal_post',
    'buffer_stop',
    'iron_lamp',
    'stone_bench',
    'coal_heap',
    'mine_wall',
    'mine_wall_timber',
    'mine_seam_iron',
    'mine_seam_cobalt',
    'mine_seam_deepiron',
    'mine_seam_ember',
    'mine_rock_fall',
    'mine_prop',
    'rail_incline_s',
    'rail_incline_e',
    'mine_cart_arch',
  ].map((n) => solidTile(`tile.${n}`)),
  { ...solidTile('tile.forge_smoke'), frame: 'smoke', animated: true },
  { ...solidTile('tile.mill_wheel'), frame: 'turn', animated: true },
];

/** The dungeons' tiles (POW-M8-12). Their sprites are in the `dungeon` atlas. */
const dungeon: TileDef[] = [
  ...DUNGEON_THEMES.flatMap((t) => [
    ...Array.from({ length: FLOOR_FRAMES }, (_, v) => baseTile(floorTile(t.id, v))),
    ...themeTiles(t.id).map((id) =>
      solidTile(id, /_door_[nesw]$/.test(id) ? { collision: 'none' } : {}),
    ),
  ]),
  ...POOL_IDS.map((id) =>
    /chasm/.test(id)
      ? solidTile(id, { layer: 'detail', collision: 'chasm' })
      : solidTile(id, { frame: 'flow', animated: true, collision: 'water' }),
  ),
  ...LITTER_IDS.map((id): TileDef => ({ ...detailTile(id), tags: [] })),
  ...PIECE_IDS.map((id) => solidTile(id, PASSABLE_PIECES.has(id) ? { collision: 'none' } : {})),
];

/**
 * Sunken Mire's own tiles (POW-M9-02): peat, sedge and low ground, reeds and drowned trees, tarred
 * walls under reed roofs, the straight ruins, the Weir and the bell tower. Their sprites are in the
 * `region-5` atlas.
 */
const sunkenMire: TileDef[] = [
  ...[
    'deck_0',
    'deck_1',
    'peat_0',
    'peat_1',
    'sedge_0',
    'sedge_1',
    'sedge_2',
    'lowbog_0',
    'lowbog_1',
  ].map((n) => baseTile(`tile.${n}`)),
  ...['lilypad', 'deck_foot'].map((n): TileDef => ({ ...detailTile(`tile.${n}`), tags: [] })),
  ...['cattail_0', 'cattail_1'].map((n) =>
    solidTile(`tile.${n}`, { collision: 'none', tags: ['flammable'] }),
  ),
  ...[
    'snag_0',
    'snag_1',
    'reedwall_0',
    'reedwall_1',
    'white_stake',
    'rope_h',
    'rope_v',
    'lamp_pole',
    'lamp_dark',
    'wall_tar',
    'wall_tar_window',
    'wall_tar_door',
    'wall_tar_counter',
    'punt',
    'eel_trap',
    'peat_stack',
    'peat_face',
    'peat_kiln',
    'still',
    'cistern',
    'jars',
    'row_ruin',
    'wall_weir',
    'wall_weir_top',
    'wall_weir_glass',
    'weir_gate',
    'weir_wheel',
    'bell_shaft',
    'bell_shaft_l',
    'bell_shaft_r',
    'bell_belfry',
    'bell_cap',
    'bell_foot',
    'mast_foot',
    'mast_pole',
    'mast_lamp',
    'far_stones',
    'far_glass',
    'far_shapes',
    'alder_trunk',
    'roof_reed_0l',
    'roof_reed_0m',
    'roof_reed_0r',
    'roof_reed_1l',
    'roof_reed_1m',
    'roof_reed_1r',
  ].map((n) => solidTile(`tile.${n}`)),
  ...['alder_canopy', 'root_bundle_h', 'root_bundle_v'].map((n) =>
    solidTile(`tile.${n}`, { layer: 'overhead', collision: 'none' }),
  ),
  ...['row_cabinet_0', 'row_cabinet_1'].map((n) =>
    solidTile(`tile.${n}`, { frame: 'blink', animated: true }),
  ),
  solidTile('tile.weir_fall', { frame: 'fall', animated: true }),
];

/**
 * Frostspine's own tiles (POW-M9-04): snow, ice and the walls and runs on them, Highhearth's stone,
 * the camps, cloud pines and the far sights. Their sprites are in the `region-6` atlas.
 */
const frostspine: TileDef[] = [
  ...['snow', 'deepsnow', 'ice', 'needles', 'holds', 'iceholds', 'sledrun', 'court'].flatMap((n) =>
    [0, 1].map((v) => baseTile(`tile.${n}_${v}`)),
  ),
  { ...detailTile('tile.tracks'), tags: [] },
  ...['snow_flags', 'snow_bush'].map((n) => solidTile(`tile.${n}`, { collision: 'none' })),
  ...['cloudpine_0_canopy', 'cloudpine_1_canopy'].map((n) =>
    solidTile(`tile.${n}`, { layer: 'overhead', collision: 'none' }),
  ),
  ...[
    'cloudpine_0_trunk',
    'cloudpine_1_trunk',
    'snow_rock_0',
    'snow_rock_1',
    'ice_spire_0',
    'ice_spire_1',
    'snow_cliff',
    'snow_cliff_top',
    'tent_side',
    'brazier',
    'brazier_out',
    'great_hearth',
    'hearth_rim',
    'wall_abbey',
    'wall_abbey_window',
    'wall_abbey_door',
    'wall_abbey_counter',
    'wall_abbey_top',
    'roof_snow_0l',
    'roof_snow_0m',
    'roof_snow_0r',
    'roof_snow_1l',
    'roof_snow_1m',
    'roof_snow_1r',
    'abbey_shaft_l',
    'abbey_shaft_m',
    'abbey_shaft_r',
    'abbey_belfry',
    'abbey_cap',
    'felt_tent',
    'summit_flag',
    'sled_rack',
    'times_board',
    'bell_rack',
    'pine_logs',
    'fodder',
    'buried_roof',
    'crushed_cart',
    'frozen_beacon',
    'pilgrim_gate',
    'pilgrim_gate_shut',
    'far_crown',
    'far_shine',
  ].map((n) => solidTile(`tile.${n}`)),
];

/**
 * The Crown's own tiles (POW-M9-08): open sky and the undersides of the land in it, the courts, the
 * storm rim, the crownwood, the terraces' hedges, the undercity, and what stands of the palace. Their
 * sprites are in `region-8`.
 */
const crown: TileDef[] = [
  ...['sky_0', 'sky_1'].map((n): TileDef => ({ ...baseTile(`tile.${n}`), collision: 'chasm' })),
  ...['whitepave', 'stormrock', 'undercobble', 'giltfloor', 'goldlitter', 'kingroad'].flatMap((n) =>
    [0, 1].map((v) => baseTile(`tile.${n}_${v}`)),
  ),
  ...[
    'sky_under_0',
    'sky_under_1',
    'sky_under_tip_0',
    'sky_under_tip_1',
    'pave_weed_0',
    'pave_weed_1',
    'pave_crack',
    'gold_leaves',
    'storm_scorch',
    'stone_landing',
    'carpet_court',
    'glow_moss_0',
    'glow_moss_1',
    'street_puddle',
  ].map((n) => ({ ...detailTile(`tile.${n}`), tags: [] })),
  ...['crownwood_0_canopy', 'crownwood_1_canopy', 'washing_line'].map((n) =>
    solidTile(`tile.${n}`, { layer: 'overhead', collision: 'none' }),
  ),
  ...[
    'crownwood_0_trunk',
    'crownwood_1_trunk',
    'crown_cliff',
    'crown_cliff_top',
    'crown_rock_0',
    'crown_rock_1',
    'storm_spire_0',
    'storm_spire_1',
    'hedge_block',
    'hedge_ball',
    'hedge_spire',
    'hedge_stag',
    'wall_crown',
    'wall_crown_window',
    'wall_crown_door',
    'wall_crown_top',
    'wall_crown_broken',
    'crown_column',
    'crown_column_broken',
    'gilt_pillar',
    'gilt_pillar_scraped',
    'statue_footman',
    'plinth_empty',
    'statue_king',
    'crown_fountain',
    'crown_arch',
    'crown_tent_0',
    'crown_tent_1',
    'crown_tent_2',
    'woodward_lodge',
    'lightning_house',
    'crown_palace',
    'keep_front',
    'garrison_front',
    'evening_front',
    'hester_house',
    'cr_solid',
    'crown_urn',
    'balustrade_h',
    'balustrade_v',
    'balustrade_post',
    'crown_lamp',
    'crown_banner',
    'fuel_store',
    'guest_table',
    'lightning_rod',
    'chair_gilt',
    'great_dresser',
    'street_sign',
    'under_lamp',
    'kite_post',
    'white_logs',
    'anvil_cold',
    'fallen_carriage',
    'sky_barge',
    'dropped_bell',
    'sky_hut_0',
    'sky_hut_1',
    'sky_hut_2',
    'stair_to_nowhere',
    'fountain_up',
    'gilt_kennel',
    'weather_vane',
    'lone_doorway',
    'floating_pebble',
    'cloud_easel',
    'under_stall_0',
    'under_stall_1',
    'under_boat',
    'rope_coil',
    'market_sacks',
    'stock_shelf',
  ].map((n) => solidTile(`tile.${n}`)),
];

/** The Unwritten's own tiles (POW-M11-02). Their sprites are in `region-10`. */
const unwritten: TileDef[] = [
  ...[0, 1].map((v) => baseTile(`tile.orangemud_${v}`)),
  { ...detailTile('tile.mud_pot'), tags: [] },
  ...[0, 1, 2].map((v) =>
    solidTile(`tile.long_grass_${v}`, { collision: 'none', tags: ['flammable'] }),
  ),
  ...[0, 1].map((v) =>
    solidTile(`tile.stone_trunk_${v}_canopy`, { layer: 'overhead', collision: 'none' }),
  ),
  ...[
    'stone_trunk_0_trunk',
    'stone_trunk_1_trunk',
    'stone_stump',
    'stone_log',
    'black_rock_0',
    'black_rock_1',
    'black_cliff',
    'black_cliff_top',
    'grey_cliff',
    'grey_cliff_top',
    'red_pillar_0',
    'red_pillar_1',
  ].map((n) => solidTile(`tile.${n}`)),
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((v) => solidTile(`tile.lean_${v}`)),
];

/**
 * The Glass Desert's own tiles (POW-M9-06): its sands, glass and salt, red rock, the caravan city's
 * wagons and tents, the buried city, and the dungeons' fronts. Their sprites are in `region-7`.
 */
const glassDesert: TileDef[] = [
  ...['dune', 'drove', 'glass', 'saltpan', 'redfloor', 'oldpaving', 'mats'].flatMap((n) =>
    [0, 1].map((v) => baseTile(`tile.${n}_${v}`)),
  ),
  ...['silk_grass_wild', 'sand_tracks', 'red_pebbles', 'rug_red', 'rug_blue', 'sand_pit'].map(
    (n) => ({ ...detailTile(`tile.${n}`), tags: [] }),
  ),
  ...['old_bones', 'cushions'].map((n) => solidTile(`tile.${n}`, { collision: 'none' })),
  ...['ironpalm_0_canopy', 'ironpalm_1_canopy', 'sail_0', 'sail_1'].map((n) =>
    solidTile(`tile.${n}`, { layer: 'overhead', collision: 'none' }),
  ),
  ...[
    'ironpalm_0_trunk',
    'ironpalm_1_trunk',
    'red_cliff',
    'red_cliff_top',
    'red_rock_0',
    'red_rock_1',
    'cactus_0',
    'cactus_1',
    'glass_spire_0',
    'glass_spire_1',
    'sand_bank',
    'drover_pole',
    'sail_post',
    'wagon_smith',
    'wagon_wright',
    'wagon_weaver',
    'wagon_tinker',
    'wagon_still',
    'wagon_rune',
    'wagon_store',
    'wagon_home',
    'silk_tent_0',
    'silk_tent_1',
    'inn_tent',
    'square_fire',
    'wall_salt',
    'wall_salt_window',
    'wall_salt_door',
    'wall_salt_top',
    'cliff_door',
    'cliff_window',
    'map_dome',
    'old_wall',
    'old_wall_carved',
    'old_wall_top',
    'old_column',
    'old_column_broken',
    'old_jars',
    'jar_fallen',
    'buried_tower',
    'burning_glass',
    'rules_hall',
    'hourglass_front',
    'mirror_gate',
    // The glass with another you in it (POW-M9-07).
    'mirror_pane',
    'read_gate',
    'salt_stack',
    'salt_saw',
    'camel_saddle',
    'water_jars',
    'lamp_row',
    'night_lamp',
    'map_table',
    'spice_stall',
    'star_board',
    'half_wheel',
    'burrow',
    'gd_solid',
  ].map((n) => solidTile(`tile.${n}`)),
];

/** What stands behind the shut doors of the Undercroft (POW-M10-07). */
const shutRooms: readonly TileDef[] = [
  ...['ruler', 'flowers'].map((n): TileDef => ({ ...detailTile(`tile.sr_${n}`), tags: [] })),
  ...[
    'cube',
    'cube_far',
    'flat_tree',
    'desk',
    'chair',
    'plant',
    'try_0',
    'try_1',
    'try_2',
    'try_3',
    'stool',
  ].map((n) => solidTile(`tile.sr_${n}`)),
];

/**
 * The ways into the dungeons (POW-M9-35, `gen/entrances`), a picture each. The first lot took the place of a
 * plain arch whose tile was open ground, and a save may have been made on it, so theirs stays open.
 */
const entrances: readonly TileDef[] = [
  ...[
    'm2',
    'm6',
    'm7',
    'm4',
    'm8',
    'm9',
    'm11',
    'wm2',
    'wm4',
    'wm6',
    'wm7',
    'wm8',
    'wm11',
    'sm4',
    'sm6',
    'sm11',
    'im2',
    'im5',
    'im8',
    'im10',
    'mm3',
    'mm6',
    'mm7',
    'fm3',
    'fm4',
    'fm6',
    'fm8',
    'gm2',
    'gm3',
    'gm6',
    'gm7',
    'gm8',
    'gm12',
    'cm4',
    'cm5',
    'cm6',
    'cm7',
    'cm10',
    'um',
    'sd',
    'tw',
    'wd',
    'sp',
  ].map((n) => solidTile(`tile.way_${n}`, { collision: 'none' })),
  ...[
    'm3',
    'm5',
    'm10',
    'm12',
    'wm3',
    'wm5',
    'wm9',
    'wm10',
    'wm12',
    'sm1',
    'sm2',
    'sm5',
    'sm7',
    'sm9',
    'sm12',
    'im4',
    'im6',
    'im7',
    'im11',
    'im12',
    'mm2',
    'mm4',
    'mm9',
    'mm11',
    'mm12',
    'fm2',
    'fm5',
    'fm7',
    'fm9',
    'fm10',
    'fm11',
    'gm1',
    'gm4',
    'gm5',
    'gm9',
    'gm10',
    'cm1',
    'cm2',
    'cm3',
    'cm8',
    'cm9',
    'cm12',
    'wm1',
    'side',
  ].map((n) => solidTile(`tile.way_${n}`)),
  // Ruins, and no way in: the arch at Fernside, and a den across the water.
  solidTile('tile.arch_broken', { collision: 'none' }),
  solidTile('tile.den_fallen'),
  { ...detailTile('tile.nutshells'), tags: [] },
];

export const CORE_TILES: readonly TileDef[] = [
  ...terrain,
  ...generated,
  ...slice,
  ...dawnmeadow,
  ...whisperwood,
  ...saltreach,
  ...ironvale,
  ...dungeon,
  ...sunkenMire,
  ...frostspine,
  ...glassDesert,
  ...crown,
  ...unwritten,
  ...shutRooms,
  ...entrances,
];

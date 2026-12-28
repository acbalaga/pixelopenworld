import type { StampV2 } from '../../../sim/world/stamp';
import { Terrain } from '../tileset';
import { StampBuilder } from './builder';

/*
 * The ways down into mini-dungeons (POW-M4-11): a 3 by 2 stamp whose top row is the arch, hatch or
 * stones and whose bottom middle tile is open ground, where the portal fixture stands. The region
 * spec places one at each mini-dungeon's mouth and puts the portal on `MOUTH_PORTAL` from its
 * top left.
 */
export const MOUTH_PORTAL = { x: 1, y: 1 } as const;

function mouth(id: string, top: string, floor: number, side = 'tile.rock', rows = 2): StampV2 {
  const b = new StampBuilder(3, rows);
  b.rect(0, 0, 3, rows, floor);
  b.object(1, 0, top);
  b.object(0, 0, side);
  b.object(2, 0, side);
  return b.toStamp(id);
}

export const MOUTH_STAMPS: StampV2[] = [
  mouth('dg_mouth_arch', 'tile.cave_arch', Terrain.Dirt),
  mouth('dg_mouth_hatch', 'tile.crate', Terrain.Planks),
  mouth('dg_mouth_tomb', 'tile.sign_post', Terrain.Dirt),
  mouth('dg_mouth_tower', 'tile.wall_stone_post', Terrain.Cobble),
  // Frostspine's, on trodden snow (POW-M9-05).
  mouth('fs_mouth_arch', 'tile.cave_arch', Terrain.Snow, 'tile.snow_rock_0'),
  mouth('fs_mouth_ice', 'tile.cave_arch', Terrain.Ice, 'tile.ice_spire_0'),
  mouth('fs_mouth_tree', 'tile.cave_arch', Terrain.Needles, 'tile.pine_logs'),
  mouth('fs_mouth_cairn', 'tile.cairn', Terrain.Snow, 'tile.snow_rock_1'),
  // The Glass Desert's, each on the ground of its place (POW-M9-07).
  mouth('gd_mouth_well', 'tile.crate', Terrain.Drove, 'tile.water_jars'),
  mouth('gd_mouth_den', 'tile.cave_arch', Terrain.Dune, 'tile.red_rock_0'),
  mouth('gd_mouth_city', 'tile.cliff_door', Terrain.OldPaving, 'tile.old_column_broken'),
  mouth('gd_mouth_slot', 'tile.cave_arch', Terrain.RedFloor, 'tile.red_rock_1'),
  mouth('gd_mouth_salt', 'tile.cave_arch', Terrain.SaltPan, 'tile.salt_stack'),
  mouth('gd_mouth_glass', 'tile.cliff_door', Terrain.Glass, 'tile.glass_spire_0'),
  // The Crown's (POW-M9-08 part B), with a step of clear ground in front: the grass there is thick, and
  // whoever comes out onto a tree is pushed straight back in.
  mouth('cr_mouth_court', 'tile.crown_arch', Terrain.WhitePave, 'tile.crown_column_broken', 3),
  mouth('cr_mouth_hedge', 'tile.cave_arch', Terrain.Grass, 'tile.hedge_ball', 3),
  mouth('cr_mouth_wood', 'tile.cave_arch', Terrain.Grass, 'tile.white_logs', 3),
  mouth('cr_mouth_drift', 'tile.cliff_door', Terrain.WhitePave, 'tile.crown_rock_0', 3),
  mouth('cr_mouth_storm', 'tile.cave_arch', Terrain.StormRock, 'tile.storm_spire_0', 3),
  mouth('cr_mouth_gilt', 'tile.cliff_door', Terrain.GiltFloor, 'tile.gilt_pillar', 3),
];

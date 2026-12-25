import type { PoiDef } from '../../../pois/types';
import { GD_POI_STAMPS } from '../../../world/stamps/glassDesertPois';

const SIZE = new Map(
  GD_POI_STAMPS.map((s) => [
    s.id,
    { id: s.id, w: s.layers.ground![0]!.length, h: s.layers.ground!.length },
  ]),
);

/**
 * A place of interest at its tile. With a stamp, the tile is the stamp's middle; the hermits' houses
 * have theirs on the step before the door.
 */
const poi = (
  id: string,
  kind: PoiDef['kind'],
  x: number,
  y: number,
  stamp?: string,
  dy = 0,
): PoiDef => {
  const s = stamp ? SIZE.get(stamp) : undefined;
  return {
    id: `poi.${id}`,
    kind,
    region: 'glass_desert',
    x,
    y: y + dy,
    estMinutes: 4,
    ...(s ? { stamp: { id: s.id, x: x - (s.w >> 1), y: y - (s.h >> 1) } } : {}),
  };
};

/**
 * The Glass Desert's thirty places of interest (POW-M9-07 part B, regions/07-glass-desert). Those on the
 * buried tower, at the Mirror Stair, on the terrace and where the glide ends stand in stamps already
 * there.
 */
export const GLASS_DESERT_POIS: readonly PoiDef[] = [
  // Shrines.
  poi('gd_first_well_shrine', 'shrine', 200, 312, 'gd_poi_shrine_well'),
  poi('gd_drovers_shrine', 'shrine', 110, 234, 'gd_poi_shrine_drover'),
  poi('gd_salt_shrine', 'shrine', 46, 218, 'gd_poi_shrine_salt'),
  poi('gd_shade_shrine', 'shrine', 304, 286, 'gd_poi_shrine_shade'),
  poi('gd_glass_shrine', 'shrine', 298, 176, 'gd_poi_shrine_glass'),
  poi('gd_doorkeepers_shrine', 'shrine', 184, 194, 'gd_poi_shrine_door'),
  // Vistas.
  poi('gd_tower_top', 'vista', 242, 235),
  poi('gd_canyon_rim', 'vista', 108, 118, 'gd_poi_lookout'),
  poi('gd_long_dune', 'vista', 82, 292, 'gd_poi_lookout'),
  poi('gd_pass_view', 'vista', 368, 145),
  poi('gd_steps_view', 'vista', 335, 249),
  poi('gd_glide_view', 'vista', 337, 49),
  // Wrecks.
  poi('gd_broken_wagon', 'wreck', 102, 320, 'gd_poi_wagon'),
  poi('gd_sand_sled', 'wreck', 272, 62, 'gd_poi_sand_sled'),
  poi('gd_saddle_row', 'wreck', 62, 252, 'gd_poi_saddles'),
  poi('gd_salt_cart', 'wreck', 40, 236, 'gd_poi_salt_cart'),
  // Hermits.
  poi('gd_shade_seller', 'hermit', 290, 188, 'gd_poi_shade_seller', 1),
  poi('gd_star_counter', 'hermit', 48, 54, 'gd_poi_star_counter', 1),
  poi('gd_quiet_potter', 'hermit', 272, 236, 'gd_poi_potter', 1),
  poi('gd_lost_camp', 'hermit', 290, 316, 'gd_poi_lost_camp'),
  // Puzzles.
  poi('gd_sundial', 'puzzle', 104, 177, 'gd_poi_sundial'),
  poi('gd_ringing_glasses', 'puzzle', 330, 180, 'gd_poi_glasses'),
  poi('gd_sand_table', 'puzzle', 226, 70, 'gd_poi_sand_table'),
  poi('gd_lone_door', 'puzzle', 58, 284, 'gd_poi_lone_door'),
  poi('gd_four_jars', 'puzzle', 180, 204, 'gd_poi_four_jars'),
  poi('gd_wind_harp', 'puzzle', 254, 300, 'gd_poi_wind_harp'),
  // Oddities.
  poi('gd_cold_spot', 'oddity', 312, 162, 'gd_poi_cold_spot'),
  poi('gd_ribbon_palm', 'oddity', 46, 110, 'gd_poi_ribbon_palm'),
  poi('gd_glass_prints', 'oddity', 300, 42, 'gd_poi_glass_prints'),
  poi('gd_lone_chair', 'oddity', 262, 250, 'gd_poi_chair'),
];

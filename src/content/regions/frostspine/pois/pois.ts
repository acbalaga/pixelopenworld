import type { PoiDef } from '../../../pois/types';
import { FS_POI_STAMPS } from '../../../world/stamps/frostspinePois';

const SIZE = new Map(
  FS_POI_STAMPS.map((s) => [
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
    region: 'frostspine',
    x,
    y: y + dy,
    estMinutes: 4,
    ...(s ? { stamp: { id: s.id, x: x - (s.w >> 1), y: y - (s.h >> 1) } } : {}),
  };
};

/**
 * Frostspine's thirty places of interest (POW-M9-05 part B, regions/06-frostspine section 12). Those
 * on the summit, at the bell tower, the pass gate and the beacon stand in stamps already there.
 */
export const FROSTSPINE_POIS: readonly PoiDef[] = [
  // Shrines: the pilgrims' four, along the road to the pass.
  poi('fs_first_shrine', 'shrine', 196, 325, 'fs_poi_shrine'),
  poi('fs_second_shrine', 'shrine', 215, 296, 'fs_poi_shrine'),
  poi('fs_third_shrine', 'shrine', 106, 165, 'fs_poi_shrine'),
  poi('fs_fourth_shrine', 'shrine', 60, 190, 'fs_poi_shrine'),
  poi('fs_wind_shrine', 'shrine', 329, 197, 'fs_poi_wind_shrine'),
  poi('fs_herders_cairn', 'shrine', 80, 261, 'fs_poi_cairn'),
  // Vistas.
  poi('fs_summit', 'vista', 144, 76),
  poi('fs_bell_tower', 'vista', 184, 179),
  poi('fs_pass_view', 'vista', 18, 174),
  poi('fs_beacon', 'vista', 272, 82),
  poi('fs_glacier_lookout', 'vista', 49, 197, 'fs_poi_lookout'),
  poi('fs_ledge_lookout', 'vista', 314, 112, 'fs_poi_lookout'),
  // Wrecks.
  poi('fs_cart_train', 'wreck', 307, 206, 'fs_poi_carts'),
  poi('fs_rope_bridge', 'wreck', 334, 226, 'fs_poi_bridge'),
  poi('fs_ice_camp', 'wreck', 54, 232, 'fs_poi_ice_camp'),
  poi('fs_broken_sled', 'wreck', 133, 133, 'fs_poi_sled'),
  // Hermits.
  poi('fs_gone_monk', 'hermit', 133, 293, 'fs_poi_monk_hut', 2),
  poi('fs_ice_carver', 'hermit', 108, 204, 'fs_poi_carver_hut', 2),
  poi('fs_spring_waiter', 'hermit', 261, 261, 'fs_poi_spring_hut', 2),
  poi('fs_lost_camp', 'hermit', 282, 325, 'fs_poi_lost_camp'),
  // Puzzles.
  poi('fs_wind_chimes', 'puzzle', 263, 197, 'fs_poi_chimes'),
  poi('fs_noon_shadow', 'puzzle', 231, 264, 'fs_poi_shadow'),
  poi('fs_balancing_cairns', 'puzzle', 56, 113, 'fs_poi_cairns'),
  poi('fs_frozen_lock', 'puzzle', 121, 87, 'fs_poi_lock'),
  poi('fs_echo_wall', 'puzzle', 44, 72, 'fs_poi_echo'),
  poi('fs_ledge_bells', 'puzzle', 332, 132, 'fs_poi_bells'),
  // Oddities.
  poi('fs_warm_stone', 'oddity', 133, 264, 'fs_poi_warm_stone'),
  poi('fs_footprints', 'oddity', 202, 69, 'fs_poi_footprints'),
  poi('fs_snow_flower', 'oddity', 176, 133, 'fs_poi_flower'),
  poi('fs_ice_door', 'oddity', 45, 264),
];

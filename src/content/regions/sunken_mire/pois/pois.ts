import type { PoiDef } from '../../../pois/types';
import { SM_POI_STAMPS } from '../../../world/stamps/sunkenMirePois';

const SIZE = new Map(
  SM_POI_STAMPS.map((s) => [
    s.id,
    { id: s.id, w: s.layers.ground![0]!.length, h: s.layers.ground!.length },
  ]),
);

/**
 * A place of interest at its tile. With a stamp, the tile is the stamp's middle; the hermits' huts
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
    region: 'sunken_mire',
    x,
    y: y + dy,
    estMinutes: 4,
    ...(s ? { stamp: { id: s.id, x: x - (s.w >> 1), y: y - (s.h >> 1) } } : {}),
  };
};

/**
 * Sunken Mire's thirty places of interest (POW-M9-03 part B, regions/05-sunken-mire section 12).
 * Those on the bell tower, the Weir, the lamp mast and the Last Posts stand in stamps already there.
 */
export const SUNKEN_MIRE_POIS: readonly PoiDef[] = [
  // Shrines.
  poi('leaning_shrine', 'shrine', 300, 105, 'sm_poi_shrine'),
  poi('healers_cairn', 'shrine', 98, 211, 'sm_poi_cairn'),
  poi('toad_shrine', 'shrine', 197, 271, 'sm_poi_shrine'),
  poi('reed_shrine', 'shrine', 300, 262, 'sm_poi_reed_shrine'),
  poi('weir_shrine', 'shrine', 218, 65, 'sm_poi_cairn'),
  poi('peat_shrine', 'shrine', 62, 140, 'sm_poi_shrine'),
  // Vistas.
  poi('bell_tower_top', 'vista', 270, 84),
  poi('weir_wheel', 'vista', 176, 44),
  poi('lamp_mast_top', 'vista', 180, 176),
  poi('last_plank', 'vista', 35, 337),
  poi('peat_rise', 'vista', 94, 146, 'sm_poi_lookout'),
  poi('alder_lookout', 'vista', 239, 48, 'sm_poi_lookout'),
  // Wrecks.
  poi('sunk_punts', 'wreck', 330, 123, 'sm_poi_punts'),
  poi('peat_cart', 'wreck', 55, 212, 'sm_poi_cart'),
  poi('chapel_roof', 'wreck', 298, 146, 'sm_poi_chapel'),
  poi('broken_arch', 'wreck', 349, 99, 'sm_poi_arch'),
  // Hermits. Crake's hut is the Last Posts' own.
  poi('last_hut', 'hermit', 57, 337),
  poi('frog_keeper', 'hermit', 217, 261, 'sm_poi_frog_hut', 2),
  poi('map_seller', 'hermit', 142, 327, 'sm_poi_map_hut', 2),
  poi('sm_lost_camp', 'hermit', 107, 265, 'sm_poi_lost_camp'),
  // Puzzles.
  poi('three_gauges', 'puzzle', 223, 90, 'sm_poi_gauges'),
  poi('sm_lamp_order', 'puzzle', 137, 99, 'sm_poi_lamp_order'),
  poi('floating_stones', 'puzzle', 87, 234, 'sm_poi_stones'),
  poi('reed_organ', 'puzzle', 318, 232, 'sm_poi_organ'),
  poi('hexed_gate', 'puzzle', 65, 62, 'sm_poi_gate'),
  poi('counting_floor', 'puzzle', 110, 116, 'sm_poi_counting_floor'),
  // Oddities.
  poi('dry_circle', 'oddity', 161, 331, 'sm_poi_dry_circle'),
  poi('stilt_door', 'oddity', 122, 284, 'sm_poi_stilt_door'),
  poi('time_frog', 'oddity', 265, 169, 'sm_poi_frog'),
  poi('lone_lamp', 'oddity', 95, 282, 'sm_poi_lone_lamp'),
];

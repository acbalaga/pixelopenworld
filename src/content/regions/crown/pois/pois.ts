import type { PoiDef } from '../../../pois/types';
import { CR_POI_STAMPS } from '../../../world/stamps/crownPois';

const SIZE = new Map(
  CR_POI_STAMPS.map((s) => [
    s.id,
    { id: s.id, w: s.layers.ground![0]!.length, h: s.layers.ground!.length },
  ]),
);

/**
 * A place of interest at its tile. With a stamp, the tile is the stamp's middle, or `dy` below it where
 * the middle has something standing on it.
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
    region: 'crown',
    x,
    y: y + dy,
    estMinutes: 4,
    ...(s ? { stamp: { id: s.id, x: x - (s.w >> 1), y: y - (s.h >> 1) } } : {}),
  };
};

/**
 * The Crown's thirty places of interest (POW-M9-08, regions/08-the-crown). Those at the western gate, on
 * the palace steps, on the caravan ledge and where the glide starts stand in stamps already there.
 */
export const CROWN_POIS: readonly PoiDef[] = [
  // Shrines.
  poi('cr_threshold_shrine', 'shrine', 70, 196, 'cr_poi_shrine_threshold'),
  poi('cr_ferrymans_shrine', 'shrine', 196, 208, 'cr_poi_shrine_ferry'),
  poi('cr_rain_shrine', 'shrine', 64, 106, 'cr_poi_shrine_rain'),
  poi('cr_wood_shrine', 'shrine', 318, 196, 'cr_poi_shrine_wood'),
  poi('cr_kitchen_shrine', 'shrine', 270, 250, 'cr_poi_shrine_kitchen'),
  poi('cr_snow_shrine', 'shrine', 340, 120, 'cr_poi_shrine_snow'),
  // Vistas.
  poi('cr_west_view', 'vista', 18, 206),
  poi('cr_palace_steps', 'vista', 208, 171),
  poi('cr_long_view', 'vista', 213, 345),
  poi('cr_rim_edge', 'vista', 92, 88, 'cr_poi_lookout_storm'),
  poi('cr_terrace_end', 'vista', 42, 177, 'cr_poi_lookout'),
  poi('cr_ledge_view', 'vista', 24, 304),
  // Wrecks.
  poi('cr_fallen_carriage', 'wreck', 146, 268, 'cr_poi_carriage'),
  poi('cr_sky_barge', 'wreck', 78, 93, 'cr_poi_barge'),
  poi('cr_dropped_bell', 'wreck', 280, 280, 'cr_poi_bell'),
  poi('cr_broken_bridge', 'wreck', 316, 170, 'cr_poi_bridge'),
  // Hermits.
  poi('cr_kite_flyer', 'hermit', 122, 88, 'cr_poi_kite_flyer', 1),
  poi('cr_cloud_painter', 'hermit', 51, 139, 'cr_poi_painter', 1),
  poi('cr_last_cook', 'hermit', 260, 330, 'cr_poi_cook', 1),
  poi('cr_roof_sleeper', 'hermit', 314, 304, 'cr_poi_roof_camp'),
  // Puzzles.
  poi('cr_sun_stair', 'puzzle', 116, 232, 'cr_poi_sun_stair'),
  poi('cr_lone_plinth', 'puzzle', 87, 231, 'cr_poi_lone_plinth'),
  poi('cr_empty_parade', 'puzzle', 140, 292, 'cr_poi_parade'),
  poi('cr_weather_vanes', 'puzzle', 103, 43, 'cr_poi_vanes'),
  poi('cr_hedge_letters', 'puzzle', 79, 151, 'cr_poi_hedge_letters'),
  poi('cr_locked_kennel', 'puzzle', 286, 232, 'cr_poi_kennel'),
  // Oddities.
  poi('cr_door_in_sky', 'oddity', 252, 206, 'cr_poi_door'),
  poi('cr_dinner_for_one', 'oddity', 295, 257, 'cr_poi_dinner', 1),
  poi('cr_floating_pebble', 'oddity', 325, 93, 'cr_poi_pebble'),
  poi('cr_upside_fountain', 'oddity', 70, 320, 'cr_poi_up_fountain', 2),
];

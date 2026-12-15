import type { PoiDef } from '../../../pois/types';
import { WW_POI_STAMP_AT } from '../../../world/stamps/whisperwoodPois';

/** A point of interest; with a stamp id, the stamp is placed so its open middle is the point. */
const poi = (id: string, kind: PoiDef['kind'], x: number, y: number, stampId?: string): PoiDef => {
  const at = stampId ? WW_POI_STAMP_AT[stampId] : undefined;
  if (stampId && !at) throw new Error(`no stand point for stamp ${stampId}`);
  return {
    id: `poi.${id}`,
    kind,
    region: 'whisperwood',
    x,
    y,
    estMinutes: 4,
    ...(stampId && at ? { stamp: { id: stampId, x: x - at.x, y: y - at.y } } : {}),
  };
};

/**
 * Whisperwood's thirty points of interest (POW-M8-03C3, regions/02-whisperwood section 12). Each
 * stands on open ground, and every stamp keeps clear of Greymaw's night route. Most have a small stamp of their own (`world/stamps/whisperwoodPois.ts`);
 * the Lookout Pine (at the Lodge), the Fog Ring, the Hollow Oak's crown and the causeway's
 * gatehouse roof are points in stamps that
 * stand already.
 */
export const WHISPERWOOD_POIS: readonly PoiDef[] = [
  // Shrines.
  poi('moss_shrine', 'shrine', 75, 75, 'ww_poi_shrine'),
  poi('bole_root_shrine', 'shrine', 147, 172, 'ww_poi_shrine'),
  poi('wind_chime_glade', 'shrine', 334, 74, 'ww_poi_chimes'),
  poi('stag_stone', 'shrine', 299, 141, 'ww_poi_stone'),
  poi('glimmer_spring', 'shrine', 114, 149, 'ww_poi_spring'),
  poi('fog_ring', 'shrine', 289, 51),
  // Vistas.
  poi('lookout_pine', 'vista', 134, 58),
  poi('fern_ledge', 'vista', 349, 69, 'poi_vista'),
  poi('hollow_oak_crown', 'vista', 303, 198),
  poi('glimmerpool_shine', 'vista', 81, 86, 'poi_vista'),
  poi('cove_cliffs', 'vista', 140, 325, 'poi_vista'),
  poi('causeway_roof', 'vista', 36, 262),
  // Wrecks.
  poi('fallen_giant', 'wreck', 246, 27, 'ww_poi_fallen_giant'),
  poi('hushbrook_bridge', 'wreck', 254, 153, 'ww_poi_broken_bridge'),
  poi('beached_longboat', 'wreck', 180, 332, 'poi_beached_boat'),
  poi('warden_camp', 'wreck', 40, 80, 'ww_poi_camp'),
  // Hermits. The lost Traveler's camp is a camp with nobody in it till M8-10.
  poi('agaric_stump', 'hermit', 286, 86),
  poi('old_wood_beekeeper', 'hermit', 215, 300, 'poi_beekeeper'),
  poi('woodcarver', 'hermit', 109, 204, 'ww_poi_carver'),
  poi('lost_camp', 'hermit', 352, 168, 'poi_travelers_camp'),
  // Puzzles.
  poi('echo_stones', 'puzzle', 240, 270, 'ww_poi_stone'),
  poi('root_gate', 'puzzle', 139, 138, 'ww_poi_root_gate'),
  poi('moth_path', 'puzzle', 268, 259, 'ww_poi_light_path'),
  poi('deer_stones', 'puzzle', 334, 139, 'ww_poi_ring'),
  poi('log_bridge', 'puzzle', 72, 267, 'ww_poi_log_bridge'),
  poi('mushroom_clock', 'puzzle', 300, 300, 'ww_poi_mushroom_clock'),
  // Oddities.
  poi('door_tree', 'oddity', 175, 75, 'ww_poi_door_tree'),
  poi('bottle_garden', 'oddity', 80, 215, 'ww_poi_bottle_garden'),
  poi('hundred_names', 'oddity', 236, 109, 'ww_poi_names_stump'),
  poi('following_fox', 'oddity', 300, 110, 'ww_poi_ferns'),
];

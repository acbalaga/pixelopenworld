import type { PoiDef } from '../../../pois/types';
import { SR_POI_STAMP_AT } from '../../../world/stamps/saltreachPois';

/** A point of interest; with a stamp id, the stamp is placed so its open middle is the point. */
const poi = (id: string, kind: PoiDef['kind'], x: number, y: number, stampId?: string): PoiDef => {
  const at = stampId ? SR_POI_STAMP_AT[stampId] : undefined;
  if (stampId && !at) throw new Error(`no stand point for stamp ${stampId}`);
  return {
    id: `poi.${id}`,
    kind,
    region: 'saltreach',
    x,
    y,
    estMinutes: 4,
    ...(stampId && at ? { stamp: { id: stampId, x: x - at.x, y: y - at.y } } : {}),
  };
};

/**
 * Saltreach's thirty points of interest (POW-M8-06 part C2c, regions/03 section 12). Each stands
 * on open ground. The Twins, Wreck Isle, Gannet Rock and Lampwick Isle hold at least two each.
 * The ones inside Port Brine and on its piers stand in the town's own streets and have no stamp.
 */
export const SALTREACH_POIS: readonly PoiDef[] = [
  // Shrines.
  poi('sea_shrine', 'shrine', 196, 224),
  poi('cliff_cairn', 'shrine', 252, 67),
  poi('fishers_idol', 'shrine', 236, 150),
  poi('salt_shrine', 'shrine', 135, 245, 'sr_poi_idol'),
  poi('drowned_bell', 'shrine', 175, 238, 'sr_poi_bell'),
  poi('shell_circle', 'shrine', 96, 262),
  // Vistas.
  poi('gullrock_lookout', 'vista', 227, 46),
  poi('lighthouse_gallery', 'vista', 206, 243),
  poi('wyrmstair_landing', 'vista', 207, 33),
  poi('gannet_summit', 'vista', 268, 264),
  poi('dunes_sunset', 'vista', 100, 255, 'sr_poi_vista'),
  poi('market_roof', 'vista', 172, 138),
  // Wrecks.
  poi('whaler_ribs', 'wreck', 80, 250),
  poi('capsized_ferry', 'wreck', 330, 148),
  poi('salt_pan_anchor', 'wreck', 145, 235, 'sr_poi_wreck'),
  poi('cliff_lifeboat', 'wreck', 243, 57, 'sr_poi_wreck'),
  // Hermits. The lost Traveler's camp is a camp with nobody in it till POW-M8-10.
  poi('beachcomber', 'hermit', 105, 268),
  poi('retired_captain', 'hermit', 119, 164),
  poi('kelp_wife', 'hermit', 155, 255),
  poi('sr_lost_camp', 'hermit', 300, 215),
  // Puzzles.
  poi('stack_bells', 'puzzle', 268, 108),
  poi('tide_door', 'puzzle', 212, 240),
  poi('pier_lanterns', 'puzzle', 238, 143),
  poi('weighted_crane', 'puzzle', 212, 140),
  poi('shell_mosaic', 'puzzle', 334, 150),
  poi('wheel_lock', 'puzzle', 311, 201),
  // Oddities.
  poi('drifting_rowboat', 'oddity', 277, 274),
  poi('gull_in_a_hat', 'oddity', 230, 48),
  poi('doorless_room', 'oddity', 191, 172),
  poi('market_sign', 'oddity', 214, 142),
];

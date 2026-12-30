import type { SignDef } from '../../../pois/signs';
import { DAWNMEADOW_POIS } from '../../../regions/dawnmeadow/pois/pois';

/**
 * The signs Dawnmeadow's spec places (the others stand in their stamps). A bake input: the vista
 * signs are placed from the region's points of interest, which are in its pack.
 */

/** The vista signs stand on their lookout's top left plus (2, 0). */
const vista = (poi: string): SignDef => {
  const p = DAWNMEADOW_POIS.find((x) => x.id === `poi.${poi}`);
  if (!p?.stamp) throw new Error(`no vista ${poi}`);
  return { id: poi, x: p.stamp.x + 2, y: p.stamp.y };
};

/** Signs the region spec places (the others are in their stamps). */
export const PLACED_SIGNS: readonly SignDef[] = [
  vista('windmill_hill'),
  vista('sea_cliffs'),
  vista('crane_top'),
  vista('lark_spring'),
  vista('delta_lookout'),
  // Where the wood road leaves the Thornwall road (POW-M8-33).
  { id: 'wood_fork', x: 50, y: 156 },
  // By the shepherd's hut, where a new character may wake with no road or town in view.
  { id: 'shepherd_hut', x: 113, y: 236 },
  { id: 'millbrook', x: 280, y: 126 },
  { id: 'reedmouth', x: 292, y: 242 },
  { id: 'stonecrop', x: 176, y: 60 },
];

import { DESERT } from '../balance/desert';
import { tilesetId } from './tileset';

/**
 * Shade (POW-M9-06, regions/07): how tall the things are that throw it, and which way it falls at a
 * minute of the day. Pure data and functions, so the sim cools exactly the ground the picture darkens.
 */

/** Heights in tiles of what stands on the object layer, by tile name. Anything else throws none. */
const TALL: Readonly<Record<string, number>> = {
  red_cliff: 3,
  red_cliff_top: 3,
  cliff_door: 3,
  cliff_window: 3,
  ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12].map((n) => [`way_gm${n}`, 2.5])),
  way_side: 2,
  ironpalm_0_trunk: 3,
  ironpalm_1_trunk: 3,
  cactus_0: 1.5,
  red_rock_0: 1,
  red_rock_1: 1,
  glass_spire_0: 1.6,
  glass_spire_1: 1.4,
  // The Red Waste's pillars (POW-M11-02).
  red_pillar_0: 4,
  red_pillar_1: 3,
  sail_post: 2,
  old_wall: 2,
  old_wall_carved: 2,
  old_wall_top: 2,
  old_column: 2.6,
  buried_tower: 6,
  burning_glass: 8,
  hourglass_front: 5,
  rules_hall: 4,
  map_dome: 5,
  mirror_gate: 4,
  read_gate: 3,
  wall_salt: 2,
  wall_salt_window: 2,
  wall_salt_door: 2,
  wall_salt_top: 2,
  silk_tent_0: 2.5,
  silk_tent_1: 2.5,
  inn_tent: 3,
  wagon_smith: 2.4,
  wagon_wright: 2.4,
  wagon_weaver: 2.4,
  wagon_tinker: 2.4,
  wagon_still: 2.4,
  wagon_rune: 2.4,
  wagon_store: 2.4,
  wagon_home: 2.4,
  // The solid sides of anything drawn wider than its tile.
  gd_solid: 2,
  wall_dressed: 2,
  wall_dressed_rampart: 2,
};

/** Height by tileset id. */
export const TILE_HEIGHT: ReadonlyMap<number, number> = new Map(
  Object.entries(TALL).map(([k, h]) => [tilesetId(`tile.${k}`), h]),
);

/** Where a shadow falls, in tiles for each tile of height, at a minute of the day. Null with no sun up. */
export function shadowAt(minute: number): { x: number; y: number } | null {
  const S = DESERT.sun;
  if (minute < S.from || minute >= S.to) return null;
  const h = ((minute - S.from) / (S.to - S.from)) * 2 - 1;
  return { x: h * DESERT.shade.long, y: -DESERT.shade.north };
}

/** How strong the sun is at a minute, percent of noon. 0 when it is down. */
export function sunPct(minute: number): number {
  const S = DESERT.sun;
  if (minute < S.from || minute >= S.to) return 0;
  const h = Math.abs(((minute - S.from) / (S.to - S.from)) * 2 - 1);
  return Math.round(100 - (100 - S.lowPct) * h);
}

/**
 * Whether a point (in tiles) lies in the shadow of something, given what stands on each tile. It walks
 * from the point toward the sun, half a tile of height at a time.
 */
export function inShadow(
  objectAt: (tx: number, ty: number) => number,
  x: number,
  y: number,
  cast: { x: number; y: number },
): boolean {
  let px = Number.NaN;
  let py = Number.NaN;
  for (let z = 0.25; z <= DESERT.shade.maxHeight; z += 0.5) {
    const tx = Math.floor(x - cast.x * z);
    const ty = Math.floor(y - cast.y * z);
    if (tx === px && ty === py) continue;
    px = tx;
    py = ty;
    const h = TILE_HEIGHT.get(objectAt(tx, ty));
    if (h !== undefined && h >= z) return true;
  }
  return false;
}

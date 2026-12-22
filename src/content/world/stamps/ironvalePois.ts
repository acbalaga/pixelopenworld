import type { StampV2 } from '../../../sim/world/stamp';
import { StampBuilder } from './builder';

/*
 * Ironvale's places of interest that need a shape (POW-M8-08 part C2, regions/04-ironvale
 * sections 12 and 13): a small walled yard, a ring of stones with one gap in the south wall, used
 * twice. The retired engineer's workshop shuts its gap with a locked door; the rail turntable's
 * pit shuts it with a gate. Offsets are in the stamp's own tiles (`IV_YARD`).
 */
export const IV_YARD = {
  w: 7,
  h: 5,
  gap: { x: 3, y: 4 },
  chest: { x: 3, y: 2 },
  fragment: { x: 4, y: 2 },
} as const;

function yard(): StampV2 {
  const b = new StampBuilder(IV_YARD.w, IV_YARD.h);
  for (let x = 0; x < IV_YARD.w; x++) {
    b.object(x, 0, 'tile.rock');
    if (x !== IV_YARD.gap.x) b.object(x, IV_YARD.h - 1, 'tile.rock');
  }
  for (let y = 1; y < IV_YARD.h - 1; y++) {
    b.object(0, y, 'tile.rock');
    b.object(IV_YARD.w - 1, y, 'tile.rock');
  }
  return b.toStamp('iv_poi_yard');
}

export const IV_POI_STAMPS: readonly StampV2[] = [yard()];

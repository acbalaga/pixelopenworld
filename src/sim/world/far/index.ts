import type { Chunk } from '../chunk';
import { farGround } from './chunk';
import { FAR } from '../../../content/balance/unwritten';
import { farFixtures } from './ground';
import { farLife } from './spawns';

/** A chunk of the Unwritten, land and all that lives in it (POW-M11-02 and 03). */
export function farChunk(cx: number, cy: number): Chunk {
  const c = farGround(cx, cy);
  const F = FAR.footprint;
  const inside = cx >= F.x && cy >= F.y && cx < F.x + F.w && cy < F.y + F.h;
  if (!inside) {
    farFixtures(c);
    farLife(c);
  }
  return c;
}

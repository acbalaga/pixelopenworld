import { crossingsIn } from '../../../content/world/crossings';
import { UNWRITTEN } from '../../../content/world/unwritten/region';
import { CHUNK_TILES as T, type Chunk, type ChunkObject } from '../chunk';
import { farBelow } from './below';
import { farGround } from './chunk';
import { FAR, FAR_BELOW } from '../../../content/balance/unwritten';
import { farFixtures } from './ground';
import { farLife } from './spawns';

/** The four roads back to the Continent, by the chunk they leave from. */
const WAYS_BACK = new Map<string, ChunkObject[]>();
for (const { kind, x, y } of crossingsIn(UNWRITTEN)) {
  const [cx, cy] = [Math.floor(x / T), Math.floor(y / T)];
  const key = `${cx},${cy}`;
  WAYS_BACK.set(key, [...(WAYS_BACK.get(key) ?? []), { kind, x: x - cx * T, y: y - cy * T }]);
}

/** A chunk of the Unwritten, land and all that lives in it (POW-M11-02 and 03). */
export function farChunk(cx: number, cy: number): Chunk {
  if (cy >= FAR_BELOW.from) return farBelow(cx, cy);
  const c = farGround(cx, cy);
  const F = FAR.footprint;
  const inside = cx >= F.x && cy >= F.y && cx < F.x + F.w && cy < F.y + F.h;
  if (!inside) {
    farFixtures(c);
    farLife(c);
    for (const w of WAYS_BACK.get(`${cx},${cy}`) ?? []) c.objects.push({ ...w });
  }
  return c;
}

import { OUTPOST as OP } from '../../content/balance/housing';
import { CHUNK_TILES as T, Solid, tileIndex, type Chunk } from '../world/chunk';

/**
 * Clears a claimed outpost's chunk to build on (POW-M11-06B, design/17, Outposts): what grew, lived and had
 * fallen in there goes, and water is filled in with the ground beside it. The edge stays as the land made
 * it, and so do the Waystone, the fire and the bed. Clearing it again changes nothing.
 */
const GOES = /^(spawner\.|node\.|fixture\.far_(vent|wind|smoke|birds|lamp))/;

export function clearChunk(c: Chunk): void {
  const m = OP.margin;
  const commons = new Map<number, number>();
  for (let i = 0; i < T * T; i++)
    if (c.collision[i] !== Solid.Water) {
      const g = c.ground[i] as number;
      commons.set(g, (commons.get(g) ?? 0) + 1);
    }
  const ground = [...commons].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]?.[0] ?? 0;
  for (let y = m; y < T - m; y++)
    for (let x = m; x < T - m; x++) {
      const i = tileIndex(x, y);
      if (c.collision[i] === Solid.Water) c.ground[i] = ground;
      c.object[i] = 0;
      c.overhead[i] = 0;
      c.elevation[i] = 0;
      c.collision[i] = Solid.None;
    }
  c.objects = c.objects.filter((o) => !GOES.test(o.kind));
}

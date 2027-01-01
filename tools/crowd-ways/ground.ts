import { readdirSync, readFileSync } from 'node:fs';
import { decodeChunk } from '../../src/sim/world/chunk';
import { TileWorld } from '../../src/sim/world/world';
import { groundOf, type Ground } from './find';

/** A land's ground, from its baked map. */
export function readGround(region: string): Ground {
  const dir = `baked/world/${region}/`;
  const grid = new TileWorld();
  const objects: { kind: string; x: number; y: number }[] = [];
  for (const f of readdirSync(dir).sort()) {
    if (!/^chunk-\d+-\d+\.bin$/.test(f)) continue;
    const c = decodeChunk(new Uint8Array(readFileSync(dir + f)));
    grid.set(c);
    for (const o of c.objects)
      objects.push({ kind: o.kind, x: c.cx * 32 + o.x, y: c.cy * 32 + o.y });
  }
  return groundOf(grid, objects);
}

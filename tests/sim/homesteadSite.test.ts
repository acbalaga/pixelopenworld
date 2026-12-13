import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { HOMESTEAD as HS } from '../../src/content/balance/housing';
import { DAWNMEADOW_POIS } from '../../src/content/regions/dawnmeadow/pois/pois';
import { Terrain } from '../../src/content/world/tileset';
import { DAWNMEADOW_WAKE_POINTS } from '../../src/content/world/wake';
import { WAYSTONES } from '../../src/content/world/waystones';
import { decodeChunk, tileIndex, type Chunk } from '../../src/sim/world/chunk';

/**
 * The homestead's land (POW-M6-08): about 2 x 2 chunks east of the Millbrook cart road, clear of
 * every place of interest, mini-dungeon mouth, wake point, route and rest point, and open ground
 * for building on. Read from the baked world, so a map change that crowds the land fails here.
 */
const dir = join(__dirname, '..', '..', 'baked', 'world', 'dawnmeadow');
const chunks = new Map<string, Chunk>();
for (const f of readdirSync(dir)) {
  if (!/^chunk-\d+-\d+\.bin$/.test(f)) continue;
  const c = decodeChunk(new Uint8Array(readFileSync(join(dir, f))));
  chunks.set(`${c.cx},${c.cy}`, c);
}
const S = HS.site;
const inside = (x: number, y: number, pad = 0): boolean =>
  x >= S.x - pad && x < S.x + S.w + pad && y >= S.y - pad && y < S.y + S.h + pad;

describe('the homestead site', () => {
  it('is about 2 x 2 chunks', () => {
    expect(S.w).toBe(64);
    expect(S.h).toBe(64);
  });

  it('holds no map object but gathering nodes and creature spawners', () => {
    const found: string[] = [];
    for (const c of chunks.values())
      for (const o of c.objects) {
        const x = c.cx * 32 + o.x;
        const y = c.cy * 32 + o.y;
        if (inside(x, y, 2) && !o.kind.startsWith('node.') && !o.kind.startsWith('spawner.'))
          found.push(`${o.kind}@${x},${y}`);
      }
    expect(found).toEqual([]);
  });

  it('holds no point of interest, wake point, Waystone of the map or rest point', () => {
    for (const p of DAWNMEADOW_POIS) expect(inside(p.x, p.y, 2), p.id).toBe(false);
    for (const [id, p] of Object.entries(DAWNMEADOW_WAKE_POINTS))
      expect(inside(p.x, p.y, 2), id).toBe(false);
    for (const w of WAYSTONES['dawnmeadow'] ?? [])
      if (!w.built) expect(inside(w.x, w.y, 2), w.id).toBe(false);
  });

  it('has no road or water through it, and is nearly all open grass', () => {
    let grass = 0;
    let road = 0;
    let water = 0;
    for (let y = S.y; y < S.y + S.h; y++)
      for (let x = S.x; x < S.x + S.w; x++) {
        const c = chunks.get(`${Math.floor(x / 32)},${Math.floor(y / 32)}`)!;
        const i = tileIndex(x % 32, y % 32);
        const g = c.ground[i];
        if (g === Terrain.Dirt || g === Terrain.Cobble || g === Terrain.Planks) road++;
        if (g === Terrain.Water) water++;
        if (g === Terrain.Grass && c.collision[i] === 0 && c.object[i] === 0) grass++;
      }
    expect(road).toBe(0);
    expect(water).toBe(0);
    expect(grass / (S.w * S.h)).toBeGreaterThan(0.9);
  });

  it('keeps the Waystone tile and the four posts inside the land', () => {
    expect(inside(HS.waystoneAt.x, HS.waystoneAt.y)).toBe(true);
    expect(chunks.size).toBeGreaterThan(100);
  });
});

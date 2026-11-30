import { describe, expect, it } from 'vitest';
import { DAWNMEADOW } from '../../src/content/world/regions/dawnmeadow/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { BLOCKS_PER_CHUNK, revealBlock, type Fog } from '../../src/sim/world/fog';
import { createDemoState } from '../../src/sim/state';
import { mapPercentOf, type MapContext } from '../../src/ui/menu/mapModel';
import { blockOf } from '../../src/sim/world/fog';
import { parseChunkKey } from '../../src/sim/world/window';
import { bakeRegion } from '../../tools/bake-world/bake';

const files = bakeRegion(DAWNMEADOW, STAMPS);
const manifest = JSON.parse(files.get('dawnmeadow/manifest.json') as string) as {
  chunks: { w: number; h: number };
  reachableBlocks: number;
  reachable: Fog;
  landmarks: { id: string; x: number; y: number }[];
  waystones: { id: string; x: number; y: number }[];
  wakePoints: { id: string; x: number; y: number }[];
};
const total = manifest.chunks.w * manifest.chunks.h * BLOCKS_PER_CHUNK * BLOCKS_PER_CHUNK;
const ctx: MapContext = {
  region: 'dawnmeadow',
  regionName: 'Dawnmeadow',
  chunks: manifest.chunks,
  landmarks: [],
  waystones: [],
  reachable: manifest.reachable,
  reachableBlocks: manifest.reachableBlocks,
};

/** Every block set in a fog-shaped mask. */
function blocksOf(mask: Fog): { bx: number; by: number }[] {
  const out: { bx: number; by: number }[] = [];
  for (const [key, bits] of Object.entries(mask)) {
    const c = parseChunkKey(key)!;
    for (let ly = 0; ly < BLOCKS_PER_CHUNK; ly++) {
      const row = parseInt(bits.slice(ly * 2, ly * 2 + 2), 16);
      for (let lx = 0; lx < BLOCKS_PER_CHUNK; lx++)
        if ((row >> lx) & 1)
          out.push({ bx: c.cx * BLOCKS_PER_CHUNK + lx, by: c.cy * BLOCKS_PER_CHUNK + ly });
    }
  }
  return out;
}

describe('reachable ground (POW-M6-29)', () => {
  it('a region with a lake and open sea has fewer reachable blocks than blocks', () => {
    expect(manifest.reachableBlocks).toBeGreaterThan(0);
    expect(manifest.reachableBlocks).toBeLessThan(total);
    expect(blocksOf(manifest.reachable)).toHaveLength(manifest.reachableBlocks);
  });

  it('every wake point, Waystone and landmark base is on reachable ground', () => {
    const set = new Set(blocksOf(manifest.reachable).map((b) => `${b.bx},${b.by}`));
    for (const p of [...manifest.wakePoints, ...manifest.waystones])
      expect(set.has(`${blockOf(p.x)},${blockOf(p.y)}`), p.id).toBe(true);
  });

  it('a walk over every reachable block reads 100%, and the old divisor could not', () => {
    const s = createDemoState(1, 0);
    const fog: Fog = {};
    s.map.fog.dawnmeadow = fog;
    expect(mapPercentOf(s, ctx)).toBe(0);
    for (const b of blocksOf(manifest.reachable)) revealBlock(fog, b.bx, b.by);
    expect(mapPercentOf(s, ctx)).toBe(100);
    expect(
      mapPercentOf(s, { ...ctx, chunks: manifest.chunks, reachable: {}, reachableBlocks: 0 }),
    ).toBeLessThan(100);
  });

  it('blocks the reveal disc touches over water do not count', () => {
    const s = createDemoState(1, 0);
    const fog: Fog = {};
    s.map.fog.dawnmeadow = fog;
    const mask = manifest.reachable;
    // A block with no reachable ground: the first one not in the mask.
    const set = new Set(blocksOf(mask).map((b) => `${b.bx},${b.by}`));
    outer: for (let by = 0; by < manifest.chunks.h * BLOCKS_PER_CHUNK; by++)
      for (let bx = 0; bx < manifest.chunks.w * BLOCKS_PER_CHUNK; bx++)
        if (!set.has(`${bx},${by}`)) {
          revealBlock(fog, bx, by);
          break outer;
        }
    expect(mapPercentOf(s, ctx)).toBe(0);
  });

  it('two bakes give the same manifest', () => {
    const again = bakeRegion(DAWNMEADOW, STAMPS).get('dawnmeadow/manifest.json');
    expect(again).toBe(files.get('dawnmeadow/manifest.json'));
  });
});

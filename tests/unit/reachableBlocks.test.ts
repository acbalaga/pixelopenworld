import { describe, expect, it } from 'vitest';
import { STAMPS } from '../../src/content/world/stamps';
import { DAWNMEADOW } from '../../src/content/world/regions/dawnmeadow/spec';
import { createDemoState } from '../../src/sim/state';
import { regionFog } from '../../src/sim/systems/map';
import {
  BLOCKS_PER_CHUNK,
  blockOf,
  countRevealed,
  countRevealedIn,
  isRevealed,
  revealBlock,
} from '../../src/sim/world/fog';
import { bakeRegion } from '../../tools/bake-world/bake';
import { mapPercentOf, mapView, type MapContext } from '../../src/ui/menu/mapModel';
import type { RegionManifest } from '../../src/platform/world/chunkSource';

const files = bakeRegion(DAWNMEADOW, STAMPS);
const manifest = JSON.parse(files.get('dawnmeadow/manifest.json') as string) as RegionManifest;
const reach = manifest.reachableBlocks!;
const total = DAWNMEADOW.chunks.w * DAWNMEADOW.chunks.h * BLOCKS_PER_CHUNK * BLOCKS_PER_CHUNK;

const ctx: MapContext = {
  region: 'dawnmeadow',
  regionName: 'Dawnmeadow',
  chunks: DAWNMEADOW.chunks,
  landmarks: DAWNMEADOW.landmarks,
  waystones: DAWNMEADOW.waystones,
  reachable: reach,
};

/** Every block set in the reachable mask, as block coordinates. */
function reachableList(): { bx: number; by: number }[] {
  const out: { bx: number; by: number }[] = [];
  for (let by = 0; by < DAWNMEADOW.chunks.h * BLOCKS_PER_CHUNK; by++)
    for (let bx = 0; bx < DAWNMEADOW.chunks.w * BLOCKS_PER_CHUNK; bx++)
      if (isRevealed(reach.fog, bx, by)) out.push({ bx, by });
  return out;
}

describe('reachable blocks (POW-M6-29)', () => {
  it('a region with a lake and open sea reports fewer reachable blocks than it has', () => {
    expect(reach.count).toBeGreaterThan(0);
    expect(reach.count).toBeLessThan(total);
    expect(countRevealed(reach.fog)).toBe(reach.count);
  });

  it('every wake point and Waystone stands in a reachable block', () => {
    for (const p of [...DAWNMEADOW.wakePoints, ...DAWNMEADOW.waystones])
      expect(isRevealed(reach.fog, blockOf(p.x), blockOf(p.y)), p.id).toBe(true);
  });

  it('a walk over every reachable block reaches 100%, and one block short does not', () => {
    const s = createDemoState(5, 0, 'slice');
    s.region = 'dawnmeadow';
    const fog = regionFog(s, 'dawnmeadow');
    const list = reachableList();
    expect(list).toHaveLength(reach.count);
    // The sea and lake are uncovered by the reveal radius too. They must not move the percent.
    for (const b of list.slice(1)) revealBlock(fog, b.bx, b.by);
    expect(mapPercentOf(s, ctx)).toBeLessThan(100);
    revealBlock(fog, list[0]!.bx, list[0]!.by);
    expect(mapPercentOf(s, ctx)).toBe(100);
    expect(mapView(s, 0, ctx).percent).toBe(100);
  });

  it('blocks outside the set never count', () => {
    const s = createDemoState(5, 0, 'slice');
    s.region = 'dawnmeadow';
    const fog = regionFog(s, 'dawnmeadow');
    let outside = 0;
    for (let by = 0; by < DAWNMEADOW.chunks.h * BLOCKS_PER_CHUNK && outside < 50; by++)
      for (let bx = 0; bx < DAWNMEADOW.chunks.w * BLOCKS_PER_CHUNK && outside < 50; bx++)
        if (!isRevealed(reach.fog, bx, by) && revealBlock(fog, bx, by)) outside++;
    expect(outside).toBe(50);
    expect(countRevealedIn(fog, reach.fog)).toBe(0);
    expect(mapPercentOf(s, ctx)).toBe(0);
  });

  it('a manifest without the set keeps dividing by every block', () => {
    const s = createDemoState(5, 0, 'slice');
    s.region = 'dawnmeadow';
    revealBlock(regionFog(s, 'dawnmeadow'), 0, 0);
    const old: MapContext = { ...ctx };
    delete old.reachable;
    expect(mapPercentOf(s, old)).toBe(1);
  });
});

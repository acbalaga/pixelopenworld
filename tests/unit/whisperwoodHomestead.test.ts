import { describe, expect, it } from 'vitest';
import { HOMESTEAD } from '../../src/content/balance/housing';
import { WHISPERWOOD_HOMESTEAD_SITE as HS } from '../../src/content/world/regions/whisperwood/homestead';
import { WHISPERWOOD } from '../../src/content/world/regions/whisperwood/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { CHUNK_TILES, Solid, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';

const inSite = (x: number, y: number): boolean =>
  x >= HS.site.x && x < HS.site.x + HS.site.w && y >= HS.site.y && y < HS.site.y + HS.site.h;

describe('the Whisperwood homestead site (POW-M8-03C3)', () => {
  it('has the Dawnmeadow homestead shape and sits on whole chunks', () => {
    expect(HS.site.w).toBe(HOMESTEAD.site.w);
    expect(HS.site.h).toBe(HOMESTEAD.site.h);
    expect(HS.site.x % CHUNK_TILES).toBe(0);
    expect(HS.site.y % CHUNK_TILES).toBe(0);
    expect(HS.site.x + HS.site.w).toBeLessThanOrEqual(WHISPERWOOD.chunks.w * CHUNK_TILES);
    expect(inSite(HS.waystoneAt.x, HS.waystoneAt.y)).toBe(true);
  });

  it('holds no placement, place of interest, landmark or Waystone', () => {
    expect(WHISPERWOOD.placements.filter((p) => inSite(p.x, p.y))).toEqual([]);
    expect((WHISPERWOOD.pois ?? []).filter((p) => inSite(p.x, p.y))).toEqual([]);
    expect(WHISPERWOOD.landmarks.filter((l) => inSite(l.x, l.y))).toEqual([]);
    expect(WHISPERWOOD.waystones.filter((w) => inSite(w.x, w.y))).toEqual([]);
  });

  it('is open dry ground in the baked map, with room round the Waystone tile', () => {
    const files = bakeRegion(WHISPERWOOD, STAMPS);
    const at = (x: number, y: number): number =>
      decodeChunk(
        files.get(
          `whisperwood/chunk-${Math.floor(x / CHUNK_TILES)}-${Math.floor(y / CHUNK_TILES)}.bin`,
        ) as Uint8Array,
      ).collision[(y % CHUNK_TILES) * CHUNK_TILES + (x % CHUNK_TILES)]!;
    let open = 0;
    for (let y = HS.site.y; y < HS.site.y + HS.site.h; y++)
      for (let x = HS.site.x; x < HS.site.x + HS.site.w; x++) {
        const c = at(x, y);
        expect(c, `water at ${x},${y}`).not.toBe(Solid.Water);
        if (c === Solid.None) open++;
      }
    expect(open / (HS.site.w * HS.site.h)).toBeGreaterThan(0.85);
    for (let j = -1; j <= 1; j++)
      for (let i = -1; i <= 1; i++)
        expect(at(HS.waystoneAt.x + i, HS.waystoneAt.y + j)).toBe(Solid.None);
  });
});

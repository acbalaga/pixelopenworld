import { describe, expect, it } from 'vitest';
import { MAP_BALANCE } from '../../src/content/balance/map';
import { DAWNMEADOW } from '../../src/content/world/regions/dawnmeadow/spec';
import { CANOPY_TILES, isCanopyTile, tilesetId } from '../../src/content/world/tileset';
import { MOSSGATE_ORIGIN, WHISPERWOOD } from '../../src/content/world/regions/whisperwood/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { createDemoState } from '../../src/sim/state';
import { mapSystem, regionFog, underCanopy } from '../../src/sim/systems/map';
import {
  CHUNK_TILES,
  createChunk,
  decodeChunk,
  tileIndex,
  type Chunk,
} from '../../src/sim/world/chunk';
import { countRevealed, revealRadius } from '../../src/sim/world/fog';
import { newStream } from '../../src/sim/world/stream';
import { TileWorld } from '../../src/sim/world/world';
import { bakeRegion } from '../../tools/bake-world/bake';

const files = bakeRegion(WHISPERWOOD, STAMPS);
const chunks = [...files]
  .filter(([n]) => /^whisperwood\/chunk-\d+-\d+\.bin$/.test(n))
  .map(([, v]) => decodeChunk(v as Uint8Array));
const manifest = JSON.parse(files.get('whisperwood/manifest.json') as string) as {
  roadCells?: string;
};

/** Every canopy tile of the baked region, as world tile coordinates. */
function canopyTiles(cs: readonly Chunk[]): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  for (const c of cs)
    for (let i = 0; i < CHUNK_TILES * CHUNK_TILES; i++)
      if (isCanopyTile(c.overhead[i] ?? 0))
        out.push({
          x: c.cx * CHUNK_TILES + (i % CHUNK_TILES),
          y: c.cy * CHUNK_TILES + Math.floor(i / CHUNK_TILES),
        });
  return out;
}

describe('Whisperwood canopy (POW-M8-02 part B)', () => {
  const canopy = canopyTiles(chunks);

  it('roofs a good part of the old wood, and only with canopy tiles', () => {
    expect(CANOPY_TILES.length).toBe(4);
    for (const id of CANOPY_TILES) expect(isCanopyTile(tilesetId(id))).toBe(true);
    expect(isCanopyTile(0)).toBe(false);
    expect(canopy.length).toBeGreaterThan(2000);
  });

  it('bakes the same canopy twice', () => {
    const again = canopyTiles(
      [...bakeRegion(WHISPERWOOD, STAMPS)]
        .filter(([n]) => /^whisperwood\/chunk-\d+-\d+\.bin$/.test(n))
        .map(([, v]) => decodeChunk(v as Uint8Array)),
    );
    expect(again).toEqual(canopy);
  });

  it('keeps the canopy off Mossgate', () => {
    const m = MOSSGATE_ORIGIN;
    const inside = canopy.filter(
      (t) => t.x >= m.x && t.x < m.x + 80 && t.y >= m.y && t.y < m.y + 80,
    );
    expect(inside).toEqual([]);
  });

  it('puts no canopy in Dawnmeadow', () => {
    const dm = [...bakeRegion(DAWNMEADOW, STAMPS)]
      .filter(([n]) => /\/chunk-\d+-\d+\.bin$/.test(n))
      .map(([, v]) => decodeChunk(v as Uint8Array));
    expect(canopyTiles(dm)).toEqual([]);
  });

  it('lists the Root Walk cells the map always shows', () => {
    const runs = (manifest.roadCells ?? '').split(';').filter(Boolean);
    expect(runs.length).toBeGreaterThan(50);
    for (const r of runs) {
      const [x, y, n, kind] = r.split(',').map(Number);
      expect([x, y, n, kind].every(Number.isInteger)).toBe(true);
      expect(n).toBeGreaterThan(0);
    }
  });
});

describe('map reveal under the canopy', () => {
  /** A state on one 32x32 chunk, all canopy or none, with an avatar in its middle. */
  function onChunk(canopied: boolean, cartography = 0) {
    const s = createDemoState(7, 0, 'slice');
    s.world = { solidAt: () => 0 };
    const grid = new TileWorld();
    for (let cx = -1; cx <= 1; cx++)
      for (let cy = -1; cy <= 1; cy++) {
        const c = createChunk(cx, cy);
        if (canopied) c.overhead.fill(tilesetId(CANOPY_TILES[0]!));
        grid.set(c);
      }
    s.stream = newStream(grid, false);
    s.stream.pending = false;
    const f = feetAt(16, 16);
    const me = createAvatar(s, f.x, f.y);
    for (let p = 0; p < cartography; p++)
      s.entities.comps.skills[me]!.awake.push('skill.cartography');
    return { s, me };
  }

  it('knows which tiles are under the canopy', () => {
    expect(underCanopy(onChunk(true).s, 16, 16)).toBe(true);
    expect(underCanopy(onChunk(false).s, 16, 16)).toBe(false);
    expect(underCanopy(onChunk(true).s, 500, 500)).toBe(false);
  });

  it('uncovers less of the map under the canopy', () => {
    const open = onChunk(false);
    const roofed = onChunk(true);
    mapSystem(open.s);
    mapSystem(roofed.s);
    const a = countRevealed(regionFog(open.s));
    const b = countRevealed(regionFog(roofed.s));
    expect(b).toBeGreaterThan(0);
    expect(b).toBeLessThan(a);
    expect(revealRadius(0) - MAP_BALANCE.canopyRadiusCut).toBeLessThan(revealRadius(0));
  });
});

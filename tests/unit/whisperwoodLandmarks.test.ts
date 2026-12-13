import { describe, expect, it } from 'vitest';
import { LANDMARK_BALANCE } from '../../src/content/balance/landmarks';
import { LANDMARK_IDS } from '../../src/content/sprites/gen/landmarks';
import { SPRITES } from '../../src/content/sprites';
import { MAP_STRINGS } from '../../src/content/strings/map';
import { LIGHTS } from '../../src/content/world/atmosphere';
import { WHISPERWOOD } from '../../src/content/world/regions/whisperwood/spec';
import { tilesetId } from '../../src/content/world/tileset';
import { STAMPS } from '../../src/content/world/stamps';
import { CHUNK_TILES, Solid, decodeChunk, tileIndex, type Chunk } from '../../src/sim/world/chunk';
import { edgeMarkers, type LandmarkBox } from '../../src/render/edgeMarkers';
import { bakeRegion } from '../../tools/bake-world/bake';
import { validateRegion } from '../../tools/bake-world/validateRegion';

const files = bakeRegion(WHISPERWOOD, STAMPS);
const chunks = new Map<string, Chunk>();
for (const [n, v] of files) {
  const m = /^whisperwood\/chunk-(\d+)-(\d+)\.bin$/.exec(n);
  if (m) chunks.set(`${m[1]},${m[2]}`, decodeChunk(v as Uint8Array));
}
const collision = (x: number, y: number): number => {
  const c = chunks.get(`${Math.floor(x / CHUNK_TILES)},${Math.floor(y / CHUNK_TILES)}`);
  return c ? (c.collision[tileIndex(x % CHUNK_TILES, y % CHUNK_TILES)] as number) : Solid.Full;
};
/** The object tile at a world tile, as its id in the tileset. */
const objectAt = (x: number, y: number): number | undefined => {
  const c = chunks.get(`${Math.floor(x / CHUNK_TILES)},${Math.floor(y / CHUNK_TILES)}`);
  return c?.object[tileIndex(x % CHUNK_TILES, y % CHUNK_TILES)];
};
const at = (id: string): { x: number; y: number } => {
  const l = WHISPERWOOD.landmarks.find((p) => p.id === id);
  if (!l) throw new Error(id);
  return l;
};

describe('Whisperwood landmarks (POW-M8-02 part B)', () => {
  it('lists the six landmarks, each with a name, a sprite, a marker and a night light', () => {
    expect(WHISPERWOOD.landmarks.map((l) => l.id)).toEqual([...LANDMARK_IDS]);
    expect(WHISPERWOOD.landmarkMarkers).toBe(true);
    const ids = new Set(SPRITES.map((s) => s.id));
    for (const id of LANDMARK_IDS) {
      expect(MAP_STRINGS.landmarks[id as keyof typeof MAP_STRINGS.landmarks]).toBeTruthy();
      expect(ids.has(`landmark.${id}`)).toBe(true);
      expect(ids.has(`mark.${id}`)).toBe(true);
      expect((LIGHTS.landmarks[id] ?? []).length).toBeGreaterThan(0);
    }
    const beacon = SPRITES.find((s) => s.id === 'landmark.causeway_beacon');
    expect(Object.keys(beacon?.frames ?? {})).toEqual(['base', 'lit']);
  });

  it('stands each one where the world has it', () => {
    // The trees on their bark, the shine over the lake, the beacon on its foot in the yard.
    expect(objectAt(at('great_bole').x, at('great_bole').y)).toBe(tilesetId('tile.bole_bark'));
    expect(objectAt(at('hollow_oak').x, at('hollow_oak').y)).toBe(tilesetId('tile.bole_bark'));
    expect(objectAt(at('causeway_beacon').x, at('causeway_beacon').y)).toBe(
      tilesetId('tile.wall_stone_post'),
    );
    expect(collision(at('glimmerpool_shine').x, at('glimmerpool_shine').y)).toBe(Solid.Water);
    // The ring stands on its south side, between its two southmost white stones.
    const ring = at('fog_ring');
    expect(objectAt(ring.x - 2, ring.y)).toBe(tilesetId('tile.white_stone'));
    expect(objectAt(ring.x + 2, ring.y)).toBe(tilesetId('tile.white_stone'));
    const pine = at('lookout_pine');
    expect(objectAt(pine.x, pine.y)).toBe(tilesetId('tile.ladder_bark'));
  });

  it('passes the bake check: every land chunk has a landmark within marker range', () => {
    expect(validateRegion(WHISPERWOOD, files).filter((e) => e.includes('landmark'))).toEqual([]);
  });

  it('fails the bake check for a land chunk out of range', () => {
    const far = { ...WHISPERWOOD, landmarks: [{ id: 'great_bole', x: 2, y: 2 }] };
    const errors = validateRegion(far, files).filter((e) => e.includes('no landmark within'));
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0]).toMatch(/land chunk \d+,\d+ has no landmark within 6 chunks/);
  });

  it('opts out when a region shows no markers', () => {
    const off = { ...WHISPERWOOD, landmarkMarkers: false, landmarks: [] };
    expect(validateRegion(off, files).filter((e) => e.includes('landmark'))).toEqual([]);
  });
});

describe('landmark edge markers', () => {
  const view = { cx: 1000, cy: 1000, w: 180, h: 320 };
  const avatar = { x: 1090, y: 1160 };
  const o = {
    rangePx: LANDMARK_BALANCE.markerRangeChunks * CHUNK_TILES * 16,
    max: 2,
    size: 14,
    inset: 6,
    top: 28,
    bottom: 56,
  };
  const box = (id: string, x: number, y: number): LandmarkBox => ({ id, x, y, w: 40, h: 60 });

  it('shows none for a landmark on screen', () => {
    expect(edgeMarkers(view, avatar, [box('a', 1050, 1100)], o)).toEqual([]);
  });

  it('puts an off-screen landmark on its side of the screen, inside the band', () => {
    const [east] = edgeMarkers(view, avatar, [box('a', 1600, 1130)], o);
    expect(east?.x).toBe(view.w - o.inset - o.size);
    const [north] = edgeMarkers(view, avatar, [box('a', 1070, 300)], o);
    expect(north?.y).toBe(o.top);
    const [south] = edgeMarkers(view, avatar, [box('a', 1070, 1900)], o);
    expect(south?.y).toBe(view.h - o.bottom - o.size);
    const [west] = edgeMarkers(view, avatar, [box('a', 400, 1130)], o);
    expect(west?.x).toBe(o.inset);
  });

  it('shows only landmarks within range, the nearest first, at most the limit', () => {
    const far = box('far', 1000 + o.rangePx + 400, 1130);
    const near = box('near', 1500, 1130);
    const mid = box('mid', 1800, 1130);
    const next = box('next', 400, 1130);
    const out = edgeMarkers(view, avatar, [far, mid, next, near], o).map((m) => m.id);
    expect(out).toEqual(['near', 'next']);
  });
});

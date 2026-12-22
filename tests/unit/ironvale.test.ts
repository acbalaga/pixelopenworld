import { describe, expect, it } from 'vitest';
import { SPAWNS } from '../../src/content/balance/world';
import { FIXTURES } from '../../src/content/world/fixtures';
import {
  ANVIL_REST_GATES,
  AT,
  IRONVALE,
  IRONVALE_ARRIVALS,
  IRONVALE_CLOSED,
  IRONVALE_FISHING_SPOTS,
  IRONVALE_ICE_REST,
  IRONVALE_PEAKS_VIEW,
  IRONVALE_RAIL_CORRIDORS,
  IRONVALE_STONES,
} from '../../src/content/world/regions/ironvale/spec';
import type { RegionSpec, TilePoint } from '../../src/content/world/regions/types';
import { STAMPS } from '../../src/content/world/stamps';
import {
  ANVIL_REST_SIZE,
  OATHHOLD_SIZE,
  RAIL_YARDS_SIZE,
} from '../../src/content/world/stamps/ironvale';
import { Terrain, TILESET } from '../../src/content/world/tileset';
import { HUB_STONES, WAYSTONES } from '../../src/content/world/waystones';
import { REGION_MORNING, REGION_WEATHER } from '../../src/content/world/weather';
import {
  IRONVALE_DAY_TRACK,
  IRONVALE_NIGHT_TRACK,
  REGION_MUSIC,
} from '../../src/content/audio/music';
import { LIGHTS } from '../../src/content/world/atmosphere';
import { MAP_STRINGS } from '../../src/content/strings/map';
import { blocks } from '../../src/sim/systems/collision';
import { CHUNK_TILES, Solid, decodeChunk, type Chunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';
import { validateRegion } from '../../tools/bake-world/validateRegion';
import { CREATURES, SPAWNERS } from '../support/content';

const files = bakeRegion(IRONVALE, STAMPS);
const chunks = new Map<string, Chunk>();
for (const [name, v] of files) {
  const m = /^ironvale\/chunk-(\d+)-(\d+)\.bin$/.exec(name);
  if (m) chunks.set(`${m[1]},${m[2]}`, decodeChunk(v as Uint8Array));
}
const W = IRONVALE.chunks.w * CHUNK_TILES;
const H = IRONVALE.chunks.h * CHUNK_TILES;
const SURFACE = (IRONVALE.surfaceRows ?? 0) * CHUNK_TILES;
const chunkAt = (x: number, y: number): Chunk => {
  const c = chunks.get(`${Math.floor(x / CHUNK_TILES)},${Math.floor(y / CHUNK_TILES)}`);
  if (!c) throw new Error(`no chunk at ${x}, ${y}`);
  return c;
};
const idx = (x: number, y: number): number => (y % CHUNK_TILES) * CHUNK_TILES + (x % CHUNK_TILES);
const solid = (x: number, y: number): number => chunkAt(x, y).collision[idx(x, y)] as number;
const ground = (x: number, y: number): number => chunkAt(x, y).ground[idx(x, y)] as number;
const objectAt = (x: number, y: number): string | undefined =>
  TILESET[(chunkAt(x, y).object[idx(x, y)] as number) - 1];
const open = (x: number, y: number): boolean =>
  x >= 0 && y >= 0 && x < W && y < H && !blocks(solid(x, y));
const objects = [...chunks.values()].flatMap((c) =>
  c.objects.map((o) => ({
    kind: o.kind,
    x: c.cx * CHUNK_TILES + o.x,
    y: c.cy * CHUNK_TILES + o.y,
  })),
);

/** Every tile an avatar can walk to from a start tile, four ways, as a set of `y * W + x`. */
function reach(from: TilePoint): Set<number> {
  const seen = new Set<number>();
  const q: number[] = [];
  const push = (x: number, y: number): void => {
    if (!open(x, y) || seen.has(y * W + x)) return;
    seen.add(y * W + x);
    q.push(y * W + x);
  };
  push(from.x, from.y);
  for (let h = 0; h < q.length; h++) {
    const i = q[h] as number;
    const x = i % W;
    const y = (i - x) / W;
    push(x + 1, y);
    push(x - 1, y);
    push(x, y + 1);
    push(x, y - 1);
  }
  return seen;
}
const from = reach(IRONVALE_ARRIVALS.wyrmstair_top);
const on = (p: TilePoint): boolean => from.has(p.y * W + p.x);
const beside = (p: TilePoint): boolean =>
  [
    [0, 0],
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ].some(([dx, dy]) => on({ x: p.x + (dx as number), y: p.y + (dy as number) }));

/** The tiles of a rail corridor. */
function corridorTiles(c: (typeof IRONVALE_RAIL_CORRIDORS)[number]): TilePoint[] {
  const out: TilePoint[] = [];
  const r = Math.floor(c.width / 2);
  for (let s = 1; s < c.points.length; s++) {
    const a = c.points[s - 1] as TilePoint;
    const b = c.points[s] as TilePoint;
    for (let y = Math.min(a.y, b.y) - r; y <= Math.max(a.y, b.y) + r; y++)
      for (let x = Math.min(a.x, b.x) - r; x <= Math.max(a.x, b.x) + r; x++) out.push({ x, y });
  }
  return out;
}

describe('the Ironvale spec (POW-M8-07 part A)', () => {
  it('is 12 x 12 chunks of land over at least as many rows of rock, with no wake points', () => {
    expect(IRONVALE.chunks.w).toBe(12);
    expect(IRONVALE.surfaceRows).toBe(12);
    expect(IRONVALE.chunks.h - 12).toBeGreaterThanOrEqual(12);
    expect(IRONVALE.wakePoints).toEqual([]);
    expect(HUB_STONES.ironvale).toBe('stamp_square');
  });

  it('bakes the same bytes twice, one file per chunk, and passes the region checks', () => {
    const again = bakeRegion(IRONVALE, STAMPS);
    expect([...again.keys()]).toEqual([...files.keys()]);
    for (const [n, v] of files) expect(again.get(n), n).toEqual(v);
    expect(chunks.size).toBe(IRONVALE.chunks.w * IRONVALE.chunks.h);
    expect(validateRegion(IRONVALE, files)).toEqual([]);
  });

  it('stands six named Waystones where the stamps put them', () => {
    expect(WAYSTONES.ironvale?.map((w) => w.id)).toEqual(Object.keys(IRONVALE_STONES));
    expect(WAYSTONES.ironvale).toHaveLength(6);
    for (const w of WAYSTONES.ironvale ?? []) {
      expect(IRONVALE_STONES[w.id as keyof typeof IRONVALE_STONES], w.id).toEqual({
        x: w.x,
        y: w.y,
      });
      expect(objects.some((o) => o.kind === 'fixture.waystone' && o.x === w.x && o.y === w.y)).toBe(
        true,
      );
      expect((MAP_STRINGS.waystones as Record<string, string>)[w.id], w.id).toBeTruthy();
    }
  });

  it('places only fixtures the game knows: no creature, person, node or spawner yet', () => {
    for (const o of objects) expect(FIXTURES[o.kind], `${o.kind} at ${o.x}, ${o.y}`).toBeDefined();
    expect(IRONVALE.zones).toEqual([]);
  });
});

describe('the land and the ways through it', () => {
  it('walks from the Wyrmstair to every settlement, Waystone, gate and arrival', () => {
    for (const [id, p] of Object.entries(IRONVALE_STONES)) expect(beside(p), id).toBe(true);
    for (const [id, p] of Object.entries(ANVIL_REST_GATES)) expect(on(p), id).toBe(true);
    for (const [id, p] of Object.entries(IRONVALE_ARRIVALS)) expect(on(p), id).toBe(true);
    for (const [id, p] of Object.entries(IRONVALE.roads.nodes)) expect(on(p), id).toBe(true);
  });

  it('has fishing spots at the water in Cinderwell, and both ice chimney rests on foot', () => {
    expect(IRONVALE_FISHING_SPOTS.length).toBeGreaterThanOrEqual(3);
    for (const p of IRONVALE_FISHING_SPOTS) {
      expect(on(p), `${p.x},${p.y}`).toBe(true);
      let water = false;
      for (let dy = -2; dy <= 2; dy++)
        for (let dx = -2; dx <= 2; dx++) water ||= ground(p.x + dx, p.y + dy) === Terrain.Spring;
      expect(water, `${p.x},${p.y}`).toBe(true);
    }
    expect(IRONVALE_ICE_REST).toHaveLength(2);
    for (const p of IRONVALE_ICE_REST) expect(on(p), `${p.x},${p.y}`).toBe(true);
  });

  it('makes hot spring water stop a walker, like any water', () => {
    let n = 0;
    for (let y = 0; y < SURFACE; y++)
      for (let x = 0; x < W; x++)
        if (ground(x, y) === Terrain.Spring) {
          n++;
          expect(solid(x, y)).toBe(Solid.Water);
        }
    expect(n).toBeGreaterThan(100);
  });

  it('is walled all round: nobody walks to an edge, into the rock rows or onto the peaks', () => {
    const cutting = { x0: AT.ironDoor.x, x1: AT.ironDoor.x + 14, y0: AT.ironDoor.y };
    for (const i of from) {
      const x = i % W;
      const y = (i - x) / W;
      expect(x > 0 && y > 0 && x < W - 1 && y < SURFACE - 1, `${x},${y}`).toBe(true);
      if (chunkAt(x, y).elevation[idx(x, y)] !== 5) continue;
      // Only the stamps cut into the rock stand at the peaks' height.
      const inCutting = x >= cutting.x0 && x < cutting.x1 && y >= cutting.y0 && y < cutting.y0 + 10;
      const inChimney = x >= AT.iceChimney.x && x < AT.iceChimney.x + 8 && y < AT.iceChimney.y + 26;
      expect(inCutting || inChimney, `${x},${y}`).toBe(true);
    }
  });

  it('keeps the closed ends closed, and the landing yard past the Highgate out of reach', () => {
    for (const [id, p] of Object.entries(IRONVALE_CLOSED)) {
      expect(open(p.x, p.y), id).toBe(false);
      expect(objectAt(p.x, p.y), id).toMatch(/sealed_gate|iron_door/);
      // Each is seen up close: its doorstep can be walked to.
      const step = id === 'wyrmstair' ? { x: p.x, y: p.y - 1 } : { x: p.x, y: p.y + 1 };
      expect(on(step), id).toBe(true);
    }
    const yard = AT.frostspineYard;
    for (let y = yard.y; y < yard.y + 9; y++)
      for (let x = yard.x; x < yard.x + 16; x++) expect(on({ x, y })).toBe(false);
  });

  it('shows the three above-tier sights as sprites nobody can reach', () => {
    const at = (tile: string): TilePoint[] => {
      const out: TilePoint[] = [];
      for (let y = 0; y < SURFACE; y++)
        for (let x = 0; x < W; x++) if (objectAt(x, y) === tile) out.push({ x, y });
      return out;
    };
    const peaks = at('tile.far_peaks');
    expect(peaks).toHaveLength(1);
    expect(at('tile.far_monastery')).toHaveLength(1);
    // Behind Oathhold's north wall, on the screen of someone on its walk (six tiles up).
    expect(on(IRONVALE_PEAKS_VIEW)).toBe(true);
    expect(Math.abs(IRONVALE_PEAKS_VIEW.x - (peaks[0] as TilePoint).x)).toBeLessThanOrEqual(1);
    expect(IRONVALE_PEAKS_VIEW.y - (peaks[0] as TilePoint).y).toBeLessThanOrEqual(4);
    const p = peaks[0] as TilePoint;
    expect(p.x).toBeGreaterThan(AT.oathhold.x);
    expect(p.x).toBeLessThan(AT.oathhold.x + OATHHOLD_SIZE.w);
    expect(LIGHTS.tiles['tile.far_monastery']).toBeDefined();
    const beast = at('tile.blizzard_beast');
    expect(beast).toHaveLength(1);
    const b = beast[0] as TilePoint;
    expect(beside(b)).toBe(false);
    expect(on({ x: b.x, y: b.y + 2 }) || on({ x: b.x, y: b.y + 3 })).toBe(true);
    expect(at('tile.iron_door_l')).toHaveLength(1);
  });

  it('holds Anvil Rest and the rail yards as walls and gates only, for part B', () => {
    for (const [o, w, h] of [
      [AT.anvilRest, ANVIL_REST_SIZE, ANVIL_REST_SIZE],
      [AT.railYards, RAIL_YARDS_SIZE.w, RAIL_YARDS_SIZE.h],
    ] as const)
      for (let y = 2; y < h - 2; y++)
        for (let x = 1; x < w - 1; x++) expect(objectAt(o.x + x, o.y + y)).toBeUndefined();
    const inTown = objects.filter(
      (o) => o.x >= 128 && o.x < 320 && o.y >= 128 && o.y < 224 && !(o.x >= 224 && o.y < 160),
    );
    expect(inTown.map((o) => o.kind)).toEqual(['fixture.waystone']);
  });
});

describe('the rail corridors, for part D', () => {
  it('are open ground end to end', () => {
    for (const c of IRONVALE_RAIL_CORRIDORS)
      for (const t of corridorTiles(c)) {
        const o = objectAt(t.x, t.y);
        expect(open(t.x, t.y), `${c.id} at ${t.x}, ${t.y} (${o ?? 'ground'})`).toBe(true);
      }
  });

  it('link the yards, the mine heads, the Quarry Cut, the iron door and Cinderwell', () => {
    const ends = IRONVALE_RAIL_CORRIDORS.map((c) => c.points[c.points.length - 1] as TilePoint);
    const near = (o: TilePoint, w: number, h: number): boolean =>
      ends.some(
        (e) => e.x >= o.x - 3 && e.x <= o.x + w + 2 && e.y >= o.y - 3 && e.y <= o.y + h + 2,
      );
    expect(near(AT.quarryCut, 28, 22)).toBe(true);
    expect(near(AT.ironDoor, 14, 10)).toBe(true);
    expect(near(AT.cinderwell, 36, 32)).toBe(true);
  });
});

describe('the spawn-free rule (regions/04 section 3)', () => {
  // A hostile creature's spawner, on open ground four tiles off the yards' line and well over the
  // rule's distance from any road, stamp or Waystone.
  const spot = { x: 212, y: 247 };
  const hostile = Object.keys(SPAWNERS).find((k) => {
    const s = SPAWNERS[k];
    return s && !s.when && CREATURES[s.creature]?.temperament === 'hostile';
  }) as string;
  const withSpawner = (p: TilePoint): RegionSpec => ({
    ...IRONVALE,
    placements: [...IRONVALE.placements, { kind: hostile, x: p.x, y: p.y }],
  });

  it('has no spawner anywhere yet, so none is near a road, rail, Waystone or settlement', () => {
    expect(objects.filter((o) => o.kind.startsWith('spawner.'))).toEqual([]);
  });

  it('fails the bake for a hostile spawner within 12 tiles of a rail corridor', () => {
    expect(SPAWNS.clearTiles).toBe(12);
    expect(open(spot.x, spot.y)).toBe(true);
    expect(() => bakeRegion(withSpawner(spot), STAMPS)).toThrow(/within 12 tiles/);
    // The corridor is what refuses it: with no corridors the same spawner bakes.
    const noRails = { ...withSpawner(spot), railCorridors: [] };
    expect(() => bakeRegion(noRails, STAMPS)).not.toThrow();
  });

  it('fails the bake for one within 12 tiles of a road, a Waystone or a settlement', () => {
    const road = IRONVALE.roads.nodes['st2'] as TilePoint;
    const hold = { x: AT.oathhold.x + 20, y: AT.oathhold.y + OATHHOLD_SIZE.h + 5 };
    const stone = { x: IRONVALE_STONES.highgate_shelter.x, y: 53 };
    for (const p of [{ x: road.x + 8, y: road.y }, hold, stone])
      expect(() => bakeRegion(withSpawner(p), STAMPS), `${p.x},${p.y}`).toThrow(/within 12 tiles/);
  });
});

describe('the weather and the music', () => {
  it('is clear most often, then fog, rain, storm and a little snow, with no morning kind', () => {
    const t = REGION_WEATHER['ironvale'];
    expect(
      Object.entries(t ?? {})
        .sort((a, b) => b[1] - a[1])
        .map(([k]) => k),
    ).toEqual(['clear', 'fog', 'rain', 'storm', 'snow']);
    expect(REGION_MORNING['ironvale']).toBeUndefined();
  });

  it('has a day and a night track, with every channel of a pattern the same length', () => {
    expect(REGION_MUSIC['ironvale']).toEqual({
      day: IRONVALE_DAY_TRACK.id,
      night: IRONVALE_NIGHT_TRACK.id,
    });
    for (const t of [IRONVALE_DAY_TRACK, IRONVALE_NIGHT_TRACK])
      for (const [id, p] of Object.entries(t.patterns))
        expect(
          p.reduce((n, s) => n + Number(s.split(':')[1] ?? 1), 0),
          `${t.id} ${id}`,
        ).toBe(t.rowsPerPattern);
  });
});

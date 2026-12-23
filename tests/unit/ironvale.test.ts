import { describe, expect, it } from 'vitest';
import { MOVEMENT } from '../../src/content/balance/movement';
import { CORE_TILES } from '../../src/content/sprites/core/tiles';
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
  IRONVALE_YARD_STATIONS,
  IRONVALE_YARD_TRACKWAYS,
} from '../../src/content/world/regions/ironvale/spec';
import type { RegionSpec, TilePoint } from '../../src/content/world/regions/types';
import { IRONVALE_RAILS } from '../../src/content/world/rails/ironvale';
import { bufferTiles, layRails } from '../../src/content/world/rails/network';
import { STAMPS } from '../../src/content/world/stamps';
import {
  ANVIL_REST_GATE,
  ANVIL_REST_PARTS,
  ANVIL_REST_STONE,
  FORGE_CHIMNEY,
  MILL_WHEEL,
  RAIL_YARDS_PARTS,
  SWITCH_TOWER,
} from '../../src/content/world/stamps/anvilRest';
import { OATHHOLD_SIZE } from '../../src/content/world/stamps/ironvale';
import { Terrain, TILESET } from '../../src/content/world/tileset';
import { HUB_STONES, WAYSTONES } from '../../src/content/world/waystones';
import { REGION_MORNING, REGION_WEATHER } from '../../src/content/world/weather';
import {
  IRONVALE_DAY_TRACK,
  IRONVALE_NIGHT_TRACK,
  REGION_MUSIC,
} from '../../src/content/audio/music';
import { LIGHTS } from '../../src/content/world/atmosphere';
import { NODES } from '../../src/content/items/recipes';
import { roomAt } from '../../src/content/world/rooms';
import { MAP_STRINGS } from '../../src/content/strings/map';
import { blocks } from '../../src/sim/systems/collision';
import { CHUNK_TILES, Solid, decodeChunk, type Chunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';
import { validateRegion } from '../../tools/bake-world/validateRegion';
import { CREATURES, NPCS, SPAWNERS } from '../support/content';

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

  it('places only fixtures, nodes and spawners the game knows; ore only in the shafts', () => {
    // The inn's cook pot is the one prop with no fixture entry, as in every inn.
    for (const o of objects)
      if (o.kind.startsWith('node.')) {
        expect(NODES[o.kind], o.kind).toBeDefined();
        // Ore stands in the shafts alone (part C). Above ground there is fishing (POW-M8-08 part A)
        // and the larch groves (POW-M8-10).
        if (!o.kind.startsWith('node.fishing') && o.kind !== 'node.larch_tree')
          expect(roomAt(o.x, o.y, 'ironvale')?.mine, `${o.kind} at ${o.x}, ${o.y}`).toBeDefined();
      } else if (o.kind.startsWith('spawner.'))
        expect(SPAWNERS[o.kind], `${o.kind} at ${o.x}, ${o.y}`).toBeDefined();
      // Lore slots are markers, checked in ironvalePlaces.test.ts (POW-M8-08 part C2).
      else if (o.kind.startsWith('marker.')) continue;
      // The people of part C1 stand in the spec too.
      else if (o.kind.startsWith('npc.'))
        expect(NPCS[o.kind], `${o.kind} at ${o.x}, ${o.y}`).toBeDefined();
      else if (o.kind !== 'prop.camp_pot')
        expect(FIXTURES[o.kind], `${o.kind} at ${o.x}, ${o.y}`).toBeDefined();
    // The creatures' zones (POW-M8-08 part A).
    expect(IRONVALE.zones.length).toBeGreaterThan(0);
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
});

describe('Anvil Rest and the rail yards (POW-M8-07 part B)', () => {
  const T = AT.anvilRest;
  const Y = AT.railYards;
  type Part = (typeof ANVIL_REST_PARTS)[number];
  const part = (id: string): Part =>
    [...ANVIL_REST_PARTS, ...RAIL_YARDS_PARTS].find((p) => p.id === id) as Part;
  /** The fixtures inside a town part, with a margin for the street before its door. */
  const inside = (id: string, south = 0): string[] => {
    const r = part(id).rect;
    return objects
      .filter(
        (o) =>
          o.x >= T.x + r.x &&
          o.x < T.x + r.x + r.w &&
          o.y >= T.y + r.y &&
          o.y < T.y + r.y + r.h + south,
      )
      .map((o) => o.kind)
      .sort();
  };

  it('has every district of the region doc, in the spec and by the hub rules', () => {
    const n = (kind: string): number => ANVIL_REST_PARTS.filter((p) => p.kind === kind).length;
    expect(n('square')).toBe(1);
    expect(n('gate')).toBe(4);
    expect(ANVIL_REST_PARTS.filter((p) => /^home_\d+$/.test(p.id))).toHaveLength(10);
    expect(ANVIL_REST_PARTS.filter((p) => /^house_plot_\d$/.test(p.id))).toHaveLength(2);
    for (const id of [
      'great_forge',
      'carpentry',
      'tailor',
      'apothecary',
      'rune_house',
      'brass_union_works',
      'brass_union_hall',
      'inn',
      'marta_counter',
      'assay_office',
      'mayors_house',
      'cart_depot',
      'switch_tower',
    ])
      expect(part(id), id).toBeDefined();
    expect(IRONVALE.districts).toHaveLength(ANVIL_REST_PARTS.length + RAIL_YARDS_PARTS.length);
  });

  it('keeps Stamp Square civic, and fails the bake for a station, bed or counter in it', () => {
    expect(inside('stamp_square')).toEqual([
      'fixture.fountain',
      'fixture.party_board',
      'fixture.post_stand',
      'fixture.waystone',
      // Greta keeps the square by day (POW-M8-08 part C1): a person, not a station.
      'npc.greta',
    ]);
    for (const kind of ['fixture.anvil', 'fixture.bed', 'npc.shopkeeper', 'prop.camp_pot']) {
      const bad = {
        ...IRONVALE,
        placements: [...IRONVALE.placements, { kind, x: T.x + 45, y: T.y + 55 }],
      };
      const errors = validateRegion(bad, bakeRegion(bad, STAMPS));
      expect(errors.join('\n'), kind).toMatch(/sits in the square 'stamp_square'/);
    }
  });

  it('stands each station on the street before its own workshop', () => {
    for (const [id, kinds] of [
      ['great_forge', ['fixture.anvil']],
      ['carpentry', ['fixture.workbench']],
      ['tailor', ['fixture.loom']],
      ['apothecary', ['fixture.alchemy_table']],
      ['rune_house', ['fixture.rune_stone', 'fixture.tablet']],
      ['brass_union_works', ['fixture.tinker_bench', 'fixture.tinker_bench']],
    ] as const)
      expect(inside(id, 1), id).toEqual(kinds);
  });

  it('has the inn yard with a bed, a chest, a cook pot and a mirror, fenced with a way in', () => {
    expect(inside('inn_yard')).toEqual(
      expect.arrayContaining(['fixture.bed', 'fixture.mirror', 'fixture.storage', 'prop.camp_pot']),
    );
    expect(inside('assay_court')).toEqual([
      'fixture.assay_stall',
      'fixture.assay_stall',
      'fixture.market_terminal',
    ]);
  });

  it('is walked from any gate: every fixture, door, station site and track end', () => {
    const inTown = objects.filter(
      (o) => o.x >= T.x && o.x < Y.x + 96 && o.y >= T.y && o.y < T.y + 96 && o.y >= 128,
    );
    for (const o of inTown) expect(beside(o), `${o.kind} at ${o.x - T.x}, ${o.y - T.y}`).toBe(true);
    // Every building has a door on its front row, and the tile before it can be stood on.
    for (const [o, parts] of [
      [T, ANVIL_REST_PARTS],
      [Y, RAIL_YARDS_PARTS],
    ] as const)
      for (const p of parts) {
        const { x, y, w, h } = p.rect;
        if (['street', 'gate', 'square'].includes(p.kind)) continue;
        if (/yard|court|platform/.test(p.id)) continue;
        const doors: TilePoint[] = [];
        for (let i = 0; i < w; i++)
          if (/_door$/.test(objectAt(o.x + x + i, o.y + y + h - 1) ?? ''))
            doors.push({ x: o.x + x + i, y: o.y + y + h });
        expect(doors, p.id).toHaveLength(1);
        expect(on(doors[0] as TilePoint), `${p.id} door`).toBe(true);
      }
    expect(IRONVALE_YARD_STATIONS).toHaveLength(2);
    for (const s of IRONVALE_YARD_STATIONS) expect(on(s), s.id).toBe(true);
  });

  it('keeps the yard ground for the track clear, joined to both lines outside', () => {
    for (const r of IRONVALE_YARD_TRACKWAYS)
      for (let y = r.y; y < r.y + r.h; y++)
        for (let x = r.x; x < r.x + r.w; x++) expect(on({ x, y }), `${x},${y}`).toBe(true);
    for (const id of ['yards_to_mines', 'cinderwell_line']) {
      const start = IRONVALE_RAIL_CORRIDORS.find((c) => c.id === id)?.points[0] as TilePoint;
      const near = IRONVALE_YARD_TRACKWAYS.some(
        (r) => start.x >= r.x && start.x < r.x + r.w && start.y >= r.y - 1 && start.y <= r.y + r.h,
      );
      expect(near, id).toBe(true);
    }
  });

  it('reaches the edge of every district from the square in under 15 seconds of walking', () => {
    // Steps from the Waystone, at the walking pace the avatar has (tiles a second).
    const pace = (MOVEMENT.walkSpeed * 60) / 256 / 16;
    const start = { x: T.x + ANVIL_REST_STONE.x, y: T.y + ANVIL_REST_STONE.y + 1 };
    const dist = new Map<number, number>([[start.y * W + start.x, 0]]);
    const q = [start];
    for (let h = 0; h < q.length; h++) {
      const c = q[h] as TilePoint;
      const d = dist.get(c.y * W + c.x) as number;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const n = { x: c.x + dx, y: c.y + dy };
          if (!open(n.x, n.y) || !open(c.x + dx, c.y) || !open(c.x, c.y + dy)) continue;
          if (dist.has(n.y * W + n.x) || d > 200) continue;
          dist.set(n.y * W + n.x, d + (dx && dy ? Math.SQRT2 : 1));
          q.push(n);
        }
    }
    const slow: string[] = [];
    for (const p of ANVIL_REST_PARTS) {
      if (['gate', 'home'].includes(p.kind)) continue;
      let best = Infinity;
      const { x, y, w, h } = p.rect;
      for (let j = -1; j <= h; j++)
        for (let i = -1; i <= w; i++)
          best = Math.min(best, dist.get((T.y + y + j) * W + T.x + x + i) ?? Infinity);
      if (best / pace >= 15) slow.push(`${p.id} ${(best / pace).toFixed(1)}s`);
    }
    expect(slow).toEqual([]);
  });

  it('names its three landmarks, with smoke, a wheel and glass that show at night or move', () => {
    expect(IRONVALE.landmarks.map((l) => l.id)).toEqual([
      'great_forge_chimney',
      'stamp_mill_wheel',
      'switch_tower',
    ]);
    for (const l of IRONVALE.landmarks)
      expect((MAP_STRINGS.landmarks as Record<string, string>)[l.id], l.id).toBeTruthy();
    expect(objectAt(T.x + FORGE_CHIMNEY.x, T.y + FORGE_CHIMNEY.y - 1)).toBe('tile.forge_smoke');
    expect(objectAt(T.x + MILL_WHEEL.x, T.y + MILL_WHEEL.y)).toBe('tile.mill_wheel');
    expect(objectAt(Y.x + SWITCH_TOWER.x, Y.y + SWITCH_TOWER.y + 2)).toBe('tile.wall_tower_glass');
    for (const id of ['tile.forge_smoke', 'tile.mill_wheel'])
      expect(CORE_TILES.find((t) => t.id === id)?.animated, id).toBe(true);
    for (const id of ['tile.forge_smoke', 'tile.wall_tower_glass'])
      expect(LIGHTS.tiles[id], id).toBeDefined();
    expect(ANVIL_REST_GATE.hi - ANVIL_REST_GATE.lo).toBe(3);
  });
});

describe('the rail corridors, for part D', () => {
  it('are open ground end to end, but for the buffers at the ends of the track', () => {
    const buffers = new Set(bufferTiles(layRails(IRONVALE_RAILS)).map((t) => `${t.x},${t.y}`));
    for (const c of IRONVALE_RAIL_CORRIDORS)
      for (const t of corridorTiles(c)) {
        const o = objectAt(t.x, t.y);
        if (buffers.has(`${t.x},${t.y}`)) continue;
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

  it('has the spawners of part A, every one the bake let through its spawn check', () => {
    // The bake above throws for any hostile spawner near a road, rail, Waystone or settlement.
    const spawners = objects.filter((o) => o.kind.startsWith('spawner.'));
    expect(spawners.length).toBeGreaterThan(0);
    for (const o of spawners) expect(SPAWNERS[o.kind], o.kind).toBeDefined();
  });

  it('fails the bake for a hostile spawner within 12 tiles of a rail corridor', () => {
    expect(SPAWNS.clearTiles).toBe(12);
    expect(open(spot.x, spot.y)).toBe(true);
    expect(() => bakeRegion(withSpawner(spot), STAMPS)).toThrow(/within 12 tiles/);
    // The corridor is what refuses it: with no corridors the same spawner bakes.
    const noRails: RegionSpec = { ...withSpawner(spot), railCorridors: [] };
    delete noRails.rails;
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

describe("Ironvale's larch groves (POW-M8-10)", () => {
  const larch = objects.filter((o) => o.kind === 'node.larch_tree');
  const biomeAt = (x: number, y: number): string =>
    IRONVALE.biomes[Math.floor(y / 8)]?.[Math.floor(x / 8)] ?? '';

  it('stand thirty larch trees, the only source of larch logs, in the Fells and the lower hills', () => {
    expect(larch).toHaveLength(30);
    for (const t of larch) {
      expect(['f', 'l'], `${t.x}, ${t.y}`).toContain(biomeAt(t.x, t.y));
      expect(on(t) || beside(t), `${t.x}, ${t.y} can be walked to`).toBe(true);
    }
  });
});

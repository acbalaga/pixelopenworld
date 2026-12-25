import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DESERT } from '../../src/content/balance/desert';
import { ROLES } from '../../src/content/creatures/roles';
import { INDEX_CREATURES, packsFor } from '../../src/content/regionIndex';
import { DESERT_CREATURES } from '../../src/content/regions/glass_desert/creatures';
import { DESERT_ROAMERS, MANYFOLD_REST } from '../../src/content/regions/glass_desert/roamers';
import { TAMEABLES } from '../../src/content/taming';
import { campGate, CAMPS } from '../../src/content/world/camps';
import { DROVE_ROAD, SALT_ROAD } from '../../src/content/world/crossings';
import { GLASS_DESERT } from '../../src/content/world/regions/glass_desert/spec';
import { ROSTERS } from '../../src/content/world/rosters';
import { inShadow, shadowAt, TILE_HEIGHT } from '../../src/content/world/shade';
import { STAMPS } from '../../src/content/world/stamps';
import { tilesetId } from '../../src/content/world/tileset';
import { mirageAlpha, shadeRuns } from '../../src/render/desertView';
import { validateSave } from '../../src/save/integrity';
import { MIGRATIONS, migrate } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { deserializeState } from '../../src/sim/state';
import { routeAt } from '../../src/sim/systems/roamers';
import { CHUNK_TILES, decodeChunk } from '../../src/sim/world/chunk';
import { TileWorld } from '../../src/sim/world/world';
import { bakeRegion } from '../../tools/bake-world/bake';
import { CREATURES, SPAWNERS } from '../support/content';

/** The Glass Desert's roster, its baked map, its shade and its save (POW-M9-06, regions/07). */
const ALL = Object.keys(DESERT_CREATURES);

describe('the roster', () => {
  it('is eighteen, each with a role and the region, and six of them can be tamed', () => {
    expect(ALL).toHaveLength(18);
    for (const id of ALL) {
      expect(CREATURES[id], id).toBeDefined();
      expect(ROLES[id], id).toBeDefined();
      expect(INDEX_CREATURES.find((r) => r.id === id)?.region, id).toBe('glass_desert');
    }
    expect(ROLES['creature.manyfold']).toBe('miniboss');
    expect(packsFor('glass_desert')).toContain('glass_desert');
    expect(ALL.filter((id) => TAMEABLES[id])).toHaveLength(6);
  });

  it('gives every zone a roster, and places each creature that has no dungeon or route of its own', () => {
    const placed = new Set<string>();
    for (const r of Object.values(ROSTERS).filter((x) => x.id.startsWith('roster.gd_')))
      for (const c of [...r.creatures, ...(r.night ?? [])]) {
        expect(CREATURES[c], c).toBeDefined();
        placed.add(c);
      }
    expect(placed.size).toBeGreaterThan(12);
    expect(placed.has('creature.manyfold')).toBe(false);
    for (const z of GLASS_DESERT.zones) expect(ROSTERS[z.roster], z.roster).toBeDefined();
  });
});

describe('the baked map', () => {
  const world = new TileWorld();
  const objects: { kind: string; x: number; y: number }[] = [];
  for (const [name, v] of bakeRegion(GLASS_DESERT, STAMPS)) {
    if (!/^glass_desert\/chunk-\d+-\d+\.bin$/.test(name)) continue;
    const c = decodeChunk(v as Uint8Array);
    world.set(c);
    for (const o of c.objects)
      objects.push({ kind: o.kind, x: c.cx * CHUNK_TILES + o.x, y: c.cy * CHUNK_TILES + o.y });
  }
  const W = GLASS_DESERT.chunks.w * CHUNK_TILES;
  const LAND = GLASS_DESERT.surfaceRows! * CHUNK_TILES;
  /** Every tile a plain walk reaches from a tile: no ford, no glide, no climb and no door. */
  const reach = (from: { x: number; y: number }): Set<number> => {
    const seen = new Set<number>([from.y * W + from.x]);
    const q = [...seen];
    while (q.length > 0) {
      const i = q.pop() as number;
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const) {
        const [a, b] = [(i % W) + dx, Math.floor(i / W) + dy];
        const j = b * W + a;
        if (a < 0 || b < 0 || a >= W || b >= LAND || seen.has(j) || world.solidAt(a, b) !== 0)
          continue;
        seen.add(j);
        q.push(j);
      }
    }
    return seen;
  };
  const near = (s: Set<number>, p: { x: number; y: number }): boolean =>
    [-1, 0, 1, 2].some((dy) => [-1, 0, 1].some((dx) => s.has((p.y + dy) * W + p.x + dx)));

  it('is all one walk: from the road out of Sunken Mire to the road up to Frostspine, and all between', () => {
    const all = reach(DROVE_ROAD.glass_desert.land);
    expect(near(all, SALT_ROAD.glass_desert.land)).toBe(true);
    for (const w of GLASS_DESERT.waystones.filter((x) => x.y < LAND))
      expect(near(all, w), w.id).toBe(true);
    for (const a of (GLASS_DESERT.arrivals ?? []).filter((x) => x.y < LAND))
      expect(near(all, a), a.id).toBe(true);
    for (const c of CAMPS) expect(near(all, campGate(c)), c.id).toBe(true);
    for (const o of objects.filter((x) => /^node\.|gd_hatch/.test(x.kind) && x.y < LAND))
      expect(near(all, o), `${o.kind} at ${o.x},${o.y}`).toBe(true);
  });

  it('stands every creature and every hatch on open ground', () => {
    const them = objects.filter((o) => SPAWNERS[o.kind]);
    expect(them.length).toBeGreaterThan(60);
    for (const o of [...them, ...objects.filter((x) => x.kind.includes('gd_hatch'))])
      expect(world.solidAt(o.x, o.y), `${o.kind} at ${o.x},${o.y}`).toBe(0);
  });

  it("clears Manyfold's way across the glass and back", () => {
    const def = DESERT_ROAMERS['creature.manyfold']!;
    for (let m = 0; m < 48; m += 0.1) {
      const p = routeAt(def, m)!;
      expect(world.solidAt(Math.floor(p.x), Math.floor(p.y)), `at minute ${m}`).toBe(0);
    }
    expect(routeAt(def, 20)).toMatchObject(MANYFOLD_REST);
  });
});

describe('the picture of the desert', () => {
  it('is drawn where it cools: the picture and the rule agree', () => {
    const rock = tilesetId('tile.red_cliff');
    const objectAt = (x: number, y: number): number =>
      (x >= 10 && x < 13 && y >= 12 && y < 14) || (x === 20 && y === 8) ? rock : 0;
    let agree = 0;
    let total = 0;
    for (const m of [7, 14, 19, 25, 31]) {
      const cast = shadowAt(m)!;
      const runs = shadeRuns(objectAt, { x0: 0, y0: 0, x1: 32, y1: 24 }, cast);
      const drawn = new Set<string>();
      for (const [x, y, w] of runs) for (let i = 0; i < w; i++) drawn.add(`${x + i},${y}`);
      expect(drawn.size, `minute ${m}`).toBeGreaterThan(4);
      for (let y = 0; y < 48; y++)
        for (let x = 0; x < 64; x++) {
          if (TILE_HEIGHT.has(objectAt(x >> 1, y >> 1))) continue;
          total++;
          if (inShadow(objectAt, x / 2 + 0.25, y / 2 + 0.25, cast) === drawn.has(`${x},${y}`))
            agree++;
        }
    }
    expect(agree / total).toBeGreaterThan(0.97);
  });

  it('has a mirage gone before anybody reaches it', () => {
    expect(mirageAlpha(DESERT.mirage.gone)).toBe(0);
    expect(mirageAlpha(20)).toBe(1);
  });
});

describe('schema 66 to 67', () => {
  const old = (): SavePlain =>
    (
      JSON.parse(
        readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-66.json'), 'utf8'),
      ) as { plain: SavePlain }
    ).plain;

  it('has an empty water skin, keeps how cold the avatar was, and stays valid', () => {
    const before = old();
    expect(before.schema).toBe(66);
    const up = migrate(before);
    expect(up.schema).toBe(CURRENT_SCHEMA);
    expect(deserializeState(up.sim).frost).toMatchObject({ cold: 410, skin: 0 });
    expect(validateSave(up).reasons).toEqual([]);
  });

  it('changes nothing but the start recipes', () => {
    const before = old();
    const raw = JSON.parse(before.sim) as {
      entities: { comps: { inventory: ({ recipes: string[] } | null)[] } };
    };
    const s = deserializeState(migrate(before, MIGRATIONS, 67).sim);
    for (const [i, inv] of s.entities.comps.inventory.entries())
      if (inv) {
        const was = raw.entities.comps.inventory[i]!.recipes;
        for (const id of was) expect(inv.recipes).toContain(id);
        inv.recipes = was;
      }
    expect(s).toEqual(deserializeState(before.sim));
  });
});

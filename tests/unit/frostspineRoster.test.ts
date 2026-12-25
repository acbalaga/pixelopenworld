import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FROST } from '../../src/content/balance/frost';
import { ROLES } from '../../src/content/creatures/roles';
import { INDEX_CREATURES as REGION_INDEX, packsFor } from '../../src/content/regionIndex';
import { FROST_CREATURES } from '../../src/content/regions/frostspine/creatures';
import {
  FROST_BURROW,
  FROST_ROAMERS,
  RIMEBACK_PASTURE,
} from '../../src/content/regions/frostspine/roamers';
import { CROSSINGS } from '../../src/content/world/crossings';
import { FROSTSPINE, HIGHHEARTH_GATES } from '../../src/content/world/regions/frostspine/spec';
import { ROSTERS } from '../../src/content/world/rosters';
import { SLED_RUNS, onChute, runRocks } from '../../src/content/world/sledRuns';
import { STAMPS } from '../../src/content/world/stamps';
import { Terrain } from '../../src/content/world/tileset';
import { validateSave } from '../../src/save/integrity';
import { MIGRATIONS, migrate } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { deserializeState } from '../../src/sim/state';
import { routeAt } from '../../src/sim/systems/roamers';
import { CHUNK_TILES, decodeChunk } from '../../src/sim/world/chunk';
import { TileWorld } from '../../src/sim/world/world';
import { bakeRegion } from '../../tools/bake-world/bake';
import { CREATURES, SPAWNERS } from '../support/content';

/** Frostspine's roster, its baked map and Underwhite (POW-M9-04, regions/06 section 3), and its save. */
const ALL = Object.keys(FROST_CREATURES);
/** These two live only in its dungeons, which are POW-M9-05's. */
const DUNGEON_ONLY = ['creature.cold_candle', 'creature.drop_icicle'];
/** These stand at a spawner of their own. */
const PLACED = ['creature.underwhite', 'creature.pasture_rimeback'];

describe('the roster', () => {
  it('is eighteen of its own and the Rimeback up from the south, each with a role and the region', () => {
    expect(ALL).toHaveLength(19);
    for (const id of ALL) {
      expect(CREATURES[id], id).toBeDefined();
      expect(ROLES[id], id).toBeDefined();
      expect(REGION_INDEX.find((r) => r.id === id)?.region, id).toBe('frostspine');
    }
    expect(ROLES['creature.underwhite']).toBe('miniboss');
    expect(packsFor('frostspine')).toContain('frostspine');
  });

  it('gives every zone a roster, and places each creature by day or night', () => {
    const placed = new Set<string>();
    for (const r of Object.values(ROSTERS).filter((x) => x.id.startsWith('roster.fs_')))
      for (const c of [...r.creatures, ...(r.night ?? [])]) {
        expect(CREATURES[c], c).toBeDefined();
        placed.add(c);
      }
    for (const id of ALL)
      expect(placed.has(id), id).toBe(![...DUNGEON_ONLY, ...PLACED].includes(id));
    for (const z of FROSTSPINE.zones) expect(ROSTERS[z.roster], z.roster).toBeDefined();
  });
});

describe('the baked map', () => {
  const world = new TileWorld();
  const objects: { kind: string; x: number; y: number }[] = [];
  for (const [name, v] of bakeRegion(FROSTSPINE, STAMPS)) {
    if (!/^frostspine\/chunk-\d+-\d+\.bin$/.test(name)) continue;
    const c = decodeChunk(v as Uint8Array);
    world.set(c);
    for (const o of c.objects)
      objects.push({ kind: o.kind, x: c.cx * CHUNK_TILES + o.x, y: c.cy * CHUNK_TILES + o.y });
  }
  const W = FROSTSPINE.chunks.w * CHUNK_TILES;
  const H = FROSTSPINE.chunks.h * CHUNK_TILES;
  /** Every tile a walk from the south gate reaches, with walls climbed or not, runs taken or not. */
  const reach = (climb: boolean, runs: boolean): Set<number> => {
    const seen = new Set<number>();
    const g = HIGHHEARTH_GATES.south;
    const q = [g.y * W + g.x];
    seen.add(q[0] as number);
    while (q.length > 0) {
      const i = q.pop() as number;
      const x = i % W;
      const y = Math.floor(i / W);
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const) {
        const [a, b] = [x + dx, y + dy];
        if (a < 0 || b < 0 || a >= W || b >= H) continue;
        const j = b * W + a;
        if (seen.has(j) || world.solidAt(a, b) !== 0) continue;
        const t = world.terrainAt(a, b, 0);
        if (!climb && (t === Terrain.Holds || t === Terrain.IceHolds)) continue;
        if (!runs && t === Terrain.SledRun) continue;
        seen.add(j);
        q.push(j);
      }
    }
    return seen;
  };
  const near = (s: Set<number>, p: { x: number; y: number }): boolean =>
    [-1, 0, 1, 2].some((dy) => [-1, 0, 1].some((dx) => s.has((p.y + dy) * W + p.x + dx)));

  it('reaches every Waystone, way in and gathering spot on foot, the heights by climbing', () => {
    const all = reach(true, true);
    for (const p of [...FROSTSPINE.waystones, ...(FROSTSPINE.arrivals ?? [])])
      expect(near(all, p), p.id).toBe(true);
    for (const o of objects.filter((x) => x.kind.startsWith('node.')))
      expect(near(all, o), `${o.kind} at ${o.x},${o.y}`).toBe(true);
    // Without a climb, and with no sled run walked back up, the heights stay out of reach.
    const low = reach(false, false);
    const beacon = FROSTSPINE.waystones.find((w) => w.id === 'frozen_beacon')!;
    expect(near(low, beacon)).toBe(false);
    for (const w of FROSTSPINE.waystones.filter((x) => x.id !== 'frozen_beacon'))
      expect(near(low, w), w.id).toBe(true);
  });

  it('has a ledge at least every few tiles of wall, so a new climber can take any of them', () => {
    let longest = 0;
    for (let x = 0; x < W; x++) {
      let n = 0;
      for (let y = 0; y < H; y++) {
        const t = world.terrainAt(x, y, 0);
        n = t === Terrain.Holds || t === Terrain.IceHolds ? n + 1 : 0;
        longest = Math.max(longest, n);
      }
    }
    expect(longest).toBeGreaterThan(3);
    expect(longest).toBeLessThanOrEqual(FROST.climb.maxStretch);
  });

  it('lays every sled run whole, with its rocks and nothing else in the way', () => {
    for (const r of SLED_RUNS) {
      const rocks = new Set(runRocks(r).map((p) => `${p.x},${p.y}`));
      for (let y = 0; y < r.h; y++)
        for (let x = 0; x < r.w; x++) {
          if (!onChute(r, x, y)) continue;
          expect(world.terrainAt(r.x + x, r.y + y, 0), `${r.id} ${x},${y}`).toBe(Terrain.SledRun);
          expect(world.solidAt(r.x + x, r.y + y) !== 0, `${r.id} ${x},${y}`).toBe(
            rocks.has(`${x},${y}`),
          );
        }
    }
  });

  it('stands every creature on open ground', () => {
    const spawners = objects.filter((o) => SPAWNERS[o.kind]);
    expect(spawners.length).toBeGreaterThan(60);
    for (const o of spawners) expect(world.solidAt(o.x, o.y), `${o.kind} at ${o.x},${o.y}`).toBe(0);
    expect(objects).toContainEqual({ kind: 'spawner.fs_rimeback', ...RIMEBACK_PASTURE });
  });

  it("clears Underwhite's way down the valley and back", () => {
    const def = FROST_ROAMERS['creature.underwhite']!;
    for (let m = 0; m < 48; m += 0.1) {
      const p = routeAt(def, m)!;
      expect(world.solidAt(Math.floor(p.x), Math.floor(p.y)), `at minute ${m}`).toBe(0);
    }
    for (const m of [0, 12, 33, 47.5]) expect(routeAt(def, m)).toMatchObject(FROST_BURROW);
    for (const m of [40, 41]) expect(routeAt(def, m)).not.toMatchObject(FROST_BURROW);
  });

  it('comes in from Ironvale three ways', () => {
    expect(
      CROSSINGS.filter((c) => c.to.region === 'frostspine' && c.region === 'ironvale').map(
        (c) => c.region,
      ),
      'the Highgate and the ice chimney',
    ).toEqual(['ironvale', 'ironvale']);
    expect(objects.some((o) => o.kind === 'fixture.cross_deep_rail_frostspine')).toBe(true);
  });
});

describe('schema 64 to 65', () => {
  const old = (): SavePlain =>
    (
      JSON.parse(
        readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-64.json'), 'utf8'),
      ) as { plain: SavePlain }
    ).plain;

  it('starts warm with no run timed, and keeps the save valid', () => {
    const before = old();
    expect(before.schema).toBe(64);
    const up = migrate(before);
    expect(up.schema).toBe(CURRENT_SCHEMA);
    expect(deserializeState(up.sim).frost).toEqual({
      cold: 0,
      tonicUntil: 0,
      warmerAt: 0,
      runs: {},
      paid: {},
      skin: 0,
    });
    expect(validateSave(up).reasons).toEqual([]);
  });

  it('changes nothing but the start recipes', () => {
    const before = old();
    const raw = JSON.parse(before.sim) as {
      entities: { comps: { inventory: ({ recipes: string[] } | null)[] } };
    };
    const s = deserializeState(migrate(before, MIGRATIONS, 65).sim);
    for (const [i, inv] of s.entities.comps.inventory.entries())
      if (inv) {
        const was = raw.entities.comps.inventory[i]!.recipes;
        for (const id of was) expect(inv.recipes).toContain(id);
        inv.recipes = was;
      }
    expect(s).toEqual(deserializeState(before.sim));
  });
});

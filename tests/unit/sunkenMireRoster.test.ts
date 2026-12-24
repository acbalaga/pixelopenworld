import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROLES } from '../../src/content/creatures/roles';
import { INDEX_CREATURES as REGION_INDEX, packsFor } from '../../src/content/regionIndex';
import { MIRE_CREATURES } from '../../src/content/regions/sunken_mire/creatures';
import { GULPER_WALLOW, MIRE_ROAMERS } from '../../src/content/regions/sunken_mire/roamers';
import { DIVES, diveKind } from '../../src/content/world/dives';
import { ROSTERS } from '../../src/content/world/rosters';
import { SUNKEN_MIRE } from '../../src/content/world/regions/sunken_mire/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { validateSave } from '../../src/save/integrity';
import { MIGRATIONS, migrate } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { deserializeState } from '../../src/sim/state';
import { mirePassable } from '../../src/sim/systems/movement';
import { routeAt } from '../../src/sim/systems/roamers';
import { CHUNK_TILES, decodeChunk } from '../../src/sim/world/chunk';
import { TileWorld } from '../../src/sim/world/world';
import { bakeRegion } from '../../tools/bake-world/bake';
import { CREATURES, SPAWNERS } from '../support/content';

/** Sunken Mire's roster, its baked map and Gulper (POW-M9-02, regions/05 section 3), and its save. */
const ALL = Object.keys(MIRE_CREATURES);
/** These two live only in its dungeons, which are POW-M9-03's. */
const DUNGEON_ONLY = ['creature.vat_slime', 'creature.pale_diver'];

describe('the roster', () => {
  it('is eighteen: fourteen of the land at tier 5, two of the dungeons, the Dry Husk and Gulper', () => {
    expect(ALL).toHaveLength(18);
    for (const id of ALL) {
      expect(CREATURES[id]?.tier, id).toBe(id === 'creature.dry_husk' ? 6 : 5);
      expect(ROLES[id], id).toBeDefined();
      expect(REGION_INDEX.find((r) => r.id === id)?.region, id).toBe('sunken_mire');
    }
    expect(ROLES['creature.gulper']).toBe('miniboss');
    expect(ROLES['creature.dry_husk']).toBe('elite');
    expect(packsFor('sunken_mire')).toContain('sunken_mire');
  });

  it('gives every zone a roster, and places each creature by day or night', () => {
    const placed = new Set<string>();
    for (const r of Object.values(ROSTERS).filter((x) => x.id.startsWith('roster.sm_')))
      for (const c of [...r.creatures, ...(r.night ?? [])]) {
        expect(CREATURES[c], c).toBeDefined();
        placed.add(c);
      }
    for (const id of ALL)
      expect(placed.has(id), id).toBe(![...DUNGEON_ONLY, 'creature.gulper'].includes(id));
    for (const z of SUNKEN_MIRE.zones) expect(ROSTERS[z.roster], z.roster).toBeDefined();
  });
});

describe('the baked map', () => {
  const world = new TileWorld();
  const objects: { kind: string; x: number; y: number }[] = [];
  for (const [name, v] of bakeRegion(SUNKEN_MIRE, STAMPS)) {
    if (!/^sunken_mire\/chunk-\d+-\d+\.bin$/.test(name)) continue;
    const c = decodeChunk(v as Uint8Array);
    world.set(c);
    for (const o of c.objects)
      objects.push({ kind: o.kind, x: c.cx * CHUNK_TILES + o.x, y: c.cy * CHUNK_TILES + o.y });
  }

  it('stands every water creature in its water and every other on dry land or a wade', () => {
    let wet = 0;
    const spawners = objects.filter((o) => SPAWNERS[o.kind]);
    expect(spawners.length).toBeGreaterThan(60);
    for (const o of spawners) {
      const h = CREATURES[SPAWNERS[o.kind]!.creature]?.habitat;
      if (h === 'wade' || h === 'deep') {
        wet++;
        expect(mirePassable(world, h, o.x, o.y), `${o.kind} at ${o.x},${o.y}`).toBe(true);
      } else expect(world.solidAt(o.x, o.y), `${o.kind} at ${o.x},${o.y}`).toBe(0);
    }
    expect(wet).toBeGreaterThan(5);
  });

  it('has both holes of every dive, each with a tile to stand on beside it', () => {
    for (const d of DIVES)
      for (const end of ['a', 'b'] as const) {
        const at = objects.find((o) => o.kind === diveKind(d.id, end));
        expect(at, `${d.id} ${end}`).toMatchObject(d[end]);
        const near = [-1, 0, 1].flatMap((x) => [-1, 0, 1].map((y) => [x, y] as const));
        expect(near.some(([x, y]) => world.solidAt(d[end].x + x, d[end].y + y) === 0)).toBe(true);
      }
  });

  it("clears Gulper's way over the bog", () => {
    const def = MIRE_ROAMERS['creature.gulper']!;
    for (let m = 0; m < 48; m += 0.1) {
      const p = routeAt(def, m)!;
      expect(world.solidAt(Math.floor(p.x), Math.floor(p.y)), `at minute ${m}`).toBe(0);
    }
    for (const m of [0, 12, 33, 47.5]) expect(routeAt(def, m)).toMatchObject(GULPER_WALLOW);
    for (const m of [39, 41]) expect(routeAt(def, m)).not.toMatchObject(GULPER_WALLOW);
  });
});

describe('schema 63 to 64', () => {
  const old = (): SavePlain =>
    (
      JSON.parse(
        readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-63.json'), 'utf8'),
      ) as { plain: SavePlain }
    ).plain;

  it('starts with no pool cleared, and keeps the save valid', () => {
    const before = old();
    expect(before.schema).toBe(63);
    const up = migrate(before);
    expect(up.schema).toBe(CURRENT_SCHEMA);
    expect(deserializeState(up.sim).mire).toEqual({ cleared: [] });
    expect(validateSave(up).reasons).toEqual([]);
  });

  it('changes nothing but the start recipes', () => {
    const before = old();
    const raw = JSON.parse(before.sim) as {
      entities: { comps: { inventory: ({ recipes: string[] } | null)[] } };
    };
    const s = deserializeState(migrate(before, MIGRATIONS, 64).sim);
    for (const [i, inv] of s.entities.comps.inventory.entries())
      if (inv) {
        const was = raw.entities.comps.inventory[i]!.recipes;
        for (const id of was) expect(inv.recipes).toContain(id);
        inv.recipes = was;
      }
    expect(s).toEqual(deserializeState(before.sim));
  });
});

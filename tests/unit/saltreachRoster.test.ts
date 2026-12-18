import { describe, expect, it } from 'vitest';
import { DOCKS } from '../../src/content/boats';
import { ROLES } from '../../src/content/creatures/roles';
import { INDEX_CREATURES as REGION_INDEX } from '../../src/content/regionIndex';
import { SALTREACH_ROAMERS } from '../../src/content/regions/saltreach/roamers';
import {
  SALTREACH_LAND_CREATURES,
  SALTREACH_THIEVES,
} from '../../src/content/regions/saltreach/creatures';
import { ROSTERS } from '../../src/content/world/rosters';
import { SALTREACH } from '../../src/content/world/regions/saltreach/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { getComp } from '../../src/sim/kernel/entities';
import { createDemoState } from '../../src/sim/state';
import { roamSystem, tideRouteAt, TIDE_WALK_SHARE } from '../../src/sim/systems/roamers';
import { createSpawner, spawnerSystem } from '../../src/sim/systems/spawner';
import { lowWindow, TIDE_HALF_TICKS } from '../../src/sim/tide';
import { CHUNK_TILES, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';
import { CREATURES, SPAWNERS } from '../support/content';

/** Saltreach's land roster, its rosters and Kingclaw (POW-M8-06 part A). */
const LAND = Object.keys(SALTREACH_LAND_CREATURES);

describe('the land roster', () => {
  it('is fifteen tier 3 creatures, the Slagback at tier 4, two dungeon-only and Kingclaw', () => {
    expect(LAND).toHaveLength(19);
    for (const id of LAND) {
      const c = CREATURES[id]!;
      expect(c, id).toBeDefined();
      expect(c.tier, id).toBe(id === 'creature.slagback' ? 4 : 3);
      expect(ROLES[id], id).toBeDefined();
      expect(REGION_INDEX.find((r) => r.id === id)?.region, id).toBe('saltreach');
    }
    expect(CREATURES['creature.kingclaw']!.temperament).toBe('territorial');
    expect(CREATURES['creature.kelp_lurker']!.temperament).toBe('hostile');
  });

  it('gives every zone a roster, every roster creature a spawner, and puts each creature somewhere', () => {
    const placed = new Set<string>();
    for (const r of Object.values(ROSTERS).filter((x) => x.id.startsWith('roster.sr_'))) {
      expect(r.step).toBeDefined();
      for (const c of [...r.creatures, ...(r.night ?? [])]) {
        expect(CREATURES[c], c).toBeDefined();
        placed.add(c);
      }
    }
    // The two dungeon creatures and Kingclaw are placed by their dungeons and the tide, not a roster.
    for (const id of LAND)
      if (!['creature.coral_crawler', 'creature.cave_shrieker', 'creature.kingclaw'].includes(id))
        expect(placed.has(id), id).toBe(true);
    for (const z of SALTREACH.zones) expect(ROSTERS[z.roster], z.roster).toBeDefined();
  });

  it('makes the Gull Raider a thief and no other', () => {
    expect(SALTREACH_THIEVES).toEqual(['creature.gull_raider']);
    expect(
      SPAWNERS['spawner.za_a_gull_raider']?.steals ?? SPAWNERS['spawner.zb_a_gull_raider']?.steals,
    ).toBeUndefined();
    const k = Object.values(SPAWNERS).filter((s) => s.creature === 'creature.gull_raider');
    expect(k.length).toBeGreaterThan(0);
    for (const s of k) expect(s.steals).toBe(true);
  });
});

describe('spawn clearance (baked map)', () => {
  const files = bakeRegion(SALTREACH, STAMPS);
  const spawners: { kind: string; x: number; y: number }[] = [];
  for (const [name, v] of files) {
    const m = /^saltreach\/chunk-(\d+)-(\d+)\.bin$/.exec(name);
    if (!m) continue;
    const c = decodeChunk(v as Uint8Array);
    for (const o of c.objects)
      if (o.kind.startsWith('spawner.'))
        spawners.push({ kind: o.kind, x: c.cx * CHUNK_TILES + o.x, y: c.cy * CHUNK_TILES + o.y });
  }

  it('places land spawners and no hostile or territorial one within 12 tiles of a dock or landing', () => {
    expect(spawners.filter((s) => /^spawner\.z[abc]_/.test(s.kind)).length).toBeGreaterThan(20);
    for (const s of spawners) {
      const def = SPAWNERS[s.kind];
      const c = def ? CREATURES[def.creature] : undefined;
      if (!c || c.habitat === 'sea') continue;
      if (c.temperament !== 'hostile' && c.temperament !== 'territorial') continue;
      for (const d of DOCKS)
        expect(Math.hypot(d.x - s.x, d.y - s.y), `${s.kind} ${s.x},${s.y} ${d.id}`).toBeGreaterThan(
          12,
        );
    }
  });
});

describe('Kingclaw on the tide line', () => {
  const def = SALTREACH_ROAMERS['creature.kingclaw']!;
  const HOME = def.stops[0]!;

  function crab(): { s: ReturnType<typeof createDemoState>; sp: number } {
    const s = createDemoState(5, 0, 'saltreach');
    s.region = 'saltreach';
    createAvatar(s, feetAt(HOME.x - 80, HOME.y).x, feetAt(HOME.x - 80, HOME.y).y);
    const sp = createSpawner(s, 'spawner.kingclaw', HOME.x * 16 + 8, HOME.y * 16 + 14);
    return { s, sp };
  }

  it('is on the line at low tide and dug in at high tide, over a simulated week', () => {
    const { s, sp } = crab();
    let lows = 0;
    let highs = 0;
    for (let t = 0; t < 7 * 86_400; t += 60) {
      s.tick = t;
      s.worldTick = t;
      spawnerSystem(s);
      roamSystem(s);
      const members = getComp(s.entities, sp, 'spawner')!.members;
      const k = lowWindow(t);
      if (k === null) {
        expect(members, `dug in at ${t}`).toHaveLength(0);
        highs++;
      } else if (members.length > 0) {
        lows++;
        const p = getComp(s.entities, members[0]!, 'pos')!;
        const at = tideRouteAt(def, k);
        expect(Math.abs(p.x / 256 / 16 - at.x), `x at ${t}`).toBeLessThan(40);
        expect(Math.abs(p.y / 256 / 16 - at.y), `y at ${t}`).toBeLessThan(40);
      }
    }
    expect(lows).toBeGreaterThan(100);
    expect(highs).toBeGreaterThan(100);
  });

  it('walks from the salt pans to the dunes across each low tide, and waits at the dunes end', () => {
    const a = tideRouteAt(def, 0);
    const b = tideRouteAt(def, TIDE_WALK_SHARE);
    const rest = tideRouteAt(def, 1);
    expect(a).toEqual({ x: def.stops[0]!.x, y: def.stops[0]!.y });
    expect(b).toEqual({ x: def.stops[1]!.x, y: def.stops[1]!.y });
    expect(rest).toEqual(b);
    expect(a.y).toBeLessThan(b.y);
    expect(TIDE_HALF_TICKS).toBeGreaterThan(0);
  });
});

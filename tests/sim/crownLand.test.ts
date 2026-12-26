import { describe, expect, it } from 'vitest';
import { CROWN as B, FORGE_FLAG, IRON_DOOR_FLAG } from '../../src/content/balance/crown';
import { ROLES } from '../../src/content/creatures/roles';
import { FISH } from '../../src/content/fishing/fish';
import { INDEX_CREATURES, packsFor } from '../../src/content/regionIndex';
import { CROWN_CREATURES } from '../../src/content/regions/crown/creatures';
import { TAMEABLES } from '../../src/content/taming';
import { LEDGE_ROAD, MULE_ROAD } from '../../src/content/world/crossings';
import {
  DRIFT_STONES,
  UNDERCITY,
  UNDER_SPOTS,
  roundOf,
  spotUnder,
  stoneAt,
  untilLanding,
} from '../../src/content/world/drift';
import { FIXTURES } from '../../src/content/world/fixtures';
import { CROWN } from '../../src/content/world/regions/crown/spec';
import { ROSTERS } from '../../src/content/world/rosters';
import { STAMPS } from '../../src/content/world/stamps';
import { Terrain } from '../../src/content/world/tileset';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { crownWayShut, openIronDoor } from '../../src/sim/crownWays';
import { isPresent } from '../../src/sim/fixturePresent';
import { countItem, give } from '../../src/sim/items';
import { px } from '../../src/sim/kernel/fixed';
import { createDemoState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { callStone, driftOf, held, stoneNow } from '../../src/sim/stones';
import { offer } from '../../src/sim/systems/fixtures';
import { CHUNK_TILES, decodeChunk } from '../../src/sim/world/chunk';
import { TileWorld } from '../../src/sim/world/world';
import { bakeRegion } from '../../tools/bake-world/bake';
import { CREATURES, SPAWNERS } from '../support/content';

/** The Crown's land (POW-M9-08, regions/08): who lives there, the walk, the drift, the storms, the forge. */
const ALL = Object.keys(CROWN_CREATURES);
const world = new TileWorld();
const objects: { kind: string; x: number; y: number }[] = [];
for (const [name, v] of bakeRegion(CROWN, STAMPS)) {
  if (!/^crown\/chunk-\d+-\d+\.bin$/.test(name)) continue;
  const c = decodeChunk(v as Uint8Array);
  world.set(c);
  for (const o of c.objects)
    objects.push({ kind: o.kind, x: c.cx * CHUNK_TILES + o.x, y: c.cy * CHUNK_TILES + o.y });
}
const W = CROWN.chunks.w * CHUNK_TILES;
const LAND = CROWN.surfaceRows! * CHUNK_TILES;

/** Every tile a plain walk reaches, inside these rows: no stone, no climb, no door. */
function reach(from: { x: number; y: number }, y0 = 0, y1 = LAND): Set<number> {
  const seen = new Set<number>([from.y * W + from.x]);
  const q = [...seen];
  while (q.length > 0) {
    const i = q.pop()!;
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const) {
      const [a, b] = [(i % W) + dx, Math.floor(i / W) + dy];
      const j = b * W + a;
      if (a < 0 || b < y0 || a >= W || b >= y1 || seen.has(j) || world.solidAt(a, b) !== 0)
        continue;
      if (world.terrainAt(a, b, 0) === Terrain.Sky) continue;
      seen.add(j);
      q.push(j);
    }
  }
  return seen;
}
const near = (s: Set<number>, p: { x: number; y: number }): boolean =>
  [-1, 0, 1, 2].some((dy) => [-1, 0, 1].some((dx) => s.has((p.y + dy) * W + p.x + dx)));

function at(x: number, y: number): { s: SimState; me: number } {
  const s = createDemoState(11, 0, 'slice');
  s.region = 'crown';
  s.world = world;
  s.weatherOverride = 'clear';
  const f = feetAt(x, y);
  return { s, me: createAvatar(s, f.x, f.y) };
}
const posOf = (s: SimState, me: number) => s.entities.comps.pos[me]!;
const poolsOf = (s: SimState, me: number) => s.entities.comps.pools[me]!;

describe('who lives in the Crown', () => {
  it('is seventeen, each with a role and the region, and six of them can be tamed', () => {
    expect(ALL).toHaveLength(17);
    for (const id of ALL) {
      expect(CREATURES[id], id).toBeDefined();
      expect(CREATURES[id]!.tier, id).toBe(8);
      expect(ROLES[id], id).toBeDefined();
      expect(INDEX_CREATURES.find((r) => r.id === id)?.region, id).toBe('crown');
    }
    expect(ALL.filter((id) => TAMEABLES[id])).toHaveLength(6);
    expect(packsFor('crown')).toContain('crown');
  });

  it('gives every zone a roster, and puts every creature somewhere it can stand', () => {
    for (const z of CROWN.zones) expect(ROSTERS[z.roster], z.roster).toBeDefined();
    const them = objects.filter((o) => SPAWNERS[o.kind]);
    expect(them.length).toBeGreaterThan(60);
    for (const o of them) expect(world.solidAt(o.x, o.y), `${o.kind} at ${o.x},${o.y}`).toBe(0);
  });

  it('has fish of its own and a legend', () => {
    const mine = FISH.filter((f) => f.region === 'crown');
    expect(mine.filter((f) => f.legend)).toHaveLength(1);
    expect(mine.length).toBeGreaterThanOrEqual(8);
  });
});

describe('the walk', () => {
  const all = reach(LEDGE_ROAD.crown.land);

  it('is one plain road from the desert side to the mountain side, and to everything on the land', () => {
    expect(near(all, MULE_ROAD.crown.land)).toBe(true);
    // All but the two that hang in the drift: the palace steps, and the high one.
    const afoot = CROWN.waystones.filter((w) => w.y < LAND && near(all, w)).map((w) => w.id);
    const land = CROWN.waystones.filter((w) => w.y < LAND).map((w) => w.id);
    expect(land).toHaveLength(6);
    expect(land.filter((id) => !afoot.includes(id)).sort()).toEqual(['high_stone', 'palace_steps']);
    const nodes = objects.filter((x) => x.kind.startsWith('node.') && x.y < LAND);
    expect(nodes.length).toBeGreaterThan(300);
    const walked = nodes.filter((o) => near(all, o)).length;
    expect(walked / nodes.length).toBeGreaterThan(0.9);
  });

  it('reaches the forge, the camp and every stair down without a stone', () => {
    for (const kind of ['fixture.cr_forge_cold', 'fixture.crown_forge', 'fixture.cr_camp_bed'])
      expect(
        near(
          all,
          objects.find((o) => o.kind === kind)!,
        ),
        kind,
      ).toBe(true);
    for (const s of UNDER_SPOTS) expect(near(all, s.head), s.id).toBe(true);
  });

  it('goes all round the lower streets, from every place a fall can end', () => {
    const streets = reach(UNDER_SPOTS[0]!.land, UNDERCITY.y, UNDERCITY.y + UNDERCITY.h);
    for (const s of UNDER_SPOTS) {
      expect(near(streets, s.land), s.id).toBe(true);
      expect(near(streets, s.foot), s.id).toBe(true);
      expect(Math.hypot(s.foot.x - s.land.x, s.foot.y - s.land.y), s.id).toBeLessThan(20);
    }
  });
});

describe('the drift', () => {
  it('is fourteen stones, never more than a dozen near one place, each landing beside solid ground', () => {
    expect(DRIFT_STONES).toHaveLength(14);
    for (const s of DRIFT_STONES) {
      const middle = { x: s.a.x, y: s.a.y };
      const by = DRIFT_STONES.filter(
        (o) => Math.abs(o.a.x - middle.x) < 30 && Math.abs(o.a.y - middle.y) < 20,
      );
      expect(by.length).toBeLessThanOrEqual(12);
      for (const l of [s.a, s.b]) {
        let gap = 99;
        for (let y = l.y - 3; y < l.y + s.h + 3; y++)
          for (let x = l.x - 3; x < l.x + s.w + 3; x++)
            if (world.solidAt(x, y) === 0 && world.terrainAt(x, y, 0) !== Terrain.Sky)
              gap = Math.min(
                gap,
                Math.max(l.x - x - 1, x - l.x - s.w, l.y - y - 1, y - l.y - s.h, 0),
              );
        // One stops short of its isle: a leap for feather boots or a Skimmer.
        expect(gap, `${s.id} at ${l.x},${l.y}`).toBeLessThanOrEqual(s.id === 'high' ? 2 : 1);
      }
    }
  });

  it('runs to a timetable: the same place at the same time, waiting at both ends', () => {
    for (const s of DRIFT_STONES) {
      const n = roundOf(s);
      expect(stoneAt(s, 777)).toEqual(stoneAt(s, 777 + n * 5));
      expect(stoneAt(s, untilLanding(s, 0, 'a')).at).toBe('a');
      expect(stoneAt(s, untilLanding(s, 0, 'b')).at).toBe('b');
      let step = 0;
      for (let t = 0; t < n; t++) {
        const [p, q] = [stoneAt(s, t), stoneAt(s, t + 1)];
        step = Math.max(step, Math.hypot(q.x - p.x, q.y - p.y));
      }
      // Never faster than a slow walk.
      expect(step, s.id).toBeLessThan(330);
    }
  });

  it('carries whoever stands on a stone from one side to the other', () => {
    const s0 = DRIFT_STONES[0]!;
    const { s, me } = at(100, 200);
    s.tick = s.worldTick = untilLanding(s0, 0, 'a') + 40;
    posOf(s, me).x = px((s0.a.x + 1.5) * 16);
    posOf(s, me).y = px((s0.a.y + 2) * 16);
    const start = posOf(s, me).x;
    const hp = poolsOf(s, me).hp;
    for (let i = 0; i < roundOf(s0) / 2; i++) stepWorld(s, me, { commands: [] });
    expect(driftOf(s).on).toBe(s0.id);
    expect(posOf(s, me).x - start).toBeGreaterThan(px((s0.b.x - s0.a.x - 1) * 16));
    expect(poolsOf(s, me).hp).toBe(hp);
  });

  it('a fall costs a tenth of Health, ends by a stair, and never kills', () => {
    for (const left of [1, 1000]) {
      const { s, me } = at(100, 200);
      const s0 = DRIFT_STONES[0]!;
      stepWorld(s, me, { commands: [] });
      const p = posOf(s, me);
      // Beside the stone, over nothing.
      p.x = px((s0.a.x + 10) * 16);
      p.y = px((s0.a.y - 6) * 16);
      expect(held(s, p.x, p.y)).toBe(false);
      driftOf(s).edge = { ...p };
      const pools = poolsOf(s, me);
      pools.hp = Math.min(pools.hpMax, left);
      const before = pools.hp;
      const want = spotUnder(Math.floor(p.x / 4096), Math.floor(p.y / 4096)).land;
      for (let i = 0; i < B.drift.fallTicks + 6; i++) stepWorld(s, me, { commands: [] });
      expect(Math.floor(p.x / 4096)).toBe(want.x);
      expect(Math.floor((p.y - 1) / 4096)).toBe(want.y);
      expect(s.entities.comps.fighter[me]!.state).not.toBe('dead');
      expect(pools.hp).toBeGreaterThan(0);
      // Give or take the point that grows back meanwhile.
      const cost = Math.ceil((pools.hpMax * B.drift.fallPct) / 100);
      if (left > 1) expect(Math.abs(before - pools.hp - cost)).toBeLessThanOrEqual(1);
    }
  });

  it('the edge of the land is a wall until it is leaned on', () => {
    // Off the west shore, beside the first stone's landing, with the stone away.
    const s0 = DRIFT_STONES[0]!;
    const { s, me } = at(s0.a.x - 1, s0.a.y - 4);
    s.tick = s.worldTick = untilLanding(s0, 0, 'b') + 5;
    stepWorld(s, me, { commands: [] });
    const p = posOf(s, me);
    while (
      world.terrainAt(Math.floor(p.x / 4096) + 1, Math.floor((p.y - 1) / 4096), 0) !== Terrain.Sky
    )
      p.x += 4096;
    driftOf(s).edge = { ...p };
    for (let i = 0; i < 6; i++)
      stepWorld(s, me, { commands: [{ type: 'move', dir: 2, full: true }] as never });
    expect(held(s, p.x, p.y)).toBe(true);
  });

  it('the caller brings the nearest stone, and then it rests', () => {
    const s0 = DRIFT_STONES[0]!;
    const { s, me } = at(s0.a.x - 2, s0.a.y + 1);
    s.tick = s.worldTick = untilLanding(s0, 0, 'a') + s0.wait + 60;
    stepWorld(s, me, { commands: [] });
    expect(stoneNow(s, s0).at).toBeNull();
    expect(callStone(s, me)).toBe(true);
    let n = 0;
    while (stoneNow(s, s0).at !== 'a' && n++ < 900) stepWorld(s, me, { commands: [] });
    expect(n).toBeLessThan(400);
    expect(callStone(s, me)).toBe(false);
  });
});

describe('storms', () => {
  it('strike near whoever is out in the open, and go for a spire that is near', () => {
    const run = (x: number, y: number): { drawn: number; bare: number } => {
      const { s, me } = at(x, y);
      s.weatherOverride = 'storm';
      const out = { drawn: 0, bare: 0 };
      for (let i = 0; i < 30 * 90; i++) {
        stepWorld(s, me, { commands: [] });
        for (const e of s.events.list)
          if (e.type === 'boltStruck') out[e.drawn ? 'drawn' : 'bare']++;
      }
      return out;
    };
    const rod = objects.find((o) => o.kind === 'npc.roswell')!;
    expect(run(rod.x, rod.y + 1).drawn).toBeGreaterThan(0);
    const open = run(LEDGE_ROAD.crown.land.x, LEDGE_ROAD.crown.land.y);
    expect(open.bare).toBeGreaterThan(0);
    expect(open.drawn).toBe(0);
  });
});

describe('the ways up and the forge', () => {
  it('each harder way asks for one thing, and lets by whoever has it', () => {
    for (const needs of ['climb', 'read', 'rope', 'tunnel', 'soar'] as const) {
      const { s, me } = at(100, 200);
      expect(crownWayShut(s, me, needs), needs).toBe(needs);
      s.entities.comps.skills[me]!.points[B.ways[needs].skill] = B.ways[needs].points;
      expect(crownWayShut(s, me, needs), needs).toBeNull();
    }
  });

  it('the iron door opens once, for a tinker or a strong arm, and stays open', () => {
    for (const n of B.ways.iron) {
      const { s, me } = at(100, 200);
      expect(openIronDoor(s, me)).toBe(false);
      expect(crownWayShut(s, me, 'iron')).toBe('iron');
      s.entities.comps.skills[me]!.points[n.skill] = n.points;
      expect(openIronDoor(s, me)).toBe(true);
      expect(s.entities.comps.journal[me]!.flags).toContain(IRON_DOOR_FLAG);
      expect(crownWayShut(s, me, 'iron')).toBeNull();
    }
  });

  it('the forge takes all it asks for at once or nothing, and never goes out', () => {
    const { s, me } = at(100, 200);
    const o = FIXTURES['fixture.cr_forge_cold']!.offering!;
    const lit = (kind: string): boolean => isPresent(s, me, FIXTURES[kind]!);
    const inv = s.entities.comps.inventory[me]!;
    const [first, ...rest] = o.items;
    give(s, me, first!.item, first!.qty, 'start');
    offer(s, me, o);
    expect(countItem(inv, first!.item)).toBe(first!.qty);
    expect(lit('fixture.crown_forge')).toBe(false);
    for (const i of rest) give(s, me, i.item, i.qty, 'start');
    offer(s, me, o);
    for (const i of o.items) expect(countItem(inv, i.item), i.item).toBe(0);
    expect(s.entities.comps.journal[me]!.flags).toContain(FORGE_FLAG);
    expect(lit('fixture.crown_forge')).toBe(true);
    expect(lit('fixture.cr_forge_cold')).toBe(false);
  });

  it('what the forge asks for can all be found by then', () => {
    const drops = new Set(
      Object.values(CREATURES).flatMap((c) => c.drops.map((d) => d.item as string)),
    );
    for (const i of FIXTURES['fixture.cr_forge_cold']!.offering!.items)
      if (i.item.includes('essence')) expect(drops.has(i.item), i.item).toBe(true);
  });

  it('each piece of the camp comes with its stage of the quest line, and stays', () => {
    const { s, me } = at(100, 200);
    const camp = Object.values(FIXTURES).filter((f) => f.kind.startsWith('fixture.cr_camp_'));
    expect(camp).toHaveLength(8);
    for (const f of camp) expect(isPresent(s, me, f), f.kind).toBe(false);
    for (const id of ['cr_fire_pot', 'cr_fire_bed', 'cr_fire_bench', 'cr_fire_table'])
      s.entities.comps.journal[me]!.requests[`request.${id}`] = { state: 'done' } as never;
    for (const f of camp) expect(isPresent(s, me, f), f.kind).toBe(true);
  });
});

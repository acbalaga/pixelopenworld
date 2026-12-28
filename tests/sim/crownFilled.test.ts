import { describe, expect, it } from 'vitest';
import { UNDERCITY, UNDER_SPOTS, ISLANDS } from '../../src/content/world/drift';
import { CROWN_CITY } from '../../src/content/world/regions/crown/city';
import { CROWN } from '../../src/content/world/regions/crown/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { CITY_KINDS, CITY_PLANS } from '../../src/content/world/stamps/crownCity';
import { STREET_CALM_TILES, STREET_KEEP } from '../../src/content/world/stamps/crownStreets';
import { Terrain } from '../../src/content/world/tileset';
import { UNDERCROFT_STAIRS } from '../../src/content/world/undercroftStairs';
import { WAYSTONES } from '../../src/content/world/waystones';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { createDemoState } from '../../src/sim/state';
import { createSpawner, spawnerSystem } from '../../src/sim/systems/spawner';
import { movementSystem } from '../../src/sim/systems/movement';
import { Dir } from '../../src/sim/kernel/fixed';
import { dayPhase } from '../../src/sim/time';
import { CHUNK_TILES, Solid, decodeChunk } from '../../src/sim/world/chunk';
import { TileWorld } from '../../src/sim/world/world';
import { bakeRegion } from '../../tools/bake-world/bake';
import { CREATURES, SPAWNERS } from '../support/content';

/**
 * The Crown, filled in (POW-M9-27). The owner came up into it from the Undercroft and it felt empty: the
 * streets had no creature in them, the palace's never stood anywhere, and long stretches of its land were
 * bare. These hold what was added, and that none of it shuts anything or anybody in.
 */
const world = new TileWorld();
const objects: { kind: string; x: number; y: number }[] = [];
for (const [name, v] of bakeRegion(CROWN, STAMPS)) {
  if (!/^crown\/chunk-\d+-\d+\.bin$/.test(name)) continue;
  const c = decodeChunk(v as Uint8Array);
  world.set(c);
  for (const o of c.objects)
    objects.push({ kind: o.kind, x: c.cx * CHUNK_TILES + o.x, y: c.cy * CHUNK_TILES + o.y });
}
const LAND = CROWN.surfaceRows! * CHUNK_TILES;
const W = CROWN.chunks.w * CHUNK_TILES;
const stair = UNDERCROFT_STAIRS.find((s) => s.region === 'crown')!;
const spawners = objects.filter((o) => SPAWNERS[o.kind]);
const inStreets = (p: { x: number; y: number }): boolean =>
  p.y >= UNDERCITY.y && p.y < UNDERCITY.y + UNDERCITY.h;
const fights = (kind: string): boolean => {
  const s = SPAWNERS[kind]!;
  const c = CREATURES[s.creature]!;
  const t = s.when === 'night' ? (c.night ?? c.temperament) : c.temperament;
  return t === 'hostile' || t === 'territorial';
};
const far = (a: { x: number; y: number }, b: { x: number; y: number }): number =>
  Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

describe('where the Undercroft comes up', () => {
  it('has something alive within a screen of the stair, by day and by night', () => {
    for (const hours of ['day', 'night'] as const) {
      const s = createDemoState(3, 0, 'slice');
      s.region = 'crown';
      s.world = world;
      while (dayPhase(s.worldTick) !== hours) s.worldTick += 10;
      const f = feetAt(stair.land.x, stair.land.y);
      createAvatar(s, f.x, f.y);
      const near = spawners.filter((o) => far(o, stair.land) <= 24);
      for (const o of near) createSpawner(s, o.kind, o.x * 16 + 8, o.y * 16 + 12);
      for (let i = 0; i < 60; i++) spawnerSystem(s);
      const seen = s.entities.comps.ai
        .flatMap((ai, id) => (ai ? [id] : []))
        .filter((id) => {
          const p = s.entities.comps.pos[id]!;
          // A phone shows about 12 by 26 tiles round whoever is on it.
          return (
            Math.abs(p.x / 4096 - stair.land.x) <= 6 && Math.abs(p.y / 4096 - stair.land.y) <= 13
          );
        });
      expect(seen.length, hours).toBeGreaterThan(0);
    }
  });

  it('keeps whatever picks a fight well away from the stair and from everywhere people land', () => {
    const arrivals = [stair.land, ...UNDER_SPOTS.map((s) => s.land)];
    const them = spawners.filter((o) => inStreets(o) && fights(o.kind));
    expect(them.length).toBeGreaterThan(5);
    for (const o of them)
      for (const a of arrivals)
        expect(far(o, a), `${o.kind} at ${o.x},${o.y}`).toBeGreaterThanOrEqual(STREET_CALM_TILES);
  });

  it('leaves room round everything that already stood there', () => {
    for (const p of CROWN.placements.filter((q) => !q.stamp && inStreets(q)))
      expect(
        STREET_KEEP.some(([x, y]) => x === p.x - UNDERCITY.x && y === p.y - UNDERCITY.y),
        `${p.kind} is not in STREET_KEEP`,
      ).toBe(true);
    for (const [x, y] of STREET_KEEP) {
      const open = [
        [0, 1],
        [1, 0],
        [-1, 0],
        [0, -1],
        [0, 0],
      ].some(([dx, dy]) => world.solidAt(UNDERCITY.x + x + dx!, UNDERCITY.y + y + dy!) === 0);
      expect(open, `${x},${y}`).toBe(true);
    }
  });
});

describe('the palace', () => {
  it('has its Stone Heralds, clear of every landing, its Waystone and the way up to its doors', () => {
    const { x, y, w, h } = ISLANDS.palace;
    const here = spawners.filter((o) => o.x >= x && o.x < x + w && o.y >= y && o.y < y + h);
    const heralds = here.filter((o) => SPAWNERS[o.kind]!.creature === 'creature.court_herald');
    expect(heralds.filter((o) => SPAWNERS[o.kind]!.when === 'day').length).toBeGreaterThanOrEqual(
      4,
    );
    const stone = WAYSTONES['crown']!.find((s) => s.id === 'palace_steps')!;
    const calm = [
      stone,
      ...[
        [2, 34],
        [2, 43],
        [40, 2],
        [78, 32],
        [39, 66],
        [40, 40],
      ].map(([a, b]) => ({ x: x + a!, y: y + b! })),
    ];
    for (const o of here.filter((q) => fights(q.kind)))
      for (const c of calm) expect(far(o, c), `${o.kind} at ${o.x},${o.y}`).toBeGreaterThan(12);
  });
});

describe('the rest of the city', () => {
  const rects = CROWN_CITY.map((r) => ({ ...r, ...CITY_PLANS[r.kind] }));

  it('stands in every quarter of the land, each kind more than once', () => {
    expect(CROWN_CITY.length).toBeGreaterThan(35);
    for (const k of CITY_KINDS)
      expect(CROWN_CITY.filter((r) => r.kind === k).length, k).toBeGreaterThan(1);
  });

  it('covers nothing that was there: no road, no place, no gathering spot, no way in', () => {
    const singles = CROWN.placements.filter((p) => !p.stamp);
    for (const r of rects) {
      const inside = (p: { x: number; y: number }): boolean =>
        p.x >= r.x && p.x < r.x + r.w && p.y >= r.y && p.y < r.y + r.h;
      expect(
        singles.filter(inside).map((p) => p.kind),
        `${r.kind} at ${r.x},${r.y}`,
      ).toEqual([]);
    }
  });

  it('keeps the watched ones away from the road, the Waystones and the hermits', () => {
    const road: { x: number; y: number }[] = [];
    for (let y = 0; y < LAND; y++)
      for (let x = 0; x < W; x++)
        if (
          world.terrainAt(x, y, 0) === Terrain.KingRoad &&
          !rects.some((r) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h)
        )
          road.push({ x, y });
    const safe = [
      ...road,
      ...WAYSTONES['crown']!,
      ...objects.filter((o) => o.kind.startsWith('npc.')),
    ];
    for (const r of rects) {
      const heart = { x: r.x + r.heart[0], y: r.y + r.heart[1] };
      const mine = spawners.filter((o) => o.x === heart.x && o.y === heart.y);
      expect(mine.length, `${r.kind} at ${r.x},${r.y}`).toBeGreaterThan(0);
      if (!r.watched) {
        expect(mine.some((o) => fights(o.kind))).toBe(false);
        continue;
      }
      for (const p of safe) expect(far(heart, p), `${r.kind} at ${r.x},${r.y}`).toBeGreaterThan(12);
    }
  });

  it('shuts nobody in: a save made where a wall now stands walks out of it', () => {
    for (const r of rects)
      for (let y = r.y; y < r.y + r.h; y += 1)
        for (let x = r.x; x < r.x + r.w; x += 1) {
          if (world.solidAt(x, y) !== Solid.Full) continue;
          const s = createDemoState(3, 0, 'slice');
          s.region = 'crown';
          s.world = world;
          const f = feetAt(x, y);
          const me = createAvatar(s, f.x, f.y);
          const { pos, avatar } = s.entities.comps;
          avatar[me]!.intent = Dir.S;
          for (let i = 0; i < 40; i++) movementSystem(s);
          avatar[me]!.intent = Dir.E;
          for (let i = 0; i < 40; i++) movementSystem(s);
          const at = [
            Math.floor(pos[me]!.x / 4096),
            Math.floor((pos[me]!.y - 1024) / 4096),
          ] as const;
          const went = at[0] !== x || at[1] !== y || world.solidAt(at[0], at[1]) === Solid.None;
          expect(went, `${r.kind} at ${x},${y}`).toBe(true);
        }
  });

  it('sets whoever has a wall on every side on the nearest open ground, and nobody else', () => {
    // The middle of a block of houses, whose own rock is all round.
    const s = createDemoState(3, 0, 'slice');
    s.region = 'crown';
    s.world = world;
    let inside: { x: number; y: number } | null = null;
    for (let y = UNDERCITY.y + 2; y < UNDERCITY.y + 60 && !inside; y++)
      for (let x = UNDERCITY.x + 2; x < UNDERCITY.x + 180 && !inside; x++)
        if (
          [-2, -1, 0, 1, 2].every((a) =>
            [-2, -1, 0, 1, 2].every((b) => world.solidAt(x + a, y + b) === Solid.Full),
          )
        )
          inside = { x, y };
    const f = feetAt(inside!.x, inside!.y);
    const me = createAvatar(s, f.x, f.y);
    const { pos, avatar } = s.entities.comps;
    for (let i = 0; i < 10; i++) movementSystem(s);
    expect(pos[me]).toEqual(f);
    avatar[me]!.intent = Dir.E;
    for (let i = 0; i < 3; i++) movementSystem(s);
    expect(
      world.solidAt(Math.floor(pos[me]!.x / 4096), Math.floor((pos[me]!.y - 1024) / 4096)),
    ).toBe(0);
    // At an ordinary wall, pushing moves nobody through it.
    const w = createDemoState(3, 0, 'slice');
    w.region = 'crown';
    w.world = world;
    const g = feetAt(inside!.x, inside!.y);
    let y = inside!.y;
    while (world.solidAt(inside!.x, y) !== 0) y++;
    const you = createAvatar(w, g.x, feetAt(inside!.x, y).y);
    w.entities.comps.avatar[you]!.intent = Dir.N;
    for (let i = 0; i < 120; i++) movementSystem(w);
    expect(Math.floor(w.entities.comps.pos[you]!.y / 4096)).toBe(y);
  });
});

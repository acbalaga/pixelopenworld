import { afterAll, describe, expect, it } from 'vitest';
import type { CreatureDef } from '../../src/content/creatures/types';
import { slotTile } from '../../src/content/world/unwritten/slot';
import { UNWRITTEN } from '../../src/content/world/unwritten/region';
import { ALL_BUILT_DUNGEONS } from '../../src/content/world/dungeons/registry';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { spawnCreature } from '../../src/sim/combat/enemy';
import { getComp, query } from '../../src/sim/kernel/entities';
import { px } from '../../src/sim/kernel/fixed';
import { clearOfWalls, settle, underRoof } from '../../src/sim/roof';
import {
  createDemoState,
  deserializeState,
  serializeState,
  type SimState,
} from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { nudge } from '../../src/sim/systems/movement';
import { Solid } from '../../src/sim/world/chunk';
import { CREATURES } from '../support/content';
import { DungeonBot } from '../support/dungeonBot';
import { run, tough } from '../support/underBot';

/** What flies goes over a wall in the open, and never through one under a roof (POW-M12-22). */

const made: string[] = [];
function make(name: string, patch: Partial<CreatureDef>): string {
  const id = `creature.w_${name}`;
  const base = CREATURES['creature.hollow_owl'] as CreatureDef;
  (CREATURES as Record<string, CreatureDef>)[id] = {
    ...base,
    id,
    name,
    temperament: 'hostile',
    wander: false,
    hp: 100000,
    ...patch,
  };
  made.push(id);
  return id;
}
afterAll(() => {
  for (const id of made) delete (CREATURES as Record<string, CreatureDef>)[id];
});
const BIRD = make('bird', {});
const MOLE = make('mole', {
  archetype: 'burrower',
  attacks: [{ attack: 'attack.creature_swipe', range: 26, cooldown: 36 }],
});

/** The cave's second room (34, 98 to 56, 118): pool and pit at x 40 and 41, and a wall at x 46 down to y 112. */
const cave = {
  solidAt: (x: number, y: number): number =>
    x <= 34 || x >= 55 || y <= 98 || y >= 117 || (x === 46 && y <= 112)
      ? Solid.Full
      : x === 40
        ? Solid.Water
        : x === 41
          ? Solid.Chasm
          : Solid.None,
};
const T = 16 * 256;

/** A cave with somebody standing at a tile of it. */
function stage(
  x: number,
  y: number,
): { s: SimState; me: number; run(n: number, see?: () => void): void } {
  const s = createDemoState(5, 0, 'slice');
  s.world = cave;
  const f = feetAt(x, y);
  const me = createAvatar(s, f.x, f.y);
  return {
    s,
    me,
    run(n, see) {
      for (let i = 0; i < n; i++) {
        const pools = getComp(s.entities, me, 'pools')!;
        pools.hp = pools.hpMax;
        stepWorld(s, me, { commands: [], worldTick: s.worldTick + 1 } as never);
        see?.();
      }
    },
  };
}
const inWall = (s: SimState, id: number): boolean => {
  const p = getComp(s.entities, id, 'pos')!;
  const b = getComp(s.entities, id, 'body')!;
  for (const x of [p.x - (b.w >> 1), p.x, p.x + (b.w >> 1) - 1])
    for (const y of [p.y - b.h, p.y - 1])
      if (s.world!.solidAt(Math.floor(x / T), Math.floor(y / T)) === Solid.Full) return true;
  return false;
};
const at = (s: SimState, kind: string, x: number, y: number): number =>
  spawnCreature(s, kind, x * 16 + 8, y * 16 + 14);

describe('under a roof', () => {
  it.each([
    ['a flyer', BIRD],
    ['a burrower', MOLE],
  ])('%s never enters a wall on its way to somebody', (_n, kind) => {
    const a = stage(44, 104);
    const id = at(a.s, kind, 49, 104);
    let hit = 0;
    a.run(400, () => (hit += inWall(a.s, id) ? 1 : 0));
    expect(getComp(a.s.entities, id, 'ai')!.target).toBe(a.me);
    expect(hit).toBe(0);
    expect(getComp(a.s.entities, id, 'pos')!.x).toBeGreaterThan(47 * T);
  });

  it('a flyer still crosses water and a pit', () => {
    const a = stage(37, 104);
    const id = at(a.s, BIRD, 44, 104);
    let west = Infinity;
    a.run(300, () => (west = Math.min(west, getComp(a.s.entities, id, 'pos')!.x)));
    expect(west).toBeLessThan(40 * T);
  });

  it('no shove puts a flyer through a wall, in the cave or out of the room', () => {
    const a = stage(37, 104);
    const id = at(a.s, BIRD, 49, 104);
    for (const [dx, dy] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ] as const) {
      nudge(a.s, id, dx * 40 * T, dy * 40 * T);
      expect(inWall(a.s, id)).toBe(false);
    }
    const p = getComp(a.s.entities, id, 'pos')!;
    expect(p.x > 35 * T && p.x < 55 * T && p.y > 99 * T && p.y <= 117 * T).toBe(true);
  });

  it('one that a save holds inside a wall goes home', () => {
    const a = stage(37, 115);
    const id = at(a.s, BIRD, 49, 104);
    const p = getComp(a.s.entities, id, 'pos')!;
    const home = { ...p };
    p.x = 46 * T + 8 * 256;
    const s = deserializeState(serializeState(a.s), cave);
    s.region = 'slice';
    expect(inWall(s, id)).toBe(true);
    stepWorld(s, a.me, { commands: [], worldTick: s.worldTick + 1 } as never);
    expect(inWall(s, id)).toBe(false);
    const now = getComp(s.entities, id, 'pos')!;
    expect(Math.hypot(now.x - home.x, now.y - home.y)).toBeLessThan(T / 2);
  });

  it('what appears half in a wall is stood clear of it, and lives there', () => {
    const a = stage(37, 115);
    for (const [x, y] of [
      [47 * 16 + 1, 104 * 16 + 8],
      [45 * 16 + 15, 104 * 16 + 8],
      [50 * 16, 99 * 16 + 5],
      [47 * 16 + 1, 99 * 16 + 5],
    ] as const) {
      const id = spawnCreature(a.s, BIRD, x, y);
      expect(inWall(a.s, id)).toBe(true);
      settle(a.s, id);
      expect(inWall(a.s, id)).toBe(false);
      const p = getComp(a.s.entities, id, 'pos')!;
      expect(getComp(a.s.entities, id, 'ai')!.home).toEqual({ x: p.x, y: p.y });
      expect(Math.hypot(p.x - px(x), p.y - px(y))).toBeLessThan(T);
    }
    const b = getComp(a.s.entities, at(a.s, BIRD, 50, 104), 'body')!;
    const open = { x: 50 * T, y: 104 * T };
    expect(clearOfWalls(a.s, open, b)).toEqual(open);
  });

  it('counts the rooms under the far lands, and not the open', () => {
    const s = createDemoState(5, 0, 'slice');
    s.region = UNWRITTEN;
    const r = slotTile({ gx: 1, gy: 1 });
    expect(underRoof(s, at(s, BIRD, r.x + 5, r.y + 5))).toBe(true);
    expect(underRoof(s, at(s, BIRD, 20, 20))).toBe(false);
    s.region = 'dawnmeadow';
    expect(underRoof(s, at(s, BIRD, 20, 20))).toBe(false);
  });
});

/** Seconds of a fight in every room that has a flyer or a burrower, from both ends of it. */
describe('every dungeon', () => {
  const rooms = ALL_BUILT_DUNGEONS.flatMap((d) => d.def.rooms.map((r) => ({ d, id: r.id })));
  it('keeps what lives in it out of its walls', () => {
    const bad = new Set<string>();
    const kinds = new Set<string>();
    for (const { d, id: room } of rooms) {
      const b = new DungeonBot(d, { room, at: { x: 3, y: 3 } });
      const def = d.rooms().find((r) => r.id === `${d.def.id}.${room}`)!;
      const C = b.s.entities.comps;
      const here = (id: number): boolean => {
        const h = C.ai[id]?.home;
        return (
          !!h && h.x >= def.x0 * T && h.x < def.x1 * T && h.y >= def.y0 * T && h.y < def.y1 * T
        );
      };
      const wild = query(b.s.entities, 'ai', 'pos').filter((id) => {
        const a = CREATURES[C.ai[id]!.creature]?.archetype;
        return here(id) && (a === 'flyer' || a === 'burrower');
      });
      if (!wild.length) continue;
      const open: [number, number][] = [];
      for (let y = def.y0; y < def.y1; y++)
        for (let x = def.x0; x < def.x1; x++)
          if (b.s.world!.solidAt(x, y) === Solid.None) open.push([x, y]);
      for (const k of [0.1, 0.9]) {
        const [x, y] = open[Math.floor(open.length * k)]!;
        Object.assign(C.pos[b.me]!, feetAt(x, y));
        for (let i = 0; i < 100; i++) {
          tough(b);
          run(b, 1);
          for (const id of query(b.s.entities, 'ai', 'pos', 'body').filter(here)) {
            const kind = C.ai[id]!.creature;
            kinds.add(kind);
            if (inWall(b.s, id)) bad.add(`${d.def.id}.${room} ${kind}`);
          }
        }
      }
    }
    expect([...bad]).toEqual([]);
    expect(kinds.size).toBeGreaterThan(30);
  }, 120_000);
});

import { describe, expect, it } from 'vitest';
import { UNDERCROFT as UC } from '../../src/content/balance/undercroft';
import { findBoss } from '../../src/content/registry';
import { UNDERCROFT_BOSSES } from '../../src/content/regions/undercroft/bosses';
import { TAPROOT_HOLES } from '../../src/content/world/dungeons/taproots';
import { UNDERCROFT_BUILT } from '../../src/content/world/dungeons/undercroft';
import { BASIN_POSTS } from '../../src/content/world/dungeons/underlake';
import { FIXTURES } from '../../src/content/world/fixtures';
import { ROAD_FLAG, SHAFT_FLAG, STREET_FLAG } from '../../src/content/world/undercroftStairs';
import { spawnCreature } from '../../src/sim/combat/enemy';
import { useGadget } from '../../src/sim/gadgets';
import { getComp, query } from '../../src/sim/kernel/entities';
import type { SimEvent } from '../../src/sim/kernel/events';
import { hasStatus } from '../../src/sim/mods';
import { ropeOut } from '../../src/sim/rope';
import { deserializeState, serializeState, type Components } from '../../src/sim/state';
import { applyStatus } from '../../src/sim/statuses';
import { stepWorld } from '../../src/sim/step';
import { WHOLE } from '../../src/sim/systems/undercroft';
import { handLight, keptOff, litRings } from '../../src/sim/undercroft';
import { DungeonBot } from '../support/dungeonBot';
import '../support/content';

/**
 * The Undercroft's first five depths (POW-M9-09 part A): lamps that stay lit and what the dark makes of
 * them, roots that mind light and water, a rope with corners, a shoal that shows the way, and two bosses, each
 * with its way past that is not a fight. The walk through every depth is in `dungeonWalks`.
 */
const [CELLARS, TAPROOTS, DIGGINGS, UNDERLAKE, HALFWAY] = UNDERCROFT_BUILT;
type Built = NonNullable<typeof CELLARS>;
const at = (d: Built | undefined, room: string, x: number, y: number): DungeonBot =>
  new DungeonBot(d!, { room, at: { x, y } });

const comp = <K extends keyof Components>(b: DungeonBot, id: number, k: K): Components[K] =>
  getComp(b.s.entities, id, k as never) as unknown as Components[K];
const flags = (b: DungeonBot): string[] => comp(b, b.me, 'journal').flags;
const local = (b: DungeonBot, id = b.me): [number, number] => {
  const o = b.d.roomOrigin(b.room);
  const t = b.tileOf(id);
  return [t.x - o.x, t.y - o.y];
};
const run = (b: DungeonBot, ticks: number, cmd?: (i: number) => unknown): SimEvent[] => {
  const seen: SimEvent[] = [];
  for (let i = 0; i < ticks; i++) {
    const c = cmd?.(i);
    stepWorld(b.s, b.me, { commands: c ? [c] : [], worldTick: b.s.worldTick + 1 } as never);
    seen.push(...b.s.events.list);
  }
  return seen;
};
const said = (ev: SimEvent[]): string[] => ev.flatMap((e) => (e.type === 'under' ? [e.step] : []));
const learn = (b: DungeonBot, skill: string, points: number): void => {
  comp(b, b.me, 'skills').points[`skill.${skill}`] = points;
};
const wears = (b: DungeonBot, slot: 'off' | 'legs', item: string): void => {
  comp(b, b.me, 'inventory').equipment[slot] = { item, qty: 1 };
};
const holds = (b: DungeonBot, item: string): number => {
  const inv = comp(b, b.me, 'inventory');
  const i = inv.slots.findIndex((s) => !s);
  inv.slots[i < 0 ? inv.slots.length : i] = { item, qty: 1 };
  return i < 0 ? inv.slots.length - 1 : i;
};
const tough = (b: DungeonBot): void => {
  const p = comp(b, b.me, 'pools');
  p.hpMax = p.hp = 100000;
};
const beast = (b: DungeonBot, creature: string, x: number, y: number): number => {
  const t = b.d.regionTile(b.room, { x, y });
  return spawnCreature(b.s, creature, t.x * 16 + 8, t.y * 16 + 14);
};
const boss = (b: DungeonBot): number => {
  for (let i = 0; i < 60 && !query(b.s.entities, 'boss').length; i++) b.tick();
  return query(b.s.entities, 'boss')[0]!;
};
const light = (b: DungeonBot, kind: string): void => {
  comp(b, b.fixtures(kind)[0]!, 'fixture').open = true;
};
const reload = (b: DungeonBot): DungeonBot['s'] => {
  const text = serializeState(b.s);
  const s = deserializeState(text, b.s.world);
  expect(serializeState(s)).toBe(text);
  return s;
};

describe('the lamps', () => {
  it('stay lit, bring whoever lit them back there, and are lit again after a load', () => {
    const b = at(CELLARS, 'u10', 18, 6);
    const lamp = b.fixtures('uc1_lamp_u10')[0]!;
    b.use('uc1_lamp_u10');
    b.wait(2);
    expect(flags(b)).toContain('uc.lamp.uc1_lamp_u10');
    const p = comp(b, lamp, 'pos');
    expect(comp(b, b.me, 'avatar').respawn).toEqual({ x: p.x, y: p.y + 12 * 256 });
    // It is not a switch to be put out again.
    b.use('uc1_lamp_u10');
    expect(b.isOpen('uc1_lamp_u10')).toBe(true);
    const s = reload(b);
    const still = query(s.entities, 'fixture').find(
      (id) => getComp(s.entities, id, 'fixture')!.kind === 'fixture.uc1_lamp_u10',
    )!;
    expect(getComp(s.entities, still, 'fixture')!.open).toBe(true);
  });

  it('one was left burning, under the first stair, and it counts', () => {
    const b = at(CELLARS, 'u11', 13, 4);
    b.wait(2);
    expect(b.isOpen('uc1_lamp_u11')).toBe(true);
    expect(flags(b)).toContain('uc.lamp.uc1_lamp_u11');
  });

  it('every lamp a whole road or street waits for is hung somewhere', () => {
    for (const [, of] of WHOLE)
      for (const flag of of)
        expect(
          Object.values(FIXTURES).some((f) => f.setsFlag === flag && f.ring),
          flag,
        ).toBe(true);
    expect(WHOLE.map(([f]) => f)).toEqual([ROAD_FLAG, STREET_FLAG]);
  });

  it('the last of a road says so, once', () => {
    const b = at(CELLARS, 'u10', 18, 6);
    const [, of] = WHOLE[0]!;
    flags(b).push(...of.filter((l) => !l.endsWith('_u10') && !flags(b).includes(l)));
    b.walk(b.d.regionTile('u10', { x: 8, y: 6 }));
    light(b, 'uc1_lamp_u10');
    expect(said(run(b, 3))).toEqual(['road']);
    expect(flags(b)).toContain(ROAD_FLAG);
  });

  it('a mended lift opens the stair by the square', () => {
    const b = at(CELLARS, 'u12', 11, 5);
    b.use('uc1_lift_wheel');
    b.wait(2);
    expect(flags(b)).toEqual(expect.arrayContaining(['uc.lift.1', SHAFT_FLAG]));
  });
});

describe('what the dark is afraid of', () => {
  it('nothing of the dark goes into a lit ring, sees into one, or stays in one', () => {
    const b = at(CELLARS, 'u11', 9, 5);
    tough(b);
    b.wait(2);
    expect(litRings(b.s).length).toBeGreaterThan(0);
    const lamp = b.fixtures('uc1_lamp_u11')[0]!;
    const px = (id: number): { x: number; y: number } => {
      const p = comp(b, id, 'pos');
      return { x: p.x / 256, y: p.y / 256 - 8 };
    };
    const from = (id: number): number =>
      Math.hypot(px(id).x - px(lamp).x, px(id).y - px(lamp).y) / 16;
    // In the light when it is lit: out it goes, and does not come back while you stand there.
    const bad = beast(b, 'creature.vault_shrieker', 14, 5);
    run(b, 240);
    expect(from(bad)).toBeGreaterThan(11.5);
    expect(comp(b, bad, 'ai').target ?? null).toBeNull();
    // A rat is only a rat.
    expect(keptOff(b.s, 'creature.cellar_rat', px(lamp))).toBe(false);
    expect(keptOff(b.s, 'creature.vault_shrieker', px(lamp))).toBe(true);
  });

  it('away from a lamp, it comes for you', () => {
    const b = at(CELLARS, 'u10', 11, 5);
    tough(b);
    const bad = beast(b, 'creature.vault_shrieker', 8, 3);
    run(b, 30);
    expect(comp(b, bad, 'ai').target).toBe(b.me);
  });

  it('a Snuffer has the light out of your hand, for a few seconds', () => {
    const b = at(DIGGINGS, 'o4', 6, 4);
    tough(b);
    wears(b, 'off', 'item.lantern');
    expect(handLight(b.s, b.me)).toBe(true);
    beast(b, 'creature.snuffer', 7, 4);
    const ev: SimEvent[] = [];
    for (let i = 0; i < 300 && !said(ev).includes('snuffed'); i++) ev.push(...run(b, 1));
    expect(said(ev)).toContain('snuffed');
    expect(handLight(b.s, b.me)).toBe(false);
    for (const id of query(b.s.entities, 'ai')) comp(b, id, 'fighter').state = 'dead';
    run(b, UC.snuffTicks + 2);
    expect(handLight(b.s, b.me)).toBe(true);
  });

  it('the Cellar Lantern lights a lamp by itself as you come near it', () => {
    const b = at(CELLARS, 'u10', 18, 6);
    wears(b, 'off', 'item.cellar_lantern');
    b.wait(12);
    expect(b.isOpen('uc1_lamp_u10')).toBe(false);
    b.walk(b.d.regionTile('u10', { x: 11, y: 4 }));
    b.wait(12);
    expect(b.isOpen('uc1_lamp_u10')).toBe(true);
    expect(flags(b)).toContain('uc.lamp.uc1_lamp_u10');
  });
});

describe('the Taproots', () => {
  it('shy roots draw back from a light, and close again behind it', () => {
    const b = at(TAPROOTS, 't2', 12, 11);
    expect(b.isOpen('uc2_root_2')).toBe(false);
    wears(b, 'off', 'item.lantern');
    b.walk(b.d.regionTile('t2', { x: 9, y: 9 }));
    b.wait(3);
    expect(b.isOpen('uc2_root_2')).toBe(true);
    b.walk(b.d.regionTile('t2', { x: 14, y: 11 }));
    b.wait(3);
    expect(b.isOpen('uc2_root_2')).toBe(false);
  });

  it('thirsty roots reach for wet hands, and not while there is a light by them', () => {
    const b = at(TAPROOTS, 't3', 15, 4);
    b.wait(2);
    expect(b.isOpen('uc2_reach')).toBe(false);
    applyStatus(b.s, b.me, 'wet', b.me);
    b.wait(2);
    expect(b.isOpen('uc2_reach')).toBe(true);
    wears(b, 'off', 'item.lantern');
    b.wait(2);
    expect(b.isOpen('uc2_reach')).toBe(false);
  });

  it('Rootwalkers: roots do not take hold, and nothing underfoot slows them', () => {
    const b = at(TAPROOTS, 't1', 7, 8);
    applyStatus(b.s, b.me, 'rooted', b.me);
    expect(hasStatus(b.s, b.me, 'rooted')).toBe(true);
    const c = at(TAPROOTS, 't1', 7, 8);
    wears(c, 'legs', 'item.rootwalkers');
    applyStatus(c.s, c.me, 'rooted', c.me);
    expect(hasStatus(c.s, c.me, 'rooted')).toBe(false);
  });
});

describe('the rope', () => {
  it('catches on the corners it is walked round, comes off them again, and slips at its length', () => {
    const b = at(DIGGINGS, 'o3', 9, 4);
    b.use('uc3_tub');
    expect(b.s.rope?.who).toBe(b.me);
    b.walk(b.d.regionTile('o3', { x: 17, y: 3 }));
    b.walk(b.d.regionTile('o3', { x: 18, y: 8 }));
    b.wait(2);
    const bent = b.s.rope!.pts.length;
    expect(bent).toBeGreaterThan(1);
    b.walk(b.d.regionTile('o3', { x: 17, y: 3 }));
    b.walk(b.d.regionTile('o3', { x: 10, y: 3 }));
    b.wait(2);
    expect(b.s.rope!.pts.length).toBeLessThan(bent);
    b.s.rope!.len = 40;
    b.walk(b.d.regionTile('o3', { x: 18, y: 2 }));
    expect(b.s.rope).toBeUndefined();
  });

  it('is never longer than it is, nor put down by a save', () => {
    const b = at(DIGGINGS, 'o3', 9, 4);
    b.use('uc3_tub');
    b.walk(b.d.regionTile('o3', { x: 18, y: 11 }));
    const r = b.s.rope!;
    const p = comp(b, b.me, 'pos');
    expect(ropeOut(r, { x: p.x / 256, y: p.y / 256 })).toBeLessThan(r.len);
    // It is transient: loaded again, it hangs on its hook.
    expect(reload(b).rope).toBeUndefined();
  });

  it('a hook wants a rope in the hand, or the Long Rope in the bag', () => {
    const b = at(DIGGINGS, 'o2', 6, 4);
    const hook = 'uc3_hook_east';
    const here = local(b);
    b.use(hook);
    expect(Math.abs(local(b)[0] - here[0])).toBeLessThan(6);
    holds(b, 'item.long_rope');
    b.use(hook);
    expect(local(b)[0] - here[0]).toBeGreaterThan(5);
  });

  it('a winch turns nothing without a rope on something', () => {
    const b = at(DIGGINGS, 'o3', 6, 10);
    b.use('uc3_winch');
    expect(b.s.haul).toBeUndefined();
    expect(local(b, b.fixtures('uc3_tub')[0]!)).toEqual([8, 3]);
  });

  it('the Long Rope pulls something small to your feet, and never something great', () => {
    const b = at(DIGGINGS, 'o3', 6, 10);
    const slot = holds(b, 'item.long_rope');
    run(b, 3, () => ({ type: 'move', dir: 2 }));
    run(b, 6, () => ({ type: 'move', dir: null }));
    const [x, y] = local(b);
    const rat = beast(b, 'creature.lodger', x + 5, y);
    expect(useGadget(b.s, b.me, slot)).toBe(true);
    run(b, 12);
    expect(local(b, rat)[0] - x).toBeLessThan(4);
    // It has a rest.
    expect(b.s.lineRest).toBeGreaterThan(b.s.tick);
  });
});

describe('the Underlake', () => {
  it('stones show where the shoal is, and it goes where the last crumbs fell', () => {
    const b = at(UNDERLAKE, 'l1', 6, 11);
    expect(b.isOpen('uc4_stones_1a') || b.isOpen('uc4_stones_1b')).toBe(false);
    b.use('uc4_crumbs_1a');
    b.wait(120);
    expect(b.isOpen('uc4_stones_1a')).toBe(true);
    expect(b.isOpen('uc4_stones_1b')).toBe(false);
    b.walk(b.d.regionTile('l1', { x: 8, y: 7 }));
    b.use('uc4_crumbs_1b');
    b.wait(120);
    expect(b.isOpen('uc4_stones_1b')).toBe(true);
    expect(b.isOpen('uc4_stones_1a')).toBe(false);
  });

  it('nobody is ever left out on the water with nothing to throw', () => {
    // Off the middle, either way, from either state of the shoal.
    for (const [post, y] of [
      ['uc4_crumbs_1b', 3],
      ['uc4_crumbs_1a', 11],
    ] as const) {
      const b = at(UNDERLAKE, 'l1', 8, 7);
      b.use(post);
      b.wait(140);
      b.walk(b.d.regionTile('l1', { x: 8, y }));
      expect(local(b)).toEqual([8, y]);
    }
  });
});

describe('the locks', () => {
  it('a strongbox opens for Tinkering, or for one of Forty Keys, one a day', () => {
    const box = 'uc3_strongbox';
    const a = at(DIGGINGS, 'o6', 8, 7);
    a.use(box);
    a.wait(3);
    expect(a.isOpen(box)).toBe(false);
    learn(a, 'tinkering', 45);
    a.use(box);
    a.wait(3);
    expect(a.isOpen(box)).toBe(true);

    const b = at(DIGGINGS, 'o6', 8, 7);
    holds(b, 'item.forty_keys');
    b.use(box);
    b.wait(3);
    expect(b.isOpen(box)).toBe(true);
    // That was today's, and a save remembers it.
    expect(flags(b).filter((x) => x.startsWith('uc.keyed.')).length).toBe(1);
    comp(b, b.fixtures(box)[0]!, 'fixture').open = false;
    b.use(box);
    b.wait(3);
    expect(b.isOpen(box)).toBe(false);
  });

  it('every depth has one, but the lake', () => {
    const boxes = Object.keys(FIXTURES).filter((k) => /^fixture\.uc\d_strongbox$/.test(k));
    expect(boxes.length).toBeGreaterThanOrEqual(4);
  });
});

describe('the bosses', () => {
  it('are registered, each with a way out that is not a fight', () => {
    for (const d of UNDERCROFT_BOSSES) {
      expect(findBoss(d.id), d.id).toBe(d);
      for (const s of d.objective!.steps) {
        const f = FIXTURES[(s.done as { fixtureOpen: string }).fixtureOpen]!;
        expect(f.needs, d.id).toBeDefined();
      }
    }
  });

  it('the Taproot comes up by a bowl that is out, the nearest to you', () => {
    const b = at(TAPROOTS, 't6', 7, 6);
    tough(b);
    const id = boss(b);
    const ev: SimEvent[] = [];
    for (let i = 0; i < 900 && !said(ev).includes('stirs'); i++) ev.push(...run(b, 1));
    expect(said(ev)).toContain('stirs');
    expect(comp(b, id, 'boss').hole).toBeDefined();
    const hole = TAPROOT_HOLES[comp(b, id, 'boss').hole!]!;
    // Lit while it is under, it goes to look for another.
    light(b, hole.lamp.replace('fixture.', ''));
    const again: SimEvent[] = [];
    for (let i = 0; i < 200 && !again.some((e) => e.type === 'surfaced'); i++)
      again.push(...run(b, 1));
    const home = comp(b, id, 'ai').home;
    const p = comp(b, id, 'pos');
    const off = [Math.round((p.x - home.x) / 4096), Math.round((p.y - home.y) / 4096)];
    expect(off).not.toEqual([...hole.at]);
    expect(TAPROOT_HOLES.map((h) => h.at.join())).toContain(off.join());
  });

  it('with every bowl alight it comes up in the light, hurt and open, and the bowls go out', () => {
    const b = at(TAPROOTS, 't6', 7, 6);
    tough(b);
    const id = boss(b);
    for (const h of TAPROOT_HOLES) light(b, h.lamp.replace('fixture.', ''));
    const before = comp(b, id, 'pools').hp;
    const ev: SimEvent[] = [];
    for (let i = 0; i < 900 && !said(ev).includes('caught'); i++) {
      for (const h of TAPROOT_HOLES)
        if (!said(ev).includes('caught')) light(b, h.lamp.replace('fixture.', ''));
      ev.push(...run(b, 1));
    }
    expect(said(ev)).toContain('caught');
    expect(comp(b, id, 'pools').hp).toBeLessThan(before * 0.95);
    expect(TAPROOT_HOLES.some((h) => b.isOpen(h.lamp.replace('fixture.', '')))).toBe(false);
  });

  it('or it is given a drink: the spring led round to it, for Farming 35', () => {
    const b = at(TAPROOTS, 't6', 8, 13);
    tough(b);
    const id = boss(b);
    b.use('uc2_channel');
    b.wait(4);
    expect(comp(b, id, 'boss').resolved).toBeFalsy();
    learn(b, 'farming', 35);
    b.use('uc2_channel');
    b.wait(10);
    expect(getComp(b.s.entities, id, 'boss')?.resolved ?? 'objective').toBe('objective');
    expect(flags(b)).toContain('cleared:boss.taproot');
  });

  it('Old Lanternjaw draws you toward its light, till crumbs off a post bring the shoal back', () => {
    const b = at(UNDERLAKE, 'l5', 17, 13);
    tough(b);
    const id = boss(b);
    comp(b, id, 'pools').hp = Math.floor(comp(b, id, 'pools').hpMax * 0.8);
    const step = (ev: SimEvent[]): string[] =>
      ev.flatMap((e) => (e.type === 'channel' ? [String(e.step)] : []));
    const ev: SimEvent[] = [];
    for (let i = 0; i < 1200 && !step(ev).includes('begun'); i++) ev.push(...run(b, 1));
    expect(step(ev)).toContain('begun');
    const far = (): number => {
      const [m, w] = [comp(b, id, 'pos'), comp(b, b.me, 'pos')];
      return Math.hypot(m.x - w.x, m.y - w.y) / 4096;
    };
    const put = (x: number, y: number): void => {
      const t = b.d.regionTile('l5', { x, y });
      Object.assign(comp(b, b.me, 'pos'), { x: (t.x * 16 + 8) * 256, y: (t.y * 16 + 14) * 256 });
    };
    put(18, 14);
    const was = far();
    run(b, 25);
    expect(far()).toBeLessThan(was - 0.4);
    const hp = comp(b, id, 'pools').hp;
    // Against it, a walk still gets there.
    put(17, 13);
    const low = comp(b, b.me, 'pos').y;
    run(b, 15, () => ({ type: 'move', dir: 4 }));
    expect(comp(b, b.me, 'pos').y).toBeGreaterThan(low + 1500);
    put(16, 14);
    run(b, 4, () => ({ type: 'move', dir: 6 }));
    run(b, 6, (i) => (i === 0 ? { type: 'interact' } : { type: 'move', dir: null }));
    expect(b.isOpen(BASIN_POSTS[2]!)).toBe(true);
    expect(comp(b, id, 'boss').stopped).toBe(1);
    expect(comp(b, id, 'pools').hp).toBeLessThan(hp);
  });

  it('or it is caught and let go, for Fishing 45', () => {
    const b = at(UNDERLAKE, 'l5', 13, 14);
    tough(b);
    const id = boss(b);
    b.use('uc4_line');
    b.wait(4);
    expect(comp(b, id, 'boss').resolved).toBeFalsy();
    learn(b, 'fishing', 45);
    b.use('uc4_line');
    b.wait(10);
    expect(flags(b)).toContain('cleared:boss.lanternjaw');
  });
});

describe('the Halfway Houses', () => {
  it('has twenty numbers on its doors, and the way down ends at a lamp in every one you can go into', () => {
    const d = HALFWAY!;
    const houses = d.spec.rooms.filter((r) => r.id.startsWith('h'));
    for (const r of houses)
      expect(
        Object.values(r.keys ?? {}).some((k) => FIXTURES[k]?.ring),
        r.id,
      ).toBe(true);
  });
});

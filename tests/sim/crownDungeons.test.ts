import { describe, expect, it } from 'vitest';
import { CROWN } from '../../src/content/balance/crown';
import {
  CHAMBERLAIN_BOSS,
  CROWN_BOSSES,
  DRILLMASTER_BOSS,
  GATEKEEPER_BOSS,
  REGENT_BOSS,
  WATCH_FLAG,
} from '../../src/content/regions/crown/bosses';
import { DUNGEON_SIGNS } from '../../src/content/strings/dungeonSigns';
import { CROWN_BUILT } from '../../src/content/world/dungeons/registry';
import { findBoss } from '../../src/content/registry';
import { ITEMS } from '../../src/content/items';
import {
  EVENING_BUILT,
  GARRISON_BUILT,
  HIGH_SEAT_BUILT,
  KEEP_BUILT,
} from '../../src/content/world/dungeons/crown';
import { CR_MINIS, DISHES } from '../../src/content/world/dungeons/crownMinis';
import { PARADE_BOARDS, PARADE_ORDER } from '../../src/content/world/dungeons/emptyGarrison';
import { HOURGLASS_BUILT } from '../../src/content/world/dungeons/glassDesert';
import { FIXTURES } from '../../src/content/world/fixtures';
import { drillTakePct, takenBy } from '../../src/sim/bossDrill';
import { PART_TICKS, PARTS, partNow } from '../../src/sim/evening';
import { footing } from '../../src/sim/floors';
import { startAttack } from '../../src/sim/combat/fighter';
import { countItem, dropFromBag } from '../../src/sim/items';
import { getComp, query } from '../../src/sim/kernel/entities';
import type { SimEvent } from '../../src/sim/kernel/events';
import { dialAt } from '../../src/sim/slots';
import { deserializeState, serializeState, type Components } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { DungeonBot } from '../support/dungeonBot';
import '../support/content';

/**
 * The Crown's dungeons (POW-M9-08 part B): floors on winches, statues under orders, an evening that goes
 * round, eight halls that change each other, and four bosses with their ways out that are not a fight.
 */
type Built = typeof KEEP_BUILT;
const at = (d: Built, room: string, x: number, y: number): DungeonBot =>
  new DungeonBot(d, { room, at: { x, y } });
const mini = (n: string): Built => CR_MINIS.find((m) => m.def.id === `dungeon.${n}`)! as Built;

function run(b: DungeonBot, ticks: number, cmd?: (i: number) => unknown): SimEvent[] {
  const seen: SimEvent[] = [];
  for (let i = 0; i < ticks; i++) {
    const c = cmd?.(i);
    stepWorld(b.s, b.me, { commands: c ? [c] : [], worldTick: b.s.worldTick + 1 } as never);
    seen.push(...b.s.events.list);
  }
  return seen;
}
const comp = <K extends keyof Components>(b: DungeonBot, id: number, k: K): Components[K] =>
  getComp(b.s.entities, id, k as never) as unknown as Components[K];
const hp = (b: DungeonBot, id: number): number => comp(b, id, 'pools').hp;
const full = (b: DungeonBot, id: number): number => comp(b, id, 'pools').hpMax;
const tough = (b: DungeonBot): void => {
  const p = comp(b, b.me, 'pools');
  p.hpMax = p.hp = 100000;
};
const put = (b: DungeonBot, id: number, room: string, x: number, y: number): void => {
  const t = b.d.regionTile(room, { x, y });
  Object.assign(comp(b, id, 'pos'), { x: (t.x * 16 + 8) * 256, y: (t.y * 16 + 14) * 256 });
};
const local = (b: DungeonBot, id = b.me): [number, number] => {
  const o = b.d.roomOrigin(b.room);
  const t = b.tileOf(id);
  return [t.x - o.x, t.y - o.y];
};
const boss = (b: DungeonBot): number => {
  for (let i = 0; i < 60 && !query(b.s.entities, 'boss').length; i++) b.tick();
  return query(b.s.entities, 'boss')[0]!;
};
const learn = (b: DungeonBot, skill: string, points: number): void => {
  comp(b, b.me, 'skills').points[`skill.${skill}`] = points;
};
const how = (b: DungeonBot, id: number): string | undefined =>
  getComp(b.s.entities, id, 'boss')?.resolved ?? undefined;
const has = (ev: SimEvent[], type: string): boolean => ev.some((e) => e.type === type);
const lowTo = (b: DungeonBot, id: number, pct: number): void => {
  comp(b, id, 'pools').hp = Math.floor((full(b, id) * pct) / 100);
};
const one = (b: DungeonBot, kind: string): number => b.fixtures(kind)[0]!;
const steps = (ev: SimEvent[], type: string): string[] =>
  ev.flatMap((e) => (e.type === type && 'step' in e ? [String(e.step)] : []));
const reload = (b: DungeonBot): void => {
  const text = serializeState(b.s);
  expect(serializeState(deserializeState(text, b.s.world))).toBe(text);
};

describe('floors on winches', () => {
  it('a floor goes where its winch is turned to, and takes whoever is on it', () => {
    const b = at(KEEP_BUILT, 'k3', 10, 7);
    const from = local(b);
    b.use('kp_winch_aboard');
    expect(dialAt(b.s, 'fixture.kp_winch_aboard')).toBe(1);
    b.wait(80);
    expect(local(b)[0]).toBeLessThan(from[0]);
    expect(local(b)[1]).toBeGreaterThan(from[1]);
    // The handle on the landing is the same chain.
    expect(dialAt(b.s, 'fixture.kp_winch_landing')).toBe(1);
  });

  it('nobody walks off the edge of one, whichever way they lean', () => {
    const b = at(KEEP_BUILT, 'k3', 10, 7);
    b.use('kp_winch_aboard');
    b.wait(30);
    for (const dir of [0, 1, 2, 3, 4, 5, 6, 7]) {
      run(b, 40, () => ({ type: 'move', dir }));
      const p = comp(b, b.me, 'pos');
      expect(footing(b.s, b.s.world!, p.x, p.y - 256), String(dir)).toBe(true);
    }
  });

  it('a save in the middle of a ride is the same save', () => {
    const b = at(KEEP_BUILT, 'k3', 10, 7);
    b.use('kp_winch_aboard');
    b.wait(20);
    reload(b);
  });

  it("each chain in the loft moves two floors, so three of the four make the main landing's way", () => {
    const b = at(KEEP_BUILT, 'k4', 6, 11);
    for (const n of [2, 3, 4]) b.use(`kp_chain_${n}`);
    b.wait(140);
    const way = b.d.regionTile('k4', { x: 7, y: 2 });
    const other = b.d.regionTile('k4', { x: 4, y: 2 });
    expect([!!b.path(way), !!b.path(other)]).toEqual([true, false]);
    for (const n of [2, 4]) b.use(`kp_chain_${n}`);
    b.wait(140);
    expect([!!b.path(way), !!b.path(other)]).toEqual([false, true]);
  });
});

describe('statues under orders', () => {
  it('a board says the same in every room', () => {
    const b = at(GARRISON_BUILT, 'e1', 6, 7);
    b.use('eg_board_first');
    b.wait(2);
    const all = query(b.s.entities, 'fixture').filter(
      (e) => comp(b, e, 'fixture').kind === 'fixture.eg_board_first',
    );
    expect(new Set(all.map((e) => comp(b, e, 'fixture').fed?.[0] ?? '0'))).toEqual(new Set(['1']));
  });

  it('two that would swap places walk by each other, and neither is ever stuck', () => {
    const b = at(GARRISON_BUILT, 'e4', 6, 6);
    b.use('eg_board_first');
    b.use('eg_board_first');
    b.wait(200);
    // Now it stands where the third goes forward to.
    b.use('eg_board_third');
    b.wait(120);
    const [x] = local(b, one(b, 'eg_drill_third'));
    expect(x).toBeLessThan(12);
    b.use('eg_board_first');
    b.wait(200);
    expect(local(b, one(b, 'eg_drill_third'))).toEqual([12, 4]);
  });
});

describe('the evening', () => {
  it('goes round in four parts, by the clock of the world', () => {
    const b = at(EVENING_BUILT, 'l1', 6, 8);
    b.s.worldTick = 0;
    const seen: number[] = [];
    for (let i = 0; i < PARTS; i++) {
      seen.push(partNow(b.s));
      b.wait(2);
      expect(b.isOpen('le_door_steps')).toBe(i === 0);
      b.s.worldTick = (i + 1) * PART_TICKS;
    }
    expect(seen).toEqual([0, 1, 2, 3]);
    expect(partNow(b.s)).toBe(0);
  });

  it('with the bell gone, the kitchen doors stay open and the hall opens another', () => {
    const b = at(EVENING_BUILT, 'l3', 4, 8);
    b.use('le_bell');
    for (let i = 0; i < PARTS; i++) {
      b.s.worldTick = i * PART_TICKS + 5;
      b.wait(2);
      expect(b.isOpen('le_door_pantry') && b.isOpen('le_door_scullery')).toBe(true);
    }
  });
});

describe('doors that shut by themselves', () => {
  it('open to whoever is on the way out, so nobody is ever shut in behind one', () => {
    for (const [d, room, x, y, door] of [
      [EVENING_BUILT, 'l2', 2, 9, 'le_door_west'],
      [EVENING_BUILT, 'l2', 21, 9, 'le_door_east'],
      [EVENING_BUILT, 'l1', 6, 2, 'le_door_steps'],
      [GARRISON_BUILT, 'e2', 2, 9, 'eg_door_west'],
      [GARRISON_BUILT, 'e2', 21, 9, 'eg_door_east'],
      [GARRISON_BUILT, 'e2', 19, 12, 'eg_door_guard'],
      [GARRISON_BUILT, 'e1', 6, 2, 'eg_door_gate'],
    ] as const) {
      const b = at(d, room, x, y);
      b.s.worldTick = PART_TICKS * 2 + 5;
      b.wait(3);
      expect(b.isOpen(door), door).toBe(true);
      put(b, b.me, room, 6, room === 'l1' || room === 'e1' ? 8 : 10);
      b.wait(3);
      expect(b.isOpen(door), `${door}, from the front`).toBe(false);
    }
  });
});

describe('what the rooms tell you', () => {
  it('every board, stone, mural and ledger has something on it', () => {
    for (const d of [...CROWN_BUILT])
      for (const f of d.fixtures())
        if (f.type === 'sign' && f.kind !== 'fixture.le_clock')
          expect(DUNGEON_SIGNS[f.kind.replace('fixture.', '')], f.kind).toBeTruthy();
  });

  it('the clock strikes at each part of the evening, for whoever is in the house, and its doors say nothing', () => {
    const b = at(EVENING_BUILT, 'l2', 6, 12);
    b.s.worldTick = PART_TICKS - 3;
    const ev = run(b, 6);
    expect(ev.filter((e) => e.type === 'evening')).toEqual([
      expect.objectContaining({ who: b.me, part: 1 }),
    ]);
    expect(has(ev, 'gateOpened') || has(ev, 'gateClosed')).toBe(false);
    const c = at(KEEP_BUILT, 'k1', 6, 8);
    c.s.worldTick = PART_TICKS - 3;
    expect(has(run(c, 6), 'evening')).toBe(false);
  });
});

describe('eight halls that change each other', () => {
  it('the glass turned in one hall thaws the ice in another', () => {
    const b = at(HIGH_SEAT_BUILT, 'h7', 6, 9);
    const ice = b.d.regionTile('h6', { x: 6, y: 6 });
    const slick = (): string => JSON.stringify(b.s.world!.solidAt(ice.x, ice.y));
    expect(slick()).toBeDefined();
    expect(b.isOpen('hs_thaw')).toBe(false);
    b.use('hs_mirror_a');
    b.use('hs_mirror_b');
    b.wait(5);
    expect(b.isOpen('hs_sun_lens')).toBe(true);
    b.wait(5);
    expect(b.isOpen('hs_thaw')).toBe(true);
  });

  it('the seat wants all eight seals', () => {
    const f = FIXTURES['fixture.hs_throne_door']!;
    expect(f.allOn).toHaveLength(8);
  });
});

describe('small rooms with a rule of their own', () => {
  it('a wrong dish sends the hound back to its bed', () => {
    const b = at(mini('cm3'), 'a', 6, 9);
    const bed = local(b, one(b, 'cm3_hound'));
    const byOrder = (n: number): string => `cm3_dish_${DISHES.indexOf(n as 1) + 1}`;
    b.use(byOrder(1));
    b.wait(60);
    expect(local(b, one(b, 'cm3_hound'))).not.toEqual(bed);
    b.use(byOrder(3));
    b.wait(60);
    expect(local(b, one(b, 'cm3_hound'))).toEqual(bed);
  });

  it('a cut hedge grows back, and sooner the more of them are cut', () => {
    const b = at(mini('cm4'), 'a', 6, 11);
    const g = FIXTURES['fixture.cm4_hedge']!.grows!;
    const hedges = b.fixtures('cm4_hedge');
    const cut = (n: number): number => {
      for (const h of hedges.slice(0, n)) {
        const f = comp(b, h, 'fixture');
        f.open = true;
        delete f.until;
      }
      b.wait(1);
      return comp(b, hedges[0]!, 'fixture').until! - b.s.worldTick;
    };
    const alone = cut(1);
    expect(Math.abs(alone - g.ticks)).toBeLessThan(3);
    b.wait(g.ticks + 3);
    expect(comp(b, hedges[0]!, 'fixture').open).toBeFalsy();
    expect(cut(3)).toBeLessThan(alone);
  });

  it('a step is there for whoever keeps moving, and stopping costs a tenth of Health', () => {
    const b = at(mini('cm9'), 'a', 7, 10);
    put(b, b.me, 'a', 7, 9);
    const ev = run(b, 14);
    expect(ev.find((e) => e.type === 'stepGone')).toMatchObject({
      amount: Math.ceil((full(b, b.me) * CROWN.drift.fallPct) / 100),
    });
    expect(local(b)).toEqual([7, 10]);
    comp(b, b.me, 'pools').hp = 1;
    put(b, b.me, 'a', 7, 9);
    run(b, 14);
    expect(hp(b, b.me)).toBeGreaterThanOrEqual(1);
  });

  it('the door in the Mint opens for empty hands only', () => {
    const b = at(mini('cm12'), 'a', 6, 10);
    b.wait(2);
    expect(b.isOpen('cm12_counting_door')).toBe(true);
    b.use('cm12_press');
    b.wait(2);
    expect(countItem(comp(b, b.me, 'inventory'), 'item.mint_bar')).toBe(1);
    expect(b.isOpen('cm12_counting_door')).toBe(false);
    // Somebody a dungeon away hears nothing of it.
    const door = one(b, 'cm12_counting_door');
    const p = comp(b, b.me, 'pos');
    p.x += 40 * 16 * 256;
    comp(b, b.me, 'inventory').slots.fill(null);
    const ev = run(b, 3);
    expect(comp(b, door, 'fixture').open).toBe(true);
    expect(has(ev, 'gateOpened')).toBe(false);
  });

  it('nothing these rooms lend you can be dropped, so none is ever lost', () => {
    for (const id of [
      'clock_hand_long',
      'clock_hand_short',
      'seed_root',
      'seed_vine',
      'seed_bloom',
      'mint_bar',
    ])
      expect(ITEMS[`item.${id}`]!.kept, id).toBe(true);
    const b = at(mini('cm12'), 'a', 6, 10);
    b.use('cm12_press');
    const slot = comp(b, b.me, 'inventory').slots.findIndex((s) => s?.item === 'item.mint_bar');
    expect(dropFromBag(b.s, b.me, slot)).toBe(false);
  });

  it('the two hands of the Hourglass are never out of step', () => {
    const b = at(HOURGLASS_BUILT, 's2', 11, 11);
    b.use('hg7_glass');
    b.wait(3);
    const all = query(b.s.entities, 'fixture')
      .map((e) => comp(b, e, 'fixture'))
      .filter((f) => f.kind === 'fixture.hg7_glass');
    expect(all.length).toBeGreaterThan(1);
    expect(new Set(all.map((f) => !!f.open)).size).toBe(1);
  });
});

describe('the four bosses', () => {
  it('are registered, each with a way out that is not a fight', () => {
    for (const d of CROWN_BOSSES) {
      expect(findBoss(d.id)).toBe(d);
      expect(d.objective?.steps.length, d.id).toBeGreaterThan(0);
    }
  });

  it("the Gatekeeper's Stone mends itself unless the floor nearest it goes", () => {
    const b = at(KEEP_BUILT, 'k6', 13, 13);
    tough(b);
    const id = boss(b);
    const r = GATEKEEPER_BOSS.channel!;
    lowTo(b, id, 60);
    const until = (step: string, max = r.every * 2): SimEvent[] => {
      for (let i = 0; i < max; i++) {
        const ev = run(b, 1);
        if (steps(ev, 'channel').includes(step)) return ev;
      }
      throw new Error(`no ${step}`);
    };
    until('begun');
    const low = hp(b, id);
    until('done');
    expect(hp(b, id) - low).toBeGreaterThanOrEqual(Math.ceil((full(b, id) * r.healPct) / 100));
    lowTo(b, id, 60);
    comp(b, id, 'boss').chanAt = b.s.tick;
    until('begun');
    // It stands where it is while it does it: by the first piece of floor.
    put(b, id, 'k6', 6, 6);
    b.use('kp_slab_4');
    expect(comp(b, id, 'boss').chanUntil).toBeDefined();
    put(b, id, 'k6', 6, 6);
    put(b, b.me, 'k6', 4, 4);
    const was = hp(b, id);
    b.use('kp_slab_1');
    b.wait(2);
    expect(comp(b, id, 'boss').chanUntil).toBeUndefined();
    // Its own slow mending goes on.
    expect(was - hp(b, id)).toBeGreaterThan((full(b, id) * (r.hurtPct - 1)) / 100);
    expect(comp(b, id, 'fighter').state).toBe('stagger');
  });

  it('its place in the arch is Stone 60, and then it is a wall again', () => {
    const b = at(KEEP_BUILT, 'k6', 13, 14);
    tough(b);
    const id = boss(b);
    b.use('kp_keystone');
    expect(b.isOpen('kp_keystone')).toBe(false);
    learn(b, 'stone', 60);
    b.use('kp_keystone');
    b.wait(3);
    expect(how(b, id)).toBe('objective');
  });

  it('the Drillmaster takes your statues, and pays when all three are called back', () => {
    const b = at(GARRISON_BUILT, 'e5', 11, 14);
    tough(b);
    const id = boss(b);
    const r = DRILLMASTER_BOSS.drills!;
    expect(drillTakePct(b.s, id)).toBe(100);
    const ev = run(b, r.every * 2);
    expect(steps(ev, 'drill')).toContain('taken');
    const n = takenBy(b.s, DRILLMASTER_BOSS);
    expect(n).toBeGreaterThan(0);
    expect(drillTakePct(b.s, id)).toBe(100 - n * r.guardPct);
    put(b, b.me, 'e5', 13, 12);
    comp(b, id, 'boss').drillAt = b.s.tick + 9000;
    const was = hp(b, id);
    for (const k of PARADE_BOARDS) if (dialAt(b.s, k) !== 0) b.use(k.replace('fixture.', ''));
    b.wait(2);
    expect(takenBy(b.s, DRILLMASTER_BOSS)).toBe(0);
    expect(was - hp(b, id)).toBeGreaterThanOrEqual(Math.ceil((full(b, id) * r.hurtPct) / 100));
    expect(comp(b, id, 'fighter').state).toBe('stagger');
    reload(b);
  });

  it('is dismissed by a full parade, called in order from the roll, for Leadership 60', () => {
    const b = at(GARRISON_BUILT, 'e5', 11, 14);
    tough(b);
    const id = boss(b);
    b.use('eg_roll');
    expect(b.isOpen('eg_roll')).toBe(false);
    learn(b, 'leadership', 60);
    b.use('eg_roll');
    for (const n of [1, 2, 3, 4]) b.use(`eg_call_${PARADE_ORDER.indexOf(n as 1) + 1}`);
    b.wait(3);
    expect(how(b, id)).toBe('objective');
  });

  it('the Chamberlain begins the evening again, till it has been late three times', () => {
    const b = at(EVENING_BUILT, 'l5', 12, 13);
    tough(b);
    const id = boss(b);
    const r = CHAMBERLAIN_BOSS.channel!;
    lowTo(b, id, 60);
    const said: string[] = [];
    for (let i = 0; i < r.stops!; i++) {
      comp(b, id, 'boss').chanAt = b.s.tick;
      for (let t = 0; t < 400 && comp(b, id, 'boss').chanUntil === undefined; t++) run(b, 1);
      const lever = one(b, `le_late_${i + 1}`);
      const t = b.tileOf(lever);
      Object.assign(comp(b, b.me, 'pos'), {
        x: (t.x * 16 + 8) * 256,
        y: ((t.y + 1) * 16 + 14) * 256,
      });
      for (let n = 0; n < 40 && !b.isOpen(`le_late_${i + 1}`); n++)
        said.push(
          ...steps(
            run(b, 1, () => (n % 4 === 2 ? { type: 'interact' } : { type: 'move', dir: 0 })),
            'channel',
          ),
        );
      said.push(...steps(run(b, 2), 'channel'));
    }
    expect(said).toEqual(['stopped', 'stopped', 'last']);
    const was = hp(b, id);
    comp(b, id, 'boss').chanAt = b.s.tick;
    run(b, r.every + r.ticks);
    expect(comp(b, id, 'boss').chanUntil).toBeUndefined();
    expect(hp(b, id) - was).toBeLessThan((full(b, id) * r.healPct) / 100);
  });

  it('or it is served its last course, hot, for Cooking 60', () => {
    const b = at(EVENING_BUILT, 'l5', 12, 13);
    tough(b);
    const id = boss(b);
    b.use('le_serve');
    expect(b.isOpen('le_serve')).toBe(false);
    learn(b, 'cooking', 60);
    b.use('le_range');
    expect(b.isOpen('le_range')).toBe(true);
    b.use('le_serve');
    b.wait(3);
    expect(how(b, id)).toBe('objective');
  });

  it('the Regent stands down for a night while you have its post, and for good after', () => {
    const b = at(HIGH_SEAT_BUILT, 'h9', 13, 14);
    tough(b);
    const id = boss(b);
    learn(b, 'deciphering', 60);
    learn(b, 'leadership', 60);
    b.use('hs_words');
    expect(b.isOpen('hs_words')).toBe(true);
    b.use('hs_post');
    const r = REGENT_BOSS.relieve!;
    expect(comp(b, id, 'boss').watch).toBeDefined();
    const home = comp(b, id, 'ai').home;
    const post = { x: home.x + r.post[0] * 4096, y: home.y + r.post[1] * 4096 };
    const seen: string[] = [];
    for (let i = 0; i < r.grace + r.ticks + 5 && !how(b, id); i++) {
      const p = comp(b, b.me, 'pos');
      const [dx, dy] = [post.x - p.x, post.y + 1500 - p.y];
      const off = Math.abs(dx) > 700 || Math.abs(dy) > 700;
      const dir = (Math.round(Math.atan2(dx, -dy) / (Math.PI / 4)) + 8) % 8;
      seen.push(
        ...steps(
          run(b, 1, () => (off ? { type: 'move', dir } : null)),
          'relieve',
        ),
      );
      expect(comp(b, id, 'fighter').state).not.toBe('attack');
    }
    expect(seen).toContain('pull');
    expect(seen).toContain('kept');
    expect(how(b, id)).toBe('objective');
    expect(comp(b, b.me, 'journal').flags).toContain(WATCH_FLAG);
  }, 30000);

  it('leaving the post, or striking it, ends the watch, and the words can be said again', () => {
    const b = at(HIGH_SEAT_BUILT, 'h9', 13, 14);
    tough(b);
    const id = boss(b);
    learn(b, 'deciphering', 60);
    b.use('hs_words');
    b.use('hs_post');
    put(b, b.me, 'h9', 13, 14);
    const ev = run(b, REGENT_BOSS.relieve!.grace + 5);
    expect(steps(ev, 'relieve')).toContain('lost');
    expect(comp(b, id, 'boss').watch).toBeUndefined();
    b.use('hs_post');
    expect(comp(b, id, 'boss').watch).toBeDefined();
    reload(b);
  });

  it('a shutter turned to it, with somebody behind, sends its light back', () => {
    const b = at(HIGH_SEAT_BUILT, 'h9', 13, 14);
    tough(b);
    const id = boss(b);
    const r = REGENT_BOSS.turnback!;
    for (const m of r.mirrors) expect(FIXTURES[m]!.type).toBe('switch');
    const shutter = one(b, 'hs_shutter_3');
    const aim = (): SimEvent[] => {
      put(b, id, 'h9', 12, 9);
      const c = comp(b, id, 'pos');
      const m = comp(b, shutter, 'pos');
      Object.assign(comp(b, b.me, 'pos'), {
        x: c.x + Math.round((m.x - c.x) * 1.4),
        y: c.y + Math.round((m.y - c.y) * 1.4),
      });
      comp(b, id, 'fighter').state = 'idle';
      const p = comp(b, b.me, 'pos');
      startAttack(b.s, id, r.attack, { x: p.x / 256, y: p.y / 256 });
      return run(b, 60);
    };
    expect(has(aim(), 'turnedBack')).toBe(false);
    comp(b, shutter, 'fixture').open = true;
    const was = hp(b, id);
    expect(has(aim(), 'turnedBack')).toBe(true);
    expect(was - hp(b, id)).toBeGreaterThan((full(b, id) * (r.hurtPct - 1)) / 100);
    expect(b.isOpen('hs_shutter_3')).toBe(false);
  });
});

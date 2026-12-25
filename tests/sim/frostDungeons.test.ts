import { describe, expect, it } from 'vitest';
import { FROST } from '../../src/content/balance/frost';
import { TIME } from '../../src/content/balance/time';
import {
  FROST_BOSSES,
  RAM_KING_BOSS,
  SHARDBACK_BOSS,
} from '../../src/content/regions/frostspine/bosses';
import {
  BLUE_STAIR_BUILT,
  PILGRIMS_WAY_BUILT,
  THOUSAND_STEPS_BUILT,
  UNDERSNOW_BUILT,
} from '../../src/content/world/dungeons/frostspine';
import { FS_MINIS } from '../../src/content/world/dungeons/frostspineMinis';
import { NIGHT_SONG } from '../../src/content/world/dungeons/pilgrimsWay';
import { FIXTURES } from '../../src/content/world/fixtures';
import { Terrain } from '../../src/content/world/tileset';
import { atPeace, fireTakePct, inPieces } from '../../src/sim/bossFires';
import { exposureOf } from '../../src/sim/cold';
import { startAttack } from '../../src/sim/combat/fighter';
import { hitFixtures } from '../../src/sim/systems/dungeon';
import { frostRoomsSystem } from '../../src/sim/systems/frostRooms';
import { getComp, query } from '../../src/sim/kernel/entities';
import type { SimEvent } from '../../src/sim/kernel/events';
import { deserializeState, serializeState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { blocks } from '../../src/sim/systems/collision';
import { dayPhase } from '../../src/sim/time';
import { DungeonBot, dungeonWorld } from '../support/dungeonBot';
import '../support/content';

/**
 * Frostspine's dungeons (POW-M9-05 part A): ice to slide on, warmth house by house, wind on a beat, a
 * carried flame, and the four bosses with their ways out that are not a fight.
 */
type Built = typeof BLUE_STAIR_BUILT;
const at = (d: Built, room: string, x: number, y: number): DungeonBot =>
  new DungeonBot(d, { room, at: { x, y } });
const mini = (n: string) => FS_MINIS.find((m) => m.def.id === `dungeon.${n}`)!;

function run(b: DungeonBot, ticks: number, cmd?: (i: number) => unknown): SimEvent[] {
  const seen: SimEvent[] = [];
  for (let i = 0; i < ticks; i++) {
    const c = cmd?.(i);
    stepWorld(b.s, b.me, { commands: c ? [c] : [], worldTick: b.s.worldTick + 1 } as never);
    seen.push(...b.s.events.list);
  }
  return seen;
}
const hp = (b: DungeonBot, id: number): number => getComp(b.s.entities, id, 'pools')!.hp;
const full = (b: DungeonBot, id: number): number => getComp(b.s.entities, id, 'pools')!.hpMax;
const tough = (b: DungeonBot): void => {
  const p = getComp(b.s.entities, b.me, 'pools')!;
  p.hpMax = p.hp = 100000;
};
const put = (b: DungeonBot, id: number, room: string, x: number, y: number): void => {
  const t = b.d.regionTile(room, { x, y });
  Object.assign(getComp(b.s.entities, id, 'pos')!, {
    x: (t.x * 16 + 8) * 256,
    y: (t.y * 16 + 14) * 256,
  });
};
const local = (b: DungeonBot): [number, number] => {
  const o = b.d.roomOrigin(b.room);
  return [b.tile.x - o.x, b.tile.y - o.y];
};
const light = (b: DungeonBot, kind: string, on = true): void => {
  getComp(b.s.entities, b.fixtures(kind)[0]!, 'fixture')!.open = on;
};
const boss = (b: DungeonBot): number => {
  for (let i = 0; i < 60 && !query(b.s.entities, 'boss').length; i++) b.tick();
  return query(b.s.entities, 'boss')[0]!;
};
const learn = (b: DungeonBot, skill: string, points: number): void => {
  getComp(b.s.entities, b.me, 'skills')!.points[`skill.${skill}`] = points;
};
const flags = (b: DungeonBot): string[] => getComp(b.s.entities, b.me, 'journal')!.flags;
const how = (b: DungeonBot, id: number): string | undefined =>
  getComp(b.s.entities, id, 'boss')?.resolved ?? undefined;
const has = (ev: SimEvent[], type: string): boolean => ev.some((e) => e.type === type);

describe('slick ice', () => {
  /** Every tile of a room that can be stood on, and where each slide off or over the ice lets go. */
  const sheets = [
    ...[BLUE_STAIR_BUILT, ...FS_MINIS].flatMap((d) =>
      d.spec.rooms
        .filter((r) => {
          const g = dungeonWorld(d as Built).grid;
          const o = d.roomOrigin(r.id);
          for (let y = 0; y < r.h; y++)
            for (let x = 0; x < r.w; x++)
              if (g.terrainAt(o.x + x, o.y + y, 0) === Terrain.SlickIce) return true;
          return false;
        })
        .map((r) => [d as Built, r.id, r.w, r.h] as const),
    ),
  ];

  it('is in four rooms of the Blue Stair and one of the Folly', () => {
    expect(sheets.map(([d, r]) => `${d.spec.prefix}.${r}`)).toEqual([
      'bs.b1',
      'bs.b2',
      'bs.b3',
      'bs.b4',
      'fm10.y1',
    ]);
  });

  it('never leaves anyone stuck, thawed or not', () => {
    const stuck: string[] = [];
    for (const [d, room, w, h] of sheets)
      for (const warm of [false, true]) {
        const { grid, objects } = dungeonWorld(d);
        const o = d.roomOrigin(room);
        const solid = new Set(
          objects
            .filter((f) => /lever|chain|chest|basket|post|board/.test(f.kind))
            .map((f) => `${f.tx},${f.ty}`),
        );
        const free = (x: number, y: number): boolean =>
          !blocks(grid.solidAt(x, y)) && !solid.has(`${x},${y}`);
        const thaw = objects.find((f) => f.kind === 'fixture.bs_thaw');
        const slick = (x: number, y: number): boolean =>
          grid.terrainAt(x, y, 0) === Terrain.SlickIce &&
          !(warm && thaw?.tx === x && thaw.ty === y);
        const next = (k: string): string[] => {
          const [x, y] = k.split(',').map(Number) as [number, number];
          return [
            [0, -1],
            [1, 0],
            [0, 1],
            [-1, 0],
          ].flatMap(([dx, dy]) => {
            let [a, c] = [x + dx!, y + dy!];
            if (!free(a, c)) return [];
            while (slick(a, c) && free(a + dx!, c + dy!)) [a, c] = [a + dx!, c + dy!];
            return [`${a},${c}`];
          });
        };
        const reach = (from: string): Set<string> => {
          const seen = new Set([from]);
          const q = [from];
          while (q.length)
            for (const n of next(q.pop()!)) {
              if (seen.has(n)) continue;
              seen.add(n);
              q.push(n);
            }
          return seen;
        };
        // From wherever a slide can end, some way leads back to ground that can be walked on.
        const ground: string[] = [];
        for (let y = o.y; y < o.y + h; y++)
          for (let x = o.x; x < o.x + w; x++)
            if (free(x, y) && !slick(x, y)) ground.push(`${x},${y}`);
        const stops = new Set(ground.flatMap((g) => [...reach(g)]));
        for (const s of stops) {
          const back = reach(s);
          if (!ground.some((g) => back.has(g))) stuck.push(`${d.spec.prefix}.${room} ${s} ${warm}`);
        }
      }
    expect(stuck).toEqual([]);
  });

  it('carries whoever steps out till something stops them, and thaws under a brazier', () => {
    const b = at(BLUE_STAIR_BUILT, 'b1', 4, 10);
    const ev = run(b, 60, () => ({ type: 'move', dir: 0 }));
    expect(has(ev, 'slid')).toBe(true);
    expect(local(b)[1]).toBeLessThanOrEqual(3);
    const c = at(BLUE_STAIR_BUILT, 'b3', 3, 10);
    expect(c.s.thawed).toBeUndefined();
    c.use('bs_chain');
    c.wait(2);
    expect(c.s.thawed).toHaveLength(1);
    c.use('bs_chain');
    c.wait(2);
    expect(c.s.thawed).toBeUndefined();
  });
});

describe('Undersnow: warmth, house by house', () => {
  it('is cold in every room, and warm by a hearth that burns', () => {
    const b = at(UNDERSNOW_BUILT, 'u1', 6, 5);
    expect(exposureOf(b.s, b.me)).toBeGreaterThan(0);
    b.s.frost.cold = 300;
    b.wait(60);
    expect(b.s.frost.cold).toBeGreaterThan(300);
    b.use('us_hearth_1');
    b.s.frost.cold = 300;
    b.wait(60);
    expect(b.s.frost.cold).toBeLessThan(300);
  });

  it('lets a careful hand dig quietly, and brings the roof down on a loud one', () => {
    const quiet = at(UNDERSNOW_BUILT, 'u2', 7, 6);
    quiet.use('us_drift_1');
    expect(quiet.isOpen('us_drift_1')).toBe(false);
    learn(quiet, 'delving', 30);
    quiet.use('us_drift_1');
    expect(quiet.isOpen('us_drift_1')).toBe(true);
    const loud = at(UNDERSNOW_BUILT, 'u2', 7, 6);
    tough(loud);
    const p = getComp(loud.s.entities, loud.fixtures('us_drift_1')[0]!, 'pos')!;
    const was = hp(loud, loud.me);
    hitFixtures(loud.s, 'heavy', { x: p.x / 256, y: p.y / 256 - 8 });
    frostRoomsSystem(loud.s);
    const ev = [...loud.s.events.list];
    expect(loud.isOpen('us_drift_1')).toBe(true);
    expect(has(ev, 'roofFell')).toBe(true);
    expect(was - hp(loud, loud.me)).toBeGreaterThan(was / 10);
  });

  it('keeps the bell for a real digger: no blow gets through its drift', () => {
    const b = at(UNDERSNOW_BUILT, 'u2', 3, 12);
    const p = getComp(b.s.entities, b.fixtures('us_drift_bell')[0]!, 'pos')!;
    hitFixtures(b.s, 'heavy', { x: p.x / 256, y: p.y / 256 - 8 });
    expect(b.isOpen('us_drift_bell')).toBe(false);
  });
});

describe('the carried flame', () => {
  it('goes from the shrine to a bowl, keeps its carrier warmer, and is out in water', () => {
    const b = at(PILGRIMS_WAY_BUILT, 'p1', 7, 9);
    const cold = exposureOf(b.s, b.me);
    b.use('pw_shrine_first');
    expect(b.s.flame).toBe(b.me);
    b.play(['step 6,10']);
    b.s.frost.cold = 300;
    b.wait(60);
    expect(b.s.frost.cold - 300).toBeLessThan(cold * 2 - 10);
    const c = at(PILGRIMS_WAY_BUILT, 'p3', 11, 9);
    c.s.flame = c.me;
    c.use('pw_bowl_c');
    expect(c.isOpen('pw_bowl_c')).toBe(true);
    c.play(['step 8,9']);
    expect(c.s.flame).toBeUndefined();
  });

  it('is blown out by a gust, but not behind a stone', () => {
    const b = at(PILGRIMS_WAY_BUILT, 'p2', 3, 15);
    b.s.flame = b.me;
    run(b, 200);
    expect(b.s.flame).toBeUndefined();
    const c = at(PILGRIMS_WAY_BUILT, 'p2', 9, 15);
    c.s.flame = c.me;
    run(c, 200);
    expect(c.s.flame).toBe(c.me);
  });

  it('is asked for by one door and refused by another', () => {
    const b = at(PILGRIMS_WAY_BUILT, 'p3', 4, 12);
    b.s.flame = b.me;
    b.play(['step 4,9', 'wait 5']);
    expect(b.isOpen('pw_dark_gate')).toBe(false);
    b.s.flame = undefined;
    b.wait(5);
    expect(b.isOpen('pw_dark_gate')).toBe(true);
    b.play(['step 19,9', 'wait 5']);
    expect(b.isOpen('pw_flame_gate')).toBe(false);
  });

  it('is not needed in the first cell, which only the rope line reaches', () => {
    const b = at(PILGRIMS_WAY_BUILT, 'p8', 5, 2);
    b.use('pw_song_wall');
    expect(flags(b)).toContain(NIGHT_SONG);
    expect(PILGRIMS_WAY_BUILT.def.rooms.find((r) => r.id === 'p8')!.outsideOnly).toBe(true);
  });
});

describe('the small ones', () => {
  it('the Quiet Cell asks for an hour without a step, and begins again for one', () => {
    const b = new DungeonBot(mini('fm11') as Built);
    b.play(['use fm11_chest']);
    expect(b.isOpen('fm11_chest')).toBe(false);
    b.play(['step 5,4', 'wait 2000']);
    run(b, 20, () => ({ type: 'move', dir: 2 }));
    b.play(['step 5,4', 'wait 2000', 'use fm11_chest']);
    expect(b.isOpen('fm11_chest')).toBe(false);
    b.play(['step 5,4', 'wait 3700', 'use fm11_chest']);
    expect(b.isOpen('fm11_chest')).toBe(true);
  });

  it('the Frozen Falls open by night, and by day for whoever can climb to the sluice', () => {
    const b = new DungeonBot(mini('fm8') as Built);
    const till = (p: string): void => {
      for (let i = 0; i < 100 && dayPhase(b.s.worldTick) !== p; i++)
        b.s.worldTick += TIME.ticksPerMinute;
      b.wait(3);
    };
    till('day');
    expect(dayPhase(b.s.worldTick)).toBe('day');
    expect(b.isOpen('fm8_falls')).toBe(false);
    b.play(['use fm8_rung']);
    expect(b.isOpen('fm8_sluice')).toBe(false);
    till('night');
    expect(b.isOpen('fm8_falls')).toBe(true);
    till('day');
    expect(b.isOpen('fm8_falls')).toBe(false);
  });
});

describe('the four bosses', () => {
  it('each has its dungeon, and a way out that is not a fight', () => {
    expect(FROST_BOSSES.map((x) => x.dungeon)).toEqual([
      'dungeon.blue_stair',
      'dungeon.undersnow',
      'dungeon.thousand_steps',
      'dungeon.pilgrims_way',
    ]);
    for (const x of FROST_BOSSES) expect(x.objective!.steps.length, x.id).toBeGreaterThan(0);
  });

  /** Hurts the Shardback into its second phase and steps until it breaks. */
  const broken = (b: DungeonBot): number => {
    tough(b);
    const id = boss(b);
    getComp(b.s.entities, id, 'pools')!.hp = Math.floor(full(b, id) * 0.6);
    for (let i = 0; i < 30 && !inPieces(b.s, id); i++) run(b, 1);
    expect(inPieces(b.s, id)).toBe(true);
    return id;
  };

  it('the Shardback comes apart, and mends itself with the pieces that get home', () => {
    const b = at(BLUE_STAIR_BUILT, 'b5', 13, 14);
    const id = broken(b);
    const s = SHARDBACK_BOSS.phases[1]!.shatter!;
    const was = hp(b, id);
    const ids = [...getComp(b.s.entities, id, 'boss')!.shards!.ids];
    expect(ids).toHaveLength(s.count);
    const ev = run(b, s.ticks + 5);
    expect(ev.some((e) => e.type === 'shattered' && e.step === 'whole')).toBe(true);
    const home = Math.ceil((full(b, id) * s.healPct * s.count) / 100);
    expect(hp(b, id) - was).toBeGreaterThanOrEqual(home);
    expect(hp(b, id) - was).toBeLessThan(home * 1.1);
  });

  it('the Shardback reels when every piece is caught by a brazier', () => {
    const b = at(BLUE_STAIR_BUILT, 'b5', 13, 14);
    const id = broken(b);
    light(b, 'bs_fire_1');
    const was = hp(b, id);
    const ids = [...getComp(b.s.entities, id, 'boss')!.shards!.ids];
    const ev: SimEvent[] = [];
    for (let i = 0; i < 200 && inPieces(b.s, id); i++) {
      for (const k of ids) if (getComp(b.s.entities, k, 'pos')) put(b, k, 'b5', 7, 5);
      ev.push(...run(b, 1));
    }
    expect(ev.some((e) => e.type === 'shattered' && e.step === 'melted')).toBe(true);
    expect(hp(b, id)).toBe(was);
    expect(getComp(b.s.entities, id, 'fighter')!.state).toBe('stagger');
  });

  it('a load in the middle of it all leaves the bear whole again and nobody carrying a flame', () => {
    const b = at(BLUE_STAIR_BUILT, 'b5', 13, 14);
    const id = broken(b);
    b.s.flame = b.me;
    const text = serializeState(b.s);
    const s = deserializeState(text, b.s.world);
    expect(serializeState(s)).toBe(text);
    expect(s.flame).toBeUndefined();
    s.worldTick = b.s.worldTick;
    s.region = b.s.region!;
    (b as { s: typeof s }).s = s;
    run(b, SHARDBACK_BOSS.phases[1]!.shatter!.ticks + 5);
    expect(inPieces(b.s, id)).toBe(false);
    expect(hp(b, id)).toBeGreaterThan(0);
  });

  it('the Shardback sleeps by nine lamps, for Survival 50', () => {
    const b = at(BLUE_STAIR_BUILT, 'b5', 13, 15);
    const id = boss(b);
    b.use('bs_lamp_9');
    expect(b.isOpen('bs_lamp_9')).toBe(false);
    learn(b, 'survival', 50);
    for (let n = 1; n <= 9; n++) b.use(`bs_lamp_${n}`);
    b.wait(3);
    expect(how(b, id)).toBe('objective');
    expect(flags(b)).toContain('cleared:boss.shardback');
  });

  it('the Hearthless goes to put out a fire, and is hurt most beside one', () => {
    const b = at(UNDERSNOW_BUILT, 'u6', 13, 14);
    tough(b);
    const id = boss(b);
    expect(fireTakePct(b.s, id)).toBe(80);
    light(b, 'us_fire_1');
    put(b, id, 'u6', 5, 5);
    expect(fireTakePct(b.s, id)).toBe(135);
    put(b, id, 'u6', 12, 9);
    const ev = run(b, 30 * 25);
    expect(has(ev, 'doused')).toBe(true);
    expect(b.isOpen('us_fire_1')).toBe(false);
  });

  it('the Hearthless sits down to a hot supper, for Cooking 50', () => {
    const b = at(UNDERSNOW_BUILT, 'u6', 13, 4);
    const id = boss(b);
    b.use('us_supper');
    expect(b.isOpen('us_supper')).toBe(false);
    learn(b, 'cooking', 50);
    b.play(['use us_supper', 'wait 3']);
    expect(how(b, id)).toBe('objective');
  });

  it('the Ram King pays for a charge into a pillar', () => {
    const b = at(THOUSAND_STEPS_BUILT, 't5', 2, 12);
    tough(b);
    const id = boss(b);
    // Three tiles from the pillar at (6, 12), with somebody on the far side of it.
    put(b, id, 't5', 9, 12);
    const was = hp(b, id);
    const p = getComp(b.s.entities, b.me, 'pos')!;
    startAttack(b.s, id, 'attack.ram_king_charge', { x: p.x / 256, y: p.y / 256 });
    const ev = run(b, 70);
    expect(has(ev, 'bossCrash')).toBe(true);
    expect(was - hp(b, id)).toBeGreaterThanOrEqual(
      Math.ceil((full(b, id) * RAM_KING_BOSS.crash!.hurtPct) / 100),
    );
  });

  it('the Ram King bows to whoever beats him to the bell, for Athletics 50', () => {
    const b = at(THOUSAND_STEPS_BUILT, 't5', 12, 15);
    const id = boss(b);
    learn(b, 'athletics', 50);
    // The bell alone means nothing.
    b.use('ts_crown_bell');
    expect(b.isOpen('ts_crown_bell')).toBe(false);
    b.play(['step 12,15', 'use ts_glass']);
    const from = b.ticks;
    b.play(['use ts_crown_bell', 'wait 3']);
    expect(b.ticks - from).toBeLessThan(FIXTURES['fixture.ts_glass']!.runs!);
    expect(how(b, id)).toBe('objective');
  });

  const NIGHT = (b: DungeonBot): void => {
    while (dayPhase(b.s.worldTick) === 'night') b.s.worldTick += 100;
    while (dayPhase(b.s.worldTick) !== 'night') b.s.worldTick += 100;
  };
  const five = (b: DungeonBot): void => {
    for (let n = 1; n <= 5; n++) {
      const f = getComp(b.s.entities, b.fixtures(`pw_fire_${n}`)[0]!, 'fixture')!;
      f.open = true;
      f.until = b.s.worldTick + FROST.brazierTicks;
    }
  };

  it('the Whitemane leaves whoever has all five fires burning alone, till it is hurt', () => {
    const b = at(PILGRIMS_WAY_BUILT, 'p6', 13, 17);
    tough(b);
    const id = boss(b);
    expect(atPeace(b.s, id)).toBe(false);
    five(b);
    expect(atPeace(b.s, id)).toBe(true);
    put(b, b.me, 'p6', 13, 14);
    const strikes = run(b, 200).filter((e) => e.type === 'attackStarted' && e.id === id);
    expect(strikes).toHaveLength(0);
    getComp(b.s.entities, id, 'pools')!.hp -= 10;
    expect(atPeace(b.s, id)).toBe(false);
  });

  it('the Vigil: five fires a whole night with Survival 50, then the song with Performance 50', () => {
    const b = at(PILGRIMS_WAY_BUILT, 'p6', 13, 17);
    const id = boss(b);
    learn(b, 'survival', 50);
    NIGHT(b);
    five(b);
    const seen: string[] = [];
    const watch = (n: number): void => {
      for (let i = 0; i < n; i++) {
        if (i % 600 === 0) five(b);
        b.tick();
        for (const e of b.s.events.list) if (e.type === 'nightWatch') seen.push(e.step);
      }
    };
    for (let i = 0; i < 40 && dayPhase(b.s.worldTick) === 'night'; i++) watch(1000);
    expect(seen).toEqual(['begun', 'kept']);
    expect(query(b.s.entities, 'boss')).toEqual([id]);
    expect(flags(b)).toContain('followed:creature.whitemane');
    learn(b, 'performance', 50);
    b.use('pw_song_stone');
    b.wait(3);
    expect(how(b, id)).toBeUndefined();
    flags(b).push(NIGHT_SONG);
    b.use('pw_song_stone');
    b.wait(3);
    expect(how(b, id)).toBe('objective');
    expect(flags(b)).toContain('cleared:boss.whitemane');
    // Tomorrow's has to be watched for again.
    expect(flags(b)).not.toContain('followed:creature.whitemane');
  });

  it('the Vigil breaks when a fire lies dark too long', () => {
    const b = at(PILGRIMS_WAY_BUILT, 'p6', 13, 17);
    boss(b);
    learn(b, 'survival', 50);
    NIGHT(b);
    five(b);
    b.wait(3);
    expect(b.s.nightWatch).toBeDefined();
    light(b, 'pw_fire_3', false);
    b.wait(FROST.vigil.graceTicks + 5);
    expect(b.s.nightWatch).toBeUndefined();
  });

  it("the Whitemane's roar brings the snow down, and it lies open while it digs itself out", () => {
    const b = at(PILGRIMS_WAY_BUILT, 'p6', 13, 17);
    tough(b);
    const id = boss(b);
    getComp(b.s.entities, id, 'pools')!.hp = Math.floor(full(b, id) * 0.3);
    let down = 0;
    for (let i = 0; i < 700; i++) {
      run(b, 1);
      if (getComp(b.s.entities, id, 'fighter')!.state === 'stagger') down++;
    }
    expect(down).toBeGreaterThan(50);
  });
});

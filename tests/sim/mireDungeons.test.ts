import { describe, expect, it } from 'vitest';
import { MIRE } from '../../src/content/balance/mire';
import { MIRE_BOSSES } from '../../src/content/regions/sunken_mire/bosses';
import {
  BOG_COURT_BUILT,
  QUIET_ROWS_BUILT,
  STILL_BUILT,
  WEIR_BUILT,
} from '../../src/content/world/dungeons/sunkenMire';
import { SM_MINIS } from '../../src/content/world/dungeons/sunkenMireMinis';
import { allRounds, findRound, type RoundPoint } from '../../src/content/world/rounds';
import { dealDamage } from '../../src/sim/combat/fighter';
import { spawnCreature } from '../../src/sim/combat/enemy';
import { isMarked, setMark } from '../../src/sim/courtMark';
import { give } from '../../src/sim/items';
import { getComp, query } from '../../src/sim/kernel/entities';
import { clearEvents, emit, type SimEvent } from '../../src/sim/kernel/events';
import { badWaterAt } from '../../src/sim/mireWater';
import { placeOn, roundOf, roundTicks } from '../../src/sim/rounds';
import { stepWorld } from '../../src/sim/step';
import { tapOpen } from '../../src/sim/taps';
import { brewSystem } from '../../src/sim/systems/brew';
import { dungeonSystem } from '../../src/sim/systems/dungeon';
import { blocks } from '../../src/sim/systems/collision';
import { courtMarkSystem } from '../../src/sim/systems/courtMark';
import { DungeonBot, dungeonWorld } from '../support/dungeonBot';
import '../support/content';

/**
 * Sunken Mire's dungeons (POW-M9-03 part A): pouring, the mark that is passed on, rounds that never
 * vary, one water level, and the four bosses with their ways out that are not a fight.
 */
type Built = typeof STILL_BUILT;
const at = (d: Built, room: string, x: number, y: number): DungeonBot =>
  new DungeonBot(d, { room, at: { x, y } });

/** Steps the game as it is, with nobody put down and nobody healed, and keeps what happened. */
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
const put = (b: DungeonBot, id: number, room: string, x: number, y: number): void => {
  const t = b.d.regionTile(room, { x, y });
  Object.assign(getComp(b.s.entities, id, 'pos')!, {
    x: (t.x * 16 + 8) * 256,
    y: (t.y * 16 + 14) * 256,
  });
};
const open = (b: DungeonBot, kind: string, on = true): void => {
  getComp(b.s.entities, b.fixtures(kind)[0]!, 'fixture')!.open = on;
};
const boss = (b: DungeonBot): number => {
  for (let i = 0; i < 60 && !query(b.s.entities, 'boss').length; i++) b.tick();
  return query(b.s.entities, 'boss')[0]!;
};
const HIT = {
  power: 60,
  rank: 40,
  mult: 100,
  stagger: 0,
  knock: 0,
  element: 100,
  heavy: false,
  tag: 'blades',
};
/** The creature on a round, once its spawner has made it. */
const ofRound = (b: DungeonBot, round: string): number => {
  for (let i = 0; i < 90; i++) {
    const id = query(b.s.entities, 'ai').find((x) => roundOf(b.s, x)?.id === round);
    if (id !== undefined) return id;
    run(b, 1);
  }
  throw new Error(`nobody walks ${round}`);
};
const sentry = (b: DungeonBot): number => ofRound(b, 'round.a');
const inRoom = (g: ReturnType<typeof dungeonWorld>, x: number, y: number): boolean =>
  g.grid.terrainAt(x, y, 0) !== 0;
const learn = (b: DungeonBot, skill: string, points: number): void => {
  getComp(b.s.entities, b.me, 'skills')!.points[`skill.${skill}`] = points;
};
/** A blow from one to the other, from where the striker stands. */
const hit = (b: DungeonBot, src: number, dst: number, heavy = false): void => {
  const pools = getComp(b.s.entities, dst, 'pools')!;
  // A fresh avatar has 100 Health, which one of these blows takes.
  if (dst === b.me) pools.hpMax = 1000;
  pools.hp = pools.hpMax;
  getComp(b.s.entities, dst, 'fighter')!.invuln = 0;
  const p = getComp(b.s.entities, src, 'pos')!;
  dealDamage(b.s, dst, {
    ...HIT,
    src,
    heavy,
    from: { x: p.x / 256, y: p.y / 256 },
  });
};

describe('the Still: mix and pour', () => {
  /** Pours at a lever, as the hand on it does. */
  const pour = (b: DungeonBot, kind: string): SimEvent[] => {
    clearEvents(b.s.events);
    emit(b.s.events, { type: 'poured', id: b.fixtures(kind)[0]!, who: b.me });
    brewSystem(b.s);
    return [...b.s.events.list];
  };

  it('stays down for the right mix, and lets the water go', () => {
    const b = at(STILL_BUILT, 't1', 6, 12);
    open(b, 'st_lime_1');
    expect(pour(b, 'st_pour_1').some((e) => e.type === 'brewCloud')).toBe(false);
    expect(b.isOpen('st_pour_1')).toBe(true);
    b.wait(2);
    expect(b.isOpen('st_run_1')).toBe(true);
  });

  it('goes up in a cloud for a wrong one: it shuts the taps and hurts creatures too', () => {
    const b = at(STILL_BUILT, 't2', 9, 13);
    const slime = spawnCreature(b.s, 'creature.vat_slime', 0, 0);
    put(b, slime, 't2', 8, 12);
    const far = spawnCreature(b.s, 'creature.vat_slime', 0, 0);
    put(b, far, 't2', 3, 4);
    open(b, 'st_salt_2');
    open(b, 'st_lime_2');
    expect(pour(b, 'st_pour_2').some((e) => e.type === 'brewCloud')).toBe(true);
    expect(b.isOpen('st_pour_2')).toBe(false);
    expect(tapOpen(b.s, 'fixture.st_salt_2') || tapOpen(b.s, 'fixture.st_lime_2')).toBe(false);
    const pct = (id: number): number => Math.round((hp(b, id) * 100) / full(b, id));
    expect(pct(slime)).toBeLessThanOrEqual(100 - MIRE.brew.cloudPct);
    expect(pct(b.me)).toBe(100 - MIRE.brew.cloudPct);
    expect(pct(far)).toBe(100);
  });

  it('salts the leeches out of the Dry Boot, not whoever tips the tub, and fills again', () => {
    const cellar = SM_MINIS.find((m) => m.def.id === 'dungeon.mm1')!;
    const b = new DungeonBot(cellar);
    const leech = spawnCreature(b.s, 'creature.blackleech', 0, 0);
    put(b, leech, 'c1', 4, 6);
    pour(b, 'mm1_salt');
    expect(hp(b, leech)).toBe(0);
    expect(hp(b, b.me)).toBe(full(b, b.me));
    expect(b.isOpen('mm1_salt')).toBe(true);
    b.wait(MIRE.brew.refillTicks + 2);
    expect(b.isOpen('mm1_salt')).toBe(false);
  });
});

describe('the Bog Court: a mark that is passed on', () => {
  it('bites its carrier when its time runs out', () => {
    const b = at(BOG_COURT_BUILT, 'c1', 7, 10);
    setMark(b.s, b.me);
    const was = hp(b, b.me);
    const early = run(b, MIRE.mark.ticks - 2);
    expect(early.some((e) => e.type === 'mark' && e.step === 'bit')).toBe(false);
    expect(isMarked(b.s, b.me)).toBe(true);
    const late = run(b, 4);
    expect(late.some((e) => e.type === 'mark' && e.step === 'bit')).toBe(true);
    expect(isMarked(b.s, b.me)).toBe(false);
    expect(was - hp(b, b.me)).toBe(Math.ceil((full(b, b.me) * MIRE.mark.avatarPct) / 100));
  });

  it('is held by a totem, and handed back with its whole time', () => {
    const b = at(BOG_COURT_BUILT, 'c2', 10, 9);
    setMark(b.s, b.me);
    b.wait(200);
    b.use('bc_totem_2');
    expect(b.s.mark).toBeUndefined();
    b.wait(MIRE.mark.ticks);
    b.use('bc_totem_2');
    expect(isMarked(b.s, b.me)).toBe(true);
    expect(b.s.mark!.until - b.s.tick).toBeGreaterThan(MIRE.mark.ticks - 10);
  });

  it('goes to whoever its carrier strikes, with less time left', () => {
    const b = at(BOG_COURT_BUILT, 'c2', 10, 13);
    const foe = spawnCreature(b.s, 'creature.peatman', 0, 0);
    put(b, foe, 'c2', 11, 13);
    setMark(b.s, b.me);
    clearEvents(b.s.events);
    hit(b, b.me, foe);
    courtMarkSystem(b.s);
    expect(isMarked(b.s, foe)).toBe(true);
    expect(b.s.mark!.of).toBe(MIRE.mark.passedTicks);
  });

  it('opens a gate for its carrier and for nobody else', () => {
    const b = at(BOG_COURT_BUILT, 'c1', 7, 5);
    b.wait(10);
    expect(b.isOpen('bc_gate_1')).toBe(false);
    setMark(b.s, b.me);
    b.wait(2);
    expect(b.isOpen('bc_gate_1')).toBe(true);
  });
});

describe('the Quiet Rows: rounds that never vary', () => {
  const walk = (path: readonly RoundPoint[]): string[] => {
    const out: string[] = [];
    path.forEach((p, i) => {
      const q = path[(i + 1) % path.length]!;
      const n = Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]);
      for (let k = 0; k < n; k++)
        out.push(`${p[0] + Math.sign(q[0] - p[0]) * k},${p[1] + Math.sign(q[1] - p[1]) * k}`);
    });
    return out;
  };

  it('run in straight legs over open floor, both walks from one point', () => {
    const grids = [QUIET_ROWS_BUILT, SM_MINIS.find((m) => m.def.id === 'dungeon.mm11')!].map((d) =>
      dungeonWorld(d),
    );
    expect(allRounds()).toHaveLength(9);
    for (const r of allRounds())
      for (const path of [r.path, ...(r.alt ? [r.alt.path] : [])]) {
        expect(path[0], r.id).toEqual(r.path[0]);
        path.forEach((p, i) => {
          const q = path[(i + 1) % path.length]!;
          expect(p[0] === q[0] || p[1] === q[1], `${r.id} leg ${i}`).toBe(true);
        });
        for (const t of walk(path)) {
          const [x, y] = t.split(',').map(Number) as [number, number];
          const w = grids.find((g) => g.grid.solidAt(x, y) !== undefined && inRoom(g, x, y));
          expect(w && !blocks(w.grid.solidAt(x, y)), `${r.id} at ${t}`).toBe(true);
          const lies = w!.objects.find(
            (o) => o.tx === x && o.ty === y && !o.kind.startsWith('spawner.'),
          );
          expect(lies?.kind, `${r.id} at ${t}`).toBeUndefined();
        }
      }
  });

  it('brings a Sentry to the same place at the same time, lap after lap', () => {
    const b = at(QUIET_ROWS_BUILT, 'r1', 8, 14);
    const s = sentry(b);
    const r = findRound('round.a')!;
    const lap = roundTicks(r.path);
    const where = (): string => {
      const p = getComp(b.s.entities, s, 'pos')!;
      return `${p.x},${p.y}`;
    };
    // Out of its sight for the whole of it.
    put(b, b.me, 'r1', 8, 15);
    run(b, 100);
    const first = where();
    run(b, lap);
    expect(where()).toBe(first);
    const half = placeOn(r.path, lap / 2);
    expect(half.x === placeOn(r.path, 0).x && half.y === placeOn(r.path, 0).y).toBe(false);
  });

  it('sees what is ahead of it and not what is behind', () => {
    const b = at(QUIET_ROWS_BUILT, 'r1', 8, 14);
    const s = sentry(b);
    const from = b.d.roomOrigin('r1');
    run(b, 60);
    // On the first leg it walks east along the top aisle.
    const p = getComp(b.s.entities, s, 'pos')!;
    const [x, y] = [Math.floor(p.x / 4096) - from.x, Math.floor(p.y / 4096) - from.y];
    put(b, b.me, 'r1', x - 2 < 2 ? 2 : x - 2, y);
    run(b, 1);
    expect(b.s.rounds![s]!.sees).toEqual([]);
    put(b, b.me, 'r1', x + 3, y);
    run(b, 1);
    expect(b.s.rounds![s]!.sees).toEqual([b.me]);
  });

  it('takes its other walk once the lamp is out', () => {
    const b = at(QUIET_ROWS_BUILT, 'r2', 10, 15);
    const r = findRound('round.b')!;
    expect(r.alt!.lamp).toBe('fixture.qr_lamp_2');
    open(b, 'qr_lamp_2', false);
    const ids = ofRound(b, 'round.b');
    run(b, roundTicks(r.path) + 2);
    expect(b.s.rounds![ids]!.alt).toBe(true);
  });

  it('opens the side aisle only while all three lamps are out', () => {
    const b = at(QUIET_ROWS_BUILT, 'r3', 10, 12);
    for (const l of ['a', 'b']) open(b, `qr_lamp_3${l}`, false);
    b.wait(2);
    expect(b.isOpen('qr_side_aisle')).toBe(false);
    open(b, 'qr_lamp_3c', false);
    b.wait(2);
    expect(b.isOpen('qr_side_aisle')).toBe(true);
    open(b, 'qr_lamp_3b');
    b.wait(2);
    expect(b.isOpen('qr_side_aisle')).toBe(false);
  });
});

describe('the Weir: one water level', () => {
  it('drains the races to bad water, and floats the rafts when it is high', () => {
    const b = at(WEIR_BUILT, 'w2', 10, 10);
    b.wait(2);
    expect(b.isOpen('wr_raft_1')).toBe(true);
    expect(b.isOpen('wr_race_1')).toBe(false);
    open(b, 'wr_wheel');
    b.wait(2);
    expect(b.isOpen('wr_raft_1')).toBe(false);
    expect(b.isOpen('wr_race_1')).toBe(true);
    const o = WEIR_BUILT.regionTile('w1', { x: 2, y: 4 });
    for (const [dx, dy, bad] of [
      [0, 0, true],
      [9, 1, true],
      [0, 2, false],
      [0, -1, false],
    ] as const)
      expect(badWaterAt(b.s, o.x + dx, o.y + dy), `${dx},${dy}`).toBe(bad);
  });

  it('has high water again on the next visit', () => {
    const b = at(WEIR_BUILT, 'w2', 10, 10);
    open(b, 'wr_wheel');
    const room = (to: string): void => {
      clearEvents(b.s.events);
      emit(b.s.events, { type: 'roomChanged', who: b.me, from: 'dungeon.the_weir.w2', to });
      dungeonSystem(b.s);
    };
    room('dungeon.the_weir.w1');
    expect(b.isOpen('wr_wheel')).toBe(true);
    room('none');
    expect(b.isOpen('wr_wheel')).toBe(false);
  });

  it('lets the culvert in to the loft for Delving 50 and one breath', () => {
    const without = at(WEIR_BUILT, 'w7', 8, 10);
    without.use('wr_stone');
    expect(without.isOpen('wr_stone_gate')).toBe(false);
    const b = at(WEIR_BUILT, 'w7', 8, 10);
    learn(b, 'delving', 50);
    b.play(['use wr_stone', 'wait 3', 'use wr_culvert_a', 'wait 200', 'use wr_chest_loft']);
    expect(b.isOpen('wr_chest_loft')).toBe(true);
    b.play(['use wr_culvert_b', 'wait 200', 'step 8,10']);
  });
});

describe('the four bosses', () => {
  const how = (b: DungeonBot, id: number): string | undefined =>
    getComp(b.s.entities, id, 'boss')?.resolved ?? undefined;
  const flags = (b: DungeonBot): string[] => getComp(b.s.entities, b.me, 'journal')!.flags;

  it('each has its dungeon, and a way out that is not a fight', () => {
    expect(MIRE_BOSSES.map((x) => x.dungeon)).toEqual([
      'dungeon.the_still',
      'dungeon.bog_court',
      'dungeon.quiet_rows',
      'dungeon.the_weir',
    ]);
    for (const x of MIRE_BOSSES) expect(x.objective!.steps.length, x.id).toBeGreaterThan(0);
  });

  it('Old Proof drinks an open tap, spits what it drank, and lime costs it', () => {
    const b = at(STILL_BUILT, 't5', 13, 13);
    const id = boss(b);
    open(b, 'st_tap_lime');
    const was = hp(b, id);
    const seen: SimEvent[] = [];
    for (let i = 0; i < 200 && !seen.some((e) => e.type === 'bossDrank'); i++) {
      b.tick();
      seen.push(...b.s.events.list);
    }
    expect(seen.some((e) => e.type === 'bossDrank')).toBe(true);
    expect(seen.some((e) => e.type === 'attackStarted' && e.attack === 'attack.proof_lime')).toBe(
      true,
    );
    expect(tapOpen(b.s, 'fixture.st_tap_lime')).toBe(false);
    expect(was - hp(b, id)).toBe(Math.ceil(full(b, id) * 0.06));
  });

  it('Old Proof sleeps on a draught from the bench, for Alchemy 50', () => {
    const b = at(STILL_BUILT, 't5', 12, 13);
    const id = boss(b);
    b.use('st_bench');
    expect(b.isOpen('st_bench')).toBe(false);
    learn(b, 'alchemy', 50);
    b.play(['use st_bench', 'use st_sleeper', 'wait 3']);
    expect(how(b, id)).toBe('objective');
    expect(flags(b)).toContain('cleared:boss.old_proof');
  });

  it('the Peat Judge marks with a heavy blow, and the mark bites it when it is sent back', () => {
    const b = at(BOG_COURT_BUILT, 'c6', 12, 12);
    const id = boss(b);
    clearEvents(b.s.events);
    hit(b, id, b.me);
    courtMarkSystem(b.s);
    expect(b.s.mark).toBeUndefined();
    clearEvents(b.s.events);
    hit(b, id, b.me, true);
    courtMarkSystem(b.s);
    expect(isMarked(b.s, b.me)).toBe(true);
    clearEvents(b.s.events);
    hit(b, b.me, id);
    courtMarkSystem(b.s);
    expect(isMarked(b.s, id)).toBe(true);
    const was = hp(b, id);
    b.s.tick = b.s.mark!.until;
    clearEvents(b.s.events);
    courtMarkSystem(b.s);
    expect(was - hp(b, id)).toBe(Math.ceil((full(b, id) * MIRE.mark.bossPct) / 100));
  });

  it('the Peat Judge hears the case: three finds, and Hexing 50 at the dock', () => {
    const b = at(BOG_COURT_BUILT, 'c6', 12, 13);
    const id = boss(b);
    learn(b, 'hexing', 50);
    b.play(['use bc_dock', 'wait 3']);
    expect(how(b, id)).toBeUndefined();
    for (const i of ['writ', 'seal', 'glove']) give(b.s, b.me, `item.court_${i}`, 1, 'start');
    b.wait(3);
    expect(how(b, id)).toBe('objective');
  });

  it('the Sexton turns a blow from ahead and not one from behind', () => {
    const b = at(QUIET_ROWS_BUILT, 'r5', 12, 9);
    const id = boss(b);
    const p = getComp(b.s.entities, id, 'pos')!;
    const lose = (dx: number, dy: number): number => {
      const was = hp(b, id);
      dealDamage(b.s, id, {
        ...HIT,
        src: b.me,
        from: { x: p.x / 256 + dx, y: p.y / 256 + dy },
      });
      return was - hp(b, id);
    };
    // Near the start of its round it walks east.
    const ahead = lose(20, 0);
    const behind = lose(-20, 0);
    expect(ahead).toBeGreaterThan(0);
    expect(ahead * 3).toBeLessThan(behind);
  });

  it('the Sexton goes to its place with someone of Stealth 50 a step behind it', () => {
    const b = at(QUIET_ROWS_BUILT, 'r5', 12, 9);
    const id = boss(b);
    learn(b, 'stealth', 50);
    const r = findRound('round.sexton')!;
    for (let i = 0; i < 900 && !how(b, id); i++) {
      const run0 = b.s.rounds?.[id];
      if (run0) {
        const path = run0.alt ? r.alt!.path : r.path;
        const h = placeOn(path, run0.t);
        const [dx, dy] = { 0: [0, 1.6], 2: [-1.6, 0], 4: [0, -1.6], 6: [1.6, 0] }[h.heading]!;
        Object.assign(getComp(b.s.entities, b.me, 'pos')!, {
          x: Math.round(((h.x + dx!) * 16 + 8) * 256),
          y: Math.round(((h.y + dy!) * 16 + 14) * 256),
        });
      }
      b.tick();
    }
    expect(how(b, id)).toBe('objective');
    expect(flags(b)).toContain('cleared:boss.sexton');
    // Tomorrow's has to be followed again.
    expect(flags(b)).not.toContain('followed:creature.sexton');
  });

  it('the Grey Heron strikes at ripples, and loses whoever stands still', () => {
    const b = at(WEIR_BUILT, 'w5', 9, 14);
    const id = boss(b);
    put(b, b.me, 'w5', 15, 15);
    const strikes = (ev: SimEvent[]): number =>
      ev.filter((e) => e.type === 'attackStarted' && e.id === id).length;
    put(b, b.me, 'w5', 7, 11);
    const still = run(b, 150);
    expect(strikes(still)).toBe(0);
    const moving = run(b, 150, (i) => ({ type: 'move', dir: i % 20 < 10 ? 2 : 6 }));
    expect(strikes(moving)).toBeGreaterThan(0);
  });

  it('the Grey Heron sleeps for the Long Quiet: eel, draught, a quiet hand, and the bell', () => {
    const b = at(WEIR_BUILT, 'w5', 12, 18);
    const id = boss(b);
    give(b.s, b.me, 'item.fish_fen_eel', 1, 'start');
    give(b.s, b.me, 'item.elixir_stillwater', 1, 'start');
    b.use('wr_pool');
    expect(b.isOpen('wr_pool')).toBe(false);
    learn(b, 'stealth', 50);
    b.use('wr_pool');
    expect(b.isOpen('wr_pool')).toBe(true);
    // No bell, no sleep.
    b.use('wr_bell');
    b.wait(3);
    expect(how(b, id)).toBeUndefined();
    give(b.s, b.me, 'item.drowned_bell', 1, 'start');
    b.play(['use wr_bell', 'wait 3']);
    expect(how(b, id)).toBe('objective');
    expect(flags(b)).toContain('cleared:boss.grey_heron');
    b.play(['go w6', 'go w2']);
  });
});

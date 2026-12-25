import { describe, expect, it } from 'vitest';
import { DIALOGUES, PEOPLE, REQUESTS } from '../support/content';
import { FIXTURES } from '../../src/content/world/fixtures';
import { ITEMS } from '../../src/content/items';
import { FROSTSPINE } from '../../src/content/world/regions/frostspine/spec';
import {
  FS_HEARTH_BOWL,
  FS_REQUEST_FLAGS,
  FS_REQUEST_SITES,
} from '../../src/content/pois/frostspineRequestSites';
import { FS_AUTHORED, FS_EVERY } from '../../src/content/regions/frostspine/requests/authored';
import {
  FS_THREAD_STAGES,
  FS_THREADS,
} from '../../src/content/regions/frostspine/requests/threads';
import { STAMPS } from '../../src/content/world/stamps';
import { CHUNK_TILES, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';
import { emit, type SimEvent } from '../../src/sim/kernel/events';
import { advanceTracked, type Tracked } from '../../src/sim/systems/trials';
import type { DuelRule } from '../../src/content/skills/types';
import { requestsSystem, startRequest } from '../../src/sim/systems/requests';
import { renownIn } from '../../src/sim/renown';
import { meet, playRequest, rig, standAt, state } from '../support/requestPlay';

/**
 * Frostspine's requests and Threads (POW-M9-05 part B, regions/06-frostspine section 10).
 */
const ROWS = Array.from({ length: 25 }, (_, i) => `r${i + 1}`);

describe('Frostspine requests (POW-M9-05 part B): every way of every one finishes it', () => {
  for (const a of FS_AUTHORED) {
    for (const way of a.ways) {
      it(`${a.row} ${a.title}: ${way.label}`, () => {
        playRequest(rig(a.giver), a, way.id);
      });
    }
  }
});

describe('Frostspine requests: the table', () => {
  it('is the rows of regions/06 section 10, all Frostspine Renown', () => {
    expect(FS_AUTHORED.map((a) => a.row)).toEqual(ROWS);
    expect(new Set(FS_EVERY.map((a) => a.key)).size).toBe(FS_EVERY.length);
    for (const a of FS_EVERY) {
      const def = REQUESTS[`request.${a.key}`]!;
      expect(def.kind, a.key).toBe('authored');
      expect(def.region, a.key).toBe('frostspine');
    }
  });

  it('has at least eight with a way that needs no fighting', () => {
    const quiet = FS_AUTHORED.filter((a) =>
      a.ways.some((w) => w.steps.every((s) => s.kind !== 'defeat')),
    );
    expect(quiet.length).toBeGreaterThanOrEqual(8);
  });

  it('asks only for goods the game has', () => {
    for (const a of FS_EVERY)
      for (const w of a.ways)
        for (const s of w.steps)
          if (s.kind === 'deliver' || (s.kind === 'gather' && s.item))
            expect(ITEMS[s.item!], `${a.key} ${s.item}`).toBeDefined();
  });

  it('is given by people who cannot become partners (design/13)', () => {
    for (const a of FS_EVERY) {
      expect(PEOPLE[a.giver], a.key).toBeDefined();
      expect(PEOPLE[a.giver]!.partner, `${a.key} ${a.giver}`).toBeUndefined();
    }
    for (const p of ['npc.magnus', 'npc.astrid', 'npc.jonas', 'npc.signe'])
      expect(
        FS_EVERY.some((a) => a.giver === p),
        p,
      ).toBe(false);
  });

  it('keeps titles within 24 characters and every line free of em dashes and curly quotes', () => {
    for (const a of FS_EVERY) {
      expect(a.title.length, a.key).toBeLessThanOrEqual(24);
      const all = [a.title, a.ask, ...a.ways.map((w) => w.label), ...Object.values(a.talk)].join(
        '\n',
      );
      expect(all, a.key).not.toMatch(/[—–’‘“”]/);
    }
  });

  it("puts each giver's jobs behind a work door on their greeting", () => {
    for (const npc of new Set(FS_EVERY.map((a) => a.giver))) {
      const d = DIALOGUES[npc]!;
      expect(
        d.nodes['greet']!.choices!.some((c) => c.next === 'work'),
        npc,
      ).toBe(true);
      for (const a of FS_EVERY.filter((x) => x.giver === npc))
        expect(d.nodes[`${a.key}_ask`], a.key).toBeDefined();
    }
  });

  it('raises Frostspine Renown, not Dawnmeadow', () => {
    const a = FS_AUTHORED.find((x) => x.key === 'fs_hearth_wood')!;
    const r = rig(a.giver);
    playRequest(r, a, 'logs');
    expect(renownIn(r.s, r.me, 'frostspine')).toBe(a.reward.renown);
    expect(renownIn(r.s, r.me, 'dawnmeadow')).toBe(0);
  });

  it('holds the far and weighty jobs back until Highhearth knows the player', () => {
    const a = FS_AUTHORED.find((x) => x.key === 'fs_braziers_out')!;
    const r = rig(a.giver);
    expect(startRequest(r.s, r.me, REQUESTS[`request.${a.key}`]!)).toBe(false);
    meet(r, a.requires);
    expect(startRequest(r.s, r.me, REQUESTS[`request.${a.key}`]!)).toBe(true);
  });
});

describe('Frostspine request sites', () => {
  it('stand on open ground in the baked map', () => {
    const files = bakeRegion(FROSTSPINE, STAMPS);
    const solid = (x: number, y: number): boolean => {
      const c = decodeChunk(
        files.get(
          `frostspine/chunk-${Math.floor(x / CHUNK_TILES)}-${Math.floor(y / CHUNK_TILES)}.bin`,
        ) as Uint8Array,
      );
      return c.collision[(y % CHUNK_TILES) * CHUNK_TILES + (x % CHUNK_TILES)] !== 0;
    };
    for (const site of FS_REQUEST_SITES) expect.soft(solid(site.x, site.y), site.kind).toBe(false);
  });

  it('are placed in the region spec and are fixtures', () => {
    for (const site of FS_REQUEST_SITES) {
      expect(FIXTURES[site.kind], site.kind).toBeDefined();
      expect(
        FROSTSPINE.placements.some(
          (p) => 'kind' in p && p.kind === site.kind && p.x === site.x && p.y === site.y,
        ),
        site.kind,
      ).toBe(true);
    }
  });

  it('has more spots than a job asks for, or as many', () => {
    for (const a of FS_EVERY)
      for (const w of a.ways)
        for (const o of w.steps)
          if (o.kind === 'use')
            expect(
              FS_REQUEST_SITES.filter((x) => x.kind === o.fixture).length,
              `${a.key} ${o.fixture}`,
            ).toBeGreaterThanOrEqual(o.count);
  });
});

describe('what Frostspine asks that no other region does', () => {
  const start = (key: string) => {
    const a = FS_EVERY.find((x) => x.key === key)!;
    const r = rig(a.giver);
    meet(r, a.requires);
    expect(startRequest(r.s, r.me, { ...REQUESTS[`request.${key}`]!, requires: [] })).toBe(true);
    return { a, r, id: `request.${key}` };
  };
  const send = (r: ReturnType<typeof rig>, ...evs: SimEvent[]): void => {
    for (const e of evs) {
      r.s.tick++;
      r.s.events.list.length = 0;
      emit(r.s.events, e);
      requestsSystem(r.s);
    }
  };
  const sled = (r: ReturnType<typeof rig>, run: string, ticks: number): void =>
    send(r, { type: 'sledRun', who: r.me, run, ticks, best: false });

  it('r14 takes the Long White alone, and only inside twelve seconds', () => {
    const { r, id } = start('fs_second_run');
    sled(r, 'short_drop', 200);
    sled(r, 'long_white', 361);
    expect(state(r, id)).toBe('active');
    sled(r, 'long_white', 360);
    expect(state(r, id)).toBe('ready');
  });

  it("the nine bells count a win in Bell Court's yard, each kept to its own rule", () => {
    const nine = ['bells_first_three', 'bells_middle_three', 'bells_last_three'].flatMap(
      (k) => FS_EVERY.find((a) => a.key === k)!.ways[0]!.steps,
    );
    const rules = nine.flatMap((o) => (o.kind === 'duel' ? [o] : []));
    expect(rules.reduce((n, o) => n + o.count, 0)).toBe(9);
    expect(new Set(rules.map((o) => JSON.stringify([o.rule ?? {}, o.phases ?? []]))).size).toBe(
      rules.length,
    );
    for (const o of rules) expect(o.at).toBe('bell_court.yard');
  });

  it("the Great Hearth's new flame is the hearth's own flag, set by its bowl", () => {
    const steps = FS_EVERY.find((a) => a.key === 'flame_carry')!.ways[0]!.steps;
    expect(steps).toContainEqual({ kind: 'flag', flag: FS_REQUEST_FLAGS.hearth });
    expect(FIXTURES[FS_HEARTH_BOWL]!.setsFlag).toBe(FS_REQUEST_FLAGS.hearth);
  });
});

describe('a duel kept to a rule', () => {
  const rows: [string, DuelRule, (me: number) => SimEvent][] = [
    ['untouched', { untouched: true }, (me) => hit(2, me, 'blades')],
    ['no rolling', { noDodge: true }, (me) => ({ type: 'dodgeStarted', id: me })],
    [
      'no techniques',
      { noTechnique: true },
      (me) => ({ type: 'techniqueUsed', who: me, technique: 'technique.mend' }),
    ],
    ['one weapon', { only: { weapon: 'polearms' } }, (me) => hit(me, 2, 'blades')],
  ];
  const hit = (src: number, dst: number, tag: string): SimEvent => ({
    type: 'damageDealt',
    src,
    dst,
    amount: 3,
    crit: false,
    bonus: false,
    heavy: false,
    tag,
  });
  for (const [name, rule, foul] of rows)
    it(`${name}: a broken rule spoils that duel, and the next starts clean`, () => {
      const a = FS_EVERY.find((x) => x.key === 'fs_breakfast_bout')!;
      const r = rig(a.giver);
      const back = standAt(r.s, r.me, 'bell_court.yard');
      const list: Tracked[] = [
        {
          o: { kind: 'duel', count: 1, at: 'bell_court.yard', rule },
          p: { n: 0, t0: 0 },
          done: () => {},
        },
      ];
      const feed = (...evs: SimEvent[]): void => {
        for (const e of evs) {
          r.s.tick++;
          advanceTracked(r.s, r.me, e, list);
        }
      };
      feed({ type: 'duelStarted', slot: 7 }, foul(r.me));
      feed({ type: 'duelEnded', slot: 7, result: 'player' });
      expect(list[0]!.p.n).toBe(0);
      feed({ type: 'duelStarted', slot: 7 }, { type: 'duelEnded', slot: 7, result: 'player' });
      expect(list[0]!.p.n).toBe(1);
      back();
    });
});

const stage = (key: string) => FS_EVERY.find((a) => a.key === key)!;

describe('Frostspine quest lines (POW-M9-05 part B)', () => {
  it('are all five, each a chain of stages done by the minutes the ledger counts', () => {
    expect(FS_THREADS.map((t) => t.id)).toEqual([
      'thread.new_flame',
      'thread.first_up',
      'thread.nine_bells',
      'thread.names_under_snow',
      'thread.winter_road',
    ]);
    for (const t of FS_THREADS) {
      expect(t.estMinutes, t.id).toBe(45);
      const stages = t.stages.map(stage);
      stages.forEach((a, i) => {
        expect(a.thread?.id).toBe(t.id);
        expect(a.thread?.after).toBe(i === 0 ? undefined : t.stages[i - 1]);
        expect(a.giver, a.key).toBe(t.giver);
        expect(REQUESTS[`request.${a.key}`]!.thread).toBe(t.id);
      });
      expect(stages.reduce((n, a) => n + a.estMinutes, 0)).toBe(t.estMinutes);
      const coins = stages.map((a) => a.reward.coin);
      expect(Math.max(...coins), t.id).toBe(coins[coins.length - 1]);
    }
    expect(FS_THREAD_STAGES.every((a) => a.thread)).toBe(true);
  });

  it('are given by people who cannot become partners', () => {
    for (const t of FS_THREADS) expect(PEOPLE[t.giver]!.partner, t.id).toBeUndefined();
  });

  for (const t of FS_THREADS) {
    it(`${t.title}: plays through, stage by stage, to its end`, () => {
      const r = rig(t.giver);
      for (const key of t.stages) {
        const a = stage(key);
        meet(r, a.requires);
        expect(state(r, `request.${key}`)).toBe('none');
        playRequest(r, a, a.ways[0]!.id);
      }
      for (const key of t.stages) expect(state(r, `request.${key}`)).toBe('done');
    });
  }
});

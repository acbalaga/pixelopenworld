import { describe, expect, it } from 'vitest';
import { DIALOGUES, PEOPLE, REQUESTS } from '../support/content';
import { FIXTURES } from '../../src/content/world/fixtures';
import { ITEMS } from '../../src/content/items';
import { IRONVALE } from '../../src/content/world/regions/ironvale/spec';
import { IV_TIMETABLE, railLever } from '../../src/content/world/rails/ironvale';
import { IV_REQUEST_FLAGS, IV_REQUEST_SITES } from '../../src/content/pois/ironvaleRequestSites';
import { IV_AUTHORED, IV_EVERY } from '../../src/content/regions/ironvale/requests/authored';
import { IV_THREAD_STAGES, IV_THREADS } from '../../src/content/regions/ironvale/requests/threads';
import { STAMPS } from '../../src/content/world/stamps';
import { CHUNK_TILES, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';
import { emit } from '../../src/sim/kernel/events';
import { railSignalsSystem } from '../../src/sim/systems/railSignals';
import { requestsSystem, startRequest } from '../../src/sim/systems/requests';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { renownIn } from '../../src/sim/renown';
import { journal, meet, playRequest, rig, state } from '../support/requestPlay';

/**
 * Ironvale's requests and Threads (POW-M8-08 part C2, regions/04-ironvale section 10). Rows that
 * stood on a dungeon not built yet arrived with part B2c, so none waits now.
 */
const ROWS = Array.from({ length: 25 }, (_, i) => `r${i + 1}`);
const WAITING: string[] = [];
/** Ways the harness cannot play as a player would (a parry, a blade-only streak): checked below. */
const BY_HAND = new Set(['iv_shieldwall', 'iv_teodor_bout']);

describe('Ironvale requests (POW-M8-08C2): every way of every one finishes it', () => {
  for (const a of IV_AUTHORED) {
    if (BY_HAND.has(a.key)) continue;
    for (const way of a.ways) {
      it(`${a.row} ${a.title}: ${way.label}`, () => {
        playRequest(rig(a.giver), a, way.id);
      });
    }
  }

  it('r16 counts eight parries', () => {
    const a = IV_AUTHORED.find((x) => x.key === 'iv_shieldwall')!;
    const r = rig(a.giver);
    meet(r, a.requires);
    expect(startRequest(r.s, r.me, REQUESTS[`request.${a.key}`]!)).toBe(true);
    for (let i = 0; i < 8; i++) {
      r.s.events.list.length = 0;
      expect(state(r, `request.${a.key}`), `after ${i}`).toBe('active');
      emit(r.s.events, { type: 'parried', who: r.me, src: -1 });
      requestsSystem(r.s);
    }
    expect(state(r, `request.${a.key}`)).toBe('ready');
  });
});

describe('Ironvale requests: the table', () => {
  it('is the rows of regions/04 section 10 but those waiting on a dungeon, all Ironvale Renown', () => {
    expect(IV_AUTHORED.map((a) => a.row)).toEqual(ROWS.filter((r) => !WAITING.includes(r)));
    expect(new Set(IV_EVERY.map((a) => a.key)).size).toBe(IV_EVERY.length);
    for (const a of IV_EVERY) {
      const def = REQUESTS[`request.${a.key}`]!;
      expect(def.kind, a.key).toBe('authored');
      expect(def.region, a.key).toBe('ironvale');
    }
  });

  it('has at least eight with a way that needs no fighting', () => {
    const quiet = IV_AUTHORED.filter((a) =>
      a.ways.some((w) => w.steps.every((s) => s.kind !== 'defeat')),
    );
    expect(quiet.length).toBeGreaterThanOrEqual(8);
  });

  it('asks only for goods the game has', () => {
    for (const a of IV_EVERY)
      for (const w of a.ways)
        for (const s of w.steps)
          if (s.kind === 'deliver' || (s.kind === 'gather' && s.item))
            expect(ITEMS[s.item!], `${a.key} ${s.item}`).toBeDefined();
  });

  it('is given by people who cannot become partners (design/13)', () => {
    for (const a of IV_EVERY) {
      expect(PEOPLE[a.giver], a.key).toBeDefined();
      expect(PEOPLE[a.giver]!.partner, `${a.key} ${a.giver}`).toBeUndefined();
    }
    for (const p of ['npc.hogg', 'npc.fen', 'npc.lark', 'npc.sabine'])
      expect(
        IV_EVERY.some((a) => a.giver === p),
        p,
      ).toBe(false);
  });

  it('keeps titles within 24 characters and every line free of em dashes and curly quotes', () => {
    for (const a of IV_EVERY) {
      expect(a.title.length, a.key).toBeLessThanOrEqual(24);
      const all = [a.title, a.ask, ...a.ways.map((w) => w.label), ...Object.values(a.talk)].join(
        '\n',
      );
      expect(all, a.key).not.toMatch(/[—–’‘“”]/);
    }
  });

  it("puts each giver's jobs behind a work door on their greeting", () => {
    for (const npc of new Set(IV_EVERY.map((a) => a.giver))) {
      const d = DIALOGUES[npc]!;
      expect(
        d.nodes['greet']!.choices!.some((c) => c.next === 'work'),
        npc,
      ).toBe(true);
      for (const a of IV_EVERY.filter((x) => x.giver === npc))
        expect(d.nodes[`${a.key}_ask`], a.key).toBeDefined();
    }
  });

  it('raises Ironvale Renown, not Dawnmeadow', () => {
    const a = IV_AUTHORED.find((x) => x.key === 'iv_smelter_cinders')!;
    const r = rig(a.giver);
    playRequest(r, a, 'coal');
    expect(renownIn(r.s, r.me, 'ironvale')).toBe(a.reward.renown);
    expect(renownIn(r.s, r.me, 'dawnmeadow')).toBe(0);
  });

  it('holds the far and weighty jobs back until Anvil Rest knows the player', () => {
    const a = IV_AUTHORED.find((x) => x.key === 'iv_pass_visitor')!;
    const r = rig(a.giver);
    expect(startRequest(r.s, r.me, REQUESTS[`request.${a.key}`]!)).toBe(false);
    meet(r, a.requires);
    expect(startRequest(r.s, r.me, REQUESTS[`request.${a.key}`]!)).toBe(true);
  });
});

describe('Ironvale request sites', () => {
  it('stand on open ground in the baked map', () => {
    const files = bakeRegion(IRONVALE, STAMPS);
    const solid = (x: number, y: number): boolean => {
      const c = decodeChunk(
        files.get(
          `ironvale/chunk-${Math.floor(x / CHUNK_TILES)}-${Math.floor(y / CHUNK_TILES)}.bin`,
        ) as Uint8Array,
      );
      return c.collision[(y % CHUNK_TILES) * CHUNK_TILES + (x % CHUNK_TILES)] !== 0;
    };
    for (const site of IV_REQUEST_SITES) expect.soft(solid(site.x, site.y), site.kind).toBe(false);
  });

  it('are placed in the region spec and are fixtures', () => {
    for (const site of IV_REQUEST_SITES) {
      expect(FIXTURES[site.kind], site.kind).toBeDefined();
      expect(
        IRONVALE.placements.some(
          (p) => 'kind' in p && p.kind === site.kind && p.x === site.x && p.y === site.y,
        ),
        site.kind,
      ).toBe(true);
    }
  });

  it('the inn song asks for Performance 30 at dusk', () => {
    expect(FIXTURES['fixture.iv_req_inn_song']!.secret).toMatchObject({
      flag: IV_REQUEST_FLAGS.innSong,
      phases: ['dusk'],
      need: { skill: 'skill.performance', points: 30 },
    });
  });
});

describe("Jory's timetable (r10)", () => {
  /** Stands every junction's lever in the world, set to `open`, and throws the last one. */
  function setLevers(open: (node: string) => boolean) {
    const a = IV_AUTHORED.find((x) => x.key === 'iv_signals')!;
    const r = rig(a.giver);
    r.s.region = 'ironvale';
    const ids = Object.keys(IV_TIMETABLE).map((node, i) => {
      const id = spawnFixture(r.s, railLever(node), 40 + i * 2, 40);
      r.s.entities.comps.fixture[id]!.open = open(node);
      return id;
    });
    return { r, a, last: ids[ids.length - 1]! };
  }
  const fire = (r: ReturnType<typeof rig>, id: number): void => {
    r.s.events.list.length = 0;
    emit(r.s.events, { type: 'railLever', id, who: r.me, branch: true });
    railSignalsSystem(r.s);
  };

  it('sets the flag only when every lever stands as the timetable has it', () => {
    const { r, a, last } = setLevers((n) => !IV_TIMETABLE[n]);
    expect(startRequest(r.s, r.me, REQUESTS[`request.${a.key}`]!)).toBe(true);
    fire(r, last);
    expect(journal(r).flags).not.toContain(IV_REQUEST_FLAGS.signals);
    for (const node of Object.keys(IV_TIMETABLE))
      for (const id of Object.keys(r.s.entities.comps.fixture))
        if (r.s.entities.comps.fixture[Number(id)]?.kind === railLever(node))
          r.s.entities.comps.fixture[Number(id)]!.open = IV_TIMETABLE[node]!;
    fire(r, last);
    expect(journal(r).flags).toContain(IV_REQUEST_FLAGS.signals);
  });

  it('does nothing while the request is not under way', () => {
    const { r, last } = setLevers((n) => IV_TIMETABLE[n]!);
    fire(r, last);
    expect(journal(r).flags).not.toContain(IV_REQUEST_FLAGS.signals);
  });
});

const stage = (key: string) => IV_EVERY.find((a) => a.key === key)!;

describe('Ironvale Threads (POW-M8-08C2)', () => {
  it('are all five, each a chain of stages done by the minutes the ledger counts', () => {
    expect(IV_THREADS.map((t) => t.id)).toEqual([
      'thread.own_shaft',
      'thread.union_oath',
      'thread.fire_number_nine',
      'thread.lost_line',
      'thread.masters_anvil',
    ]);
    for (const t of IV_THREADS) {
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
    expect(IV_THREAD_STAGES.every((a) => a.thread)).toBe(true);
  });

  it('are given by people who cannot become partners', () => {
    for (const t of IV_THREADS) expect(PEOPLE[t.giver]!.partner, t.id).toBeUndefined();
  });

  for (const t of IV_THREADS) {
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

  it('t1 starts on an Ironvale claim and ends on the first ore a Routine puts in its crate', () => {
    expect(stage('shaft_lease').ways[0]!.steps).toEqual([
      { kind: 'flag', flag: 'claimed:ironvale' },
    ]);
    expect(stage('shaft_hands').ways[0]!.steps).toEqual([
      { kind: 'flag', flag: 'claimYield:ironvale' },
    ]);
  });
});

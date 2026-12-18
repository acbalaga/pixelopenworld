import { describe, expect, it } from 'vitest';
import { DIALOGUES, PEOPLE, REQUESTS } from '../support/content';
import { FIXTURES } from '../../src/content/world/fixtures';
import { SALTREACH } from '../../src/content/world/regions/saltreach/spec';
import { SR_REQUEST_FLAGS, SR_REQUEST_SITES } from '../../src/content/pois/saltreachRequestSites';
import { SR_AUTHORED, SR_EVERY } from '../../src/content/regions/saltreach/requests/authored';
import { SR_THREAD_STAGES, SR_THREADS } from '../../src/content/regions/saltreach/requests/threads';
import { STAMPS } from '../../src/content/world/stamps';
import { CHUNK_TILES, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';
import { SR_SINGULAR_SITES } from '../../src/content/pois/saltreachSingularSites';
import { startRequest } from '../../src/sim/systems/requests';
import { renownIn } from '../../src/sim/renown';
import { journal, meet, playRequest, rig, state } from '../support/requestPlay';

/** The rows of regions/03 section 10's request table. Row r20 waits for the buy orders (part C2c). */
const ROWS = Array.from({ length: 25 }, (_, i) => `r${i + 1}`).filter((r) => r !== 'r20');

describe('Saltreach requests (POW-M8-06C2): every way of every one finishes it', () => {
  for (const a of SR_AUTHORED) {
    for (const way of a.ways) {
      it(`${a.row} ${a.title}: ${way.label}`, () => {
        const night = way.steps.some(
          (s) => (s.kind === 'defeat' || s.kind === 'gather') && s.phases?.includes('night'),
        );
        const dawn = way.steps.some((s) => s.kind === 'gather' && s.phases?.includes('dawn'));
        playRequest(rig(a.giver, night || dawn), a, way.id);
      });
    }
  }
});

describe('Saltreach requests: the table', () => {
  it('is the rows of regions/03 section 10 (all but r20), one request each, all Saltreach Renown', () => {
    expect(SR_AUTHORED.map((a) => a.row)).toEqual(ROWS);
    expect(new Set(SR_EVERY.map((a) => a.key)).size).toBe(SR_EVERY.length);
    for (const a of SR_EVERY) {
      const def = REQUESTS[`request.${a.key}`]!;
      expect(def.kind, a.key).toBe('authored');
      expect(def.region, a.key).toBe('saltreach');
    }
  });

  it('has at least eight with a way that needs no fighting', () => {
    const quiet = SR_AUTHORED.filter((a) =>
      a.ways.some((w) => w.steps.every((s) => s.kind !== 'defeat')),
    );
    expect(quiet.length).toBeGreaterThanOrEqual(8);
  });

  it('is given by people who cannot become partners (design/13)', () => {
    for (const a of SR_EVERY) {
      expect(PEOPLE[a.giver], a.key).toBeDefined();
      expect(PEOPLE[a.giver]!.partner, `${a.key} ${a.giver}`).toBeUndefined();
    }
    for (const p of ['npc.dagny', 'npc.perrin', 'npc.sprat', 'npc.iona'])
      expect(
        SR_EVERY.some((a) => a.giver === p),
        p,
      ).toBe(false);
  });

  it('keeps titles within 24 characters and every line free of em dashes and curly quotes', () => {
    for (const a of SR_EVERY) {
      expect(a.title.length, a.key).toBeLessThanOrEqual(24);
      const all = [a.title, a.ask, ...a.ways.map((w) => w.label), ...Object.values(a.talk)].join(
        '\n',
      );
      expect(all, a.key).not.toMatch(/[—–’‘“”]/);
    }
  });

  it("puts each giver's jobs behind a work door on their greeting", () => {
    for (const npc of new Set(SR_EVERY.map((a) => a.giver))) {
      const d = DIALOGUES[npc]!;
      expect(
        d.nodes['greet']!.choices!.some((c) => c.next === 'work'),
        npc,
      ).toBe(true);
      for (const a of SR_EVERY.filter((x) => x.giver === npc)) {
        expect(d.nodes[`${a.key}_ask`], a.key).toBeDefined();
        expect(
          d.entries.some((e) => e.node === `${a.key}_report`),
          a.key,
        ).toBe(true);
      }
      for (const [id, n] of Object.entries(d.nodes))
        if (/^work\d*$/.test(id))
          expect(
            n.choices!.filter((c) => c.text.endsWith('_remind')).length,
            npc,
          ).toBeLessThanOrEqual(3);
    }
  });

  it('raises Saltreach Renown, not Dawnmeadow', () => {
    const a = SR_AUTHORED.find((x) => x.key === 'sr_pitch')!;
    const r = rig(a.giver);
    playRequest(r, a, 'pitch');
    expect(renownIn(r.s, r.me, 'saltreach')).toBe(a.reward.renown);
    expect(renownIn(r.s, r.me, 'dawnmeadow')).toBe(0);
  });

  it('holds the far and weighty jobs back until Port Brine knows the player', () => {
    const a = SR_AUTHORED.find((x) => x.key === 'sr_cliff_visitor')!;
    const r = rig(a.giver);
    expect(startRequest(r.s, r.me, REQUESTS[`request.${a.key}`]!)).toBe(false);
    meet(r, a.requires);
    expect(startRequest(r.s, r.me, REQUESTS[`request.${a.key}`]!)).toBe(true);
  });
});

describe('Saltreach request sites', () => {
  it('stand on open ground in the baked map', () => {
    const files = bakeRegion(SALTREACH, STAMPS);
    const solid = (x: number, y: number): boolean => {
      const c = decodeChunk(
        files.get(
          `saltreach/chunk-${Math.floor(x / CHUNK_TILES)}-${Math.floor(y / CHUNK_TILES)}.bin`,
        ) as Uint8Array,
      );
      return c.collision[(y % CHUNK_TILES) * CHUNK_TILES + (x % CHUNK_TILES)] !== 0;
    };
    for (const site of [...SR_REQUEST_SITES, ...SR_SINGULAR_SITES])
      expect.soft(solid(site.x, site.y), site.kind).toBe(false);
  });

  it('are placed in the region spec and are fixtures', () => {
    for (const site of SR_REQUEST_SITES) {
      expect(FIXTURES[site.kind], site.kind).toBeDefined();
      expect(
        SALTREACH.placements.some(
          (p) => 'kind' in p && p.kind === site.kind && p.x === site.x && p.y === site.y,
        ),
        site.kind,
      ).toBe(true);
    }
  });

  it('set the flag the shanty request waits on, at dusk, with the skill it asks for', () => {
    expect(FIXTURES['fixture.sr_req_pier_song']!.secret).toMatchObject({
      flag: SR_REQUEST_FLAGS.pierSong,
      phases: ['dusk'],
      need: { skill: 'skill.performance' },
    });
  });
});

const stage = (key: string) => SR_EVERY.find((a) => a.key === key)!;

describe('Saltreach Threads (POW-M8-06C2b)', () => {
  it('are t1 to t5, each a chain of stages done by the minutes the ledger counts', () => {
    expect(SR_THREADS.map((t) => t.id)).toEqual([
      'thread.first_keel',
      'thread.light_goes_out',
      'thread.ledger_seat',
      'thread.merrow_wreck',
      'thread.keepers_shanty',
    ]);
    for (const t of SR_THREADS) {
      expect(t.estMinutes, t.id).toBe(45);
      const stages = t.stages.map(stage);
      stages.forEach((a, i) => {
        expect(a.thread?.id).toBe(t.id);
        expect(a.thread?.after).toBe(i === 0 ? undefined : t.stages[i - 1]);
        expect(a.giver, a.key).toBe(t.giver);
        expect(REQUESTS[`request.${a.key}`]!.thread).toBe(t.id);
        expect(REQUESTS[`request.${a.key}`]!.region).toBe('saltreach');
      });
      expect(stages.reduce((n, a) => n + a.estMinutes, 0)).toBe(t.estMinutes);
      const coins = stages.map((a) => a.reward.coin);
      expect(Math.max(...coins), t.id).toBe(coins[coins.length - 1]);
    }
    expect(SR_THREAD_STAGES.every((a) => a.thread)).toBe(true);
  });

  it('are given by people who cannot become partners', () => {
    for (const t of SR_THREADS) expect(PEOPLE[t.giver]!.partner, t.id).toBeUndefined();
  });

  it('offer a stage only once the stage before it is done', () => {
    for (const t of SR_THREADS) {
      const r = rig(t.giver);
      const [first, second] = t.stages.map((k) => REQUESTS[`request.${k}`]!);
      meet(r, stage(t.stages[0]!).requires);
      meet(r, stage(t.stages[1]!).requires);
      expect(startRequest(r.s, r.me, second!), `${t.id} second early`).toBe(false);
      expect(startRequest(r.s, r.me, first!)).toBe(true);
      expect(startRequest(r.s, r.me, second!), `${t.id} second while first is open`).toBe(false);
      void journal(r);
    }
  });

  for (const t of SR_THREADS) {
    it(`${t.title}: plays through, stage by stage, to its end`, () => {
      const night = t.stages.some((k) =>
        stage(k).ways.some((w) =>
          w.steps.some((s) => (s.kind === 'defeat' || s.kind === 'carry') && s.phases),
        ),
      );
      const r = rig(t.giver, night);
      for (const key of t.stages) {
        const a = stage(key);
        meet(r, a.requires);
        expect(state(r, `request.${key}`)).toBe('none');
        playRequest(r, a, a.ways[0]!.id);
      }
      for (const key of t.stages) expect(state(r, `request.${key}`)).toBe('done');
    });
  }

  it('t1 waits on a skiff really built, and on the beach at the Twins', () => {
    const run = stage('keel_run');
    const flags = run.ways[0]!.steps.map((s) => (s.kind === 'flag' ? s.flag : ''));
    expect(flags).toEqual(['boat.built.skiff', SR_REQUEST_FLAGS.maiden]);
  });
});

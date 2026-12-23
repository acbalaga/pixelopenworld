import { describe, expect, it } from 'vitest';
import { DIALOGUES, PEOPLE, REQUESTS } from '../support/content';
import { FIXTURES } from '../../src/content/world/fixtures';
import { WHISPERWOOD } from '../../src/content/world/regions/whisperwood/spec';
import {
  WW_REQUEST_FLAGS,
  WW_REQUEST_SITES,
  WW_RING_CARVINGS,
} from '../../src/content/pois/whisperwoodRequestSites';
import { WW_AUTHORED, WW_EVERY } from '../../src/content/regions/whisperwood/requests/authored';
import {
  WW_THREAD_STAGES,
  WW_THREADS,
} from '../../src/content/regions/whisperwood/requests/threads';
import { startRequest } from '../../src/sim/systems/requests';
import { renownIn } from '../../src/sim/renown';
import { journal, meet, playRequest, rig, state } from '../support/requestPlay';

const stage = (key: string) => WW_EVERY.find((a) => a.key === key)!;

/** The rows of regions/02 section 10's request table. */
const ROWS = Array.from({ length: 25 }, (_, i) => `r${i + 1}`);

describe('Whisperwood requests (POW-M8-03C2): every way of every one finishes it', () => {
  for (const a of WW_AUTHORED) {
    for (const way of a.ways) {
      it(`${a.row} ${a.title}: ${way.label}`, () => {
        const night = way.steps.some((s) => s.kind === 'defeat' && s.phases);
        playRequest(rig(a.giver, night), a, way.id);
      });
    }
  }
});

describe('Whisperwood requests: the table', () => {
  it('is the 25 rows of regions/02 section 10, one request each, all Whisperwood Renown', () => {
    expect(WW_AUTHORED.map((a) => a.row)).toEqual(ROWS);
    expect(new Set(WW_EVERY.map((a) => a.key)).size).toBe(WW_EVERY.length);
    for (const a of WW_EVERY) {
      const def = REQUESTS[`request.${a.key}`]!;
      expect(def.kind, a.key).toBe('authored');
      expect(def.region, a.key).toBe('whisperwood');
    }
  });

  it('has at least eight with a way that needs no fighting', () => {
    const quiet = WW_AUTHORED.filter((a) =>
      a.ways.some((w) => w.steps.every((s) => s.kind !== 'defeat')),
    );
    expect(quiet.length).toBeGreaterThanOrEqual(8);
  });

  it('is given by people who cannot become partners (design/13), as the owner chose on #257', () => {
    for (const a of WW_EVERY) {
      expect(PEOPLE[a.giver], a.key).toBeDefined();
      expect(PEOPLE[a.giver]!.partner, `${a.key} ${a.giver}`).toBeUndefined();
    }
    // The four partner-eligible people of section 9 give nothing.
    for (const p of ['npc.pim', 'npc.wynn', 'npc.hale', 'npc.tansy'])
      expect(
        WW_EVERY.some((a) => a.giver === p),
        p,
      ).toBe(false);
  });

  it('keeps titles within 24 characters and every line free of em dashes and curly quotes', () => {
    for (const a of WW_EVERY) {
      expect(a.title.length, a.key).toBeLessThanOrEqual(24);
      const all = [a.title, a.ask, ...a.ways.map((w) => w.label), ...Object.values(a.talk)].join(
        '\n',
      );
      expect(all, a.key).not.toMatch(/[—–’‘“”]/);
    }
  });

  it("puts each giver's jobs behind a work door on their greeting", () => {
    for (const npc of new Set(WW_EVERY.map((a) => a.giver))) {
      const d = DIALOGUES[npc]!;
      expect(
        d.nodes['greet']!.choices!.some((c) => c.next === 'work'),
        npc,
      ).toBe(true);
      for (const a of WW_EVERY.filter((x) => x.giver === npc)) {
        expect(d.nodes[`${a.key}_ask`], a.key).toBeDefined();
        expect(
          d.entries.some((e) => e.node === `${a.key}_report`),
          a.key,
        ).toBe(true);
      }
      // Three jobs a page: an offer or a reminder each (never both), more, and goodbye.
      for (const [id, n] of Object.entries(d.nodes))
        if (/^work\d*$/.test(id))
          expect(
            n.choices!.filter((c) => c.text.endsWith('_remind')).length,
            npc,
          ).toBeLessThanOrEqual(3);
    }
  });

  it('raises Whisperwood Renown, not Dawnmeadow', () => {
    const a = WW_AUTHORED.find((x) => x.key === 'ww_bridge_planks')!;
    const r = rig(a.giver);
    playRequest(r, a, 'planks');
    expect(renownIn(r.s, r.me, 'whisperwood')).toBe(a.reward.renown);
    expect(renownIn(r.s, r.me, 'dawnmeadow')).toBe(0);
  });

  it('holds the far and weighty jobs back until Mossgate knows the player', () => {
    const a = WW_AUTHORED.find((x) => x.key === 'ww_sinks_visitor')!;
    const r = rig(a.giver);
    expect(startRequest(r.s, r.me, REQUESTS[`request.${a.key}`]!)).toBe(false);
    meet(r, a.requires);
    expect(startRequest(r.s, r.me, REQUESTS[`request.${a.key}`]!)).toBe(true);
  });
});

describe('Whisperwood request sites', () => {
  it('are placed in the region spec and are fixtures', () => {
    for (const site of WW_REQUEST_SITES) {
      expect(FIXTURES[site.kind], site.kind).toBeDefined();
      expect(
        WHISPERWOOD.placements.some(
          (p) => 'kind' in p && p.kind === site.kind && p.x === site.x && p.y === site.y,
        ),
        site.kind,
      ).toBe(true);
    }
    expect(WW_RING_CARVINGS.every((k) => FIXTURES[k]?.type === 'tablet')).toBe(true);
  });

  it('set the flags the requests wait on, with the skill each asks for', () => {
    const vigil = (kind: string) => FIXTURES[kind]!.secret!;
    expect(vigil('fixture.ww_req_crown')).toMatchObject({
      flag: WW_REQUEST_FLAGS.crown,
      phases: ['night'],
      need: { skill: 'skill.stealth' },
    });
    expect(vigil('fixture.ww_req_yew').flag).toBe(WW_REQUEST_FLAGS.yew);
    expect(vigil('fixture.ww_req_stave')).toMatchObject({
      flag: WW_REQUEST_FLAGS.stave,
      need: { skill: 'skill.logging' },
    });
  });
});

describe('Whisperwood Threads (POW-M8-03C2)', () => {
  it('are all five, each a chain of stages done by the minutes the ledger counts', () => {
    expect(WW_THREADS.map((t) => t.id)).toEqual([
      'thread.root_walk',
      'thread.wardens_oath',
      'thread.bowyers_yew',
      // The Mapmaker's Road came with the places of interest (POW-M8-03C3).
      'thread.mapmakers_road',
      // Silk and Salt came with the regions joined (POW-M8-10).
      'thread.silk_and_salt',
    ]);
    for (const t of WW_THREADS) {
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
    expect(WW_THREAD_STAGES.every((a) => a.thread)).toBe(true);
  });

  it('offer a stage only once the stage before it is done', () => {
    for (const t of WW_THREADS) {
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

  for (const t of WW_THREADS) {
    it(`${t.title}: plays through, stage by stage, to its end`, () => {
      const night = t.stages.some((k) =>
        stage(k).ways.some((w) =>
          w.steps.some((s) => (s.kind === 'defeat' || s.kind === 'carry') && s.phases),
        ),
      );
      const r = rig(t.giver, night);
      for (const key of t.stages) {
        const a = stage(key);
        expect(state(r, `request.${key}`)).toBe('none');
        playRequest(r, a, a.ways[0]!.id);
      }
      for (const key of t.stages) expect(state(r, `request.${key}`)).toBe('done');
    });
  }
});

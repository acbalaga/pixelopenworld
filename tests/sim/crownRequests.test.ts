import { describe, expect, it } from 'vitest';
import { DIALOGUES, PEOPLE, REQUESTS } from '../support/content';
import { FIXTURES } from '../../src/content/world/fixtures';
import { ITEMS } from '../../src/content/items';
import { CROWN } from '../../src/content/world/regions/crown/spec';
import { CR_REQUEST_SITES, CR_SITES } from '../../src/content/pois/crownRequestSites';
import { CR_AUTHORED, CR_EVERY } from '../../src/content/regions/crown/requests/authored';
import { CR_THREAD_STAGES, CR_THREADS } from '../../src/content/regions/crown/requests/threads';
import { CAMP_STEPS } from '../../src/content/world/crownFixtures';
import { STAMPS } from '../../src/content/world/stamps';
import { CHUNK_TILES, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';
import { isPresent } from '../../src/sim/fixturePresent';
import { startRequest } from '../../src/sim/systems/requests';
import { renownIn } from '../../src/sim/renown';
import { meet, playRequest, rig, state } from '../support/requestPlay';

/**
 * The Crown's requests and Threads (POW-M9-08, regions/08-the-crown section 10).
 */
const ROWS = Array.from({ length: 16 }, (_, i) => `r${i + 1}`);

describe('Crown requests (POW-M9-08): every way of every one finishes it', () => {
  for (const a of CR_AUTHORED) {
    for (const way of a.ways) {
      it(`${a.row} ${a.title}: ${way.label}`, () => {
        playRequest(rig(a.giver), a, way.id);
      });
    }
  }
});

describe('Crown requests: the table', () => {
  it('is the rows of regions/08 section 10, all Crown Renown', () => {
    expect(CR_AUTHORED.map((a) => a.row)).toEqual(ROWS);
    expect(new Set(CR_EVERY.map((a) => a.key)).size).toBe(CR_EVERY.length);
    for (const a of CR_EVERY) {
      const def = REQUESTS[`request.${a.key}`]!;
      expect(def.kind, a.key).toBe('authored');
      expect(def.region, a.key).toBe('crown');
    }
  });

  it('has a way that needs no fighting for all but three', () => {
    const fights = CR_AUTHORED.filter((a) =>
      a.ways.every((w) => w.steps.some((s) => s.kind === 'defeat')),
    );
    expect(fights.map((a) => a.row)).toEqual(['r2', 'r11', 'r16']);
  });

  it('asks only for goods the game has', () => {
    for (const a of CR_EVERY)
      for (const w of a.ways)
        for (const s of w.steps)
          if (s.kind === 'deliver' || (s.kind === 'gather' && s.item))
            expect(ITEMS[s.item!], `${a.key} ${s.item}`).toBeDefined();
  });

  it('is given by people who cannot become partners (design/13)', () => {
    for (const a of CR_EVERY) {
      expect(PEOPLE[a.giver], a.key).toBeDefined();
      expect(PEOPLE[a.giver]!.partner, `${a.key} ${a.giver}`).toBeUndefined();
    }
    for (const p of ['npc.maud', 'npc.roswell'])
      expect(
        CR_EVERY.some((a) => a.giver === p),
        p,
      ).toBe(false);
  });

  it('keeps titles within 24 characters and every line free of em dashes and curly quotes', () => {
    for (const a of CR_EVERY) {
      expect(a.title.length, a.key).toBeLessThanOrEqual(24);
      const all = [a.title, a.ask, ...a.ways.map((w) => w.label), ...Object.values(a.talk)].join(
        '\n',
      );
      expect(all, a.key).not.toMatch(/[—–’‘“”]/);
    }
  });

  it("puts each giver's jobs behind a work door on their greeting", () => {
    for (const npc of new Set(CR_EVERY.map((a) => a.giver))) {
      const d = DIALOGUES[npc]!;
      expect(
        d.nodes['greet']!.choices!.some((c) => c.next === 'work'),
        npc,
      ).toBe(true);
      for (const a of CR_EVERY.filter((x) => x.giver === npc))
        expect(d.nodes[`${a.key}_ask`], a.key).toBeDefined();
    }
  });

  it('raises Crown Renown, not Dawnmeadow', () => {
    const a = CR_AUTHORED.find((x) => x.key === 'cr_pears_in_apron')!;
    const r = rig(a.giver);
    playRequest(r, a, 'pears');
    expect(renownIn(r.s, r.me, 'crown')).toBe(a.reward.renown);
    expect(renownIn(r.s, r.me, 'dawnmeadow')).toBe(0);
  });

  it('holds the far and weighty jobs back until the hermits know the player', () => {
    const a = CR_AUTHORED.find((x) => x.key === 'cr_off_the_roof')!;
    const r = rig(a.giver);
    expect(startRequest(r.s, r.me, REQUESTS[`request.${a.key}`]!)).toBe(false);
    meet(r, a.requires);
    expect(startRequest(r.s, r.me, REQUESTS[`request.${a.key}`]!)).toBe(true);
  });
});

describe('Crown request sites', () => {
  it('stand on open ground in the baked map', () => {
    const files = bakeRegion(CROWN, STAMPS);
    const solid = (x: number, y: number): boolean => {
      const c = decodeChunk(
        files.get(
          `crown/chunk-${Math.floor(x / CHUNK_TILES)}-${Math.floor(y / CHUNK_TILES)}.bin`,
        ) as Uint8Array,
      );
      return c.collision[(y % CHUNK_TILES) * CHUNK_TILES + (x % CHUNK_TILES)] !== 0;
    };
    for (const site of CR_REQUEST_SITES) expect.soft(solid(site.x, site.y), site.kind).toBe(false);
  });

  it('are placed in the region spec and are fixtures', () => {
    for (const site of CR_REQUEST_SITES) {
      expect(FIXTURES[site.kind], site.kind).toBeDefined();
      expect(
        CROWN.placements.some(
          (p) => 'kind' in p && p.kind === site.kind && p.x === site.x && p.y === site.y,
        ),
        site.kind,
      ).toBe(true);
    }
  });

  it('has more spots than a job asks for, or as many', () => {
    for (const a of CR_EVERY)
      for (const w of a.ways)
        for (const o of w.steps)
          if (o.kind === 'use')
            expect(
              CR_REQUEST_SITES.filter((x) => x.kind === o.fixture).length,
              `${a.key} ${o.fixture}`,
            ).toBeGreaterThanOrEqual(o.count);
  });
});

const stage = (key: string) => CR_EVERY.find((a) => a.key === key)!;

describe('Crown quest lines (POW-M9-08)', () => {
  it('are all four, each a chain of stages done by the minutes the ledger counts', () => {
    expect(CR_THREADS.map((t) => t.id)).toEqual([
      'thread.fire_in_middle',
      'thread.off_duty',
      'thread.same_stone',
      'thread.eleven_home',
    ]);
    for (const t of CR_THREADS) {
      expect(t.estMinutes, t.id).toBeGreaterThanOrEqual(50);
      expect(t.estMinutes, t.id).toBeLessThanOrEqual(60);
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
    expect(CR_THREAD_STAGES.every((a) => a.thread)).toBe(true);
  });

  it('are given by people who cannot become partners', () => {
    for (const t of CR_THREADS) expect(PEOPLE[t.giver]!.partner, t.id).toBeUndefined();
  });

  for (const t of CR_THREADS) {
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

  it('The Fire in the Middle leaves a piece of the camp with each stage, and takes its mark away', () => {
    const r = rig('npc.winifred');
    const done = (id: string): void => {
      const j = r.s.entities.comps.journal[r.me]!.requests;
      j[id] = { ...(j[id] ?? ({} as (typeof j)[string])), state: 'done' };
    };
    const marks: Readonly<Record<string, string>> = {
      [CR_SITES.kettle]: CAMP_STEPS.pot,
      [CR_SITES.bedding]: CAMP_STEPS.bed,
      [CR_SITES.timber]: CAMP_STEPS.bench,
    };
    for (const step of new Set(Object.values(CAMP_STEPS))) {
      expect(REQUESTS[step], step).toBeDefined();
      const pieces = Object.values(FIXTURES).filter(
        (f) => f.present && 'request' in f.present && f.present.request === step,
      );
      expect(pieces.length, step).toBeGreaterThan(0);
      for (const f of pieces) expect(isPresent(r.s, r.me, f), f.kind).toBe(false);
      const mark = Object.keys(marks).find((k) => marks[k] === step);
      if (mark) expect(isPresent(r.s, r.me, FIXTURES[mark]!), mark).toBe(true);
      done(step);
      for (const f of pieces) expect(isPresent(r.s, r.me, f), f.kind).toBe(true);
      if (mark) expect(isPresent(r.s, r.me, FIXTURES[mark]!), mark).toBe(false);
    }
  });
});

import { describe, expect, it } from 'vitest';
import { DIALOGUES, PEOPLE, REQUESTS } from '../support/content';
import { FIXTURES } from '../../src/content/world/fixtures';
import { ITEMS } from '../../src/content/items';
import { GLASS_DESERT } from '../../src/content/world/regions/glass_desert/spec';
import {
  GD_FOURTH_WELL,
  GD_REQUEST_SITES,
  GD_WELL_REQUEST,
} from '../../src/content/pois/glassDesertRequestSites';
import { GD_AUTHORED, GD_EVERY } from '../../src/content/regions/glass_desert/requests/authored';
import {
  GD_THREAD_STAGES,
  GD_THREADS,
} from '../../src/content/regions/glass_desert/requests/threads';
import { STAMPS } from '../../src/content/world/stamps';
import { CHUNK_TILES, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';
import { isPresent } from '../../src/sim/fixturePresent';
import { startRequest } from '../../src/sim/systems/requests';
import { renownIn } from '../../src/sim/renown';
import { meet, playRequest, rig, state } from '../support/requestPlay';

/**
 * The Glass Desert's requests and Threads (POW-M9-07 part B, regions/07-glass_desert section 10).
 */
const ROWS = Array.from({ length: 25 }, (_, i) => `r${i + 1}`);

describe('Glass Desert requests (POW-M9-07 part B): every way of every one finishes it', () => {
  for (const a of GD_AUTHORED) {
    for (const way of a.ways) {
      it(`${a.row} ${a.title}: ${way.label}`, () => {
        playRequest(rig(a.giver), a, way.id);
      });
    }
  }
});

describe('Glass Desert requests: the table', () => {
  it('is the rows of regions/07 section 10, all Glass Desert Renown', () => {
    expect(GD_AUTHORED.map((a) => a.row)).toEqual(ROWS);
    expect(new Set(GD_EVERY.map((a) => a.key)).size).toBe(GD_EVERY.length);
    for (const a of GD_EVERY) {
      const def = REQUESTS[`request.${a.key}`]!;
      expect(def.kind, a.key).toBe('authored');
      expect(def.region, a.key).toBe('glass_desert');
    }
  });

  it('has a way that needs no fighting for all but four', () => {
    const fights = GD_AUTHORED.filter((a) =>
      a.ways.every((w) => w.steps.some((s) => s.kind === 'defeat')),
    );
    expect(fights.map((a) => a.row)).toEqual(['r2', 'r19', 'r22', 'r23']);
  });

  it('asks only for goods the game has', () => {
    for (const a of GD_EVERY)
      for (const w of a.ways)
        for (const s of w.steps)
          if (s.kind === 'deliver' || (s.kind === 'gather' && s.item))
            expect(ITEMS[s.item!], `${a.key} ${s.item}`).toBeDefined();
  });

  it('is given by people who cannot become partners (design/13)', () => {
    for (const a of GD_EVERY) {
      expect(PEOPLE[a.giver], a.key).toBeDefined();
      expect(PEOPLE[a.giver]!.partner, `${a.key} ${a.giver}`).toBeUndefined();
    }
    for (const p of ['npc.senna', 'npc.leda', 'npc.haddon', 'npc.farrow'])
      expect(
        GD_EVERY.some((a) => a.giver === p),
        p,
      ).toBe(false);
  });

  it('keeps titles within 24 characters and every line free of em dashes and curly quotes', () => {
    for (const a of GD_EVERY) {
      expect(a.title.length, a.key).toBeLessThanOrEqual(24);
      const all = [a.title, a.ask, ...a.ways.map((w) => w.label), ...Object.values(a.talk)].join(
        '\n',
      );
      expect(all, a.key).not.toMatch(/[—–’‘“”]/);
    }
  });

  it("puts each giver's jobs behind a work door on their greeting", () => {
    for (const npc of new Set(GD_EVERY.map((a) => a.giver))) {
      const d = DIALOGUES[npc]!;
      expect(
        d.nodes['greet']!.choices!.some((c) => c.next === 'work'),
        npc,
      ).toBe(true);
      for (const a of GD_EVERY.filter((x) => x.giver === npc))
        expect(d.nodes[`${a.key}_ask`], a.key).toBeDefined();
    }
  });

  it('raises Glass Desert Renown, not Dawnmeadow', () => {
    const a = GD_AUTHORED.find((x) => x.key === 'gd_ten_days_dates')!;
    const r = rig(a.giver);
    playRequest(r, a, 'dates');
    expect(renownIn(r.s, r.me, 'glass_desert')).toBe(a.reward.renown);
    expect(renownIn(r.s, r.me, 'dawnmeadow')).toBe(0);
  });

  it('holds the far and weighty jobs back until Mirage knows the player', () => {
    const a = GD_AUTHORED.find((x) => x.key === 'gd_stone_on_ledge')!;
    const r = rig(a.giver);
    expect(startRequest(r.s, r.me, REQUESTS[`request.${a.key}`]!)).toBe(false);
    meet(r, a.requires);
    expect(startRequest(r.s, r.me, REQUESTS[`request.${a.key}`]!)).toBe(true);
  });
});

describe('Glass Desert request sites', () => {
  it('stand on open ground in the baked map', () => {
    const files = bakeRegion(GLASS_DESERT, STAMPS);
    const solid = (x: number, y: number): boolean => {
      const c = decodeChunk(
        files.get(
          `glass_desert/chunk-${Math.floor(x / CHUNK_TILES)}-${Math.floor(y / CHUNK_TILES)}.bin`,
        ) as Uint8Array,
      );
      return c.collision[(y % CHUNK_TILES) * CHUNK_TILES + (x % CHUNK_TILES)] !== 0;
    };
    for (const site of GD_REQUEST_SITES) expect.soft(solid(site.x, site.y), site.kind).toBe(false);
  });

  it('are placed in the region spec and are fixtures', () => {
    for (const site of GD_REQUEST_SITES) {
      expect(FIXTURES[site.kind], site.kind).toBeDefined();
      expect(
        GLASS_DESERT.placements.some(
          (p) => 'kind' in p && p.kind === site.kind && p.x === site.x && p.y === site.y,
        ),
        site.kind,
      ).toBe(true);
    }
  });

  it('has more spots than a job asks for, or as many', () => {
    for (const a of GD_EVERY)
      for (const w of a.ways)
        for (const o of w.steps)
          if (o.kind === 'use')
            expect(
              GD_REQUEST_SITES.filter((x) => x.kind === o.fixture).length,
              `${a.key} ${o.fixture}`,
            ).toBeGreaterThanOrEqual(o.count);
  });
});

const stage = (key: string) => GD_EVERY.find((a) => a.key === key)!;

describe('Glass Desert quest lines (POW-M9-07 part B)', () => {
  it('are all five, each a chain of stages done by the minutes the ledger counts', () => {
    expect(GD_THREADS.map((t) => t.id)).toEqual([
      'thread.fourth_well',
      'thread.forty_names',
      'thread.storm_took',
      'thread.corrected_map',
      'thread.lamplight_bread',
    ]);
    for (const t of GD_THREADS) {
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
    expect(GD_THREAD_STAGES.every((a) => a.thread)).toBe(true);
  });

  it('are given by people who cannot become partners', () => {
    for (const t of GD_THREADS) expect(PEOPLE[t.giver]!.partner, t.id).toBeUndefined();
  });

  for (const t of GD_THREADS) {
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

  it('the Fourth Well is there for whoever dug it, and nobody else', () => {
    const r = rig('npc.oriel');
    const def = FIXTURES[GD_FOURTH_WELL]!;
    expect(isPresent(r.s, r.me, def)).toBe(false);
    r.s.entities.comps.journal[r.me]!.requests[GD_WELL_REQUEST] = {
      ...r.s.entities.comps.journal[r.me]!.requests[GD_WELL_REQUEST]!,
      state: 'done',
    };
    expect(isPresent(r.s, r.me, def)).toBe(true);
    expect(REQUESTS[GD_WELL_REQUEST]).toBeDefined();
  });
});

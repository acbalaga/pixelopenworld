import { describe, expect, it } from 'vitest';
import { DIALOGUES, PEOPLE, REQUESTS } from '../support/content';
import { FIXTURES } from '../../src/content/world/fixtures';
import { ITEMS } from '../../src/content/items';
import { SUNKEN_MIRE } from '../../src/content/world/regions/sunken_mire/spec';
import { SM_REQUEST_SITES, SM_SITES } from '../../src/content/pois/sunkenMireRequestSites';
import { countItem, removeItem } from '../../src/sim/items';
import { dayPhase } from '../../src/sim/time';
import { SM_AUTHORED, SM_EVERY } from '../../src/content/regions/sunken_mire/requests/authored';
import {
  SM_THREAD_STAGES,
  SM_THREADS,
} from '../../src/content/regions/sunken_mire/requests/threads';
import { STAMPS } from '../../src/content/world/stamps';
import { CHUNK_TILES, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';
import { emit } from '../../src/sim/kernel/events';
import { requestsSystem, startRequest } from '../../src/sim/systems/requests';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { renownIn } from '../../src/sim/renown';
import { journal, meet, playRequest, rig, state } from '../support/requestPlay';

/**
 * Sunken Mire's requests and Threads (POW-M9-03 part B, regions/05-sunken-mire section 10).
 */
const ROWS = Array.from({ length: 25 }, (_, i) => `r${i + 1}`);

describe('Sunken Mire requests (POW-M9-03 part B): every way of every one finishes it', () => {
  for (const a of SM_AUTHORED) {
    for (const way of a.ways) {
      it(`${a.row} ${a.title}: ${way.label}`, () => {
        playRequest(rig(a.giver), a, way.id);
      });
    }
  }
});

describe('Sunken Mire requests: the table', () => {
  it('is the rows of regions/05 section 10, all Sunken Mire Renown', () => {
    expect(SM_AUTHORED.map((a) => a.row)).toEqual(ROWS);
    expect(new Set(SM_EVERY.map((a) => a.key)).size).toBe(SM_EVERY.length);
    for (const a of SM_EVERY) {
      const def = REQUESTS[`request.${a.key}`]!;
      expect(def.kind, a.key).toBe('authored');
      expect(def.region, a.key).toBe('sunken_mire');
    }
  });

  it('has at least eight with a way that needs no fighting', () => {
    const quiet = SM_AUTHORED.filter((a) =>
      a.ways.some((w) => w.steps.every((s) => s.kind !== 'defeat')),
    );
    expect(quiet.length).toBeGreaterThanOrEqual(8);
  });

  it('asks only for goods the game has', () => {
    for (const a of SM_EVERY)
      for (const w of a.ways)
        for (const s of w.steps)
          if (s.kind === 'deliver' || (s.kind === 'gather' && s.item))
            expect(ITEMS[s.item!], `${a.key} ${s.item}`).toBeDefined();
  });

  it('is given by people who cannot become partners (design/13)', () => {
    for (const a of SM_EVERY) {
      expect(PEOPLE[a.giver], a.key).toBeDefined();
      expect(PEOPLE[a.giver]!.partner, `${a.key} ${a.giver}`).toBeUndefined();
    }
    for (const p of ['npc.roz', 'npc.ivo', 'npc.tam', 'npc.petra'])
      expect(
        SM_EVERY.some((a) => a.giver === p),
        p,
      ).toBe(false);
  });

  it('keeps titles within 24 characters and every line free of em dashes and curly quotes', () => {
    for (const a of SM_EVERY) {
      expect(a.title.length, a.key).toBeLessThanOrEqual(24);
      const all = [a.title, a.ask, ...a.ways.map((w) => w.label), ...Object.values(a.talk)].join(
        '\n',
      );
      expect(all, a.key).not.toMatch(/[—–’‘“”]/);
    }
  });

  it("puts each giver's jobs behind a work door on their greeting", () => {
    for (const npc of new Set(SM_EVERY.map((a) => a.giver))) {
      const d = DIALOGUES[npc]!;
      expect(
        d.nodes['greet']!.choices!.some((c) => c.next === 'work'),
        npc,
      ).toBe(true);
      for (const a of SM_EVERY.filter((x) => x.giver === npc))
        expect(d.nodes[`${a.key}_ask`], a.key).toBeDefined();
    }
  });

  it('raises Sunken Mire Renown, not Dawnmeadow', () => {
    const a = SM_AUTHORED.find((x) => x.key === 'sm_moonwort')!;
    const r = rig(a.giver);
    playRequest(r, a, 'pick');
    expect(renownIn(r.s, r.me, 'sunken_mire')).toBe(a.reward.renown);
    expect(renownIn(r.s, r.me, 'dawnmeadow')).toBe(0);
  });

  it('holds the far and weighty jobs back until Stiltwater knows the player', () => {
    const a = SM_AUTHORED.find((x) => x.key === 'sm_still_sample')!;
    const r = rig(a.giver);
    expect(startRequest(r.s, r.me, REQUESTS[`request.${a.key}`]!)).toBe(false);
    meet(r, a.requires);
    expect(startRequest(r.s, r.me, REQUESTS[`request.${a.key}`]!)).toBe(true);
  });
});

describe('Sunken Mire request sites', () => {
  it('stand on open ground in the baked map', () => {
    const files = bakeRegion(SUNKEN_MIRE, STAMPS);
    const solid = (x: number, y: number): boolean => {
      const c = decodeChunk(
        files.get(
          `sunken_mire/chunk-${Math.floor(x / CHUNK_TILES)}-${Math.floor(y / CHUNK_TILES)}.bin`,
        ) as Uint8Array,
      );
      return c.collision[(y % CHUNK_TILES) * CHUNK_TILES + (x % CHUNK_TILES)] !== 0;
    };
    for (const site of SM_REQUEST_SITES) expect.soft(solid(site.x, site.y), site.kind).toBe(false);
  });

  it('are placed in the region spec and are fixtures', () => {
    for (const site of SM_REQUEST_SITES) {
      expect(FIXTURES[site.kind], site.kind).toBeDefined();
      expect(
        SUNKEN_MIRE.placements.some(
          (p) => 'kind' in p && p.kind === site.kind && p.x === site.x && p.y === site.y,
        ),
        site.kind,
      ).toBe(true);
    }
  });

  it('has more spots than a job asks for, or as many', () => {
    for (const a of SM_EVERY)
      for (const w of a.ways)
        for (const o of w.steps)
          if (o.kind === 'use')
            expect(
              SM_REQUEST_SITES.filter((x) => x.kind === o.fixture).length,
              `${a.key} ${o.fixture}`,
            ).toBeGreaterThanOrEqual(o.count);
  });
});

describe('what the Mire asks that no other region does', () => {
  const start = (key: string) => {
    const a = SM_EVERY.find((x) => x.key === key)!;
    const r = rig(a.giver);
    meet(r, a.requires);
    expect(startRequest(r.s, r.me, { ...REQUESTS[`request.${key}`]!, requires: [] })).toBe(true);
    return { a, r, id: `request.${key}` };
  };
  const useAt = (r: ReturnType<typeof rig>, kind: string, x: number): void => {
    const f = spawnFixture(r.s, kind, x, 30);
    r.s.events.list.length = 0;
    emit(r.s.events, { type: 'fixtureUsed', id: f, who: r.me, kind });
    requestsSystem(r.s);
  };
  const at = (phase: string): number => {
    for (let t = 0; t < 48 * 1800; t += 1800) if (dayPhase(t) === phase) return t;
    throw new Error(phase);
  };

  it('r5 counts a stake at dusk alone', () => {
    const { r, id } = start('sm_white_stakes');
    r.s.worldTick = at('day');
    for (let i = 0; i < 5; i++) useAt(r, SM_SITES.stake, 30 + i);
    expect(state(r, id)).toBe('active');
    r.s.worldTick = at('dusk');
    for (let i = 0; i < 5; i++) useAt(r, SM_SITES.stake, 40 + i);
    expect(state(r, id)).toBe('ready');
  });

  it('r6 starts over when the night runs out', () => {
    const { r, id } = start('sm_tide_table');
    r.s.worldTick = at('night');
    useAt(r, SM_SITES.gauge, 30);
    useAt(r, SM_SITES.gauge, 34);
    r.s.tick += 15 * 1800;
    useAt(r, SM_SITES.gauge, 38);
    expect(state(r, id)).toBe('active');
    useAt(r, SM_SITES.gauge, 30);
    useAt(r, SM_SITES.gauge, 34);
    expect(state(r, id)).toBe('ready');
  });

  it('r12 is not done in the rain', () => {
    const { r, id } = start('sm_dry_peat');
    r.s.weatherOverride = 'rain';
    for (let i = 0; i < 6; i++) useAt(r, SM_SITES.stack, 30 + i);
    expect(state(r, id)).toBe('active');
    r.s.weatherOverride = 'clear';
    for (let i = 0; i < 6; i++) useAt(r, SM_SITES.stack, 30 + i);
    expect(state(r, id)).toBe('ready');
  });

  it('r1 fills no lamp without oil', () => {
    const { r, id } = start('sm_duckwalk_lamps');
    r.s.worldTick = at('day');
    const inv = r.s.entities.comps.inventory[r.me]!;
    removeItem(inv, 'item.lantern_oil', countItem(inv, 'item.lantern_oil'));
    for (let i = 0; i < 10; i++) useAt(r, SM_SITES.lamp, 30 + i);
    expect(state(r, id)).toBe('active');
  });

  it("Silas's one dose goes to one of two, and is gone", () => {
    for (const way of ['bede', 'nerys']) {
      const a = SM_EVERY.find((x) => x.key === 'cure_dose')!;
      const r = rig(a.giver);
      journal(r).requests['request.cure_base'] = {
        state: 'done',
        solution: 'sunk',
        prog: {},
        progress: 2,
      };
      playRequest(r, a, way);
      expect(countItem(r.s.entities.comps.inventory[r.me]!, 'item.last_cure')).toBe(0);
    }
  });
});

const stage = (key: string) => SM_EVERY.find((a) => a.key === key)!;

describe('Sunken Mire quest lines (POW-M9-03 part B)', () => {
  it('are all five, each a chain of stages done by the minutes the ledger counts', () => {
    expect(SM_THREADS.map((t) => t.id)).toEqual([
      'thread.water_climbs',
      'thread.night_post',
      'thread.last_cure',
      'thread.peat_kept',
      'thread.last_planks',
    ]);
    for (const t of SM_THREADS) {
      expect(t.estMinutes, t.id).toBe(45);
      const stages = t.stages.map(stage);
      stages.forEach((a, i) => {
        expect(a.thread?.id).toBe(t.id);
        expect(a.thread?.after).toBe(i === 0 ? undefined : t.stages[i - 1]);
        expect(a.giver, a.key).toBe(t.giver);
        expect(REQUESTS[`request.${a.key}`]!.thread).toBe(t.id);
      });
      expect(stages.reduce((n, a) => n + a.estMinutes, 0)).toBe(t.estMinutes);
      // Col pays back the planks he asks for, so that stage's coin is mostly its timber.
      const coins = stages.filter((a) => a.key !== 'planks_timber').map((a) => a.reward.coin);
      expect(Math.max(...coins), t.id).toBe(coins[coins.length - 1]);
    }
    expect(SM_THREAD_STAGES.every((a) => a.thread)).toBe(true);
  });

  it('are given by people who cannot become partners', () => {
    for (const t of SM_THREADS) expect(PEOPLE[t.giver]!.partner, t.id).toBeUndefined();
  });

  for (const t of SM_THREADS) {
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

  it('the Water Climbs turns from the Still to the Weir', () => {
    expect(stage('water_still').ways[0]!.steps).toContainEqual({
      kind: 'flag',
      flag: 'cleared:boss.old_proof',
    });
    expect(JSON.stringify(stage('water_gate').ways[0]!.steps)).toContain('the_weir');
  });
});

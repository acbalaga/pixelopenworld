import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { REQUEST_BALANCE as RB } from '../../src/content/balance/requests';
import { roleOf } from '../../src/content/creatures/roles';
import { ITEMS } from '../../src/content/items';
import { NODES } from '../../src/content/items/recipes';
import { INDEX_CREATURES } from '../../src/content/regionIndex';
import { requestTable } from '../../src/content/registry';
import type { RequestObjective } from '../../src/content/requests/types';
import { TRIALS, trialCount } from '../../src/content/skills';
import { pluralName } from '../../src/content/strings/plural';
import { FIXTURES } from '../../src/content/world/fixtures';
import { validateSave } from '../../src/save/integrity';
import { mergeTrust, type ReasonCode } from '../../src/save/integrity/reasons';
import { MIGRATIONS, migrate, requestCheckRepair } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { countItem, removeItem } from '../../src/sim/items';
import { validateCommand } from '../../src/sim/kernel/commands';
import { createStream } from '../../src/sim/kernel/rng';
import { renownIn } from '../../src/sim/renown';
import { generateStanding } from '../../src/sim/requestGen';
import { objectiveText, requestLog, requestNotice } from '../../src/sim/requestLog';
import { offerTrial, passTrial, trialRegion } from '../../src/sim/skills';
import { createDemoState, type SimState } from '../../src/sim/state';
import { pinRequest, dropRequest, startRequest, turnIn } from '../../src/sim/systems/requests';
import { plainFor } from '../support/saves';

/** The quest audit of December 2026 (POW-M8-25): each fault it found, held shut. */

const NOW = 1_700_000_000_000 + 3 * 86_400_000;
const ALL = Object.values(requestTable());
const steps = ALL.flatMap((d) =>
  d.solutions.flatMap((sol) => sol.steps.map((o, i) => ({ d, sol, o, i }))),
);

function world(): { s: SimState; me: number } {
  const s = createDemoState(3, 0, 'slice');
  s.world = { solidAt: (): number => 0 };
  const f = feetAt(20, 20);
  const me = createAvatar(s, f.x, f.y);
  s.tick = 3000;
  return { s, me };
}
const save = (s: SimState): SavePlain => plainFor(s, { playSeconds: 100, createdAt: NOW });
const codes = (s: SimState): string[] => validateSave(save(s)).reasons.map((r) => r.code);
const take = (s: SimState, me: number, id: string): boolean =>
  startRequest(s, me, { ...requestTable()[id]!, requires: [] });
const held = (s: SimState, me: number) => s.entities.comps.journal[me]!;
const bag = (s: SimState, me: number) => s.entities.comps.inventory[me]!;

const tracked = (o: RequestObjective): number =>
  o.kind === 'talk' || o.kind === 'flag' || o.kind === 'deliver' ? 0 : trialCount(o);

describe('an honest save stays Intact', () => {
  it('with any request taken, handed something or not', () => {
    for (const d of ALL) {
      const { s, me } = world();
      expect(take(s, me, d.id)).toBe(true);
      expect(codes(s), d.id).toEqual([]);
    }
  });

  it('one short of the count of every request step', () => {
    let seen = 0;
    for (const { d, sol, o, i } of steps) {
      if (tracked(o) < 2) continue;
      const { s, me } = world();
      take(s, me, d.id);
      const pr = held(s, me).requests[d.id]!.prog[sol.id]!;
      pr.step = i;
      pr.p.n = tracked(o) - 1;
      expect(codes(s), `${d.id} ${sol.id} ${i}`).toEqual([]);
      pr.p.n = tracked(o) + 1;
      expect(codes(s), `${d.id} over`).toContain('REQUEST_STATE');
      seen++;
    }
    expect(seen).toBeGreaterThan(20);
  });

  it('one short of the count of every Trial', () => {
    for (const t of Object.values(TRIALS)) {
      const { s, me } = world();
      const sk = s.entities.comps.skills[me]!;
      sk.offered.push(t.id);
      sk.trial[t.id] = { n: Math.max(0, trialCount(t.objective) - 1), t0: 0 };
      expect(codes(s), t.id).not.toContain('TRIAL_PROGRESS_ORPHAN');
    }
  });

  it('but not with a handed-over item nobody handed over', () => {
    const { s, me } = world();
    take(s, me, 'request.pilgrim_errand');
    s.ledger.itemsMade.request!['item.pilgrim_letter'] = 2;
    expect(codes(s)).toContain('REQUEST_REWARD_UNMATCHED');
  });

  it('when it was paid a reward from before it was raised, and no other sum', () => {
    const raised = ALL.filter((d) => d.reward.coinBefore !== undefined);
    expect(raised.length).toBeGreaterThan(0);
    for (const d of raised) {
      const { s, me } = world();
      take(s, me, d.id);
      const rec = held(s, me).requests[d.id]!;
      const sol = d.solutions[0]!;
      rec.state = 'ready';
      rec.solution = sol.id;
      rec.prog[sol.id]!.step = sol.steps.length;
      rec.progress = sol.steps.length;
      expect(turnIn(s, me, d.id)).toBe(true);
      const with_ = (coin: number): string[] => {
        s.ledger.coinEarned.request = coin;
        return codes(s);
      };
      expect(with_(d.reward.coin), d.id).not.toContain('REQUEST_PAYOUT_MISMATCH');
      expect(with_(d.reward.coinBefore!), d.id).not.toContain('REQUEST_PAYOUT_MISMATCH');
      expect(with_(d.reward.coin + 1), d.id).toContain('REQUEST_PAYOUT_MISMATCH');
      expect(with_(d.reward.coinBefore! - 1), d.id).toContain('REQUEST_PAYOUT_MISMATCH');
    }
  });
});

describe('the request check repair (schema 61)', () => {
  const flagged = (id: string | null, reasons: ReasonCode[]): SavePlain => {
    const { s, me } = world();
    if (id) take(s, me, id);
    const trust = mergeTrust(
      undefined,
      reasons.map((code) => ({ code, layer: 'ledger' as const, detail: '' })),
      NOW,
    );
    return { ...save(s), schema: 60, trust };
  };

  it('clears a save the faulty checks flagged, and the load finds nothing new', () => {
    for (const [id, code] of [
      ['request.pilgrim_errand', 'REQUEST_REWARD_UNMATCHED'],
      ['request.readings_wren', 'REQUEST_STATE'],
    ] as const) {
      const up = migrate(flagged(id, [code]));
      expect(up.schema).toBe(CURRENT_SCHEMA);
      expect(up.trust.state).toBe('intact');
      expect(validateSave(up).reasons).toEqual([]);
    }
  });

  it('loads the schema 60 fixture, with a letter in hand and two tablets of three read', () => {
    const old = JSON.parse(
      readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-60.json'), 'utf8'),
    ) as SavePlain;
    expect(old.trust.reasons).toEqual(['REQUEST_REWARD_UNMATCHED', 'REQUEST_STATE']);
    const up = migrate(old);
    expect(up.trust.state).toBe('intact');
    // Schema 63 taught it the tier 5 and 6 start recipes; nothing else moved (POW-M9-10A).
    expect(migrate(old, MIGRATIONS, 61).sim).toBe(old.sim);
    expect(validateSave(up).reasons).toEqual([]);
  });

  it('leaves a save alone when the fault does not explain every reason', () => {
    for (const p of [
      flagged(null, ['REQUEST_STATE']),
      flagged('request.old_lamps', ['REQUEST_REWARD_UNMATCHED']),
      flagged('request.pilgrim_errand', ['REQUEST_REWARD_UNMATCHED', 'CHAIN_BROKEN']),
      flagged('request.readings_wren', ['REQUEST_REWARD_UNMATCHED']),
    ])
      expect(requestCheckRepair(p)).toEqual(p.trust);
  });

  it('a save that still holds the wrong thing is flagged again by the load', () => {
    const { s, me } = world();
    take(s, me, 'request.pilgrim_errand');
    s.ledger.itemsMade.request!['item.iron_ingot'] = 5;
    const p = { ...save(s), schema: 60 };
    expect(validateSave(migrate(p)).reasons.map((r) => r.code)).toContain(
      'REQUEST_REWARD_UNMATCHED',
    );
  });
});

describe('taking and giving up', () => {
  it('people are never refused for how many jobs are in hand', () => {
    const { s, me } = world();
    for (const d of ALL.slice(0, RB.maxActive + 4)) expect(take(s, me, d.id), d.id).toBe(true);
  });

  it('gives a request up, clears the pin, and lets it be taken again', () => {
    const { s, me } = world();
    take(s, me, 'request.old_lamps');
    pinRequest(s, me, 'request.old_lamps');
    expect(dropRequest(s, me, 'request.old_lamps')).toBe(true);
    expect(held(s, me).requests['request.old_lamps']).toBeUndefined();
    expect(held(s, me).pinned).toBeNull();
    expect(codes(s)).toEqual([]);
    expect(take(s, me, 'request.old_lamps')).toBe(true);
  });

  it('hands back what was given, so taking a job over and over makes nothing', () => {
    const { s, me } = world();
    const oil = countItem(bag(s, me), 'item.lantern_oil');
    for (let i = 0; i < 5; i++) {
      expect(take(s, me, 'request.lamp_watch')).toBe(true);
      expect(countItem(bag(s, me), 'item.lantern_oil')).toBe(oil + 1);
      expect(dropRequest(s, me, 'request.lamp_watch')).toBe(true);
    }
    expect(countItem(bag(s, me), 'item.lantern_oil')).toBe(oil);
    expect(s.ledger.itemsMade.request ?? {}).toEqual({});
    expect(codes(s)).toEqual([]);
  });

  it('is refused when what was given is gone, and when the job is ready', () => {
    const { s, me } = world();
    take(s, me, 'request.pilgrim_errand');
    removeItem(bag(s, me), 'item.pilgrim_letter', 1);
    expect(dropRequest(s, me, 'request.pilgrim_errand')).toBe(false);
    expect(requestLog(s, me)[0]!.drop).toContain("Pilgrim's Letter");
    take(s, me, 'request.old_lamps');
    held(s, me).requests['request.old_lamps']!.state = 'ready';
    expect(dropRequest(s, me, 'request.old_lamps')).toBe(false);
  });

  it('is a command that is checked like the others', () => {
    expect(validateCommand({ type: 'dropRequest', id: 'request.old_lamps' }).ok).toBe(true);
    expect(validateCommand({ type: 'dropRequest', id: 'Not An Id' }).ok).toBe(false);
    expect(validateCommand({ type: 'dropRequest' }).ok).toBe(false);
  });
});

describe('what the log says', () => {
  const views = ALL.map((d) => {
    const { s, me } = world();
    take(s, me, d.id);
    return { d, s, me, v: requestLog(s, me)[0]! };
  });

  it('says every step of every request in plain words', () => {
    for (const { d, v } of views)
      for (const st of v.ways.flatMap((w) => w.steps)) {
        expect(st.text, d.id).not.toMatch(
          /next thing|undefined|\{|\}|\b(item|recipe|creature|npc|technique|dungeon)\.|creaturess| {2}| ,|^\s|\s$/,
        );
        expect(st.text.length, st.text).toBeLessThan(100);
      }
  });

  it('states the hour, the market day, the quality and the untouched rule a step insists on', () => {
    for (const { d, sol, o, i } of steps) {
      const v = views.find((x) => x.d.id === d.id)!.v;
      const text = v.ways[d.solutions.indexOf(sol)]!.steps[i]!.text;
      if ('phases' in o && o.phases) expect(text, d.id).toMatch(/dark|night|dawn|dusk|day/);
      if ('minQuality' in o && o.minQuality) expect(text, d.id).toMatch(/Fine|Superior|Masterwork/);
      if (o.kind === 'perform' && o.onMarketDay) expect(text, d.id).toMatch(/market day/);
      if (o.kind === 'defeat' && (o.inARow || o.untouched))
        expect(text, d.id).toMatch(/without being hit/);
    }
  });

  it('has words for every action a step can ask for, once or many times', () => {
    for (const action of [
      'perfectDodge',
      'parry',
      'technique',
      'haggle',
      'sleepOutdoors',
      'readManual',
      'fillOrder',
    ] as const)
      for (const count of [1, 4]) {
        const text = objectiveText({ kind: 'perform', action, count });
        expect(text, action).not.toMatch(/undefined|\{| {2}/);
        if (count > 1) expect(text, action).toContain('4');
      }
  });

  it('names the Thread and the part, and who to tell when a job is done', () => {
    const by = (id: string) => views.find((x) => x.d.id === id)!;
    expect(by('request.mill_sails').v.thread).toMatch(/, part 2 of 4$/);
    expect(by('request.old_lamps').v.thread).toBe('');
    const { s, me } = by('request.old_lamps');
    expect(requestNotice(s, me, { type: 'requestReady', request: 'request.old_lamps' })).toBe(
      'Oil for the old lamps: done. Tell Wren.',
    );
  });

  it('counts more than one creature properly', () => {
    expect(pluralName('Fog Wolf')).toBe('Fog Wolves');
    expect(pluralName('Pale Crayfish')).toBe('Pale Crayfish');
    expect(pluralName('Marsh Leech')).toBe('Marsh Leeches');
    expect(pluralName('Sinkfly')).toBe('Sinkflies');
    for (const c of INDEX_CREATURES)
      if (!c.name.endsWith('Proof')) expect(pluralName(c.name)).not.toMatch(/(ss|fs|shs|chs|ys)$/);
  });
});

describe('rewards', () => {
  it('pay at least what the cheapest way hands over is worth', () => {
    const worth = (o: RequestObjective): number =>
      o.kind === 'deliver' ? o.qty * (ITEMS[o.item]?.value ?? 0) : 0;
    for (const d of ALL) {
      const ways = d.solutions.map((w) => w.steps.reduce((n, o) => n + worth(o), 0));
      expect(d.reward.coin, d.id).toBeGreaterThanOrEqual(Math.min(...ways));
    }
  });
});

describe('boards and regions', () => {
  it('post jobs that pay no more than the dearest single job of the region does', () => {
    for (const board of Object.keys(RB.boards)) {
      const region = RB.boards[board]!;
      const facts = {
        nodes: Object.keys(NODES).sort(),
        creatures: INDEX_CREATURES.filter((c) => c.region === region).map((c) => c.id),
        outOfStock: [],
      };
      const best = Math.max(
        ...ALL.filter((d) => d.region === region && !d.thread).map((d) => d.reward.coin),
      );
      const rng = createStream(7, 'requests');
      for (let day = 0; day < 200; day++)
        for (const d of generateStanding(facts, rng, board, day)) {
          expect(d.reward.coin, `${board} ${d.id}`).toBeLessThanOrEqual(Math.max(best, 160));
          expect(d.region).toBe(region);
          const o = d.solutions[0]!.steps[0]!;
          if (o.kind === 'defeat') expect(['common', 'critter']).toContain(roleOf(o.creature!));
        }
    }
  });

  it('every board fixture has a region, and every region board a fixture', () => {
    const placed = Object.values(FIXTURES).flatMap((f) => (f.board ? [f.board] : []));
    expect([...new Set(placed)].sort()).toEqual(Object.keys(RB.boards).sort());
  });

  it("a Trial raises Renown in its giver's region", () => {
    for (const id of ['trial.taming.30', 'trial.farming.30', 'trial.farming.15']) {
      const { s, me } = world();
      const region = trialRegion(TRIALS[id]!);
      offerTrial(s, me, id);
      passTrial(s, me, id);
      expect(renownIn(s, me, region), id).toBe(RB.renown.perTrial);
      expect(region).toBe(
        { 'npc.ysolde': 'whisperwood', 'npc.ruth': 'saltreach', 'npc.farmer': 'dawnmeadow' }[
          (TRIALS[id]!.giver as { npc: string }).npc
        ],
      );
    }
  });
});

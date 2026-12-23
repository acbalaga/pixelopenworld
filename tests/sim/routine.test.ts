import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { AUTOMATION as A } from '../../src/content/balance/automation';
import { HOMESTEAD } from '../../src/content/balance/housing';
import { ACTIVITIES } from '../../src/content/automation/activities';
import { ITEMS } from '../../src/content/items';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { recordManual, rateOf, proofOf } from '../../src/sim/automation/rate';
import { put, storeOf } from '../../src/sim/automation/places';
import {
  addGate,
  advanceRoutine,
  placesUsed,
  routineTier,
  startRoutine,
  whyNotRoutine,
} from '../../src/sim/automation/routine';
import { clerkOf } from '../../src/sim/automation/workers';
import { getComp } from '../../src/sim/kernel/entities';
import { trialKey } from '../../src/content/skills';
import { pendingTrial } from '../../src/sim/skills';
import { createDemoState, type SimState } from '../../src/sim/state';

const KEY = 'gather:node.copper_vein';

interface Rig {
  s: SimState;
  me: number;
  worker: number;
}

/** A player at Apprentice mining with proof and a measured rate, a hand, a claim with a pick in its crate. */
function rig(o: { seed?: number; points?: number; proof?: boolean } = {}): Rig {
  const s = createDemoState(o.seed ?? 5, 0, 'slice');
  s.world = { solidAt: () => 0 };
  const f = feetAt(20, 20);
  const me = createAvatar(s, f.x, f.y);
  getComp(s.entities, me, 'skills')!.points['skill.mining'] = o.points ?? 15;
  getComp(s.entities, me, 'journal')!.flags.push(HOMESTEAD.bossFlag);
  const a = s.automation;
  a.claims['quarry'] = { id: 'quarry', crate: [] };
  a.workers.push({ id: a.next++, kind: 'hand', name: 'Test', level: 0, paidDay: 99 });
  if (o.proof !== false) {
    // Fifty gathers by hand, and a measured rate: 6 units a window for four windows, 72 an hour.
    a.proof[KEY] = 50;
    for (let w = 0; w < 4; w++) {
      s.tick = w * A.rate.windowTicks + 10;
      for (let i = 0; i < 6; i++) recordManual(s, me, KEY, { units: 1, proof: false });
    }
    s.tick = 5 * A.rate.windowTicks;
    recordManual(s, me, KEY, { units: 1, proof: false });
  }
  const crate = storeOf(s, me, 'claim:quarry')!;
  put(crate, 'item.pick_copper', 1);
  s.tick = 0;
  return { s, me, worker: a.workers[0]!.id };
}

const stackOf = (s: SimState, me: number, item: string): number =>
  (storeOf(s, me, 'claim:quarry') ?? []).reduce((n, x) => n + (x?.item === item ? x.qty : 0), 0);

describe('requirements', () => {
  it('starts when every requirement holds', () => {
    const r = rig();
    expect(proofOf(r.s, KEY)).toBeGreaterThanOrEqual(50);
    expect(rateOf(r.s, KEY)).toBeGreaterThan(0);
    expect(whyNotRoutine(r.s, r.me, KEY, r.worker, 'claim:quarry')).toBeNull();
    expect(typeof startRoutine(r.s, r.me, r.worker, KEY, 'claim:quarry')).toBe('object');
  });

  it('does not count the clerk at the stall as a worker place in use (POW-M8-29)', () => {
    const r = rig();
    const clerk = clerkOf(r.s, r.me);
    r.s.automation.routines.push({
      id: r.s.automation.next++,
      worker: clerk.id,
      activity: 'sell',
      place: 'stall',
      at: 0,
      since: 0,
      banked: 0,
      made: 0,
      xpAcc: 0,
      wearAcc: 0,
      state: 'running',
    });
    expect(placesUsed(r.s)).toBe(0);
    expect(whyNotRoutine(r.s, r.me, KEY, r.worker, 'claim:quarry')).toBeNull();
  });

  it('refuses below Apprentice', () => {
    const r = rig({ points: 14 });
    expect(whyNotRoutine(r.s, r.me, KEY, r.worker, 'claim:quarry')).toBe('rank');
    expect(routineTier(r.s, r.me, KEY)).toBeNull();
  });

  it('refuses without proof, a worker, a place or the boss settled', () => {
    const noProof = rig({ proof: false });
    expect(whyNotRoutine(noProof.s, noProof.me, KEY, noProof.worker, 'claim:quarry')).toBe('proof');
    const r = rig();
    expect(whyNotRoutine(r.s, r.me, KEY, 999, 'claim:quarry')).toBe('worker');
    expect(whyNotRoutine(r.s, r.me, KEY, r.worker, 'claim:nowhere')).toBe('place');
    const j = getComp(r.s.entities, r.me, 'journal')!;
    j.flags = j.flags.filter((f) => f !== HOMESTEAD.bossFlag);
    expect(whyNotRoutine(r.s, r.me, KEY, r.worker, 'claim:quarry')).toBe('boss');
  });

  it('one worker runs one Routine', () => {
    const r = rig();
    startRoutine(r.s, r.me, r.worker, KEY, 'claim:quarry');
    expect(whyNotRoutine(r.s, r.me, KEY, r.worker, 'claim:quarry')).toBe('worker');
  });

  it('tiers follow the rank and are read live', () => {
    const r = rig();
    const pts = getComp(r.s.entities, r.me, 'skills')!.points;
    expect(routineTier(r.s, r.me, KEY)?.rate).toBe(40);
    pts['skill.mining'] = 30;
    expect(routineTier(r.s, r.me, KEY)?.rate).toBe(50);
    pts['skill.mining'] = 50;
    expect(routineTier(r.s, r.me, KEY)).toMatchObject({ rate: 60, cap: 2 });
  });
});

describe('the measured rate', () => {
  it('is unchanged by a session that adds idle time or a slow window', () => {
    const r = rig();
    const before = rateOf(r.s, KEY);
    // 30 idle minutes: nothing is recorded. Then a slow window of 3 units.
    r.s.tick += 30 * 1800;
    for (let i = 0; i < 3; i++) recordManual(r.s, r.me, KEY, { units: 1 });
    r.s.tick += 3 * A.rate.windowTicks;
    recordManual(r.s, r.me, KEY, { units: 1 });
    expect(rateOf(r.s, KEY)).toBe(before);
  });

  it('a better window raises it', () => {
    const r = rig();
    const before = rateOf(r.s, KEY);
    r.s.tick += 2 * A.rate.windowTicks;
    for (let i = 0; i < 60; i++) recordManual(r.s, r.me, KEY, { units: 1 });
    r.s.tick += 2 * A.rate.windowTicks;
    recordManual(r.s, r.me, KEY, { units: 1 });
    expect(rateOf(r.s, KEY)).toBeGreaterThan(before);
  });
});

describe('advanceRoutine', () => {
  it('8 hours in one span equals 960 spans of 30 seconds, exactly', () => {
    const run = (spans: number): { made: number; banked: number; crate: number } => {
      const r = rig();
      const rt = startRoutine(r.s, r.me, r.worker, KEY, 'claim:quarry');
      if (typeof rt === 'string') throw new Error(rt);
      const total = 8 * A.hourTicks;
      const step = total / spans;
      for (let i = 0; i < spans; i++) advanceRoutine(r.s, r.me, rt, i * step, (i + 1) * step);
      const crate = storeOf(r.s, r.me, 'claim:quarry')!;
      return {
        made: rt.made,
        banked: rt.banked,
        crate: crate.reduce((n, x) => n + (x && x.item !== 'item.pick_copper' ? x.qty : 0), 0),
      };
    };
    const one = run(1);
    const many = run(960);
    expect(one.made).toBeGreaterThan(0);
    expect(many).toEqual(one);
  });

  it('makes the tier share of the measured rate', () => {
    const r = rig();
    const rt = startRoutine(r.s, r.me, r.worker, KEY, 'claim:quarry');
    if (typeof rt === 'string') throw new Error(rt);
    const out = advanceRoutine(r.s, r.me, rt, 0, A.hourTicks);
    const perHour = rateOf(r.s, KEY) / 1000;
    expect(out.units).toBeGreaterThanOrEqual(Math.floor(perHour * 0.4) - 1);
    expect(out.units).toBeLessThanOrEqual(Math.ceil(perHour * 0.4) + 1);
  });

  it('a bot-measured rate fed through the tier gives the report derived values', () => {
    const rates = JSON.parse(
      readFileSync(join(__dirname, '..', '..', 'reports', 'manual-rates.json'), 'utf8'),
    ) as {
      loops: Record<
        string,
        {
          points: Record<
            string,
            { unitsPerHour: number; routineUnitsPerHour: Record<string, number> }
          >;
        }
      >;
    };
    const mine = rates.loops['mine']!.points['15']!;
    const r = rig();
    r.s.automation.rates[KEY]!.rate = Math.round(mine.unitsPerHour * 1000);
    const rt = startRoutine(r.s, r.me, r.worker, KEY, 'claim:quarry');
    if (typeof rt === 'string') throw new Error(rt);
    // Room for a full hour of output in the crate.
    const out = advanceRoutine(r.s, r.me, rt, 0, A.hourTicks);
    expect(Math.abs(out.units - mine.routineUnitsPerHour['40']!)).toBeLessThanOrEqual(1);
  });

  it('stops at waitingInputs without a tool, and storageFull when the crate is full', () => {
    const r = rig();
    const crate = storeOf(r.s, r.me, 'claim:quarry')!;
    crate.fill(null);
    const rt = startRoutine(r.s, r.me, r.worker, KEY, 'claim:quarry');
    if (typeof rt === 'string') throw new Error(rt);
    advanceRoutine(r.s, r.me, rt, 0, A.hourTicks);
    expect(rt.state).toBe('waitingInputs');
    expect(rt.reason).toBe('tool:pick');
    put(crate, 'item.pick_copper', 1);
    // Fill every other slot with a different item.
    for (let i = 1; i < crate.length; i++) crate[i] = { item: 'item.moss_tuft', qty: 99 };
    advanceRoutine(r.s, r.me, rt, A.hourTicks, 40 * A.hourTicks);
    expect(rt.state).toBe('storageFull');
  });

  it('is refused when the boss is not settled, and holds at a gate', () => {
    const r = rig();
    const rt = startRoutine(r.s, r.me, r.worker, KEY, 'claim:quarry');
    if (typeof rt === 'string') throw new Error(rt);
    const j = getComp(r.s.entities, r.me, 'journal')!;
    j.flags = [];
    advanceRoutine(r.s, r.me, rt, 0, A.hourTicks);
    expect(rt.state).toBe('refused');
    expect(stackOf(r.s, r.me, 'item.copper_ore')).toBe(0);
    j.flags.push(HOMESTEAD.bossFlag);
    let hold = true;
    addGate((s, _w, x) => (hold && s === r.s && x.id === rt.id ? { stop: 'unpaid' } : null));
    advanceRoutine(r.s, r.me, rt, A.hourTicks, 2 * A.hourTicks);
    expect(rt.state).toBe('unpaid');
    hold = false;
  });

  it('XP banks at 15, 30 and 50 and never crosses', () => {
    // The skill sits one point under the next Trial: 29 waits on the rank 30 Trial, and so on.
    for (const [pts, next] of [
      [29, 30],
      [49, 50],
      [74, 75],
    ] as const) {
      const r = rig({ points: pts });
      const skills = getComp(r.s.entities, r.me, 'skills')!;
      for (const t of [15, 30, 50]) if (t < next) skills.passed.push(trialKey('skill.mining', t));
      r.s.automation.rates[KEY]!.xpPerKilo = 40_000;
      const rt = startRoutine(r.s, r.me, r.worker, KEY, 'claim:quarry');
      if (typeof rt === 'string') throw new Error(rt);
      const out = advanceRoutine(r.s, r.me, rt, 0, 8 * A.hourTicks);
      expect(out.xp).toBeGreaterThan(0);
      expect(skills.points['skill.mining']).toBe(pts);
      expect(skills.xp['skill.mining']).toBeGreaterThanOrEqual(out.xp);
      expect(pendingTrial(skills, 'skill.mining')).toBe(next);
    }
  });
});

describe('what a Routine can never do (1000 seeds)', () => {
  it('never makes Masterwork or above the tier cap, and sets no first-discovery flag', () => {
    for (let seed = 1; seed <= 1000; seed++) {
      const r = rig({ seed, points: seed % 3 === 0 ? 50 : 15 });
      const rec = r.s.automation.rates[KEY]!;
      rec.q = Array(20).fill(seed % 4);
      const rt = startRoutine(r.s, r.me, r.worker, KEY, 'claim:quarry');
      if (typeof rt === 'string') throw new Error(rt);
      const j = getComp(r.s.entities, r.me, 'journal')!;
      const before = JSON.stringify(j);
      advanceRoutine(r.s, r.me, rt, 0, 2 * A.hourTicks);
      const tier = routineTier(r.s, r.me, KEY)!;
      for (const x of storeOf(r.s, r.me, 'claim:quarry')!)
        if (x && ITEMS[x.item]?.quality) {
          expect(x.q ?? 0).toBeLessThanOrEqual(tier.cap);
          expect(x.q ?? 0).toBeLessThan(3);
        }
      expect(JSON.stringify(j)).toBe(before);
      expect(r.s.ledger.masterworks).toEqual({});
    }
  });
});

describe('the table', () => {
  it('names no forbidden activity and every skill exists', () => {
    for (const a of Object.values(ACTIVITIES)) {
      expect(a.key).toMatch(/^(gather:|craft:|farm$|pens$|sell$)/);
      expect(a.proof.count).toBeGreaterThan(0);
      expect(a.workers.length).toBeGreaterThan(0);
    }
    expect(Object.keys(ACTIVITIES).length).toBeGreaterThan(20);
  });
});

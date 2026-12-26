import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PACING_BUDGETS, PACING_ORDER } from '../../src/content/balance/pacing';
import {
  check,
  collectItems,
  sum,
  validMinutes,
  type Floor,
  type LedgerItem,
} from '../../tools/pacing-ledger/ledger';

const item = (
  id: string,
  category: LedgerItem['category'],
  minutes: number,
  region = 'dawnmeadow',
): LedgerItem => ({
  id,
  region,
  category,
  minutes,
});

describe('the pacing ledger (M4-12)', () => {
  it('sums minutes and counts by category, for the regions that have a budget', () => {
    const [d] = sum([
      item('a', 'requests', 8),
      item('b', 'requests', 12),
      item('c', 'singulars', 30),
      item('x', 'requests', 99, 'whisperwood'),
    ]);
    expect(d!.region).toBe('dawnmeadow');
    const row = (c: string) => d!.rows.find((r) => r.category === c)!;
    expect(row('requests')).toMatchObject({
      count: 2,
      minutes: 20,
      budgetMinutes: 290,
      budgetCount: 28,
    });
    expect(row('singulars').minutes).toBe(30);
    expect(d!.minutes).toBe(50);
    // Dawnmeadow's budget is the 1,178 minutes of regions/01 section 14, and 40 of the Undercroft's, told in
    // Hearthford (POW-M9-09).
    expect(d!.budgetMinutes).toBe(1218);
    expect(d!.rows.map((r) => r.category)).toEqual([...PACING_ORDER]);
  });

  it('passes a region at or over its floor and fails one under it', () => {
    const l = sum([item('a', 'requests', 100)]);
    const floor = (minutes: number, enforceBudget = false): Floor => ({
      dawnmeadow: { minutes, enforceBudget },
      whisperwood: { minutes: 0, enforceBudget: false },
      saltreach: { minutes: 0, enforceBudget: false },
      ironvale: { minutes: 0, enforceBudget: false },
      sunken_mire: { minutes: 0, enforceBudget: false },
      frostspine: { minutes: 0, enforceBudget: false },
      glass_desert: { minutes: 0, enforceBudget: false },
      crown: { minutes: 0, enforceBudget: false },
      undercroft: { minutes: 0, enforceBudget: false },
    });
    expect(check(l, floor(100))).toEqual([]);
    expect(check(l, floor(101)).join()).toMatch(/under its floor of 101/);
    expect(check(l, {}).join()).toMatch(/dawnmeadow: no entry/);
  });

  it('holds the budget once enforced, in total and in each category', () => {
    const budget = PACING_BUDGETS['dawnmeadow']!;
    const full: LedgerItem[] = Object.entries(budget).map(([c, b]) =>
      item(`c.${c}`, c as LedgerItem['category'], b.minutes),
    );
    const floor: Floor = {
      dawnmeadow: { minutes: 0, enforceBudget: true },
      whisperwood: { minutes: 0, enforceBudget: false },
      saltreach: { minutes: 0, enforceBudget: false },
      ironvale: { minutes: 0, enforceBudget: false },
      sunken_mire: { minutes: 0, enforceBudget: false },
      frostspine: { minutes: 0, enforceBudget: false },
      glass_desert: { minutes: 0, enforceBudget: false },
      crown: { minutes: 0, enforceBudget: false },
      undercroft: { minutes: 0, enforceBudget: false },
    };
    expect(check(sum(full), floor)).toEqual([]);
    // One category short, though the others are over.
    const short = full.map((i) => (i.category === 'pois' ? { ...i, minutes: i.minutes - 1 } : i));
    short.push(item('extra', 'requests', 500));
    const bad = check(sum(short), floor).join('\n');
    expect(bad).toMatch(/pois is 119 minutes, under its budget of 120/);
    expect(bad).not.toMatch(/under its budget of 1218/);
    // Short in total.
    expect(check(sum([item('a', 'requests', 5)]), floor).join()).toMatch(
      /under its budget of 1218/,
    );
  });

  it('the shipped content has a valid estimate on every piece, and Dawnmeadow is at its floor', () => {
    const { items, problems } = collectItems();
    expect(problems).toEqual([]);
    expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
    // The kinds this slice counts are all present.
    const cats = new Set(items.map((i) => i.category));
    for (const c of ['requests', 'trials15', 'singulars', 'dungeons', 'extras'] as const)
      expect(cats.has(c), c).toBe(true);
    const floor = JSON.parse(readFileSync('tools/pacing-floor.json', 'utf8')) as Floor;
    expect(check(sum(items), floor)).toEqual([]);
  });

  it("files Whisperwood's rank 30 and 50 Trials, routes and Greymaw under Whisperwood (POW-M8-03C3)", () => {
    const { items } = collectItems();
    const ww = sum(items).find((l) => l.region === 'whisperwood')!;
    // regions/02-whisperwood section 14: 1,171 minutes.
    expect(ww.budgetMinutes).toBe(1171);
    const row = (c: string) => ww.rows.find((r) => r.category === c)!;
    expect(row('trials30')).toMatchObject({ count: 12, minutes: 120 });
    // POW-M8-09 part D added nine rank 50 Trials of about 15 minutes each.
    expect(row('trials50')).toMatchObject({ count: 12, minutes: 180 });
    expect(row('pois')).toMatchObject({ count: 30, minutes: 120 });
    expect(row('requests')).toMatchObject({ count: 25, minutes: 255 });
    const extras = items.filter((i) => i.region === 'whisperwood' && i.category === 'extras');
    expect(extras.map((i) => i.id)).toEqual(
      expect.arrayContaining(['route.reedwalk', 'route.fog_ring_approach', 'creature.greymaw']),
    );
    // No Whisperwood piece lands in Dawnmeadow's rank 15 table.
    const dm = sum(items).find((l) => l.region === 'dawnmeadow')!;
    expect(dm.rows.find((r) => r.category === 'trials30')!.count).toBe(0);
  });

  it('rejects an estimate that is missing, zero, negative or fractional', () => {
    for (const m of [0, -3, 2.5, Number.NaN, Infinity, '8', null, undefined])
      expect(validMinutes(m), String(m)).toBe(false);
    for (const m of [1, 8, 45]) expect(validMinutes(m), String(m)).toBe(true);
  });
});

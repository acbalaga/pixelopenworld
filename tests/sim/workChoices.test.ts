import { describe, expect, it } from 'vitest';
import type { Choice, Dialogue } from '../../src/content/dialogue/types';
import { dialogueTable, requestTable } from '../../src/content/registry';
import { JOBS_A_PAGE } from '../../src/content/requests/work';
import { TRIALS, trialKey } from '../../src/content/skills';
import { giverMark } from '../../src/sim/giverMarks';
import { holds, startNode } from '../../src/sim/journal';
import type { RequestRecord, SimState } from '../../src/sim/state';
import { rig, say } from '../support/requestPlay';

/**
 * What people offer in a talk (POW-M9-30, owner request of 2026-12-29: "Only surface them when
 * ready or available"): a job shows while it can be taken or is under way, the door to the jobs
 * shows while there is one, and a talk can always be ended.
 */
type Is = 'none' | 'active' | 'ready' | 'done';
const r = rig('npc.reeve');
const { s, me } = r;
const journal = s.entities.comps.journal[me]!;

const record = (id: string, is: Is): RequestRecord => {
  const def = requestTable()[id]!;
  const first = def.solutions[0]!;
  return {
    state: is as 'active',
    solution: is === 'active' ? null : first.id,
    prog: Object.fromEntries(def.solutions.map((w) => [w.id, { step: 0, p: { n: 0, t0: 0 } }])),
    progress: 0,
    ...(is === 'done' ? { doneDay: 0 } : {}),
  };
};
function setAll(state: SimState, of: (id: string, i: number) => Is): void {
  const j = state.entities.comps.journal[me]!;
  j.requests = {};
  Object.keys(requestTable()).forEach((id, i) => {
    const is = of(id, i);
    if (is !== 'none') j.requests[id] = record(id, is);
  });
}

const shown = (d: Dialogue, node: string): Choice[] =>
  (d.nodes[node]?.choices ?? []).filter((c) => holds(s, me, c.if));
const pagesOf = (d: Dialogue): string[] => Object.keys(d.nodes).filter((n) => /^work\d*$/.test(n));
const givers = Object.values(dialogueTable()).filter((d) => d.nodes['work']);

/** Every job of a giver that is there now, from the pages' own list of them. */
const there = (d: Dialogue): string[] =>
  d.nodes['work']!.choices!.filter((c) => c.next !== null && !/^work\d+$/.test(c.next))
    .filter((c) =>
      holds(
        s,
        me,
        c.if?.filter((k) => !('anyOf' in k)),
      ),
    )
    .map((c) => c.text);

/** Walks the pages from the first as a player would, and lists the jobs met. */
function walk(d: Dialogue): string[] {
  const out: string[] = [];
  for (let at: string | null = 'work'; at;) {
    const here: Choice[] = shown(d, at);
    const jobs = here.filter((c) => c.next !== null && !/^work\d+$/.test(c.next!));
    expect(jobs.length, `${d.npc} ${at}`).toBeLessThanOrEqual(JOBS_A_PAGE);
    expect(jobs.length, `${d.npc} ${at} is empty`).toBeGreaterThan(0);
    expect(here.at(-1)!.next, `${d.npc} ${at} has no way out`).toBeNull();
    out.push(...jobs.map((c) => c.text));
    at = here.find((c) => /^work\d+$/.test(c.next ?? ''))?.next ?? null;
  }
  return out;
}

/** Every node a talk can reach now. */
function reached(d: Dialogue): string[] {
  const seen = new Set<string>();
  const go = (id: string | null | undefined): void => {
    const at = id === '@start' ? startNode(s, me, d.npc, true) : id;
    if (!at || seen.has(at)) return;
    seen.add(at);
    go(d.nodes[at]?.next);
    for (const c of shown(d, at)) go(c.next);
  };
  go(startNode(s, me, d.npc));
  return [...seen];
}

function check(): void {
  for (const d of givers) {
    const jobs = there(d);
    const doors = Object.values(d.nodes).flatMap((n) =>
      (n.choices ?? []).filter((c) => c.next === 'work'),
    );
    expect(doors.length, d.npc).toBeGreaterThan(0);
    for (const door of doors) expect(holds(s, me, door.if), d.npc).toBe(jobs.length > 0);
    if (jobs.length > 0) expect(walk(d), d.npc).toEqual(jobs);
  }
  for (const d of Object.values(dialogueTable()))
    for (const at of reached(d)) {
      const n = d.nodes[at]!;
      if (!n.choices?.length) continue;
      const here = shown(d, at);
      expect(here.length, `${d.npc} ${at} leaves nothing to say`).toBeGreaterThan(0);
      expect(here.length, `${d.npc} ${at}`).toBeLessThanOrEqual(6);
      expect(
        here.some((c) => c.next === null || !d.nodes[c.next]?.choices),
        `${d.npc} ${at} has no way out`,
      ).toBe(true);
    }
}

describe('the choices of a talk (POW-M9-30)', () => {
  it('show every job that is there and no other, whatever is taken, ready or done', () => {
    setAll(s, () => 'none');
    check();
    setAll(s, () => 'active');
    check();
    const states: Is[] = ['none', 'active', 'ready', 'done', 'done'];
    let seed = 7;
    for (let round = 0; round < 25; round++) {
      setAll(s, () => {
        seed = (Math.imul(seed, 1103515245) + 12345) >>> 1;
        return states[(seed >>> 8) % states.length]!;
      });
      check();
    }
  });

  it('no longer ask for work once all of it is done, and keep what else there is to say', () => {
    setAll(s, () => 'done');
    s.entities.comps.skills[me]!.passed = Object.values(TRIALS).map((t) =>
      trialKey(t.skill, t.threshold),
    );
    check();
    const table = dialogueTable();
    for (const d of Object.values(table))
      for (const at of reached(d))
        for (const c of shown(d, at)) {
          expect(c.next, `${d.npc} ${at}`).not.toBe('work');
          expect(c.next, `${d.npc} ${at}`).not.toBe('rq_tests');
          expect(c.do?.some((e) => 'startRequest' in e) ?? false, `${d.npc} ${c.text}`).toBe(false);
        }
    // The shops and the friendly talk are as they were.
    const shops = (which: (d: Dialogue) => string[]): number =>
      Object.values(table).flatMap((d) =>
        which(d).flatMap((at) =>
          shown(d, at)
            .filter((c) => c.do?.some((e) => 'openShop' in e))
            .map((c) => c.text),
        ),
      ).length;
    expect(shops(reached)).toBeGreaterThan(20);
    s.entities.comps.skills[me]!.passed = [];
  });

  it('bring the door back when a job opens later', () => {
    for (const d of givers) {
      setAll(s, () => 'done');
      expect(giverMark(s, me, d.npc) ?? 'none').not.toBe('ready');
      const last = d.nodes['work']!.choices!.find((c) => c.if?.some((k) => 'request' in k))!;
      const id = last.if!.flatMap((k) =>
        'request' in k && k.is === 'none' ? [k.request] : [],
      )[0]!;
      const requires = last.if!.filter((k) => !('request' in k) && !('anyOf' in k));
      delete journal.requests[id];
      const door = Object.values(d.nodes)
        .flatMap((n) => n.choices ?? [])
        .find((c) => c.next === 'work')!;
      expect(holds(s, me, door.if), d.npc).toBe(holds(s, me, requires));
    }
  });

  it('take a job from any page through the talk itself', () => {
    setAll(s, () => 'none');
    let paged = 0;
    for (const d of givers) {
      if (pagesOf(d).length < 2) continue;
      for (const at of pagesOf(d)) {
        const c = shown(d, at).find((x) => x.next?.endsWith('_ask'));
        if (!c) continue;
        const g = rig(d.npc);
        const ask = d.nodes[c.next!]!;
        g.tick(
          say(
            d.npc,
            ask.id,
            ask.choices!.findIndex((x) => x.do?.length),
          ),
        );
        expect(
          Object.keys(g.s.entities.comps.journal[g.me]!.requests),
          `${d.npc} ${at}`,
        ).toHaveLength(1);
        paged++;
      }
    }
    expect(paged).toBeGreaterThan(5);
  });
});

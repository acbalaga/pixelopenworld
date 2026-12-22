import { describe, expect, it } from 'vitest';
import { SKILLS_BALANCE as SB } from '../../src/content/balance/skills';
import { MANUALS } from '../../src/content/items/manuals';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { knows } from '../../src/sim/combat/techniques';
import { TECHNIQUES } from '../../src/content/combat/techniques';
import { give } from '../../src/sim/items';
import type { Command } from '../../src/sim/kernel/commands';
import type { SimEvent } from '../../src/sim/kernel/events';
import { xpToNext } from '../../src/sim/skills';
import { createDemoState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { mapSystem } from '../../src/sim/systems/map';

/**
 * POW-M8-11: a manual for a technique already known is used up and pays its skill one point's
 * worth of XP at the reader's current points. At the skill's highest it is kept and pays nothing.
 */

const HIDE = MANUALS.find((m) => m.technique === 'technique.stealth_hide')!;
const SKILL = HIDE.skill;
const DECIPHER = 'skill.deciphering';

interface Rig {
  s: SimState;
  me: number;
  events: SimEvent[];
  tick: (...c: Command[]) => void;
}

function rig(): Rig {
  const s = createDemoState(13, 0, 'slice');
  s.world = { solidAt: () => 0 };
  const f = feetAt(20, 20);
  const me = createAvatar(s, f.x, f.y);
  mapSystem(s);
  s.events.list.length = 0;
  const events: SimEvent[] = [];
  const tick = (...c: Command[]): void => {
    stepWorld(s, me, { commands: c });
    events.push(...s.events.list);
  };
  tick({ type: 'scheme', scheme: 'classic' });
  events.length = 0;
  return { s, me, events, tick };
}

const skills = (r: Rig) => r.s.entities.comps.skills[r.me]!;
const slotOf = (r: Rig): number =>
  r.s.entities.comps.inventory[r.me]!.slots.findIndex((s) => s?.item === HIDE.id);

/** Gives `copies` of the manual and reads one, so the technique is known and `copies - 1` stay. */
function learned(copies: number): Rig {
  const r = rig();
  give(r.s, r.me, HIDE.id, copies, 'chest');
  r.tick({ type: 'use', slot: slotOf(r) });
  expect(knows(r.s, r.me, TECHNIQUES[HIDE.technique]!)).toBe(true);
  r.events.length = 0;
  return r;
}

/** Puts the skill at `points` with no XP toward the next point. */
function at(r: Rig, points: number): void {
  skills(r).points[SKILL] = points;
  skills(r).xp[SKILL] = 0;
}

describe('a manual for a known technique (POW-M8-11)', () => {
  it('pays the rule from balance, not a number in code', () => {
    expect(SB.knownManual.points).toBe(1);
  });

  for (const points of [0, 15, 30]) {
    it(`is used up and pays one point's worth at ${points} points`, () => {
      const r = learned(2);
      at(r, points);
      const slot = slotOf(r);
      r.tick({ type: 'use', slot });
      expect(r.s.entities.comps.inventory[r.me]!.slots[slot]).toBeNull();
      const studied = r.events.find((e) => e.type === 'manualStudied');
      expect(studied).toMatchObject({ skill: SKILL, xp: xpToNext(points), item: HIDE.id });
      const paid = r.events
        .filter((e) => e.type === 'skillXp' && e.skill === SKILL)
        .reduce((n, e) => n + (e.type === 'skillXp' ? e.amount : 0), 0);
      expect(paid).toBe(xpToNext(points));
      expect(skills(r).points[SKILL]).toBe(points + 1);
    });
  }

  it('matches the owner figures: 150 at 0, about 470 at 15, 900 at 30, 1,650 at 50', () => {
    expect(xpToNext(0)).toBe(150);
    expect(xpToNext(15)).toBe(474);
    expect(xpToNext(30)).toBe(906);
    expect(xpToNext(50)).toBe(1650);
  });

  it('banks the XP when the skill waits on a Trial', () => {
    const r = learned(2);
    const below = SB.thresholds[0]! - 1;
    at(r, below);
    r.tick({ type: 'use', slot: slotOf(r) });
    expect(skills(r).points[SKILL]).toBe(below);
    expect(skills(r).xp[SKILL]).toBeGreaterThanOrEqual(xpToNext(below));
    expect(r.events.some((e) => e.type === 'skillBanked' && e.skill === SKILL)).toBe(true);
  });

  it('at the highest points is kept, pays nothing and says why', () => {
    const r = learned(2);
    at(r, SB.maxPoints);
    const slot = slotOf(r);
    r.tick({ type: 'use', slot });
    expect(r.s.entities.comps.inventory[r.me]!.slots[slot]?.qty).toBe(1);
    expect(r.events.some((e) => e.type === 'manualStudied')).toBe(false);
    expect(r.events.some((e) => e.type === 'skillXp' && e.skill === SKILL)).toBe(false);
    expect(r.events.find((e) => e.type === 'manualKnown')).toMatchObject({ skill: SKILL });
  });

  it('a new manual still teaches and pays Deciphering once; a copy does not pay it again', () => {
    const r = rig();
    give(r.s, r.me, HIDE.id, 2, 'chest');
    r.tick({ type: 'use', slot: slotOf(r) });
    expect(r.events.some((e) => e.type === 'manualRead')).toBe(true);
    const first = skills(r).xp[DECIPHER] ?? 0;
    const firstPoints = skills(r).points[DECIPHER] ?? 0;
    expect(first + firstPoints).toBeGreaterThan(0);
    r.events.length = 0;
    r.tick({ type: 'use', slot: slotOf(r) });
    expect(r.events.some((e) => e.type === 'manualRead')).toBe(false);
    expect(r.events.some((e) => e.type === 'skillXp' && e.skill === DECIPHER)).toBe(false);
    expect(r.events.some((e) => e.type === 'manualStudied')).toBe(true);
  });
});

import { describe, expect, it } from 'vitest';
import { SKILLS_BALANCE } from '../../src/content/balance/skills';
import { SKILLS, TRIALS, PENDING_SKILLS } from '../../src/content/skills';
import { validateSave } from '../../src/save/integrity';
import { xpCeiling } from '../../src/save/integrity/bounds';
import { createAvatar } from '../../src/sim/avatar';
import { validateCommand } from '../../src/sim/kernel/commands';
import { earnCoin } from '../../src/sim/ledger';
import { offerTrial, passTrial, pointsOf, xpToNext } from '../../src/sim/skills';
import { createDemoState, type SimState } from '../../src/sim/state';
import { spawnNpc } from '../../src/sim/systems/npcs';
import { lessonOf, lessonPrice, takeLesson, taughtBy } from '../../src/sim/trainers';
import { lessonWhy } from '../../src/ui/menu/lessonModel';
import { plainFor } from '../support/saves';

/** Lessons for coin (POW-M8-30): "Trainers for skills with cap and at a cost", "Stop at each Trial". */
const NOW = 1_700_000_000_000;
const BLADES = 'skill.blades';
const blades = (at: number): string =>
  Object.values(TRIALS).find((t) => t.skill === BLADES && t.threshold === at)!.id;

function game(coin = 100_000): { s: SimState; me: number } {
  const s = createDemoState(5, 0, 'slice');
  s.world = { solidAt: () => 0 };
  const me = createAvatar(s, 0, 0);
  for (const n of ['npc.guard', 'npc.teodor']) spawnNpc(s, n, 0, 0);
  earnCoin(s, me, coin, 'seed');
  return { s, me };
}
const purse = (s: SimState, me: number): number => s.entities.comps.avatar[me]!.coin;
const learnAll = (s: SimState, me: number, npc: string, skill = BLADES): number => {
  let n = 0;
  while (takeLesson(s, me, npc, skill)) n++;
  return n;
};

describe('lessons', () => {
  it('every skill with a Trial has a teacher in the open, and nobody else teaches', () => {
    const taught = new Set(
      Object.values(TRIALS).flatMap((t) =>
        'npc' in t.giver ? taughtBy(t.giver.npc).map((x) => x.skill) : [],
      ),
    );
    for (const id of Object.keys(SKILLS))
      if (!PENDING_SKILLS.includes(id)) expect(taught.has(id), id).toBe(true);
    expect(taughtBy('npc.thessaly')).toEqual([]);
    expect(taughtBy('npc.reeve')).toEqual([{ skill: 'skill.leadership', cap: 15 }]);
    expect(taughtBy('npc.guard')).toContainEqual({ skill: BLADES, cap: 15 });
    expect(taughtBy('npc.teodor')).toContainEqual({ skill: BLADES, cap: 50 });
  });

  it('gives one point for the price shown, and less of a price when the bar is part full', () => {
    const { s, me } = game();
    const l = lessonOf(s, me, 'npc.guard', BLADES)!;
    expect(l).toMatchObject({ points: 0, xp: xpToNext(0), block: null });
    const before = purse(s, me);
    expect(takeLesson(s, me, 'npc.guard', BLADES)).toBe(true);
    expect(pointsOf(s, me, BLADES)).toBe(1);
    expect(purse(s, me)).toBe(before - l.price);
    const full = lessonOf(s, me, 'npc.guard', BLADES)!.price;
    s.entities.comps.skills[me]!.xp[BLADES] = Math.floor(xpToNext(1) / 2);
    expect(lessonOf(s, me, 'npc.guard', BLADES)!.price).toBeLessThan(full);
  });

  it('stops at the Trial: fills the bar, takes no more coin, and the Trial gives the point', () => {
    const { s, me } = game();
    expect(learnAll(s, me, 'npc.guard')).toBe(15);
    expect(pointsOf(s, me, BLADES)).toBe(14);
    const l = lessonOf(s, me, 'npc.guard', BLADES)!;
    expect(l).toMatchObject({ block: 'trial', trial: 15, price: 0 });
    expect(lessonWhy(l, 'npc.guard')).toBe('Ready for the rank 15 Trial. Pass it to go on.');
    // Nor does a teacher from further out get past it.
    const coin = purse(s, me);
    expect(takeLesson(s, me, 'npc.teodor', BLADES)).toBe(false);
    expect(lessonWhy(lessonOf(s, me, 'npc.teodor', BLADES)!, 'npc.teodor')).toContain('Orla');
    expect(purse(s, me)).toBe(coin);
    offerTrial(s, me, blades(15));
    passTrial(s, me, blades(15));
    expect(pointsOf(s, me, BLADES)).toBe(15);
  });

  it('a teacher goes no further than the Trials they set; the next region goes on', () => {
    const { s, me } = game();
    learnAll(s, me, 'npc.guard');
    passTrial(s, me, blades(15));
    expect(lessonOf(s, me, 'npc.guard', BLADES)).toMatchObject({ block: 'cap' });
    learnAll(s, me, 'npc.teodor');
    expect(pointsOf(s, me, BLADES)).toBe(29);
    passTrial(s, me, blades(30));
    learnAll(s, me, 'npc.teodor');
    expect(pointsOf(s, me, BLADES)).toBe(49);
    passTrial(s, me, blades(50));
    expect(pointsOf(s, me, BLADES)).toBe(50);
    expect(lessonOf(s, me, 'npc.teodor', BLADES)).toMatchObject({ block: 'cap' });
  });

  it('is refused without the coin, out of reach, and for a skill they do not teach', () => {
    const { s, me } = game(3);
    expect(lessonOf(s, me, 'npc.guard', BLADES)).toMatchObject({ block: 'coin' });
    expect(takeLesson(s, me, 'npc.guard', BLADES)).toBe(false);
    earnCoin(s, me, 5000, 'seed');
    expect(takeLesson(s, me, 'npc.guard', 'skill.cooking')).toBe(false);
    expect(takeLesson(s, me, 'npc.smith', 'skill.smithing')).toBe(false);
    expect(pointsOf(s, me, BLADES)).toBe(0);
  });

  it('costs more than the coin an hour of fighting pays for the same XP', () => {
    // reports/housing-pricing.md (801 coin an hour) and reports/xp-rate.md (8,898 XP an hour).
    let xp = 0;
    let coin = 0;
    for (let p = 0; p < 15; p++) {
      xp += xpToNext(p);
      coin += lessonPrice(p, xpToNext(p));
    }
    const hoursByHand = xp / 8898;
    const hoursOfCoin = coin / 801;
    expect(hoursOfCoin).toBeGreaterThan(1.5 * hoursByHand);
    expect(hoursOfCoin).toBeLessThan(3 * hoursByHand);
    for (let p = 1; p < SKILLS_BALANCE.maxPoints; p++)
      expect(lessonPrice(p, xpToNext(p)), String(p)).toBeGreaterThanOrEqual(
        lessonPrice(p - 1, xpToNext(p - 1)),
      );
  });

  it('leaves an honest save Intact, however much was bought at once', () => {
    const { s, me } = game(0);
    // Coin a save can hold after an hour, from the starting seed's own source.
    s.tick = 30 * 3600;
    const clean = (): string[] =>
      validateSave(
        plainFor(s, { playSeconds: 3600, startedAt: NOW - 86_400_000, createdAt: NOW }),
      ).reasons.map((r) => r.code);
    const base = clean();
    earnCoin(s, me, 5000, 'seed');
    const withCoin = clean();
    learnAll(s, me, 'npc.guard');
    expect(clean().filter((c) => !withCoin.includes(c))).toEqual([]);
    expect(base).toEqual([]);
  });

  it('lets lesson coin raise the XP ceiling by what it can buy, and by no more', () => {
    const plain = xpCeiling(BLADES, 60);
    let xp = 0;
    let coin = 0;
    for (let p = 0; p < 50; p++) {
      xp += xpToNext(p);
      coin += lessonPrice(p, xpToNext(p));
    }
    expect(xpCeiling(BLADES, 60, coin) - plain).toBeGreaterThanOrEqual(xp);
    expect(xpCeiling(BLADES, 60, 0)).toBe(plain);
  });

  it('takes only a well-formed command', () => {
    const ok = validateCommand({ type: 'lesson', npc: 'npc.guard', skill: BLADES, more: 1 });
    expect(ok).toEqual({ ok: true, command: { type: 'lesson', npc: 'npc.guard', skill: BLADES } });
    expect(validateCommand({ type: 'lesson', npc: 'guard', skill: BLADES }).ok).toBe(false);
    expect(validateCommand({ type: 'lesson', npc: 'npc.guard' }).ok).toBe(false);
  });
});

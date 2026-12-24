import { TRAINERS } from '../content/balance/trainers';
import { SKILLS_BALANCE } from '../content/balance/skills';
import { PENDING_SKILLS, SKILLS, TRIALS } from '../content/skills';
import { getComp, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { spendCoin } from './ledger';
import { addXpExact, pendingTrial, xpToNext } from './skills';
import type { SimState } from './state';
import { near } from './trade';

/**
 * Lessons (POW-M8-30): coin for skill points, from whoever gives the skill's Trials. A lesson pays
 * exactly the XP the next point still needs, so it is always one point, and it costs less when the
 * bar is part full. It stops at every Trial: at the last point before one it fills the bar, and the
 * point waits for the Trial as it does for XP earned by hand (design/03).
 *
 * Nothing is saved for it: the points are the skill's own, and the coin is the ledger's `lesson`.
 */

/** What each person teaches: the skill, and the highest Trial of it they set. */
const TEACHES: ReadonlyMap<string, readonly { skill: string; cap: number }[]> = (() => {
  const out = new Map<string, { skill: string; cap: number }[]>();
  for (const t of Object.values(TRIALS)) {
    if (!('npc' in t.giver) || !SKILLS[t.skill] || PENDING_SKILLS.includes(t.skill)) continue;
    const list = out.get(t.giver.npc) ?? [];
    const cap = Math.min(t.threshold, TRAINERS.maxPoints);
    const had = list.find((x) => x.skill === t.skill);
    if (had) had.cap = Math.max(had.cap, cap);
    else list.push({ skill: t.skill, cap });
    out.set(t.giver.npc, list);
  }
  return out;
})();

/** The skills a person teaches, each with the points they teach it to. Empty for most people. */
export const taughtBy = (npc: string): readonly { skill: string; cap: number }[] =>
  TEACHES.get(npc) ?? [];

/** Coin for `xp` more XP in a skill at `points`. At least 1. */
export function lessonPrice(points: number, xp: number): number {
  let coin = 0;
  for (const b of TRAINERS.coinPer100Xp) if (points >= b.from) coin = b.coin;
  return Math.max(1, Math.ceil((xp * coin) / 100));
}

/** The least coin any lesson asks for 100 XP: what bounds the XP that lesson coin can have bought. */
export const LESSON_COIN_MIN = Math.min(...TRAINERS.coinPer100Xp.map((b) => b.coin));

export type LessonBlock = 'trial' | 'cap' | 'coin';

export interface Lesson {
  skill: string;
  /** Points the person teaches it to. */
  cap: number;
  points: number;
  /** XP the lesson pays, and its price. 0 when there is nothing to teach now. */
  xp: number;
  price: number;
  /** The Trial the skill waits on after this lesson, or now: the points it guards. */
  trial: number | null;
  block: LessonBlock | null;
}

/** The lesson a person would give in a skill now. Null if they do not teach it. */
export function lessonOf(
  state: SimState,
  who: EntityId,
  npc: string,
  skill: string,
): Lesson | null {
  const t = taughtBy(npc).find((x) => x.skill === skill);
  const s = getComp(state.entities, who, 'skills');
  if (!t || !s) return null;
  const points = s.points[skill] ?? 0;
  const trial = pendingTrial(s, skill);
  const none = { skill, cap: t.cap, points, xp: 0, price: 0, trial };
  if (points >= t.cap || points >= SKILLS_BALANCE.maxPoints) return { ...none, block: 'cap' };
  const xp = xpToNext(points) - (s.xp[skill] ?? 0);
  // The bar is full and the point waits on its Trial: coin does not go past it.
  if (xp <= 0) return { ...none, block: 'trial' };
  const price = lessonPrice(points, xp);
  const coin = getComp(state.entities, who, 'avatar')?.coin ?? 0;
  return { ...none, xp, price, block: coin < price ? 'coin' : null };
}

/** Takes a lesson: the coin leaves the purse and the skill gains the point's worth of XP. */
export function takeLesson(state: SimState, who: EntityId, npc: string, skill: string): boolean {
  const l = lessonOf(state, who, npc, skill);
  if (!l || l.block || !near(state, who, npc)) return false;
  spendCoin(state, who, l.price, 'lesson');
  // The exact sum: a rested pupil does not get more for the same coin.
  addXpExact(state, who, skill, l.xp);
  emit(state.events, { type: 'lessonTaken', who, npc, skill, price: l.price });
  return true;
}

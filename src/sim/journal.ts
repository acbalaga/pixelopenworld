import { findDialogue } from '../content/registry';
import { isAwake } from './skills';
import type { Cond } from '../content/dialogue/types';
import { TRIALS } from '../content/skills';
import { countItem } from './items';
import { renownIn } from './renown';
import { heartsOf } from './friendship';
import { trialPassed } from './skills';
import { currentWeather, dayPhase, seasonOf } from './time';
import { getComp, type EntityId } from './kernel/entities';
import type { Journal, SimState } from './state';

/** A fresh journal. */
export function newJournal(): Journal {
  return {
    flags: [],
    learnedVia: {},
    hints: [],
    hint: null,
    requests: {},
    renown: {},
    tradeCoin: {},
    pinned: null,
    singulars: {},
    bestiary: {},
  };
}

/** State of a request for the avatar: `none` if never taken. */
export function requestState(j: Journal, id: string): 'none' | 'active' | 'ready' | 'done' {
  return j.requests[id]?.state ?? 'none';
}

/**
 * Jobs finished: each of the people's own, and every one from a board. The ledger counts those, since
 * the oldest leave the journal.
 */
export const jobsDone = (state: SimState, j: Journal): number =>
  Object.values(j.requests).filter((r) => r.state === 'done' && !r.gen).length +
  (state.ledger.requestRewards.n ?? 0);

/** True if every condition holds for `who`. */
export function holds(state: SimState, who: EntityId, conds: readonly Cond[] | undefined): boolean {
  if (!conds) return true;
  const j = getComp(state.entities, who, 'journal');
  const inv = getComp(state.entities, who, 'inventory');
  const sk = getComp(state.entities, who, 'skills');
  if (!j) return false;
  return conds.every((c) => {
    if ('flag' in c) return j.flags.includes(c.flag) !== (c.not === true);
    if ('item' in c) return (inv ? countItem(inv, c.item) : 0) >= c.atLeast;
    if ('skill' in c) return (sk?.points[c.skill] ?? 0) >= c.atLeast;
    if ('awake' in c) return sk ? isAwake(sk, c.awake) : false;
    if ('trial' in c) {
      const t = TRIALS[c.trial];
      const on =
        c.is === 'offered'
          ? sk?.offered.includes(c.trial)
          : t && sk
            ? trialPassed(sk, t.skill, t.threshold)
            : false;
      return (on === true) !== (c.not === true);
    }
    if ('pathWorn' in c)
      return (
        (getComp(state.entities, who, 'paths')?.worn.includes(c.pathWorn) === true) !==
        (c.not === true)
      );
    if ('pathEarned' in c)
      return (
        (getComp(state.entities, who, 'paths')?.earned.includes(c.pathEarned) === true) !==
        (c.not === true)
      );
    if ('recipe' in c) return (inv?.recipes.includes(c.recipe) === true) !== (c.not === true);
    if ('coin' in c) return (getComp(state.entities, who, 'avatar')?.coin ?? 0) >= c.coin;
    if ('renown' in c) return renownIn(state, who, c.renown.region) >= c.renown.atLeast;
    if ('hearts' in c) return heartsOf(state, c.hearts.npc) >= c.hearts.atLeast;
    if ('partner' in c) {
      const p = state.friends.partner;
      return (c.partner === '*' ? p !== null : p === c.partner) !== (c.not === true);
    }
    if ('house' in c) return state.home.house > 0 === c.house;
    if ('jobs' in c) {
      const n = jobsDone(state, j);
      if (n < (c.jobs.atLeast ?? 0) || n >= (c.jobs.below ?? Infinity)) return false;
      const inHand = Object.values(j.requests).some((q) => q.state !== 'done');
      return !(c.jobs.idle && inHand);
    }
    if ('phase' in c) return c.phase.includes(dayPhase(state.worldTick));
    if ('season' in c) return c.season.includes(seasonOf(state.worldTick));
    if ('weather' in c) return c.weather.includes(currentWeather(state));
    if ('anyOf' in c) {
      const n = c.anyOf.filter((list) => holds(state, who, list)).length;
      return n >= c.atLeast && (c.below === undefined || n < c.below);
    }
    return requestState(j, c.request) === c.is;
  });
}

/** The node a talk with `npc` starts at for `who`: the first entry whose conditions hold. */
export function startNode(
  state: SimState,
  who: EntityId,
  npc: string,
  /** Leave out the friendship entries: where a heart event, a deed line or a partner talk goes next. */
  plain = false,
): string | null {
  const d = findDialogue(npc);
  if (!d) return null;
  return d.entries.find((e) => !(plain && e.friend) && holds(state, who, e.if))?.node ?? null;
}

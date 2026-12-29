import type { RequestObjective, RequestSolution } from '../../content/requests/types';
import type { RequestRecord } from '../state';

/**
 * Which steps of a way are done and which are open (POW-M9-31). Steps run in order, but for the
 * first `anyOrder` of them. `step` is the first one not done. Ones done ahead of it are kept by
 * their index in `p.crops`, the list of what a step has counted once already, which the steps that
 * can be met in any order have no other use for.
 */
type Prog = RequestRecord['prog'][string];

const ahead = (pr: Prog, i: number): boolean => pr.p.crops?.includes(String(i)) ?? false;

/** Whether the step in hand is one of those that can be done in any order. */
const loose = (sol: RequestSolution, pr: Prog): boolean => pr.step < (sol.anyOrder ?? 0);

export const stepDone = (sol: RequestSolution, pr: Prog, i: number): boolean =>
  i < pr.step || (loose(sol, pr) && ahead(pr, i));

/** The steps that can be done now, by index. Empty once the way is finished. */
export function openSteps(sol: RequestSolution, pr: Prog | undefined): number[] {
  if (!pr || pr.step >= sol.steps.length) return [];
  if (!loose(sol, pr)) return [pr.step];
  const out: number[] = [];
  for (let i = pr.step; i < (sol.anyOrder ?? 0); i++) if (!ahead(pr, i)) out.push(i);
  return out;
}

/** The steps of a way that are still to do. */
export const stepsLeft = (sol: RequestSolution, pr: Prog | undefined): RequestObjective[] =>
  sol.steps.filter((_, i) => !pr || !stepDone(sol, pr, i));

/** Marks an open step done, and moves on to the first that is not. */
export function markDone(sol: RequestSolution, pr: Prog, i: number): void {
  if (i !== pr.step) {
    pr.p.crops = [...(pr.p.crops ?? []), String(i)];
    return;
  }
  const kept = loose(sol, pr) ? (pr.p.crops ?? []) : [];
  let next = i + 1;
  while (kept.includes(String(next))) next++;
  const rest = kept.filter((k) => Number(k) > next);
  pr.step = next;
  pr.p = { n: 0, t0: 0, ...(rest.length > 0 ? { crops: rest } : {}) };
}

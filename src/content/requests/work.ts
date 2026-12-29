import type { Choice, Cond, DialogueNode } from '../dialogue/types';

/**
 * What a giver has to talk about when asked for work (POW-M9-30, owner request of 2026-12-29: "Only
 * surface them when ready or available"). A job is there to be taken, or under way and asked
 * after. Finished ones, and ones not open yet, take no room: the jobs that are there fill the pages
 * from the first, and the door to them shows only while there is one.
 */
export interface Job {
  offer: Choice;
  remind: Choice;
}

/** Jobs on a page. With "Anything else?" and the way out that is the six choices a node may show. */
export const JOBS_A_PAGE = 4;

/** What makes each of a job's two choices show. They never show together, so each counts as one job. */
const shows = (jobs: readonly Job[]): (readonly Cond[])[] =>
  jobs.flatMap((j) => [j.offer.if ?? [], j.remind.if ?? []]);

/** The door on a giver's own menu. It is there while any job is. */
export const workDoor = (jobs: readonly Job[]): Choice => ({
  text: 'dlg.c_work',
  next: 'work',
  if: [{ anyOf: shows(jobs), atLeast: 1 }],
});

/** "Could you test me?", there while one of a person's Trials can be asked for. */
export const testsDoor = (
  offers: readonly Choice[],
  text = 'dlg.c_tests',
  next = 'rq_tests',
): Choice => ({
  text,
  next,
  if: [{ anyOf: offers.map((c) => c.if ?? []), atLeast: 1 }],
});

const pageId = (i: number): string => (i === 0 ? 'work' : `work${i + 1}`);

/** The pages of jobs. Every page knows every job, and shows the ones whose turn falls on it. */
export function workNodes(jobs: readonly Job[]): Record<string, DialogueNode> {
  const out: Record<string, DialogueNode> = {};
  const pages = Math.ceil(jobs.length / JOBS_A_PAGE);
  for (let p = 0; p < pages; p++) {
    const from = p * JOBS_A_PAGE;
    const turn = (c: Choice, i: number): Choice =>
      pages === 1
        ? c
        : {
            ...c,
            if: [
              ...(c.if ?? []),
              { anyOf: shows(jobs.slice(0, i)), atLeast: from, below: from + JOBS_A_PAGE },
            ],
          };
    out[pageId(p)] = {
      id: pageId(p),
      text: 'dlg.rq.work',
      choices: [
        ...jobs.flatMap((j, i) => [turn(j.offer, i), turn(j.remind, i)]),
        ...(p + 1 < pages
          ? [
              {
                text: 'dlg.c_more',
                next: pageId(p + 1),
                if: [{ anyOf: shows(jobs), atLeast: from + JOBS_A_PAGE + 1 }],
              },
            ]
          : []),
        { text: 'dlg.c_bye', next: null },
      ],
    };
  }
  return out;
}

import type { Cond, Dialogue, DialogueNode } from '../dialogue/types';
import { slugOf } from './friendship';

/**
 * What a person says once, unasked, the first talk after it is true (POW-M12-25): their side of a
 * matter the player was sent to hear about, and what they make of how the player lives. Nobody has
 * to like the player first. A Path is known by sight, so a stranger may remark on it, and a life
 * with no jobs in it is remarked on like any other. Each ends by going on to the usual talk.
 */
export interface SpokenLine {
  npc: string;
  /** Names the nodes and the flag that marks it said. One of its own for each person. */
  id: string;
  if: readonly Cond[];
  lines: readonly string[];
}

const said = (npc: string, id: string): string => `sp.${slugOf(npc)}.${id}`;
const key = (npc: string, id: string, i: number): string => `${said(npc, id)}_${i}`;

/** Their side of it, when a job sends the player to hear it. Under way still, if others are to be asked too. */
export const heard = (npc: string, job: string, ...lines: string[]): SpokenLine => ({
  npc,
  id: job,
  if: [
    {
      anyOf: [
        [{ request: `request.${job}`, is: 'active' }],
        [{ request: `request.${job}`, is: 'ready' }],
      ],
      atLeast: 1,
    },
  ],
  lines,
});

/** The same, for a job whose last step is the talk: only once the steps before it are done. */
export const heardLast = (npc: string, job: string, ...lines: string[]): SpokenLine => ({
  npc,
  id: job,
  if: [{ request: `request.${job}`, is: 'ready' }],
  lines,
});

/** What they say to somebody who has earned this Path, worn or not. */
export const onPath = (npc: string, path: string, line: string): SpokenLine => ({
  npc,
  id: path,
  if: [{ pathEarned: `path.${path}` }],
  lines: [line],
});

/** What they say of a way of living that is no Path: a house, a name made with hardly a job taken. */
export const onLife = (
  npc: string,
  id: string,
  when: readonly Cond[],
  line: string,
): SpokenLine => ({ npc, id, if: when, lines: [line] });

/** Well known in a land, next to no jobs done anywhere and none in hand: the town came to know them by their living. */
export const OWN_WAY = (region: string): readonly Cond[] => [
  { renown: { region, atLeast: 5 } },
  { jobs: { below: 3, idle: true } },
];

/** Puts a region's spoken lines in front of everything its people say. */
export function withSpoken(
  base: Readonly<Record<string, Dialogue>>,
  list: readonly SpokenLine[],
): Record<string, Dialogue> {
  const out: Record<string, Dialogue> = { ...base };
  for (const npc of new Set(list.map((l) => l.npc))) {
    const d = out[npc];
    if (!d) continue;
    const mine = list.filter((l) => l.npc === npc);
    const nodes: Record<string, DialogueNode> = { ...d.nodes };
    for (const l of mine)
      l.lines.forEach((_, i) => {
        const id = `sp_${l.id}_${i}`;
        nodes[id] = {
          id,
          text: key(npc, l.id, i),
          next: i + 1 < l.lines.length ? `sp_${l.id}_${i + 1}` : '@start',
          ...(i === 0 ? { do: [{ setFlag: said(npc, l.id) }] } : {}),
        };
      });
    const entries = mine.map((l) => ({
      if: [...l.if, { flag: said(npc, l.id), not: true }],
      node: `sp_${l.id}_0`,
      friend: true as const,
    }));
    out[npc] = { ...d, entries: [...entries, ...d.entries], nodes };
  }
  return out;
}

/** The strings of a region's spoken lines, for its pack. */
export const spokenStrings = (list: readonly SpokenLine[]): Record<string, string> =>
  Object.fromEntries(
    list.flatMap((l) => l.lines.map((text, i) => [key(l.npc, l.id, i), text] as const)),
  );

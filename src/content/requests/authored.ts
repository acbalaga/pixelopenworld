import type { Choice, Cond, Dialogue, DialogueNode } from '../dialogue/types';
import { requestFlow } from './flow';
import type { RequestDef, RequestObjective } from './types';

/**
 * Authored requests as a region writes them (POW-M4-12): the job, the asker's words, one line per
 * way to finish, and what the giver says. Each region keeps its own table in its pack; the
 * builders here turn a table into `RequestDef`s, strings and conversation, the same for every
 * region (POW-M8-03C2).
 */
export interface AuthoredRequest {
  /** `request.<key>`; also names its dialogue nodes. */
  key: string;
  /** The row of the region doc's table it stands for. */
  row: string;
  giver: string;
  title: string;
  ask: string;
  ways: { id: string; label: string; steps: RequestObjective[] }[];
  reward: {
    coin: number;
    coinBefore?: number;
    renown: number;
    items?: { item: string; qty: number }[];
  };
  estMinutes: number;
  /** Items handed over when the request is taken. */
  give?: { item: string; qty: number }[];
  /** Map places the ask names (POW-M6-28): marked on the map while the request is under way. */
  marks?: string[];
  /**
   * Shown and taken only when these hold (G4 playtest): a new character does not know the town's
   * troubles yet. A giver offers a job that needs a skill once the player has used it, and the
   * far or weighty ones once the town has come to know them (Renown).
   */
  requires?: Cond[];
  /** A Thread stage: the Thread it belongs to, and the stage before it, which must be done first. */
  thread?: { id: string; after?: string };
  /** What the giver says. `offer` and `remind` are the player's two buttons. */
  talk: { offer: string; remind: string; accepted: string; progress: string; report: string };
}

/** The request defs a table makes, raising Renown in `region`. */
export function requestDefs(
  list: readonly AuthoredRequest[],
  region: string,
): Record<string, RequestDef> {
  const out: Record<string, RequestDef> = {};
  for (const a of list) {
    const id = `request.${a.key}`;
    out[id] = {
      id,
      giver: { npc: a.giver },
      kind: 'authored',
      region,
      titleKey: `${id}.title`,
      askKey: `${id}.ask`,
      solutions: a.ways.map((w) => ({
        id: w.id,
        labelKey: `${id}.${w.id}`,
        steps: w.steps,
      })),
      reward: {
        coin: a.reward.coin,
        ...(a.reward.coinBefore !== undefined ? { coinBefore: a.reward.coinBefore } : {}),
        items: a.reward.items ?? [],
        renown: a.reward.renown,
      },
      ...(a.thread?.after || a.requires
        ? {
            requires: [
              ...(a.requires ?? []),
              ...(a.thread?.after
                ? [{ request: `request.${a.thread.after}`, is: 'done' as const }]
                : []),
            ],
          }
        : {}),
      ...(a.thread ? { thread: a.thread.id } : {}),
      ...(a.give ? { give: a.give } : {}),
      ...(a.marks ? { marks: a.marks } : {}),
      estMinutes: a.estMinutes,
    };
  }
  return out;
}

/** The strings a table makes: titles, asks, ways, and the giver's lines. */
export function requestStrings(list: readonly AuthoredRequest[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const a of list) {
    const id = `request.${a.key}`;
    out[`${id}.title`] = a.title;
    out[`${id}.ask`] = a.ask;
    for (const w of a.ways) out[`${id}.${w.id}`] = w.label;
    out[`dlg.rq.c_${a.key}`] = a.talk.offer;
    out[`dlg.rq.c_${a.key}_remind`] = a.talk.remind;
    out[`dlg.rq.${a.key}_accepted`] = a.talk.accepted;
    out[`dlg.rq.${a.key}_progress`] = a.talk.progress;
    out[`dlg.rq.${a.key}_report`] = a.talk.report;
  }
  return out;
}

/** The ask, the stage before and the requirements a job waits on, for its offer. */
const gatesOf = (a: AuthoredRequest): Cond[] => [
  ...(a.requires ?? []),
  ...(a.thread?.after ? [{ request: `request.${a.thread.after}`, is: 'done' as const }] : []),
];

/**
 * Gives each giver in `list` their jobs: a turn-in entry for each, and a "Have you any work?"
 * door on `hosts` (default the greeting) to a work node, three jobs a page. The door shows only
 * when some job could be offered: what every job needs, the door needs.
 */
export function withRequests(
  base: Readonly<Record<string, Dialogue>>,
  list: readonly AuthoredRequest[],
  hosts: Readonly<Record<string, readonly string[]>> = {},
): Record<string, Dialogue> {
  const out: Record<string, Dialogue> = { ...base };
  for (const npc of [...new Set(list.map((a) => a.giver))]) {
    const d = base[npc];
    if (!d) continue;
    const nodes: Record<string, DialogueNode> = { ...d.nodes };
    const flows = list
      .filter((a) => a.giver === npc)
      .map((a) => {
        const f = requestFlow(a.key, `request.${a.key}`, 'rq', `request.${a.key}.ask`);
        const gates = gatesOf(a);
        return gates.length > 0
          ? { ...f, offer: { ...f.offer, if: [...(f.offer.if ?? []), ...gates] }, gates }
          : { ...f, gates };
      });
    for (const f of flows) Object.assign(nodes, f.nodes);
    const pages: (typeof flows)[] = [];
    for (let i = 0; i < flows.length; i += 3) pages.push(flows.slice(i, i + 3));
    pages.forEach((page, i) => {
      const id = i === 0 ? 'work' : `work${i + 1}`;
      nodes[id] = {
        id,
        text: 'dlg.rq.work',
        choices: [
          ...page.flatMap((f) => [f.offer, f.remind]),
          ...(i + 1 < pages.length ? [{ text: 'dlg.c_more', next: `work${i + 2}` }] : []),
          { text: 'dlg.c_bye', next: null },
        ],
      };
    });
    const shared = flows[0]!.gates.filter((c) =>
      flows.every((f) => f.gates.some((g) => JSON.stringify(g) === JSON.stringify(c))),
    );
    const door: Choice = {
      text: 'dlg.c_work',
      next: 'work',
      ...(shared.length > 0 ? { if: shared } : {}),
    };
    for (const h of hosts[npc] ?? ['greet']) {
      const n = nodes[h];
      if (!n?.choices) continue;
      // Before the last choice, which is the way out.
      const at = n.choices.length - 1;
      nodes[h] = { ...n, choices: [...n.choices.slice(0, at), door, ...n.choices.slice(at)] };
    }
    out[npc] = { ...d, entries: [...flows.map((f) => f.ready), ...d.entries], nodes };
  }
  return out;
}

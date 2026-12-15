import type { Choice, Cond, DialogueNode } from '../dialogue/types';

/**
 * One request's conversation: the four nodes (ask, accepted, progress, report), the entry that
 * turns it in, and the two choices that reach it. The ask line is the request's own text.
 */
export function requestFlow(
  key: string,
  request: string,
  npc: string,
  askText: string,
): {
  nodes: Record<string, DialogueNode>;
  ready: { if: readonly Cond[]; node: string };
  offer: Choice;
  remind: Choice;
} {
  const is = (state: 'none' | 'active' | 'ready'): { request: string; is: typeof state } => ({
    request,
    is: state,
  });
  return {
    nodes: {
      [`${key}_ask`]: {
        id: `${key}_ask`,
        text: askText,
        choices: [
          { text: 'dlg.c_accept', next: `${key}_accepted`, do: [{ startRequest: request }] },
          { text: 'dlg.c_later', next: null },
        ],
      },
      [`${key}_accepted`]: {
        id: `${key}_accepted`,
        text: `dlg.${npc}.${key}_accepted`,
        next: null,
      },
      [`${key}_progress`]: {
        id: `${key}_progress`,
        text: `dlg.${npc}.${key}_progress`,
        next: null,
      },
      [`${key}_report`]: {
        id: `${key}_report`,
        text: `dlg.${npc}.${key}_report`,
        do: [{ turnIn: request }],
        next: null,
      },
    },
    ready: { if: [is('ready')], node: `${key}_report` },
    offer: { text: `dlg.${npc}.c_${key}`, next: `${key}_ask`, if: [is('none')] },
    remind: { text: `dlg.${npc}.c_${key}_remind`, next: `${key}_progress`, if: [is('active')] },
  };
}

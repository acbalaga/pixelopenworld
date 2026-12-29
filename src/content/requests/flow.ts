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
  /** For each way that only asks for things that can have happened already: that they have. */
  already: readonly (readonly Cond[])[] = [],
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
          {
            text: 'dlg.c_accept',
            next: `${key}_accepted`,
            do: [{ startRequest: request }],
            ...(already.length > 0 ? { if: [{ anyOf: already, atLeast: 0, below: 1 }] } : {}),
          },
          // Done before it was asked: straight to what the asker says of it (POW-M9-31).
          ...(already.length > 0
            ? [
                {
                  text: 'dlg.c_did',
                  next: `${key}_report`,
                  do: [{ startRequest: request }],
                  if: [{ anyOf: already, atLeast: 1 }],
                },
              ]
            : []),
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

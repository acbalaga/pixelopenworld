import { grandmasterOffers } from '../skills/grandmasterTrials';
import type { Choice, DialogueNode } from '../dialogue/types';

/**
 * The rank 100 Trials a person sets, as choices for their list of tests (POW-M9-10 part C). Each is
 * offered once the rank 75 one is passed. Adds the node with the giver's words to `nodes`.
 */
export const lastOffers = (npc: string, nodes: Record<string, DialogueNode>): Choice[] =>
  grandmasterOffers(npc).map(({ trial, button }) => {
    const node = `rq_offer_${trial.replace(/^trial\./, '').replace('.', '_')}`;
    nodes[node] = { id: node, text: `${trial}.intro`, next: null };
    return {
      text: button,
      next: node,
      if: [
        { trial, is: 'passed', not: true },
        { trial: trial.replace(/\.100$/, '.75'), is: 'passed' },
      ],
      do: [{ offerTrial: trial }],
    };
  });

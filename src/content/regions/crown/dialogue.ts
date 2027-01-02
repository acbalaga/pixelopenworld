import { testsDoor } from '../../requests/work';
import type { DollSpec } from '../../dolls/parts';
import type { Choice, Dialogue, DialogueNode, NpcDef } from '../../dialogue/types';
import { withFriendship } from '../../people/friendshipDialogue';
import { withSpoken } from '../../people/spoken';
import { withRequests } from '../../requests/authored';
import { CROWN_TRIALS } from '../../skills/crownTrials';
import { rankTrialButton, rankTrialId } from '../../skills/whisperwoodTrials';
import { lastOffers } from '../../skills/lastOffers';
import { FRIEND_LIST } from './people/friendship';
import { SPOKEN } from './people/spoken';
import { CR_EVERY } from './requests/authored';

/**
 * The Crown's hermits as NPCs (POW-M9-08, regions/08-the-crown): how each looks, what they say on a first
 * talk, and the Trial door of each. Nobody keeps a shop up here. Their requests and quest line stages
 * are in `requests/`. Text is in `STRINGS` below. No em dashes; nothing here explains the hidden layer.
 */
const doll = (
  body: DollSpec['body'],
  skin: DollSpec['skin'],
  hair: DollSpec['hair'],
  hairColor: DollSpec['hairColor'],
  top: DollSpec['top'],
  topColor: DollSpec['topColor'],
  bottom: DollSpec['bottom'],
  bottomColor: DollSpec['bottomColor'],
  mainHand: DollSpec['mainHand'] = 'none',
): DollSpec => ({
  body,
  skin,
  hair,
  hairColor,
  top,
  topColor,
  bottom,
  bottomColor,
  mainHand,
  offHand: 'none',
});

/** id, name, look. The order is the region index's: it is load-bearing for Traveler handles. */
export const LOOKS: readonly [string, string, DollSpec][] = [
  [
    'maud',
    'Maud',
    doll('b', 'umber', 'shaggy', 'grey', 'vest', 'ochre', 'trousers', 'slate', 'maul'),
  ],
  ['aldous', 'Aldous', doll('a', 'light', 'short', 'white', 'tunic', 'blue', 'trousers', 'slate')],
  ['hester', 'Hester', doll('b', 'peach', 'bun', 'white', 'robe', 'rose', 'skirt', 'blue')],
  ['ambrose', 'Ambrose', doll('a', 'deep', 'none', 'black', 'vest', 'green', 'trousers', 'brown')],
  [
    'winifred',
    'Winifred',
    doll('b', 'bronze', 'braid', 'grey', 'tunic', 'red', 'trousers', 'brown'),
  ],
  [
    'roswell',
    'Roswell',
    doll('a', 'pale', 'curly', 'ginger', 'tunic', 'violet', 'trousers', 'ochre'),
  ],
];

export const NPCS: Readonly<Record<string, NpcDef>> = Object.fromEntries(
  LOOKS.map(([id, name, d]) => [`npc.${id}`, { id: `npc.${id}`, name, facing: 'down', doll: d }]),
);

/** The first-talk node of each hermit: a greeting, their Trial's door, and the way out. */
function base(): Record<string, Dialogue> {
  const out: Record<string, Dialogue> = {};
  for (const [id] of LOOKS) {
    const npc = `npc.${id}`;
    const nodes: Record<string, DialogueNode> = {};
    const offers: Choice[] = CROWN_TRIALS.filter((t) => t.giver === npc).map((t) => {
      const trial = rankTrialId(t);
      const node = `rq_offer_${trial.replace(/^trial\./, '').replace('.', '_')}`;
      nodes[node] = { id: node, text: `${trial}.intro`, next: null };
      // A rank 75 Trial is offered once the rank 50 one is passed.
      return {
        text: rankTrialButton(t),
        next: node,
        if: [
          { trial, is: 'passed' as const, not: true },
          { trial: trial.replace(/\.75$/, '.50'), is: 'passed' as const },
        ],
        do: [{ offerTrial: trial }],
      };
    });
    const tested = [...offers, ...lastOffers(npc, nodes)];
    nodes['rq_tests'] = {
      id: 'rq_tests',
      text: 'dlg.rq.tests',
      choices: [...tested, { text: 'dlg.c_bye', next: null }],
    };
    nodes['greet'] = {
      id: 'greet',
      text: `dlg.${id}.greet`,
      choices: [testsDoor(tested), { text: 'dlg.c_bye', next: null }],
    };
    out[npc] = { npc, entries: [{ node: 'greet' }], nodes };
  }
  return out;
}

export const DIALOGUES: Readonly<Record<string, Dialogue>> = withSpoken(
  withFriendship(withRequests(base(), CR_EVERY), FRIEND_LIST),
  SPOKEN,
);

/** The words of the first talks. */
export const STRINGS: Readonly<Record<string, string>> = {
  'dlg.maud.greet':
    'Not there. One step left. One more. Thank you. That is not going to fall today, but I would rather that it did not have the choice.',
  'dlg.aldous.greet':
    'Halt. Good. Most people do not. State your business, please. Any business will do. It is only that I have a book, and it has been empty since the spring.',
  'dlg.hester.greet':
    'You came by the plank! Did it bounce? It is meant to bounce. Sit down, dear, and hold on to the arm of the chair for the first minute or so.',
  'dlg.ambrose.greet':
    'Morning. Mind that one, it is only a year old. You can sit on that one. That one does not mind anything.',
  'dlg.winifred.greet':
    'How many of you are there? Just you? Are you sure? Look behind you. Good. One. Come and get warm.',
  'dlg.roswell.greet':
    'Hello! Do not shut the gate. Or do. No, do, there is a goat. Do you smell burning? That is all right. That is only the roof.',
};

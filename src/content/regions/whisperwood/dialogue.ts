import { testsDoor } from '../../requests/work';
import type { DollSpec } from '../../dolls/parts';
import type { Choice, Dialogue, DialogueNode, NpcDef, ShopDef } from '../../dialogue/types';
import { withFriendship } from '../../people/friendshipDialogue';
import { withSpoken } from '../../people/spoken';
import { withRequests } from '../../requests/authored';
import { WW_EVERY } from './requests/authored';
import { WHISPERWOOD_TRIALS, rankTrialButton, rankTrialId } from '../../skills/whisperwoodTrials';
import { FRIEND_LIST } from './people/friendship';
import { SPOKEN } from './people/spoken';

/**
 * Whisperwood's people as NPCs (POW-M8-03C, regions/02-whisperwood section 9): how each looks, what
 * they say on a first talk, Osric's and Edwy's shops, and the Trial door of each Trial giver.
 * Requests and Threads come with part C2. Text is in `STRINGS` below. No em dashes; nothing here
 * explains the hidden layer.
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
const LOOKS: readonly [string, string, DollSpec][] = [
  ['thessaly', 'Thessaly', doll('b', 'umber', 'long', 'white', 'robe', 'green', 'skirt', 'brown')],
  ['sorrel', 'Sorrel', doll('b', 'peach', 'braid', 'ginger', 'vest', 'green', 'trousers', 'brown')],
  [
    'ysolde',
    'Ysolde',
    doll('b', 'bronze', 'ponytail', 'black', 'tunic', 'slate', 'trousers', 'slate', 'spear'),
  ],
  [
    'hob',
    'Hob',
    doll('a', 'light', 'shaggy', 'brown', 'vest', 'brown', 'trousers', 'ochre', 'bow'),
  ],
  ['corran', 'Corran', doll('a', 'deep', 'short', 'black', 'tunic', 'red', 'trousers', 'brown')],
  ['pim', 'Pim', doll('a', 'peach', 'curly', 'auburn', 'vest', 'ochre', 'trousers', 'brown')],
  ['wick', 'Wick', doll('a', 'pale', 'topknot', 'grey', 'robe', 'slate', 'trousers', 'slate')],
  [
    'greythorn',
    'Greythorn',
    doll('a', 'bronze', 'short', 'grey', 'tunic', 'green', 'trousers', 'slate', 'bow'),
  ],
  [
    'nightjar',
    'Nightjar',
    doll('b', 'light', 'none', 'black', 'tunic', 'slate', 'trousers', 'slate', 'dagger'),
  ],
  ['ondine', 'Ondine', doll('b', 'deep', 'bun', 'blue', 'robe', 'violet', 'skirt', 'violet')],
  ['liss', 'Liss', doll('b', 'pale', 'pigtails', 'blond', 'tunic', 'green', 'skirt', 'green')],
  [
    'kestrel',
    'Kestrel',
    doll('a', 'umber', 'mohawk', 'white', 'vest', 'blue', 'trousers', 'slate'),
  ],
  ['tansy', 'Tansy', doll('b', 'light', 'curly', 'rose', 'tunic', 'rose', 'skirt', 'brown')],
  ['osric', 'Osric', doll('a', 'light', 'short', 'auburn', 'robe', 'ochre', 'trousers', 'brown')],
  ['edwy', 'Edwy', doll('a', 'deep', 'afro', 'black', 'vest', 'brown', 'trousers', 'slate')],
  ['wynn', 'Wynn', doll('b', 'bronze', 'long', 'violet', 'robe', 'rose', 'skirt', 'violet')],
  ['fidget', 'Fidget', doll('a', 'peach', 'mohawk', 'green', 'tunic', 'ochre', 'trousers', 'red')],
  ['hale', 'Hale', doll('a', 'umber', 'shaggy', 'grey', 'vest', 'blue', 'trousers', 'brown')],
  ['agaric', 'Mother Agaric', doll('b', 'pale', 'bun', 'grey', 'robe', 'brown', 'skirt', 'green')],
];

export const NPCS: Readonly<Record<string, NpcDef>> = Object.fromEntries(
  LOOKS.map(([id, name, d]) => [`npc.${id}`, { id: `npc.${id}`, name, facing: 'down', doll: d }]),
);

export const SHOPS: Readonly<Record<string, ShopDef>> = {
  // The Bough Market counter: goods for the wood, and silk.
  'shop.osric': {
    id: 'shop.osric',
    npc: 'npc.osric',
    region: 'whisperwood',
    buys: ['gear', 'food', 'materials', 'other'],
    firmness: 35,
    repairs: true,
    purse: { start: 120, max: 220 },
    stock: [
      { item: 'item.trail_biscuit', max: 10 },
      { item: 'item.mushroom_soup', max: 6 },
      { item: 'item.lantern_oil', max: 10 },
      { item: 'item.lantern', max: 2 },
      { item: 'item.water_flask', max: 3 },
      { item: 'item.charm_sun', max: 1 },
      { item: 'item.snare', max: 3 },
      { item: 'item.silk_cloth', max: 4 },
      { item: 'item.thread_spool', max: 6 },
      { item: 'item.hood_silk', max: 2 },
      { item: 'item.wand_ash', max: 1 },
      { item: 'item.staff_ash', max: 1 },
      { item: 'item.orb_quartz', max: 1 },
      { item: 'item.tome_silk', max: 1 },
      { item: 'item.quiver_leather', max: 1 },
      { item: 'item.arrow_bundle', max: 8 },
      { item: 'item.antidote', max: 4 },
    ],
  },
  // Burl Row smithy: tier 2 to 3 stock (section 9).
  'shop.edwy': {
    id: 'shop.edwy',
    npc: 'npc.edwy',
    region: 'whisperwood',
    buys: ['gear', 'tools', 'materials'],
    firmness: 40,
    purse: { start: 160, max: 260 },
    stock: [
      { item: 'item.sword_iron', max: 2 },
      { item: 'item.spear_iron', max: 2 },
      { item: 'item.maul_iron', max: 2 },
      { item: 'item.spell_rod_iron', max: 1 },
      { item: 'item.shield_iron', max: 2 },
      { item: 'item.sideblade_iron', max: 1 },
      { item: 'item.bracer_iron', max: 1 },
      { item: 'item.helm_iron', max: 2 },
      { item: 'item.coif_mail', max: 2 },
      { item: 'item.pick_iron', max: 2 },
      { item: 'item.axe_iron', max: 2 },
      { item: 'item.sickle_iron', max: 2 },
      { item: 'item.hammer_iron', max: 2 },
      { item: 'item.iron_ingot', max: 6 },
      { item: 'item.whetstone', max: 10 },
    ],
  },
};

const SHOP_OF: Readonly<Record<string, string>> = {
  'npc.osric': 'shop.osric',
  'npc.edwy': 'shop.edwy',
};

/**
 * The first-talk node of each person: a greeting, a shop door where they keep one, a "Could you
 * test me?" door where they give Trials, and the way out.
 */
/** Map rumors a person tells (POW-M8-03C3): Kestrel sees the Fog Ring and the Hollow Oak from the pine. */
const TELLS: Readonly<Record<string, readonly string[]>> = {
  'npc.kestrel': ['rumor.ww_fog_ring', 'rumor.ww_hollow_oak'],
};

function base(): Record<string, Dialogue> {
  const out: Record<string, Dialogue> = {};
  for (const [id] of LOOKS) {
    const npc = `npc.${id}`;
    const nodes: Record<string, DialogueNode> = {};
    const choices: Choice[] = [];
    const shop = SHOP_OF[npc];
    if (shop) choices.push({ text: `dlg.${id}.c_shop`, next: null, do: [{ openShop: shop }] });

    const tests = WHISPERWOOD_TRIALS.filter((t) => t.giver === npc);
    if (tests.length > 0) {
      const offers: Choice[] = [];
      for (const t of tests) {
        const trial = rankTrialId(t);
        const node = `rq_offer_${trial.replace(/^trial\./, '').replace('.', '_')}`;
        nodes[node] = { id: node, text: `${trial}.intro`, next: null };
        // A rank 50 Trial is offered once the rank 30 one is passed.
        const before = t.threshold === 50 ? trial.replace(/\.50$/, '.30') : null;
        offers.push({
          text: rankTrialButton(t),
          next: node,
          if: [
            { trial, is: 'passed', not: true },
            ...(before ? [{ trial: before, is: 'passed' as const }] : []),
          ],
          do: [{ offerTrial: trial }],
        });
      }
      nodes['rq_tests'] = {
        id: 'rq_tests',
        text: 'dlg.rq.tests',
        choices: [...offers, { text: 'dlg.c_bye', next: null }],
      };
      choices.push(testsDoor(offers));
    }
    // Places a person marks on the player's map (POW-M8-03C3).
    const tells = TELLS[npc];
    if (tells) {
      nodes['tell'] = { id: 'tell', text: `dlg.${id}.tell`, next: null };
      choices.push({
        text: `dlg.${id}.c_tell`,
        next: 'tell',
        do: tells.map((rumor) => ({ rumor })),
      });
    }
    choices.push({ text: 'dlg.c_bye', next: null });
    nodes['greet'] = { id: 'greet', text: `dlg.${id}.greet`, choices };
    out[npc] = { npc, entries: [{ node: 'greet' }], nodes };
  }
  return out;
}

export const DIALOGUES: Readonly<Record<string, Dialogue>> = withSpoken(
  withFriendship(withRequests(base(), WW_EVERY), FRIEND_LIST),
  SPOKEN,
);

/** The words of the first talks and the shop doors. */
export const STRINGS: Readonly<Record<string, string>> = {
  'dlg.thessaly.greet':
    'Welcome under the Bole. Mossgate is old and slow and glad of visitors who mind the roots.',
  'dlg.sorrel.greet':
    'Mind the basket. Everything in it was growing at dawn, and some of it would like to be again.',
  'dlg.ysolde.greet':
    'The Wardens keep the pens and the paths. If you have come to help, there is always work.',
  'dlg.hob.greet': 'Stand behind the line. Nobody walks the range while a string is drawn.',
  'dlg.corran.greet': 'Watch the pit. The saw does not care whose leg it is.',
  'dlg.pim.greet':
    'Come in, come in. Mind the shavings. Half of Mossgate stands on something I mended.',
  'dlg.wick.greet':
    'Early for me. I keep the lamps, so I keep the night. Morning is when I sleep, mostly.',
  'dlg.greythorn.greet':
    'Another map in the making, by the look of your boots. Mine are on the table. Look, do not smudge.',
  'dlg.nightjar.greet': 'You looked up. Most people do not. That is how I like it.',
  'dlg.ondine.greet':
    'Runes are patient. They wait in the stone until someone reads them right. Sit, if you like.',
  'dlg.liss.greet':
    'Show me where it hurts. If it does not hurt, show me what you ate. Most of this forest is one or the other.',
  'dlg.kestrel.greet':
    'The wind comes over the pine first. I hear it before Mossgate does. Today it is mild.',
  'dlg.kestrel.c_tell': 'What can you see from the pine?',
  'dlg.kestrel.tell':
    'North east, white stones standing in the fog. South, an oak so big a family could live in it. I will mark both on your map.',
  'dlg.tansy.greet':
    'Welcome to the Lantern Hollow. Warm by the hearth, soup always on, and no nuts. Something carries them off behind the yard.',
  'dlg.osric.greet':
    'Silk, salt, lamp oil, and a fair price for all three. What can the counter do for you?',
  'dlg.osric.c_shop': 'Show me the counter.',
  'dlg.edwy.greet': 'Iron and better. The wood here eats soft metal. What do you need?',
  'dlg.edwy.c_shop': 'Show me the iron.',
  'dlg.wynn.greet': 'Careful of the loom, it bites. Silk is slow work, and I like it slow.',
  'dlg.fidget.greet':
    'Hold this. No, the other end. Thank you. Lanterns, latches, little engines: ask.',
  'dlg.hale.greet': 'Mind the third board, it talks. Now sit. The carp are thinking about it.',
  'dlg.agaric.greet':
    'Shoes off the moss, dear. It was here first. Sit on the stump. No, the other stump.',
};

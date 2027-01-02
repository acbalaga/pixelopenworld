import { testsDoor } from '../../requests/work';
import type { DollSpec } from '../../dolls/parts';
import type { Choice, Dialogue, DialogueNode, NpcDef, ShopDef } from '../../dialogue/types';
import { seedStock } from '../../farming/seedStock';
import { withFriendship } from '../../people/friendshipDialogue';
import { withSpoken } from '../../people/spoken';
import { SM_HIDDEN_FLAGS } from '../../pois/sunkenMireSingularSites';
import { withRequests } from '../../requests/authored';
import { SUNKEN_MIRE_TRIALS } from '../../skills/sunkenMireTrials';
import { rankTrialButton, rankTrialId } from '../../skills/whisperwoodTrials';
import { lastOffers } from '../../skills/lastOffers';
import { FRIEND_LIST } from './people/friendship';
import { SPOKEN } from './people/spoken';
import { SM_EVERY } from './requests/authored';

/**
 * Sunken Mire's people as NPCs (POW-M9-03 part B, regions/05-sunken-mire section 9): how each looks,
 * what they say on a first talk, the shops, and the Trial door of each Trial giver. Their requests
 * and quest line stages are in `requests/`. Text is in `STRINGS` below. No em dashes; nothing here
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
export const LOOKS: readonly [string, string, DollSpec][] = [
  ['hettie', 'Hettie', doll('b', 'peach', 'bun', 'white', 'robe', 'green', 'skirt', 'brown')],
  ['silas', 'Silas', doll('a', 'pale', 'long', 'grey', 'robe', 'violet', 'trousers', 'slate')],
  ['morwen', 'Morwen', doll('b', 'umber', 'long', 'white', 'robe', 'slate', 'skirt', 'violet')],
  ['lisbet', 'Lisbet', doll('b', 'bronze', 'short', 'black', 'vest', 'slate', 'trousers', 'slate')],
  ['bede', 'Bede', doll('a', 'deep', 'none', 'black', 'robe', 'ochre', 'trousers', 'brown')],
  ['nerys', 'Nerys', doll('b', 'light', 'braid', 'grey', 'tunic', 'blue', 'trousers', 'slate')],
  ['posy', 'Posy', doll('b', 'peach', 'pigtails', 'ginger', 'tunic', 'ochre', 'skirt', 'green')],
  ['roz', 'Roz', doll('b', 'deep', 'curly', 'black', 'vest', 'green', 'trousers', 'brown')],
  ['col', 'Col', doll('a', 'light', 'shaggy', 'auburn', 'vest', 'brown', 'trousers', 'brown')],
  ['ivo', 'Ivo', doll('a', 'bronze', 'curly', 'brown', 'vest', 'red', 'trousers', 'slate')],
  ['tam', 'Tam', doll('a', 'umber', 'topknot', 'black', 'tunic', 'ochre', 'trousers', 'brown')],
  ['petra', 'Petra', doll('b', 'light', 'ponytail', 'auburn', 'robe', 'rose', 'skirt', 'slate')],
  ['gil', 'Gil', doll('a', 'deep', 'mohawk', 'grey', 'vest', 'slate', 'trousers', 'brown', 'maul')],
  ['agnes', 'Agnes', doll('b', 'pale', 'bun', 'brown', 'tunic', 'red', 'skirt', 'brown')],
  ['crake', 'Crake', doll('a', 'peach', 'shaggy', 'white', 'robe', 'brown', 'trousers', 'brown')],
];

export const NPCS: Readonly<Record<string, NpcDef>> = Object.fromEntries(
  LOOKS.map(([id, name, d]) => [`npc.${id}`, { id: `npc.${id}`, name, facing: 'down', doll: d }]),
);

const shop = (
  npc: string,
  buys: ShopDef['buys'],
  firmness: number,
  purse: ShopDef['purse'],
  stock: ShopDef['stock'],
  repairs?: true,
): ShopDef => ({
  id: `shop.${npc}`,
  npc: `npc.${npc}`,
  region: 'sunken_mire',
  buys,
  firmness,
  purse,
  stock,
  ...(repairs ? { repairs } : {}),
});

export const SHOPS: Readonly<Record<string, ShopDef>> = {
  // Petra's counter at the Punt Market: what comes in by punt, and what the Mire sends out.
  'shop.petra': shop(
    'petra',
    ['gear', 'food', 'materials', 'other'],
    45,
    { start: 300, max: 460 },
    [
      { item: 'item.trail_biscuit', max: 10 },
      { item: 'item.water_flask', max: 4 },
      { item: 'item.lantern_oil', max: 12 },
      { item: 'item.lantern', max: 2 },
      { item: 'item.rope', max: 10 },
      { item: 'item.salt', max: 12 },
      { item: 'item.hay', max: 6 },
      ...seedStock('shop.petra'),
      { item: 'item.waxed_cloth', max: 4 },
      { item: 'item.tome_waxed', max: 1 },
      { item: 'item.orb_amber', max: 1 },
      { item: 'item.thread_spool', max: 10 },
      { item: 'item.linen_cloth', max: 6 },
      { item: 'item.peat_smoked_eel', max: 4 },
    ],
  ),
  // Cooper's Row smithy: tier 5 stock (section 9), the dearest pieces left to the player's own hand.
  'shop.gil': shop(
    'gil',
    ['gear', 'tools', 'materials'],
    45,
    { start: 320, max: 480 },
    [
      { item: 'item.sword_bog_iron', max: 1 },
      { item: 'item.maul_bog_iron', max: 1 },
      { item: 'item.spear_bog_iron', max: 1 },
      { item: 'item.spell_rod_bog_iron', max: 1 },
      { item: 'item.helm_bog_iron', max: 1 },
      { item: 'item.greaves_bog_iron', max: 1 },
      { item: 'item.shield_bog_iron', max: 1 },
      { item: 'item.sideblade_bog_iron', max: 1 },
      { item: 'item.bracer_bog_iron', max: 1 },
      { item: 'item.pick_bog_iron', max: 1 },
      { item: 'item.sickle_bog_iron', max: 1 },
      { item: 'item.bog_iron_ingot', max: 4 },
      { item: 'item.coal', max: 12 },
      { item: 'item.whetstone', max: 10 },
    ],
    true,
  ),
  // The Stills: the region's best alchemy bench, and what it turns out.
  'shop.silas': shop('silas', ['food', 'materials', 'other'], 40, { start: 220, max: 340 }, [
    { item: 'item.potion_health_5', max: 3 },
    { item: 'item.potion_stamina_5', max: 2 },
    { item: 'item.antidote', max: 6 },
    { item: 'item.antidote_5', max: 3 },
    { item: 'item.pool_cleanser', max: 3 },
    { item: 'item.flask_smoke', max: 3 },
    { item: 'item.nightshade', max: 6 },
    { item: 'item.dewmint', max: 8 },
    { item: 'item.dew_vial', max: 8 },
  ]),
  // The stilt shop: stilts, planks and tar.
  'shop.tam': shop('tam', ['tools', 'materials', 'other'], 35, { start: 200, max: 300 }, [
    { item: 'item.stilts', max: 1 },
    { item: 'item.bog_oak_plank', max: 6 },
    { item: 'item.oak_plank', max: 10 },
    { item: 'item.bog_tar', max: 8 },
    { item: 'item.reed_cord', max: 8 },
    { item: 'item.rope', max: 6 },
    { item: 'item.rod_bog_oak', max: 1 },
  ]),
};

/**
 * The first-talk node of each person: a greeting, a shop door where they keep one, a "Could you test
 * me?" door where they set a Trial, and the way out. `withRequests` adds the work door and
 * `withFriendship` the hearts.
 */
function base(): Record<string, Dialogue> {
  const out: Record<string, Dialogue> = {};
  for (const [id] of LOOKS) {
    const npc = `npc.${id}`;
    const nodes: Record<string, DialogueNode> = {};
    const choices: Choice[] = [];
    if (SHOPS[`shop.${id}`])
      choices.push({ text: `dlg.${id}.c_shop`, next: null, do: [{ openShop: `shop.${id}` }] });

    const tests = SUNKEN_MIRE_TRIALS.filter((t) => t.giver === npc);
    if (tests.length > 0) {
      const offers: Choice[] = tests.map((t) => {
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
      choices.push(testsDoor(tested));
    }
    // Ten Small Lights (section 11): the hermit speaks of the jars only once they are empty.
    if (npc === 'npc.crake') {
      choices.push({
        text: 'dlg.crake.c_jars',
        next: 'jars',
        if: [{ flag: SM_HIDDEN_FLAGS.freed }, { flag: SM_HIDDEN_FLAGS.told, not: true }],
        do: [{ setFlag: SM_HIDDEN_FLAGS.told }],
      });
      nodes['jars'] = { id: 'jars', text: 'dlg.crake.jars', next: null };
    }
    // Morwen's locked book (section 13): she opens it for someone who brings her a mark she has not
    // seen, copied off the wall of the Bog Court.
    if (npc === 'npc.morwen') {
      choices.push({
        text: 'dlg.morwen.c_book',
        next: 'book',
        if: [
          { item: 'item.court_rubbing', atLeast: 1 },
          { flag: 'secret.sm_book', not: true },
        ],
        do: [{ takeItem: 'item.court_rubbing', qty: 1 }, { setFlag: 'secret.sm_book' }],
      });
      nodes['book'] = { id: 'book', text: 'dlg.morwen.book', next: null };
    }
    choices.push({ text: 'dlg.c_bye', next: null });
    nodes['greet'] = { id: 'greet', text: `dlg.${id}.greet`, choices };
    out[npc] = { npc, entries: [{ node: 'greet' }], nodes };
  }
  return out;
}

export const DIALOGUES: Readonly<Record<string, Dialogue>> = withSpoken(
  withFriendship(withRequests(base(), SM_EVERY), FRIEND_LIST),
  SPOKEN,
);

/** The words of the first talks and the shop doors. */
export const STRINGS: Readonly<Record<string, string>> = {
  'dlg.hettie.greet':
    'Welcome to Stiltwater. Keep to the boards, mind the gaps, and if a plank moves, you move faster. What brings you out here?',
  'dlg.silas.greet':
    'Touch nothing on the left. Everything on the right is for sale, and nothing on the right will hurry you along.',
  'dlg.silas.c_shop': 'Show me the right side.',
  'dlg.morwen.greet':
    'You came in out of the wet and did not shake yourself like a dog. Good. Sit. The marks are drying.',
  'dlg.morwen.c_book': 'I copied this off a wall in the peat.',
  'dlg.morwen.book':
    'Where did you get that? No. I can see where. Forty years I have been reading these and I have never had that one. The box behind the house has a book in it, and its lock has just heard you. Take what is under the book. Leave the book.',
  'dlg.lisbet.greet':
    'You found the door without a lamp over it. That is most of the interview. Mind the third step, it talks.',
  'dlg.bede.greet':
    'Sit. Show me the foot. It is always the foot. No? Then you are the first today, and you can have the good chair.',
  'dlg.nerys.greet':
    'That is the Weir. It holds back the Mire on one side and the desert on the other, and neither of them says thank you.',
  'dlg.posy.greet':
    'Oh, hello! Do not step there, that is supper. Or there, that is medicine. There is fine. There is only mud.',
  'dlg.roz.greet':
    'Quiet on the boards. They hear you before you see them. Now, are you here for eels, or only for the view?',
  'dlg.col.greet':
    'Peat is just a bog that sat still long enough. I cut it, it dries, somebody burns it. Honest work, and heavy.',
  'dlg.ivo.greet':
    'Come in to the Dry Boot! It is a name, not a promise. Hang yours by the fire and tell me something I have not heard.',
  'dlg.tam.greet':
    'A boat is a floor with ambitions. Stilts are the same thing without the floor. Which one do you need?',
  'dlg.tam.c_shop': 'Show me what you have made.',
  'dlg.petra.greet':
    'Everything here came by punt and most of it is still dry. I buy as well, if it grew, crawled or was dug up out there.',
  'dlg.petra.c_shop': 'Show me the counter.',
  'dlg.gil.greet':
    'Bog iron. Ugly to look at, slow to rust, and it holds an edge like a grudge. What are we making?',
  'dlg.gil.c_shop': 'Show me the iron.',
  'dlg.agnes.greet':
    'This is Peatcut. Four stacks, one hut and one kettle, and I am in charge of all three. The kettle is on.',
  'dlg.crake.greet':
    'This is as far as the boards go. I know, because I laid the last one. Sit if you like. The view does not change, but it is a good one.',
  'dlg.crake.c_jars': 'I opened the jars.',
  'dlg.crake.jars':
    'I saw. Ten lights, all at once. I kept them for company, and it turns out they were only being polite. Watch which way they went, will you? They never used to agree on anything.',
};

import { testsDoor } from '../../requests/work';
import type { DollSpec } from '../../dolls/parts';
import type { Choice, Dialogue, DialogueNode, NpcDef, ShopDef } from '../../dialogue/types';
import { seedStock } from '../../farming/seedStock';
import { withFriendship } from '../../people/friendshipDialogue';
import { withSpoken } from '../../people/spoken';
import { withRequests } from '../../requests/authored';
import { GLASS_DESERT_TRIALS } from '../../skills/glassDesertTrials';
import { rankTrialButton, rankTrialId } from '../../skills/whisperwoodTrials';
import { lastOffers } from '../../skills/lastOffers';
import { FRIEND_LIST } from './people/friendship';
import { SPOKEN } from './people/spoken';
import { GD_EVERY } from './requests/authored';

/**
 * The Glass Desert's people as NPCs (POW-M9-07 part B, regions/07-glass-desert): how each looks, what
 * they say on a first talk, the shops, and the Trial door of each Trial giver. Their requests and quest
 * line stages are in `requests/`. Text is in `STRINGS` below. No em dashes; nothing here explains the
 * hidden layer.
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
  ['oriel', 'Oriel', doll('b', 'deep', 'braid', 'grey', 'robe', 'red', 'trousers', 'ochre')],
  ['idris', 'Idris', doll('a', 'umber', 'none', 'black', 'robe', 'ochre', 'trousers', 'slate')],
  ['marlo', 'Marlo', doll('a', 'bronze', 'curly', 'black', 'vest', 'red', 'trousers', 'brown')],
  ['joss', 'Joss', doll('a', 'umber', 'short', 'grey', 'vest', 'brown', 'trousers', 'ochre')],
  ['sabeth', 'Sabeth', doll('b', 'bronze', 'bun', 'white', 'robe', 'rose', 'skirt', 'ochre')],
  ['amara', 'Amara', doll('b', 'umber', 'afro', 'grey', 'tunic', 'green', 'skirt', 'brown')],
  ['cyprian', 'Cyprian', doll('a', 'pale', 'long', 'white', 'robe', 'blue', 'trousers', 'slate')],
  [
    'linnet',
    'Linnet',
    doll('b', 'pale', 'topknot', 'black', 'vest', 'slate', 'trousers', 'brown', 'bow'),
  ],
  ['corvin', 'Corvin', doll('a', 'light', 'short', 'black', 'robe', 'violet', 'trousers', 'slate')],
  ['senna', 'Senna', doll('b', 'deep', 'long', 'black', 'robe', 'violet', 'skirt', 'blue')],
  [
    'leda',
    'Leda',
    doll('b', 'bronze', 'shaggy', 'auburn', 'vest', 'ochre', 'trousers', 'red', 'maul'),
  ],
  ['haddon', 'Haddon', doll('a', 'peach', 'curly', 'ginger', 'tunic', 'blue', 'trousers', 'brown')],
  [
    'farrow',
    'Farrow',
    doll('a', 'umber', 'ponytail', 'brown', 'tunic', 'slate', 'trousers', 'ochre'),
  ],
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
  region: 'glass_desert',
  buys,
  firmness,
  purse,
  stock,
  ...(repairs ? { repairs } : {}),
});

export const SHOPS: Readonly<Record<string, ShopDef>> = {
  // Oriel's trading wagon: what the road needs, and what each well has to sell.
  'shop.oriel': shop(
    'oriel',
    ['gear', 'food', 'materials', 'other'],
    50,
    { start: 480, max: 720 },
    [
      { item: 'item.water_skin', max: 1 },
      { item: 'item.cooling_tonic', max: 6 },
      { item: 'item.potion_health_7', max: 3 },
      { item: 'item.potion_stamina_7', max: 2 },
      { item: 'item.date_cakes', max: 6 },
      { item: 'item.trail_biscuit', max: 10 },
      { item: 'item.lantern_oil', max: 12 },
      { item: 'item.hay', max: 8 },
      ...seedStock('shop.oriel'),
      { item: 'item.rope', max: 6 },
      { item: 'item.saffron', max: 4, well: 'south_well' },
      { item: 'item.dew_vial', max: 10, well: 'south_well' },
      { item: 'item.salt', max: 20, well: 'west_well' },
      { item: 'item.salt_coal', max: 12, well: 'west_well' },
      { item: 'item.lapis', max: 2, well: 'old_gate_well' },
      { item: 'item.rune_dust', max: 8, well: 'old_gate_well' },
    ],
  ),
  // The forge wagon: tier 7 stock, the dearest pieces left to the player's own hand.
  'shop.leda': shop(
    'leda',
    ['gear', 'tools', 'materials'],
    50,
    { start: 500, max: 740 },
    [
      { item: 'item.sword_star_iron', max: 1 },
      { item: 'item.maul_star_iron', max: 1 },
      { item: 'item.spear_star_iron', max: 1 },
      { item: 'item.spell_rod_star_iron', max: 1 },
      { item: 'item.helm_star_iron', max: 1 },
      { item: 'item.greaves_star_iron', max: 1 },
      { item: 'item.shield_star_iron', max: 1 },
      { item: 'item.sideblade_star_iron', max: 1 },
      { item: 'item.bracer_star_iron', max: 1 },
      { item: 'item.pick_star_iron', max: 1 },
      { item: 'item.axe_star_iron', max: 1 },
      { item: 'item.sickle_star_iron', max: 1 },
      { item: 'item.star_iron_ingot', max: 3 },
      { item: 'item.salt_coal', max: 12 },
      { item: 'item.whetstone', max: 10 },
    ],
    true,
  ),
  // The gadget wagon: glasses first.
  'shop.haddon': shop('haddon', ['tools', 'materials', 'other'], 40, { start: 320, max: 480 }, [
    { item: 'item.glasses_smoked', max: 2 },
    { item: 'item.water_bowl', max: 3 },
    { item: 'item.brass_fittings', max: 6 },
    { item: 'item.glass_resin', max: 10 },
    { item: 'item.rivets', max: 12 },
    { item: 'item.quartz', max: 6 },
    { item: 'item.flask_glass', max: 6 },
    { item: 'item.flask_sand', max: 6 },
  ]),
  // The loom wagon: silk, and what keeps the sun off.
  'shop.sabeth': shop('sabeth', ['gear', 'materials'], 40, { start: 360, max: 540 }, [
    { item: 'item.hood_sunweave', max: 1 },
    { item: 'item.skirt_sunweave', max: 1 },
    { item: 'item.cap_viper', max: 1 },
    { item: 'item.tome_sunweave', max: 1 },
    { item: 'item.orb_sunstone', max: 1 },
    { item: 'item.quiver_viper', max: 1 },
    { item: 'item.sunweave', max: 4 },
    { item: 'item.dune_silk', max: 8 },
    { item: 'item.sinew_cord', max: 6 },
    { item: 'item.thread_spool', max: 10 },
    { item: 'item.linen_cloth', max: 6 },
  ]),
  // The inn tent's one pot.
  'shop.marlo': shop('marlo', ['food', 'materials'], 30, { start: 260, max: 400 }, [
    { item: 'item.mirage_stew', max: 4 },
    { item: 'item.barb_skewers', max: 4 },
    { item: 'item.drovers_porridge', max: 4 },
    { item: 'item.fig_ice', max: 3 },
    { item: 'item.night_bloom_tea', max: 3 },
    { item: 'item.flatbread', max: 8 },
    { item: 'item.onion', max: 8 },
    { item: 'item.cactus_fig', max: 6 },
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

    const tests = GLASS_DESERT_TRIALS.filter((t) => t.giver === npc);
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
    choices.push({ text: 'dlg.c_bye', next: null });
    nodes['greet'] = { id: 'greet', text: `dlg.${id}.greet`, choices };
    out[npc] = { npc, entries: [{ node: 'greet' }], nodes };
  }
  return out;
}

export const DIALOGUES: Readonly<Record<string, Dialogue>> = withSpoken(
  withFriendship(withRequests(base(), GD_EVERY), FRIEND_LIST),
  SPOKEN,
);

/** The words of the first talks and the shop doors. */
export const STRINGS: Readonly<Record<string, string>> = {
  'dlg.oriel.greet':
    'You found us. Good. Some people come to where we were on Tuesday, and stand there. Sit, drink something. We are here until we are not.',
  'dlg.oriel.c_shop': 'What is on the wagon today?',
  'dlg.idris.greet':
    'Careful! No, not the wall, the wall is all right. You are standing on a comma. There. Now, hello. Can you read this?',
  'dlg.marlo.greet':
    'Shoes off, sit down, do not touch the pot. Everybody touches the pot. It is a hundred and forty degrees, and they all want to know. What are you, stew or skewers?',
  'dlg.marlo.c_shop': 'What is there to eat?',
  'dlg.joss.greet':
    'Mind that wheel, it is only resting. You walked here? In THOSE? Well, you have got all your toes, I expect. Come in under the cloth.',
  'dlg.sabeth.greet':
    'Stand in the light a moment. Oh, that color does nothing for you. Never mind, dear. That is what I am here for.',
  'dlg.sabeth.c_shop': 'May I see the cloth?',
  'dlg.amara.greet':
    'Go round by the path. Not over the onions. Everyone has just crossed a desert, and they are so pleased to see green that they stand on it.',
  'dlg.cyprian.greet':
    'Good evening. Or it is not, I see that it is light behind you. Forgive me. For us this is the small hours. Speak softly, and come in out of that glare.',
  'dlg.linnet.greet':
    'Shh. No, it has gone. It was a skink. It will come back if you do not breathe like that. What?',
  'dlg.corvin.greet':
    'Welcome to the Society of the Folded Map. Would you state where you believe yourself to be? Thank you. You are quite close.',
  'dlg.senna.greet':
    'Oh, hello! Is it day? It is. I was just going to bed. Or I had been. Hold this. No, do not hold that, that one bites.',
  'dlg.leda.greet':
    'HELLO! Sorry. Hello. It is the hammering. Star iron, salt coal, one forge, two axles. What have you broken?',
  'dlg.leda.c_shop': 'Show me the star iron.',
  'dlg.haddon.greet':
    'Before you say anything, look over there, and tell me if you can see a well. No? Good. Good! Then it is not just me. Hello. Glasses?',
  'dlg.haddon.c_shop': 'Show me the gadgets.',
  'dlg.farrow.greet':
    'Morning. Mind the glare, it comes up at you as well as down. There is a bit of shade behind the stack, if you want a sit.',
};

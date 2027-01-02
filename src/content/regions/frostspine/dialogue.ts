import { testsDoor } from '../../requests/work';
import type { DollSpec } from '../../dolls/parts';
import type { Choice, Dialogue, DialogueNode, NpcDef, ShopDef } from '../../dialogue/types';
import { seedStock } from '../../farming/seedStock';
import { withFriendship } from '../../people/friendshipDialogue';
import { withSpoken } from '../../people/spoken';
import { withRequests } from '../../requests/authored';
import { FROSTSPINE_TRIALS } from '../../skills/frostspineTrials';
import { NIGHT_SONG } from '../../world/dungeons/pilgrimsWay';
import { rankTrialButton, rankTrialId } from '../../skills/whisperwoodTrials';
import { lastOffers } from '../../skills/lastOffers';
import { FRIEND_LIST } from './people/friendship';
import { SPOKEN } from './people/spoken';
import { FS_EVERY } from './requests/authored';

/**
 * Frostspine's people as NPCs (POW-M9-05 part B, regions/06-frostspine section 9): how each looks,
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
  ['ursel', 'Ursel', doll('b', 'light', 'bun', 'white', 'robe', 'slate', 'skirt', 'slate')],
  ['eirik', 'Eirik', doll('a', 'light', 'shaggy', 'grey', 'tunic', 'red', 'trousers', 'brown')],
  ['sunniva', 'Sunniva', doll('b', 'peach', 'braid', 'blond', 'vest', 'blue', 'trousers', 'slate')],
  [
    'bram',
    'Bram',
    doll('a', 'bronze', 'short', 'white', 'vest', 'violet', 'trousers', 'slate', 'sword'),
  ],
  ['kasper', 'Kasper', doll('a', 'pale', 'long', 'black', 'tunic', 'violet', 'trousers', 'violet')],
  ['ingrid', 'Ingrid', doll('b', 'umber', 'topknot', 'black', 'vest', 'red', 'trousers', 'brown')],
  ['oswin', 'Oswin', doll('a', 'deep', 'none', 'black', 'robe', 'ochre', 'trousers', 'brown')],
  ['yrsa', 'Yrsa', doll('b', 'pale', 'long', 'white', 'robe', 'blue', 'skirt', 'slate')],
  ['nils', 'Nils', doll('a', 'light', 'curly', 'ginger', 'tunic', 'green', 'trousers', 'ochre')],
  ['dorte', 'Dorte', doll('b', 'peach', 'pigtails', 'grey', 'tunic', 'ochre', 'skirt', 'brown')],
  ['magnus', 'Magnus', doll('a', 'deep', 'afro', 'black', 'vest', 'ochre', 'trousers', 'slate')],
  [
    'astrid',
    'Astrid',
    doll('b', 'light', 'short', 'auburn', 'vest', 'slate', 'trousers', 'brown', 'maul'),
  ],
  ['jonas', 'Jonas', doll('a', 'peach', 'short', 'blond', 'tunic', 'blue', 'trousers', 'brown')],
  ['signe', 'Signe', doll('b', 'bronze', 'ponytail', 'black', 'robe', 'rose', 'skirt', 'violet')],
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
  region: 'frostspine',
  buys,
  firmness,
  purse,
  stock,
  ...(repairs ? { repairs } : {}),
});

export const SHOPS: Readonly<Record<string, ShopDef>> = {
  // Signe's counter at the pilgrim market: what a cold road needs, and what comes up it.
  'shop.signe': shop(
    'signe',
    ['gear', 'food', 'materials', 'other'],
    50,
    { start: 380, max: 580 },
    [
      { item: 'item.warming_tonic', max: 6 },
      { item: 'item.potion_health_6', max: 3 },
      { item: 'item.potion_stamina_6', max: 2 },
      { item: 'item.hand_warmer', max: 1 },
      { item: 'item.ice_spikes', max: 1 },
      { item: 'item.trail_biscuit', max: 10 },
      { item: 'item.lantern_oil', max: 12 },
      { item: 'item.salt', max: 12 },
      { item: 'item.hay', max: 8 },
      ...seedStock('shop.signe'),
      { item: 'item.snowfelt', max: 4 },
      { item: 'item.tome_snowfelt', max: 1 },
      { item: 'item.orb_moonstone', max: 1 },
      { item: 'item.thread_spool', max: 10 },
      { item: 'item.wool_cloth', max: 6 },
    ],
  ),
  // The craft cloister's smithy: tier 6 stock, the dearest pieces left to the player's own hand.
  'shop.astrid': shop(
    'astrid',
    ['gear', 'tools', 'materials'],
    50,
    { start: 400, max: 600 },
    [
      { item: 'item.sword_froststeel', max: 1 },
      { item: 'item.maul_froststeel', max: 1 },
      { item: 'item.spear_froststeel', max: 1 },
      { item: 'item.spell_rod_froststeel', max: 1 },
      { item: 'item.helm_froststeel', max: 1 },
      { item: 'item.greaves_froststeel', max: 1 },
      { item: 'item.shield_froststeel', max: 1 },
      { item: 'item.sideblade_froststeel', max: 1 },
      { item: 'item.bracer_froststeel', max: 1 },
      { item: 'item.pick_froststeel', max: 1 },
      { item: 'item.axe_froststeel', max: 1 },
      { item: 'item.sickle_froststeel', max: 1 },
      { item: 'item.froststeel_ingot', max: 3 },
      { item: 'item.blue_coal', max: 12 },
      { item: 'item.whetstone', max: 10 },
    ],
    true,
  ),
  // The sled shop: sleds, planks, and what holds them together.
  'shop.jonas': shop('jonas', ['tools', 'materials', 'other'], 40, { start: 240, max: 360 }, [
    { item: 'item.sled', max: 1 },
    { item: 'item.cloud_pine_plank', max: 6 },
    { item: 'item.oak_plank', max: 10 },
    { item: 'item.horn_glue', max: 8 },
    { item: 'item.ice_rope', max: 4 },
    { item: 'item.rope', max: 8 },
    { item: 'item.rod_cloud_pine', max: 1 },
  ]),
  // The guesthouse kitchen: hot food, and what goes in it.
  'shop.magnus': shop('magnus', ['food', 'materials'], 30, { start: 220, max: 340 }, [
    { item: 'item.hearth_soup', max: 4 },
    { item: 'item.monks_porridge', max: 4 },
    { item: 'item.herders_toast', max: 3 },
    { item: 'item.edelweiss_tea', max: 3 },
    { item: 'item.flatbread', max: 8 },
    { item: 'item.frostroot_pie', max: 3 },
    { item: 'item.snowcap', max: 6 },
    { item: 'item.frostberry', max: 8 },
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

    const tests = FROSTSPINE_TRIALS.filter((t) => t.giver === npc);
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
    // The night song (section 8): Yrsa teaches it to whoever kept the road lit through a blizzard.
    if (npc === 'npc.yrsa') {
      choices.push({
        text: 'dlg.yrsa.c_song',
        next: 'song',
        if: [
          { request: 'request.fs_braziers_out', is: 'done' },
          { flag: NIGHT_SONG, not: true },
        ],
        do: [{ setFlag: NIGHT_SONG }],
      });
      nodes['song'] = { id: 'song', text: 'dlg.yrsa.song', next: null };
    }
    choices.push({ text: 'dlg.c_bye', next: null });
    nodes['greet'] = { id: 'greet', text: `dlg.${id}.greet`, choices };
    out[npc] = { npc, entries: [{ node: 'greet' }], nodes };
  }
  return out;
}

export const DIALOGUES: Readonly<Record<string, Dialogue>> = withSpoken(
  withFriendship(withRequests(base(), FS_EVERY), FRIEND_LIST),
  SPOKEN,
);

/** The words of the first talks and the shop doors. */
export const STRINGS: Readonly<Record<string, string>> = {
  'dlg.ursel.greet':
    'Come in, come in, you are letting the winter look at us. Stand there, by the hearth. No, closer. When you can feel your ears you may tell me your name.',
  'dlg.eirik.greet':
    'Hands. Show me. Now the other one. Good, all ten. That is how I like people to arrive. What do you need from the mountain?',
  'dlg.sunniva.greet':
    'Did you come up by the road? How long did it take you? No, never mind, I will only think about it. Welcome to Base Camp!',
  'dlg.bram.greet':
    'Another one with a sword and an opinion. Wonderful. Wipe your feet, hang up the opinion, and we will see about the sword.',
  'dlg.kasper.greet':
    'You were nearly hit by that door. I saw it, and so did the door. Never mind. We all have to begin somewhere, and you have begun there.',
  'dlg.ingrid.greet':
    'You can stand here. It is out of the wind. I am not busy. I am only looking.',
  'dlg.oswin.greet':
    'Good morning. Or good evening. I was watching that icicle, and I am afraid that I have lost count.',
  'dlg.yrsa.greet':
    'Come round this side, that ear is no use. There. It is a hundred and twelve steps up, and the bell is at the top of all of them. What is it?',
  'dlg.yrsa.c_song': 'You said that you would teach me something.',
  'dlg.yrsa.song':
    'It is the one we ring when there is nobody left to ring for. I will hum it, because my voice went years ago. You take the low part. There. Again. You have it. It is for the dark, and for doors that only open in the dark. I never asked who made it. It seemed like listening at a keyhole.',
  'dlg.nils.greet':
    'Do not move. You are standing exactly where the shadow ought to be. There. Thank you. Now you may be a person again.',
  'dlg.dorte.greet':
    'Mind the gate, love, and do not run. They think that running is about them. Are you warm? You do not look it. Come and stand next to a ewe.',
  'dlg.magnus.greet':
    'That chair is much too near the fire. Would you sit in it for me, so that nobody else has to? There. Now. When did you last eat? That is not an answer.',
  'dlg.magnus.c_shop': 'What is in the pot?',
  'dlg.astrid.greet':
    'Shut the door. No, from the inside. Right. Froststeel, blue coal, one forge hot enough for the two of them. Do not touch anything that is not frozen.',
  'dlg.astrid.c_shop': 'Show me the froststeel.',
  'dlg.jonas.greet':
    'You have walking boots. We will not talk about it. Come and look at this runner, and tell me you do not want to be on the other end of it.',
  'dlg.jonas.c_shop': 'Show me the sleds.',
  'dlg.signe.greet':
    'Good timing. A cart came up this morning, and nobody has found the good things yet. I buy, too. Put it on the counter and look as if you do not care.',
  'dlg.signe.c_shop': 'Show me the counter.',
};

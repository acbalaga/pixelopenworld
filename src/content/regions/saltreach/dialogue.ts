import { testsDoor } from '../../requests/work';
import type { DollSpec } from '../../dolls/parts';
import type { Choice, Dialogue, DialogueNode, NpcDef, ShopDef } from '../../dialogue/types';
import { seedStock } from '../../farming/seedStock';
import { withFriendship } from '../../people/friendshipDialogue';
import { withSpoken } from '../../people/spoken';
import { withRequests } from '../../requests/authored';
import { SR_EVERY } from './requests/authored';
import { SALTREACH_TRIALS } from '../../skills/saltreachTrials';
import { rankTrialButton, rankTrialId } from '../../skills/whisperwoodTrials';
import { FRIEND_LIST } from './people/friendship';
import { SPOKEN } from './people/spoken';

/**
 * Saltreach's people as NPCs (POW-M8-06 part C1, regions/03-saltreach section 9): how each looks,
 * what they say on a first talk, the five shops, and the Trial door of each Trial giver. Requests
 * and Threads come with part C2. Text is in `STRINGS` below. No em dashes; nothing here explains the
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
const LOOKS: readonly [string, string, DollSpec][] = [
  ['quill', 'Quill', doll('a', 'light', 'short', 'grey', 'tunic', 'blue', 'trousers', 'slate')],
  ['gannet', 'Gannet', doll('a', 'umber', 'shaggy', 'white', 'vest', 'brown', 'trousers', 'brown')],
  ['ottilie', 'Ottilie', doll('b', 'peach', 'bun', 'auburn', 'robe', 'violet', 'skirt', 'violet')],
  ['ebb', 'Sister Ebb', doll('b', 'pale', 'long', 'white', 'robe', 'blue', 'skirt', 'slate')],
  ['dagny', 'Dagny', doll('b', 'bronze', 'braid', 'black', 'tunic', 'rose', 'skirt', 'brown')],
  ['perrin', 'Perrin', doll('a', 'deep', 'curly', 'black', 'vest', 'ochre', 'trousers', 'red')],
  ['vell', 'Vell', doll('b', 'light', 'ponytail', 'ginger', 'robe', 'green', 'trousers', 'brown')],
  [
    'halvard',
    'Halvard',
    doll('a', 'bronze', 'short', 'black', 'tunic', 'slate', 'trousers', 'slate', 'spear'),
  ],
  ['brannagh', 'Brannagh', doll('b', 'umber', 'none', 'black', 'vest', 'red', 'trousers', 'brown')],
  ['sprat', 'Sprat', doll('b', 'peach', 'pigtails', 'blond', 'tunic', 'ochre', 'trousers', 'rose')],
  [
    'maren',
    'Maren',
    doll('b', 'bronze', 'ponytail', 'brown', 'vest', 'green', 'trousers', 'ochre'),
  ],
  ['abel', 'Abel', doll('a', 'pale', 'topknot', 'grey', 'robe', 'slate', 'trousers', 'brown')],
  ['ruth', 'Ruth', doll('b', 'umber', 'bun', 'grey', 'tunic', 'green', 'skirt', 'brown')],
  [
    'dunstan',
    'Dunstan',
    doll('a', 'light', 'shaggy', 'auburn', 'vest', 'brown', 'trousers', 'ochre'),
  ],
  ['orrin', 'Orrin', doll('a', 'deep', 'afro', 'black', 'robe', 'ochre', 'trousers', 'brown')],
  ['iona', 'Iona', doll('b', 'peach', 'braid', 'ginger', 'vest', 'brown', 'trousers', 'slate')],
  [
    'tibbet',
    'Tibbet',
    doll('a', 'bronze', 'mohawk', 'violet', 'tunic', 'ochre', 'trousers', 'red'),
  ],
  ['juno', 'Juno', doll('b', 'umber', 'curly', 'white', 'robe', 'violet', 'skirt', 'violet')],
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
  region: 'saltreach',
  buys,
  firmness,
  purse,
  stock,
  ...(repairs ? { repairs } : {}),
});

export const SHOPS: Readonly<Record<string, ShopDef>> = {
  // The Market Hall counter: a little of everything a boat or a farm runs short of.
  'shop.orrin': shop(
    'orrin',
    ['gear', 'food', 'materials', 'other'],
    35,
    { start: 160, max: 280 },
    [
      { item: 'item.trail_biscuit', max: 10 },
      { item: 'item.water_flask', max: 4 },
      { item: 'item.lantern_oil', max: 10 },
      { item: 'item.lantern', max: 2 },
      { item: 'item.rope', max: 8 },
      { item: 'item.salt', max: 10 },
      { item: 'item.fishing_net', max: 3 },
      { item: 'item.rod_ash', max: 3 },
      { item: 'item.rod_yew', max: 2 },
      { item: 'item.snare', max: 3 },
      { item: 'item.hay', max: 6 },
      ...seedStock('shop.orrin'),
    ],
  ),
  // Ropewalk Street smithy: tier 3 to 4 stock (section 9).
  'shop.iona': shop(
    'iona',
    ['gear', 'tools', 'materials'],
    40,
    { start: 220, max: 340 },
    [
      { item: 'item.sword_steel', max: 2 },
      { item: 'item.spear_steel', max: 2 },
      { item: 'item.spell_rod_iron', max: 1 },
      { item: 'item.shield_tower', max: 1 },
      { item: 'item.helm_iron', max: 2 },
      { item: 'item.cuirass_iron', max: 2 },
      { item: 'item.greaves_iron', max: 2 },
      { item: 'item.hauberk_mail', max: 2 },
      { item: 'item.pick_iron', max: 2 },
      { item: 'item.axe_iron', max: 2 },
      { item: 'item.hammer_iron', max: 2 },
      { item: 'item.iron_ingot', max: 8 },
      { item: 'item.coal', max: 10 },
      { item: 'item.whetstone', max: 10 },
    ],
    true,
  ),
  'shop.vell': shop('vell', ['food', 'materials', 'other'], 30, { start: 140, max: 240 }, [
    { item: 'item.potion_health_s', max: 6 },
    { item: 'item.potion_health_m', max: 4 },
    { item: 'item.potion_stamina', max: 4 },
    { item: 'item.potion_focus', max: 3 },
    { item: 'item.potion_ward', max: 3 },
    { item: 'item.antidote', max: 5 },
    { item: 'item.warming_draught', max: 3 },
    { item: 'item.fire_salve', max: 4 },
    { item: 'item.dewmint', max: 8 },
    { item: 'item.sunwort', max: 8 },
  ]),
  // Boat sails are Perrin's (POW-M8-05), cloth and canvas her stock here.
  'shop.perrin': shop('perrin', ['gear', 'materials', 'other'], 30, { start: 140, max: 240 }, [
    { item: 'item.sail_canvas', max: 6 },
    { item: 'item.thread_spool', max: 10 },
    { item: 'item.linen_cloth', max: 6 },
    { item: 'item.wool_cloth', max: 6 },
    { item: 'item.silk_cloth', max: 3 },
    { item: 'item.rope', max: 8 },
    { item: 'item.cap_wool', max: 2 },
    { item: 'item.outfit_wayfarer', max: 2 },
    { item: 'item.wayfarers_cloak', max: 1 },
  ]),
  // Ropewalk Street tinker's shed: fittings, repairs and small engines.
  'shop.tibbet': shop(
    'tibbet',
    ['gear', 'tools', 'materials', 'other'],
    35,
    { start: 140, max: 240 },
    [
      { item: 'item.repair_kit', max: 4 },
      { item: 'item.spark_flint', max: 6 },
      { item: 'item.rope', max: 6 },
      { item: 'item.hanging_lantern', max: 2 },
      { item: 'item.smoke_pellet', max: 4 },
      { item: 'item.bell_charm', max: 3 },
      { item: 'item.scrap', max: 10 },
    ],
    true,
  ),
};

const SHOP_OF: Readonly<Record<string, string>> = {
  'npc.orrin': 'shop.orrin',
  'npc.iona': 'shop.iona',
  'npc.vell': 'shop.vell',
  'npc.perrin': 'shop.perrin',
  'npc.tibbet': 'shop.tibbet',
};

/**
 * The first-talk node of each person: a greeting, a shop door where they keep one, a "Could you
 * test me?" door where they give Trials, and the way out. Requests and Threads come with part C2.
 */
function base(): Record<string, Dialogue> {
  const out: Record<string, Dialogue> = {};
  for (const [id] of LOOKS) {
    const npc = `npc.${id}`;
    const nodes: Record<string, DialogueNode> = {};
    const choices: Choice[] = [];
    const shopId = SHOP_OF[npc];
    if (shopId) choices.push({ text: `dlg.${id}.c_shop`, next: null, do: [{ openShop: shopId }] });

    const tests = SALTREACH_TRIALS.filter((t) => t.giver === npc);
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
    choices.push({ text: 'dlg.c_bye', next: null });
    nodes['greet'] = { id: 'greet', text: `dlg.${id}.greet`, choices };
    out[npc] = { npc, entries: [{ node: 'greet' }], nodes };
  }
  return out;
}

export const DIALOGUES: Readonly<Record<string, Dialogue>> = withSpoken(
  withFriendship(withRequests(base(), SR_EVERY), FRIEND_LIST),
  SPOKEN,
);

/** The words of the first talks and the shop doors. */
export const STRINGS: Readonly<Record<string, string>> = {
  'dlg.quill.greet':
    'Harbor is quiet. Mind the steps, and mind the bell. It rings at every turn of the tide, whether you are ready or not.',
  'dlg.gannet.greet':
    'Softly, out here. The cod are listening, and the gulls tell them everything.',
  'dlg.ottilie.greet':
    'Welcome to the Ledger house. Prices are posted, margins are not. What can the Company do for you?',
  'dlg.ebb.greet':
    'The tide is on its way out. It will be back. It always is. Come and sit by the stone.',
  'dlg.dagny.greet':
    'Welcome to the Salted Anchor. Warm by the hearth, wet at the door, and the chowder is always on.',
  'dlg.perrin.greet':
    'Watch the canvas. It looks soft, but it bites when you trip on it. What do you need?',
  'dlg.perrin.c_shop': 'Show me the canvas.',
  'dlg.vell.greet':
    'You are not green, so it is not the sea. Sit there, put out your tongue, and do not tell me what a sailor told you to take.',
  'dlg.vell.c_shop': 'Show me the shelves.',
  'dlg.halvard.greet':
    'Gate is open, road is clear. Keep to the cobbles and nobody has to write you up.',
  'dlg.brannagh.greet': 'Mind the crates. Not much stops a barrel on a slope. What do you want?',
  'dlg.sprat.greet':
    'Look up! No, higher. There. Do not wave, you will make me wobble. Hello from up here.',
  'dlg.maren.greet':
    'Do not look down. Everyone does, and everyone regrets it. The view is outward.',
  'dlg.abel.greet':
    'The lamp is lit, the kettle is on, and nothing has gone wrong yet. A quiet night is a good one.',
  'dlg.ruth.greet':
    'Wipe your boots, or leave them at the gate. The salt gets everywhere. What brings you out?',
  'dlg.dunstan.greet':
    'Mind the shavings and the pitch. Both stick. If you want a boat, come in. If you do not, stay clear of the keel.',
  'dlg.orrin.greet':
    'Hall is open, prices are fair, and the terminal is in the middle. What can the counter do for you?',
  'dlg.orrin.c_shop': 'Show me the counter.',
  'dlg.iona.greet':
    'Hot iron and cold steel. I do not have time for small talk, but I have time for good questions.',
  'dlg.iona.c_shop': 'Show me the steel.',
  'dlg.tibbet.greet':
    'It is nearly mended. It has been nearly mended since the spring. Fittings, fixings, and things that were broken until now.',
  'dlg.tibbet.c_shop': 'Show me the shed.',
  'dlg.juno.greet':
    'Every rune down here has been wet twice a day since it was cut. Be gentle with them. Sit, if you like. The code can wait.',
};

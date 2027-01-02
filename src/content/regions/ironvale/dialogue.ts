import { testsDoor } from '../../requests/work';
import type { DollSpec } from '../../dolls/parts';
import type { Choice, Dialogue, DialogueNode, NpcDef, ShopDef } from '../../dialogue/types';
import { seedStock } from '../../farming/seedStock';
import { withFriendship } from '../../people/friendshipDialogue';
import { withSpoken } from '../../people/spoken';
import { withRequests } from '../../requests/authored';
import { IRONVALE_TRIALS } from '../../skills/ironvaleTrials';
import { rankTrialButton, rankTrialId } from '../../skills/whisperwoodTrials';
import { CLAIMS, claimRegion } from '../../world/claims';
import { FRIEND_LIST } from './people/friendship';
import { SPOKEN } from './people/spoken';
import { IV_EVERY } from './requests/authored';
import { CANARY_FLAGS, COLD_FORGE_FLAGS } from '../../pois/ironvaleSingularSites';

/**
 * Ironvale's people as NPCs (POW-M8-08 part C1, regions/04-ironvale section 9): how each looks,
 * what they say on a first talk, the shops, and the Trial door of each Trial giver. Part C2 adds
 * their requests and Thread stages and the assay office. Text is in `STRINGS` below. No em dashes;
 * nothing here explains the hidden layer.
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
  ['greta', 'Greta', doll('b', 'light', 'bun', 'grey', 'robe', 'slate', 'skirt', 'slate')],
  ['dirk', 'Dirk', doll('a', 'bronze', 'short', 'black', 'vest', 'brown', 'trousers', 'slate')],
  [
    'brannoc',
    'Brannoc',
    doll('a', 'umber', 'none', 'black', 'vest', 'red', 'trousers', 'brown', 'maul'),
  ],
  ['ada', 'Ada', doll('b', 'peach', 'ponytail', 'auburn', 'vest', 'ochre', 'trousers', 'brown')],
  [
    'gunnhild',
    'Gunnhild',
    doll('b', 'pale', 'braid', 'blond', 'tunic', 'slate', 'trousers', 'slate', 'maul'),
  ],
  [
    'bjarte',
    'Bjarte',
    doll('a', 'light', 'shaggy', 'ginger', 'tunic', 'blue', 'trousers', 'brown'),
  ],
  [
    'teodor',
    'Teodor',
    doll('a', 'deep', 'topknot', 'black', 'tunic', 'red', 'trousers', 'slate', 'sword'),
  ],
  ['hask', 'Hask', doll('a', 'umber', 'curly', 'grey', 'vest', 'slate', 'trousers', 'ochre')],
  ['cass', 'Cass', doll('b', 'bronze', 'short', 'black', 'vest', 'red', 'trousers', 'red')],
  ['vintor', 'Vintor', doll('a', 'pale', 'long', 'white', 'robe', 'violet', 'trousers', 'slate')],
  ['nan', 'Nan', doll('b', 'umber', 'bun', 'white', 'tunic', 'brown', 'skirt', 'brown')],
  ['bryn', 'Bryn', doll('b', 'peach', 'pigtails', 'brown', 'tunic', 'green', 'trousers', 'brown')],
  ['hogg', 'Hogg', doll('a', 'light', 'shaggy', 'brown', 'vest', 'green', 'trousers', 'brown')],
  ['marta', 'Marta', doll('b', 'deep', 'curly', 'black', 'robe', 'ochre', 'skirt', 'brown')],
  ['jory', 'Jory', doll('a', 'peach', 'mohawk', 'ginger', 'vest', 'blue', 'trousers', 'slate')],
  ['sulla', 'Sulla', doll('b', 'bronze', 'long', 'black', 'robe', 'blue', 'skirt', 'blue')],
  ['fen', 'Fen', doll('a', 'bronze', 'short', 'auburn', 'tunic', 'ochre', 'trousers', 'brown')],
  ['lark', 'Lark', doll('b', 'light', 'ponytail', 'blond', 'tunic', 'rose', 'skirt', 'violet')],
  ['sabine', 'Sabine', doll('b', 'umber', 'braid', 'black', 'robe', 'green', 'skirt', 'green')],
];

export const NPCS: Readonly<Record<string, NpcDef>> = Object.fromEntries(
  LOOKS.map(([id, name, d]) => [`npc.${id}`, { id: `npc.${id}`, name, facing: 'down', doll: d }]),
);

/** Marta's purse, shared by her counter and the assay office (one purse per shopkeeper). */
const MARTA_PURSE: ShopDef['purse'] = { start: 220, max: 360 };

const shop = (
  npc: string,
  buys: ShopDef['buys'],
  firmness: number,
  purse: ShopDef['purse'],
  stock: ShopDef['stock'],
  repairs?: true,
  id = `shop.${npc}`,
): ShopDef => ({
  id,
  npc: `npc.${npc}`,
  region: 'ironvale',
  buys,
  firmness,
  purse,
  stock,
  ...(repairs ? { repairs } : {}),
});

export const SHOPS: Readonly<Record<string, ShopDef>> = {
  // Marta's counter on Assay Row: what a miner runs short of.
  'shop.marta': shop('marta', ['gear', 'food', 'materials', 'other'], 40, MARTA_PURSE, [
    { item: 'item.trail_biscuit', max: 10 },
    { item: 'item.water_flask', max: 4 },
    { item: 'item.lantern_oil', max: 12 },
    { item: 'item.lantern', max: 2 },
    { item: 'item.rope', max: 10 },
    { item: 'item.coal', max: 12 },
    { item: 'item.pick_iron', max: 2 },
    { item: 'item.pick_cobalt', max: 1 },
    { item: 'item.salt', max: 10 },
    { item: 'item.hay', max: 6 },
    ...seedStock('shop.marta'),
  ]),
  // The assay office (POW-M8-08 part C2): Marta grades ore and buys it, and sells nothing. It
  // shares her purse, so it is listed after her counter (the keeper's purse is the first shop's).
  'shop.marta_assay': {
    id: 'shop.marta_assay',
    npc: 'npc.marta',
    region: 'ironvale',
    buys: [],
    firmness: 50,
    purse: MARTA_PURSE,
    stock: [],
    assay: true,
  },
  // The great forge: the region's best smithy, tier 4 stock (section 4).
  'shop.brannoc': shop(
    'brannoc',
    ['gear', 'tools', 'materials'],
    45,
    { start: 280, max: 420 },
    [
      { item: 'item.sword_cobalt', max: 2 },
      { item: 'item.maul_cobalt', max: 2 },
      { item: 'item.spear_cobalt', max: 2 },
      { item: 'item.spell_rod_cobalt', max: 1 },
      { item: 'item.helm_cobalt', max: 2 },
      { item: 'item.cuirass_cobalt', max: 2 },
      { item: 'item.greaves_cobalt', max: 2 },
      { item: 'item.shield_deepiron', max: 1 },
      { item: 'item.sideblade_cobalt', max: 1 },
      { item: 'item.bracer_cobalt', max: 1 },
      { item: 'item.hammer_cobalt', max: 2 },
      { item: 'item.iron_ingot', max: 10 },
      { item: 'item.cobalt_ingot', max: 6 },
      { item: 'item.coal', max: 12 },
      { item: 'item.whetstone', max: 10 },
    ],
    true,
  ),
  // Forge Street apothecary: burn salves and what the mines call for.
  'shop.sabine': shop('sabine', ['food', 'materials', 'other'], 35, { start: 160, max: 260 }, [
    { item: 'item.potion_health_s', max: 6 },
    { item: 'item.potion_health_m', max: 4 },
    { item: 'item.potion_stamina', max: 4 },
    { item: 'item.antidote', max: 5 },
    { item: 'item.fire_salve', max: 6 },
    { item: 'item.warming_draught', max: 3 },
    { item: 'item.dewmint', max: 8 },
    { item: 'item.sunwort', max: 8 },
  ]),
  // Forge Street tailor: heat cloth for the forges and the springs.
  'shop.lark': shop('lark', ['gear', 'materials', 'other'], 35, { start: 160, max: 260 }, [
    { item: 'item.heat_cloth', max: 6 },
    { item: 'item.thread_spool', max: 10 },
    { item: 'item.linen_cloth', max: 6 },
    { item: 'item.wool_cloth', max: 6 },
    { item: 'item.hood_heat', max: 1 },
    { item: 'item.wand_black_pine', max: 1 },
    { item: 'item.staff_black_pine', max: 1 },
    { item: 'item.orb_pearl', max: 1 },
    { item: 'item.tome_sailcloth', max: 1 },
    { item: 'item.quiver_sharkskin', max: 1 },
    { item: 'item.cap_wool', max: 2 },
    { item: 'item.outfit_wayfarer', max: 2 },
  ]),
  // Forge Street carpentry: pit props and planks. Dawnmeadow's hermit Fen already has `shop.fen`.
  'shop.fen_carpentry': shop(
    'fen',
    ['tools', 'materials', 'other'],
    35,
    { start: 150, max: 240 },
    [
      { item: 'item.larch_plank', max: 10 },
      { item: 'item.oak_plank', max: 10 },
      { item: 'item.black_pine_plank', max: 6 },
      { item: 'item.pine_resin', max: 8 },
      { item: 'item.pitch', max: 6 },
      { item: 'item.rope', max: 6 },
      { item: 'item.axe_iron', max: 2 },
    ],
    undefined,
    'shop.fen_carpentry',
  ),
  // The Brass Union works: fittings, repairs and the guarded lamp.
  'shop.ada': shop(
    'ada',
    ['gear', 'tools', 'materials', 'other'],
    40,
    { start: 200, max: 320 },
    [
      { item: 'item.repair_kit', max: 4 },
      { item: 'item.rivets', max: 12 },
      { item: 'item.brass_fittings', max: 6 },
      { item: 'item.lantern_guarded', max: 1 },
      { item: 'item.spark_flint', max: 6 },
      { item: 'item.scrap', max: 10 },
    ],
    true,
  ),
};

const SHOP_OF: Readonly<Record<string, string>> = {
  'npc.marta': 'shop.marta',
  'npc.brannoc': 'shop.brannoc',
  'npc.sabine': 'shop.sabine',
  'npc.lark': 'shop.lark',
  'npc.fen': 'shop.fen_carpentry',
  'npc.ada': 'shop.ada',
};

const GRETA = 'npc.greta';

/** Ironvale's six shafts, which Greta leases (POW-M8-08 part C1). */
const SHAFTS = Object.values(CLAIMS).filter(
  (c) => claimRegion(c) === 'ironvale' && c.seller === GRETA,
);

/**
 * Greta's shaft leases: a door once the player has Ironvale Renown, a choice for each shaft not yet
 * claimed that the player can pay for, and her word when it is done. Adds the door to `choices`.
 */
function shaftNodes(choices: Choice[]): Record<string, DialogueNode> {
  const renown = Math.min(...SHAFTS.map((c) => c.renown ?? 0));
  choices.push({
    text: 'dlg.greta.c_shafts',
    next: 'shafts',
    if: [{ renown: { region: 'ironvale', atLeast: renown } }],
  });
  // Six shafts and a way out are more than one node shows (six choices), so they come three a page.
  const lease = (c: (typeof SHAFTS)[number]): Choice => ({
    text: `dlg.greta.c_shaft_${c.id}`,
    next: 'leased',
    if: [{ flag: `claim:${c.id}`, not: true }, { coin: c.price ?? 0 }],
    do: [{ buyClaim: c.id }],
  });
  return {
    shafts: {
      id: 'shafts',
      text: 'dlg.greta.shafts',
      choices: [
        ...SHAFTS.slice(0, 3).map(lease),
        { text: 'dlg.greta.c_more_shafts', next: 'shafts_more' },
        { text: 'dlg.c_bye', next: null },
      ],
    },
    shafts_more: {
      id: 'shafts_more',
      text: 'dlg.greta.shafts_more',
      choices: [...SHAFTS.slice(3).map(lease), { text: 'dlg.c_bye', next: null }],
    },
    leased: { id: 'leased', text: 'dlg.greta.leased', next: null },
  };
}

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
    if (npc === 'npc.marta')
      choices.push({
        text: 'dlg.marta.c_assay',
        next: null,
        do: [{ openShop: 'shop.marta_assay' }],
      });

    const tests = IRONVALE_TRIALS.filter((t) => t.giver === npc);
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
    if (npc === GRETA) Object.assign(nodes, shaftNodes(choices));
    // The Canary's Grave (POW-M8-08 part C2): offered only once the Singular's trigger has set its
    // flag, and only until she has told it.
    if (npc === 'npc.nan') {
      choices.push({
        text: 'dlg.nan.c_canary',
        next: 'canary',
        if: [{ flag: CANARY_FLAGS.story }, { flag: CANARY_FLAGS.told, not: true }],
        do: [{ setFlag: CANARY_FLAGS.told }],
      });
      nodes['canary'] = { id: 'canary', text: 'dlg.nan.canary', next: null };
    }
    // The Cold Forge (POW-M8-10): once the anvil has rung cold three dawns, Brannoc tells of the
    // forge's lost tongs, and sets them when all three are brought back.
    if (npc === 'npc.brannoc') {
      choices.push({
        text: 'dlg.brannoc.c_cold',
        next: 'cold',
        if: [{ flag: COLD_FORGE_FLAGS.story }, { flag: COLD_FORGE_FLAGS.set, not: true }],
      });
      nodes['cold'] = {
        id: 'cold',
        text: 'dlg.brannoc.cold',
        choices: [
          {
            text: 'dlg.brannoc.c_tongs_set',
            next: 'cold_set',
            if: [{ item: 'item.lost_tongs', atLeast: 3 }],
            do: [{ takeItem: 'item.lost_tongs', qty: 3 }, { setFlag: COLD_FORGE_FLAGS.set }],
          },
          { text: 'dlg.c_bye', next: null },
        ],
      };
      nodes['cold_set'] = { id: 'cold_set', text: 'dlg.brannoc.cold_set', next: null };
    }
    choices.push({ text: 'dlg.c_bye', next: null });
    nodes['greet'] = { id: 'greet', text: `dlg.${id}.greet`, choices };
    out[npc] = { npc, entries: [{ node: 'greet' }], nodes };
  }
  return out;
}

export const DIALOGUES: Readonly<Record<string, Dialogue>> = withSpoken(
  withFriendship(withRequests(base(), IV_EVERY), FRIEND_LIST),
  SPOKEN,
);

/** The words of the first talks and the shop doors. */
export const STRINGS: Readonly<Record<string, string>> = {
  'dlg.greta.greet':
    'Welcome to Anvil Rest. The square is for talking, the forges are for working, and the board is for both. What do you need?',
  'dlg.greta.c_shafts': 'I want a shaft of my own.',
  'dlg.greta.shafts':
    'Six shafts are free for lease. You pay once, the town keeps the deed, and the shaft is yours for as long as you dig it. Which one?',
  'dlg.greta.c_shaft_copperbottom_1': 'The first Copperbottom shaft (two levels, 900 coin).',
  'dlg.greta.c_shaft_copperbottom_2': 'The second Copperbottom shaft (three levels, 1,200 coin).',
  'dlg.greta.c_shaft_mine_head_1': 'The south mine head shaft (three levels, 1,200 coin).',
  'dlg.greta.c_shaft_mine_head_2': 'The north mine head shaft (two levels, 900 coin).',
  'dlg.greta.c_shaft_quarry_cut': 'The Quarry Cut shaft (two levels, 900 coin).',
  'dlg.greta.c_shaft_old_works': 'The old works shaft (three levels, 1,200 coin).',
  'dlg.greta.c_more_shafts': 'What else is there?',
  'dlg.greta.shafts_more': 'The rest are further out, but the ore is as good. Which one?',
  'dlg.greta.leased':
    'Signed and stamped. There is a crate at the bottom of the ladder for your hands to fill. Dig carefully.',
  'dlg.dirk.greet':
    'Hats on below the first level, lamps lit, and nobody goes down alone. Those are the rules. The rest is digging.',
  'dlg.brannoc.greet':
    'Stand back from the forge mouth. It does not care who you are. Now, what do you want made?',
  'dlg.brannoc.c_shop': 'Show me the steel.',
  'dlg.ada.greet':
    'The Union fixes what the town breaks, which is most things, most days. Mind the spring on that bench.',
  'dlg.ada.c_shop': 'Show me the fittings.',
  'dlg.gunnhild.greet':
    'Oathhold keeps the north road open. If you can carry a maul and keep your word, we might have use for you.',
  'dlg.bjarte.greet': 'Raise it higher. No, the shield. Good. Now you look like you mean it.',
  'dlg.teodor.greet':
    'A blade is a question. Most people answer it too fast. Stand there a while and watch the yard.',
  'dlg.hask.greet':
    'Listen. Hear that? No? The stone has been talking since dawn. You learn to hear it, or you learn to duck.',
  'dlg.cass.greet':
    'Hot work, hot springs, hot tempers. Two of those I can help with. Keep your sleeves down near the pour.',
  'dlg.vintor.greet':
    'Iron holds a rune better than anything but stone, and it holds a grudge longer. Sit, if you can stand the hum.',
  'dlg.brannoc.c_cold': 'The great anvil rang cold at dawn.',
  'dlg.brannoc.cold':
    'Cold, was it. The great forge had three pairs of tongs once, made for it and nothing else. One went down Number Nine with a smith who never came up, one went to the Forge of Ash, and one was left in the old works when they shut. Bring them home and I will hang them.',
  'dlg.brannoc.c_tongs_set': 'Here are all three.',
  'dlg.brannoc.cold_set':
    'There. Back on their hooks after forty years. Strike her at dawn, while she is cold, and listen.',
  'dlg.nan.c_canary': 'Someone keeps the cairn behind the canteen.',
  'dlg.nan.canary':
    'That is the canary cairn. Five of us went down Copperbottom way the year the air went bad, and five tags never came up. We buried the bird instead. If you find the tags, ring the bell for them. Midnight, when the shift used to change.',
  'dlg.nan.greet':
    'Sit down, sit down. The stew is thin but it is warm. I went down these shafts before the props were new.',
  'dlg.bryn.greet':
    'Quiet, they spook. Hold out your hand, flat. There. Now they know you. What brings you up the Fells?',
  'dlg.hogg.greet':
    'Welcome to the Broken Pick. The beds are hard, the beer is honest, and the fire never goes out.',
  'dlg.marta.greet':
    'Counter is open. If it shines, I can weigh it. If it does not, I can still sell you something for it.',
  'dlg.marta.c_shop': 'Show me the counter.',
  'dlg.marta.c_assay': 'Grade my ore.',
  'dlg.jory.greet':
    'Every lever in the yard goes somewhere, and I know where. Mostly. Mind the rails when the bell rings.',
  'dlg.sulla.greet':
    'Boots off at the door, and leave the forge dust with them. The water will do the rest.',
  'dlg.fen.greet':
    'Every prop down a shaft went through this shop. If the roof stays up, I did my job. Need timber?',
  'dlg.fen.c_shop': 'Show me the timber.',
  'dlg.lark.greet':
    'Heat cloth, mostly. A forge eats linen. Come in, I can take your measurements while you tell me what you need.',
  'dlg.lark.c_shop': 'Show me the cloth.',
  'dlg.sabine.greet':
    'Burns, cuts or a cough from the dust? Tell me which, and I will tell you what to drink and what to rub in.',
  'dlg.sabine.c_shop': 'Show me the shelves.',
};

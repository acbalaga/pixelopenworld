import { COLD_OVEN_FLAGS } from '../../singulars';
import { CLAIMS } from '../../world/claims';
import { EVERY } from './requests/authored';
import { AUTHORED_TRIALS } from '../../skills/dawnmeadowTrials';
import { FARMING } from '../../balance/farming';
import { COOKING } from '../../balance/cooking';
import { PIECES } from '../../furniture/pieces';
import { PATTERN_BOOKS } from '../../items/furniture';
import { COOKBOOKS, DISHES } from '../../items/dishes';
import { CROP_LIST } from '../../farming/crops';
import { HUSBANDRY } from '../../balance/husbandry';
import { ANIMALS } from '../../husbandry/animals';
import { FRIENDSHIP } from '../../balance/people';
import { SEASON_KEYS, friendFlag, friendKey } from '../../people/friendship';
import { FRIEND_LIST } from './people/friendship';
import type { Choice, Cond, Dialogue, DialogueNode, NpcDef, ShopDef } from '../../dialogue/types';

/** The slice NPCs. Their looks are paper doll specs, so they cost no new art. */
export const NPCS: Readonly<Record<string, NpcDef>> = {
  'npc.shopkeeper': {
    id: 'npc.shopkeeper',
    name: 'Brin',
    facing: 'down',
    doll: {
      body: 'a',
      skin: 'light',
      hair: 'short',
      hairColor: 'brown',
      top: 'vest',
      topColor: 'ochre',
      bottom: 'trousers',
      bottomColor: 'brown',
      mainHand: 'none',
      offHand: 'none',
    },
  },
  'npc.smith': {
    id: 'npc.smith',
    name: 'Tobin',
    facing: 'down',
    doll: {
      body: 'a',
      skin: 'deep',
      hair: 'none',
      hairColor: 'black',
      top: 'vest',
      topColor: 'slate',
      bottom: 'trousers',
      bottomColor: 'brown',
      mainHand: 'none',
      offHand: 'none',
    },
  },
  'npc.outfitter': {
    id: 'npc.outfitter',
    name: 'Mara',
    facing: 'down',
    doll: {
      body: 'b',
      skin: 'light',
      hair: 'ponytail',
      hairColor: 'auburn',
      top: 'tunic',
      topColor: 'green',
      bottom: 'skirt',
      bottomColor: 'brown',
      mainHand: 'none',
      offHand: 'none',
    },
  },
  'npc.herbalist': {
    id: 'npc.herbalist',
    name: 'Ilse',
    facing: 'down',
    doll: {
      body: 'b',
      skin: 'pale',
      hair: 'bun',
      hairColor: 'blue',
      top: 'robe',
      topColor: 'green',
      bottom: 'skirt',
      bottomColor: 'slate',
      mainHand: 'none',
      offHand: 'none',
    },
  },
  'npc.cook': {
    id: 'npc.cook',
    name: 'Hesper',
    facing: 'down',
    doll: {
      body: 'b',
      skin: 'deep',
      hair: 'bun',
      hairColor: 'black',
      top: 'tunic',
      topColor: 'rose',
      bottom: 'skirt',
      bottomColor: 'slate',
      mainHand: 'none',
      offHand: 'none',
    },
  },
  'npc.guard': {
    id: 'npc.guard',
    name: 'Orla',
    facing: 'down',
    doll: {
      body: 'a',
      skin: 'pale',
      hair: 'short',
      hairColor: 'auburn',
      top: 'tunic',
      topColor: 'slate',
      bottom: 'trousers',
      bottomColor: 'slate',
      mainHand: 'staff',
      offHand: 'shield',
    },
  },
  'npc.scholar': {
    id: 'npc.scholar',
    name: 'Wren',
    facing: 'down',
    doll: {
      body: 'b',
      skin: 'pale',
      hair: 'long',
      hairColor: 'rose',
      top: 'robe',
      topColor: 'red',
      bottom: 'skirt',
      bottomColor: 'brown',
      mainHand: 'staff',
      offHand: 'none',
    },
  },
  'npc.pilgrim': {
    id: 'npc.pilgrim',
    name: 'Pilgrim',
    facing: 'left',
    doll: {
      body: 'b',
      skin: 'light',
      hair: 'ponytail',
      hairColor: 'blue',
      top: 'robe',
      topColor: 'violet',
      bottom: 'trousers',
      bottomColor: 'green',
      mainHand: 'none',
      offHand: 'none',
    },
  },
  'npc.carpenter': {
    id: 'npc.carpenter',
    name: 'Pell',
    facing: 'down',
    doll: {
      body: 'a',
      skin: 'light',
      hair: 'short',
      hairColor: 'brown',
      top: 'vest',
      topColor: 'ochre',
      bottom: 'trousers',
      bottomColor: 'brown',
      mainHand: 'none',
      offHand: 'none',
    },
  },
  'npc.tinker': {
    id: 'npc.tinker',
    name: 'Juniper',
    facing: 'down',
    doll: {
      body: 'b',
      skin: 'peach',
      hair: 'ponytail',
      hairColor: 'ginger',
      top: 'tunic',
      topColor: 'blue',
      bottom: 'trousers',
      bottomColor: 'slate',
      mainHand: 'none',
      offHand: 'none',
    },
  },
  'npc.miller': {
    id: 'npc.miller',
    name: 'Aldo',
    facing: 'down',
    doll: {
      body: 'a',
      skin: 'light',
      hair: 'short',
      hairColor: 'white',
      top: 'tunic',
      topColor: 'ochre',
      bottom: 'trousers',
      bottomColor: 'brown',
      mainHand: 'none',
      offHand: 'none',
    },
  },
  'npc.farmer': {
    id: 'npc.farmer',
    name: 'Tamsin',
    facing: 'left',
    doll: {
      body: 'b',
      skin: 'peach',
      hair: 'long',
      hairColor: 'blond',
      top: 'tunic',
      topColor: 'rose',
      bottom: 'skirt',
      bottomColor: 'green',
      mainHand: 'none',
      offHand: 'none',
    },
  },
  'npc.fisher': {
    id: 'npc.fisher',
    name: 'Nessa',
    facing: 'down',
    doll: {
      body: 'b',
      skin: 'bronze',
      hair: 'curly',
      hairColor: 'black',
      top: 'vest',
      topColor: 'blue',
      bottom: 'trousers',
      bottomColor: 'brown',
      mainHand: 'none',
      offHand: 'none',
    },
  },
  'npc.foreman': {
    id: 'npc.foreman',
    name: 'Garrick',
    facing: 'down',
    doll: {
      body: 'a',
      skin: 'deep',
      hair: 'none',
      hairColor: 'black',
      top: 'vest',
      topColor: 'red',
      bottom: 'trousers',
      bottomColor: 'slate',
      mainHand: 'none',
      offHand: 'none',
    },
  },
  'npc.hermit': {
    id: 'npc.hermit',
    name: 'Old Fen',
    facing: 'right',
    doll: {
      body: 'a',
      skin: 'pale',
      hair: 'long',
      hairColor: 'grey',
      top: 'robe',
      topColor: 'green',
      bottom: 'trousers',
      bottomColor: 'brown',
      mainHand: 'none',
      offHand: 'none',
    },
  },
  'npc.reeve': {
    id: 'npc.reeve',
    name: 'Edda',
    facing: 'down',
    doll: {
      body: 'b',
      skin: 'umber',
      hair: 'bun',
      hairColor: 'grey',
      top: 'robe',
      topColor: 'slate',
      bottom: 'skirt',
      bottomColor: 'slate',
      mainHand: 'none',
      offHand: 'none',
    },
  },
};

/** The seeds a shop sells, from the crop table: ten of each on the shelf after each dawn. */
function seedStock(shop: string): ShopDef['stock'] {
  return CROP_LIST.filter((c) => 'shop' in c.seedFrom && c.seedFrom.shop === shop).map((c) => ({
    item: c.seed,
    max: 10,
  }));
}

/** A person who sells seeds and little else. */
function seedShop(
  id: string,
  npc: string,
  buys: ShopDef['buys'],
  extra: ShopDef['stock'] = [],
): ShopDef {
  return {
    id,
    npc,
    region: 'dawnmeadow',
    buys,
    firmness: 25,
    purse: { start: 40, max: 80 },
    stock: [...seedStock(id), ...extra],
  };
}

export const SHOPS: Readonly<Record<string, ShopDef>> = {
  'shop.brin': {
    id: 'shop.brin',
    region: 'dawnmeadow',
    buys: ['gear', 'food', 'materials', 'other'],
    firmness: 30,
    repairs: true,
    npc: 'npc.shopkeeper',
    purse: { start: 80, max: 150 },
    stock: [
      { item: 'item.dish_bread', max: 10 },
      { item: 'item.herb_tea', max: 10 },
      { item: 'item.cap_wool', max: 3 },
      { item: 'item.shield_wood', max: 3 },
      { item: 'item.spear_ash', max: 3 },
      { item: 'item.maul_oak', max: 3 },
      { item: 'item.bow_short', max: 3 },
      { item: 'item.wraps_cloth', max: 3 },
      { item: 'item.lantern_oil', max: 10 },
      { item: 'item.scroll_sword_iron', max: 1 },
      // Iron ore (POW-M4-23D): buying is possible and costs more than mining one, see the price rule test.
      { item: 'item.iron_ore', max: 8 },
      // Farming (POW-M6-02): the field tools and Brin's seeds.
      { item: 'item.hoe', max: 2 },
      { item: 'item.watering_can', max: 2 },
      ...seedStock('shop.brin'),
      // Cooking (POW-M6-04): a cheap book of stall food.
      { item: COOKBOOKS.market, max: 1 },
      // Arrows come in bundles of 50, into the quiver (POW-M6-32).
      { item: 'item.arrow_bundle', max: 8 },
    ],
  },
  // Tier 1 trade for the new item set. Purses are small and capped, so no one buys without end.
  'shop.tobin': {
    id: 'shop.tobin',
    region: 'dawnmeadow',
    buys: ['gear', 'tools', 'materials'],
    firmness: 40,
    npc: 'npc.smith',
    purse: { start: 120, max: 200 },
    stock: [
      { item: 'item.sword_bronze', max: 3 },
      { item: 'item.spear_hunter', max: 3 },
      { item: 'item.shield_buckler', max: 3 },
      { item: 'item.pick_copper', max: 3 },
      { item: 'item.axe_copper', max: 3 },
      { item: 'item.sickle_copper', max: 3 },
      { item: 'item.hammer_copper', max: 3 },
      { item: 'item.rod_ash', max: 3 },
      { item: 'item.whetstone', max: 10 },
    ],
  },
  'shop.mara': {
    id: 'shop.mara',
    region: 'dawnmeadow',
    buys: ['gear', 'materials', 'other'],
    firmness: 25,
    npc: 'npc.outfitter',
    purse: { start: 100, max: 180 },
    stock: [
      { item: 'item.trousers_wool', max: 3 },
      { item: 'item.cap_leather', max: 3 },
      { item: 'item.jerkin_leather', max: 3 },
      { item: 'item.chaps_leather', max: 3 },
      { item: 'item.coif_mail', max: 3 },
      { item: 'item.belt_leather', max: 3 },
      { item: 'item.amulet_bone', max: 3 },
      { item: 'item.thread_spool', max: 10 },
      { item: 'item.flute_reed', max: 3 },
      { item: 'item.mulberry_leaf', max: 30 },
      // The cloth pieces of furniture (POW-M6-13).
      ...PIECES.filter((p) => p.soldBy === 'mara').map((p) => ({ item: p.item, max: 2 })),
      ...seedStock('shop.mara'),
    ],
  },
  'shop.ilse': {
    id: 'shop.ilse',
    region: 'dawnmeadow',
    buys: ['food', 'materials', 'other'],
    firmness: 20,
    npc: 'npc.herbalist',
    purse: { start: 90, max: 160 },
    stock: [
      { item: 'item.potion_health_s', max: 10 },
      { item: 'item.potion_stamina', max: 10 },
      { item: 'item.potion_focus', max: 10 },
      { item: 'item.dew_vial', max: 10 },
      { item: 'item.salt', max: 10 },
      { item: 'item.spark_dust', max: 10 },
      { item: 'item.trail_biscuit', max: 10 },
      { item: 'item.apple_tart', max: 10 },
      ...seedStock('shop.ilse'),
    ],
  },
  // Seed sellers (POW-M6-02, design/13 section 2). Small purses: they sell more than they buy.
  'shop.aldo': seedShop(
    'shop.aldo',
    'npc.miller',
    ['food', 'materials'],
    [{ item: 'item.hay', max: 40 }],
  ),
  'shop.tamsin': seedShop(
    'shop.tamsin',
    'npc.farmer',
    ['food', 'materials'],
    [
      { item: 'item.compost', max: 10 },
      { item: 'item.hay', max: 40 },
    ],
  ),
  'shop.hesper': seedShop(
    'shop.hesper',
    'npc.cook',
    ['food'],
    [{ item: COOKBOOKS.hearth, max: 1 }],
  ),
  // Old Fen sells the grubs a burrow mole will cross a field for (POW-M6-06).
  'shop.fen': seedShop('shop.fen', 'npc.hermit', ['materials'], [{ item: 'item.grub', max: 30 }]),
  // Pell sells the first twelve pieces of furniture (POW-M6-07, design/13 section 6).
  'shop.pell': {
    id: 'shop.pell',
    region: 'dawnmeadow',
    npc: 'npc.carpenter',
    buys: ['other'],
    firmness: 25,
    purse: { start: 60, max: 120 },
    stock: [
      ...PIECES.filter((p) => p.soldBy !== 'mara' && p.soldBy !== 'fair').map((p) => ({
        item: p.item,
        max: 3,
      })),
      // Two pattern books (POW-M6-30): one copy each, like the cookbooks.
      { item: PATTERN_BOOKS.carpenter.item, max: 1 },
      { item: PATTERN_BOOKS.weaver.item, max: 1 },
    ],
  },
};

/**
 * One request's conversation: the four nodes (ask, accepted, progress, report), the entry that
 * turns it in, and the two choices that reach it. The ask line is the request's own text.
 */
function requestFlow(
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

const boar = requestFlow('boar', 'request.cave_boar', 'orla', 'request.cave_boar.ask');
const lamps = requestFlow('lamps', 'request.old_lamps', 'wren', 'request.old_lamps.ask');
const supper = requestFlow('supper', 'request.watch_supper', 'hesper', 'request.watch_supper.ask');
const anvil = requestFlow('anvil', 'request.anvil_metal', 'brin', 'request.anvil_metal.ask');
const deep = requestFlow('deep', 'request.deep_room', 'pilgrim', 'request.deep_room.ask');

/**
 * A lesson (M4-15): a teacher shows one technique for a small ask. `ask` is an item to hand over
 * or a skill that must already be awake ("show me what you have done"). Teaching awakens the
 * skill, so a person can open a skill the player has never used.
 */
const lesson = (
  text: string,
  technique: string,
  ask: { item: string; qty: number } | { awake: string },
): Choice => ({
  text,
  next: 'taught',
  if: [
    { flag: `learned.${technique}`, not: true },
    'item' in ask ? { item: ask.item, atLeast: ask.qty } : { awake: ask.awake },
  ],
  do: [
    ...('item' in ask ? [{ takeItem: ask.item, qty: ask.qty }] : []),
    { learnTechnique: technique },
  ],
});

/**
 * Edda's lease of the reeve's field (POW-M6-02): how many plots, then how many weeks ahead. Each
 * choice of weeks shows only when the purse holds the price, and pays it.
 */
function leaseNodes(): Record<string, DialogueNode> {
  const F = FARMING;
  const plots = (n: number): Choice => ({ text: `dlg.reeve.c_plots_${n}`, next: `weeks_${n}` });
  const nodes: Record<string, DialogueNode> = {
    field: {
      id: 'field',
      text: 'dlg.reeve.field',
      choices: [plots(1), plots(2), plots(3), { text: 'dlg.c_more', next: 'field2' }, LATER],
    },
    field2: {
      id: 'field2',
      text: 'dlg.reeve.field',
      choices: [plots(4), plots(5), plots(6), LATER],
    },
    leased: { id: 'leased', text: 'dlg.reeve.leased', next: null },
  };
  for (let n = 1; n <= F.plots; n++)
    nodes[`weeks_${n}`] = {
      id: `weeks_${n}`,
      text: 'dlg.reeve.weeks',
      choices: [
        ...Array.from({ length: F.lease.maxWeeks }, (_, k) => k + 1).map((w): Choice => ({
          text: `dlg.reeve.c_lease_${n}_${w}`,
          next: 'leased',
          if: [{ coin: n * w * F.lease.weekly }],
          do: [{ lease: { plots: n, weeks: w } }],
        })),
        LATER,
      ],
    };
  return nodes;
}

/**
 * Edda's lease of the Millbrook field (POW-M6-25): the same two steps as the reeve's, with its own
 * price. She names the price and the Farming it needs before anything is paid. The sim refuses
 * below that rank and takes nothing.
 */
function millbrookLeaseNodes(): Record<string, DialogueNode> {
  const M = FARMING.millbrook;
  const plots = (n: number): Choice => ({
    text: `dlg.reeve.c_mbplots_${n}`,
    next: `mbweeks_${n}`,
  });
  const nodes: Record<string, DialogueNode> = {
    mb_field: {
      id: 'mb_field',
      text: 'dlg.reeve.mbfield',
      choices: [plots(1), plots(2), plots(3), { text: 'dlg.c_more', next: 'mb_field2' }, LATER],
    },
    mb_field2: {
      id: 'mb_field2',
      text: 'dlg.reeve.mbfield',
      choices: [plots(4), plots(5), plots(6), LATER],
    },
    mb_leased: { id: 'mb_leased', text: 'dlg.reeve.mbleased', next: null },
  };
  for (let n = 1; n <= M.plots; n++)
    nodes[`mbweeks_${n}`] = {
      id: `mbweeks_${n}`,
      text: 'dlg.reeve.weeks',
      choices: [
        ...Array.from({ length: M.lease.maxWeeks }, (_, k) => k + 1).map((w): Choice => ({
          text: `dlg.reeve.c_mblease_${n}_${w}`,
          next: 'mb_leased',
          if: [{ coin: n * w * M.lease.weekly }],
          do: [{ lease: { plots: n, weeks: w, field: 'millbrook' as const } }],
        })),
        LATER,
      ],
    };
  return nodes;
}

const LATER: Choice = { text: 'dlg.c_later', next: null };

/**
 * Edda's lease of the pens by the field (POW-M6-03): one pen or both, then how many weeks ahead.
 * Each choice of weeks shows only when the purse holds the price, and pays it.
 */
function penLeaseNodes(): Record<string, DialogueNode> {
  const H = HUSBANDRY;
  const nodes: Record<string, DialogueNode> = {
    pens: {
      id: 'pens',
      text: 'dlg.reeve.pens',
      choices: [
        ...Array.from({ length: H.pens }, (_, k) => k + 1).map((n): Choice => ({
          text: `dlg.reeve.c_pens_${n}`,
          next: `penweeks_${n}`,
        })),
        LATER,
      ],
    },
    pensLeased: { id: 'pensLeased', text: 'dlg.reeve.pensLeased', next: null },
  };
  for (let n = 1; n <= H.pens; n++)
    nodes[`penweeks_${n}`] = {
      id: `penweeks_${n}`,
      text: 'dlg.reeve.weeks',
      choices: [
        ...Array.from({ length: H.lease.maxWeeks }, (_, k) => k + 1).map((w): Choice => ({
          text: `dlg.reeve.c_penlease_${n}_${w}`,
          next: 'pensLeased',
          if: [{ coin: n * w * H.lease.weekly }],
          do: [{ leasePens: { pens: n, weeks: w } }],
        })),
        LATER,
      ],
    };
  return nodes;
}

/** "Do you sell animals?": the door into a seller's animal list (POW-M6-03). */
const ANIMAL_DOOR: Choice = { text: 'dlg.animals.c_ask', next: 'animals' };

/**
 * A seller's animals (design/13 section 3): one choice per kind they sell, shown when the purse holds
 * the price. Buying puts the animal in a leased pen. If there is no room, nothing is paid and a toast
 * says why.
 */
function animalNodes(npc: string, shop?: Choice): Record<string, DialogueNode> {
  return {
    animals: {
      id: 'animals',
      text: 'dlg.animals.list',
      choices: [
        ...(shop ? [shop] : []),
        ...ANIMALS.filter((a) => a.seller === npc).map((a): Choice => ({
          text: `dlg.animals.c_${a.id.replace(/^animal\./, '')}`,
          next: null,
          if: [{ coin: a.price }],
          do: [{ buyAnimal: a.id }],
        })),
        LATER,
      ],
    },
  };
}

const asked = { request: 'request.clear_pests' } as const;
const pods = { request: 'request.ember_pods' } as const;

const BASE_DIALOGUES: Readonly<Record<string, Dialogue>> = {
  'npc.shopkeeper': {
    npc: 'npc.shopkeeper',
    entries: [
      anvil.ready,
      { if: [{ flag: 'met_brin' }, { flag: 'told_brin_license', not: true }], node: 'license' },
      { if: [{ flag: 'met_brin' }], node: 'again' },
      { node: 'greet' },
    ],
    nodes: {
      ...anvil.nodes,
      greet: {
        id: 'greet',
        text: 'dlg.brin.greet',
        do: [{ setFlag: 'met_brin' }],
        choices: [
          { text: 'dlg.brin.c_shop', next: null, do: [{ openShop: 'shop.brin' }] },
          { text: 'dlg.c_bye', next: null },
        ],
      },
      // Said once, the next time the player comes back (M6-36). Then on to the usual greeting.
      license: {
        id: 'license',
        text: 'dlg.brin.license',
        do: [{ setFlag: 'told_brin_license' }],
        next: 'again',
      },
      again: {
        id: 'again',
        text: 'dlg.brin.again',
        choices: [
          { text: 'dlg.brin.c_shop', next: null, do: [{ openShop: 'shop.brin' }] },
          anvil.offer,
          anvil.remind,
          { text: 'dlg.c_bye', next: null },
        ],
      },
    },
  },
  'npc.smith': {
    npc: 'npc.smith',
    entries: [{ if: [{ flag: 'met_tobin' }], node: 'again' }, { node: 'greet' }],
    nodes: {
      greet: {
        id: 'greet',
        text: 'dlg.tobin.greet',
        do: [{ setFlag: 'met_tobin' }],
        choices: [
          { text: 'dlg.tobin.c_shop', next: null, do: [{ openShop: 'shop.tobin' }] },
          { text: 'dlg.tobin.c_lesson', next: 'lesson' },
          { text: 'dlg.c_bye', next: null },
        ],
      },
      lesson: {
        id: 'lesson',
        text: 'dlg.tobin.lesson',
        choices: [
          lesson('dlg.tobin.c_overhead', 'technique.heavy_overhead', {
            item: 'item.copper_ore',
            qty: 3,
          }),
          { text: 'dlg.c_bye', next: null },
        ],
      },
      taught: { id: 'taught', text: 'dlg.tobin.taught', next: null },
      // The Cold Oven (M4-20). Offered only once the Singular's own step has set its flag.
      bricks: {
        id: 'bricks',
        text: 'dlg.tobin.bricks',
        choices: [
          {
            text: 'dlg.tobin.c_bricks_set',
            next: 'bricks_done',
            if: [
              { skill: 'skill.smithing', atLeast: 10 },
              { item: 'item.firebrick', atLeast: 1 },
            ],
            do: [{ takeItem: 'item.firebrick', qty: 1 }, { setFlag: COLD_OVEN_FLAGS.set }],
          },
          { text: 'dlg.c_bye', next: null },
        ],
      },
      bricks_done: { id: 'bricks_done', text: 'dlg.tobin.bricks_done', next: null },
      again: {
        id: 'again',
        text: 'dlg.tobin.again',
        choices: [
          { text: 'dlg.tobin.c_shop', next: null, do: [{ openShop: 'shop.tobin' }] },
          { text: 'dlg.tobin.c_lesson', next: 'lesson' },
          {
            text: 'dlg.tobin.c_bricks',
            next: 'bricks',
            if: [{ flag: COLD_OVEN_FLAGS.bricks }, { flag: COLD_OVEN_FLAGS.set, not: true }],
          },
          { text: 'dlg.c_bye', next: null },
        ],
      },
    },
  },
  'npc.outfitter': {
    npc: 'npc.outfitter',
    entries: [{ if: [{ flag: 'met_mara' }], node: 'again' }, { node: 'greet' }],
    nodes: {
      greet: {
        id: 'greet',
        text: 'dlg.mara.greet',
        do: [{ setFlag: 'met_mara' }],
        choices: [
          { text: 'dlg.mara.c_shop', next: null, do: [{ openShop: 'shop.mara' }] },
          ANIMAL_DOOR,
          { text: 'dlg.c_bye', next: null },
        ],
      },
      again: {
        id: 'again',
        text: 'dlg.mara.again',
        choices: [
          { text: 'dlg.mara.c_shop', next: null, do: [{ openShop: 'shop.mara' }] },
          ANIMAL_DOOR,
          { text: 'dlg.c_bye', next: null },
        ],
      },
      ...animalNodes('npc.outfitter'),
    },
  },
  'npc.herbalist': {
    npc: 'npc.herbalist',
    entries: [{ if: [{ flag: 'met_ilse' }], node: 'again' }, { node: 'greet' }],
    nodes: {
      greet: {
        id: 'greet',
        text: 'dlg.ilse.greet',
        do: [{ setFlag: 'met_ilse' }],
        choices: [
          { text: 'dlg.ilse.c_shop', next: null, do: [{ openShop: 'shop.ilse' }] },
          { text: 'dlg.c_bye', next: null },
        ],
      },
      again: {
        id: 'again',
        text: 'dlg.ilse.again',
        choices: [
          { text: 'dlg.ilse.c_shop', next: null, do: [{ openShop: 'shop.ilse' }] },
          { text: 'dlg.c_bye', next: null },
        ],
      },
    },
  },
  'npc.cook': {
    npc: 'npc.cook',
    entries: [supper.ready, { if: [{ flag: 'cook_taught' }], node: 'again' }, { node: 'greet' }],
    nodes: {
      ...supper.nodes,
      greet: {
        id: 'greet',
        text: 'dlg.hesper.greet',
        choices: [
          { text: 'dlg.hesper.c_teach', next: 'teach' },
          { text: 'dlg.c_bye', next: null },
        ],
      },
      teach: {
        id: 'teach',
        text: 'dlg.hesper.teach',
        do: [{ learnRecipe: 'recipe.herb_tea' }, { setFlag: 'cook_taught' }],
        next: 'trial',
      },
      trial: {
        id: 'trial',
        text: 'trial.foraging.15.intro',
        do: [{ offerTrial: 'trial.foraging.15' }],
        next: null,
      },
      again: {
        id: 'again',
        text: 'dlg.hesper.again',
        choices: [
          supper.offer,
          supper.remind,
          { text: 'dlg.hesper.c_test', next: 'trial_again' },
          { text: 'dlg.hesper.c_lesson', next: 'lesson' },
          {
            text: 'dlg.hesper.c_cook',
            next: 'offer_cooking',
            if: [{ trial: 'trial.cooking.15', is: 'passed', not: true }],
            do: [{ offerTrial: 'trial.cooking.15' }, { learnRecipe: 'recipe.hearty_stew' }],
          },
          { text: 'dlg.c_bye', next: null },
        ],
      },
      lesson: {
        id: 'lesson',
        text: 'dlg.hesper.lesson',
        choices: [
          lesson('dlg.hesper.c_hum', 'technique.performance_hum', { item: 'item.sunwort', qty: 2 }),
          { text: 'dlg.hesper.c_shop', next: null, do: [{ openShop: 'shop.hesper' }] },
          { text: 'dlg.c_bye', next: null },
        ],
      },
      taught: { id: 'taught', text: 'dlg.hesper.taught', next: null },
      offer_cooking: { id: 'offer_cooking', text: 'trial.cooking.15.intro', next: null },
      trial_again: { id: 'trial_again', text: 'trial.foraging.15.intro', next: null },
    },
  },
  'npc.guard': {
    npc: 'npc.guard',
    entries: [
      { if: [{ ...asked, is: 'ready' }], node: 'report' },
      boar.ready,
      { if: [{ ...asked, is: 'active' }], node: 'progress' },
      { if: [{ ...asked, is: 'done' }], node: 'after' },
      { node: 'ask' },
    ],
    nodes: {
      ...boar.nodes,
      ask: {
        id: 'ask',
        text: 'dlg.orla.ask',
        choices: [
          { text: 'dlg.orla.c_accept', next: 'accepted', do: [{ startRequest: asked.request }] },
          { text: 'dlg.c_test', next: 'tests' },
          { text: 'dlg.orla.c_lesson', next: 'lessons' },
          { text: 'dlg.orla.c_later', next: null },
        ],
      },
      accepted: { id: 'accepted', text: 'dlg.orla.accepted', next: null },
      progress: { id: 'progress', text: 'dlg.orla.progress', next: null },
      report: {
        id: 'report',
        text: 'dlg.orla.report',
        do: [{ turnIn: asked.request }],
        next: null,
      },
      after: {
        id: 'after',
        text: 'dlg.orla.after',
        choices: [
          boar.offer,
          boar.remind,
          { text: 'dlg.c_test', next: 'tests' },
          { text: 'dlg.orla.c_lesson', next: 'lessons' },
          { text: 'dlg.c_bye', next: null },
        ],
      },
      tests: {
        id: 'tests',
        text: 'dlg.orla.tests',
        choices: [
          {
            text: 'dlg.orla.c_blades',
            next: 'offer_blades',
            if: [{ trial: 'trial.blades.15', is: 'passed', not: true }],
            do: [{ offerTrial: 'trial.blades.15' }],
          },
          {
            text: 'dlg.orla.c_polearms',
            next: 'offer_polearms',
            if: [{ trial: 'trial.polearms.15', is: 'passed', not: true }],
            do: [{ offerTrial: 'trial.polearms.15' }],
          },
          {
            text: 'dlg.orla.c_evasion',
            next: 'offer_evasion',
            if: [{ trial: 'trial.evasion.15', is: 'passed', not: true }],
            do: [{ offerTrial: 'trial.evasion.15' }],
          },
          { text: 'dlg.c_bye', next: null },
        ],
      },
      lessons: {
        id: 'lessons',
        text: 'dlg.orla.lessons',
        choices: [
          lesson('dlg.orla.c_polearm_lunge', 'technique.polearms_lunge', {
            item: 'item.moss_tuft',
            qty: 3,
          }),
          lesson('dlg.orla.c_aimed', 'technique.archery_aimed', { item: 'item.moss_tuft', qty: 3 }),
          lesson('dlg.orla.c_bash', 'technique.shieldcraft_bash', { awake: 'skill.shieldcraft' }),
          { text: 'dlg.c_bye', next: null },
        ],
      },
      taught: { id: 'taught', text: 'dlg.orla.taught', next: null },
      offer_blades: { id: 'offer_blades', text: 'trial.blades.15.intro', next: null },
      offer_polearms: { id: 'offer_polearms', text: 'trial.polearms.15.intro', next: null },
      offer_evasion: { id: 'offer_evasion', text: 'trial.evasion.15.intro', next: null },
    },
  },
  'npc.scholar': {
    npc: 'npc.scholar',
    entries: [
      { if: [{ ...pods, is: 'ready' }], node: 'report' },
      lamps.ready,
      { if: [{ ...pods, is: 'active' }], node: 'progress' },
      { if: [{ ...pods, is: 'done' }], node: 'after' },
      { node: 'ask' },
    ],
    nodes: {
      ...lamps.nodes,
      ask: {
        id: 'ask',
        text: 'dlg.wren.ask',
        choices: [
          { text: 'dlg.wren.c_accept', next: 'accepted', do: [{ startRequest: pods.request }] },
          { text: 'dlg.c_test', next: 'tests' },
          { text: 'dlg.wren.c_later', next: null },
        ],
      },
      accepted: { id: 'accepted', text: 'dlg.wren.accepted', next: null },
      progress: { id: 'progress', text: 'dlg.wren.progress', next: null },
      report: {
        id: 'report',
        text: 'dlg.wren.report',
        do: [{ turnIn: pods.request }],
        next: null,
      },
      after: {
        id: 'after',
        text: 'dlg.wren.after',
        choices: [
          lamps.offer,
          lamps.remind,
          { text: 'dlg.wren.c_teach', next: 'teach' },
          { text: 'dlg.c_test', next: 'tests' },
          { text: 'dlg.c_bye', next: null },
        ],
      },
      tests: {
        id: 'tests',
        text: 'dlg.wren.tests',
        choices: [
          {
            text: 'dlg.wren.c_ember',
            next: 'offer_ember',
            if: [{ trial: 'trial.ember.15', is: 'passed', not: true }],
            do: [{ offerTrial: 'trial.ember.15' }],
          },
          { text: 'dlg.c_bye', next: null },
        ],
      },
      offer_ember: { id: 'offer_ember', text: 'trial.ember.15.intro', next: null },
      teach: {
        id: 'teach',
        text: 'dlg.wren.teach',
        choices: [
          {
            text: 'dlg.wren.c_ember_school',
            next: 'taught',
            if: [{ flag: 'learned.technique.ember_bolt', not: true }],
            do: [{ learnTechnique: 'technique.ember_bolt' }],
          },
          {
            text: 'dlg.wren.c_tide',
            next: 'taught',
            if: [{ flag: 'learned.technique.tide_splash', not: true }],
            do: [{ learnTechnique: 'technique.tide_splash' }],
          },
          {
            text: 'dlg.wren.c_gale',
            next: 'taught',
            if: [{ flag: 'learned.technique.gale_gust', not: true }],
            do: [{ learnTechnique: 'technique.gale_gust' }],
          },
          { text: 'dlg.wren.c_more', next: 'teach_more' },
          { text: 'dlg.c_bye', next: null },
        ],
      },
      teach_more: {
        id: 'teach_more',
        text: 'dlg.wren.teach',
        choices: [
          {
            text: 'dlg.wren.c_stone',
            next: 'taught',
            if: [{ flag: 'learned.technique.stone_fist', not: true }],
            do: [{ learnTechnique: 'technique.stone_fist' }],
          },
          {
            text: 'dlg.wren.c_mending',
            next: 'taught',
            if: [{ flag: 'learned.technique.mending_mend', not: true }],
            do: [{ learnTechnique: 'technique.mending_mend' }],
          },
          {
            text: 'dlg.wren.c_hexing',
            next: 'taught',
            if: [{ flag: 'learned.technique.hexing_hex', not: true }],
            do: [{ learnTechnique: 'technique.hexing_hex' }],
          },
          { text: 'dlg.c_bye', next: null },
        ],
      },
      taught: { id: 'taught', text: 'dlg.wren.taught', next: null },
    },
  },
  // A stand-in for the Travelers of M5: a static figure whose two lines read as chat messages.
  'npc.pilgrim': {
    npc: 'npc.pilgrim',
    style: 'chat',
    entries: [deep.ready, { node: 'one' }],
    nodes: {
      ...deep.nodes,
      one: { id: 'one', text: 'dlg.pilgrim.one', next: 'two' },
      two: {
        id: 'two',
        text: 'dlg.pilgrim.two',
        choices: [
          deep.offer,
          deep.remind,
          { text: 'dlg.pilgrim.c_lesson', next: 'lesson' },
          { text: 'dlg.c_bye', next: null },
        ],
      },
      lesson: {
        id: 'lesson',
        text: 'dlg.pilgrim.lesson',
        choices: [
          lesson('dlg.pilgrim.c_hide', 'technique.stealth_hide', {
            item: 'item.dish_bread',
            qty: 1,
          }),
          { text: 'dlg.c_bye', next: null },
        ],
      },
      taught: { id: 'taught', text: 'dlg.pilgrim.taught', next: null },
    },
  },
  'npc.carpenter': {
    npc: 'npc.carpenter',
    entries: [{ node: 'greet' }],
    nodes: {
      greet: {
        id: 'greet',
        text: 'dlg.carpenter.greet',
        choices: [
          { text: 'dlg.carpenter.c_shop', next: null, do: [{ openShop: 'shop.pell' }] },
          { text: 'dlg.c_bye', next: null },
        ],
      },
    },
  },
  'npc.tinker': {
    npc: 'npc.tinker',
    entries: [{ node: 'greet' }],
    nodes: {
      greet: {
        id: 'greet',
        text: 'dlg.tinker.greet',
        choices: [{ text: 'dlg.c_bye', next: null }],
      },
    },
  },
  'npc.miller': {
    npc: 'npc.miller',
    entries: [{ node: 'greet' }],
    nodes: {
      greet: {
        id: 'greet',
        text: 'dlg.miller.greet',
        choices: [
          // Seed grain, hay and animals are behind one door: Aldo's greeting has many (M6-03).
          { text: 'dlg.miller.c_trade', next: 'animals' },
          { text: 'dlg.c_bye', next: null },
        ],
      },
      ...animalNodes('npc.miller', {
        text: 'dlg.miller.c_shop',
        next: null,
        do: [{ openShop: 'shop.aldo' }],
      }),
    },
  },
  'npc.farmer': {
    npc: 'npc.farmer',
    entries: [{ node: 'greet' }],
    nodes: {
      greet: {
        id: 'greet',
        text: 'dlg.farmer.greet',
        choices: [
          { text: 'dlg.farmer.c_shop', next: null, do: [{ openShop: 'shop.tamsin' }] },
          ANIMAL_DOOR,
          { text: 'dlg.c_bye', next: null },
        ],
      },
      ...animalNodes('npc.farmer'),
    },
  },
  'npc.fisher': {
    npc: 'npc.fisher',
    entries: [{ node: 'greet' }],
    nodes: {
      greet: {
        id: 'greet',
        text: 'dlg.fisher.greet',
        choices: [ANIMAL_DOOR, { text: 'dlg.c_bye', next: null }],
      },
      ...animalNodes('npc.fisher'),
    },
  },
  'npc.foreman': {
    npc: 'npc.foreman',
    entries: [{ node: 'greet' }],
    nodes: {
      greet: {
        id: 'greet',
        text: 'dlg.foreman.greet',
        choices: [{ text: 'dlg.c_bye', next: null }],
      },
    },
  },
  'npc.hermit': {
    npc: 'npc.hermit',
    entries: [{ node: 'greet' }],
    nodes: {
      greet: {
        id: 'greet',
        text: 'dlg.hermit.greet',
        choices: [
          { text: 'dlg.hermit.c_shop', next: null, do: [{ openShop: 'shop.fen' }] },
          { text: 'dlg.c_bye', next: null },
        ],
      },
    },
  },
  'npc.reeve': {
    npc: 'npc.reeve',
    entries: [{ node: 'greet' }],
    nodes: {
      greet: {
        id: 'greet',
        text: 'dlg.reeve.greet',
        choices: [
          { text: 'dlg.reeve.c_field', next: 'field' },
          { text: 'dlg.reeve.c_mbfield', next: 'mb_field' },
          { text: 'dlg.reeve.c_pens', next: 'pens' },
          // The land past the Millbrook cart road, and hands for it (POW-M6-08, POW-M7-03).
          { text: 'dlg.reeve.c_more', next: 'more' },
          { text: 'dlg.c_bye', next: null },
        ],
      },
      more: {
        id: 'more',
        text: 'dlg.reeve.more',
        choices: [
          { text: 'dlg.reeve.c_deed', next: 'land', if: [{ flag: 'cleared:boss.hedge_warden' }] },
          {
            text: 'dlg.reeve.c_hands',
            next: 'hands',
            if: [{ renown: { region: 'dawnmeadow', atLeast: 10 } }],
          },
          {
            text: 'dlg.reeve.c_claims',
            next: 'claims',
            if: [{ renown: { region: 'dawnmeadow', atLeast: 15 } }],
          },
          { text: 'dlg.c_bye', next: null },
        ],
      },
      claims: {
        id: 'claims',
        text: 'dlg.reeve.claims',
        choices: [
          ...Object.keys(CLAIMS).map((id) => ({
            text: `dlg.reeve.c_claim_${id}`,
            next: 'claimed',
            if: [{ flag: `claim:${id}`, not: true }, { coin: 400 }],
            do: [{ buyClaim: id }],
          })),
          { text: 'dlg.c_bye', next: null },
        ],
      },
      claimed: { id: 'claimed', text: 'dlg.reeve.claimed', next: null },
      hands: {
        id: 'hands',
        text: 'dlg.reeve.hands',
        choices: [
          { text: 'dlg.reeve.c_hire', next: 'hired', do: [{ hireHand: true }] },
          { text: 'dlg.reeve.c_pay', next: 'paid', do: [{ payHands: 7 }] },
          { text: 'dlg.c_bye', next: null },
        ],
      },
      hired: { id: 'hired', text: 'dlg.reeve.hired', next: null },
      paid: { id: 'paid', text: 'dlg.reeve.paid', next: null },
      ...leaseNodes(),
      ...millbrookLeaseNodes(),
      ...penLeaseNodes(),
      // The deed is given on the way in, once. After that the node only repeats where the land is.
      land: { id: 'land', text: 'dlg.reeve.land', next: null, do: [{ deed: true }] },
    },
  },
};

/**
 * Where each giver's "Is there any work for me?" goes: the nodes a returning player lands on. The
 * old givers keep their own request choices; the hub is one more door.
 */
const WORK_HOSTS: Readonly<Record<string, readonly string[]>> = {
  'npc.shopkeeper': ['greet', 'again'],
  'npc.smith': ['greet', 'again'],
  'npc.outfitter': ['greet', 'again'],
  'npc.herbalist': ['greet', 'again'],
  'npc.cook': ['greet', 'again'],
  'npc.guard': ['ask', 'after'],
  'npc.scholar': ['ask', 'after'],
  'npc.pilgrim': ['two'],
};

/**
 * Where a giver's "Could you test me?" door goes when it is not where the work door goes: a node
 * of their own that has room for it (Hesper's menu is full, so hers sits with her lessons).
 */
const TEST_HOSTS: Readonly<Record<string, readonly string[]>> = {
  'npc.cook': ['lesson'],
};

/**
 * Adds Dawnmeadow's authored requests and Trials (M4-12) to their givers. A request gets a turn-in
 * entry and a place on the work node; a Trial gets a place on the test node. Each node is reached
 * from a door on the node the giver's menu starts at.
 */
function withAuthored(base: Readonly<Record<string, Dialogue>>): Record<string, Dialogue> {
  const out: Record<string, Dialogue> = { ...base };
  const givers = [
    ...new Set([...EVERY.map((a) => a.giver), ...AUTHORED_TRIALS.map((t) => t.giver)]),
  ];
  for (const npc of givers) {
    const d = base[npc];
    if (!d) continue;
    const nodes: Record<string, DialogueNode> = { ...d.nodes };
    const entries = [...d.entries];
    const doors: Choice[] = [];
    const testDoors: Choice[] = [];

    const mine = EVERY.filter((a) => a.giver === npc);
    const flows = mine.map((a) => {
      const f = requestFlow(a.key, `request.${a.key}`, 'rq', `request.${a.key}.ask`);
      // A Thread stage is offered only once the stage before it is done.
      const after = a.thread?.after;
      // A job with requirements is not offered until they hold (G4 playtest).
      const gates: Cond[] = [
        ...(a.requires ?? []),
        ...(after ? [{ request: `request.${after}`, is: 'done' as const }] : []),
      ];
      return gates.length > 0
        ? { ...f, offer: { ...f.offer, if: [...(f.offer.if ?? []), ...gates] }, gates }
        : { ...f, gates };
    });
    if (flows.length > 0) {
      for (const f of flows) Object.assign(nodes, f.nodes);
      // A giver with more than three jobs shows the rest on a second page (at most 6 choices a node).
      const first = flows.slice(0, 3);
      const rest = flows.slice(3);
      nodes['work'] = {
        id: 'work',
        text: 'dlg.rq.work',
        choices: [
          ...first.flatMap((f) => [f.offer, f.remind]),
          ...(rest.length > 0 ? [{ text: 'dlg.c_more', next: 'work2' }] : []),
          { text: 'dlg.c_bye', next: null },
        ],
      };
      if (rest.length > 0)
        nodes['work2'] = {
          id: 'work2',
          text: 'dlg.rq.work',
          choices: [...rest.flatMap((f) => [f.offer, f.remind]), { text: 'dlg.c_bye', next: null }],
        };
      entries.unshift(...flows.map((f) => f.ready));
      // The door shows only if some job could be offered: what every job needs, this needs.
      const shared = (flows[0]?.gates ?? []).filter((c) =>
        flows.every((f) => f.gates.some((g) => JSON.stringify(g) === JSON.stringify(c))),
      );
      doors.push({
        text: 'dlg.c_work',
        next: 'work',
        ...(shared.length > 0 ? { if: shared } : {}),
      });
    }

    const tests = AUTHORED_TRIALS.filter((t) => t.giver === npc);
    if (tests.length > 0) {
      const choices: Choice[] = [];
      for (const t of tests) {
        const name = t.skill.replace(/^skill\./, '');
        const trial = `trial.${name}.15`;
        nodes[`rq_offer_${name}`] = { id: `rq_offer_${name}`, text: `${trial}.intro`, next: null };
        choices.push({
          text: `dlg.rq.t_${name}`,
          next: `rq_offer_${name}`,
          if: [{ trial, is: 'passed', not: true }],
          do: [{ offerTrial: trial }, ...(t.learn ? [{ learnRecipe: t.learn }] : [])],
        });
      }
      nodes['rq_tests'] = {
        id: 'rq_tests',
        text: 'dlg.rq.tests',
        choices: [...choices, { text: 'dlg.c_bye', next: null }],
      };
      (TEST_HOSTS[npc] ? testDoors : doors).push({ text: 'dlg.c_tests', next: 'rq_tests' });
    }

    const addDoors = (hosts: readonly string[], list: readonly Choice[]): void => {
      if (list.length === 0) return;
      for (const h of hosts) {
        const n = nodes[h];
        if (!n?.choices) continue;
        // Before the last choice, which is the way out.
        const at = n.choices.length - 1;
        nodes[h] = { ...n, choices: [...n.choices.slice(0, at), ...list, ...n.choices.slice(at)] };
      }
    };
    addDoors(WORK_HOSTS[npc] ?? ['greet'], doors);
    addDoors(TEST_HOSTS[npc] ?? WORK_HOSTS[npc] ?? ['greet'], testDoors);
    out[npc] = { ...d, entries, nodes };
  }
  return out;
}

/** Where each teacher's "Could you teach me a dish?" door goes (Hesper's menu is full). */
const COOK_HOSTS: Readonly<Record<string, readonly string[]>> = {
  'npc.cook': ['lesson'],
  'npc.shopkeeper': ['greet', 'again'],
};

/**
 * Cooking in full (M6-04): each person who teaches dishes gets a page of them (four to a page),
 * each offered until it is known, and Aldo mills wheat to flour for a fee.
 */
function withCooking(base: Readonly<Record<string, Dialogue>>): Record<string, Dialogue> {
  const out: Record<string, Dialogue> = { ...base };
  const teachers = [...new Set(DISHES.filter((d) => d.learn === 'teach').map((d) => d.from!))];
  for (const npc of teachers) {
    const d = out[npc];
    if (!d) continue;
    const nodes: Record<string, DialogueNode> = { ...d.nodes };
    const dishes = DISHES.filter((x) => x.learn === 'teach' && x.from === npc);
    const pages = Math.ceil(dishes.length / 4);
    for (let p = 0; p < pages; p++) {
      const id = p === 0 ? 'cook_teach' : `cook_teach${p + 1}`;
      nodes[id] = {
        id,
        text: 'dlg.cook.teach',
        choices: [
          ...dishes.slice(p * 4, p * 4 + 4).map((x): Choice => ({
            text: `dlg.cook.t_${x.key}`,
            next: 'cook_taught',
            if: [{ recipe: `recipe.${x.key}`, not: true }],
            do: [{ learnRecipe: `recipe.${x.key}` }],
          })),
          ...(p + 1 < pages ? [{ text: 'dlg.c_more', next: `cook_teach${p + 2}` }] : []),
          { text: 'dlg.c_bye', next: null },
        ],
      };
    }
    nodes['cook_taught'] = { id: 'cook_taught', text: 'dlg.cook.taught', next: null };
    const door: Choice = { text: 'dlg.cook.c_teach', next: 'cook_teach' };
    for (const h of COOK_HOSTS[npc] ?? ['greet']) {
      const n = nodes[h];
      if (!n?.choices) continue;
      const at = n.choices.length - 1;
      nodes[h] = { ...n, choices: [...n.choices.slice(0, at), door, ...n.choices.slice(at)] };
    }
    out[npc] = { ...d, nodes };
  }
  // Aldo's mill: two wheat and a few coin for a sack of flour.
  const aldo = out['npc.miller'];
  if (aldo) {
    const greet = aldo.nodes['greet']!;
    const millChoice: Choice = {
      text: 'dlg.miller.c_mill',
      next: 'milled',
      if: [{ item: 'item.wheat', atLeast: COOKING.mill.wheat }, { coin: COOKING.mill.fee }],
      do: [{ mill: true }],
    };
    out['npc.miller'] = {
      ...aldo,
      nodes: {
        ...aldo.nodes,
        greet: { ...greet, choices: [millChoice, ...(greet.choices ?? [])] },
        milled: { id: 'milled', text: 'dlg.miller.milled', next: null },
      },
    };
  }
  return out;
}

/**
 * Friendship (POW-M6-09): each person's heart events at 2 and 4 hearts, the lines that name what
 * the player did, and (for a person who can be a partner) the partner scene, the offer, the chat
 * while they share the home, and the kind way to end it. They are entries in front of the usual
 * ones, each shown once (a flag), and each ends by going on to the node the talk would have
 * started at. A partner's chat comes every talk, one line a season.
 */
function withFriendship(base: Readonly<Record<string, Dialogue>>): Record<string, Dialogue> {
  const out: Record<string, Dialogue> = { ...base };
  const AT = '@start';
  for (const f of FRIEND_LIST) {
    const d = out[f.npc];
    if (!d) continue;
    const n = f.npc;
    const nodes: Record<string, DialogueNode> = { ...d.nodes };
    const entries: { if?: readonly Cond[]; node: string; friend?: true }[] = [];
    const key = (what: string): string => friendKey(n, what);
    /** A scene: lines one after the other, the first marking it seen. */
    const scene = (id: string, lines: readonly string[], flag: string): void => {
      lines.forEach((_, i) => {
        nodes[`${id}_${i}`] = {
          id: `${id}_${i}`,
          text: key(`${id}_${i}`),
          next: i + 1 < lines.length ? `${id}_${i + 1}` : AT,
          ...(i === 0 ? { do: [{ setFlag: flag }] } : {}),
        };
      });
    };
    const seen = (flag: string): Cond => ({ flag, not: true });
    const hearts = (atLeast: number): Cond => ({ hearts: { npc: n, atLeast } });
    const ev2 = friendFlag(n, 'ev2');
    const ev4 = friendFlag(n, 'ev4');
    scene('ev2', f.events[2], ev2);
    scene('ev4', f.events[4], ev4);
    entries.push({ if: [hearts(2), seen(ev2)], node: 'ev2_0', friend: true });
    entries.push({ if: [hearts(4), { flag: ev2 }, seen(ev4)], node: 'ev4_0', friend: true });
    f.deeds.forEach((dl, i) => {
      const flag = friendFlag(n, `deed${i}`);
      nodes[`deed_${i}`] = {
        id: `deed_${i}`,
        text: key(`deed_${i}`),
        do: [{ setFlag: flag }],
        next: AT,
      };
      entries.push({ if: [hearts(1), ...dl.if, seen(flag)], node: `deed_${i}`, friend: true });
    });
    const p = f.partner;
    if (p) {
      const pscene = friendFlag(n, 'pscene');
      scene('pscene', p.scene, pscene);
      entries.push({
        if: [hearts(FRIENDSHIP.partnerHearts), { flag: ev4 }, seen(pscene)],
        node: 'pscene_0',
        friend: true,
      });
      nodes['p_yes'] = { id: 'p_yes', text: key('p_yes'), next: AT };
      nodes['p_wait'] = { id: 'p_wait', text: key('p_wait'), next: AT };
      nodes['p_offer'] = {
        id: 'p_offer',
        text: key('p_offer'),
        choices: [
          {
            text: 'fr.c_yes',
            next: 'p_yes',
            if: [{ house: true }, { item: FRIENDSHIP.hearthToken, atLeast: 1 }],
            do: [{ partner: { npc: n, op: 'ask' } }],
          },
          { text: 'fr.c_yes', next: 'p_wait', if: [{ house: false }] },
          { text: 'fr.c_not_yet', next: AT },
        ],
      };
      entries.push({
        if: [
          hearts(FRIENDSHIP.partnerHearts),
          { flag: pscene },
          { partner: '*', not: true },
          { item: FRIENDSHIP.hearthToken, atLeast: 1 },
        ],
        node: 'p_offer',
        friend: true,
      });
      nodes['p_end_ask'] = {
        id: 'p_end_ask',
        text: 'fr.end_sure',
        choices: [
          { text: 'fr.c_end_yes', next: 'p_ended', do: [{ partner: { npc: n, op: 'end' } }] },
          { text: 'fr.c_end_no', next: AT },
        ],
      };
      nodes['p_ended'] = { id: 'p_ended', text: key('p_ended'), next: AT };
      for (const s of SEASON_KEYS) {
        nodes[`p_chat_${s}`] = {
          id: `p_chat_${s}`,
          text: key(`p_chat_${s}`),
          choices: [
            { text: 'fr.c_go_on', next: AT },
            { text: key('p_end_ask'), next: 'p_end_ask' },
          ],
        };
        entries.push({
          if: [{ partner: n }, { season: [s] }],
          node: `p_chat_${s}`,
          friend: true,
        });
      }
    }
    out[n] = { ...d, entries: [...entries, ...d.entries], nodes };
  }
  return out;
}

export const DIALOGUES: Readonly<Record<string, Dialogue>> = withFriendship(
  withAuthored(withCooking(BASE_DIALOGUES)),
);

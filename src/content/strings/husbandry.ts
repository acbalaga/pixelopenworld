import { HUSBANDRY } from '../balance/husbandry';
import { ANIMALS } from '../husbandry/animals';

/**
 * Husbandry words (POW-M6-03): the new goods and feed, the animals, Edda's pen lease, the sellers'
 * animal lists and the pen sheet. Plain, no lore, no em dashes.
 */

export const HUSBANDRY_ITEM_STRINGS: Readonly<Record<string, string>> = {
  'item.egg_large.name': 'Large Egg',
  'item.egg_large.desc': 'A double yolker from a hen that trusts you.',
  'item.duck_feather.name': 'Duck Feather',
  'item.duck_feather.desc': 'Soft and grey, shed by a contented duck.',
  'item.rabbit_wool.name': 'Rabbit Wool',
  'item.rabbit_wool.desc': 'A puff of angora, combed from a rabbit. Two spin to thread at a loom.',
  'item.goat_milk_large.name': 'Large Goat Milk',
  'item.goat_milk_large.desc': 'A full pail from a goat that likes you.',
  'item.milk_large.name': 'Large Milk',
  'item.milk_large.desc': 'A full pail, still warm.',
  'item.silk_floss.name': 'Silk Floss',
  'item.silk_floss.desc': 'Raw silk from the moths. Three spin to silk cloth at a loom.',
  'item.hay.name': 'Hay',
  'item.hay.desc':
    'Sheep, goats and cows eat it. Cut it by the pens with a sickle, or buy it from Aldo or Tamsin.',
  'item.mulberry_leaf.name': 'Mulberry Leaf',
  'item.mulberry_leaf.desc': 'The only thing silk moths will eat.',
  'item.manure.name': 'Manure',
  'item.manure.desc': 'From a clean pen. Feeds tired soil, or a growing crop, like compost.',
};

/** Each kind, one and many, and how it reads in a list. */
export const ANIMAL_NAMES: Readonly<Record<string, { one: string; many: string }>> = {
  'animal.hen': { one: 'hen', many: 'hens' },
  'animal.duck': { one: 'duck', many: 'ducks' },
  'animal.rabbit': { one: 'rabbit', many: 'rabbits' },
  'animal.sheep': { one: 'sheep', many: 'sheep' },
  'animal.goat': { one: 'goat', many: 'goats' },
  'animal.cow': { one: 'cow', many: 'cows' },
  'animal.pig': { one: 'pig', many: 'pigs' },
  'animal.silkmoth': { one: 'silk moth frame', many: 'silk moth frames' },
};

const NUM = ['', 'One', 'Two', 'Three', 'Four'];
const cap = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);

function dialogueStrings(): Record<string, string> {
  const H = HUSBANDRY;
  const out: Record<string, string> = {};
  for (let n = 1; n <= H.pens; n++) {
    out[`dlg.reeve.c_pens_${n}`] =
      n === 1 ? 'One pen.' : n === H.pens ? 'Both pens.' : `${NUM[n]} pens.`;
    for (let w = 1; w <= H.lease.maxWeeks; w++)
      out[`dlg.reeve.c_penlease_${n}_${w}`] =
        `${NUM[w]} week${w === 1 ? '' : 's'}, ${n * w * H.lease.weekly} coin.`;
  }
  for (const a of ANIMALS) {
    const n = ANIMAL_NAMES[a.id]?.one ?? a.id;
    out[`dlg.animals.c_${a.id.replace(/^animal\./, '')}`] =
      `${cap(/^[aeiou]/.test(n) ? `an ${n}` : `a ${n}`)}, ${a.price} coin.`;
  }
  return out;
}

export const HUSBANDRY_DIALOGUE_STRINGS: Readonly<Record<string, string>> = {
  ...dialogueStrings(),
  'dlg.reeve.c_pens': 'About the pens by the field.',
  'dlg.reeve.pens': `Two pens south of the field, ${HUSBANDRY.lease.weekly} coin a pen for a week, paid ahead. One kind of animal to a pen, four at most. Let it lapse and the animals wait, nothing is taken. How many?`,
  'dlg.reeve.pensLeased':
    'Done. Tamsin, Aldo, Nessa and Mara all sell stock. Keep the troughs full and they will keep you.',
  'dlg.animals.c_ask': 'Do you sell animals?',
  'dlg.miller.c_trade': 'What do you sell?',
  'dlg.animals.list':
    "I can spare one. It goes to your pen by the reeve's field, if you have room.",
};

/** The pen sheet and the pens' messages. `{x}` marks are filled in by the sheet. */
export const PEN_STRINGS = {
  title: 'Pen {n}',
  unleased: 'Not leased. Edda, the reeve, leases these pens by the week.',
  leasedFor: 'Leased for {d} more days.',
  leasedHours: 'Leased for less than a day more.',
  lapsed:
    'The lease has run out. The animals wait and nothing changes until it is paid. Nothing is taken.',
  empty: 'Empty. Tamsin, Aldo, Nessa and Mara sell animals.',
  holds: '{n} of {max} {kind}.',
  feed: 'Feed trough: {n} of {max} days.',
  water: 'Water trough: {n} of {max} days.',
  ready: 'Waiting to be collected: {list}.',
  readyNone: 'Nothing to collect yet.',
  can: 'Can: {n} waterings.',
  animalsHead: 'Animals',
  hearts: '{n} of 5 hearts',
  mood: ['Unhappy', 'Restless', 'Content', 'Happy', 'Delighted'] as readonly string[],
  petted: 'Petted today.',
  brushed: 'Brushed today.',
  collect: 'Collect',
  feedBtn: 'Fill trough',
  waterBtn: 'Fill water',
  clean: 'Clean',
  pet: 'Pet',
  brush: 'Brush',
  rename: 'Name',
  renameLabel: 'A new name',
  card: '{name} the {kind}. {hearts}. {mood}.',
  bought: '{name} the {kind} is in pen {n}.',
  collected: 'Collected {n} from the pen.',
  refused: {
    lease: 'The pen lease has run out. Edda leases it again.',
    nopen: 'No pen has room. Edda leases pens by the field.',
    full: 'That pen is full: four to a pen.',
    kinds: `You can keep ${HUSBANDRY.kinds} kinds of animal for now.`,
    coin: 'Not enough coin.',
    can: 'You need a watering can.',
    empty: 'The can is empty. Fill it at the well or the river.',
    troughFull: 'The trough is full.',
    nofeed: 'Nothing in the bag this pen eats.',
    clean: 'The pen is clean already today.',
    pet: 'Already petted today.',
    brush: 'Already brushed today.',
    nothing: 'Nothing to collect yet.',
  } as Readonly<Record<string, string>>,
} as const;

/** The mood word for a mood 0 to 100. */
export function moodWord(mood: number): string {
  const i = Math.min(PEN_STRINGS.mood.length - 1, Math.floor(mood / 20));
  return PEN_STRINGS.mood[i] ?? '';
}

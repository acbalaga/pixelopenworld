import { CROP_LIST } from '../farming/crops';

/**
 * The eight animals of Dawnmeadow (POW-M6-03, design/13 section 3), as data. Who sells each, what
 * it eats, the good it gives and how often, and what a bond of 3 hearts or more adds.
 */

/** Feed by kind. Each item fed fills one animal-day of the trough. */
export type FeedGroup = 'grain' | 'seeds' | 'greens' | 'hay' | 'roots' | 'mulberry';

/**
 * What a bond of `bonusHearts` or more adds on a day a good is made:
 * - `extra`: a second item at `chancePct` (a large egg, a feather, a second tuft);
 * - `quality`: the good comes at this quality (fine wool, fine floss);
 * - `rate`: the good comes every `everyDays` days instead (the pig's truffles).
 */
export type BondBonus =
  | { kind: 'extra'; item: string; chancePct: number }
  | { kind: 'quality'; q: 1 }
  | { kind: 'rate'; everyDays: number };

export interface AnimalDef {
  /** `animal.<name>`. */
  id: string;
  /** The person who sells it (design/13 section 3), and the price of one, in coin. */
  seller: string;
  price: number;
  feed: readonly FeedGroup[];
  /** The daily good and how many in-game days one takes at full mood. */
  good: string;
  everyDays: number;
  /**
   * How many come at once, of the good and of its extra (a clutch, a churn, a fleece). Set so one
   * full pen nets 50 to 120 coin an hour whatever is kept (owner, 2026-12-23).
   */
  batch: number;
  bonus: BondBonus;
}

export const ANIMALS: readonly AnimalDef[] = [
  {
    id: 'animal.hen',
    seller: 'npc.farmer',
    price: 40,
    feed: ['grain', 'seeds'],
    good: 'item.egg',
    everyDays: 1,
    batch: 5,
    bonus: { kind: 'extra', item: 'item.egg_large', chancePct: 25 },
  },
  {
    id: 'animal.duck',
    seller: 'npc.fisher',
    price: 50,
    feed: ['grain', 'greens'],
    good: 'item.duck_egg',
    everyDays: 1,
    batch: 3,
    bonus: { kind: 'extra', item: 'item.duck_feather', chancePct: 25 },
  },
  {
    id: 'animal.rabbit',
    seller: 'npc.farmer',
    price: 60,
    feed: ['greens'],
    good: 'item.rabbit_wool',
    everyDays: 2,
    batch: 6,
    bonus: { kind: 'quality', q: 1 },
  },
  {
    id: 'animal.sheep',
    seller: 'npc.farmer',
    price: 120,
    feed: ['hay'],
    good: 'item.wool_tuft',
    everyDays: 2,
    batch: 10,
    bonus: { kind: 'extra', item: 'item.wool_tuft', chancePct: 100 },
  },
  {
    id: 'animal.goat',
    seller: 'npc.miller',
    price: 140,
    feed: ['hay', 'greens'],
    good: 'item.goat_milk',
    everyDays: 1,
    batch: 3,
    bonus: { kind: 'extra', item: 'item.goat_milk_large', chancePct: 25 },
  },
  {
    id: 'animal.cow',
    seller: 'npc.miller',
    price: 220,
    feed: ['hay'],
    good: 'item.milk',
    everyDays: 1,
    batch: 5,
    bonus: { kind: 'extra', item: 'item.milk_large', chancePct: 25 },
  },
  {
    id: 'animal.pig',
    seller: 'npc.miller',
    price: 160,
    feed: ['roots', 'grain'],
    good: 'item.truffle',
    everyDays: 3,
    batch: 2,
    bonus: { kind: 'rate', everyDays: 2 },
  },
  {
    id: 'animal.silkmoth',
    seller: 'npc.outfitter',
    price: 90,
    feed: ['mulberry'],
    good: 'item.silk_floss',
    everyDays: 2,
    batch: 5,
    bonus: { kind: 'quality', q: 1 },
  },
];

export const ANIMAL_BY_ID: Readonly<Record<string, AnimalDef>> = Object.fromEntries(
  ANIMALS.map((a) => [a.id, a]),
);

const results = (family: string): string[] =>
  CROP_LIST.filter((c) => c.family === family).map((c) => c.result);

/** The items each feed group takes. Crops by family, every seed, hay, mulberry leaf. */
export const FEED_ITEMS: Readonly<Record<FeedGroup, readonly string[]>> = {
  grain: results('grain'),
  seeds: CROP_LIST.map((c) => c.seed),
  greens: results('leaf'),
  roots: results('root'),
  hay: ['item.hay'],
  mulberry: ['item.mulberry_leaf'],
};

/** Whether an animal of this kind eats this item. */
export function eats(kind: string, item: string): boolean {
  const a = ANIMAL_BY_ID[kind];
  return !!a && a.feed.some((g) => FEED_ITEMS[g].includes(item));
}

/** Every item an animal can give: goods and bonus items. */
export const ANIMAL_ITEMS: readonly string[] = [
  ...new Set(ANIMALS.flatMap((a) => [a.good, ...(a.bonus.kind === 'extra' ? [a.bonus.item] : [])])),
];

/** Default names, picked by a hash of the pen and the slot when an animal is bought. */
export const ANIMAL_NAMES: readonly string[] = [
  'Clover',
  'Bramble',
  'Pip',
  'Hazel',
  'Moss',
  'Dot',
  'Barley',
  'Fern',
  'Button',
  'Sorrel',
  'Tansy',
  'Burdock',
  'Nettle',
  'Plum',
  'Rowan',
  'Wick',
];

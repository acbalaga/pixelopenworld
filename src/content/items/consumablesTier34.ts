import { ITEMS_BALANCE as B } from '../balance/items';
import { item, T } from './define';
import type { ItemDef, RecipeDef } from './types';

/**
 * Tier 3 and 4 potions (design/14 section 4, POW-M8-09 part A). They use the rules potions have
 * today: restore a pool, give a timed Fed buff, clear a status and apply one. The elixirs, bombs,
 * gadgets, bait and the seasickness tonic of section 4 need rules the game does not have yet:
 * they are a Design Query in the PR, not items here.
 */
const potion = (id: string, value: number, tier: 3 | 4, food: ItemDef['food']): ItemDef =>
  item(id, 'consumable', {
    value,
    tier,
    quality: true,
    stack: B.potionStack,
    ...(food ? { food } : {}),
  });

export const TIER34_POTIONS: readonly ItemDef[] = [
  potion('item.potion_health_l', 90, 3, { hp: 120, sta: 0, foc: 0 }),
  potion('item.potion_stamina_l', 100, 3, { hp: 0, sta: 1000, foc: 0 }),
  potion('item.potion_focus_l', 100, 3, { hp: 0, sta: 0, foc: 1000 }),
  potion('item.potion_ward_l', 80, 3, {
    hp: 20,
    sta: 0,
    foc: 0,
    fed: { ticks: 3 * T, hpMax: 50, staMax: 0, focMax: 0 },
  }),
  potion('item.potion_clarity_l', 80, 3, {
    hp: 0,
    sta: 0,
    foc: 400,
    fed: { ticks: 3 * T, hpMax: 0, staMax: 0, focMax: 300 },
  }),
  potion('item.potion_health_xl', 170, 4, { hp: 180, sta: 0, foc: 0 }),
  potion('item.potion_stamina_xl', 180, 4, {
    hp: 0,
    sta: 1000,
    foc: 0,
    fed: { ticks: 2 * T, hpMax: 0, staMax: 200, focMax: 0 },
  }),
  potion('item.potion_focus_xl', 180, 4, {
    hp: 0,
    sta: 0,
    foc: 1000,
    fed: { ticks: 2 * T, hpMax: 0, staMax: 0, focMax: 200 },
  }),
  potion('item.potion_ward_xl', 150, 4, {
    hp: 30,
    sta: 0,
    foc: 0,
    fed: { ticks: 3 * T, hpMax: 80, staMax: 0, focMax: 0 },
  }),
  potion('item.potion_vigor_xl', 200, 4, {
    hp: 80,
    sta: 500,
    foc: 300,
    fed: { ticks: 4 * T, hpMax: 30, staMax: 150, focMax: 100 },
  }),
  {
    ...potion('item.burn_salve', 90, 4, { hp: 40, sta: 0, foc: 0 }),
    status: { clear: ['burning'], apply: { status: 'warded', ticks: 600 } },
  },
];

const ALCH = 'fixture.alchemy_table';
const make = (result: string, tier: 3 | 4, ing: readonly (readonly [string, number?])[]) =>
  ({
    id: `recipe.${result.replace(/^item\./, '')}`,
    craft: 'alchemy',
    tier,
    station: ALCH,
    ingredients: ing.map(([i, n]) => ({ item: i, qty: n ?? 1 })),
    result,
    qty: 1,
    learn: 'experiment',
  }) satisfies RecipeDef;

const DEW = ['item.dew_vial'] as const;

/** At the alchemy table, found by experiment. */
export const TIER34_POTION_RECIPES: readonly RecipeDef[] = [
  make('item.potion_health_l', 3, [['item.garlic'], ['item.essence_tide_deep'], DEW]),
  make('item.potion_stamina_l', 3, [['item.hops'], ['item.sea_glass'], DEW]),
  make('item.potion_focus_l', 3, [['item.woad_leaf'], ['item.sea_glass'], DEW]),
  make('item.potion_ward_l', 3, [['item.essence_stone_deep'], ['item.salt'], DEW]),
  make('item.potion_clarity_l', 3, [['item.essence_gale_deep'], ['item.woad_leaf'], DEW]),
  make('item.potion_health_xl', 4, [['item.saffron'], ['item.essence_tide_true'], DEW]),
  make('item.potion_stamina_xl', 4, [['item.honeygrape'], ['item.ember_coal'], DEW]),
  make('item.potion_focus_xl', 4, [['item.artichoke'], ['item.fire_opal'], DEW]),
  make('item.potion_ward_xl', 4, [['item.essence_stone_true'], ['item.garnet'], DEW]),
  make('item.potion_vigor_xl', 4, [['item.saffron'], ['item.melon'], ['item.essence_gale_true']]),
  make('item.burn_salve', 4, [['item.essence_tide_deep'], ['item.pine_resin'], ['item.clay']]),
];

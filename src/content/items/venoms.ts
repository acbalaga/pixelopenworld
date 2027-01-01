import { STATUS_BALANCE as B } from '../balance/status';
import { item } from './define';
import type { ItemDef, RecipeDef } from './types';

/**
 * Poisons for a weapon (POW-M12-20): used from the Bag, one goes on the blade, the arrows or the fists,
 * and every blow they land for a while poisons. How hard the poison bites follows the weapon, so one
 * brewed late is stronger only by its `pct`.
 */
const venom = (id: string, tier: number, value: number, pct: number): ItemDef =>
  item(id, 'misc', {
    value,
    tier,
    stack: 12,
    bag: 'tools',
    gadget: 'coat',
    coat: { ticks: B.envenomedTicks, pct },
  });

export const VENOM_ITEMS: readonly ItemDef[] = [
  venom('item.venom_nightshade', 2, 26, 100),
  venom('item.venom_hexcap', 5, 70, 130),
  venom('item.venom_night_bloom', 7, 150, 160),
];

const brew = (
  result: string,
  tier: number,
  ing: readonly (readonly [item: string, qty: number])[],
): RecipeDef => ({
  id: `recipe.${result.replace(/^item\./, '')}`,
  craft: 'alchemy',
  tier,
  station: 'fixture.alchemy_table',
  ingredients: ing.map(([i, qty]) => ({ item: i, qty })),
  result,
  qty: 2,
  learn: 'experiment',
});

export const VENOM_RECIPES: readonly RecipeDef[] = [
  brew('item.venom_nightshade', 2, [
    ['item.nightshade', 3],
    ['item.dew_vial', 1],
  ]),
  brew('item.venom_hexcap', 5, [
    ['item.hexcap', 3],
    ['item.dew_vial', 1],
  ]),
  brew('item.venom_night_bloom', 7, [
    ['item.night_bloom', 3],
    ['item.dew_vial', 1],
  ]),
];

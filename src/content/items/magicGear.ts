import { ANVIL, BENCH, make, weapon } from './gearKit';
import { MAGIC_BASE } from './magicBase';
import type { ItemDef, RecipeDef } from './types';

/**
 * Wands, staves and spell rods (POW-M9-18), one of each at every tier: wands and staves of the
 * tier's wood at the workbench, rods of its metal at the anvil, each set with a stone of the tier.
 */
export const MAGIC_WEAPONS: readonly ItemDef[] = [
  ...MAGIC_BASE,
  weapon('item.wand_black_pine', 3, 'item.wand_ash'),
  weapon('item.staff_black_pine', 3, 'item.staff_ash'),
  weapon('item.spell_rod_cobalt', 3, 'item.spell_rod_iron'),
  weapon('item.wand_larch', 4, 'item.wand_ash'),
  weapon('item.staff_larch', 4, 'item.staff_ash'),
  weapon('item.spell_rod_deepiron', 4, 'item.spell_rod_iron'),
  weapon('item.wand_bog_oak', 5, 'item.wand_ash'),
  weapon('item.staff_bog_oak', 5, 'item.staff_ash'),
  weapon('item.spell_rod_bog_iron', 5, 'item.spell_rod_iron'),
  weapon('item.wand_cloud_pine', 6, 'item.wand_ash'),
  weapon('item.staff_cloud_pine', 6, 'item.staff_ash'),
  weapon('item.spell_rod_froststeel', 6, 'item.spell_rod_iron'),
  weapon('item.wand_ironpalm', 7, 'item.wand_ash'),
  weapon('item.staff_ironpalm', 7, 'item.staff_ash'),
  weapon('item.spell_rod_star_iron', 7, 'item.spell_rod_iron'),
  weapon('item.wand_crownwood', 8, 'item.wand_ash'),
  weapon('item.staff_crownwood', 8, 'item.staff_ash'),
  weapon('item.spell_rod_skysteel', 8, 'item.spell_rod_iron'),
];

type Low = readonly (readonly [string, number?])[];
/** A tier 1 or 2 recipe: `make` is typed for the tiers of the curve. */
const low = (
  craft: 'woodworking' | 'smithing',
  tier: 1 | 2,
  result: string,
  ing: Low,
  learn: RecipeDef['learn'],
): RecipeDef => ({
  id: `recipe.${result.replace(/^item\./, '')}`,
  craft,
  tier,
  station: craft === 'smithing' ? ANVIL : BENCH,
  ingredients: ing.map(([i, n]) => ({ item: i, qty: n ?? 1 })),
  result,
  qty: 1,
  learn,
});

/** The first three are known from the start. The rest are found by experiment, as other gear is. */
export const MAGIC_WEAPON_RECIPES: readonly RecipeDef[] = [
  low('woodworking', 1, 'item.wand_oak', [['item.oak_plank'], ['item.spark_dust']], 'start'),
  low('woodworking', 1, 'item.staff_oak', [['item.oak_plank', 3], ['item.spark_dust']], 'start'),
  low(
    'smithing',
    1,
    'item.spell_rod_copper',
    [['item.copper_ingot', 2], ['item.spark_dust']],
    'start',
  ),
  low('woodworking', 2, 'item.wand_ash', [['item.ash_plank'], ['item.quartz']], 'experiment'),
  low(
    'woodworking',
    2,
    'item.staff_ash',
    [['item.ash_plank', 2], ['item.essence_ember']],
    'experiment',
  ),
  low(
    'smithing',
    2,
    'item.spell_rod_iron',
    [['item.iron_ingot', 2], ['item.quartz']],
    'experiment',
  ),
  make('woodworking', BENCH, 3, 'item.wand_black_pine', [
    ['item.black_pine_plank'],
    ['item.pearl'],
  ]),
  make('woodworking', BENCH, 3, 'item.staff_black_pine', [
    ['item.black_pine_plank', 2],
    ['item.essence_tide_deep'],
  ]),
  make('smithing', ANVIL, 3, 'item.spell_rod_cobalt', [
    ['item.cobalt_ingot', 2],
    ['item.sea_glass'],
  ]),
  make('woodworking', BENCH, 4, 'item.wand_larch', [['item.larch_plank'], ['item.garnet']]),
  make('woodworking', BENCH, 4, 'item.staff_larch', [['item.larch_plank', 2], ['item.fire_opal']]),
  make('smithing', ANVIL, 4, 'item.spell_rod_deepiron', [
    ['item.deepiron_ingot', 2],
    ['item.garnet'],
  ]),
  make('woodworking', BENCH, 5, 'item.wand_bog_oak', [['item.bog_oak_plank'], ['item.amber']]),
  make('woodworking', BENCH, 5, 'item.staff_bog_oak', [['item.bog_oak_plank', 2], ['item.jet']]),
  make('smithing', ANVIL, 5, 'item.spell_rod_bog_iron', [
    ['item.bog_iron_ingot', 2],
    ['item.amber'],
  ]),
  make('woodworking', BENCH, 6, 'item.wand_cloud_pine', [
    ['item.cloud_pine_plank'],
    ['item.blue_topaz'],
  ]),
  make('woodworking', BENCH, 6, 'item.staff_cloud_pine', [
    ['item.cloud_pine_plank', 2],
    ['item.moonstone'],
  ]),
  make('smithing', ANVIL, 6, 'item.spell_rod_froststeel', [
    ['item.froststeel_ingot', 2],
    ['item.blue_topaz'],
  ]),
  make('woodworking', BENCH, 7, 'item.wand_ironpalm', [['item.ironpalm_plank'], ['item.sunstone']]),
  make('woodworking', BENCH, 7, 'item.staff_ironpalm', [
    ['item.ironpalm_plank', 2],
    ['item.lapis'],
  ]),
  make('smithing', ANVIL, 7, 'item.spell_rod_star_iron', [
    ['item.star_iron_ingot', 2],
    ['item.lapis'],
  ]),
  make('woodworking', BENCH, 8, 'item.wand_crownwood', [
    ['item.crownwood_plank'],
    ['item.diamond'],
  ]),
  make('woodworking', BENCH, 8, 'item.staff_crownwood', [
    ['item.crownwood_plank', 2],
    ['item.star_sapphire'],
  ]),
  make('smithing', ANVIL, 8, 'item.spell_rod_skysteel', [
    ['item.skysteel_ingot', 2],
    ['item.diamond'],
  ]),
];

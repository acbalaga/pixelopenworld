import { RUNES } from '../balance/runes';
import { FISH, type Water } from '../fishing/fish';
import { PIECES } from '../furniture/pieces';
import { DISH_RECIPES } from './dishes';
import { TIER34_GEAR_RECIPES } from './gearTier34';
import { TIER34_POTION_RECIPES } from './consumablesTier34';
import { TIER56_CONSUMABLE_RECIPES } from './consumablesTier56';
import { TIER56_GEAR_RECIPES } from './gearTier56';
import { TIER78_CONSUMABLE_RECIPES } from './consumablesTier78';
import { TIER78_GEAR_RECIPES } from './gearTier78';
import { MAGIC_WEAPON_RECIPES } from './magicGear';
import { ACCESSORY_RECIPES } from './accessories';
import { OFF_HAND_RECIPES } from './offHand';
import { VENOM_RECIPES } from './venoms';
import type { NodeDef, RecipeDef } from './types';

type Ing = readonly [item: string, qty?: number];

const POT = 'camp_pot';
const ANVIL = 'fixture.anvil';
const BENCH = 'fixture.workbench';
const LOOM = 'fixture.loom';
const ALCH = 'fixture.alchemy_table';
const RUNE = 'fixture.rune_stone';
const TINK = 'fixture.tinker_bench';
const HEARTH = 'fixture.great_hearth';
const CROWN = 'fixture.crown_forge';

/** Builds a recipe. The id is `recipe.<result without item.>`. */
function make(
  craft: RecipeDef['craft'],
  station: string,
  tier: number,
  result: string,
  ing: readonly Ing[],
  learn: RecipeDef['learn'] = 'experiment',
  qty = 1,
): RecipeDef {
  return {
    id: `recipe.${result.replace(/^item\./, '')}`,
    craft,
    tier,
    station,
    ingredients: ing.map(([item, n]) => ({ item, qty: n ?? 1 })),
    result,
    qty,
    learn,
  };
}

/** An enchant: these materials, plus a chosen piece, put `affix` on it. The recipe makes no item. */
function enchant(
  affix: string,
  tier: number,
  ing: readonly Ing[],
  learn: RecipeDef['learn'] = 'experiment',
): RecipeDef {
  return {
    id: `recipe.enchant_${affix.replace(/^affix\./, '')}`,
    craft: 'enchanting',
    tier,
    station: RUNE,
    ingredients: ing.map(([item, n]) => ({ item, qty: n ?? 1 })),
    result: '',
    qty: 0,
    learn,
    enchant: affix,
  };
}

/** What a tier's runes are drawn with: metal, leather, wood, cloth, and its two stones (POW-M9-23). */
const RUNE_STOCK: Readonly<
  Record<number, readonly [string, string, string, string, string, string]>
> = {
  3: ['cobalt_ingot', 'sharkskin_leather', 'black_pine_plank', 'sail_canvas', 'sea_glass', 'pearl'],
  4: ['deepiron_ingot', 'heavy_leather', 'larch_plank', 'heat_cloth', 'garnet', 'fire_opal'],
  5: ['bog_iron_ingot', 'eelskin_leather', 'bog_oak_plank', 'waxed_cloth', 'amber', 'jet'],
  6: [
    'froststeel_ingot',
    'rime_leather',
    'cloud_pine_plank',
    'snowfelt',
    'blue_topaz',
    'moonstone',
  ],
  7: ['star_iron_ingot', 'viper_leather', 'ironpalm_plank', 'sunweave', 'sunstone', 'lapis'],
  8: ['skysteel_ingot', 'storm_leather', 'crownwood_plank', 'skycloth', 'diamond', 'star_sapphire'],
};
/** Which two of them each line takes, beside the dust. */
const RUNE_TAKES = {
  power: [0, 4],
  defense: [1, 4],
  stamina: [2, 4],
  focus: [3, 5],
  crit: [0, 5],
} as const;
const RUNE_RECIPES: readonly RecipeDef[] = (
  Object.keys(RUNE_TAKES) as (keyof typeof RUNE_TAKES)[]
).flatMap((line) =>
  Object.keys(RUNES[line]).map((t) => {
    const tier = Number(t);
    const dust = tier >= RUNES.brightFrom ? 'item.bright_dust' : 'item.rune_dust';
    return enchant(`affix.${line}_${tier}`, tier, [
      [dust, RUNES.dust],
      ...RUNE_TAKES[line].map((i): Ing => [`item.${RUNE_STOCK[tier]![i]}`]),
    ]);
  }),
);

const LIST: readonly RecipeDef[] = [
  // Smithing, 16, at the anvil.
  make('smithing', ANVIL, 1, 'item.copper_ingot', [['item.copper_ore', 2], ['item.coal']], 'start'),
  make('smithing', ANVIL, 2, 'item.iron_ingot', [['item.iron_ore', 2], ['item.coal']], 'start'),
  make(
    'smithing',
    ANVIL,
    1,
    'item.pick_copper',
    [['item.copper_ingot', 2], ['item.oak_plank']],
    'start',
  ),
  make(
    'smithing',
    ANVIL,
    1,
    'item.axe_copper',
    [['item.copper_ingot', 2], ['item.oak_log']],
    'start',
  ),
  make('smithing', ANVIL, 2, 'item.pick_iron', [['item.iron_ingot', 2], ['item.ash_plank']]),
  make('smithing', ANVIL, 2, 'item.axe_iron', [['item.iron_ingot', 2], ['item.ash_log']]),
  make('smithing', ANVIL, 1, 'item.hammer_copper', [['item.copper_ingot', 3], ['item.oak_plank']]),
  make('smithing', ANVIL, 1, 'item.sword_bronze', [
    ['item.copper_ingot', 2],
    ['item.oak_plank'],
    ['item.leather_strip'],
  ]),
  make(
    'smithing',
    ANVIL,
    2,
    'item.sword_iron',
    [['item.iron_ingot', 2], ['item.oak_plank']],
    'buy',
  ),
  make('smithing', ANVIL, 2, 'item.sword_steel', [['item.iron_ingot', 3], ['item.ash_plank']]),
  make('smithing', ANVIL, 1, 'item.spear_hunter', [
    ['item.copper_ingot'],
    ['item.ash_plank'],
    ['item.leather_strip'],
  ]),
  make('smithing', ANVIL, 2, 'item.spear_iron', [
    ['item.iron_ingot'],
    ['item.ash_plank'],
    ['item.leather_strip'],
  ]),
  make('smithing', ANVIL, 1, 'item.hauberk_mail', [['item.copper_ingot', 3]]),
  make('smithing', ANVIL, 1, 'item.coif_mail', [['item.copper_ingot', 2]]),
  make('smithing', ANVIL, 2, 'item.helm_iron', [['item.iron_ingot', 2], ['item.leather_strip']]),
  make('smithing', ANVIL, 2, 'item.shield_iron', [['item.iron_ingot', 3], ['item.leather_strip']]),
  // The boatwright's stores (POW-M8-05 part B).
  make('woodworking', BENCH, 2, 'item.pitch', [['item.oak_log', 2], ['item.coal']], 'start', 2),
  make('woodworking', BENCH, 2, 'item.tarred_plank', [['item.ash_plank'], ['item.pitch']], 'start'),
  make('tailoring', LOOM, 2, 'item.rope', [['item.flax_fiber', 3]], 'start'),
  make(
    'tailoring',
    LOOM,
    3,
    'item.sail_canvas',
    [['item.linen_cloth', 3], ['item.pitch']],
    'start',
  ),
  // Tier 3 and 4 refining (design/14 section 2, POW-M8-09 part A).
  make(
    'smithing',
    ANVIL,
    3,
    'item.cobalt_ingot',
    [['item.cobalt_ore', 2], ['item.sea_coal']],
    'start',
  ),
  make(
    'smithing',
    ANVIL,
    4,
    'item.deepiron_ingot',
    [['item.deepiron_ore', 2], ['item.ember_coal']],
    'start',
  ),
  make('smithing', ANVIL, 4, 'item.rivets', [['item.deepiron_ingot']], 'start', 4),
  make(
    'smithing',
    ANVIL,
    4,
    'item.brass_fittings',
    [['item.copper_ingot', 2], ['item.cobalt_ingot']],
    'start',
    2,
  ),
  make('woodworking', BENCH, 3, 'item.black_pine_plank', [['item.black_pine_log', 2]], 'start', 2),
  make('woodworking', BENCH, 4, 'item.larch_plank', [['item.larch_log', 2]], 'start', 2),
  make(
    'tailoring',
    LOOM,
    3,
    'item.sharkskin_leather',
    [['item.sharkskin', 2], ['item.salt']],
    'start',
  ),
  make(
    'tailoring',
    LOOM,
    4,
    'item.heavy_leather',
    [['item.bear_hide', 2], ['item.pine_resin']],
    'start',
  ),
  make(
    'tailoring',
    LOOM,
    4,
    'item.heat_cloth',
    [['item.spring_wool', 3], ['item.essence_ember']],
    'start',
  ),
  // Deep and true essences: three of a weaker strength and a catalyst, at the alchemy table.
  make('alchemy', ALCH, 3, 'item.essence_ember_deep', [
    ['item.essence_ember', 3],
    ['item.sea_coal'],
  ]),
  make('alchemy', ALCH, 3, 'item.essence_tide_deep', [['item.essence_tide', 3], ['item.pearl']]),
  make('alchemy', ALCH, 3, 'item.essence_gale_deep', [
    ['item.essence_gale', 3],
    ['item.sea_glass'],
  ]),
  make('alchemy', ALCH, 3, 'item.essence_stone_deep', [
    ['item.essence_stone', 3],
    ['item.cobalt_ore'],
  ]),
  make('alchemy', ALCH, 4, 'item.essence_ember_true', [
    ['item.essence_ember_deep', 2],
    ['item.fire_opal'],
  ]),
  make('alchemy', ALCH, 4, 'item.essence_tide_true', [
    ['item.essence_tide_deep', 2],
    ['item.fire_opal'],
  ]),
  make('alchemy', ALCH, 4, 'item.essence_gale_true', [
    ['item.essence_gale_deep', 2],
    ['item.garnet'],
  ]),
  make('alchemy', ALCH, 4, 'item.essence_stone_true', [
    ['item.essence_stone_deep', 2],
    ['item.garnet'],
  ]),
  // Tier 5 and 6 refining (design/15 section 2, POW-M9-10A). Froststeel is worked only at the great
  // hearth of Highhearth, which comes with Frostspine.
  make(
    'smithing',
    ANVIL,
    5,
    'item.bog_iron_ingot',
    [['item.bog_iron_ore', 2], ['item.peat_brick']],
    'start',
  ),
  make(
    'smithing',
    HEARTH,
    6,
    'item.froststeel_ingot',
    [['item.rime_ore', 2], ['item.blue_coal']],
    'start',
  ),
  make('woodworking', BENCH, 5, 'item.bog_oak_plank', [['item.bog_oak_log', 2]], 'start', 2),
  make('woodworking', BENCH, 6, 'item.cloud_pine_plank', [['item.cloud_pine_log', 2]], 'start', 2),
  make('woodworking', BENCH, 6, 'item.pine_carving', [['item.cloud_pine_plank']], 'start'),
  make(
    'tailoring',
    LOOM,
    5,
    'item.eelskin_leather',
    [['item.eelskin', 2], ['item.bog_tar']],
    'start',
  ),
  make(
    'tailoring',
    LOOM,
    5,
    'item.waxed_cloth',
    [['item.bog_cotton', 3], ['item.bog_tar']],
    'start',
  ),
  make(
    'tailoring',
    LOOM,
    6,
    'item.rime_leather',
    [['item.rimehide', 2], ['item.horn_glue']],
    'start',
  ),
  make('tailoring', LOOM, 6, 'item.snowfelt', [['item.snow_wool', 4]], 'start'),
  make('tailoring', LOOM, 6, 'item.ice_rope', [['item.snow_wool'], ['item.horn_glue']], 'start'),
  ...(['ember', 'tide', 'gale', 'stone'] as const).flatMap((e, i) => [
    make('alchemy', ALCH, 5, `item.essence_${e}_old`, [
      [`item.essence_${e}_true`, 2],
      [i < 2 ? 'item.amber' : 'item.jet'],
    ]),
    make('alchemy', ALCH, 6, `item.essence_${e}_high`, [
      [`item.essence_${e}_old`, 2],
      [i < 2 ? 'item.blue_topaz' : 'item.moonstone'],
    ]),
  ]),
  // Tier 7 and 8 refining (design/16 section 2, POW-M9-10B). Skysteel is worked only at the ruined
  // forge of the Crown. Everything else is made in any hub.
  make(
    'smithing',
    ANVIL,
    7,
    'item.star_iron_ingot',
    [['item.star_iron_ore', 2], ['item.salt_coal']],
    'start',
  ),
  make(
    'smithing',
    CROWN,
    8,
    'item.skysteel_ingot',
    [['item.skystone_ore', 2], ['item.white_coal']],
    'start',
  ),
  make('woodworking', BENCH, 7, 'item.ironpalm_plank', [['item.ironpalm_log', 2]], 'start', 2),
  make('woodworking', BENCH, 8, 'item.crownwood_plank', [['item.crownwood_log', 2]], 'start', 2),
  make(
    'tailoring',
    LOOM,
    7,
    'item.viper_leather',
    [['item.viperskin', 2], ['item.glass_resin']],
    'start',
  ),
  make('tailoring', LOOM, 7, 'item.sunweave', [['item.dune_silk', 4]], 'start'),
  make(
    'tailoring',
    LOOM,
    8,
    'item.storm_leather',
    [['item.stormhide', 2], ['item.silver_sap']],
    'start',
  ),
  make('tailoring', LOOM, 8, 'item.skycloth', [['item.cloudflax', 4]], 'start'),
  ...(['ember', 'tide', 'gale', 'stone'] as const).flatMap((e, i) => [
    make('alchemy', ALCH, 7, `item.essence_${e}_great`, [
      [`item.essence_${e}_high`, 2],
      [i < 2 ? 'item.sunstone' : 'item.lapis'],
    ]),
    make('alchemy', ALCH, 8, `item.essence_${e}_pure`, [
      [`item.essence_${e}_great`, 2],
      [i < 2 ? 'item.diamond' : 'item.star_sapphire'],
    ]),
  ]),
  // Woodworking, 12, at the workbench.
  make('woodworking', BENCH, 1, 'item.oak_plank', [['item.oak_log', 2]], 'start', 2),
  make('woodworking', BENCH, 2, 'item.ash_plank', [['item.ash_log', 2]], 'start', 2),
  make(
    'woodworking',
    BENCH,
    1,
    'item.bow_short',
    [['item.oak_plank', 2], ['item.flax_fiber']],
    'start',
  ),
  make(
    'woodworking',
    BENCH,
    1,
    'item.cart_wheel',
    [['item.oak_plank', 2], ['item.leather_strip']],
    'start',
  ),
  make(
    'woodworking',
    BENCH,
    2,
    'item.hearth_token',
    [
      ['item.ash_plank', 2],
      ['item.thread_spool', 2],
    ],
    'start',
  ),
  make('woodworking', BENCH, 1, 'item.dagger_wood', [['item.oak_plank', 2]], 'start'),
  make('woodworking', BENCH, 1, 'item.shield_wood', [['item.oak_plank', 3]], 'start'),
  // Farming tools and compost (POW-M6-02).
  make('woodworking', BENCH, 1, 'item.hoe', [['item.ash_log'], ['item.copper_ingot']]),
  make('woodworking', BENCH, 1, 'item.maul_oak', [['item.oak_plank', 3], ['item.copper_ingot']]),
  make('woodworking', BENCH, 1, 'item.spear_ash', [['item.ash_log', 2], ['item.copper_ingot']]),
  make('woodworking', BENCH, 1, 'item.shield_buckler', [
    ['item.oak_plank', 2],
    ['item.copper_ingot'],
  ]),
  make('woodworking', BENCH, 1, 'item.rod_ash', [['item.ash_plank'], ['item.thread_spool']]),
  // Fletching (POW-M6-32): 100 arrows a batch, into the quiver. A recipe holds 4 ingredient units
  // at most (`CRAFTING.maxIngredients`), so the planks per batch are fewer than the ticket's 10.
  // Design Query in the PR: raise the limit for woodworking, or keep these.
  make('woodworking', BENCH, 1, 'item.arrow_t0', [['item.oak_plank', 4]], 'start', 100),
  make(
    'woodworking',
    BENCH,
    1,
    'item.arrow_t1',
    [
      ['item.oak_plank', 1],
      ['item.copper_ingot', 2],
    ],
    'start',
    100,
  ),
  make(
    'woodworking',
    BENCH,
    2,
    'item.arrow_t2',
    [['item.ash_plank', 3], ['item.iron_ingot']],
    'start',
    100,
  ),
  // Arrow tiers for the bog iron and froststeel heads (POW-M9-10A).
  make(
    'woodworking',
    BENCH,
    5,
    'item.arrow_t3',
    [['item.bog_oak_plank', 3], ['item.bog_iron_ingot']],
    'start',
    100,
  ),
  make(
    'woodworking',
    BENCH,
    6,
    'item.arrow_t4',
    [['item.cloud_pine_plank', 3], ['item.froststeel_ingot']],
    'start',
    100,
  ),
  // Star iron and skysteel heads (POW-M9-10B).
  make(
    'woodworking',
    BENCH,
    7,
    'item.arrow_t5',
    [['item.ironpalm_plank', 3], ['item.star_iron_ingot']],
    'start',
    100,
  ),
  make(
    'woodworking',
    BENCH,
    8,
    'item.arrow_t6',
    [['item.crownwood_plank', 3], ['item.skysteel_ingot']],
    'start',
    100,
  ),
  make('woodworking', BENCH, 1, 'item.sickle_copper', [['item.copper_ingot'], ['item.oak_plank']]),
  make('woodworking', BENCH, 2, 'item.sickle_iron', [['item.iron_ingot'], ['item.ash_plank']]),
  make('woodworking', BENCH, 2, 'item.shield_tower', [
    ['item.ash_plank', 2],
    ['item.iron_ingot', 2],
  ]),
  make('woodworking', BENCH, 1, 'item.flute_reed', [['item.oak_plank'], ['item.flax_fiber']]),
  make('woodworking', BENCH, 2, 'item.lute_oak', [
    ['item.oak_plank', 2],
    ['item.flax_fiber', 1],
    ['item.hide_rough'],
  ]),
  make('woodworking', BENCH, 1, 'item.drum_hide', [['item.oak_plank'], ['item.hide_rough']]),
  // Cooking, 14, at the camp pot. The first four are the slice recipes.
  make('cooking', POT, 1, 'item.herb_tea', [['item.sunwort'], ['item.dewmint']]),
  make('cooking', POT, 1, 'item.berry_compote', [['item.berry_red'], ['item.berry_blue']]),
  make('cooking', POT, 1, 'item.herbed_skewer', [['item.raw_meat'], ['item.dewmint']]),
  make('cooking', POT, 2, 'item.hearty_stew', [
    ['item.raw_meat'],
    ['item.sunwort'],
    ['item.berry_red'],
  ]),
  make('cooking', POT, 1, 'item.roast_meat', [['item.raw_meat'], ['item.salt']]),
  make('cooking', POT, 2, 'item.mushroom_soup', [
    ['item.glowcap'],
    ['item.dewmint'],
    ['item.salt'],
  ]),
  make('cooking', POT, 1, 'item.sunwort_porridge', [['item.sunwort'], ['item.berry_blue']]),
  make('cooking', POT, 1, 'item.trail_biscuit', [['item.flax_fiber'], ['item.salt']]),
  make('cooking', POT, 2, 'item.fish_baked', [['item.fish_river'], ['item.salt']]),
  make('cooking', POT, 1, 'item.spiced_cider', [['item.berry_red', 2], ['item.salt']]),
  make('cooking', POT, 1, 'item.apple_tart', [
    ['item.berry_red'],
    ['item.berry_blue'],
    ['item.flax_fiber'],
  ]),
  make('cooking', POT, 1, 'item.honey_cake', [
    ['item.flax_fiber'],
    ['item.sunwort'],
    ['item.dew_vial'],
  ]),
  make(
    'cooking',
    POT,
    2,
    'item.bakers_loaf',
    [['item.flax_fiber', 2], ['item.salt'], ['item.dewmint']],
    'find',
  ),
  // The Cold Forge's recipe (POW-M8-10): nothing else teaches it.
  make(
    'smithing',
    ANVIL,
    3,
    'item.anvil_bell',
    [['item.iron_ingot', 2], ['item.cobalt_ingot']],
    'find',
  ),
  make('cooking', POT, 2, 'item.moss_cake', [['item.honey_cake'], ['item.moss_tuft', 2]]),
  make('cooking', POT, 1, 'item.dish_bread', [['item.flax_fiber', 2], ['item.salt']]),
  // Cooking in full (M6-04): 85 dishes from the dish table, at the pot and the oven.
  ...DISH_RECIPES,
  ...TIER34_GEAR_RECIPES,
  ...TIER34_POTION_RECIPES,
  ...TIER56_GEAR_RECIPES,
  ...TIER56_CONSUMABLE_RECIPES,
  ...TIER78_GEAR_RECIPES,
  ...TIER78_CONSUMABLE_RECIPES,
  ...MAGIC_WEAPON_RECIPES,
  ...OFF_HAND_RECIPES,
  ...ACCESSORY_RECIPES,
  ...VENOM_RECIPES,
  // Furniture (M6-07): wood at the workbench, cloth at the loom. Not taught up front (G6a
  // playtest): each is bought (POW-M9-23).
  // M6-13 adds the rest: the tailor's cloth pieces at the loom, metal ones at the anvil and the
  // tinker bench, the rest at the carpentry bench.
  ...PIECES.filter((p) => p.made).map((p) => {
    const bench = p.bench ?? (p.layer === 'rug' ? 'loom' : 'workbench');
    const [craft, station] = {
      workbench: ['woodworking', BENCH],
      loom: ['tailoring', LOOM],
      anvil: ['smithing', ANVIL],
      tinker: ['tinkering', TINK],
    }[bench] as [RecipeDef['craft'], string];
    return make(craft, station, 1, p.item, p.made ?? [], 'experiment');
  }),
  make('cooking', POT, 2, 'item.silver_chowder', [
    ['item.fish_silver'],
    ['item.salt'],
    ['item.dewmint'],
  ]),
  // ---- Crafting II (M3-14) ----
  // Tailoring, 12, at the loom: cloth and leather for head, body and legs at two tiers.
  make(
    'tailoring',
    LOOM,
    1,
    'item.fishing_net',
    [['item.wool_cloth'], ['item.flax_fiber']],
    'start',
  ),
  make('tailoring', LOOM, 1, 'item.cap_wool', [['item.wool_cloth']], 'start'),
  make('tailoring', LOOM, 1, 'item.trousers_wool', [['item.wool_cloth', 2]], 'start'),
  make('tailoring', LOOM, 1, 'item.outfit_wayfarer', [
    ['item.linen_cloth', 2],
    ['item.thread_spool'],
  ]),
  // Bags: use one to grow the Bag (26 slots, then 34).
  make(
    'tailoring',
    LOOM,
    1,
    'item.satchel',
    [['item.leather_strip', 3], ['item.wool_cloth']],
    'start',
  ),
  make(
    'tailoring',
    LOOM,
    2,
    'item.pack',
    [
      ['item.leather', 2],
      ['item.wool_cloth', 2],
    ],
    'start',
  ),
  make('tailoring', LOOM, 1, 'item.cap_leather', [['item.leather_strip', 2]], 'start'),
  make('tailoring', LOOM, 1, 'item.chaps_leather', [['item.leather_strip', 3]]),
  make('tailoring', LOOM, 1, 'item.jerkin_leather', [
    ['item.leather_strip', 3],
    ['item.thread_spool'],
  ]),
  make('tailoring', LOOM, 2, 'item.hood_silk', [['item.silk_cloth'], ['item.thread_spool']]),
  make('tailoring', LOOM, 2, 'item.skirt_silk', [['item.silk_cloth', 2]]),
  make('tailoring', LOOM, 2, 'item.robe_silk', [['item.silk_cloth', 3], ['item.thread_spool']]),
  make('tailoring', LOOM, 2, 'item.hood_hide', [['item.leather'], ['item.leather_strip']]),
  make('tailoring', LOOM, 2, 'item.chaps_hide', [['item.leather', 2]]),
  make('tailoring', LOOM, 2, 'item.outfit_leather', [['item.leather', 3], ['item.thread_spool']]),
  // Alchemy, 10, at the table: tonics at two tiers and four remedies.
  make('alchemy', ALCH, 1, 'item.potion_health_s', [['item.sunwort'], ['item.dew_vial']], 'start'),
  make('alchemy', ALCH, 1, 'item.potion_stamina', [['item.dewmint'], ['item.dew_vial']], 'start'),
  make('alchemy', ALCH, 1, 'item.potion_focus', [['item.berry_blue'], ['item.dew_vial']], 'start'),
  make('alchemy', ALCH, 2, 'item.potion_health_m', [
    ['item.sunwort'],
    ['item.nightshade'],
    ['item.dew_vial'],
  ]),
  make('alchemy', ALCH, 2, 'item.potion_stamina_m', [
    ['item.dewmint'],
    ['item.glowcap'],
    ['item.dew_vial'],
  ]),
  make('alchemy', ALCH, 2, 'item.potion_focus_m', [
    ['item.berry_blue'],
    ['item.glowcap'],
    ['item.dew_vial'],
  ]),
  make('alchemy', ALCH, 1, 'item.compost', [['item.wood_scraps'], ['item.moss_tuft', 2]]),
  make('alchemy', ALCH, 1, 'item.antidote', [['item.sunwort'], ['item.salt'], ['item.dew_vial']]),
  make('alchemy', ALCH, 1, 'item.warming_draught', [
    ['item.spark_dust'],
    ['item.dewmint'],
    ['item.dew_vial'],
  ]),
  make('alchemy', ALCH, 2, 'item.fire_salve', [
    ['item.essence_tide'],
    ['item.clay'],
    ['item.salt'],
  ]),
  make('alchemy', ALCH, 2, 'item.oil_keenness', [
    ['item.essence_ember'],
    ['item.lantern_oil'],
    ['item.salt'],
  ]),
  // Enchanting, 8, at the rune stone: one for each affix of M3-05, and two stronger ones.
  enchant('affix.power_1', 1, [['item.essence_ember'], ['item.spark_dust']], 'start'),
  enchant('affix.defense_1', 1, [['item.essence_tide'], ['item.clay']], 'start'),
  enchant('affix.stamina_1', 1, [['item.dew_vial'], ['item.salt']]),
  enchant('affix.focus_1', 1, [['item.dew_vial'], ['item.quartz']]),
  enchant('affix.crit_1', 1, [['item.spark_dust'], ['item.quartz']]),
  enchant('affix.gather_1', 1, [['item.clay'], ['item.salt']]),
  enchant('affix.power_2', 2, [['item.essence_ember', 2], ['item.quartz']]),
  enchant('affix.defense_2', 2, [['item.essence_tide', 2], ['item.quartz']]),
  ...RUNE_RECIPES,
  // Tinkering, 8 gadgets, at the tinker bench.
  make(
    'tinkering',
    TINK,
    1,
    'item.spark_flint',
    [['item.copper_ingot'], ['item.spark_dust']],
    'start',
  ),
  make('tinkering', TINK, 1, 'item.water_flask', [['item.clay'], ['item.dew_vial']], 'start'),
  make('tinkering', TINK, 1, 'item.watering_can', [['item.copper_ingot', 2], ['item.clay']]),
  make('tinkering', TINK, 1, 'item.smoke_pellet', [['item.coal'], ['item.clay'], ['item.salt']]),
  make(
    'tinkering',
    TINK,
    1,
    'item.bell_charm',
    [['item.copper_ingot'], ['item.thread_spool']],
    'start',
  ),
  make('tinkering', TINK, 2, 'item.lantern', [
    ['item.copper_ingot'],
    ['item.lantern_oil'],
    ['item.quartz'],
  ]),
  make('tinkering', TINK, 1, 'item.hanging_lantern', [['item.copper_ingot'], ['item.lantern_oil']]),
  make('tinkering', TINK, 1, 'item.repair_kit', [
    ['item.leather_strip'],
    ['item.thread_spool'],
    ['item.whetstone'],
  ]),
  // A golem is three parts (each within the 4 ingredient rule), joined by the `golem` command.
  make('tinkering', TINK, 2, 'item.golem_frame', [['item.iron_ingot', 3]]),
  make('tinkering', TINK, 2, 'item.golem_limbs', [['item.iron_ingot', 2], ['item.copper_ingot']]),
  make('tinkering', TINK, 2, 'item.golem_core', [['item.quartz', 2], ['item.copper_ingot']]),
  make('tinkering', TINK, 1, 'item.snare', [['item.thread_spool', 2], ['item.oak_plank']]),
  make('tinkering', TINK, 1, 'item.grit_pouch', [
    ['item.leather_strip'],
    ['item.salt'],
    ['item.spark_dust'],
  ]),

  // ---- Supply recipes (M3-12). The intermediates and the gear that nothing made before. ----
  // Cloth and leather stock, at the loom: spun from what Whisperwood grows and sheds.
  make('tailoring', LOOM, 1, 'item.linen_cloth', [['item.flax_fiber', 2]]),
  make('tailoring', LOOM, 1, 'item.wool_cloth', [['item.wool_tuft', 2]]),
  // Silk floss from the moths at the reeve's pens spins to silk cloth (POW-M6-03).
  make('tailoring', LOOM, 2, 'item.silk_cloth', [['item.silk_floss', 3]]),
  // Rabbit wool spins to thread (POW-M6-33).
  make('tailoring', LOOM, 1, 'item.thread_spool', [['item.rabbit_wool', 2]], 'experiment', 2),
  make('tailoring', LOOM, 1, 'item.leather', [['item.hide_rough'], ['item.salt']]),
  make('tailoring', LOOM, 1, 'item.leather_strip', [['item.leather']], 'experiment', 2),
  make('tailoring', LOOM, 1, 'item.outfit_scholar', [
    ['item.linen_cloth'],
    ['item.wool_cloth'],
    ['item.thread_spool'],
  ]),
  // Smithing and woodworking gear that had no recipe.
  make('smithing', ANVIL, 1, 'item.greaves_mail', [
    ['item.copper_ingot', 2],
    ['item.leather_strip'],
  ]),
  make('smithing', ANVIL, 2, 'item.spear_steel', [
    ['item.iron_ingot', 2],
    ['item.ash_plank'],
    ['item.leather_strip'],
  ]),
  make('smithing', ANVIL, 2, 'item.cuirass_iron', [
    ['item.iron_ingot', 2],
    ['item.leather', 2],
  ]),
  make('smithing', ANVIL, 2, 'item.greaves_iron', [['item.iron_ingot', 3]]),
  make('tinkering', TINK, 2, 'item.band_iron', [['item.iron_ingot', 2]]),
  make('smithing', ANVIL, 2, 'item.hammer_iron', [['item.iron_ingot', 3], ['item.oak_plank']]),
  make('smithing', ANVIL, 2, 'item.maul_iron', [
    ['item.iron_ingot', 2],
    ['item.ash_plank', 2],
  ]),
  make('woodworking', BENCH, 2, 'item.bow_long', [['item.ash_plank', 2], ['item.linen_cloth']]),
  make('tailoring', LOOM, 2, 'item.wraps_leather', [['item.leather', 2], ['item.linen_cloth']]),
  make('woodworking', BENCH, 2, 'item.rod_yew', [['item.ash_plank', 2], ['item.thread_spool']]),
  // Four remedies of the second tier, made from the essences the forest creatures carry.
  make('alchemy', ALCH, 2, 'item.potion_swift', [
    ['item.essence_gale'],
    ['item.dewmint'],
    ['item.dew_vial'],
  ]),
  make('alchemy', ALCH, 2, 'item.potion_ward', [
    ['item.essence_stone'],
    ['item.glowcap'],
    ['item.salt'],
  ]),
  make('alchemy', ALCH, 2, 'item.potion_clarity', [
    ['item.essence_tide'],
    ['item.glowcap'],
    ['item.dew_vial'],
  ]),
  make('alchemy', ALCH, 2, 'item.potion_vigor', [
    ['item.essence_ember'],
    ['item.sunwort'],
    ['item.berry_red'],
  ]),
];

/** Every recipe by id. Ingredient order never matters. */
export const RECIPES: Record<string, RecipeDef> = Object.fromEntries(LIST.map((r) => [r.id, r]));

/** Every unit of a recipe's ingredients, one entry each. */
export function expand(ing: readonly { item: string; qty: number }[]): string[] {
  return ing.flatMap((i) => Array.from({ length: i.qty }, () => i.item));
}

/** Key of an ingredient set: every unit, sorted and joined. */
export function ingredientKey(units: readonly string[]): string {
  return [...units].sort().join(',');
}

/** The recipe made at `station` by exactly these ingredient units, if there is one. */
export function recipeFor(station: string, units: readonly string[]): RecipeDef | undefined {
  const k = ingredientKey(units);
  const exact = Object.values(RECIPES).find(
    (r) => r.station === station && ingredientKey(expand(r.ingredients)) === k,
  );
  if (exact) return exact;
  // Any catch baked with salt is Baked Fish, never a burnt mess (G6a playtest). Bait is too small to
  // bake and the legend is never cooked. The ingredients used are the ones in the pot.
  if (station === POT && units.length === 2 && units.includes('item.salt')) {
    const fish = units.find((u) => u !== 'item.salt');
    if (fish && BAKEABLE.has(fish)) return RECIPES['recipe.fish_baked'];
  }
  return undefined;
}

/** Catches that bake with salt: every species but the bait and the legend. */
const BAKEABLE: ReadonlySet<string> = new Set(
  FISH.filter((f) => !f.legend && f.item !== 'item.fish_minnow').map((f) => f.item),
);

const MIN = 30 * 60;

/**
 * A fishing spot on `water`: its yields are the fish that live there. A region's own spot
 * (`region`) gives only that region's fish of the water; an ordinary one gives none of them.
 */
function fishingNode(id: string, water: Water, region?: string): NodeDef {
  return {
    id,
    tag: 'fishing',
    workAnim: 'work_cast',
    tier: 1,
    tool: 'rod',
    water,
    yields: FISH.filter((f) => f.water.includes(water) && !f.legend && f.region === region).map(
      (f) => ({
        item: f.item,
        weight: f.weight,
        ...(f.phases ? { phases: f.phases } : {}),
        ...(f.seasons ? { seasons: f.seasons } : {}),
        ...(f.weather ? { weather: f.weather } : {}),
        ...(f.tide ? { tide: f.tide } : {}),
      }),
    ),
    respawn: 3 * MIN,
    fishing: true,
    sweep: { baseMin: 1, baseMax: 1, sweetBonus: 1 },
    sprite: { ready: 'icon.node_fish', spent: 'icon.node_fish_spent' },
  };
}

/** Gathering nodes. Common ones come back in minutes (design/05). */
/** The node kinds design/14 section 2 adds (POW-M8-09 part A): Saltreach's and Ironvale's. */
export const TIER34_NODES: readonly string[] = [
  'node.cobalt_vein',
  'node.sea_coal_seam',
  'node.black_pine',
  'node.hemp_patch',
  'node.driftline',
  'node.oyster_bed',
  'node.deepiron_vein',
  'node.ember_vent',
  'node.larch_tree',
];

export const NODES: Record<string, NodeDef> = {
  'node.herb_patch': {
    id: 'node.herb_patch',
    tag: 'foraging',
    workAnim: 'work_reach',
    tier: 1,
    yields: [
      { item: 'item.sunwort', weight: 3 },
      { item: 'item.dewmint', weight: 2 },
    ],
    respawn: 3 * MIN,
    sprite: { ready: 'node.herb_patch', spent: 'node.herb_patch_spent' },
  },
  'node.berry_bush': {
    id: 'node.berry_bush',
    tag: 'foraging',
    workAnim: 'work_reach',
    tier: 1,
    yields: [
      { item: 'item.berry_red', weight: 3 },
      { item: 'item.berry_blue', weight: 2 },
    ],
    respawn: 4 * MIN,
    sprite: { ready: 'node.berry_bush', spent: 'node.berry_bush_spent' },
  },
  // Mining: one sweep, a narrow window and a big bonus. The pick sets the pace, and there is no
  // mining without one (POW-M8-31, owner decision of 2026-12-21). `validateNodes` holds every
  // mining and logging node to that, so a new region's ore follows it too.
  'node.copper_vein': {
    id: 'node.copper_vein',
    tag: 'mining',
    workAnim: 'work_swing',
    tier: 1,
    tool: 'pick',
    needsTool: true,
    yields: [
      { item: 'item.copper_ore', weight: 5 },
      { item: 'item.coal', weight: 2 },
    ],
    respawn: 5 * MIN,
    sweep: { sweetFrom: 15, sweetTo: 17, sweetBonus: 2 },
    sprite: { ready: 'icon.node_vein_copper', spent: 'icon.node_vein_spent' },
  },
  'node.iron_vein': {
    id: 'node.iron_vein',
    tag: 'mining',
    workAnim: 'work_swing',
    tier: 2,
    tool: 'pick',
    needsTool: true,
    yields: [
      { item: 'item.iron_ore', weight: 5 },
      { item: 'item.coal', weight: 2 },
      { item: 'item.quartz', weight: 1 },
    ],
    respawn: 8 * MIN,
    sweep: { sweetFrom: 15, sweetTo: 17, sweetBonus: 2 },
    sprite: { ready: 'icon.node_vein_iron', spent: 'icon.node_vein_spent' },
  },
  // Logging: three swings to a tree, and each sweet hit adds a log. A tree cannot be felled
  // bare-handed: the player needs an axe (owner feedback after POW-M8-06C2a).
  'node.oak_tree': {
    id: 'node.oak_tree',
    tag: 'logging',
    workAnim: 'work_swing',
    tier: 1,
    tool: 'axe',
    needsTool: true,
    yields: [{ item: 'item.oak_log', weight: 1 }],
    respawn: 4 * MIN,
    sweep: { swings: 3, baseMin: 1, baseMax: 2 },
    sprite: { ready: 'icon.node_oak_tall', spent: 'icon.node_stump_oak' },
  },
  'node.ash_tree': {
    id: 'node.ash_tree',
    tag: 'logging',
    workAnim: 'work_swing',
    tier: 2,
    tool: 'axe',
    needsTool: true,
    yields: [{ item: 'item.ash_log', weight: 1 }],
    respawn: 8 * MIN,
    sweep: { swings: 3, baseMin: 1, baseMax: 2 },
    sprite: { ready: 'icon.node_ash_tall', spent: 'icon.node_stump_ash' },
  },
  // Tier 3, Saltreach (POW-M8-09 part A): cliff veins and seams, black pine on the heath, hemp
  // on the farms, and what the tide leaves on the dunes and the flats.
  'node.cobalt_vein': {
    id: 'node.cobalt_vein',
    tag: 'mining',
    workAnim: 'work_swing',
    tier: 3,
    tool: 'pick',
    needsTool: true,
    yields: [
      { item: 'item.cobalt_ore', weight: 5 },
      { item: 'item.sea_coal', weight: 2 },
      { item: 'item.quartz', weight: 1 },
    ],
    respawn: 10 * MIN,
    sweep: { sweetFrom: 15, sweetTo: 17, sweetBonus: 2 },
    sprite: { ready: 'icon.node_vein_cobalt', spent: 'icon.node_vein_spent' },
  },
  'node.sea_coal_seam': {
    id: 'node.sea_coal_seam',
    tag: 'mining',
    workAnim: 'work_swing',
    tier: 3,
    tool: 'pick',
    needsTool: true,
    yields: [
      { item: 'item.sea_coal', weight: 5 },
      { item: 'item.cobalt_ore', weight: 1 },
    ],
    respawn: 8 * MIN,
    sweep: { sweetFrom: 15, sweetTo: 17, sweetBonus: 2 },
    sprite: { ready: 'icon.node_seam_coal', spent: 'icon.node_vein_spent' },
  },
  'node.black_pine': {
    id: 'node.black_pine',
    tag: 'logging',
    workAnim: 'work_swing',
    tier: 3,
    tool: 'axe',
    needsTool: true,
    yields: [
      { item: 'item.black_pine_log', weight: 4 },
      { item: 'item.pine_resin', weight: 1 },
    ],
    respawn: 10 * MIN,
    sweep: { swings: 3, baseMin: 1, baseMax: 2 },
    sprite: { ready: 'icon.node_pine_tall', spent: 'icon.node_stump_pine' },
  },
  'node.hemp_patch': {
    id: 'node.hemp_patch',
    tag: 'foraging',
    workAnim: 'work_reach',
    tier: 3,
    tool: 'sickle',
    yields: [{ item: 'item.hemp', weight: 1 }],
    respawn: 5 * MIN,
    sprite: { ready: 'node.hemp_patch', spent: 'node.hemp_patch_spent' },
  },
  'node.driftline': {
    id: 'node.driftline',
    tag: 'foraging',
    workAnim: 'work_reach',
    tier: 3,
    yields: [
      { item: 'item.sea_glass', weight: 3 },
      { item: 'item.salt', weight: 2 },
      { item: 'item.sea_coal', weight: 2 },
    ],
    respawn: 6 * MIN,
    sprite: { ready: 'node.driftline', spent: 'node.driftline_spent' },
  },
  'node.oyster_bed': {
    id: 'node.oyster_bed',
    tag: 'foraging',
    workAnim: 'work_reach',
    tier: 3,
    yields: [
      { item: 'item.sea_glass', weight: 3 },
      { item: 'item.pearl', weight: 1 },
    ],
    respawn: 12 * MIN,
    sprite: { ready: 'node.oyster_bed', spent: 'node.oyster_bed_spent' },
  },
  // Tier 4, Ironvale (planned): POW-M8-07 places them.
  'node.deepiron_vein': {
    id: 'node.deepiron_vein',
    tag: 'mining',
    workAnim: 'work_swing',
    tier: 4,
    tool: 'pick',
    needsTool: true,
    yields: [
      { item: 'item.deepiron_ore', weight: 5 },
      { item: 'item.ember_coal', weight: 1 },
      { item: 'item.garnet', weight: 1 },
    ],
    respawn: 12 * MIN,
    sweep: { sweetFrom: 15, sweetTo: 17, sweetBonus: 2 },
    sprite: { ready: 'icon.node_vein_deepiron', spent: 'icon.node_vein_spent' },
  },
  'node.ember_vent': {
    id: 'node.ember_vent',
    tag: 'mining',
    workAnim: 'work_swing',
    tier: 4,
    tool: 'pick',
    needsTool: true,
    yields: [
      { item: 'item.ember_coal', weight: 6 },
      { item: 'item.fire_opal', weight: 1 },
    ],
    respawn: 12 * MIN,
    sweep: { sweetFrom: 15, sweetTo: 17, sweetBonus: 2 },
    sprite: { ready: 'icon.node_vent_ember', spent: 'icon.node_vein_spent' },
  },
  'node.larch_tree': {
    id: 'node.larch_tree',
    tag: 'logging',
    workAnim: 'work_swing',
    tier: 4,
    tool: 'axe',
    needsTool: true,
    yields: [
      { item: 'item.larch_log', weight: 4 },
      { item: 'item.pine_resin', weight: 1 },
    ],
    respawn: 12 * MIN,
    sweep: { swings: 3, baseMin: 1, baseMax: 2 },
    sprite: { ready: 'icon.node_larch_tall', spent: 'icon.node_stump_larch' },
  },
  // Tier 5, Sunken Mire (POW-M9-02): rust-red iron beds, peat cuttings with what the peat kept, black
  // oak dug out of it, and what grows at the water's edge.
  'node.bog_iron_bed': {
    id: 'node.bog_iron_bed',
    tag: 'mining',
    workAnim: 'work_swing',
    tier: 5,
    tool: 'pick',
    needsTool: true,
    yields: [
      { item: 'item.bog_iron_ore', weight: 6 },
      { item: 'item.clay', weight: 1 },
      { item: 'item.jet', weight: 1 },
    ],
    respawn: 14 * MIN,
    sweep: { sweetFrom: 15, sweetTo: 17, sweetBonus: 2 },
    sprite: { ready: 'node.bog_iron_bed', spent: 'node.bog_iron_bed_spent' },
  },
  'node.peat_cutting': {
    id: 'node.peat_cutting',
    tag: 'mining',
    workAnim: 'work_swing',
    tier: 5,
    tool: 'pick',
    needsTool: true,
    yields: [
      { item: 'item.peat_brick', weight: 12 },
      { item: 'item.amber', weight: 2 },
      { item: 'item.jet', weight: 1 },
    ],
    respawn: 10 * MIN,
    sweep: { sweetFrom: 15, sweetTo: 17, sweetBonus: 2 },
    sprite: { ready: 'node.peat_cutting', spent: 'node.peat_cutting_spent' },
  },
  'node.bog_oak': {
    id: 'node.bog_oak',
    tag: 'logging',
    workAnim: 'work_swing',
    tier: 5,
    tool: 'axe',
    needsTool: true,
    yields: [
      { item: 'item.bog_oak_log', weight: 5 },
      { item: 'item.bog_tar', weight: 1 },
    ],
    respawn: 14 * MIN,
    sweep: { swings: 3, baseMin: 1, baseMax: 2 },
    sprite: { ready: 'node.bog_oak', spent: 'node.bog_oak_spent' },
  },
  'node.bog_cotton': {
    id: 'node.bog_cotton',
    tag: 'foraging',
    workAnim: 'work_reach',
    tier: 5,
    yields: [{ item: 'item.bog_cotton', weight: 1 }],
    respawn: 6 * MIN,
    sprite: { ready: 'node.bog_cotton', spent: 'node.bog_cotton_spent' },
  },
  'node.tar_pool': {
    id: 'node.tar_pool',
    tag: 'foraging',
    workAnim: 'work_reach',
    tier: 5,
    yields: [{ item: 'item.bog_tar', weight: 1 }],
    respawn: 8 * MIN,
    sprite: { ready: 'node.tar_pool', spent: 'node.tar_pool_spent' },
  },
  'node.reed_bed': {
    id: 'node.reed_bed',
    tag: 'foraging',
    workAnim: 'work_reach',
    tier: 5,
    tool: 'sickle',
    yields: [
      { item: 'item.reed_cord', weight: 3 },
      { item: 'item.cattail_root', weight: 3 },
    ],
    respawn: 6 * MIN,
    sprite: { ready: 'node.reed_bed', spent: 'node.reed_bed_spent' },
  },
  'node.cloudberry_patch': {
    id: 'node.cloudberry_patch',
    tag: 'foraging',
    workAnim: 'work_reach',
    tier: 5,
    yields: [{ item: 'item.cloudberry', weight: 1 }],
    respawn: 6 * MIN,
    sprite: { ready: 'node.cloudberry_patch', spent: 'node.cloudberry_patch_spent' },
  },
  // Moonwort opens after dark. By day the same patch gives only the moss it grows in.
  'node.moonwort': {
    id: 'node.moonwort',
    tag: 'foraging',
    workAnim: 'work_reach',
    tier: 5,
    yields: [
      { item: 'item.moonwort', weight: 6, phases: ['dusk', 'night'] },
      { item: 'item.moss_tuft', weight: 1 },
    ],
    respawn: 8 * MIN,
    sprite: { ready: 'node.moonwort', spent: 'node.moonwort_spent' },
  },
  // Sunken Mire's waters (POW-M9-02): the shallows and reed channels, and the deep pools. Tier 5.
  'node.fishing_mire': { ...fishingNode('node.fishing_mire', 'marsh', 'sunken_mire'), tier: 5 },
  'node.fishing_mire_deep': {
    ...fishingNode('node.fishing_mire_deep', 'pond', 'sunken_mire'),
    tier: 5,
  },
  // Tier 6, Frostspine (POW-M9-04): rime ore in the crags and the glacier's edge, blue coal under the
  // snow, cloud pine, moonstone in the drifts, wool the herd leaves on the thorns, and what grows up there.
  'node.rime_vein': {
    id: 'node.rime_vein',
    tag: 'mining',
    workAnim: 'work_swing',
    tier: 6,
    tool: 'pick',
    needsTool: true,
    yields: [
      { item: 'item.rime_ore', weight: 7 },
      { item: 'item.blue_topaz', weight: 1 },
    ],
    respawn: 14 * MIN,
    sweep: { sweetFrom: 15, sweetTo: 17, sweetBonus: 2 },
    sprite: { ready: 'node.rime_vein', spent: 'node.rime_vein_spent' },
  },
  'node.blue_coal_seam': {
    id: 'node.blue_coal_seam',
    tag: 'mining',
    workAnim: 'work_swing',
    tier: 6,
    tool: 'pick',
    needsTool: true,
    yields: [{ item: 'item.blue_coal', weight: 1 }],
    respawn: 10 * MIN,
    sweep: { sweetFrom: 15, sweetTo: 17, sweetBonus: 2 },
    sprite: { ready: 'node.blue_coal_seam', spent: 'node.blue_coal_seam_spent' },
  },
  'node.cloud_pine': {
    id: 'node.cloud_pine',
    tag: 'logging',
    workAnim: 'work_swing',
    tier: 6,
    tool: 'axe',
    needsTool: true,
    yields: [{ item: 'item.cloud_pine_log', weight: 1 }],
    respawn: 14 * MIN,
    sweep: { swings: 3, baseMin: 1, baseMax: 2 },
    sprite: { ready: 'node.cloud_pine', spent: 'node.cloud_pine_spent' },
  },
  'node.moonstone_drift': {
    id: 'node.moonstone_drift',
    tag: 'mining',
    workAnim: 'work_swing',
    tier: 6,
    tool: 'pick',
    needsTool: true,
    yields: [
      { item: 'item.moonstone', weight: 1 },
      { item: 'item.quartz', weight: 5 },
      { item: 'item.rime_ore', weight: 2 },
    ],
    respawn: 18 * MIN,
    sweep: { sweetFrom: 15, sweetTo: 17, sweetBonus: 2 },
    sprite: { ready: 'node.moonstone_drift', spent: 'node.moonstone_drift_spent' },
  },
  'node.snow_wool_tufts': {
    id: 'node.snow_wool_tufts',
    tag: 'foraging',
    workAnim: 'work_reach',
    tier: 6,
    yields: [{ item: 'item.snow_wool', weight: 1 }],
    respawn: 8 * MIN,
    sprite: { ready: 'node.snow_wool_tufts', spent: 'node.snow_wool_tufts_spent' },
  },
  'node.frostberry_bush': {
    id: 'node.frostberry_bush',
    tag: 'foraging',
    workAnim: 'work_reach',
    tier: 6,
    yields: [{ item: 'item.frostberry', weight: 1 }],
    respawn: 6 * MIN,
    sprite: { ready: 'node.frostberry_bush', spent: 'node.frostberry_bush_spent' },
  },
  'node.snowcap_patch': {
    id: 'node.snowcap_patch',
    tag: 'foraging',
    workAnim: 'work_reach',
    tier: 6,
    tool: 'sickle',
    yields: [{ item: 'item.snowcap', weight: 1 }],
    respawn: 7 * MIN,
    sprite: { ready: 'node.snowcap_patch', spent: 'node.snowcap_patch_spent' },
  },
  // Edelweiss opens to the sun. After dark the same tuft gives only moss.
  'node.edelweiss': {
    id: 'node.edelweiss',
    tag: 'foraging',
    workAnim: 'work_reach',
    tier: 6,
    yields: [
      { item: 'item.edelweiss', weight: 6, phases: ['dawn', 'day'] },
      { item: 'item.moss_tuft', weight: 1 },
    ],
    respawn: 8 * MIN,
    sprite: { ready: 'node.edelweiss', spent: 'node.edelweiss_spent' },
  },
  // Frostspine's waters: a hole cut in the ice, and the meltwater below the glacier. Tier 6.
  'node.fishing_ice_hole': {
    ...fishingNode('node.fishing_ice_hole', 'lake', 'frostspine'),
    tier: 6,
    sprite: { ready: 'prop.ice_hole', spent: 'prop.ice_hole' },
  },
  'node.fishing_meltwater': {
    ...fishingNode('node.fishing_meltwater', 'river', 'frostspine'),
    tier: 6,
  },
  // Tier 7, the Glass Desert (POW-M9-06): star iron where it fell on the flats, coal under the salt,
  // lapis in the canyons, ironpalm and dates by the wells, resin, silk grass, and what flowers there.
  'node.star_iron_fall': {
    id: 'node.star_iron_fall',
    tag: 'mining',
    workAnim: 'work_swing',
    tier: 7,
    tool: 'pick',
    needsTool: true,
    yields: [
      { item: 'item.star_iron_ore', weight: 7 },
      { item: 'item.sunstone', weight: 1 },
    ],
    respawn: 15 * MIN,
    sweep: { sweetFrom: 15, sweetTo: 17, sweetBonus: 2 },
    sprite: { ready: 'node.star_iron_fall', spent: 'node.star_iron_fall_spent' },
  },
  'node.salt_coal_seam': {
    id: 'node.salt_coal_seam',
    tag: 'mining',
    workAnim: 'work_swing',
    tier: 7,
    tool: 'pick',
    needsTool: true,
    yields: [
      { item: 'item.salt_coal', weight: 5 },
      { item: 'item.salt', weight: 1 },
    ],
    respawn: 10 * MIN,
    sweep: { sweetFrom: 15, sweetTo: 17, sweetBonus: 2 },
    sprite: { ready: 'node.salt_coal_seam', spent: 'node.salt_coal_seam_spent' },
  },
  'node.ironpalm': {
    id: 'node.ironpalm',
    tag: 'logging',
    workAnim: 'work_swing',
    tier: 7,
    tool: 'axe',
    needsTool: true,
    yields: [{ item: 'item.ironpalm_log', weight: 1 }],
    respawn: 15 * MIN,
    sweep: { swings: 3, baseMin: 1, baseMax: 2 },
    sprite: { ready: 'node.ironpalm', spent: 'node.ironpalm_spent' },
  },
  'node.lapis_vein': {
    id: 'node.lapis_vein',
    tag: 'mining',
    workAnim: 'work_swing',
    tier: 7,
    tool: 'pick',
    needsTool: true,
    yields: [
      { item: 'item.lapis', weight: 1 },
      { item: 'item.quartz', weight: 5 },
      { item: 'item.star_iron_ore', weight: 2 },
    ],
    respawn: 18 * MIN,
    sweep: { sweetFrom: 15, sweetTo: 17, sweetBonus: 2 },
    sprite: { ready: 'node.lapis_vein', spent: 'node.lapis_vein_spent' },
  },
  'node.resin_beads': {
    id: 'node.resin_beads',
    tag: 'foraging',
    workAnim: 'work_reach',
    tier: 7,
    yields: [{ item: 'item.glass_resin', weight: 1 }],
    respawn: 8 * MIN,
    sprite: { ready: 'node.resin_beads', spent: 'node.resin_beads_spent' },
  },
  'node.silk_grass': {
    id: 'node.silk_grass',
    tag: 'foraging',
    workAnim: 'work_reach',
    tier: 7,
    tool: 'sickle',
    yields: [{ item: 'item.dune_silk', weight: 1 }],
    respawn: 8 * MIN,
    sprite: { ready: 'node.silk_grass', spent: 'node.silk_grass_spent' },
  },
  'node.date_palm': {
    id: 'node.date_palm',
    tag: 'foraging',
    workAnim: 'work_reach',
    tier: 7,
    yields: [{ item: 'item.dune_date', weight: 1 }],
    respawn: 6 * MIN,
    sprite: { ready: 'node.date_palm', spent: 'node.date_palm_spent' },
  },
  'node.cactus_fig': {
    id: 'node.cactus_fig',
    tag: 'foraging',
    workAnim: 'work_reach',
    tier: 7,
    yields: [{ item: 'item.cactus_fig', weight: 1 }],
    respawn: 7 * MIN,
    sprite: { ready: 'node.cactus_fig', spent: 'node.cactus_fig_spent' },
  },
  // The bloom opens after dark. By day the same stem gives only a pod.
  'node.night_bloom': {
    id: 'node.night_bloom',
    tag: 'foraging',
    workAnim: 'work_reach',
    tier: 7,
    yields: [
      { item: 'item.night_bloom', weight: 6, phases: ['dusk', 'night'] },
      { item: 'item.seed_pod', weight: 1 },
    ],
    respawn: 8 * MIN,
    sprite: { ready: 'node.night_bloom', spent: 'node.night_bloom_spent' },
  },
  // The Desert's waters: a hole sawn in the salt over the lake under it, and the wells. Tier 7.
  'node.fishing_salt_hole': {
    ...fishingNode('node.fishing_salt_hole', 'lake', 'glass_desert'),
    tier: 7,
    sprite: { ready: 'prop.salt_hole', spent: 'prop.salt_hole' },
  },
  'node.fishing_well': {
    ...fishingNode('node.fishing_well', 'river', 'glass_desert'),
    tier: 7,
  },
  // Tier 8, the Crown (POW-M9-08): skystone where the land breaks off, geodes on the storm rim, white
  // coal in the palace's old stores, the crownwood and its sap, flax on the terraces, wire off the gilt,
  // and what the kitchens would have sent for.
  'node.skystone_vein': {
    id: 'node.skystone_vein',
    tag: 'mining',
    workAnim: 'work_swing',
    tier: 8,
    tool: 'pick',
    needsTool: true,
    yields: [
      { item: 'item.skystone_ore', weight: 9 },
      { item: 'item.diamond', weight: 1 },
    ],
    respawn: 16 * MIN,
    sweep: { sweetFrom: 15, sweetTo: 16, sweetBonus: 2 },
    sprite: { ready: 'node.skystone_vein', spent: 'node.skystone_vein_spent' },
  },
  'node.sky_geode': {
    id: 'node.sky_geode',
    tag: 'mining',
    workAnim: 'work_swing',
    tier: 8,
    tool: 'pick',
    needsTool: true,
    yields: [
      { item: 'item.star_sapphire', weight: 1 },
      { item: 'item.diamond', weight: 2 },
      { item: 'item.skystone_ore', weight: 4 },
    ],
    respawn: 20 * MIN,
    sweep: { sweetFrom: 15, sweetTo: 16, sweetBonus: 2 },
    sprite: { ready: 'node.sky_geode', spent: 'node.sky_geode_spent' },
  },
  'node.white_coal_store': {
    id: 'node.white_coal_store',
    tag: 'mining',
    workAnim: 'work_swing',
    tier: 8,
    tool: 'pick',
    needsTool: true,
    yields: [{ item: 'item.white_coal', weight: 1 }],
    respawn: 10 * MIN,
    sweep: { sweetFrom: 15, sweetTo: 16, sweetBonus: 2 },
    sprite: { ready: 'node.white_coal_store', spent: 'node.white_coal_store_spent' },
  },
  'node.crownwood': {
    id: 'node.crownwood',
    tag: 'logging',
    workAnim: 'work_swing',
    tier: 8,
    tool: 'axe',
    needsTool: true,
    yields: [{ item: 'item.crownwood_log', weight: 1 }],
    respawn: 16 * MIN,
    sweep: { swings: 3, baseMin: 1, baseMax: 2 },
    sprite: { ready: 'node.crownwood', spent: 'node.crownwood_spent' },
  },
  'node.silver_sap': {
    id: 'node.silver_sap',
    tag: 'foraging',
    workAnim: 'work_reach',
    tier: 8,
    yields: [{ item: 'item.silver_sap', weight: 1 }],
    respawn: 9 * MIN,
    sprite: { ready: 'node.silver_sap', spent: 'node.silver_sap_spent' },
  },
  'node.cloudflax': {
    id: 'node.cloudflax',
    tag: 'foraging',
    workAnim: 'work_reach',
    tier: 8,
    tool: 'sickle',
    yields: [{ item: 'item.cloudflax', weight: 1 }],
    respawn: 8 * MIN,
    sprite: { ready: 'node.cloudflax', spent: 'node.cloudflax_spent' },
  },
  'node.gilt_panel': {
    id: 'node.gilt_panel',
    tag: 'foraging',
    workAnim: 'work_reach',
    tier: 8,
    yields: [{ item: 'item.gold_wire', weight: 1 }],
    respawn: 12 * MIN,
    sprite: { ready: 'node.gilt_panel', spent: 'node.gilt_panel_spent' },
  },
  'node.sky_pear': {
    id: 'node.sky_pear',
    tag: 'foraging',
    workAnim: 'work_reach',
    tier: 8,
    yields: [{ item: 'item.sky_pear', weight: 1 }],
    respawn: 7 * MIN,
    sprite: { ready: 'node.sky_pear', spent: 'node.sky_pear_spent' },
  },
  'node.crown_truffle': {
    id: 'node.crown_truffle',
    tag: 'foraging',
    workAnim: 'work_reach',
    tier: 8,
    yields: [{ item: 'item.crown_truffle', weight: 1 }],
    respawn: 9 * MIN,
    sprite: { ready: 'node.crown_truffle', spent: 'node.crown_truffle_spent' },
  },
  'node.cloudcress': {
    id: 'node.cloudcress',
    tag: 'foraging',
    workAnim: 'work_reach',
    tier: 8,
    yields: [{ item: 'item.cloudcress', weight: 1 }],
    respawn: 7 * MIN,
    sprite: { ready: 'node.cloudcress', spent: 'node.cloudcress_spent' },
  },
  // The Crown's waters: ponds and cisterns nobody has fished in an age, and the flooded streets. Tier 8.
  'node.fishing_palace_pond': {
    ...fishingNode('node.fishing_palace_pond', 'lake', 'crown'),
    tier: 8,
  },
  'node.fishing_flooded_street': {
    ...fishingNode('node.fishing_flooded_street', 'river', 'crown'),
    tier: 8,
  },
  // The shelf by the Underlake (POW-M9-09). Tier 5.
  'node.fishing_underlake': {
    ...fishingNode('node.fishing_underlake', 'lake', 'undercroft'),
    tier: 5,
  },
  // Fishing (M6-05): one node kind per water. The yields are the species table, so the ledger
  // and the bounds see every fish; the fight itself is `sim/fishing.ts`.
  'node.fishing_spot': fishingNode('node.fishing_spot', 'river'),
  'node.fishing_pond': fishingNode('node.fishing_pond', 'pond'),
  'node.fishing_marsh': fishingNode('node.fishing_marsh', 'marsh'),
  'node.fishing_estuary': fishingNode('node.fishing_estuary', 'estuary'),
  // Saltreach's sea shoals (POW-M8-05 part C): a tier 3 water, fished from a deck, a pier or the shore.
  'node.fishing_sea': { ...fishingNode('node.fishing_sea', 'sea'), tier: 3 },
  // Ironvale (POW-M8-08 part A): Cinderwell's hot springs, and the region's cold streams and pools,
  // whose fish bite only there. Both tier 4.
  'node.fishing_hot_spring': { ...fishingNode('node.fishing_hot_spring', 'hot_spring'), tier: 4 },
  'node.fishing_ironvale': {
    ...fishingNode('node.fishing_ironvale', 'river', 'ironvale'),
    tier: 4,
  },
  // Whisperwood (POW-M8-09 part C): Glimmerpool, the lake, and the Hushbrook. Tier 2.
  'node.fishing_lake': { ...fishingNode('node.fishing_lake', 'lake', 'whisperwood'), tier: 2 },
  'node.fishing_whisperwood': {
    ...fishingNode('node.fishing_whisperwood', 'river', 'whisperwood'),
    tier: 2,
  },
  // ---- Whisperwood supply (M3-12): tier 2 materials, placed by that region's map, not the first one. ----
  'node.flax_patch': {
    id: 'node.flax_patch',
    tag: 'foraging',
    workAnim: 'work_reach',
    tier: 2,
    yields: [{ item: 'item.flax_fiber', weight: 1 }],
    respawn: 4 * MIN,
    sprite: { ready: 'node.flax_patch', spent: 'node.flax_patch_spent' },
  },
  // Hay (POW-M6-33): cut by hand next to the pens. A sickle helps, and a node with a tool can still
  // be worked without one (it is slower and gives one less), as every tool node can.
  'node.hay_meadow': {
    id: 'node.hay_meadow',
    tag: 'foraging',
    workAnim: 'work_reach',
    tier: 1,
    tool: 'sickle',
    yields: [{ item: 'item.hay', weight: 1 }],
    respawn: 24 * MIN,
    sprite: { ready: 'node.hay_meadow', spent: 'node.hay_meadow_spent' },
  },
  'node.briar_tuft': {
    id: 'node.briar_tuft',
    tag: 'foraging',
    workAnim: 'work_reach',
    tier: 2,
    yields: [{ item: 'item.wool_tuft', weight: 1 }],
    respawn: 4 * MIN,
    sprite: { ready: 'node.briar_tuft', spent: 'node.briar_tuft_spent' },
  },
  'node.glowcap_cluster': {
    id: 'node.glowcap_cluster',
    tag: 'foraging',
    workAnim: 'work_reach',
    tier: 2,
    yields: [{ item: 'item.glowcap', weight: 1 }],
    respawn: 5 * MIN,
    sprite: { ready: 'node.glowcap_cluster', spent: 'node.glowcap_cluster_spent' },
  },
  'node.nightshade_bush': {
    id: 'node.nightshade_bush',
    tag: 'foraging',
    workAnim: 'work_reach',
    tier: 2,
    yields: [{ item: 'item.nightshade', weight: 1 }],
    respawn: 5 * MIN,
    sprite: { ready: 'node.nightshade_bush', spent: 'node.nightshade_bush_spent' },
  },
  'node.river_bank': {
    id: 'node.river_bank',
    tag: 'foraging',
    workAnim: 'work_reach',
    tier: 2,
    yields: [
      { item: 'item.clay', weight: 3 },
      { item: 'item.river_pebble', weight: 2 },
    ],
    respawn: 4 * MIN,
    sprite: { ready: 'node.river_bank', spent: 'node.river_bank_spent' },
  },
  'node.silk_web': {
    id: 'node.silk_web',
    tag: 'foraging',
    workAnim: 'work_reach',
    tier: 2,
    yields: [{ item: 'item.silk_cloth', weight: 1 }],
    respawn: 8 * MIN,
    sprite: { ready: 'node.silk_web', spent: 'node.silk_web_spent' },
  },
  // Honeygrapes gone wild in the old wood (POW-M9-30): few, and slow to come back.
  'node.wild_vine': {
    id: 'node.wild_vine',
    tag: 'foraging',
    workAnim: 'work_reach',
    tier: 2,
    yields: [{ item: 'item.honeygrape', weight: 1 }],
    respawn: 24 * MIN,
    sprite: { ready: 'node.wild_vine', spent: 'node.wild_vine_spent' },
  },
};

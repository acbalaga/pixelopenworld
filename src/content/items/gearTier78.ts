import { item } from './define';
import { ANVIL, BENCH, LOOM, make, piece, TINK, tool, weapon } from './gearKit';
import type { ItemDef, RecipeDef } from './types';

/**
 * Tier 7 and 8 gear (design/16 section 3, POW-M9-10B), made by `gearKit.ts` as the tiers below are:
 * tier 7 from what the Glass Desert gives, tier 8 from what the Crown gives. Tier 8 is the last tier
 * a player can make.
 */
export const TIER78_GEAR: readonly ItemDef[] = [
  // Weapons, tier 7: a common one and a finer one per family.
  weapon('item.sword_star_iron', 7, 'item.sword_iron'),
  weapon('item.scimitar_glass', 7, 'item.sword_steel', true, 110),
  weapon('item.maul_star_iron', 7, 'item.maul_iron'),
  weapon('item.maul_sun', 7, 'item.maul_iron', true, 80),
  weapon('item.spear_star_iron', 7, 'item.spear_iron'),
  weapon('item.lance_sand', 7, 'item.spear_steel', true),
  weapon('item.bow_ironpalm', 7, 'item.bow_long'),
  weapon('item.bow_mirage', 7, 'item.bow_long', true, 105),
  weapon('item.wraps_viper', 7, 'item.wraps_leather'),
  weapon('item.claws_scorpion', 7, 'item.wraps_leather', true, 105),
  // Weapons, tier 8.
  weapon('item.sword_skysteel', 8, 'item.sword_iron'),
  weapon('item.sword_herald', 8, 'item.sword_steel', true, 110),
  weapon('item.maul_skysteel', 8, 'item.maul_iron'),
  weapon('item.maul_keystone', 8, 'item.maul_iron', true, 80),
  weapon('item.spear_skysteel', 8, 'item.spear_iron'),
  weapon('item.pike_banner', 8, 'item.spear_steel', true, 85),
  weapon('item.bow_crownwood', 8, 'item.bow_long'),
  weapon('item.bow_horizon', 8, 'item.bow_long', true, 105),
  weapon('item.wraps_storm', 8, 'item.wraps_leather'),
  weapon('item.gauntlets_king', 8, 'item.wraps_leather', true, 105),
  // Shields.
  piece('item.shield_star_iron', 7, 'item.shield_iron'),
  piece('item.shield_mirror', 7, 'item.shield_tower', true),
  piece('item.shield_skysteel', 8, 'item.shield_iron'),
  piece('item.shield_gatehouse', 8, 'item.shield_tower', true),
  // Caster cloth.
  piece('item.hood_sunweave', 7, 'item.hood_silk'),
  piece('item.robe_sunweave', 7, 'item.robe_silk', false, { top: 'robe', topColor: 'ochre' }),
  piece('item.skirt_sunweave', 7, 'item.skirt_silk', false, {
    bottom: 'skirt',
    bottomColor: 'ochre',
  }),
  piece('item.hood_skycloth', 8, 'item.hood_silk'),
  piece('item.robe_skycloth', 8, 'item.robe_silk', false, { top: 'robe', topColor: 'blue' }),
  piece('item.skirt_skycloth', 8, 'item.skirt_silk', false, {
    bottom: 'skirt',
    bottomColor: 'blue',
  }),
  // Light leather.
  piece('item.cap_viper', 7, 'item.hood_hide'),
  piece('item.jerkin_viper', 7, 'item.outfit_leather', false, { top: 'vest', topColor: 'red' }),
  piece('item.chaps_viper', 7, 'item.chaps_hide', false, {
    bottom: 'trousers',
    bottomColor: 'brown',
  }),
  piece('item.cap_storm', 8, 'item.hood_hide'),
  piece('item.jerkin_storm', 8, 'item.outfit_leather', false, { top: 'vest', topColor: 'violet' }),
  piece('item.chaps_storm', 8, 'item.chaps_hide', false, {
    bottom: 'trousers',
    bottomColor: 'violet',
  }),
  // Heavy metal.
  piece('item.helm_star_iron', 7, 'item.helm_iron'),
  piece('item.cuirass_star_iron', 7, 'item.cuirass_iron', false, {
    top: 'tunic',
    topColor: 'violet',
  }),
  piece('item.greaves_star_iron', 7, 'item.greaves_iron', false, {
    bottom: 'trousers',
    bottomColor: 'slate',
  }),
  piece('item.helm_skysteel', 8, 'item.helm_iron'),
  piece('item.cuirass_skysteel', 8, 'item.cuirass_iron', false, { top: 'tunic', topColor: 'blue' }),
  piece('item.greaves_skysteel', 8, 'item.greaves_iron', false, {
    bottom: 'trousers',
    bottomColor: 'blue',
  }),
  // Accessories.
  piece('item.ring_sunstone', 7, 'item.ring_silver'),
  piece('item.amulet_lapis', 7, 'item.charm_sun'),
  piece('item.sash_silk', 7, 'item.band_iron'),
  piece('item.ring_diamond', 8, 'item.ring_silver'),
  piece('item.amulet_sapphire', 8, 'item.charm_sun'),
  piece('item.belt_gold', 8, 'item.band_iron'),
  // Tools.
  tool('item.pick_star_iron', 7, 'item.pick_iron'),
  tool('item.axe_star_iron', 7, 'item.axe_iron'),
  tool('item.sickle_star_iron', 7, 'item.sickle_iron'),
  tool('item.rod_ironpalm', 7, 'item.rod_yew'),
  tool('item.hammer_star_iron', 7, 'item.hammer_iron'),
  tool('item.pick_skysteel', 8, 'item.pick_iron'),
  tool('item.axe_skysteel', 8, 'item.axe_iron'),
  tool('item.sickle_skysteel', 8, 'item.sickle_iron'),
  tool('item.rod_crownwood', 8, 'item.rod_yew'),
  tool('item.hammer_skysteel', 8, 'item.hammer_iron'),
  // Special pieces, read by id by the region that brings their rule: the Desert's heat and mirages
  // (POW-M9-06), the Crown's floating stones (POW-M9-08).
  item('item.water_skin', 'misc', { value: 460, tier: 7, stack: 1, bag: 'tools', gadget: 'skin' }),
  piece('item.cloak_shade', 7, 'item.robe_silk', false, { top: 'robe', topColor: 'brown' }, true),
  piece('item.glasses_smoked', 7, 'item.hood_silk', false, undefined, true),
  piece('item.boots_feather', 8, 'item.band_iron', false, undefined, false, 'feather'),
  item('item.stone_caller', 'misc', {
    value: 900,
    tier: 8,
    stack: 1,
    bag: 'tools',
    gadget: 'caller',
  }),
];

const SI = 'item.star_iron_ingot';
const SK = 'item.skysteel_ingot';
const IP = 'item.ironpalm_plank';
const CW = 'item.crownwood_plank';
const VL = 'item.viper_leather';
const SL = 'item.storm_leather';
const SW = 'item.sunweave';
const SC = 'item.skycloth';
const SILK = 'item.dune_silk';
const FLAX = 'item.cloudflax';
const CORD = 'item.sinew_cord';
const RESIN = 'item.glass_resin';
const WIRE = 'item.gold_wire';
const SAP = 'item.silver_sap';

/** The recipes of the gear above, at the station of its tier 2 base. Found by experiment. */
export const TIER78_GEAR_RECIPES: readonly RecipeDef[] = [
  // Smithing.
  make('smithing', ANVIL, 7, 'item.sword_star_iron', [[SI, 2], [IP]]),
  make('smithing', ANVIL, 7, 'item.scimitar_glass', [[SI], [RESIN, 2], [VL]]),
  make('smithing', ANVIL, 7, 'item.maul_star_iron', [[SI, 3], [IP]]),
  make('smithing', ANVIL, 7, 'item.maul_sun', [[SI, 3], ['item.sunstone']]),
  make('smithing', ANVIL, 7, 'item.spear_star_iron', [[SI], [IP], [CORD]]),
  make('smithing', ANVIL, 7, 'item.lance_sand', [
    [SI, 2],
    [CORD, 2],
  ]),
  make('smithing', ANVIL, 7, 'item.helm_star_iron', [[SI, 2], [VL]]),
  make('smithing', ANVIL, 7, 'item.cuirass_star_iron', [[SI, 3], [VL]]),
  make('smithing', ANVIL, 7, 'item.greaves_star_iron', [
    [SI, 2],
    [VL, 2],
  ]),
  make('smithing', ANVIL, 7, 'item.shield_star_iron', [
    [SI, 2],
    [IP, 2],
  ]),
  make('smithing', ANVIL, 7, 'item.shield_mirror', [[SI], [RESIN, 2], [IP]]),
  make('smithing', ANVIL, 7, 'item.pick_star_iron', [[SI, 2], [IP], [RESIN]]),
  make('smithing', ANVIL, 7, 'item.axe_star_iron', [[SI, 2], ['item.ironpalm_log']]),
  make('smithing', ANVIL, 7, 'item.hammer_star_iron', [[SI, 3], [RESIN]]),
  make('smithing', ANVIL, 8, 'item.sword_skysteel', [[SK, 2], [CW]]),
  make('smithing', ANVIL, 8, 'item.sword_herald', [[SK, 2], [WIRE]]),
  make('smithing', ANVIL, 8, 'item.maul_skysteel', [[SK, 3], [CW]]),
  make('smithing', ANVIL, 8, 'item.maul_keystone', [[SK, 3], [WIRE]]),
  make('smithing', ANVIL, 8, 'item.spear_skysteel', [[SK], [CW], [WIRE]]),
  make('smithing', ANVIL, 8, 'item.pike_banner', [[SK, 2], [CW], [SC]]),
  make('smithing', ANVIL, 8, 'item.helm_skysteel', [[SK, 2], [SL], [SAP]]),
  make('smithing', ANVIL, 8, 'item.cuirass_skysteel', [[SK, 3], [SL]]),
  make('smithing', ANVIL, 8, 'item.greaves_skysteel', [
    [SK, 2],
    [SL, 2],
  ]),
  make('smithing', ANVIL, 8, 'item.shield_skysteel', [[SK, 2], [CW], [SL]]),
  make('smithing', ANVIL, 8, 'item.pick_skysteel', [[SK, 2], [CW], [SAP]]),
  make('smithing', ANVIL, 8, 'item.axe_skysteel', [[SK, 2], ['item.crownwood_log']]),
  make('smithing', ANVIL, 8, 'item.hammer_skysteel', [[SK, 3], [SAP]]),
  // Woodworking.
  make('woodworking', BENCH, 7, 'item.bow_ironpalm', [[IP, 2], [CORD]]),
  make('woodworking', BENCH, 7, 'item.bow_mirage', [[IP, 2], [RESIN], [CORD]]),
  make('woodworking', BENCH, 7, 'item.sickle_star_iron', [[SI], [IP]]),
  make('woodworking', BENCH, 7, 'item.rod_ironpalm', [[IP], [CORD]]),
  make('woodworking', BENCH, 8, 'item.bow_crownwood', [[CW, 2], [SAP]]),
  make('woodworking', BENCH, 8, 'item.bow_horizon', [[CW, 2], [WIRE], [SAP]]),
  make('woodworking', BENCH, 8, 'item.shield_gatehouse', [[CW, 2], [SK], [WIRE]]),
  make('woodworking', BENCH, 8, 'item.sickle_skysteel', [[SK], [CW]]),
  make('woodworking', BENCH, 8, 'item.rod_crownwood', [[CW], [WIRE]]),
  // Tailoring.
  make('tailoring', LOOM, 7, 'item.wraps_viper', [[VL], [SILK]]),
  make('tailoring', LOOM, 7, 'item.claws_scorpion', [[VL], [SI]]),
  make('tailoring', LOOM, 7, 'item.hood_sunweave', [[SW], [SILK]]),
  make('tailoring', LOOM, 7, 'item.robe_sunweave', [[SW, 3], [SILK]]),
  make('tailoring', LOOM, 7, 'item.skirt_sunweave', [[SW, 2]]),
  make('tailoring', LOOM, 7, 'item.cap_viper', [[VL], [CORD]]),
  make('tailoring', LOOM, 7, 'item.jerkin_viper', [[VL, 3], [CORD]]),
  make('tailoring', LOOM, 7, 'item.chaps_viper', [[VL, 2]]),
  make('tinkering', TINK, 7, 'item.sash_silk', [[SILK, 3], [CORD]]),
  make('tailoring', LOOM, 7, 'item.water_skin', [[VL, 2], [RESIN]]),
  make('tailoring', LOOM, 7, 'item.cloak_shade', [[SW, 2], [VL], [SILK]]),
  make('tailoring', LOOM, 8, 'item.wraps_storm', [[SL], [FLAX]]),
  make('tailoring', LOOM, 8, 'item.gauntlets_king', [[SL], [SK], [WIRE]]),
  make('tailoring', LOOM, 8, 'item.hood_skycloth', [[SC], [FLAX]]),
  make('tailoring', LOOM, 8, 'item.robe_skycloth', [[SC, 3], [FLAX]]),
  make('tailoring', LOOM, 8, 'item.skirt_skycloth', [[SC, 2]]),
  make('tailoring', LOOM, 8, 'item.cap_storm', [[SL], [SAP]]),
  make('tailoring', LOOM, 8, 'item.jerkin_storm', [[SL, 3], [FLAX]]),
  make('tailoring', LOOM, 8, 'item.chaps_storm', [[SL, 2]]),
  make('tinkering', TINK, 8, 'item.boots_feather', [[SL], [SC], ['item.duck_feather', 2]]),
  // Tinkering: rings, amulets, a belt of wire, glasses and the caller.
  // Fish packed in cress: what Overcast comes down for (POW-M9-08).
  make('tinkering', TINK, 8, 'item.fish_crate', [
    ['item.fish_court_koi', 2],
    ['item.cloudcress', 1],
    ['item.crownwood_plank'],
  ]),
  // Clear water that will not spill, to set down on the glass: what Manyfold comes to (POW-M9-06).
  make('tinkering', TINK, 7, 'item.water_bowl', [
    ['item.clay', 2],
    ['item.dew_vial', 2],
  ]),
  make('tinkering', TINK, 7, 'item.ring_sunstone', [['item.sunstone'], [SI]]),
  make('tinkering', TINK, 7, 'item.amulet_lapis', [['item.lapis'], [CORD]]),
  make('tinkering', TINK, 7, 'item.glasses_smoked', [[RESIN, 2], ['item.salt_coal'], [SI]]),
  make('tinkering', TINK, 8, 'item.ring_diamond', [['item.diamond'], [WIRE]]),
  make('tinkering', TINK, 8, 'item.amulet_sapphire', [['item.star_sapphire'], [WIRE]]),
  make('tinkering', TINK, 8, 'item.belt_gold', [[WIRE, 3], [SL]]),
  make('tinkering', TINK, 8, 'item.stone_caller', [['item.skystone_ore', 2], [WIRE], [SAP]]),
];

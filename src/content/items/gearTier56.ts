import { item } from './define';
import { ANVIL, BENCH, LOOM, make, piece, TINK, tool, weapon } from './gearKit';
import type { ItemDef, RecipeDef } from './types';

/**
 * Tier 5 and 6 gear (design/15 section 3, POW-M9-10A), made by `gearKit.ts` as tiers 3 and 4 are:
 * tier 5 from what Sunken Mire gives, tier 6 from what Frostspine gives.
 */
export const TIER56_GEAR: readonly ItemDef[] = [
  // Weapons, tier 5: a common one and a finer one per family.
  weapon('item.sword_bog_iron', 5, 'item.sword_iron'),
  weapon('item.reed_blade', 5, 'item.sword_steel', true, 110),
  weapon('item.maul_bog_iron', 5, 'item.maul_iron'),
  weapon('item.maul_sluice', 5, 'item.maul_iron', true, 80),
  weapon('item.spear_bog_iron', 5, 'item.spear_iron'),
  weapon('item.eel_fork', 5, 'item.spear_steel', true),
  weapon('item.bow_bog_oak', 5, 'item.bow_long'),
  weapon('item.bow_heron', 5, 'item.bow_long', true, 105),
  weapon('item.wraps_eelskin', 5, 'item.wraps_leather'),
  weapon('item.knuckles_toad', 5, 'item.wraps_leather', true, 105),
  // Weapons, tier 6.
  weapon('item.sword_froststeel', 6, 'item.sword_iron'),
  weapon('item.saber_ice', 6, 'item.sword_steel', true, 110),
  weapon('item.maul_froststeel', 6, 'item.maul_iron'),
  weapon('item.maul_avalanche', 6, 'item.maul_iron', true, 80),
  weapon('item.spear_froststeel', 6, 'item.spear_iron'),
  weapon('item.pike_ice', 6, 'item.spear_steel', true, 85),
  weapon('item.bow_cloud_pine', 6, 'item.bow_long'),
  weapon('item.bow_summit', 6, 'item.bow_long', true, 105),
  weapon('item.wraps_rime', 6, 'item.wraps_leather'),
  weapon('item.wraps_claw', 6, 'item.wraps_leather', true, 105),
  // Shields.
  piece('item.shield_bog_iron', 5, 'item.shield_iron'),
  piece('item.shield_snapback', 5, 'item.shield_tower', true),
  piece('item.shield_froststeel', 6, 'item.shield_iron'),
  piece('item.shield_gate', 6, 'item.shield_tower', true),
  // Caster cloth. Waxed cloth keeps bad water off, and snowfelt keeps the cold off, once their
  // regions bring those rules.
  piece('item.hood_waxed', 5, 'item.hood_silk'),
  piece('item.robe_waxed', 5, 'item.robe_silk', false, { top: 'robe', topColor: 'green' }),
  piece('item.skirt_waxed', 5, 'item.skirt_silk', false, {
    bottom: 'skirt',
    bottomColor: 'green',
  }),
  piece('item.hood_snowfelt', 6, 'item.hood_silk'),
  piece('item.robe_snowfelt', 6, 'item.robe_silk', false, { top: 'robe', topColor: 'slate' }),
  piece('item.skirt_snowfelt', 6, 'item.skirt_silk', false, {
    bottom: 'skirt',
    bottomColor: 'slate',
  }),
  // Light leather.
  piece('item.cap_eelskin', 5, 'item.hood_hide'),
  piece('item.jerkin_eelskin', 5, 'item.outfit_leather', false, { top: 'vest', topColor: 'green' }),
  piece('item.chaps_eelskin', 5, 'item.chaps_hide', false, {
    bottom: 'trousers',
    bottomColor: 'slate',
  }),
  piece('item.cap_rime', 6, 'item.hood_hide'),
  piece('item.jerkin_rime', 6, 'item.outfit_leather', false, { top: 'vest', topColor: 'blue' }),
  piece('item.chaps_rime', 6, 'item.chaps_hide', false, {
    bottom: 'trousers',
    bottomColor: 'blue',
  }),
  // Heavy metal.
  piece('item.helm_bog_iron', 5, 'item.helm_iron'),
  piece('item.cuirass_bog_iron', 5, 'item.cuirass_iron', false, { top: 'tunic', topColor: 'red' }),
  piece('item.greaves_bog_iron', 5, 'item.greaves_iron', false, {
    bottom: 'trousers',
    bottomColor: 'red',
  }),
  piece('item.helm_froststeel', 6, 'item.helm_iron'),
  piece('item.cuirass_froststeel', 6, 'item.cuirass_iron', false, {
    top: 'tunic',
    topColor: 'slate',
  }),
  piece('item.greaves_froststeel', 6, 'item.greaves_iron', false, {
    bottom: 'trousers',
    bottomColor: 'slate',
  }),
  // Accessories.
  piece('item.ring_amber', 5, 'item.ring_silver'),
  piece('item.charm_jet', 5, 'item.charm_sun'),
  piece('item.belt_reed', 5, 'item.band_iron'),
  piece('item.ring_topaz', 6, 'item.ring_silver'),
  piece('item.amulet_moonstone', 6, 'item.charm_sun'),
  piece('item.belt_ice_rope', 6, 'item.band_iron'),
  // Tools.
  tool('item.pick_bog_iron', 5, 'item.pick_iron'),
  tool('item.axe_bog_iron', 5, 'item.axe_iron'),
  tool('item.sickle_bog_iron', 5, 'item.sickle_iron'),
  tool('item.rod_bog_oak', 5, 'item.rod_yew'),
  tool('item.hammer_bog_iron', 5, 'item.hammer_iron'),
  tool('item.pick_froststeel', 6, 'item.pick_iron'),
  tool('item.axe_froststeel', 6, 'item.axe_iron'),
  tool('item.sickle_froststeel', 6, 'item.sickle_iron'),
  tool('item.rod_cloud_pine', 6, 'item.rod_yew'),
  tool('item.hammer_froststeel', 6, 'item.hammer_iron'),
  // Special pieces, read by id by the region that brings their rule: the Mire's shallows and bad
  // water (POW-M9-02), Frostspine's ice walls and cold (POW-M9-04, POW-M9-05).
  piece('item.waders_waxed', 5, 'item.chaps_hide', false, {
    bottom: 'trousers',
    bottomColor: 'green',
  }),
  item('item.stilts', 'misc', { value: 240, tier: 5, stack: 1, bag: 'tools', gadget: 'stilts' }),
  item('item.ice_spikes', 'misc', { value: 380, tier: 6, stack: 1, bag: 'tools' }),
  item('item.hand_warmer', 'misc', {
    value: 320,
    tier: 6,
    stack: 1,
    bag: 'tools',
    gadget: 'warm',
  }),
  item('item.sled', 'misc', { value: 420, tier: 6, stack: 1, bag: 'tools', gadget: 'sled' }),
];

const BI = 'item.bog_iron_ingot';
const FS = 'item.froststeel_ingot';
const BO = 'item.bog_oak_plank';
const CP = 'item.cloud_pine_plank';
const EL = 'item.eelskin_leather';
const RL = 'item.rime_leather';
const WC = 'item.waxed_cloth';
const SF = 'item.snowfelt';
const CORD = 'item.reed_cord';
const ROPE = 'item.ice_rope';
const GLUE = 'item.horn_glue';

/** The recipes of the gear above, at the station of its tier 2 base. Found by experiment. */
export const TIER56_GEAR_RECIPES: readonly RecipeDef[] = [
  // Smithing.
  make('smithing', ANVIL, 5, 'item.sword_bog_iron', [[BI, 2], [BO]]),
  make('smithing', ANVIL, 5, 'item.reed_blade', [[BI, 2], [CORD]]),
  make('smithing', ANVIL, 5, 'item.maul_bog_iron', [[BI, 3], [BO]]),
  make('smithing', ANVIL, 5, 'item.maul_sluice', [[BI, 3], ['item.bog_oak_log']]),
  make('smithing', ANVIL, 5, 'item.spear_bog_iron', [[BI], [BO], [CORD]]),
  make('smithing', ANVIL, 5, 'item.eel_fork', [
    [BI, 2],
    [CORD, 2],
  ]),
  make('smithing', ANVIL, 5, 'item.helm_bog_iron', [[BI, 2], [EL]]),
  make('smithing', ANVIL, 5, 'item.cuirass_bog_iron', [[BI, 3], [EL]]),
  make('smithing', ANVIL, 5, 'item.greaves_bog_iron', [
    [BI, 2],
    [EL, 2],
  ]),
  make('smithing', ANVIL, 5, 'item.shield_bog_iron', [
    [BI, 2],
    [BO, 2],
  ]),
  make('smithing', ANVIL, 5, 'item.pick_bog_iron', [[BI, 2], [BO], ['item.bog_tar']]),
  make('smithing', ANVIL, 5, 'item.axe_bog_iron', [[BI, 2], ['item.bog_oak_log']]),
  make('smithing', ANVIL, 5, 'item.hammer_bog_iron', [[BI, 3], ['item.bog_tar']]),
  make('smithing', ANVIL, 6, 'item.sword_froststeel', [[FS, 2], [CP]]),
  make('smithing', ANVIL, 6, 'item.saber_ice', [[FS, 2], [RL]]),
  make('smithing', ANVIL, 6, 'item.maul_froststeel', [[FS, 3], [CP]]),
  make('smithing', ANVIL, 6, 'item.maul_avalanche', [[FS, 3], [ROPE]]),
  make('smithing', ANVIL, 6, 'item.spear_froststeel', [[FS], [CP], [ROPE]]),
  make('smithing', ANVIL, 6, 'item.pike_ice', [
    [FS, 2],
    [CP, 2],
  ]),
  make('smithing', ANVIL, 6, 'item.helm_froststeel', [[FS, 2], [RL], [GLUE]]),
  make('smithing', ANVIL, 6, 'item.cuirass_froststeel', [[FS, 3], [RL]]),
  make('smithing', ANVIL, 6, 'item.greaves_froststeel', [
    [FS, 2],
    [RL, 2],
  ]),
  make('smithing', ANVIL, 6, 'item.shield_froststeel', [[FS, 2], [CP], [RL]]),
  make('smithing', ANVIL, 6, 'item.pick_froststeel', [[FS, 2], [CP], [GLUE]]),
  make('smithing', ANVIL, 6, 'item.axe_froststeel', [[FS, 2], ['item.cloud_pine_log']]),
  make('smithing', ANVIL, 6, 'item.hammer_froststeel', [[FS, 3], [GLUE]]),
  make('smithing', ANVIL, 6, 'item.ice_spikes', [[FS, 2], [ROPE]]),
  // Woodworking.
  make('woodworking', BENCH, 5, 'item.bow_bog_oak', [[BO, 2], [CORD]]),
  make('woodworking', BENCH, 5, 'item.bow_heron', [[BO, 2], [EL], [CORD]]),
  make('woodworking', BENCH, 5, 'item.shield_snapback', [[BO, 2], [BI], ['item.bog_tar']]),
  make('woodworking', BENCH, 5, 'item.sickle_bog_iron', [[BI], [BO]]),
  make('woodworking', BENCH, 5, 'item.rod_bog_oak', [[BO], [CORD]]),
  make('tinkering', TINK, 5, 'item.candlefly_jar', [['item.candlefly', 3], ['item.sea_glass']]),
  // Packed in salt and snow until it rings: what Underwhite takes from a still hand (POW-M9-04).
  make('tinkering', TINK, 6, 'item.frozen_fish', [['item.fish_ice_char'], ['item.salt', 2]]),
  make('woodworking', BENCH, 6, 'item.sled', [[CP, 2], [ROPE], [GLUE]]),
  make('woodworking', BENCH, 5, 'item.stilts', [
    [BO, 2],
    [CORD, 2],
  ]),
  make('woodworking', BENCH, 6, 'item.bow_cloud_pine', [[CP, 2], [GLUE]]),
  make('woodworking', BENCH, 6, 'item.bow_summit', [[CP, 2], [RL], [GLUE]]),
  make('woodworking', BENCH, 6, 'item.shield_gate', [[CP, 2], [FS], [ROPE]]),
  make('woodworking', BENCH, 6, 'item.sickle_froststeel', [[FS], [CP]]),
  make('woodworking', BENCH, 6, 'item.rod_cloud_pine', [[CP], [ROPE]]),
  // Tailoring.
  make('tailoring', LOOM, 5, 'item.wraps_eelskin', [[EL], ['item.bog_cotton']]),
  make('tailoring', LOOM, 5, 'item.knuckles_toad', [[EL], [BI]]),
  make('tailoring', LOOM, 5, 'item.hood_waxed', [[WC], ['item.bog_cotton']]),
  make('tailoring', LOOM, 5, 'item.robe_waxed', [[WC, 3], ['item.bog_cotton']]),
  make('tailoring', LOOM, 5, 'item.skirt_waxed', [[WC, 2]]),
  make('tailoring', LOOM, 5, 'item.cap_eelskin', [[EL], [CORD]]),
  make('tailoring', LOOM, 5, 'item.jerkin_eelskin', [[EL, 3], [CORD]]),
  make('tailoring', LOOM, 5, 'item.chaps_eelskin', [[EL, 2]]),
  make('tailoring', LOOM, 5, 'item.belt_reed', [[CORD, 2], [EL]]),
  make('tailoring', LOOM, 5, 'item.waders_waxed', [[WC, 2], [EL], ['item.bog_tar']]),
  make('tailoring', LOOM, 6, 'item.wraps_rime', [[RL], ['item.snow_wool']]),
  make('tailoring', LOOM, 6, 'item.wraps_claw', [[RL], [FS]]),
  make('tailoring', LOOM, 6, 'item.hood_snowfelt', [[SF], ['item.snow_wool']]),
  make('tailoring', LOOM, 6, 'item.robe_snowfelt', [[SF, 3], ['item.snow_wool']]),
  make('tailoring', LOOM, 6, 'item.skirt_snowfelt', [[SF, 2]]),
  make('tailoring', LOOM, 6, 'item.cap_rime', [[RL], [GLUE]]),
  make('tailoring', LOOM, 6, 'item.jerkin_rime', [[RL, 3], ['item.snow_wool']]),
  make('tailoring', LOOM, 6, 'item.chaps_rime', [[RL, 2]]),
  make('tailoring', LOOM, 6, 'item.belt_ice_rope', [[ROPE, 2], [RL]]),
  // Tinkering: rings, charms and the hand warmer.
  make('tinkering', TINK, 5, 'item.ring_amber', [['item.amber'], [BI]]),
  make('tinkering', TINK, 5, 'item.charm_jet', [['item.jet'], [CORD]]),
  make('tinkering', TINK, 6, 'item.ring_topaz', [['item.blue_topaz'], [FS]]),
  make('tinkering', TINK, 6, 'item.amulet_moonstone', [['item.moonstone'], [FS]]),
  make('tinkering', TINK, 6, 'item.hand_warmer', [['item.blue_coal', 2], [SF], [FS]]),
];

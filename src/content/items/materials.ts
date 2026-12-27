import type { ItemDef } from './types';
import { item } from './define';

/** Materials of tiers 1 to 8: ores, ingots, logs, planks, fibers, cloth, hides, leather, herbs, reagents, essences. */
const mat = (id: string, value: number, tier = 1, quality = true): ItemDef =>
  item(id, 'material', { value, tier, ...(quality ? { quality: true as const } : {}) });

/** What a failed craft leaves: nothing to sell, nothing to make (G4 playtest: it can be thrown away). */
const junk = (id: string): ItemDef => ({ ...mat(id, 0, 1, false), junk: true });

/** Tier 3 (Saltreach) and tier 4 (Ironvale) materials: design/14 section 2, POW-M8-09 part A. */
export const TIER34_MATERIALS: readonly ItemDef[] = [
  mat('item.cobalt_ore', 22, 3),
  mat('item.cobalt_ingot', 52, 3),
  mat('item.sea_coal', 7, 3),
  mat('item.black_pine_log', 15, 3),
  mat('item.black_pine_plank', 30, 3),
  mat('item.pine_resin', 12, 3),
  mat('item.sharkskin', 20, 3),
  mat('item.sharkskin_leather', 44, 3),
  mat('item.hemp', 6, 3),
  mat('item.sea_glass', 26, 3),
  mat('item.pearl', 60, 3),
  mat('item.essence_ember_deep', 80, 3, false),
  mat('item.essence_tide_deep', 80, 3, false),
  mat('item.essence_gale_deep', 80, 3, false),
  mat('item.essence_stone_deep', 80, 3, false),
  // Tier 4, Ironvale. Sources come with POW-M8-07 and POW-M8-08 (`content/items/sources.ts`).
  mat('item.deepiron_ore', 34, 4),
  mat('item.deepiron_ingot', 80, 4),
  mat('item.ember_coal', 11, 4),
  mat('item.larch_log', 22, 4),
  mat('item.larch_plank', 46, 4),
  mat('item.bear_hide', 30, 4),
  mat('item.heavy_leather', 66, 4),
  mat('item.spring_wool', 14, 4),
  mat('item.heat_cloth', 58, 4),
  mat('item.garnet', 70, 4),
  mat('item.fire_opal', 110, 4),
  mat('item.rivets', 20, 4),
  mat('item.brass_fittings', 64, 4),
  mat('item.essence_ember_true', 200, 4, false),
  mat('item.essence_tide_true', 200, 4, false),
  mat('item.essence_gale_true', 200, 4, false),
  mat('item.essence_stone_true', 200, 4, false),
];

/**
 * Tier 5 (Sunken Mire) and tier 6 (Frostspine) materials: design/15 section 2, POW-M9-10A. Their
 * sources come with the regions (`content/items/sources.ts`).
 */
/**
 * What Sunken Mire grows and its creatures leave (POW-M9-02): the plants its dishes are cooked from,
 * a Hexcap's cap, and Candleflies, loose or in a jar.
 */
export const MIRE_MATERIALS: readonly ItemDef[] = [
  mat('item.cattail_root', 14, 5),
  mat('item.cloudberry', 16, 5),
  mat('item.moonwort', 34, 5),
  mat('item.hexcap', 26, 5),
  mat('item.candlefly', 12, 5, false),
];

/** What Frostspine grows (POW-M9-04): the plants its dishes are cooked from. */
export const FROST_MATERIALS: readonly ItemDef[] = [
  mat('item.frostberry', 21, 6),
  mat('item.snowcap', 33, 6),
  mat('item.edelweiss', 44, 6),
];

/** What the Glass Desert grows (POW-M9-06): the plants its dishes are cooked from. */
export const DESERT_MATERIALS: readonly ItemDef[] = [
  mat('item.dune_date', 30, 7),
  mat('item.cactus_fig', 47, 7),
  mat('item.night_bloom', 63, 7),
];

export const TIER56_MATERIALS: readonly ItemDef[] = [
  mat('item.bog_iron_ore', 50, 5),
  mat('item.bog_iron_ingot', 118, 5),
  mat('item.peat_brick', 16, 5),
  mat('item.bog_oak_log', 32, 5),
  mat('item.bog_oak_plank', 68, 5),
  mat('item.eelskin', 44, 5),
  mat('item.eelskin_leather', 98, 5),
  mat('item.bog_cotton', 20, 5),
  mat('item.waxed_cloth', 86, 5),
  mat('item.amber', 105, 5),
  mat('item.jet', 150, 5),
  mat('item.essence_ember_old', 460, 5, false),
  mat('item.essence_tide_old', 460, 5, false),
  mat('item.essence_gale_old', 460, 5, false),
  mat('item.essence_stone_old', 460, 5, false),
  mat('item.bog_tar', 14, 5),
  mat('item.reed_cord', 24, 5),
  // Tier 6, Frostspine.
  mat('item.rime_ore', 74, 6),
  mat('item.froststeel_ingot', 174, 6),
  mat('item.blue_coal', 23, 6),
  mat('item.cloud_pine_log', 47, 6),
  mat('item.cloud_pine_plank', 100, 6),
  mat('item.rimehide', 64, 6),
  mat('item.rime_leather', 144, 6),
  mat('item.snow_wool', 29, 6),
  mat('item.snowfelt', 126, 6),
  mat('item.blue_topaz', 155, 6),
  mat('item.moonstone', 210, 6),
  mat('item.essence_ember_high', 1020, 6, false),
  mat('item.essence_tide_high', 1020, 6, false),
  mat('item.essence_gale_high', 1020, 6, false),
  mat('item.essence_stone_high', 1020, 6, false),
  mat('item.horn_glue', 30, 6),
  mat('item.ice_rope', 62, 6),
];

/**
 * Tier 7 (Glass Desert) and tier 8 (the Crown) materials: design/16 section 2, POW-M9-10B. Their
 * sources come with the regions (`content/items/sources.ts`).
 */
export const TIER78_MATERIALS: readonly ItemDef[] = [
  mat('item.star_iron_ore', 109, 7),
  mat('item.star_iron_ingot', 256, 7),
  mat('item.salt_coal', 34, 7),
  mat('item.ironpalm_log', 69, 7),
  mat('item.ironpalm_plank', 147, 7),
  mat('item.viperskin', 94, 7),
  mat('item.viper_leather', 212, 7),
  mat('item.dune_silk', 43, 7),
  mat('item.sunweave', 186, 7),
  mat('item.sunstone', 228, 7),
  mat('item.lapis', 305, 7),
  mat('item.essence_ember_great', 2220, 7, false),
  mat('item.essence_tide_great', 2220, 7, false),
  mat('item.essence_gale_great', 2220, 7, false),
  mat('item.essence_stone_great', 2220, 7, false),
  mat('item.glass_resin', 44, 7),
  mat('item.sinew_cord', 56, 7),
  // Tier 8, the Crown.
  mat('item.skystone_ore', 160, 8),
  mat('item.skysteel_ingot', 376, 8),
  mat('item.white_coal', 50, 8),
  mat('item.crownwood_log', 102, 8),
  mat('item.crownwood_plank', 216, 8),
  mat('item.stormhide', 138, 8),
  mat('item.storm_leather', 312, 8),
  mat('item.cloudflax', 63, 8),
  mat('item.skycloth', 274, 8),
  mat('item.diamond', 335, 8),
  mat('item.star_sapphire', 450, 8),
  mat('item.essence_ember_pure', 4700, 8, false),
  mat('item.essence_tide_pure', 4700, 8, false),
  mat('item.essence_gale_pure', 4700, 8, false),
  mat('item.essence_stone_pure', 4700, 8, false),
  mat('item.gold_wire', 90, 8),
  mat('item.silver_sap', 65, 8),
];

/** What the Crown grows (POW-M9-08): the plants its dishes are cooked from. */
export const CROWN_MATERIALS: readonly ItemDef[] = [
  mat('item.sky_pear', 45, 8),
  mat('item.crown_truffle', 92, 8),
  mat('item.cloudcress', 60, 8),
];

export const MATERIAL_ITEMS: readonly ItemDef[] = [
  // Herbs and berries gathered from the meadow. Edible as found (Survival XP).
  item('item.sunwort', 'material', {
    value: 4,
    quality: true,
    food: { hp: 2, sta: 0, foc: 50, raw: true },
  }),
  item('item.dewmint', 'material', {
    value: 4,
    quality: true,
    food: { hp: 1, sta: 50, foc: 50, raw: true },
  }),
  item('item.berry_red', 'material', {
    value: 3,
    quality: true,
    food: { hp: 3, sta: 50, foc: 0, raw: true },
  }),
  item('item.berry_blue', 'material', {
    value: 3,
    quality: true,
    food: { hp: 3, sta: 0, foc: 50, raw: true },
  }),
  mat('item.nightshade', 8, 2),
  mat('item.glowcap', 10, 2),
  // What a failed craft leaves.
  junk('item.slag'),
  junk('item.wood_scraps'),
  junk('item.rags'),
  junk('item.sludge'),
  // What is left of old gear at the tinker bench (POW-M9-23): the stuff of runes. Nobody trades it.
  mat('item.rune_dust', 0, 1, false),
  mat('item.bright_dust', 0, 5, false),
  junk('item.scrap'),
  // From the water (fishing).
  mat('item.fish_river', 6),
  mat('item.fish_silver', 14, 2),
  // Meat, hides and what creatures leave.
  mat('item.raw_meat', 5),
  // The burrow mole's food (M6-06). Marsh leeches leave it now and then.
  mat('item.grub', 2, 1, false),
  mat('item.moss_tuft', 2, 1, false),
  mat('item.seed_pod', 2, 1, false),
  mat('item.boar_hide', 8, 2),
  mat('item.hide_rough', 4),
  mat('item.leather_strip', 6),
  mat('item.leather', 14, 2),
  // Ores and metals.
  mat('item.copper_ore', 5),
  mat('item.iron_ore', 13, 2),
  mat('item.coal', 4),
  mat('item.copper_ingot', 14),
  mat('item.iron_ingot', 32, 2),
  mat('item.quartz', 18, 2),
  // Wood.
  mat('item.oak_log', 4),
  mat('item.ash_log', 9, 2),
  mat('item.oak_plank', 8),
  mat('item.ash_plank', 18, 2),
  // Fibers and cloth.
  mat('item.flax_fiber', 3),
  mat('item.wool_tuft', 4),
  mat('item.linen_cloth', 10),
  mat('item.wool_cloth', 12),
  mat('item.silk_cloth', 30, 2),
  // The boatwright's stores (POW-M8-05 part B): pitch, tarred plank, rope and tier 3 sail canvas.
  mat('item.pitch', 7, 2, false),
  mat('item.tarred_plank', 16, 2),
  mat('item.rope', 8, 2),
  mat('item.sail_canvas', 24, 3),
  // Reagents and essences.
  mat('item.clay', 3, 1, false),
  mat('item.salt', 4, 1, false),
  mat('item.spark_dust', 9, 1, false),
  mat('item.dew_vial', 7, 1, false),
  mat('item.essence_ember', 24, 2, false),
  mat('item.essence_tide', 24, 2, false),
  mat('item.essence_gale', 24, 2, false),
  mat('item.essence_stone', 24, 2, false),
  ...TIER34_MATERIALS,
  ...TIER56_MATERIALS,
  ...TIER78_MATERIALS,
  ...MIRE_MATERIALS,
  ...FROST_MATERIALS,
  ...DESERT_MATERIALS,
  ...CROWN_MATERIALS,
];
